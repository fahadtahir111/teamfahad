# BUBBLOE — Animation Specifications

**Deliverables C (creative concept per page), D (page-by-page storyboards), H (engine architecture).**
Audit date: 2026-11-28

Scope rule: a concept is written for **every route that actually exists**. Admin is deliberately excluded (see 5). Concepts for pages that do not exist are not written — they are listed as decisions in ASSET-MANIFEST `DEC-03`.

Every storyboard below is **blocked on assets** per ASSET-MANIFEST section 2. Camera paths and timing can be built against `DEV_` placeholder geometry; final visuals cannot.

---

## 1. Engine architecture (Deliverable H)

### 1.1 Core principle

One persistent WebGL context for the whole application. Scenes mount and unmount inside it as the route changes. This is the single most important performance decision: a `<Canvas>` per section would multiply GPU contexts and destroy mobile performance.

```
app/layout.tsx
  └─ ClientProviders            (existing — Cart, Settings)
      └─ LayoutWrapper          (existing)
          ├─ Stage              NEW: the one <Canvas>, fixed, behind content
          │   └─ SceneManager   swaps scenes on route change
          └─ SmoothScroll       (existing, lenis)
              └─ PageTransition (existing)
                  └─ {children} DOM content stays on top, always readable
```

The DOM remains the source of all text. 3D renders **behind** it. This satisfies SEO, reduced-motion and WebGL-failure requirements at an architectural level rather than by special-casing.

### 1.2 Managers — `src/engine/`

| Module | Responsibility |
|---|---|
| `SceneManager.ts` | Registry of scenes by route; mount, unmount, explicit `dispose()` of geometry, materials, textures |
| `CameraManager.ts` | Single camera; scenes request positions/targets. Interpolation owned here, never by scenes |
| `TimelineManager.ts` | Creates and **kills** GSAP ScrollTriggers. Every trigger registered here so route changes clean up fully |
| `AssetLoader.ts` | GLB/KTX2 loading, Draco decode, caching, progress events for the global preloader, predictive preload of the next likely scene |
| `QualityManager.ts` | Detects tier (desktop/tablet/mobile/low), monitors frame rate, downgrades `dpr`, particle counts and texture resolution at runtime |
| `AudioManager.ts` | Optional sound design, **default off**, honours a user toggle; never autoplays |

### 1.3 Hard boundaries

- `src/engine/` and `src/components/r3f/` **must not import from `src/services/`** and must not write to `CartContext`.
- An animation may *request* an add-to-cart via a callback prop; the actual mutation stays in existing DOM/React commerce code.
- Rationale, from the brief: *"Animations must never control actual pricing, inventory or order state."*

### 1.4 Library division of labour

| Concern | Library |
|---|---|
| Pinned / scrubbed 3D camera timelines | **GSAP ScrollTrigger** (to add) |
| DOM and UI motion, page transitions | **framer-motion** (existing — do not rewrite) |
| Smooth scroll | **lenis** (existing) |

Pending `DEC-04`. If GSAP is rejected, `TimelineManager` wraps framer-motion's `useScroll` progress instead; the rest of the architecture is unchanged.

### 1.5 Failure and accessibility paths

Three render modes, chosen by `QualityManager` at boot:

1. **Full** — scenes active, all interactions.
2. **Reduced** — `prefers-reduced-motion` or low tier: scenes render a static composed frame; no scroll-driven camera, no particles, no looping motion.
3. **None** — WebGL unavailable or init failure: `Stage` renders nothing, DOM content and poster images carry the page. No layout shift, no error state shown to the user.

---

## 2. Homepage `/` — "The Energy Chamber"

Current structure: `Hero` → `EnergyGrid` → `FeaturesShowcase` → `CanMorph` → CTA.
Copy comes from DB settings `HERO_TITLE`, `HERO_SUBTITLE`, `HERO_CTA_TEXT`, `ABOUT_TITLE`, `BRAND_MANIFESTO` — **these bindings must survive**.

The brief's 7 scenes map onto the existing sections rather than replacing the page:

| Scene | Maps to | Camera | Interaction | Assets |
|---|---|---|---|---|
| 1. Cinematic entry | `Hero` | Static, shallow DOF, dark | Scroll hint. Logo reveal **blocked on `REQ-06`** | `FRIDGE-01`, `ENV-02`, logo |
| 2. Fridge interaction | `Hero` → `EnergyGrid` | Dolly toward fridge, pinned, scrubbed | Hover highlights a can; doors driven by scroll progress, reversible | `FRIDGE-02`, `FRIDGE-05`, `FRIDGE-06`, `FX-01` |
| 3. Enter the fridge | `EnergyGrid` | Camera passes the door plane | Click a can to select; others recede | `CAN-01`, `CAN-02` |
| 4. Product awakening | `CanMorph` (exists — inspect first) | Slow orbit | Drag to rotate; tab-open on click | `CAN-04`, `CAN-05`, `CAN-06` |
| 5. Energy science | `FeaturesShowcase` | Push toward a selected node | Expand a benefit | **BLOCKED on `REQ-09`/`REQ-10`** |
| 6. Brand collection | new band before CTA | Wide, all cans arranged | Click through to `/shop` | all can GLBs |
| 7. Final reveal | existing CTA section | Hero composition | `SHOP ENERGY DRINKS` CTA — keep the existing `Link` | all can GLBs |

**Constraints.** Total scroll length must stay within roughly 4-5 viewport heights — the brief warns against "excessively long scroll journeys". A skip control jumps to Scene 7. Back/forward and direct refresh must land correctly. Scene 5 ships as the existing DOM feature cards until nutrition data is verified.

## 3. `/flavours` — "Four Worlds"

Currently 585 LOC with a working selector, nutrition panel, intensity meter and add-to-cart. **This page already works; it is being deepened, not replaced.**

Concept: selecting a flavour transitions the entire environment — lighting, HDRI, particles, colour grade — around a persistent can.

| Flavour | Environment | Palette | Motion |
|---|---|---|---|
| PEACH SURGE | Warm, fruit, liquid splash | `#FFDAB9` | Buoyant, rising |
| PURE VANILLA | Creamy, chrome, soft light | `#FFFDD0` | Slow, smooth |
| MINTY MOTION | Cold, ice crystals, clear water | `#98FFED` | Crisp, crystalline |
| BERRY BLAST | Wild berry, dark saturated, bursting | `#D8B4FE` — **needs a `--brand-berry` token added** | Sharp, kinetic, bursting |

All four worlds are in scope (`DEC-01`).

Transition between worlds: cross-fade HDRI plus a liquid wipe (`FX-02`), 600-800 ms. Switching must never block the add-to-cart button.

**First action on this page:** recover and read `src/components/FlavourUniverse.tsx` and `FlavorMixer.tsx` from `HEAD` (TECHNICAL-AUDIT 5.1) — prior work on this exact concept was deleted uncommitted.

## 4. Commerce routes

The brief's vending-machine concept lands here. Commerce behaviour is frozen; only presentation changes.

| Route | Concept | Non-negotiable |
|---|---|---|
| `/shop` | Vending machine: real products in slots, selection brings a can forward | Grid from `/api/products` stays; a DOM product list remains for SEO and no-WebGL |
| `/shop/[id]` | Product showcase: orbit, drag-rotate, zoom, exploded view, tab-open, material inspection | Real price via `formatUsdToPkr`, real stock, existing add-to-cart |
| `/cart` | Selected cans in a collection tray; quantity shown as physical cans | `CartContext` untouched. Quantity changes go through existing handlers |
| `/checkout` | **Minimal motion only.** 651 LOC of working checkout: address, coupon validation, COD/CARD, order creation | **No 3D scene.** Nothing may sit between the user and completing an order |

Per the brief: no fake purchasing functionality, and animation never touches price, inventory or order state.

## 5. Routes the brief did not cover

| Route | Decision | Concept |
|---|---|---|
| `/about` | Brief's brand-storytelling scene maps here | Energy particle grows into a core; brand philosophy from DB copy. 374 LOC exists |
| `/contact` | Brief's communication terminal | Terminal-style form reveal, submission success animation. Form must keep posting to `/api/contact` |
| `/login`, `/signup` | **Brief has no concept** | Deliberately restrained: subtle ambient depth behind the form, no scroll journey. Auth screens must be fast and boring |
| `/account/orders` | **Brief has no concept** | No 3D. Clear order history; motion limited to list entry |
| **All 11 admin pages** | **Excluded from 3D** — pending `DEC-02` | Internal tooling. Cinematic 3D would slow daily operational work. Recommendation: leave entirely as is |

## 6. Global interaction system

Build only what is missing; reuse what exists (TECHNICAL-AUDIT section 2).

| # | Item | Action |
|---|---|---|
| 1, 2, 7, 15 | Cursor, magnetic, transitions, reduced-motion | **Reuse existing** |
| 14 | Loading progress | **Promote to global** — driven by `AssetLoader` events. Recover deleted `Preloader.tsx` from `HEAD` first |
| 3 | Hover effects | Extend `Magnetic`/`GlassCard` |
| 4, 5 | 3D rotation, drag | New, in `r3f/` |
| 6, 8 | Scroll animation, kinetic typography | New, via `TimelineManager`. Kinetic type **blocked on `REQ-07`** (no display face) |
| 9, 10 | Scroll progress, interactive nav | New; extend existing `Navbar` (225 LOC) |
| 11 | Responsive touch | New; touch parity for every drag/rotate |
| 12 | Sound design | Optional, **default off**, user toggle, never autoplay |
| 13 | Scene transitions | New, via `SceneManager` |

Brief rule enforced: **no decorative control that looks interactive but does nothing.**

---

## 7. What is actually buildable right now

With no authentic assets and no Blender connection, this is the honest set of work that does not depend on `REQ-*`. Updated 2026-11-28 after the audit cleared B0 and B1.

- [x] ~~Commit the dirty tree~~ — done, `6497c07` on `safety/pre-3d-transformation`
- [x] ~~Establish why the 3D stack was removed~~ — done, scope pivot (TECHNICAL-AUDIT 1.1.1)
- [x] ~~`DEC-01`, `DEC-02`, `DEC-03`, `DEC-06`~~ — decided
- [ ] Resolve `DEC-04` (GSAP or framer-motion only) — **the one decision still gating engine design**
- [ ] Capture the **regression baseline** first: `npm run build` route sizes, Lighthouse on `/`, `/flavours`, `/shop`, `/checkout`, and a successful end-to-end checkout on the current build
- [ ] Restore `three`, `@react-three/fiber`, `@react-three/drei`, `@react-spring/three` from `HEAD` at their proven versions; keep the removal of `mongodb` / `mysql2`
- [ ] Restore `FlavorCan3D.tsx` from `7a01314` as `DEV_Can_Placeholder` (ASSET-MANIFEST 5.2)
- [ ] Add the `--brand-berry` token (`#D8B4FE`) per `DEC-01`
- [ ] Build `Stage`, `SceneManager`, `CameraManager`, `TimelineManager`, `AssetLoader`, `QualityManager` — all testable against the placeholder can
- [ ] Build the three render modes (Full / Reduced / None); prove the None path leaves every page fully usable
- [ ] Global preloader wired to `AssetLoader` — recover `Preloader.tsx` from `HEAD` first
- [ ] Homepage camera choreography, Scenes 1-4 and 6-7, on placeholder geometry

Scene 5 (Energy Science) waits on `REQ-09`/`REQ-10`. All final visuals wait on `REQ-01`..`REQ-08`. Phase 3 waits on Blender (B4).
