# Verification

[Live exhibition](https://andyttc05.github.io/csess-impossible-geometry/) · [Live run](review/live.txt) · [Local run](review/local.txt) · [Live screenshot](review/live-desktop.png)

The public URL and the local server both passed the Playwright suite in Chromium 160 and WebKit 27.2. The Pages branch is main and its source is /docs. A separate comparison of the 32 served files matched all 2,018,310 bytes of the local site. The media archive is kept outside that directory.

## Tests and evidence

| Area | Observation |
| --- | --- |
| Composition | Reviewed screenshots of [desktop](review/local-desktop.png), [tablet](review/local-tablet.png), [phone](review/local-phone.png) and [WebKit phone](review/local-webkit-phone.png). Chromium bounds checks included small portrait and landscape screens from 320 × 568 and 568 × 320 through 1920 × 1080. |
| Camera | A drag changed the projected bounds. Reset restored the starting width. The orbit moved, paused, expanded and exited. Arrow and Home controls passed. Wheel input reached the tested lower and upper limits. |
| Letter views | Four distinct endpoints and intermediate frames were sampled. The [transition study](review/morphs.png) shows the six state pairings. A sweep of 27,280 combinations checked finite coordinates, minimum projected size and the contact face. These checks do not prove a physically possible mesh. |
| Touch and motion | Chromium emulated finger drag and two-point pinch. Phone emulation in both engines tested taps and immediate stable endpoints with reduced motion. Continuous movement starts only on request. |
| Navigation | About, Index, a chapter link, construction view, a letter link and the studies slider were exercised. |
| Loading | The live desktop readiness checks took 1.96 s in Chromium and 2.60 s in WebKit in this run. This includes navigation, the renderer and font readiness. The readings depend on this connection and are not performance guarantees. |
| Graphics | With Canvas contexts disabled in Chromium, a static render loaded and selecting E changed the image. The usual renderer uses Canvas 2D and needs no WebGL context. |
| Assets | Image decoding succeeded. No HTTP failures, console errors or page exceptions appeared in either final browser run. FFprobe identified 360 frames at 1920 × 1080 over 12 seconds. A one-frame-per-second contact sheet was visually reviewed. |

## Reproduction and limits

Run the commands in the [README](README.md). Use `node studio/check-pages.mjs` to compare the published files again. The script excludes the .nojekyll hosting marker.

The camera is deliberately bounded. Some edges change apparent width near the limits and small facets narrow to zero while folding. The object is drawn with authored overlaps. A full turn around a fixed solid would break those relationships. The near and far zoom limits depend on the composition. The reduced-motion preference removes automatic easing from perspective changes and scrolling. Visitors can still deliberately play the orbit.

The phone and tablet tests used browser emulation. Physical devices, installed Safari, Firefox, screen readers, print production and sustained performance on low-end hardware remain unverified.
