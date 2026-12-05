import { href, type Locale } from "@/i18n/config";

export const telLink = (e164: string) => `tel:${e164}`;
/** wa.me wants digits only, with the country code. */
export const whatsappLink = (e164: string) => `https://wa.me/${e164.replace(/\D/g, "")}`;
export const directionsLink = (lat: number, lng: number) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
export const osmLink = (lat: number, lng: number) =>
  `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`;

/**
 * Link to a shop page. Shops that existed at build time have a static page (good for search
 * engines); newer ones open the client-rendered page until the next build.
 */
export function shopHref(locale: Locale, slug: string, builtSlugs?: ReadonlySet<string>): string {
  return builtSlugs?.has(slug)
    ? href(locale, `/shops/${slug}`)
    : `${href(locale, "/shop")}/?s=${encodeURIComponent(slug)}`;
}
