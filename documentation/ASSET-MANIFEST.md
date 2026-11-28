# BUBBLOE — Asset Manifest

**Deliverables E (Blender production requirements), F (3D asset registry), G (required user-provided resources).**
Audit date: 2026-11-28

Status vocabulary: `Missing` · `Requested` · `In Production` · `Received` · `Validating` · `Approved` · `Integrated`

**Current totals: 0 Approved, 0 Integrated.** Every 3D asset in this document is `Missing`.

---

## 1. What exists today

Complete inventory of `public/` — this is everything the project owns:

| File | Type | Size | Notes |
|---|---|---|---|
| `public/images/vanilla.png` | raster | part of 6.9 MB | PURE VANILLA product shot |
| `public/images/peach.png` | raster | " | PEACH SURGE product shot |
| `public/images/mint.png` | raster | " | MINTY MOTION product shot |
| `public/images/berryblast.png` | raster | " | BERRY BLAST product shot |
| `public/images/chrome.png` | raster | " | purpose unconfirmed |
| `public/images/hero-female.jpg` | raster | " | hero lifestyle image |
| `public/images/hero-male.jpg` | raster | " | hero lifestyle image |
| `public/uploads/*.jpg/.png` | raster | 16 KB | 2 admin-uploaded files |
| `public/{file,globe,next,vercel,window}.svg` | vector | ~10 KB | **Next.js boilerplate, not brand assets** |

### 1.1 What this means

- **Zero 3D assets.** No `.glb`, `.gltf`, `.blend`, `.fbx`, `.obj`. No HDRI. No texture maps.
- **No brand logo file.** The logo is currently rendered from the `LOGO_CHAR` DB setting — a *text character*. The brief's Scene 1 ("Reveal the BUBBLOE brand logo") has no asset to reveal.
- **No custom typeface.** `globals.css` uses a system font stack only.
- **No label artwork or dielines.** The 4 product PNGs are flat renders/photos, not the flat label artwork needed to texture a 3D can.
- `public/images` is 6.9 MB unoptimized — an existing performance issue independent of this project.

---

## 2. Required from you (Deliverable G) — BLOCKING

The brief states: *"I will personally provide actual BUBBLOE product references and branding assets"* and *"You must never independently invent final product packaging."*

Nothing below can be substituted. Per the brief, no stock, Unsplash, Pexels, AI-generated or placeholder product imagery will be used in final pages.

### 2.1 Product and packaging — blocks all can modelling

| ID | Asset | Format | Spec | Status |
|---|---|---|---|---|
| `REQ-01` | Can label artwork, flat, per flavour (4 needed) | AI / PDF / SVG, or PNG at 300 dpi | Full wrap-around flat art. Vector strongly preferred | **Requested** |
| `REQ-02` | Can dieline / dimensions | PDF or stated mm | Height, body diameter, neck taper, lid type (sleek 250 ml? standard 330 ml?) | **Requested** |
| `REQ-03` | Reference photographs of a real can | JPG/PNG, high-res | 3+ angles, even lighting — for material and proportion matching | **Requested** |
| `REQ-04` | Lid / tab detail photo | JPG/PNG | Needed for the "can opening mechanism" animation | **Requested** |
| `REQ-05` | Pantone / hex per flavour | text | To reconcile against the `globals.css` tokens (see 2.5) | **Requested** |

### 2.2 Brand identity

| ID | Asset | Format | Spec | Status |
|---|---|---|---|---|
| `REQ-06` | BUBBLOE logo | SVG preferred | Primary, mono, and stacked lockups | **Requested** |
| `REQ-07` | Display typeface | WOFF2 + licence | For "large editorial headlines". **Must include a web licence** | **Requested** |
| `REQ-08` | Brand guidelines | PDF | Colour, type, tone, clear-space rules — if one exists | **Requested** |

### 2.3 Verified product data — blocks the Energy Science scenes

| ID | Item | Status |
|---|---|---|
| `REQ-09` | **Confirmed label values** for caffeine / calories / sugar per flavour | **Requested — blocking** |
| `REQ-10` | **Confirmed ingredient lists** per flavour | **Requested — blocking** |

The values currently in `src/app/flavours/page.tsx` (180-220 mg caffeine etc.) are hardcoded in frontend code with unverified provenance. See TECHNICAL-AUDIT section 4.1. **No molecular, ingredient or nutrition scene will be built until these are confirmed**, because the brief forbids inventing nutritional claims and these figures carry labelling weight.

### 2.4 Decisions needed (not assets)

| ID | Decision | Status |
|---|---|---|
| `DEC-01` | **BERRY BLAST** | **DECIDED: build a 4th flavour world.** Full treatment — own can model, environment, HDRI, palette. A `--brand-berry` token must be added (`#D8B4FE`); see 2.5 |
| `DEC-02` | Admin (11 pages) | **DECIDED: excluded from the 3D treatment.** Left exactly as is — internal tooling |
| `DEC-03` | Careers / Science / legal pages | **DECIDED: not created.** None were selected. `/flavours` keeps carrying nutrition content |
| `DEC-04` | GSAP, or framer-motion scroll primitives only? | **OPEN** — determines engine architecture. Recommendation in TECHNICAL-AUDIT 1.2 |
| `DEC-05` | `--brand-yellow: #FDFD96` unused by any product | **OPEN** — retire, or reassign. Low priority |
| `DEC-06` | Why was the R3F stack removed; restore or rebuild? | **RESOLVED 2026-11-28** — dropped in an e-commerce scope pivot, not a technical failure. Stack proven on this exact config. **Restore from `HEAD`.** Full evidence in TECHNICAL-AUDIT 1.1.1-1.1.3 |

### 2.5 Known data conflict

`globals.css` defines `--brand-yellow: #FDFD96`, but `BERRY BLAST`'s seed colour is `#D8B4FE` (purple). There is no `--brand-berry` token. Resolve via `REQ-05`.

---

## 3. Blender production requirements (Deliverable E)

All items `Missing`. Organised as the brief requires: separate collections, meaningful names, editable `.blend` preserved, optimized GLB exported.

Target budgets per asset are **proposals to verify by measurement**, not guarantees.

### 3.1 Refrigerator — `blender/refrigerator.blend`

| ID | Object | Requirement |
|---|---|---|
| `FRIDGE-01` | `Fridge_Body` | Metallic body, panel seams |
| `FRIDGE-02` | `Fridge_Door_L`, `Fridge_Door_R` | **Separate objects, pivots at the hinge edge** — the brief's Scene 2 hinge animation fails without correct origins |
| `FRIDGE-03` | `Fridge_Glass` | Transmissive material, interior visible |
| `FRIDGE-04` | `Fridge_Shelf_01..03` | Products stand on these |
| `FRIDGE-05` | `Fridge_Light_Interior` | Emissive strip, activates in Scene 2 |
| `FRIDGE-06` | Action `Fridge_DoorOpen` | Baked, scrub-safe both directions |

Export: `public/models/fridge.glb`. Proposed budget: under 2 MB Draco-compressed, under 40k tris.

### 3.2 Product cans — `blender/can_<flavour>.blend`

**Four cans** — Berry Blast confirmed in scope per `DEC-01`. **Blocked on `REQ-01`-`REQ-05`.**

| ID | Object | Requirement |
|---|---|---|
| `CAN-01` | `Can_Body_<Flavour>` | Dimensions from `REQ-02`, not estimated |
| `CAN-02` | `Can_Label_<Flavour>` | UV-unwrapped wrap, texture from `REQ-01` |
| `CAN-03` | `Can_Lid`, `Can_Tab` | `Can_Tab` pivoted for the opening animation |
| `CAN-04` | Material `MAT_Aluminium_Brushed` | Anisotropic, for the brief's "aluminium reflections respond to lighting" |
| `CAN-05` | `Can_Condensation` | Droplet detail — normal/roughness maps, not geometry, on mobile |
| `CAN-06` | Action `Can_Open` | Tab lift plus rotation |

Export: `public/models/can-<slug>.glb`, slugs matching the DB (`pure-vanilla`, `peach-surge`, `minty-motion`, `berry-blast`). Proposed budget: under 800 KB and 15k tris each.

### 3.3 Flavour-world assets

| ID | Asset | For | Status |
|---|---|---|---|
| `FLV-01` | `Peach_Fruit`, `Peach_Half` | Peach Surge world | Missing |
| `FLV-02` | `Vanilla_Pod`, `Vanilla_Flower` | Pure Vanilla world | Missing |
| `FLV-03` | `Mint_Leaf_01..03` | Minty Motion world | Missing |
| `FLV-04` | `Ice_Crystal_01..05` | Minty Motion, effects | Missing |
| `FLV-05` | `Berry_Wild_01..04`, `Berry_Cluster` | Berry Blast world — **confirmed in scope per `DEC-01`** | Missing |

### 3.4 Effects — bake, do not simulate live

Per TECHNICAL-AUDIT section 7.3, expensive sims ship as baked output.

| ID | Effect | Delivery |
|---|---|---|
| `FX-01` | Cold mist | Baked VDB-to-sprite sheet, or looping video |
| `FX-02` | Liquid splash transition | Baked image sequence / video |
| `FX-03` | Water droplets | Texture maps, not geometry |
| `FX-04` | Particle systems | Runtime GPU points, authored in-engine not Blender |
| `FX-05` | Molecular structures | **Blocked on `REQ-09`/`REQ-10`** — shapes must represent real ingredients |

### 3.5 Environments and lighting

| ID | Asset | Notes |
|---|---|---|
| `ENV-01` | `studio.hdr` | Product studio lighting |
| `ENV-02` | `fridge_interior.hdr` | Cold interior |
| `ENV-03` | Per-flavour HDRIs (3-4) | Warm peach, soft vanilla, cold mint |

HDRIs must be either self-authored in Blender or sourced under a licence that permits commercial use — record the licence here per file before integration.

---

## 4. Asset registry schema

Every asset added below must carry all 13 fields the brief requires:

```
Asset ID · Asset name · Page · Scene · Purpose · File format ·
Technical specifications · Dimensions · Texture requirements ·
Animation requirements · Desktop/mobile requirements · File path · Status
```

Validation rule, per the brief: **an asset moves to `Integrated` only after it has been verified rendering in the actual running website** — not when the file exists, and not when a Blender render looks correct.

---

## 5. Blender MCP — NOT CONNECTED

Verified this session: `mcp__Blender__*` tools are available to the agent, but the connection fails.

```
Cannot connect to Blender at localhost:9876.
Ensure Blender is running with the MCP addon enabled and the server started.
```

Per the brief's instruction not to pretend Blender is connected: **no Blender operation has been executed or verified.** Nothing in section 3 has been produced.

### 5.1 To enable it

1. Launch Blender (4.x) on this machine.
2. Install and enable the BUBBLOE Blender MCP addon (Edit → Preferences → Add-ons).
3. Start its server — it must listen on `localhost:9876`.
4. Leave Blender running.

Then ask for a connectivity re-check. Until it answers, asset work can only be delivered as **standalone `bpy` scripts for you to run locally**, with their output unverified by the agent.

### 5.2 Interim allowance — a proven placeholder already exists

Neutral development geometry (correctly-proportioned primitive cans, a box fridge) may be used to build and test layout, camera paths and animation timing. Per the brief these are **clearly marked temporary** and must be named with a `DEV_` prefix, e.g. `DEV_Can_Placeholder`, so they cannot be mistaken for final assets or reach production.

**A working one is recoverable from git**, built entirely from drei primitives with no asset dependency:

```
git show 7a01314:src/components/FlavorCan3D.tsx
```

111 lines: stacked `<Cylinder>` can body, lid, base and pull tab; `meshStandardMaterial` at `metalness: 0.9, roughness: 0.1`; `@react-spring/three` hover scale; `useFrame` float; per-flavour `color` prop. It ran on this exact Next/React/reactCompiler configuration (TECHNICAL-AUDIT 1.1.2).

Restore it as `DEV_Can_Placeholder` and the whole of Phase 2 plus homepage camera choreography can be built and reviewed **before** a single authentic asset arrives. It is a placeholder, not a deliverable: it must not ship as the final can, and `REQ-01`..`REQ-05` remain blocking for production visuals.
