Static files for vidashby

## vidashbyOS (`docs/`)

The portfolio as an OS-style desktop: boot screen, draggable windows, a dock, a terminal and
folders of project and certification documents. It is plain HTML, CSS and JavaScript with no
build step: whatever is in `docs/` is the site.

- `docs/` is the web root. Each route (`/about`, `/resume`, `/projects/<slug>`,
  `/certifications/<slug>`) has its own `index.html` with its own page title and meta.
- `docs/js/data.js` holds the profile content; `docs/readmes/*.md` hold the documents.
- `tools/build_routes.py` is optional. Run it only after editing content, to regenerate the
  route pages. `tools/make_images.py` regenerates wallpapers and icons.
- `SPEC.md` is the clean-room specification the site was built from.

Hosting: GitHub Pages (deploy from branch, `/docs` folder) or a Cloudflare static-assets Worker
using `wrangler.jsonc`.

The files at the repository root outside `docs/` are the earlier site and stay as they were.

© 2026 David Ashby. All rights reserved.
