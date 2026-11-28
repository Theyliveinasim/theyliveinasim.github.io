# Hosting the website

The project lives in three repositories of the `Theyliveinasim` organisation on GitHub:

| Repository | Visibility | What it holds |
|---|---|---|
| `theyliveinasim` | private | The tool: engine, local viewer, translations, documentation, build scripts |
| `theyliveinasim.github.io` | public | The website <https://theyliveinasim.com>, and nothing else |
| `.github` | public | The organisation profile shown on <https://github.com/Theyliveinasim> |

The simulation itself is never hosted: it runs on your own computer. The website is static files, so hosting costs nothing.

## How the website is published

The website repository is served by GitHub Pages from its `main` branch (root folder), with the custom domain `theyliveinasim.com`. Publishing is a push:

```bash
# in the private repository: rebuild the generated pages into the website checkout next to it
python tools/build_site.py

# in the website repository
cd ../theyliveinasim.github.io
git add -A && git commit -m "Update the website" && git push
```

GitHub Pages redeploys within a minute or two. No secret, token or workflow is involved: the push is made with your own GitHub access, and the private repository never needs write access to the public one.

## What is hand-written and what is generated

In the website repository:

- **hand-written**: `index.html` and `fr/index.html` (the two home pages), `docs.html` (the documentation page), `assets/site.css` and `assets/site.js` (the single navigation and the theme), `404.html`, `CNAME`, `robots.txt`, `sitemap.xml`, `README.md`;
- **generated** by `tools/build_site.py`: every other page (`sessions.html`, `session.html`, `journal.html`, `chronicle.html`, `rules.html`, `how-they-think.html`, `stats.html` and their French counterparts under `fr/`), the `data/` folders, `docs/` and `vendor/mermaid.min.js`.

What the build does:

- builds the French pages from the viewer pages (`viewer/*.html`), with their server calls replaced by static JSON files;
- builds the English pages from the translated pages in `web/en/`, and translates the recorded data string by string with `web/en/strings.json` (fixed vocabulary in `web/en/GLOSSARY.md`);
- exports every session that has notes in `viewer/sessions.json` from `runs/` (engine test runs are left out);
- copies `docs/*.md` for the documentation page.

Session recordings are not in any repository, so run the build on the machine that holds `runs/`. To list the strings that still lack an English translation: `python tools/i18n_extract.py`. To write somewhere else than the folder next to the repository: `python tools/build_site.py --out FOLDER`.

Before publishing, check that nothing private is in the build: the website is public, the tool is not. The build copies only session data, the settings file, the character files and the documentation.

### The documentation page

`docs.html` renders the files of `docs/` listed at the top of its script and in `assets/site.js` (`DOCS`). To show a new documentation file on the website, add it to both lists. Relative links between documentation pages stay on the website; links to other files of the private repository lead to the organisation page.

## DNS for theyliveinasim.com

The domain is registered at Cloudflare. In the Cloudflare dashboard, under **DNS → Records** for the domain, create these records with the proxy **off** ("DNS only", grey cloud) so that GitHub can issue the certificate:

| Type | Name | Content |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `theyliveinasim.github.io` |

The four addresses are GitHub Pages' published ones; confirm them, and the optional IPv6 records, in GitHub's documentation ("Managing a custom domain for your GitHub Pages site") before saving. When the records have propagated, open the website repository's **Settings → Pages**: the domain check turns green, and **Enforce HTTPS** can be ticked once the certificate is issued (up to an hour).

To protect the domain from being claimed by another GitHub account, verify it for the organisation: **Organisation settings → Pages → Add a domain**, then add the TXT record GitHub shows.

## Alternative: Cloudflare Pages

Since the domain is already at Cloudflare, the same repository can be served by Cloudflare Pages instead: **Workers & Pages → Create → Pages → Connect to Git**, choose `theyliveinasim.github.io`, no build command, output directory `/`. Then attach the custom domain in the project's settings; Cloudflare creates the DNS records itself. It is free at this size. Use one host or the other, not both.
