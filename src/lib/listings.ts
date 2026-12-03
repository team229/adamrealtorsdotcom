import snapshot from '../data/listings.json';

export interface ListingImage {
  full_url: string;
  gallery_url: string;
  small_url?: string;
  thumb_url?: string;
  width?: number;
  height?: number;
}
export interface Listing {
  title?: string;
  display_price?: string;
  list_price?: number;
  display_sqft?: string;
  sqr_footage?: number;
  bedrooms?: number | null;
  bathrooms?: number | null;
  location?: { address?: string; city?: string; state?: string; zip?: string; county?: string; latitude?: string; longitude?: string };
  property_type?: string;
  status_name_for_view?: string;
  image?: ListingImage[];
  gallery?: ListingImage[] | null;
  virtual_tour_url?: string | null;
  mls?: string;
  mlsnumber?: string;
  credit?: string;
  url_slug?: string;
  data_last_updated?: string;
  listed_date?: string;
  days_on_market?: number;
  comments?: string;
  year_build?: number | null;
  garage_spaces?: number | null;
  pool?: boolean | null;
  acreage?: number | null;
  lot_sqr_footage?: number | null;
  hm_attributes?: unknown;
  listing_agentname?: string;
  mls_listing_officename?: string;
}

export const listings = snapshot.listings as Listing[];
export const fetchedAt = snapshot.fetched_at as string;
export const numberFound = snapshot.number_found as number;
export const copyRight = (snapshot as { copy_right?: string }).copy_right ?? '';

/** Stable internal slug: the numeric listing id at the end of url_slug. */
export function slugOf(l: Listing, index = 0): string {
  const seg = (l.url_slug ?? '').replace(/\/+$/, '').split('/').pop();
  const clean = (seg || l.mlsnumber || `listing-${index}`).replace(/[^a-zA-Z0-9-]/g, '');
  return clean || `listing-${index}`;
}

export const listingHref = (slug: string) => `/listings/${slug}/`;

export function primaryImage(l: Listing): ListingImage | undefined {
  return l.image?.[0];
}

export function galleryImages(l: Listing): ListingImage[] {
  const imgs = [...(l.image ?? [])];
  if (l.gallery?.length) imgs.push(...l.gallery);
  return imgs;
}

export function fullAddress(l: Listing): string {
  const a = l.location ?? {};
  return [a.address, a.city, `${a.state ?? 'CA'} ${a.zip ?? ''}`.trim()].filter(Boolean).join(', ');
}

export function cityOf(l: Listing): string {
  return l.location?.city ?? '';
}

export function mapUrl(l: Listing): string {
  const a = l.location ?? {};
  const q = a.latitude && a.longitude ? `${a.latitude},${a.longitude}` : fullAddress(l);
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export function bedsBathsSqft(l: Listing): string {
  const parts: string[] = [];
  if (l.bedrooms) parts.push(`${l.bedrooms} bd`);
  if (l.bathrooms) parts.push(`${l.bathrooms} ba`);
  if (l.display_sqft) parts.push(`${l.display_sqft} sqft`);
  return parts.join(' · ');
}

export const attribution = 'Listing data provided by CRMLS via MoxiWorks; information deemed reliable but not guaranteed.';
export const equalHousing = 'Equal Housing Opportunity.';
