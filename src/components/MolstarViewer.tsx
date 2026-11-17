import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { createPluginUI } from 'molstar/lib/mol-plugin-ui/index.js'
import { renderReact18 } from 'molstar/lib/mol-plugin-ui/react18.js'
import { DefaultPluginUISpec } from 'molstar/lib/mol-plugin-ui/spec.js'
import type { PluginUIContext } from 'molstar/lib/mol-plugin-ui/context.js'
import { PluginConfig } from 'molstar/lib/mol-plugin/config.js'
import { setSubtreeVisibility } from 'molstar/lib/mol-plugin/behavior/static/state.js'
import { StructureSelectionQueries } from 'molstar/lib/mol-plugin-state/helpers/structure-selection-query.js'
import { MolScriptBuilder as MS } from 'molstar/lib/mol-script/language/builder.js'
import { Color } from 'molstar/lib/mol-util/color/index.js'
import { StateTransforms } from 'molstar/lib/mol-plugin-state/transforms.js'
import { StructureElement } from 'molstar/lib/mol-model/structure.js'
import type { Structure } from 'molstar/lib/mol-model/structure.js'
import type { Expression } from 'molstar/lib/mol-script/language/expression.js'
import { Vec3, Vec4 } from 'molstar/lib/mol-math/linear-algebra.js'
import { useMemo, useState } from 'react'
import { inspectPdb } from '../data/demoData'
import type { StructureInfo, StructureSource, ViewerState } from '../data/demoData'
export interface ViewerHandle { setVisible: (key: keyof ViewerState, visible: boolean) => void }
export type ShowcaseStyle = 'surface' | 'cartoon'
/** A highlighted surface region; without `residues` it is the ligand pocket. `color` omitted = label only. */
export interface PocketSpec { key: string; label: string; tone: string; color?: number; residues?: number[]; radius?: number }
interface Props {
  source: StructureSource
  onLoaded: (info: StructureInfo, hasLigand: boolean) => void
  onError: (message: string) => void
  surfaceInitiallyVisible?: boolean
  /** Showcase rendering: glossy opaque surface with colored pockets and labels that follow the 3D scene. */
  pockets?: PocketSpec[]
  activePocket?: string
  surfaceResolution?: number
  showcaseStyle?: ShowcaseStyle
}
const ligandPocketExpression = MS.struct.modifier.exceptBy({
  0: MS.struct.modifier.includeSurroundings({
    0: StructureSelectionQueries.ligand.expression,
    radius: 5,
    'as-whole-residues': true,
  }),
  by: StructureSelectionQueries.ligand.expression,
})
// A pocket "lit" from its center: atoms within `radius` of the ligand (or of the seed residues).
const pocketShellExpression = (radius: number, residues?: number[]) => MS.struct.modifier.includeSurroundings({
  0: residues ? MS.struct.generator.atomGroups({ 'residue-test': MS.core.set.has([MS.set(...residues), MS.ammp('auth_seq_id')]) }) : StructureSelectionQueries.ligand.expression,
  radius,
  'as-whole-residues': false,
})
// Keep the protein surface bright and cool so the colored prediction/docking
// regions stay distinct without the base structure looking muddy.
const proteinSurfaceColor = Color(0xf0f5f8)
type SceneAnchor = { key: string; at: Vec3; radius: number }
// Docking output often keeps AutoDock atom types (A, OA, HD…) in the element column, which Mol* reads as unknown elements.
const autodockElements: Record<string, string> = { A: 'C', OA: 'O', NA: 'N', NS: 'N', HD: 'H', HS: 'H', SA: 'S' }
function normalizeAutodockTypes(text: string) {
  return text.replace(/^(HETATM|ATOM {2}).*$/gm, line => {
    const element = autodockElements[line.slice(76, 79).trim()]
    return element ? `${line.slice(0, 66).padEnd(76)}${element.padStart(2)}` : line
  })
}
type Atom = { het: boolean; res: number; p: Vec3 }
function readAtoms(text: string): Atom[] {
  return text.split(/\r?\n/).filter(line => /^(ATOM {2}|HETATM)/.test(line)).map(line => ({ het: line.startsWith('HETATM'), res: Number(line.slice(22, 26)), p: Vec3.create(Number(line.slice(30, 38)), Number(line.slice(38, 46)), Number(line.slice(46, 54))) }))
}
function centroid(atoms: Atom[]) { const c = Vec3(); for (const a of atoms) Vec3.add(c, c, a.p); return Vec3.scale(c, c, 1 / Math.max(1, atoms.length)) }
// Residues sitting between the camera and the selected pocket/ligand; leaving them out of the surface opens the pocket like a cutaway.
function occludingResidues(atoms: Atom[], dir: Vec3, targets: Vec3[], clearance: number) {
  const cut = new Set<number>(), v = Vec3()
  for (const a of atoms) {
    if (a.het || cut.has(a.res)) continue
    for (const target of targets) {
      Vec3.sub(v, a.p, target)
      const t = Vec3.dot(v, dir)
      if (t > 1 && Vec3.squaredDistance(v, Vec3.scale(Vec3(), dir, t)) < clearance * clearance) { cut.add(a.res); break }
    }
  }
  return [...cut]
}

function pocketCutaway(atoms: Atom[], pockets: PocketSpec[]) {
  const pocket = pockets[0]
  if (!pocket) return []
  const members = pocket.residues ? atoms.filter(a => !a.het && pocket.residues!.includes(a.res)) : []
  const protein = centroid(atoms.filter(a => !a.het))
  const anchor = centroid(members)
  const dir = Vec3.normalize(Vec3(), Vec3.sub(Vec3(), anchor, protein))
  if (Vec3.magnitude(dir) === 0) return []
  const targets = members.length ? members.map(atom => atom.p) : [anchor]
  return occludingResidues(atoms, dir, targets, Math.max(10, (pocket.radius ?? 6) * 1.5))
}

function showcaseLayers(data: Structure, pockets: PocketSpec[]) {
  const regions = pockets.filter(p => p.color !== undefined)
  return regions.map(region => {
    const radius = region.radius ?? (region.residues ? 6 : 8)
    return { bundle: StructureElement.Bundle.fromExpression(data, pocketShellExpression(radius, region.residues) as Expression), color: Color(region.color!), clear: false }
  })
}

function sceneAnchors(atoms: Atom[], pockets: PocketSpec[]): SceneAnchor[] {
  return pockets.map(p => {
    const members = p.residues ? atoms.filter(a => !a.het && p.residues!.includes(a.res)) : atoms.filter(a => a.het)
    const at = centroid(members)
    return { key: p.key, at, radius: Math.max(0, ...members.map(a => Vec3.distance(a.p, at))) }
  })
}

// Showcase look: crisp porcelain surface (fine mesh, directional key light, tight occlusion, sharpening); no bloom or glow on the protein.
async function buildShowcase(plugin: PluginUIContext, structure: Awaited<ReturnType<PluginUIContext['builders']['structure']['createStructure']>>, polymer: NonNullable<Awaited<ReturnType<PluginUIContext['builders']['structure']['tryCreateComponentStatic']>>>, ligand: Awaited<ReturnType<PluginUIContext['builders']['structure']['tryCreateComponentStatic']>>, pockets: PocketSpec[], cut: number[], surfaceResolution: number, showcaseStyle: ShowcaseStyle) {
  plugin.canvas3d?.setProps({
    // key light from the upper left plus a weak fill keeps strong form contrast without crushing the shadows
    // Surround the model with soft fill lights so the glossy response is not
    // restricted to one side when the camera rotates around the structure.
    renderer: { backgroundColor: Color(0xe6ebf0), ambientIntensity: .34, light: [{ inclination: 130, azimuth: 320, color: Color(0xfff8f0), intensity: .78 }, { inclination: 60, azimuth: 160, color: Color(0xe8f0ff), intensity: .22 }, { inclination: 100, azimuth: 30, color: Color(0xffffff), intensity: .34 }, { inclination: 80, azimuth: 210, color: Color(0xe8f1ff), intensity: .18 }] },
    multiSample: { mode: 'temporal', sampleLevel: 3, reduceFlicker: true, reuseOcclusion: false },
    cameraFog: { name: 'off', params: {} },
    postprocessing: {
      occlusion: { name: 'on', params: { samples: 64, multiScale: { name: 'on', params: { levels: [{ radius: 1.5, bias: 1 }, { radius: 4, bias: 1 }, { radius: 8, bias: 1 }], nearThreshold: 10, farThreshold: 1500 } }, radius: 4, bias: 1.1, blurKernelSize: 5, blurDepthBias: .5, resolutionScale: 1, color: Color(0x514b47), transparentThreshold: .4 } },
      outline: { name: 'on', params: { scale: 1, threshold: .33, color: Color(0x7d828a), includeTransparent: false } },
      sharpening: { name: 'on', params: { sharpness: .55, denoise: true } },
      bloom: { name: 'off', params: {} },
      background: { variant: { name: 'radialGradient', params: { centerColor: Color(0xfbfcfd), edgeColor: Color(0xdbe2e8), ratio: .6, coverage: 'viewport' } } },
    },
  })
  const shell = cut.length ? await plugin.builders.structure.tryCreateComponentFromExpression(structure, MS.struct.modifier.exceptBy({
    0: StructureSelectionQueries.polymer.expression,
    by: MS.struct.generator.atomGroups({ 'residue-test': MS.core.set.has([MS.set(...cut), MS.ammp('auth_seq_id')]) }),
  }), 'showcase-shell', { label: 'Cutaway surface' }) ?? polymer : polymer
  const representation = showcaseStyle === 'cartoon'
    ? await plugin.builders.structure.representation.addRepresentation(shell, { type: 'cartoon', color: 'uniform', colorParams: { value: Color(0x8fa8b7) } })
    : await plugin.builders.structure.representation.addRepresentation(shell, { type: 'molecular-surface', typeParams: { quality: 'custom', resolution: surfaceResolution, probeRadius: 1.1, ignoreHydrogens: true, material: { metalness: .04, roughness: .12, bumpiness: 0 } }, color: 'uniform', colorParams: { value: proteinSurfaceColor } })
  const data = structure.data!
  const update = plugin.build()
  const proteinBundle = StructureElement.Bundle.fromExpression(data, StructureSelectionQueries.polymer.expression as Expression)
  update.to(representation).apply(StateTransforms.Representation.EmissiveStructureRepresentation3DFromBundle, { layers: [{ bundle: proteinBundle, value: .04 }] })
  const overpaint = update.to(representation).apply(StateTransforms.Representation.OverpaintStructureRepresentation3DFromBundle, { layers: showcaseLayers(data, pockets) })
  await update.commit()
  if (ligand) await plugin.builders.structure.representation.addRepresentation(ligand, { type: 'ball-and-stick', typeParams: { sizeFactor: .42, sizeAspectRatio: .74, material: { metalness: 0, roughness: .18, bumpiness: 0 } }, color: 'element-symbol', colorParams: { carbonColor: { name: 'uniform', params: { value: Color(0x5fdcff), saturation: 0, lightness: 0 } } } })
  return { overpaintRef: overpaint.ref }
}

async function updateShowcaseOverpaint(plugin: PluginUIContext, overpaintRef: string, data: Structure, pockets: PocketSpec[]) {
  const update = plugin.build()
  update.to(overpaintRef).update({ layers: showcaseLayers(data, pockets) })
  await update.commit({ doNotUpdateCurrent: true })
}

// Look at the ligand from the solvent side so the pocket opens toward the viewer, with the ligand left of center.
function showcaseCamera(atoms: Atom[]) {
  const protein = centroid(atoms.filter(a => !a.het)), lig = atoms.some(a => a.het) ? centroid(atoms.filter(a => a.het)) : protein
  const dir = Vec3.normalize(Vec3(), Vec3.sub(Vec3(), lig, protein))
  if (Vec3.magnitude(dir) === 0) Vec3.set(dir, 0, 0, 1)
  // Tilt away from the ligand's long axis so it is seen side-on rather than end-on inside the pocket.
  const ligAtoms = atoms.filter(a => a.het)
  let axis = Vec3(), longest = 0
  for (const a of ligAtoms) for (const b of ligAtoms) { const d = Vec3.distance(a.p, b.p); if (d > longest) { longest = d; axis = Vec3.normalize(Vec3(), Vec3.sub(Vec3(), b.p, a.p)) } }
  if (longest > 0) { const side = Vec3.normalize(Vec3(), Vec3.scaleAndAdd(Vec3(), dir, axis, -Vec3.dot(dir, axis))); Vec3.normalize(dir, Vec3.add(dir, Vec3.scale(dir, dir, .45), Vec3.scale(side, side, .55))) }
  const up = Vec3.normalize(Vec3(), Vec3.sub(Vec3(), Vec3.create(0, 1, 0), Vec3.scale(Vec3(), dir, dir[1])))
  // Keep the orbit center at the whole protein, even when the initial view is oriented toward a ligand.
  const target = protein
  return { dir, snapshot: { target, position: Vec3.scaleAndAdd(Vec3(), target, dir, 36), up } }
}

function focusCameraOnPocket(plugin: PluginUIContext, atoms: Atom[], anchor: SceneAnchor, durationMs: number) {
  const camera = plugin.canvas3d?.camera
  if (!camera) return
  const protein = centroid(atoms.filter(atom => !atom.het))
  const outward = Vec3.normalize(Vec3(), Vec3.sub(Vec3(), anchor.at, protein))
  if (Vec3.magnitude(outward) === 0) {
    camera.center(anchor.at, durationMs)
    return
  }
  const current = camera.getSnapshot()
  // Keep the current zoom while reframing the view toward the selected pocket.
  const distance = Math.max(1, Vec3.distance(current.position, current.target))
  const position = Vec3.scaleAndAdd(Vec3(), anchor.at, outward, distance)
  const forward = Vec3.normalize(Vec3(), Vec3.sub(Vec3(), anchor.at, position))
  const right = Vec3.normalize(Vec3(), Vec3.cross(Vec3(), forward, current.up))
  const up = Vec3.normalize(Vec3(), Vec3.cross(Vec3(), right, forward))
  camera.setState({ target: anchor.at, position, up }, durationMs)
}

export const MolstarViewer = forwardRef<ViewerHandle, Props>(function MolstarViewer({ source, onLoaded, onError, surfaceInitiallyVisible = false, pockets, activePocket, surfaceResolution = .7, showcaseStyle = 'surface' }, ref) {
  const host = useRef<HTMLDivElement>(null)
  const labels = useRef<Record<string, HTMLSpanElement | null>>({})
  const instance = useRef<PluginUIContext | null>(null)
  const [showcaseReady, setShowcaseReady] = useState(0)
  const [pluginReady, setPluginReady] = useState<PluginUIContext | null>(null)
  const loadedSourceKey = useRef<string | null>(null)
  const representations = useRef<Partial<Record<keyof ViewerState, string>>>({})
  const pocketsRef = useRef<PocketSpec[]>([])
  const drawSubscription = useRef<{ unsubscribe: () => void } | null>(null)
  const showcase = useRef<{ plugin: PluginUIContext; data: Structure; overpaintRef: string; atoms: Atom[]; anchors: SceneAnchor[]; placeLabels: () => void } | null>(null)
  const onLoadedRef = useRef(onLoaded)
  const onErrorRef = useRef(onError)
  onLoadedRef.current = onLoaded
  onErrorRef.current = onError
  const visiblePockets = useMemo(() => activePocket ? (pockets ?? []).filter(pocket => pocket.key === activePocket) : [], [pockets, activePocket])
  pocketsRef.current = visiblePockets
  useImperativeHandle(ref, () => ({
    setVisible(key, visible) {
      const p = instance.current, id = representations.current[key]
      if (p && id) setSubtreeVisibility(p.state.data, id, !visible)
    },
  }), [])
  useEffect(() => {
    const parent = host.current!
    let cancelled = false
    let plugin: PluginUIContext | null = null
    const resize = new ResizeObserver(() => { plugin?.handleResize() })
    async function init() {
      try {
        plugin = await createPluginUI({
          target: parent,
          render: renderReact18,
          spec: {
            ...DefaultPluginUISpec(),
            config: [[PluginConfig.VolumeStreaming.Enabled, false]],
            layout: { initial: { isExpanded: false, showControls: false, controlsDisplay: 'landscape' } },
            components: { remoteState: 'none', hideTaskOverlay: true },
          },
        })
        if (cancelled) { plugin.dispose(); return }
        plugin.canvas3d?.setProps({ renderer: { backgroundColor: Color(0xdbe7f0) }, camera: { helper: { axes: { name: 'off', params: {} } } } })
        resize.observe(parent)
        instance.current = plugin
        setPluginReady(plugin)
      } catch (error) {
        if (!cancelled) onErrorRef.current(error instanceof Error ? error.stack ?? error.message : 'Mol*를 초기화하지 못했습니다.')
      }
    }
    void init()
    return () => {
      cancelled = true
      resize.disconnect()
      drawSubscription.current?.unsubscribe()
      drawSubscription.current = null
      instance.current = null
      representations.current = {}
      showcase.current = null
      setPluginReady(null)
      plugin?.dispose()
    }
  }, [])
  useEffect(() => {
    if (!pluginReady) return
    const currentPlugin = pluginReady as PluginUIContext
    const abort = new AbortController()
    let cancelled = false
    const sourceKey = source.url ?? source.name
    const preservedCamera = loadedSourceKey.current === sourceKey ? currentPlugin.canvas3d?.camera.getSnapshot() ?? null : null
    async function load() {
      try {
        drawSubscription.current?.unsubscribe()
        drawSubscription.current = null
        instance.current = currentPlugin
        representations.current = {}
        showcase.current = null
        await currentPlugin.clear()
        if (cancelled) return
        let text = source.text
        if (text === undefined) {
          const response = await fetch(source.url!, { signal: abort.signal })
          if (!response.ok) throw new Error(`PDB를 불러오지 못했습니다 (${response.status}). 로컬 PDB 파일을 열어 주세요.`)
          text = await response.text()
        }
        text = normalizeAutodockTypes(text)
        const info = inspectPdb(text)
        if (cancelled) return
        const data = await currentPlugin.builders.data.rawData({ data: text, label: source.name })
        const trajectory = await currentPlugin.builders.structure.parseTrajectory(data, 'pdb')
        const model = await currentPlugin.builders.structure.createModel(trajectory)
        const structure = await currentPlugin.builders.structure.createStructure(model)
        const polymer = await currentPlugin.builders.structure.tryCreateComponentStatic(structure, 'polymer')
        const ligand = await currentPlugin.builders.structure.tryCreateComponentStatic(structure, 'ligand')
        if (pocketsRef.current && polymer) {
          const atoms = readAtoms(text), view = showcaseCamera(atoms), currentPockets = pocketsRef.current
          const currentAnchors = sceneAnchors(atoms, currentPockets)
          const cut = ligand
            ? occludingResidues(atoms, view.dir, atoms.filter(atom => atom.het).map(atom => atom.p), 4.2)
            : pocketCutaway(atoms, currentPockets)
          const showcaseResult = await buildShowcase(currentPlugin, structure, polymer, ligand, currentPockets, cut, surfaceResolution, showcaseStyle)
          if (cancelled) return
          const projected = Vec4()
          const placeLabels = () => {
            const canvas3d = currentPlugin.canvas3d
            if (!canvas3d) return
            const gl = canvas3d.webgl.gl, canvas = gl.canvas as HTMLCanvasElement
            if (!gl.drawingBufferWidth) return
            const scale = canvas.clientWidth / gl.drawingBufferWidth
            for (const { key, at, radius } of showcase.current?.anchors ?? []) {
              const label = labels.current[key]
              if (!label) continue
              const lift = Math.min(76, Math.max(18, radius / canvas3d.camera.getPixelSize(at) * scale + 10))
              canvas3d.camera.project(projected, at)
              const visible = projected[2] > 0 && projected[2] < 1, x = projected[0] * scale, y = (gl.drawingBufferHeight - projected[1]) * scale
              label.style.opacity = visible ? '' : '0'
              label.style.transform = `translate(${x}px, ${Math.max(label.offsetHeight + 8, y - lift)}px) translate(-50%, -100%)`
            }
          }
          showcase.current = { plugin: currentPlugin, data: structure.data!, overpaintRef: showcaseResult.overpaintRef, atoms, anchors: currentAnchors, placeLabels }
          setShowcaseReady(value => value + 1)
          drawSubscription.current = currentPlugin.canvas3d?.didDraw.subscribe(placeLabels) ?? null
          currentPlugin.handleResize()
          currentPlugin.managers.camera.reset()
          if (preservedCamera) currentPlugin.managers.camera.setSnapshot(preservedCamera, 0)
          else if (showcaseStyle === 'cartoon') {
            if (currentAnchors[0]) focusCameraOnPocket(currentPlugin, atoms, currentAnchors[0], 550)
          }
          else {
            currentPlugin.managers.camera.setSnapshot(view.snapshot, 0)
            if (currentAnchors[0]) focusCameraOnPocket(currentPlugin, atoms, currentAnchors[0], 550)
          }
          loadedSourceKey.current = sourceKey
          onLoadedRef.current(info, !!ligand)
          return
        }
        const pocket = ligand ? await currentPlugin.builders.structure.tryCreateComponentFromExpression(structure, ligandPocketExpression, 'ligand-pocket', { label: 'Pocket A residues' }) : undefined
        const ids: Partial<Record<keyof ViewerState, string>> = {}
        if (polymer) {
          ids.cartoon = (await currentPlugin.builders.structure.representation.addRepresentation(polymer, { type: 'cartoon', color: 'uniform', colorParams: { value: Color(0x7d9aa4) } })).ref
          ids.surface = (await currentPlugin.builders.structure.representation.addRepresentation(polymer, { type: 'molecular-surface', typeParams: { alpha: .58, ignoreHydrogens: true, quality: 'custom', resolution: .45, doubleSided: true }, color: 'uniform', colorParams: { value: Color(0xc6c9cd) } }, { initialState: { isHidden: !surfaceInitiallyVisible } })).ref
        }
        if (pocket) await currentPlugin.builders.structure.representation.addRepresentation(pocket, { type: 'molecular-surface', typeParams: { alpha: .9, quality: 'custom', resolution: .2, doubleSided: true }, color: 'uniform', colorParams: { value: Color(0x08bfe8) } })
        if (ligand) ids.ligand = (await currentPlugin.builders.structure.representation.addRepresentation(ligand, { type: 'ball-and-stick', typeParams: { sizeFactor: .34 }, color: 'element-symbol' })).ref
        if (cancelled) return
        representations.current = ids
        currentPlugin.handleResize()
        currentPlugin.managers.camera.reset()
        currentPlugin.canvas3d?.requestCameraReset({ durationMs: 0 })
        const camera = currentPlugin.canvas3d?.camera
        if (camera) camera.setState({ radius: camera.state.radius * 0.78 }, 0)
        onLoadedRef.current(info, !!ids.ligand)
      } catch (error) {
        if (!cancelled && error instanceof DOMException && error.name === 'AbortError') return
        if (!cancelled) onErrorRef.current(error instanceof Error ? error.stack ?? error.message : '구조를 불러오지 못했습니다.')
      }
    }
    void load()
    return () => { cancelled = true; abort.abort() }
  }, [pluginReady, source, surfaceInitiallyVisible, surfaceResolution, showcaseStyle])
  useEffect(() => {
    const state = showcase.current
    if (!state) return
    state.anchors = sceneAnchors(state.atoms, visiblePockets)
    if (state.anchors[0]) focusCameraOnPocket(state.plugin, state.atoms, state.anchors[0], 550)
    state.placeLabels()
    void updateShowcaseOverpaint(state.plugin, state.overpaintRef, state.data, visiblePockets)
  }, [visiblePockets, showcaseReady])
  useEffect(() => {
    const state = showcase.current
    const canvas = state?.plugin.canvas3d?.webgl.gl.canvas as HTMLCanvasElement | undefined
    if (!state || !canvas) return
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      const camera = state.plugin.canvas3d?.camera
      if (!camera) return
      const protein = centroid(state.atoms.filter(atom => !atom.het))
      const delta = Vec3.sub(Vec3(), protein, camera.target)
      if (Vec3.magnitude(delta) < 1e-3) return
      const position = Vec3.add(Vec3(), camera.position, delta)
      // Preserve the current view direction/distance, but make subsequent trackball rotation use protein center.
      camera.setState({ target: protein, position }, 0)
    }
    canvas.addEventListener('pointerdown', onPointerDown, true)
    return () => canvas.removeEventListener('pointerdown', onPointerDown, true)
  }, [showcaseReady])
  if (!pockets) return <div ref={host} className="absolute inset-0 overflow-hidden" />
  return <div className="absolute inset-0 overflow-hidden">
    <div ref={host} className="absolute inset-0" style={{ position: 'absolute', inset: 0, zIndex: 0, isolation: 'isolate' }} />
    {visiblePockets.map(p => <span key={p.key} ref={el => { labels.current[p.key] = el }} className={`scene-label scene-label-${p.tone} is-active`}>{p.label}</span>)}
  </div>
})

