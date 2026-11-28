/**
 * Currency conversion utilities
 * USD to PKR conversion rate (approximate)
 */
const USD_TO_PKR_RATE = 278;

/**
 * Convert USD price to PKR
 */
export const usdToPkr = (usdPrice: number): number => {
    return Math.round(usdPrice * USD_TO_PKR_RATE);
};

/**
 * Format price in PKR
 */
export const formatPkr = (price: number): string => {
    return `₨${price.toLocaleString('en-PK')}`;
};

/**
 * Convert a USD figure to PKR and format it.
 *
 * ONLY for values that are genuinely in USD. Product prices coming from
 * /api/products are ALREADY IN PKR - the catalogue holds 199, not 3.99 -
 * so they must go through formatPkr, not this. Running them through here
 * multiplies by 278 and prints a 199 PKR can as Rs 55,322.
 */
export const formatUsdToPkr = (usdPrice: number): string => {
    return formatPkr(usdToPkr(usdPrice));
};






