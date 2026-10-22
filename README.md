# DeepPLCS Visualizer

Local React + TypeScript + Tailwind workspace using a headless Mol* PluginContext.

## Run

```powershell
npm install
npm run dev
```

Open http://localhost:5173/. Validate with `npm run build` and `npm run lint`.

## Structures

`public/demo/target.pdb` loads automatically. Open PDB replaces the current structure
and clears the old pocket selection. Local files are read in the browser, not uploaded.
The viewer displays the first PDB model. Cartoon and Surface control polymer geometry;
Ligand controls Mol*'s ligand selection (not all hetero atoms, such as water or ions).
Reset restores representations and the camera. Download PDB saves the loaded source.

Use a complex PDB to view protein and ligand together. A separate docking ligand overlay
and backend job integration are future work; no backend endpoint is configured.

## Pocket JSON

Open a JSON with PDB author chain IDs and residue numbers, for example:

```json
{ "residues": [{ "chain": "A", "residue": 42, "insertionCode": "" }] }
```

This is a schema example, not a predicted pocket. No binding site or docking score is
invented for the target demo. Pocket selection uses chain, residue number and optional
insertion code. Unmatched selections are indicated in the analysis panel.

## Components

- `MolstarViewer.tsx`: load/parse PDB, create representations, select pocket, dispose context.
- `StructurePanel.tsx`: local structure and pocket file controls.
- `AnalysisPanel.tsx`: PDB metadata and supplied pocket list.
- `ViewerToolbar.tsx`: representation toggles, reset and download.
- `data/demoData.ts`: data contracts and input validation.

Company PDB files in `public/demo/` are excluded from Git. Keep approved backups separately.
No GitHub push or deployment is performed by this application.
