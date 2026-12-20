# ENCHANTED LIBRARY · 魔法藏书阁

A standalone 3D interactive learning-book project.

**Repository:** `lindanda-1/enchanted-library`  
**Visibility:** Public  
**Project language:** Chinese-first, with English project documentation where useful.

## Vision

Build a magical, realistic, interactive digital library where learners can open physical-looking books, turn pages, explore textbook content, and interact with 3D models, experiments, and learning activities.

## Product scope

- Shared immersive desk / room environment and book-selection experience.
- Independent Chinese, Mathematics, and Science book modules.
- Realistic 3D book geometry, page-turning, camera transitions, and sound.
- Science learning activities, including magnification, microscope exploration, cells, and microorganisms.
- Responsive desktop and mobile browser experience, with iPhone Safari as an important test target.
- A separate online preview environment and a separately approved production release.

## Repository independence

This repository is the sole home for Enchanted Library source code, assets, project documentation, build tooling, and release workflows.

It must remain independent from the NightGiant game repository. Do not place NightGiant game code here, and do not merge this project into the NightGiant repository.

## Architecture principles

1. **Preserve before changing.** Recover and verify existing working implementations before rewriting anything.
2. **Separate subjects.** Chinese, Mathematics, and Science have independent book covers, content data, assets, and interaction modules.
3. **Share only the platform.** The desk scene, book shell, camera, page-turn engine, navigation, and audio may be shared through explicit interfaces.
4. **No destructive integration.** A subject integration must not silently replace another subject's visual assets or interactions.
5. **Preview is not production.** Development previews and production releases must use separate deployment targets.
6. **Evidence-based acceptance.** A successful build is not proof of browser, touch, WebGL, media, or interaction acceptance. Record what was actually tested.
7. **Respect content rights.** Do not publish copyrighted textbook page scans, private offline textbook packages, or other materials without clear permission. Keep restricted source materials out of this public repository.

## Planned repository layout

```text
enchanted-library/
├── README.md
├── docs/
│   ├── PROJECT-CHARTER.md
│   ├── ARCHITECTURE.md
│   ├── RECOVERY-PLAN.md
│   └── PROGRESS.md
├── src/
│   ├── core/          # shared 3D book and scene engine
│   └── subjects/
│       ├── chinese/
│       ├── mathematics/
│       └── science/
├── assets/
│   ├── shared/
│   └── subjects/
├── tests/
├── tools/
└── .github/workflows/
```

This is the target structure, not a claim that all folders or modules have already been migrated.

## Recovery baseline

The previous implementation was developed in:

- Repository: [NightGiant-play](https://github.com/lindanda-1/NightGiant-play)
- Branch: `science-explorer`
- Known source baseline commit: `97abea89d0a9df07b1c21d204e9745e5a6b2b5c0`
- Known V3.0 interactive learning commit: `86bb2a169f8a12ccc990fe135eefbde2d7f9d27d`

These are recovery references only. Before migration, inspect the current source branch, its later commits, and any uncommitted Codex workspace changes. Do not blindly reset or overwrite newer work.

## Current status

- [x] Public GitHub repository created.
- [ ] Existing source and assets inventoried.
- [ ] Verified implementation migrated from the old repository.
- [ ] Confirmed Chinese and Mathematics covers restored to the user's approved designs.
- [ ] Science 3D interactions recovered and regression-tested.
- [ ] Independent preview deployment configured.
- [ ] Desktop and iPhone Safari acceptance completed.
- [ ] Production release approved.

## Development rule

Every change must state: files changed, reason, build/test commands, actual test results, known limitations, and commit SHA. Never report a feature as restored or tested without evidence.
