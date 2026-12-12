import { useMemo, useState } from 'react';
import { serviceAreaCities, site } from '@/data/site';

export interface CardListing {
  slug: string;
  price: string;
  beds: number | null;
  baths: number | null;
  sqft: string;
  address: string;
  city: string;
  status: string;
  type: string;
  image: string;
  alt: string;
  credit: string;
}

export default function ListingsExplorer({ items }: { items: CardListing[] }) {
  const [city, setCity] = useState('all');
  const [type, setType] = useState('all');
  const [beds, setBeds] = useState('0');
  const [sort, setSort] = useState('default');

  const cityOptions = useMemo(() => {
    const withListings = Array.from(new Set(items.map((i) => i.city).filter(Boolean))).sort();
    const rest = serviceAreaCities.filter((c) => !withListings.includes(c)).sort();
    return [...withListings, ...rest];
  }, [items]);
  const types = useMemo(
    () => Array.from(new Set(items.map((i) => i.type).filter(Boolean))).sort(),
    [items],
  );

  const visible = useMemo(() => {
    let out = items.filter(
      (i) =>
        (city === 'all' || i.city === city) &&
        (type === 'all' || i.type === type) &&
        (beds === '0' || (i.beds ?? 0) >= Number(beds)),
    );
    if (sort === 'price-asc') out = [...out].sort((a, b) => num(a.price) - num(b.price));
    if (sort === 'price-desc') out = [...out].sort((a, b) => num(b.price) - num(a.price));
    if (sort === 'beds') out = [...out].sort((a, b) => (b.beds ?? 0) - (a.beds ?? 0));
    return out;
  }, [items, city, type, beds, sort]);

  const cityHasListings = city === 'all' || items.some((i) => i.city === city);

  return (
    <div>
      <div className="mb-8 grid grid-cols-1 gap-3 border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          City
          <select value={city} onChange={(e) => setCity(e.target.value)} className="border border-border bg-background px-3 py-2 text-sm font-normal text-foreground">
            <option value="all">All cities</option>
            {cityOptions.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Property type
          <select value={type} onChange={(e) => setType(e.target.value)} className="border border-border bg-background px-3 py-2 text-sm font-normal text-foreground">
            <option value="all">All types</option>
            {types.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Bedrooms
          <select value={beds} onChange={(e) => setBeds(e.target.value)} className="border border-border bg-background px-3 py-2 text-sm font-normal text-foreground">
            <option value="0">Any</option>
            <option value="1">1+</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Sort
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="border border-border bg-background px-3 py-2 text-sm font-normal text-foreground">
            <option value="default">Default</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="beds">Most bedrooms</option>
          </select>
        </label>
      </div>

      <p className="mb-6 text-sm text-muted-foreground" role="status" aria-live="polite">
        Showing {visible.length} of {items.length} active listings
      </p>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((l) => (
          <article key={l.slug} className="group flex flex-col border border-border bg-card transition-colors hover:border-[#111]">
            <a href={`/listings/${l.slug}/`} className="block overflow-hidden">
              <img
                src={l.image}
                alt={l.alt}
                loading="lazy"
                width="640"
                height="400"
                className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </a>
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xl font-semibold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>{l.price}</p>
                <span className="shrink-0 border border-border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{l.status}</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{l.beds ? `${l.beds} bd` : '—'} · {l.baths ? `${l.baths} ba` : '—'}{l.sqft ? ` · ${l.sqft} sqft` : ''}</p>
              <p className="mt-3 text-base font-semibold leading-snug text-foreground">{l.address}</p>
              <p className="text-sm text-muted-foreground">{l.city}</p>
              <p className="mt-3 text-[10px] leading-snug text-muted-foreground">{l.credit}</p>
              <a href={`/listings/${l.slug}/`} className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary hover:text-primary/80">
                View details <span aria-hidden="true">→</span>
              </a>
            </div>
          </article>
        ))}
      </div>

      {visible.length === 0 && (
        city !== 'all' && !cityHasListings ? (
          <div className="border border-border bg-card p-8 text-center">
            <p className="font-semibold text-foreground">No active listings in {city} right now</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Call or text Adam at{' '}
              <a href={site.phoneHref} className="font-semibold text-primary hover:underline">{site.phone}</a>{' '}
              to ask about upcoming homes in {city}.
            </p>
          </div>
        ) : (
          <p className="border border-border bg-card p-8 text-center text-muted-foreground">
            No listings match these filters. Try widening your search.
          </p>
        )
      )}
    </div>
  );
}

function num(price: string): number {
  return Number(String(price).replace(/[^0-9.]/g, '')) || 0;
}
