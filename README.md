# DeepPLCS Visualizer

Local React + TypeScript + Tailwind workspace using a headless Mol* PluginContext.

## Run

```powershell
npm install
npm run dev
```

Open http://localhost:5173/. Validate with `npm run build` and `npm run lint`.

## Structures

The workspace starts empty. Use Open PDB to choose a local structure. The selected file
replaces the current structure. Local files are read
in the browser, not uploaded.
The viewer displays the first PDB model. Cartoon and Surface control polymer geometry;
Ligand controls Mol*'s ligand selection (not all hetero atoms, such as water or ions).
Reset restores representations and the camera. Download PDB saves the loaded source.

Use a complex PDB from a docking run to view protein and ligand together. The viewer
reads the uploaded PDB directly, so the docking result should contain protein ATOM
records and ligand HETATM records when ligand display is needed. No backend endpoint
is required for this test visualizer.

## Components

- `MolstarViewer.tsx`: load/parse PDB, create representations, and dispose context.
- `StructurePanel.tsx`: local PDB file controls.
- `AnalysisPanel.tsx`: PDB metadata and hetero residue summary.
- `ViewerToolbar.tsx`: representation toggles, reset and download.
- `data/demoData.ts`: data contracts and input validation.

Company PDB files in `public/demo/` are excluded from Git. Keep approved backups separately.
No GitHub push or deployment is performed by this application.
