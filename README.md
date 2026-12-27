# CSESS — Beyond Dimensions

[Visit the exhibition](https://andyttc05.github.io/csess-impossible-geometry/) · [Motion study](renders/Beyond-Dimensions.mp4) · [Poster](renders/Poster.png) · [Design notes](DESIGN.md) · [Test report](TESTING.md)

![Beyond Dimensions, the interactive signature view](review/local-desktop.png)

Follow the upper edge of the C. On the left it turns into a wall, then into the underside of the S. Drag the mark to see how those connections hold. Choose a letter to let the creases move.

## Controls

- Drag on the sculpture to turn it. Focus the artwork and use the arrow keys for smaller movements.
- Pinch or use the wheel over the sculpture to zoom. The + and − keys work as well.
- Press 1 through 4 for Signature, C, S and E. The round arrow or Home returns to Signature.
- The triangle starts a slow orbit. The corner icon expands the artwork within the page. Escape closes an expanded view or dialog.
- Use Index to jump to the construction drawings, letter studies, prototype slider or downloadable identity.

## Project map

| Directory | Contents |
| --- | --- |
| [docs](docs) | Complete static website, ES modules, original projection and lighting code, local fonts and licences |
| [docs/assets](docs/assets) | Colour mark, ink and reverse artwork as SVG and transparent PNG, rendered detail studies and fallback images |
| [studio](studio) | Render, identity, study and browser test scripts |
| [references](references) | Supplied concept board and original purple monogram |
| [renders](renders) | Four 3000 × 3000 PNG studies, a 3000 × 4200 poster and the silent 1080p motion loop |
| [review](review) | Comparative sheets, browser screenshots and test logs |

## Run and reproduce

The site runs directly from the files in docs. No bundler or service key is required. Start a static server from the project root.

```sh
npm start
```

Open [localhost on port 4288](http://localhost:4288/). Keep that server running while using the studio tools in another terminal. They use a recent Node.js, npm, Python 3, Playwright and FFmpeg for the movie. The browser launcher uses Chrome on macOS if installed.

```sh
npm ci
npx playwright install chromium webkit
npm run studies
npm run identity
npm run render
npm run sheets
npm run poster
npm run movie
npm test
```

## Publishing

GitHub Pages serves the /docs directory of main. Commit static changes to that directory and push to main. To mirror the exhibition elsewhere, copy the contents of docs including the assets directory to the web root. Keep relative paths intact and serve JS modules over HTTP.

```sh
EXHIBITION_URL=https://andyttc05.github.io/csess-impossible-geometry/ npm test
```
