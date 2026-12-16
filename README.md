# Life Lesson Zero

**Live website** · [https://maryamnisar.github.io/lesson0/](https://maryamnisar.github.io/lesson0/)

Life Lesson Zero is a digital library of sourced quotations, practical lessons and daily reflection questions.

## Open in a web browser

[Explore Wisdom](https://maryamnisar.github.io/lesson0/wisdom/) · [Browse Categories](https://maryamnisar.github.io/lesson0/categories/) · [Discover Great Minds](https://maryamnisar.github.io/lesson0/authors/)

Open any link above on a phone or computer. No sign-in or installation is required. Favorites, collections, reading history and journal entries stay in this browser. Clearing site data removes them.

The public reader uses the bundled catalog. For the admin dashboard and SQLite database, run the full server using the instructions below.

### Run your own server

To run your own copy entirely in a browser, [open this repository in GitHub Codespaces](https://codespaces.new/MaryamNisar/lesson0). Create a codespace on `master`, then run the following in its terminal with Node.js 24 and npm installed.

```sh
npm ci
npm run build
npm start
```

When the terminal shows **Library ready**, open the **Ports** tab and select **Open in Browser** for port **3000**. If the port is missing, select **Forward a Port** and enter `3000`. Keep the terminal running while you browse. GitHub account limits and Codespaces charges may apply.

Prefer to run it on your computer? [Follow the local setup steps](#run-locally).

## Hybrid mobile apps

See [Android and iOS setup](mobile/README.md) for the offline Capacitor reader. Use `npm run mobile:sync` after installing dependencies. The website setup below remains independent.

## Implementation report

The connected repository MaryamNisar/lesson0 was empty when inspected with GitHub and Git. The clone had no branches, commits, application files, database or existing admin interface to migrate. This first implementation uses that clone. The archive contains source and public assets, with no credentials, reader data, build artifacts or installed packages.

## Run locally

Install [Node.js 24 LTS](https://nodejs.org/) with npm. [Download the project ZIP](https://github.com/MaryamNisar/lesson0/archive/refs/heads/master.zip), extract it, and open a terminal in the folder containing `package.json`. Run

    npm ci
    npm run build
    npm start

When you see **Library ready**, [open Life Lesson Zero at http://localhost:3000](http://localhost:3000) on that computer. Keep the terminal open. Press `Ctrl+C` to stop the server.

The start command reads Vite's production manifest, so build before the first launch and after frontend changes. Use a Node server with a persistent writable volume. GitHub Pages serves the static reader and cannot run the API.

For a local administrative session, stop the server, then run the following in Bash. Keep the generated key private.

    export ADMIN_KEY="$(openssl rand -hex 32)"
    printf '%s\n' "$ADMIN_KEY"
    npm start

Open /admin and enter that key. The private demonstration has administration disabled. The key stays in the admin page's memory until Lock or reload. For an ongoing deployment, set a strong ADMIN_KEY through the hosting provider's secret store. Use HTTPS, place the administration endpoints behind an identity-aware proxy and rate limiter, and restrict database file permissions. A shared key has no per-editor audit trail or recovery flow. Do not reuse a test key.

Optional environment variables include PORT (3000) and DB_PATH (library.sqlite in the current directory). PRIVATE_HANDOFF=1 is reserved for the private demonstration with its report and source downloads. Leave it unset on deployments.

## Reader experience

- Open the homepage book for a floating quotation. A lazy React Three Fiber scene draws rotating gold orbits, particles and an opening book with animated pages. The detailed book stack and armillary illustration are WebP artwork. A still image and accessible quote button remain available without WebGL. Fine-pointer desktops from 900 px load the scene while it is in view. Reduced motion and small screens skip it.
- Use Daily Wisdom for previous, next and random selections. Read lesson opens a complete entry with attribution, source edition, related fields, meaning, practice and a journal prompt. The UTC day selects a quotation unless overridden. The weekly quotation and daily author rotate by date. Two editorial recommendations use starter entries 10 and 15 with a rotating fallback.
- Explore Wisdom supports keyword, author, topic, creation date and favorite-count sorting. Pages hold six results. Each of the 11 category routes uses the same database-driven template with artwork, introduction, featured quotation, filters, related authors and popular entries. Popularity comes from reader saves. With ties, earlier entries appear first. The first entry is featured. Related authors follow the order of their highest-ranked entry.
- Great Minds presents 14 author profiles. Sources link to the relevant Project Gutenberg editions. The 20 excerpts matched the downloaded editions after whitespace normalization. Some are lines spoken by fictional characters, and Sun Tzu's historical attribution is traditional. The explanatory prose and prompts are editorial additions. Biography links provide background. Eight portraits use historic works from Wikimedia Commons. The other profiles use initials. Review local copyright rules before commercial publication.
- My Library includes saved quotes, custom collections, a reflection journal and the last 50 distinct lessons opened. Share provides a deep link and PNG export. Entries are stored server-side with a random browser-specific access cookie. There is no account, cross-device sync or password recovery. Clearing cookies or their expiry after one year loses access. Anyone with the same browser profile can read those entries. Reflections are plain text in SQLite. Avoid sensitive information in a demo.
- Browser search covers quotation text, categories and authors. Category filters include all 92 requested topics. The starter catalog covers 56 topics with entries, leaving 36 empty until editorial expansion. The two Innovation topics belong to separate parents.

## Editing content

Open Admin, unlock it, select a record type and choose New entry or an existing record. Add an author and category before assigning a quotation. Enter source details, explanation, practice and question. Select one or more categories, then their subcategories. Assign a quotation to a UTC calendar date in Daily wisdom. Use a category's numeric position to reorder it. Choose existing artwork or enter an HTTPS image URL or a local root image path. To self-host new images, add files to public and rebuild. There is no image upload service.

Deletion requires confirmation. Remove references first. Linked categories, topics, authors and quotations are protected, including quotations used in journals, favorites, collections and daily selections. A failed edit rolls back atomically. Reading history alone does not prevent removal. Keep at least one quotation.

## Storage and access

schema.sql creates SQLite schema version 1 with WAL, foreign keys and indexes. A fresh database is populated once by seed.ts. Changing taxonomy.json after initialization does not modify populated databases. Use the admin dashboard for edits. Back up using SQLite's online backup API or stop the server and copy the database with its WAL and SHM files if present. Use a dedicated new DB_PATH. There is no migration from another application's schema.

- categories and subcategories store artwork paths, descriptions, ordering and parent relationships.
- authors and quotations hold biographies, source and reference links, lessons, prompts and timestamps. quotation_categories and quotation_topics support many-to-many classification. daily_wisdom enforces one selection per date.
- readers stores the hash of a high-entropy cookie. favorites, collections, collection_items, reflections and reading_history store private activity. Indexes cover category, topic, author, date, favorites and journal access.
- SQLite access policies run in the server. Content is public, including scheduled assignments in the page data. Reader queries use the cookie hash and verify collection ownership. JSON writes require a custom header. Cross-site POST requests are rejected. Admin writes require the configured key. This is a single-server implementation. The client receives the whole public catalog. Move filtering, pagination and ranking to server queries before scaling to a large catalog.

## File inventory

- package.json and package-lock.json define Node requirements, scripts, dependencies and pinned package resolutions. .gitignore excludes dependencies, build output, local credentials and database files.
- tsconfig.json enables strict TypeScript. vite.config.ts builds the React client, Tailwind CSS, font assets, lazy scene and manifest.
- server.ts handles Express routes, server-rendered HTML, individual titles and descriptions, cookies, API checks and errors.
- schema.sql, db.ts, seed.ts and taxonomy.json define tables, transactions, scoped operations, the curated content and requested category hierarchy.
- src/types.ts defines shared types and day calculation. src/api.ts handles JSON requests. src/client.tsx loads styles and hydrates the HTML.
- src/App.tsx contains navigation, page views, dialogs, reader actions and PNG generation. src/Admin.tsx handles editorial forms. src/Scene.tsx implements the Three.js scene with Drei. src/style.css defines local fonts, themes, responsive layouts, focus treatment and motion preferences.
- public/mark.svg is the header mark. Generated illustrations include books.webp and night.webp, 0.webp for the daily landscape and 1.webp through 11.webp for category artwork. Eight author-named WebP portraits have source URLs in public/portrait-sources.txt.
- tests/database.test.ts exercises relational integrity, authorization boundaries, linked record protections, atomic rollback, scheduling and editorial operations. tests/browser.mjs exercises the live application. README.md is this handoff report.

## Verification

Run npm test for the four in-memory database tests. To repeat the browser suite use a fresh disposable database on a local machine, with the test server in one terminal and the tests in another. The browser script expects Chromium at /usr/bin/chromium or a CHROME environment variable containing the browser executable path.

    DB_PATH=:memory: PORT=3081 ADMIN_KEY=test npm start

    npm run test:browser

Stop that disposable server after testing. Never use that key on a live service.

The strict build and database tests passed. The headless Chromium checks cover changing WebGL frames, the interactive book, both themes, daily navigation, responsive widths from 320 to 1440 px, mobile navigation, all 11 category and 14 author routes, filtering, search, favorites, collections, reflections, history, PNG download, admin category creation, update and deletion, and reduced motion. A mobile menu issue found in testing was corrected. These are browser simulations, not physical device, Safari, Firefox, screen-reader, load or penetration tests. The optional 3D chunk triggers a Vite size warning at approximately 924 kB minified or 244 kB gzipped. The main JavaScript bundle is approximately 131 kB gzipped.


## Update the GitHub Pages reader

After installing dependencies, run `npm run pages:build` and `node tests/pages.mjs`. The build generates static pages from the starter catalog with the `/lesson0/` URL prefix. The browser test uses Chromium from `/usr/bin/chromium` or the `CHROME` environment variable.

Publish the contents of `pages-dist` (including `.nojekyll`) to the root of the `gh-pages` branch. Keep project source on `master`. Changes on `master` and edits in a running SQLite database do not automatically update the public site.
