# Lucas Gabriel Barbosa — portfolio

Bilingual static portfolio for an e-commerce analyst and AI systems developer. The site includes project case studies, a local interactive terminal, certifications, and contact links. Portuguese is served at `/` and English at `/en/`.

## Local validation

Use Node.js 22 or later.

```sh
npm ci
npm test
npx playwright install chromium
npm run test:browser
npm run preview
```

Open [the local preview](http://127.0.0.1:4174/). `npm test` builds `dist/` and checks all localized pages, internal links, metadata, and sitemap. The browser checks cover the terminal, language switching, keyboard navigation, reduced motion, responsive widths from 320 to 1440 pixels, and automated accessibility checks. Playwright uses bundled Chromium by default. To use an existing Google Chrome installation, set `PORTFOLIO_TEST_CHANNEL=chrome` for that command.

## Updating content

- `src/profile.mjs` contains the public profiles, technologies, and professional information.
- `src/projects.mjs` contains the localized project summaries, architecture, status, links, and screenshot metadata.
- `src/artwork.mjs` generates the sky and project illustrations as inline SVG. Register new project IDs in `drawings` and set their colors in `src/style.css`. The header motion control pauses animations for the current tab.
- `src/certifications.json` stores certifications. Add the name, provider, platform, and ISO completion date. Include a credential URL only when verified.
- `analytics.goatcounter` in `src/profile.mjs` turns on a cookie-free visit counter ([GoatCounter](https://www.goatcounter.com)). Leave it empty and the site loads nothing from other hosts; set it to the account code (for `https://abc.goatcounter.com`, the code is `abc`) and every page sends one page view.
- Put project images in `assets/projects/` and record the source and any anonymization here.

## GitHub Pages

The project targets the root of `slayer1dev.github.io`. Each case study and locale has its own generated HTML, so direct entry and search-engine indexing work without client-side routing. The site has no runtime dependencies or backend; the optional visit counter is the only third-party script. The deployment workflow runs checks for pull requests and publishes only when manually dispatched from `main`.

After reviewing the preview and approving publication:

1. Select **GitHub Actions** as the source under **Settings → Pages**.
2. Merge the reviewed branch into `main`, then manually run **Check and publish Pages** from `main`.
3. Check the home page, an English project deep link, the sitemap, the social preview, and the linked contact form on the published site.

See [GitHub’s custom Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Sources and assets

- Public professional context and stack came from [Lucas’s GitHub profile README](https://github.com/Slayer1Dev/Slayer1Dev) and the previous [portfolio](https://github.com/Slayer1Dev/slayer1dev.github.io). Academic training was confirmed via [Lucas’s LinkedIn profile](https://www.linkedin.com/in/lucas-gabriel-barbosa/).
- The Makerflow screenshot was captured from the local demo with synthetic data.
- The Agent Board screenshot and implementation details are from the [public Agent Board repository](https://github.com/Slayer1Dev/agent-board). The screenshot shows example cards.
- Vitral and Arquivo Seguro screenshots show the public extensions running in isolated Chromium against fictional fixtures. See [Vitral](https://github.com/Slayer1Dev/Vitral) and [Arquivo Seguro](https://github.com/Slayer1Dev/arquivo-seguro).
- The illustrations and monogram were created for this redesign. Space Grotesk is locally hosted under its [SIL Open Font License](assets/SpaceGrotesk-OFL.txt).
- The portfolio code retains its [MIT license](LICENSE).
