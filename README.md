# ENCHANTED LIBRARY · 魔法藏书阁

A standalone 3D interactive learning-book project.

**Repository:** `lindanda-1/enchanted-library`  
**Visibility:** Public  
**Project language:** Chinese-first, with English project documentation where useful.

**跨学科交互规范**　[书页互动开发准则](docs/INTERACTION.md) · 以用户已确认的科学第三课为准。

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

The existing V3.0 implementation is currently preserved in its original working layout (`src/`, `assets/`, `docs/`, `tools/`, and `vendor/`) on the recovery branch. The modular `core/` and `subjects/` layout above is the next refactoring target; do not move or rewrite files until the V3.0 baseline is verified.

## Recovery baseline

The previous implementation was developed in:

- Repository: [NightGiant-play](https://github.com/lindanda-1/NightGiant-play)
- Branch: `science-explorer`
- Known source baseline commit: `97abea89d0a9df07b1c21d204e9745e5a6b2b5c0`
- Known V3.0 interactive learning commit: `86bb2a169f8a12ccc990fe135eefbde2d7f9d27d`

These are recovery references only. The V3.0 source and runtime assets have now been copied into the `recovery/science-v3-baseline` branch, without changing the NightGiant repository. The source baseline remains available at its original repository and commit for comparison. Do not blindly reset or overwrite newer work.

## Current status

- [x] Public GitHub repository created.
- [x] Existing V3.0 source and runtime asset dependencies inventoried.
- [x] V3.0 editable source, Three.js runtime, shared images, licensed media, guide, and build tooling migrated to `recovery/science-v3-baseline`.
- [x] Clean GitHub Actions build of web and offline editions passed.
- [x] Migration PR #1 merged into `main`.
- [ ] Confirmed Grade 5 second-semester Chinese and Mathematics covers restored to the user's approved designs.
- [ ] Science 3D interactions regression-tested on desktop and iPhone Safari.
- [x] GitHub Pages enabled for the V3 baseline. Independent V4.0 test deployment confirmed.
- [ ] Production release approved.

Migration PR: [#1 — merged](https://github.com/lindanda-1/enchanted-library/pull/1)

Current recovery branch: `recovery/science-v3-baseline`.

GitHub Pages deployment 8701095482 succeeded for stable revision 1fc2871. Keep the manual Pages workflow reserved for approved releases. Test builds have their own static deployment.

## V4 development

- [V4.0 desk preview](https://enchanted-library-v40.nirenlin.chatgpt.site/) and [V4.1 local PDF trial](https://enchanted-library-v40.nirenlin.chatgpt.site/v4-1.html)
- [Build and test instructions](reader/v4/README.md)
- [Verified scope, missing pages and limitations](docs/PROGRESS.md)

## Development rule

Every change must state: files changed, reason, build/test commands, actual test results, known limitations, and commit SHA. Never report a feature as restored or tested without evidence.
