/**
 * Converts a free-form string into a URL-safe slug.
 * Strips accents, lowercases, replaces spaces with dashes, removes invalid chars.
 *
 * @example slugify('Black Mamba Tattoo!') → 'black-mamba-tattoo'
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // strip diacritics
    .replace(/[^a-z0-9\s-]/g, '')   // remove special chars
    .trim()
    .replace(/\s+/g, '-')            // spaces → dashes
    .replace(/-+/g, '-')             // collapse consecutive dashes
    .replace(/^-|-$/g, '')           // trim leading/trailing dashes
}
