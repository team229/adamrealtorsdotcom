# Adam Shaaban — Site Manager (static preview)

A self-contained, read-only admin preview published at `/admin/`. It has no
server, no framework and no real authentication. Files open directly or work from
any static host.

## Login (mock)

- Username: `adam`
- Password: `Adam-Admin-2026!`

The check runs client-side and the session is kept in `sessionStorage` under
`adam-admin-session`. This is a preview, not a real account system.

## Regenerate the data

`data.js` is generated from the committed listings snapshot and the source route
list:

```sh
node scripts/build-admin.mjs
npm run build
```

The generator reads `src/data/listings.json` and the frontmatter routes under
`src/content/pages/`, then writes `public/admin/data.js`. Commit the generated
file so a build still works without rerunning the script.

## Notes

- Every page carries `noindex, nofollow`; the admin path is not in the sitemap.
- The console is read-only: edit and delete controls are disabled.
- No private data is included; listing fields are already public on the site.
