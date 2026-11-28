# BUBBLOE — Route Inventory

**Deliverable A.** Discovered from source (`src/app`, Next.js App Router), not from the live site.
Audit date: 2026-11-28 · Branch `master` @ `b09315f` · Next.js 16.1.1

Totals: **22 pages**, **2 layouts**, **25 API routes**.

---

## 1. Main marketing pages

| Route | File | LOC | Existing functionality | Copy source |
|---|---|---|---|---|
| `/` | `src/app/page.tsx` | 157 | Hero → EnergyGrid → FeaturesShowcase → CanMorph → CTA. Loading overlay, reduced-motion particle gating | DB settings (`ABOUT_TITLE`, `BRAND_MANIFESTO`) |
| `/about` | `src/app/about/page.tsx` | 374 | Brand story page | DB settings |
| `/flavours` | `src/app/flavours/page.tsx` | 585 | Flavour selector, per-flavour showcase, nutrition stats, intensity meter, ingredients, add-to-cart. Image preloading + fallback timeout | **Hardcoded `flavors[]` array** + DB settings |
| `/contact` | `src/app/contact/page.tsx` | 160 | Contact form → `POST /api/contact` | DB settings (`CONTACT_EMAIL`, `CONTACT_PHONE`, `LOCATION`) |

## 2. Commerce pages

| Route | File | LOC | Existing functionality |
|---|---|---|---|
| `/shop` | `src/app/shop/page.tsx` | 104 | Product grid from `/api/products` |
| `/shop/[id]` | `src/app/shop/[id]/page.tsx` | 300 | Product detail, add-to-cart |
| `/cart` | `src/app/cart/page.tsx` | 259 | Cart line items, quantity, totals (`CartContext`) |
| `/checkout` | `src/app/checkout/page.tsx` | 651 | Full checkout: address, coupon validation, payment method (COD/CARD), order creation |

## 3. Auth & account

| Route | File | LOC | Existing functionality |
|---|---|---|---|
| `/login` | `src/app/login/page.tsx` | 120 | next-auth credentials sign-in |
| `/signup` | `src/app/signup/page.tsx` | 132 | `POST /api/auth/signup`, bcrypt |
| `/account/orders` | `src/app/account/orders/page.tsx` | 125 | Customer order history |

## 4. Admin pages (11 + layout)

`src/app/admin/layout.tsx` wraps all of these.

| Route | LOC | Purpose |
|---|---|---|
| `/admin` | 308 | Dashboard |
| `/admin/analytics` | 274 | Charts (recharts) |
| `/admin/categories` | 169 | Category CRUD |
| `/admin/coupons` | 458 | Coupon CRUD |
| `/admin/customers` | 246 | Customer list |
| `/admin/inventory` | 297 | Stock management |
| `/admin/orders` | 278 | Order management |
| `/admin/payments` | 255 | Payment records |
| `/admin/products` | 253 | Product CRUD (`components/admin/ProductForm.tsx`) |
| `/admin/settings` | 451 | Edits the 24 DB-driven copy/config keys |
| `/admin/theme` | 293 | Theme configuration |

## 5. API routes (25)

**Public/storefront:** `products`, `products/[id]`, `categories`, `categories/[id]`, `cart`, `orders`, `orders/status/[id]`, `coupons`, `coupons/[id]`, `coupons/validate`, `contact`, `settings`, `analytics`, `upload`, `auth/[...nextauth]`, `auth/signup`

**Admin:** `admin/analytics`, `admin/coupons`, `admin/coupons/[id]`, `admin/customers`, `admin/inventory`, `admin/payments`, `admin/pulse`, `admin/settings`, `admin/theme`

---

## 6. Findings

### 6.1 Dead directory
`src/app/shop/detail/` is **empty** — no `page.tsx`, no route. Candidate for removal (needs confirmation it is not a work-in-progress).

### 6.2 Pages in the creative brief that DO NOT exist
Per the brief's own rule, these are **not** created automatically. Listed as possible additional pages for your decision:

| Brief concept | Status | Nearest existing route |
|---|---|---|
| Careers / recruitment experience | **does not exist** | — (would be new) |
| Energy Science / molecular lab page | **does not exist** | `/flavours` has nutrition stats |
| Brand storytelling page | **partially exists** | `/about` |
| Vending-machine shopping | **not a new page** | redesign of `/shop` + `/cart` |

### 6.3 Pages in the repo with NO concept in the brief
These must not be dropped. Each needs a concept decision:

- `/login`, `/signup`, `/account/orders` — auth and account surfaces
- All **11 admin pages** — the brief never mentions admin. Recommendation: **exclude admin from the 3D treatment entirely** (it is an internal tool; cinematic 3D would hurt it). Confirm.
- No legal pages exist (`/privacy`, `/terms`) — the brief assumes they might.

### 6.4 Copy is database-driven
24 keys read via `getSetting(...)` from the `setting` table, editable at `/admin/settings`. **Any rebuild must keep reading these keys** — hardcoding copy into 3D scenes would silently break the admin CMS.

Keys: `ABOUT_TITLE`, `BRAND_MANIFESTO`, `BRAND_NAME`, `CONTACT_EMAIL`, `CONTACT_PHONE`, `FLAVOURS_DESC`, `FLAVOURS_SUBTITLE`, `FLAVOURS_TITLE`, `FOOTER_CEO`, `FOOTER_COUNTRY`, `FOOTER_DESCRIPTION`, `FOOTER_TEXT`, `HERO_CTA_TEXT`, `HERO_IMAGE`, `HERO_SUBTITLE`, `HERO_TITLE`, `LOCATION`, `LOGO_CHAR`, `MAINTENANCE_MESSAGE`, `SITE_TITLE`, `SOCIAL_DISCORD`, `SOCIAL_INSTAGRAM`, `SOCIAL_X`, `STORE_STATUS`
