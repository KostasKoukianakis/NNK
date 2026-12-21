# PYE particle scene

The later `pye-refinement.md` spec limits this scene to the hero. The
department and prevention anchors have been removed; the prevention
section now uses an SVG circle tied to the active objective.

Replace the framed photograph and numbered objective dial with one canvas
renderer that follows three presentation anchors: hero, department and the
sticky prevention column. Preserve every service paragraph and staff entry.
Use the existing Source Sans and Fragment Mono fonts, pale hospital surface,
blue #044ab3 and restrained coral #c66453.

The signature is a head, neck and shoulders made from 24,000 surface points.
Use the Lee Perry-Smith / Infinite-Realities scan distributed with Three.js,
under CC BY 3.0. Sample its triangles deterministically and encode positions
and normals as a local 288KB quantized binary. Retain the source license,
record the source hash and link the attribution at the bottom of the page.
The surface is projected in three dimensions, with depth-dependent opacity
and point size. No runtime third-party request or additional dependency is needed.

The hero now centres the enlarged figure with copy at its sides; see
pye-centered-hero.md for its composition and entrance choreography. The department
has a smaller 330px stage below its heading. The prevention stage is 390px
high inside the existing sticky column. A soft blue elliptical glow, the scan
plane and a ground ellipse integrate the figure into the page.
The text remains in the foreground and the canvas has no pointer hit area.

Particles assemble over 2.2 seconds in the hero and 1.8 seconds in subsequent
sections, with staggered arrival and a smoothstep ease. The hero entrance also
approaches from 84% scale and an additional -0.22 radians of yaw; it plays
once per page mount. The settled figure responds to pointer position with at most 0.18
radians of yaw and 0.06 radians of pitch, using exponential damping. Within
74px, points move at most 16px away from the pointer and return smoothly.
A thin plane sweeps the body; nearby points briefly turn coral. In the hero
the scan is quiet and periodic, then follows scroll in the department and
the active objective in prevention. A new objective triggers one expanding
pulse. No decorative numbers or simulated medical readings are introduced.

Use a single viewport-sized Canvas2D surface; project actual 3D coordinates
in JavaScript. Cap device pixel ratio at 1.75, halve point density below 768px,
and pause when the stage is offscreen or the document is hidden. At 390px the
hero stage is 352px tall inside a 360px visual, the department stage is omitted, and the prevention
figure is a compact 210px visual. Touch scroll remains native.

The server-rendered SVG silhouette remains visible until the canvas is ready.
If canvas is unavailable it remains the fallback. With reduced motion, render
a settled figure and the current scan position on scroll/resize only; disable
assembly, pointer response, breathing, scan loops and pulses. React cleanup
removes listeners, observers, animation frames and the readiness attribute.

Verify hero assembly/settled states, pointer response, section handoffs,
objective changes, desktop/mobile overflow and console errors in the in-app
browser. Review the weakest three visual details and revise before delivery.

## Verification, 19 November 2026

The screenshot/fix loop replaced the first procedural mannequin with the
licensed anatomical scan, increased point size and front-surface contrast,
and changed the scanning plane from a fixed ellipse to the measured width
of each horizontal slice. Canvas clipping keeps assembly particles inside
the visual stage. Reveal transforms now wrap department copy only, so they
cannot offset the measured canvas anchor.

Checked the live page at 1183 x 987 and 390 x 844 in the in-app browser:
hero assembly and settled state, pointer rotation, department handoff,
sticky prevention figure, objective changes, and compact mobile figure.
No horizontal overflow or browser console errors were observed. The service
paragraphs, five objectives, team information and contact links remain present.
Reduced-motion behavior was reviewed in source; browser emulation was not
available in this session.

Review scores (1-10): first glance 8, signature 8, typography 8,
composition 8, colour/light 8, media integration 8, motion 8, mobile 8,
copy 8, polish 8. The muted particle contrast keeps the service copy primary.

Scoped ESLint and git diff --check pass. Decoder validation confirms 24,000
finite points, 288,008 bytes, unit normals within 0.000025, and rejection of
four malformed buffers. Full TypeScript checking remains blocked by existing
polymorphic Tag errors at src/components/ui/glass.tsx:21 and :29; no PYE
errors were reported.

Screenshots: /tmp/nnk-pye-particles-hero.jpg,
/tmp/nnk-pye-particles-prevention.jpg,
/tmp/nnk-pye-particles-mobile.jpg, and
/tmp/nnk-pye-particles-mobile-prevention.jpg.
