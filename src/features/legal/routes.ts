export const COMMUNITY_GUIDELINES_HREF = "/pedoman-komunitas";
export const TERMS_HREF = "/syarat-ketentuan";

export function legalHref(href: string, from?: "pengaturan") {
  return from ? `${href}?dari=${from}` : href;
}
