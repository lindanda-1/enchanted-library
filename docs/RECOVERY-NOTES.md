# Recovery and migration notes

## Source baseline
- Origin repository: https://github.com/lindanda-1/NightGiant-play
- Source branch: `science-explorer`
- Baseline commit: `97abea89d0a9df07b1c21d204e9745e5a6b2b5c0`
- Science V3.0 implementation parent: `86bb2a169f8a12ccc990fe135eefbde2d7f9d27d`

## Migrated in this commit
- Editable V3.0 source modules and UI fragments under `src/`
- Shared room, microscopy and preview images under `assets/images/`
- Three.js runtime and its MIT license under `vendor/`
- Build and encoding tools under `tools/`
- Student guide and source-attribution index
- Three optimized lesson clips copied into `docs/`

## Intentionally not copied
- NightGiant game files and game assets
- Historical monolithic archives and duplicate ZIP bundles
- Private textbook page scans and any private offline textbook package
- Original microscopy master footage; optimized licensed clips are sufficient for the web build

## Remaining migration action
The fourth optimized clip (`docs/onion.mp4`) is imported by the recovery workflow from the exact source baseline commit. The workflow then builds and checks the online and offline editions before deploying the GitHub Pages preview. The source repository remains unchanged.

## Important scope note
This is a preserved V3.0 recovery baseline. It does not yet claim that the newly approved Grade 5 second-semester Chinese and Mathematics covers have been integrated, or that all science interactions have passed current desktop/iPhone acceptance. Those are subsequent tasks.
