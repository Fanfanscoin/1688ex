# 1688ex · Zhang Fuqiang SEO and GEO site

This repository contains the source for the seven-language **1688ex.com** website. Its articles, industry research pages, and demonstrations explain how to build pages around real visitor questions and verifiable evidence.

- Website: https://www.1688ex.com/
- Chinese home: https://www.1688ex.com/zh-hans/
- SEO/GEO method: https://www.1688ex.com/zh-hans/method/
- Panshi Quant case study: https://www.1688ex.com/zh-hans/cases/psmt5/

The site also has Traditional Chinese, English, German, Japanese, Thai, and Brazilian Portuguese sections. The Panshi case separates observed brand-search screenshots from unverified search traffic or conversion claims.

## Repository layout

- `site-build/` — page generator, translations, styles, and dated article data.
- `industry-sites/` — research data and demo-page generator.
- `zh-hans/industries/` and `index.html` — source pages for the demo and prototype sections.
- `证据/磐石量化/` — the three case-study screenshots copied into the generated site.
- `google0c8d0b72eccec37c.html` — public Search Console verification file included in site builds.
- `dist/` — local generated website, intentionally excluded from Git.

Build and check locally with Node.js:

```sh
node site-build/build.js
node site-build/verify.js
```

The checked release on 2026-12-22 listed 448 indexable URLs in its sitemap. This count does not establish Google indexing or rankings. Live deployment uses a separate verified release process.
