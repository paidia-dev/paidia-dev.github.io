/**
 * The order of the cascade's layers, as an inline style before every sheet of
 * a page (layouts/Base.astro): Astro puts a component's sheet before the ones
 * its page imports, and the first mention of a layer decides its place.
 * Paidia's own layer (`paidia`) comes after the reset, and Tailwind's
 * utilities win over all. The policy allows the style by its hash
 * (astro.config.ts).
 */
export const LAYERS = "@layer properties, theme, base, paidia, components, utilities;";
