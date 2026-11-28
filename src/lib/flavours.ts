/**
 * Flavour PRESENTATION data — the single source for identity and colour.
 *
 * Provenance: every value here is copied from prisma/seed.ts, which is the
 * database truth. Nothing is invented.
 *
 * Deliberately EXCLUDED: caffeine, calories, sugar, intensity and ingredient
 * lists. Those currently live hardcoded in src/app/flavours/page.tsx with
 * unverified provenance (see documentation/TECHNICAL-AUDIT.md section 4.1).
 * They are blocked on REQ-09 / REQ-10 and must not be duplicated here until
 * the real label values are confirmed — the brief forbids inventing
 * nutritional claims.
 *
 * Known duplication still to consolidate (pre-existing, not introduced here):
 * - src/app/flavours/page.tsx  flavors[]        (live)
 * - src/components/Hero.tsx    colour strings   (live)
 * - src/app/shop/page.tsx:9    dead array, shadowed by a useState of the
 *                              same name; the page really does fetch
 *                              /api/products
 */

export interface FlavourPresentation {
  /** Short key used in UI state and scene lookups. */
  id: "vanilla" | "peach" | "mint" | "berry";
  /** Product name exactly as seeded. */
  name: string;
  /** DB slug — use this to match an API product, never the display name. */
  slug: string;
  /** Hex from the seed `color` field. */
  color: string;
  /** Existing product image in public/images. */
  image: string;
}

export const FLAVOURS: readonly FlavourPresentation[] = [
  {
    id: "vanilla",
    name: "PURE VANILLA",
    slug: "pure-vanilla",
    color: "#FFFDD0",
    image: "/images/vanilla.png",
  },
  {
    id: "peach",
    name: "PEACH SURGE",
    slug: "peach-surge",
    color: "#FFDAB9",
    image: "/images/peach.png",
  },
  {
    id: "mint",
    name: "MINTY MOTION",
    slug: "minty-motion",
    color: "#98FFED",
    image: "/images/mint.png",
  },
  {
    // In scope as a full fourth flavour world per DEC-01.
    id: "berry",
    name: "BERRY BLAST",
    slug: "berry-blast",
    color: "#D8B4FE",
    image: "/images/berryblast.png",
  },
] as const;

export function flavourById(
  id: FlavourPresentation["id"],
): FlavourPresentation | undefined {
  return FLAVOURS.find((f) => f.id === id);
}

export function flavourBySlug(slug: string): FlavourPresentation | undefined {
  return FLAVOURS.find((f) => f.slug === slug);
}
