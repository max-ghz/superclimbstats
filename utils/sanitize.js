// Escapes instead of stripping tags: many player names contain text such as "<MT>".
// Safe in HTML text and in quoted attributes.
export function sanitize(value) {
    if (value == null) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

export const sanitizeAttr = sanitize;
