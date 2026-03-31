/**
 * Converts a string into a URL-friendly slug.
 * Example: "My First Post" → "my-first-post"
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/[^\w\s-]/g, '')        // Remove non-word characters
    .replace(/\s+/g, '-')            // Replace spaces with hyphens
    .replace(/-+/g, '-')             // Collapse consecutive hyphens
    .trim()
}
