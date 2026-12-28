/** Code as it is written between tags in HTML. */
export const escapeHtml = (code: string) => code.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
