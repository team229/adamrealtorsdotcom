// Generates public/admin/data.js from the real listings snapshot and the
// source route list. Run: node scripts/build-admin.mjs
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const LISTINGS = join(ROOT, 'src/data/listings.json');
const CONTENT = join(ROOT, 'src/content/pages');
const OUT = join(ROOT, 'public/admin/data.js');

const DOMAIN = 'www.adamtherealtor.com';
const SITE_NAME = 'Adam Shaaban | Century 21 Realtor';

function listingSlug(listing, index) {
  const segment = String(listing.url_slug || '').replace(/\/+$/, '').split('/').pop();
  const clean = (segment || listing.mlsnumber || `listing-${index}`).replace(/[^a-zA-Z0-9-]/g, '');
  return clean || `listing-${index}`;
}

function frontmatter(file) {
  const text = readFileSync(file, 'utf8');
  const match = text.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return {};
  const out = {};
  for (const line of match[1].split('\n')) {
    const index = line.indexOf(':');
    if (index === -1) continue;
    const key = line.slice(0, index).trim();
    let value = line.slice(index + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

function walkMarkdown(dir) {
  if (!existsSync(dir)) return [];
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkMarkdown(full));
    else if (entry.name.endsWith('.md')) files.push(full);
  }
  return files;
}

const snapshot = JSON.parse(readFileSync(LISTINGS, 'utf8'));
const rawListings = Array.isArray(snapshot.listings) ? snapshot.listings : [];

const listings = rawListings.map((listing, index) => {
  const location = listing.location || {};
  const slug = listingSlug(listing, index);
  return {
    slug,
    id: slug,
    address: location.address || listing.display_address || listing.title || 'Address unavailable',
    city: location.city || '',
    state: location.state || 'CA',
    zip: location.zip || '',
    price: listing.display_price || '',
    beds: listing.bedrooms ?? null,
    baths: listing.bathrooms ?? null,
    sqft: listing.display_sqft || '',
    status: listing.status_name_for_view || 'Active',
    type: listing.property_type || '',
    mls: listing.mlsnumber || '',
    href: `/listings/${slug}/`,
  };
});

const routes = [];
const seen = new Set();
function addRoute(path, title, kind) {
  if (!path || seen.has(path)) return;
  seen.add(path);
  routes.push({ path, title: title || path, kind: kind || 'page' });
}

for (const file of walkMarkdown(CONTENT)) {
  const meta = frontmatter(file);
  if (meta.route) {
    addRoute(meta.route, meta.title || meta.h1 || meta.route, meta.kind || 'page');
  }
}

addRoute('/contact/', 'Contact Adam', 'page');
addRoute('/mortgage/', 'Mortgage Calculator', 'page');
addRoute('/blog/', 'Blog', 'hub');
addRoute('/listings/', 'Search Homes for Sale', 'hub');
addRoute('/home-valuation/', 'Home Valuation', 'page');
addRoute('/neighborhood-news/', 'Neighborhood News', 'page');
addRoute('/404/', '404 — Not Found', 'error');

for (const listing of listings) {
  addRoute(listing.href, `${listing.address}, ${listing.city}`, 'listing');
}

routes.sort((a, b) => a.path.localeCompare(b.path));

const active = listings.filter((listing) => listing.status.toLowerCase().includes('active')).length;
const cities = new Set(listings.map((listing) => listing.city).filter(Boolean));
const pageRoutes = routes.filter((route) => route.kind !== 'listing' && route.kind !== 'error');

const data = {
  site: {
    name: SITE_NAME,
    domain: DOMAIN,
    adminPath: '/admin/',
    generatedAt: new Date().toISOString(),
    listingsUpdatedAt: snapshot.fetched_at || '',
  },
  counts: {
    listings: listings.length,
    active,
    cities: cities.size,
    pages: pageRoutes.length,
    routes: routes.length,
  },
  listings,
  routes,
};

writeFileSync(OUT, `window.ADMIN_DATA = ${JSON.stringify(data, null, 2)};\n`);
console.log(
  `wrote ${relative(ROOT, OUT)}: ${listings.length} listings, ${routes.length} routes, ${pageRoutes.length} pages`,
);
