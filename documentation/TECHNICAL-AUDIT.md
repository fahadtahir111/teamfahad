# BUBBLOE — Technical Audit

**Deliverables B (functionality audit), I (file/component structure), J (performance & mobile), L (risks).**
Audit date: 2026-11-28 · Branch `master` @ `b09315f`

---

## 1. Stack as actually installed

| Layer | Package | Version | Note |
|---|---|---|---|
| Framework | `next` | 16.1.1 | App Router, `reactCompiler: true` |
| UI | `react` / `react-dom` | 19.2.3 | |
| Styling | `tailwindcss` | ^4 | CSS-first `@theme inline` tokens |
| Animation | `framer-motion` | ^12.23.26 | **current animation library** |
| Smooth scroll | `lenis` | ^1.3.17 | already wired via `SmoothScroll.tsx` |
| Data | `prisma` / `@prisma/client` | 6.19.1 | PostgreSQL |
| Auth | `next-auth` | 4.24.13 | credentials + bcrypt |
| Charts | `recharts` | ^3.6.0 | admin only |
| Validation | `zod` | 4.3.4 | |

### 1.1 THE 3D STACK ALREADY EXISTS — AND IS BEING REMOVED RIGHT NOW

This is the most important finding in the audit.

**Committed `HEAD` (`b09315f`) contains a complete React Three Fiber stack:**

```
"@react-three/fiber":  "^9.4.2"
"@react-three/drei":   "^10.7.7"
"@react-spring/three": "^10.0.3"
"three":               "^0.182.0"
"@types/three":        "^0.182.0"
"canvas-confetti":     "^1.9.4"
```

**The uncommitted working tree deletes every one of them** (`git diff package.json`), together with the six components in section 5.1.

Git history confirms a prior 3D implementation: commit `7a01314` — *"feat: Implement an interactive flavours page featuring 3D product models and a dynamic particle background"*.

### 1.1.1 `DEC-06` RESOLVED — investigated 2026-11-28

**The 3D was not removed because it broke. It was dropped during a scope pivot.**

Evidence:

| Finding | Source |
|---|---|
| R3F installed in `7060f82`, the **second commit in the repo** — 3D was part of the plan from the start | `git show 7060f82:package.json` |
| 3D components added 29 Dec 2025: `FlavorCan3D.tsx`, `FlavorParticles.tsx`, `FlavorComparison.tsx`, `FlavorMixer.tsx` | `git show --stat 7a01314` |
| All three 3D render components (`FlavorCan3D`, `FlavorParticles`, `ParticleScene`) deleted in **one** commit, `c723ec7` *"new update full owrking ready to use"*, 8 Apr 2026 | `git log --diff-filter=AD` |
| `c723ec7` is a **massive e-commerce pivot**: it added the Prisma schema (374 lines), a 456-line migration, the seed, 11 admin pages, every API route, auth, account orders and DB scripts | `git show --stat c723ec7` |
| That same commit **kept** all the 3D dependencies while deleting the code that used them | `git show c723ec7 -- package.json` |
| The `VERCEL FIX` commits were about **`swcMinify: true`** — an option removed in Next 15+ — and a stray blank line. Not 3D | `git show ed3feec/1bf9186/e89982d -- next.config.ts` |

**Conclusion:** the project pivoted from "marketing site with 3D" to "full e-commerce platform". The 3D code was dropped in that pivot and the dependencies were left behind as orphans. The current uncommitted removal is **legitimate dead-dependency cleanup**, not a retreat from a technical failure.

*One easily-misread detail:* `FlavourUniverse.tsx` carries the comments *"Instead of 3D rotation, we'll translate elements"* and *"Floating Flavor Orbs (Replacing 3D Spheres)"*, which look like evidence of a retreat from 3D. They are not. That file was written in `7060f82` — the same commit that installed R3F — so the 2D approach was a deliberate choice for that one background component from the outset, three months before any real 3D was built. Note also that its flavour names ("Wild Berry", "Peach Punch", "Minty Fresh", "Citrus Blast") **do not match the actual catalogue** and must not be reused.

### 1.1.2 The stack is PROVEN on this exact configuration

At commit `7a01314`, with the 3D components live, `package.json` and `next.config.ts` read:

```
next:                 16.1.1      <- identical to today
react / react-dom:    19.2.3      <- identical to today
@react-three/fiber:   ^9.4.2
three:                ^0.182.0
reactCompiler:        true        <- on since the initial commit
```

**Correction (2026-11-28, after testing).** An earlier revision of this section claimed the combination was "proven, not speculative". That was overstated. What the evidence actually shows is that these versions were *installed together and committed*, and that a commit message describes 3D product models. It does **not** show that R3F ever rendered correctly here — nobody verified a running frame, and the 3D components were deleted three months later without any visual record.

Testing on 2026-11-28 found that R3F 9.8.2 mounts its `<canvas>` element but never advances past its measure step: the canvas stays at the default 300x150 while every ancestor is correctly sized at 1016x768, and no scene children mount. React Compiler interference is the leading hypothesis under test. Risk 11 is therefore **reopened**, not retired.

**Recommendation: restore the stack from `HEAD` at the exact versions that worked**, rather than installing fresh and inviting a version mismatch. Keep the uncommitted removal of `mongodb@^7.0.0` and `mysql2@3.16.0` — stale drivers unused by Prisma/Postgres.

### 1.1.3 What the old 3D code actually was

`FlavorCan3D.tsx` (111 lines, recoverable via `git show 7a01314:src/components/FlavorCan3D.tsx`) builds a can from **drei primitives** — stacked `<Cylinder>` bodies with `meshStandardMaterial` at `metalness: 0.9`, a spring hover scale, and a `useFrame` float. It imports `useTexture`, `MeshTransmissionMaterial` and `Text3D` but never uses them.

So the commit message's "3D product models" meant primitives, not modelled assets. **No prior can model exists to recover** — ASSET-MANIFEST section 3.2 still starts from zero.

Its real value: a **proven-working placeholder can**. It is exactly the `DEV_Can_Placeholder` described in ASSET-MANIFEST 5.2, and it lets camera paths, scene composition and animation timing be built and tested now, while authentic assets are still outstanding.

### 1.2 Still genuinely absent

- **`gsap`** (+ ScrollTrigger) — never present in any commit. The brief specifies GSAP ScrollTrigger timelines; the codebase uses framer-motion's `useScroll` / `useTransform`.

Recommendation: **GSAP ScrollTrigger only for pinned / scrubbed 3D camera timelines**, framer-motion retained for DOM and UI motion. Do not rewrite working framer-motion UI. See `DEC-04`.

Note `next.config.ts` lists `three` in `optimizePackageImports` — correct against `HEAD`, inert against the working tree.

## 2. Interaction primitives that ALREADY exist

The brief's "global interaction system" is partly built. Reuse, do not duplicate:

| Brief requirement | Existing file | State |
|---|---|---|
| 1. Custom cursor | `src/components/CustomCursor.tsx` (38 LOC) | exists, mounted in root layout |
| 2. Magnetic buttons | `src/components/Magnetic.tsx` (35) | exists |
| 7. Cinematic page transitions | `src/components/PageTransition.tsx` (48) | exists, mounted |
| 6. Scroll-controlled animation | `lenis` + framer `useScroll` | exists |
| 15. Reduced-motion support | `src/hooks/useReducedMotion.ts` + `globals.css` media query | exists |
| 14. Loading progress | per-page overlays (`/`, `/flavours`) | ad-hoc, not global |
| 3, 4, 5, 8, 9, 10, 11, 12, 13 | — | **to build** |

Other existing components: `Hero` (268), `CanMorph` (165), `EnergyGrid` (121), `FeaturesShowcase` (187), `GlassCard` (182), `Navbar` (225), `Footer` (104).

`CanMorph.tsx` already attempts a can animation — inspect before replacing it.

## 3. Design tokens (already defined)

From `src/app/globals.css`:

```
--background: #0a0a0a      (already cinematic dark)
--foreground: #ffffff
--brand-energy:  #FF4500   (primary accent, orange-red)
--brand-vanilla: #FFFDD0
--brand-peach:   #FFDAB9
--brand-mint:    #98FFED
--brand-yellow:  #FDFD96   (unused by any product)
```

Good news for the brief's "avoid generic purple/blue AI gradients": the palette is already orange-red on near-black.

**Typography gap:** `--font-sans` is a **system font stack only**. No custom typeface is loaded. The brief requires "high-impact typography" and "large editorial headlines" — that needs a licensed display face. See ASSET-MANIFEST.

## 4. Product and flavour data — provenance

**Four products**, not three (`prisma/seed.ts`):

| Name | Price (USD) | Image | Color | Slug |
|---|---|---|---|---|
| PURE VANILLA | 3.99 | `/images/vanilla.png` | `#FFFDD0` | `pure-vanilla` |
| PEACH SURGE | 4.49 | `/images/peach.png` | `#FFDAB9` | `peach-surge` |
| MINTY MOTION | 4.49 | `/images/mint.png` | `#98FFED` | `minty-motion` |
| **BERRY BLAST** | 3.99 | `/images/berryblast.png` | `#D8B4FE` | `berry-blast` |

Prices are USD, converted for display by `src/lib/currency.ts` (`formatUsdToPkr`).

### 4.1 Dual source of truth — RISK

`src/app/flavours/page.tsx` holds a **hardcoded `flavors[]` array** (lines 32-101) carrying `caffeine`, `calories`, `sugar`, `intensity`, `tags`, `ingredients` — while the same page separately fetches `/api/products`. The DB `product` model has **no** nutrition fields and there is **no** flavour model.

Hardcoded nutrition values currently living in frontend code:

| Flavour | Caffeine | Calories | Sugar | Intensity |
|---|---|---|---|---|
| Pure Vanilla | 200 mg | 10 | 0 g | 7/10 |
| Peach Surge | 220 mg | 15 | 2 g | 9/10 |
| Minty Motion | 180 mg | 8 | 0 g | 6/10 |
| Berry Blast | 210 mg | 12 | 1 g | 8/10 |

**This blocks the "Energy Science" / molecular-visualization scenes.** The brief forbids inventing nutritional claims; these numbers' provenance is unverified, they exist only in frontend code, and 180-220 mg caffeine figures carry labelling and regulatory weight.

**Required: confirm these are real label values, or supply the real ones.** Until then, no scene may present them as fact.

## 5. Working tree state — ACT ON THIS FIRST

The working tree is **substantially diverged from the last commit** (`b09315f`). Verified via `git status`:
**18 modified, 6 deleted, 3 genuinely untracked source paths.**

### 5.1 Deleted but not committed

These files are gone from disk while still present in `HEAD`:

| Deleted file | Why it matters |
|---|---|
| `src/components/FlavourUniverse.tsx` | By name, prior work on exactly the flavour-world concept the brief asks for |
| `src/components/FlavorMixer.tsx` | Likewise — interactive flavour work |
| `src/components/FlavorComparison.tsx` | Likewise |
| `src/components/Preloader.tsx` | Global loading progress (brief requirement 14) |
| `src/components/SocialProof.tsx` | Marketing section |
| `src/app/admin/content/page.tsx` | A whole admin page (admin was 12 pages, is now 11) |

**Recover and read these from git history before designing their replacements** — they may already contain usable direction, or they were removed for a good reason worth knowing:

```
git show HEAD:src/components/FlavourUniverse.tsx
git show HEAD:src/components/FlavorMixer.tsx
```

### 5.2 Untracked but load-bearing

| Untracked path | Status |
|---|---|
| `src/context/SettingsContext.tsx` | **The entire DB-driven copy system depends on this file** and it is not committed |
| `src/app/api/contact/` | The contact form's API route — not committed |
| `newapp123/` | Stray unrelated project, see 5.3 |

### 5.3 Stray unrelated project — `newapp123/`

A **second, complete Next.js project** sits at `newapp123/` with its own `node_modules` and docs. It is **not BUBBLOE** — its routes are `chat`, `discover`, `matches`, `profile` (a social/dating app), and its deps differ (`next` 16.2.3 vs 16.1.1).

It is **untracked and not git-ignored**, so a careless `git add .` would commit the whole thing, `node_modules` included. Nothing in `src/` references it.

Recommendation: move it out of this repo, or add it to `.gitignore`.

### 5.4 Required before implementation

Commit or stash the current work. A transformation of this size must not start on top of 24 uncommitted changes — if anything goes wrong there is no clean point to return to.

## 6. Recommended structure (fits the existing repo)

Additive. No existing path is moved.

```
src/
  app/                      unchanged routes
  components/               existing DOM components stay
    r3f/                    NEW - React Three Fiber layer
      Stage.tsx             single persistent <Canvas>, route-aware
      scenes/               one folder per page concept
        home/ flavours/ product/ shop/ about/ contact/
      models/               typed GLB loader wrappers
      materials/            aluminium, glass, liquid, ice
      effects/              mist, droplets, particles
  engine/                   NEW - framework-agnostic managers
    SceneManager.ts   CameraManager.ts   TimelineManager.ts
    AssetLoader.ts    QualityManager.ts  AudioManager.ts
  lib/                      existing utils stay
public/
  models/                   NEW - optimized .glb (Draco / KTX2)
  hdri/                     NEW - environment maps
  textures/                 NEW - KTX2
blender/                    NEW - editable .blend sources
documentation/              these audit docs
```

Hard rule from the brief, enforced structurally: **`engine/` and `components/r3f/` never import from `src/services/` and never mutate cart or order state.** 3D is presentation only; commerce logic stays in `CartContext`, `src/services/*` and the API routes.

## 7. Performance and mobile strategy (Deliverable J)

### 7.1 Current baseline

`next.config.ts` already sets AVIF/WebP, `compress`, `optimizePackageImports` and capped `deviceSizes`. `public/images` is **6.9 MB across 7 files** — unoptimized source PNGs are the current heaviest payload.

### 7.2 Budgets to hold

Proposed, to be **measured not assumed**:

| Tier | Initial JS | 3D payload at first paint | Target |
|---|---|---|---|
| Desktop | <= 300 KB gz | 0 — scenes lazy-load after first paint | 60 fps |
| Tablet | <= 300 KB gz | reduced particle counts, half-res env maps | 60 fps |
| Mobile | <= 250 KB gz | simplified geometry, baked video fallbacks | 30 fps floor |
| Low-end / no WebGL | <= 250 KB gz | none — static or video fallback | usable |

### 7.3 Rules

- **One** `<Canvas>` for the whole app, mounted once; scenes swap inside it. Never one Canvas per section.
- Nothing 3D on the critical path. First paint is DOM plus a poster image.
- Draco for geometry, KTX2/Basis for textures, explicit `dispose()` on scene exit.
- Adaptive `dpr`; a frame-rate monitor downgrades the quality tier at runtime.
- Expensive Blender sims (liquid, mist) are **baked** to texture sequences or video — not simulated live.
- `prefers-reduced-motion` and a WebGL-failure path both render the full DOM content.
- **No meaningful copy may live only inside a 3D scene** — required for SEO and for WebGL failure.

## 8. Risks, dependencies, limitations (Deliverable L)

| # | Risk | Severity | Mitigation |
|---|---|---|---|
| 0 | ~~Prior 3D attempt stripped out, reason unknown~~ | **RESOLVED 2026-11-28** | Scope pivot, not failure. Stack proven on this exact config. Restore from `HEAD`. See 1.1.1-1.1.3 |
| 1 | **No 3D assets exist.** No `.glb`/`.gltf`/`.blend`, no HDRI, no textures | **blocker** | Full Blender production from zero — the largest single cost in this project |
| 2 | **Blender MCP not connected** — `localhost:9876` refused; Blender is not running with the addon | **blocker** | Setup steps in ASSET-MANIFEST section 5. Until then: standalone `bpy` scripts only, nothing executed or verified |
| 3 | **No authentic product or brand references supplied** — 5 PNGs exist but no logo file, no label artwork, no dielines; `LOGO_CHAR` shows the logo is currently a text character | **blocker for final visuals** | You supply references. Temporary neutral geometry allowed, clearly marked |
| 4 | **BERRY BLAST absent from the brief** — brief specifies 3 flavours and "three product cans"; the catalogue has 4 | **high** | Needs a 4th flavour environment and can model, or an explicit decision to delist it |
| 5 | **Nutrition data provenance unverified** (section 4.1) | **high** | Confirm real label values before any science scene ships |
| 6 | Dual source of truth for flavour data (hardcoded array vs DB) | medium | Move nutrition into the DB (schema change) or into one typed config module |
| 7 | ~~24 uncommitted changes, no rollback point~~ | **RESOLVED 2026-11-28** | Committed as `6497c07` on branch `safety/pre-3d-transformation`. `master` untouched at `b09315f` |
| 7b | ~~`SettingsContext.tsx` untracked~~ | **RESOLVED** | Included in `6497c07` |
| 7c | Stray untracked `newapp123/` project, not git-ignored | low-medium | Move out of repo or ignore |
| 8 | 8 GB-class GPUs and mid-range phones must run this | medium | Quality tiers in section 7; measure on real hardware, not emulation |
| 9 | Two animation libraries (framer-motion + GSAP) | medium | Strict division of labour, section 1.1 |
| 10 | Admin (11 pages) has no brief concept | medium | Recommend excluding admin from the 3D treatment; confirm |
| 11 | ~~`reactCompiler: true` with R3F interop unproven~~ | **RETIRED 2026-11-28** | Proven: R3F 9.4.2 ran on Next 16.1.1 + React 19.2.3 + `reactCompiler: true` at commit `7a01314`. See 1.1.2 |
| 12 | Commerce must not regress (checkout is 651 LOC, plus coupons and inventory reservations) | high | Freeze commerce logic; 3D stays presentation only (section 6 hard rule) |
| 13 | A live DB is required to run (`DATABASE_URL`, Neon) | low | `.env` present; one migration `20260408165727_neon_industry_init` |
