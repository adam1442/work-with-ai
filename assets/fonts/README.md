# Fonts (not included yet)

`index.html` expects these files (the page falls back to system fonts until they exist):

- `Vazirmatn-Regular.woff2`
- `Vazirmatn-Bold.woff2`
- `JetBrainsMono-Regular.woff2`

Sources (both are open-source, SIL OFL; check the current license text when you download):
- Vazirmatn: https://github.com/rastikerdar/vazirmatn  (releases / `fonts/webfonts`)
- JetBrains Mono: https://github.com/JetBrains/JetBrainsMono  (releases / `fonts/webfonts`)

Copy the `.woff2` files here, keep the names above, and commit. Do not hot-link them from a CDN:
the site must work offline.
