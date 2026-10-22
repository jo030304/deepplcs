import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { PluginContext } from 'molstar/lib/mol-plugin/context'
import { DefaultPluginSpec } from 'molstar/lib/mol-plugin/spec'
import { PluginConfig } from 'molstar/lib/mol-plugin/config'
import { setSubtreeVisibility } from 'molstar/lib/mol-plugin/behavior/static/state'
import { Color } from 'molstar/lib/mol-util/color'
import { MolScriptBuilder as MS } from 'molstar/lib/mol-script/language/builder'
import { inspectPdb } from '../data/demoData'
import type { PocketResidue, StructureInfo, StructureSource, ViewerState } from '../data/demoData'
export interface ViewerHandle { setVisible: (key: keyof ViewerState, visible: boolean) => void; reset: () => void }
interface Props {
  source: StructureSource; pocket: PocketResidue[]
  onLoaded: (info: StructureInfo, hasLigand: boolean, hasPocket: boolean) => void
  onError: (message: string) => void
}
export const MolstarViewer = forwardRef<ViewerHandle, Props>(function MolstarViewer({ source, pocket, onLoaded, onError }, ref) {
  const host = useRef<HTMLDivElement>(null)
  const instance = useRef<PluginContext | null>(null)
  const representations = useRef<Partial<Record<keyof ViewerState, string>>>({})
  useImperativeHandle(ref, () => ({
    setVisible(key, visible) {
      const p = instance.current, id = representations.current[key]
      if (p && id) setSubtreeVisibility(p.state.data, id, !visible)
    },
    reset() { instance.current?.managers.camera.reset() },
  }), [])
  useEffect(() => {
    const parent = host.current!
    const canvas = document.createElement('canvas')
    canvas.className = 'mol-canvas'
    canvas.setAttribute('aria-label', '단백질 3D 구조. 드래그로 회전하고 스크롤로 확대합니다.')
    parent.appendChild(canvas)
    const plugin = new PluginContext({ ...DefaultPluginSpec(), config: [[PluginConfig.VolumeStreaming.Enabled, false]] })
    const abort = new AbortController()
    let cancelled = false, settled = false, disposed = false
    const dispose = () => {
      if (!disposed) {
        disposed = true

        try {
          // Mol*가 내부 ResizeObserver를 정리할 때 canvas가 아직 DOM에
          // 남아 있어야 하므로, plugin.dispose() 이후에 canvas를 제거한다.
          plugin.dispose()
        } finally {
          canvas.remove()
        }
      }
    }
    const resize = new ResizeObserver(() => { plugin.handleResize() })
    async function load() {
      try {
        await plugin.init()
        if (cancelled) return
        if (!await plugin.initViewerAsync(canvas, parent)) throw new Error('WebGL 초기화에 실패했습니다. 브라우저 하드웨어 가속을 확인해 주세요.')
        if (cancelled) return
        plugin.canvas3d?.setProps({ renderer: { backgroundColor: Color(0x0b1422) }, camera: { helper: { axes: { name: 'off', params: {} } } } })
        resize.observe(parent)
        let text = source.text
        if (text === undefined) {
          const response = await fetch(source.url!, { signal: abort.signal })
          if (!response.ok) throw new Error(`PDB를 불러오지 못했습니다 (${response.status}). 로컬 PDB 파일을 열어 주세요.`)
          text = await response.text()
        }
        const info = inspectPdb(text)
        if (cancelled) return
        const data = await plugin.builders.data.rawData({ data: text, label: source.name })
        const trajectory = await plugin.builders.structure.parseTrajectory(data, 'pdb')
        const model = await plugin.builders.structure.createModel(trajectory)
        const structure = await plugin.builders.structure.createStructure(model)
        const polymer = await plugin.builders.structure.tryCreateComponentStatic(structure, 'polymer')
        const ligand = await plugin.builders.structure.tryCreateComponentStatic(structure, 'ligand')
        const ids: Partial<Record<keyof ViewerState, string>> = {}
        if (polymer) {
          ids.cartoon = (await plugin.builders.structure.representation.addRepresentation(polymer, { type: 'cartoon', color: 'uniform', colorParams: { value: Color(0x54d7c0) } })).ref
          ids.surface = (await plugin.builders.structure.representation.addRepresentation(polymer, { type: 'molecular-surface', typeParams: { alpha: .32, ignoreHydrogens: true }, color: 'uniform', colorParams: { value: Color(0x54b6cf) } }, { initialState: { isHidden: true } })).ref
        }
        if (ligand) ids.ligand = (await plugin.builders.structure.representation.addRepresentation(ligand, { type: 'ball-and-stick', color: 'element-symbol' })).ref
        if (pocket.length) {
          const expression = MS.struct.combinator.merge(pocket.map(r => MS.struct.generator.atomGroups({
            'chain-test': MS.core.rel.eq([MS.struct.atomProperty.macromolecular.auth_asym_id(), r.chain]),
            'residue-test': MS.core.logic.and([
              MS.core.rel.eq([MS.struct.atomProperty.macromolecular.auth_seq_id(), r.residue]),
              MS.core.rel.eq([MS.struct.atomProperty.macromolecular.pdbx_PDB_ins_code(), r.insertionCode ?? '']),
            ]),
          })))
          const component = await plugin.builders.structure.tryCreateComponentFromExpression(structure, expression, 'pocket', { label: 'Binding pocket' })
          if (component) ids.pocket = (await plugin.builders.structure.representation.addRepresentation(component, { type: 'ball-and-stick', color: 'uniform', colorParams: { value: Color(0xf5be67) } })).ref
        }
        if (cancelled) return
        instance.current = plugin
        representations.current = ids
        plugin.managers.camera.reset()
        onLoaded(info, !!ids.ligand, !!ids.pocket)
      } catch (error) {
        if (!cancelled) onError(error instanceof Error ? error.message : '구조를 불러오지 못했습니다.')
      } finally { settled = true; if (cancelled) dispose() }
    }
    void load()
    return () => {
      cancelled = true
      abort.abort()
      resize.disconnect()
      instance.current = null
      representations.current = {}
      // In-flight Mol* tasks finish before disposing their context, including StrictMode remounts.
      if (settled) dispose()
    }
  }, [source, pocket, onLoaded, onError])
  return <div ref={host} className="absolute inset-0 overflow-hidden rounded-b-xl" />
})

