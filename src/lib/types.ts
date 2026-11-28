/**
 * Shared shapes that several components had been typing as `any`.
 *
 * These are deliberately narrow: they describe only the fields the UI
 * actually reads, so they stay honest about what is relied upon rather than
 * pretending to mirror the full Prisma models.
 */

/** A row of the `setting` table, as /api/settings returns it. */
export interface AppSetting {
  key: string;
  value: string;
}

/** The product fields the storefront reads from /api/products. */
export interface CatalogProduct {
  id: string;
  name: string;
  description?: string;
  price: number;
  image: string;
  color?: string | null;
  slug?: string | null;
  inventory?: number;
}

/** A line on an order, as the account pages render it. */
export interface OrderLine {
  id: string;
  quantity: number;
  price: number;
  product?: { name?: string; image?: string } | null;
}

/** A coupon once validated by /api/coupons/validate. */
export interface AppliedCoupon {
  id: string;
  code: string;
  type: string;
  value: number;
  /** Currency amount the coupon takes off this order, computed server-side. */
  discountAmount?: number;
}

/**
 * Narrows an unknown caught value to a message without reaching for `any`.
 *
 * Handles the axios error shape these call sites were written against
 * (`error.response.data.error`) as well as a plain Error.
 */
export function apiErrorMessage(error: unknown, fallback = "Something went wrong"): string {
  if (typeof error === "object" && error !== null) {
    const res = (error as { response?: { data?: { error?: unknown } } }).response;
    const fromBody = res?.data?.error;
    if (typeof fromBody === "string" && fromBody.length > 0) return fromBody;
  }
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string") return error;
  return fallback;
}
