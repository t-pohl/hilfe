# KaTeX 0.16.11

TeX formulas in the QR-Hilfen (editor and the public help page), served from
here: the CSP allows no CDN, and the page should not depend on one.

Taken unchanged from the npm package `katex@0.16.11`
(https://registry.npmjs.org/katex/-/katex-0.16.11.tgz, sha512 checked against
the registry): `dist/katex.min.js`, `dist/katex.min.css` and the `.woff2` files
of `dist/fonts/`. The CSS names `.woff` and `.ttf` too, but every browser that
runs the site takes the `.woff2` listed first. MIT license, see LICENSE.

To update: the same files of a newer release, then the browser tests.
