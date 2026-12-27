# Beyond Dimensions

The first drawing to look at is the [original mark](references/original.png). Follow the outer C down to the point and back up into the S. The stroke appears to keep its width as it changes from a wall into a floor. That turn supplied the rule for the sculpture.

The [concept board](references/concept.png) suggested the off-centre point of contact, the long shadow, and a distinction between a dark facing plane and a much lighter return. The supplied board was used as a reference throughout. Every surface on the page is drawn from the new geometry or a render of it.

## Choosing a construction

![Four studies at three angles](review/constructions.png)

The rows run from A to D. Columns show the left turn, the resting view and the right turn.

| Study | Visual finding | Decision |
| --- | --- | --- |
| A · Three corners | Three incompatible frames make a clean Penrose triangle from the middle. Its corners come apart as the eye moves, and the letters disappear. | Keep the changing depth at a corner. |
| B · Paired hooks | Two opposed Cs fill the centre. The figure reads as a dense link, especially when one side shortens in projection. | Keep the hexagonal silhouette and open the counter. |
| C · Folded strip | The upper and lower runs meet different faces of one wall. The inner turn already draws most of an S. It holds the clearest silhouette through the three views. | Develop this construction. Reconnect the underside, bind the wall seams and light the inner folds. |
| D · Hinged rings | Three linked planes open beautifully in motion. At rest the cluster of points overwhelms the monogram. | Use its folding motion to withdraw the redundant corners in S. |

The [pose sheet](review/poses.png) tests the chosen object beyond the visitor's orbit. The [transition sheet](review/morphs.png) samples the six distinct pairings in order from Signature to C, S and E, then C to S, C to E and S to E. The sheet uses a common oblique camera to expose the changing structure.

## How the illusion works

**Fixed coordinates.** Each target supplies three coordinates at each major crease. In a resting view these coordinates stay fixed as a drag changes an orthographic camera. The camera turns through about 29° to either side and tilts about 14° up or down. The sculpture always stands on the lower crease.

**Changing geometry.** The renderer interpolates the crease coordinates and rebuilds the panel corners every frame. In C the return contracts into the right tip. In S the roof and wall close down on the lower left while the inner zigzag extends. The diagonal is one uninterrupted face. In E a pleat extends from behind the wall as the return withdraws. Transitions involving S relax towards the signature on the way through. Selecting another letter mid-turn begins from the current weights.

**Invented depth.** A panel’s neighbour can change from a vertical section to an oblique one at the left seam. The upper lip covers the inner ridge, and the lower return sits behind the front toe. These local drawing decisions take precedence over physical depth sorting. The folds share projected edges even where a solid beam would have to pass through itself. The line studies use the same vertices with translucent faces to expose hidden edges.

**Light and surface.** Canvas 2D draws a projected mesh with plane gradients, soft colour around the seams and narrow edge highlights. A second projection of the panels forms the floor shadow, with overlapping washes at the point of contact. A small local noise tile supplies the paper finish. The shading routines live in [paint.js](docs/paint.js). There are no external shaders, hidden video loops or fixed solid exports.

## Identity

The new flat mark preserves the purple C, S and angled counters. The wall gains a thin inside plane. A pale lip closes the gap above the inner stroke and the lower point moves slightly left. The single-colour version reopens the gap and joins the faces into one closed outline. Use the [colour SVG](docs/assets/mark.svg) for screens, the [ink SVG](docs/assets/ink.svg) for small prints and the [reverse SVG](docs/assets/reverse.svg) on dark stock. The [poster](renders/Poster.png) pairs the reverse mark with an oblique view. These RGB assets have not been proofed on a physical press.

Inter sets the title and reading text. IBM Plex Mono sets the figure labels. The exhibition moves from ivory to plum for the enlarged details, then back into daylight for the letter and identity studies.
