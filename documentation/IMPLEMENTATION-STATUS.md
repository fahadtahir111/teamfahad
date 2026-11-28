# BUBBLOE — Implementation Status

**Deliverable K (implementation phases and testing criteria).** Also the index for this document set.
Last updated: 2026-11-28

---

## Document set

| Document | Deliverables |
|---|---|
| [ROUTE-INVENTORY.md](./ROUTE-INVENTORY.md) | A — every route, categorized, with existing functionality |
| [TECHNICAL-AUDIT.md](./TECHNICAL-AUDIT.md) | B, I, J, L — functionality audit, structure, performance/mobile, risks |
| [ANIMATION-SPECIFICATIONS.md](./ANIMATION-SPECIFICATIONS.md) | C, D, H — concepts, storyboards, engine architecture |
| [ASSET-MANIFEST.md](./ASSET-MANIFEST.md) | E, F, G — Blender production, asset registry, required resources |
| TEST-REPORT.md | Not created yet — written when there is something to test. Creating it now would be an empty file |

---

## Current status: PHASE 0 COMPLETE — Phase 2 CLEARED to start

Phase 0 (full audit) is done. Nothing has been coded, no dependency installed, no file in `src/` modified.
Two of the five blockers cleared on 2026-11-28; Phase 2 engine work can now proceed on placeholder geometry.

### Blockers

| # | Blocker | Status |
|---|---|---|
| ~~B0~~ | Prior 3D stack stripped out, reason unknown | **RESOLVED** — scope pivot, not failure. Stack proven on this exact Next/React/reactCompiler config. Restore from `HEAD`. TECHNICAL-AUDIT 1.1.1-1.1.3 |
| ~~B1~~ | 24 uncommitted changes, no rollback point | **RESOLVED** — committed as `6497c07` on `safety/pre-3d-transformation`; `master` untouched at `b09315f` |
| B2 | No authentic product/branding assets — `REQ-01`..`REQ-08` | **OPEN — you.** Blocks final visuals only, not engine work (a proven placeholder can exists, ASSET-MANIFEST 5.2) |
| B3 | Nutrition and ingredient data unverified — `REQ-09`, `REQ-10` | **OPEN — you.** Blocks the Energy Science scenes specifically |
| B4 | Blender not running with the MCP addon (`localhost:9876` refused) | **OPEN — you.** Blocks Phase 3 asset production |
| B5 | Open decisions | **MOSTLY RESOLVED** — `DEC-01`, `DEC-02`, `DEC-03`, `DEC-06` decided. `DEC-04` (GSAP) and `DEC-05` (unused token) remain |

### Decisions recorded 2026-11-28

| ID | Decision |
|---|---|
| `DEC-01` | **BERRY BLAST gets a full 4th flavour world** — own can, environment, HDRI, palette. Add a `--brand-berry` token (`#D8B4FE`) |
| `DEC-02` | **Admin excluded from the 3D treatment** — all 11 pages left as they are |
| `DEC-03` | **No new pages** — Careers, Science and legal pages are not created |
| `DEC-06` | **Restore the R3F stack from `HEAD`** at the versions already proven to work |

---

## Phases

Phase 0 numbering follows the brief.

### Phase 0 — Full audit · **COMPLETE**

- [x] Repository inspected
- [x] Every route discovered from source (22 pages, 2 layouts, 25 API routes)
- [x] Existing functionality identified
- [x] Available assets inventoried (**zero 3D assets**)
- [x] Blender MCP connectivity tested — **not connected, reported honestly**
- [x] Route inventory created
- [x] Technical audit created
- [x] Creative concept written for every existing route
- [x] Asset manifest created
- [x] Working-tree divergence discovered and documented

### Phase 1 — Creative direction · blocked on `DEC-01`..`DEC-05`

Storyboards exist in ANIMATION-SPECIFICATIONS. They are provisional until the decisions land — `DEC-01` (Berry Blast) changes the flavour-world count, `DEC-04` changes the engine.

### Phase 2 — Core engine · partially unblockable

Can proceed after **B0**, B1 and `DEC-04` without any asset:

- [ ] Resolve `DEC-06` — **restore** the R3F stack from `HEAD` or reinstall deliberately. Do not reinstall blindly; reproduce the original failure first if there was one
- [ ] Keep the uncommitted removal of `mongodb` / `mysql2` (correct — unused by Prisma/Postgres)
- [ ] Add `gsap` per `DEC-04`
- [ ] **Verify R3F against `reactCompiler: true`** with a trivial scene — unproven combination, validate before building on it
- [ ] `Stage` (single `<Canvas>`), `SceneManager`, `CameraManager`
- [ ] `TimelineManager` with guaranteed trigger teardown on route change
- [ ] `AssetLoader` + global preloader (recover `Preloader.tsx` from `HEAD` first)
- [ ] `QualityManager` and the three render modes (Full / Reduced / None)
- [ ] Performance harness; capture **baseline** numbers before any 3D ships

Gate: the engine runs with primitives, every route still works, and the None mode leaves every page fully usable.

### Phase 3 — Blender asset production · blocked on B2, B4

Order per the brief: refrigerator → doors → cans → materials → can animation → flavour assets → liquid/environment.
Until B4 clears, output is standalone `bpy` scripts only, with results **unverified by me**.

### Phase 4 — Homepage · blocked on Phase 2 + 3

### Phase 5 — Remaining pages · blocked on Phase 4

Every route in ROUTE-INVENTORY gets its storyboard implemented. Admin excluded pending `DEC-02`.

### Phase 6 — Functional integration

Verify commerce did not regress: navigation, product selection, cart, checkout, coupon validation, forms, order creation, inventory reservations.

### Phase 7 — QA · see testing criteria below

### Phase 8 — Final polish

---

## Testing criteria

### Per-route completion gate

From the brief. A route is complete only when **all ten** hold:

1. The actual route works
2. Content is correct
3. Required assets are validated — present **and verified rendering in the running site**
4. Animations work
5. Interactions work
6. Navigation works
7. Mobile works
8. Performance is acceptable against the section 7.2 budgets
9. Existing functionality is preserved
10. No critical runtime errors

"The design looks good" is not on this list and does not substitute for any item.

### Phase 7 matrix

| Dimension | Cases |
|---|---|
| Browsers | Chrome, Edge, Firefox, Safari where available |
| Devices | Desktop, tablet, mobile — **real hardware, not emulation** |
| Modes | Reduced-motion, low-performance tier, WebGL disabled |
| Navigation | Direct route access, refresh, browser back/forward, skip controls |
| Failure | Asset load failure, WebGL init failure, API failure, DB unavailable |
| Commerce | Full purchase path end to end, coupon validation, out-of-stock |

### Regression baseline to capture BEFORE any change

Measure and record now, so later claims are comparable:

- [ ] `npm run build` output: route sizes, first-load JS per route
- [ ] Lighthouse on `/`, `/flavours`, `/shop`, `/checkout`
- [ ] Checkout completes end to end on the current build
- [ ] Console clean / existing errors catalogued

Without this baseline there is no way to prove the transformation did not regress the site.

---

## Rules carried from the brief

Enforced for the duration of this project:

1. Never rewrite the whole project blindly
2. Never remove existing functionality unnecessarily
3. Never create duplicate pages or modules
4. Never use random visual assets — no stock, Unsplash, Pexels, or AI-generated product imagery
5. Never invent product information
6. Never fake ecommerce functionality
7. Never claim an animation is implemented when it is a placeholder
8. Never claim Blender execution succeeded without verifying the result
9. Never skip asset validation
10. Never ignore mobile performance
11. Never give all pages identical layouts
12. Never sacrifice usability for animation
13. Never add unnecessary dependencies
14. Never overwrite source assets without approval
15. Never mark an incomplete page as finished
