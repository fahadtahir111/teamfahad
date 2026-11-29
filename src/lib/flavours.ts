/**
 * Flavour presentation data.
 *
 * PROVENANCE — everything here is read off real material, not invented:
 *
 * - names, slugs and hex come from prisma/seed.ts (the database truth)
 * - the three-word descriptors, the strapline, the brand line and the poster
 *   artwork come from the campaign posters in public/images/poster-*.jpg and
 *   public/images/campaign-lineup.jpg
 *
 * An earlier version of this file carried taglines I had written myself.
 * Those are gone: the brand has its own words.
 *
 * Deliberately EXCLUDED: caffeine, calories, sugar and ingredient lists.
 * Those are label claims with no verified source in this repo — see
 * documentation/TECHNICAL-AUDIT.md section 4.1. The volume and "zero crash"
 * below are reproduced only because they are printed on the artwork.
 */

export interface FlavourPresentation {
  /** Short key used in UI state and lookups. */
  id: "vanilla" | "peach" | "mint" | "berry";
  /** Product name exactly as seeded. */
  name: string;
  /** DB slug — use this to match an API product, never the display name. */
  slug: string;
  /** Hex from the seed `color` field. */
  color: string;
  /** Square product photograph. */
  image: string;
  /** Full campaign poster. */
  poster: string;
  /** The three words the poster gives this flavour. */
  notes: [string, string, string];
}

/** On every poster, under the flavour name. */
export const STRAPLINE = "POWER UP YOUR GAME!";

/** The campaign sign-off. */
export const BRAND_LINE = "ONE DRINK. UNLIMITED YOU.";
export const BRAND_SUB = "LIVE LIMITLESS";

/** Stated volume on every can. */
export const CAN_VOLUME = "250ML";

export const FLAVOURS: readonly FlavourPresentation[] = [
  {
    id: "vanilla",
    name: "PURE VANILLA",
    slug: "pure-vanilla",
    color: "#FFFDD0",
    image: "/images/vanilla.png",
    poster: "/images/poster-pure-vanilla.jpg",
    notes: ["Smooth", "Creamy", "Refreshing"],
  },
  {
    id: "peach",
    name: "PEACH SURGE",
    slug: "peach-surge",
    color: "#FFDAB9",
    image: "/images/peach.png",
    poster: "/images/poster-peach-surge.jpg",
    notes: ["Juicy", "Sweet", "Powerful"],
  },
  {
    id: "mint",
    name: "MINTY MOTION",
    slug: "minty-motion",
    color: "#98FFED",
    image: "/images/mint.png",
    poster: "/images/poster-minty-motion.jpg",
    notes: ["Cool", "Fresh", "Invigorating"],
  },
  {
    id: "berry",
    name: "BERRY BLAST",
    slug: "berry-blast",
    color: "#D8B4FE",
    image: "/images/berryblast.png",
    poster: "/images/poster-berry-blast.jpg",
    notes: ["Bold", "Fruity", "Unstoppable"],
  },
] as const;

/** The three claims on the campaign sheet, under the line-up. */
export const DIFFERENCE = [
  "Premium ingredients",
  "Powerful performance",
  "Zero crash",
] as const;

/** From the "FUEL FOR SPORTS" panel. */
export const SPORTS_BENEFITS = [
  "Instant energy",
  "Enhanced stamina",
  "Sharp focus",
] as const;

/** From the "FUEL FOR GYM" panel. */
export const GYM_BENEFITS = [
  "Builds strength",
  "Improves focus",
  "Faster recovery",
] as const;

export function flavourById(
  id: FlavourPresentation["id"],
): FlavourPresentation | undefined {
  return FLAVOURS.find((f) => f.id === id);
}

export function flavourBySlug(slug: string): FlavourPresentation | undefined {
  return FLAVOURS.find((f) => f.slug === slug);
}
