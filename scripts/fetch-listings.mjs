#!/usr/bin/env node
/**
 * Fetch the agent's active listings from MoxiWorks and write a static snapshot.
 * Run this before `npm run build` (daily at minimum). The build itself never
 * hits the network for listing data — it only reads src/data/listings.json.
 *
 * Public/IDX use of this data requires the agent's broker/MLS approval.
 */
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../src/data/listings.json');

const ENDPOINT = 'https://svc.moxiworks.com/service/v1/listing/search_v2';
const params = new URLSearchParams({
  status: 'active',
  sold_days: '180',
  pstatus: '1,11',
  ls_conversion: 'acres',
  ss_locale: 'en-US',
  center_lat: '33.87040629619043',
  center_lon: '-117.91992655659988',
  geotype: 'circle',
  pgsize: '40',
  startidx: '0',
  sort_by: '1',
  company_uuid: '19637992',
  buffer_miles: '1',
  geospatial: 'true',
  agent_uuid: 'a22c6308-ef0b-4be8-8764-be65c7effe93',
  ptype: '1,2,3,4,5,7,9,8',
  searchType: 'criteria',
  omit_hidden: 'true',
  ex_pend: 'true',
  currency: 'USD',
  send_from_agent: 'true',
  from_aws: 'true',
  source: 'agent website',
  site_type: 'Agent Website',
  site_owner_uuid: 'a22c6308-ef0b-4be8-8764-be65c7effe93',
});

const res = await fetch(`${ENDPOINT}?${params.toString()}`, {
  headers: {
    referer: 'https://adamshaaban.sites.c21.homes/search/',
    'user-agent':
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
    accept: 'application/json, text/plain, */*',
  },
});

if (!res.ok) {
  throw new Error(`Listing fetch failed: HTTP ${res.status} ${res.statusText}`);
}

const json = await res.json();
if (!json || json.status !== 'success' || !json.data?.result_list?.length) {
  throw new Error(
    'Listing fetch failed: response was not success or returned no listings. Refusing to write an empty snapshot.',
  );
}

const snapshot = {
  fetched_at: new Date().toISOString(),
  number_found: json.data.number_found ?? json.data.result_list.length,
  copy_right: json.data.copy_right ?? '',
  listings: json.data.result_list,
};

await mkdir(dirname(OUT), { recursive: true });
await writeFile(OUT, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
console.log(`Wrote ${snapshot.listings.length} listings to ${OUT} (fetched_at ${snapshot.fetched_at})`);
