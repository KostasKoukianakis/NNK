# PYE: the person at the centre

The later `pye-refinement.md` spec supersedes the extra hero labels,
boxed section links and repeated particle figures described here. The
centred hero, intro timing and copy protection remain in use.

## Brief and references

Redesign the existing PYE hero around a large, central human point cloud.
Keep the hospital's pale blue surface, Source Sans typography, blue ink and
small coral accents. The mood is calm, spatial and human. Preserve the
department, prevention, staff and contact information below the hero.

The reference study covers the central subject and peripheral copy in
Particle Self and Contact Cybernetic, plus the masked, softly focused text
entrance in OriginKit's Focus Reveal. Borrow their hierarchy and timing;
keep the hospital's own typography, palette, content and navigation.

## Files and assets

Use the existing Next.js server view, CSS module and client-side particle
renderer. The locally sampled Lee Perry-Smith scan remains the only scene
asset: 24,000 positions and normals in /media/pye/human-scan.bin, 288,008
bytes. Keep its attribution and license. Add no dependencies or runtime
third-party requests. The viewport canvas remains decorative and does not
receive pointer events. All service content stays in semantic HTML.

## Composition

At 1024px and above, use one spatial composition rather than two equal
columns. The hero fills clamp(600px, 100svh - 226px, 880px). Its containing
wrap remains at most 1536px, with clamp(22px, 5vw, 80px) side padding.

Centre the figure exactly on the hero's horizontal midpoint. The visual
stage is clamp(680px, 72vw, 1100px) wide and fills the hero height. Fit the
projected scan inside 3.5 world units horizontally and 3.1 vertically. This
makes the bust approximately 1.8 times the previous desktop presentation.
The head starts near the top of the hero and the shoulders spread across
its lower half. Keep a radial blue light behind the subject and a very faint
ground ellipse. No border, picture frame or decorative numbering.

Put the hospital eyebrow and H1 at the left, 20% down the hero. Use three
lines: “Περιοδικός / Υγειονομικός / Έλεγχος.” The H1 is
clamp(44px, 4.7vw, 76px), weight 400, line height 1.03, tracking -0.045em.
Use #044ab3 for the first and third line, #577fb4 for the second, and
#c66453 for the final dot. The eyebrow is 12px, uppercase, with a 6px
coral dot. Keep the original accessible full title.

Place “Με επίκεντρο τον άνθρωπο” at the upper right, 12px with a 6px dot.
The description and primary CTA form a separate right-hand group, 40%
down the hero, clamp(270px, 24vw, 310px) wide. Body text is 20px, line
height 1.5, #526b85. Preserve “Οργανωμένη πρόληψη. Φροντίδα με επίκεντρο
το στέλεχος.” and the standard large “Επικοινωνήστε μαζί μας” button.
The short prevention/diagnosis caption sits at the lower left, 17px with
a short coral rule. The existing three section links form the hero footer.

## Intro and interaction

On initial entry, the light behind the figure expands from scale .75 and
opacity 0 over 1800ms. The eyebrow appears after 120ms over 650ms. Each
title line reveals from a lower mask, translateY(35px), blur(8px), and
opacity 0; duration 950ms, delay = 320ms + index * 150ms. The right-hand
label and description enter at 850ms and 1000ms over 800ms. The button
and caption enter at 1200ms over 750ms. Use cubic-bezier(.22,1,.36,1).
No blocking loader or scroll lock.

The particle assembly lasts 2200ms for the hero and 1800ms in subsequent
sections. Add a camera approach from scale .84 to 1 and an initial yaw
offset of -.22 radians, both eased by smoothstep. Play the full hero
assembly only once per page mount. Returning from another section shows
the settled hero. Pointer motion, repulsion and the scanning plane continue
as before. Fade particles within 32px of the text bounds, including during
assembly, to protect the copy. Cache those bounds on layout/scroll changes;
do not read layout inside the point loop.

## Responsive and accessibility

Below 1024px, order the title, central figure and description vertically.
At phone widths use 34-46px display type and a 360px visual stage that
extends 32px beyond the content on each side. Keep the figure centred and
the description/CTA left aligned. At tablet widths the stage grows to
500px. Move the small people-centred label beside the title on phones,
above the figure, so its protected text area cannot trim the head outline.
Hide the redundant decorative caption on phones. For desktop
viewports shorter than 760px, use a 540px hero and 44-58px display type.

Reduced motion shows the final composition immediately: no blur, masks,
camera approach, assembly, automatic scan or cursor motion. Existing
static SVG and local-asset fallbacks remain. Preserve visible focus states,
button sizes and native scrolling. Test both Greek and English labels.

## Acceptance

The desktop first view clearly centres a large head-and-shoulders scan;
the title is on the left and the action on the right. Neither settled nor
assembling particles obscure the text. Verify the early and settled intro,
pointer response, anchor handoffs, desktop/mobile overflow, section links,
English layout, console errors and scoped lint. Reset viewport overrides
after the screenshot/fix loop.

## Screenshot/fix review

Reviewed live at 1183 x 987, 1280 x 720 and 390 x 844. The three main
changes from the previous version address composition (central 1.8x subject),
media integration (32px soft clearance around text) and motion (masked
title reveal plus camera approach coordinated with assembly). The mobile
pass moved the small label up beside the title to restore the head outline.
The phone CTA fits in the first 844px viewport, ending at approximately 820px.

Observed the intro and settled states, English desktop copy, pointer response,
the department anchor handoff and return to the settled hero. No horizontal
overflow or browser console errors were observed. The viewport override was
reset after responsive QA. Reduced motion was checked in source, without
browser emulation.

Review scores: first glance 8, signature 8, typography 8, composition 8,
colour/light 8, media integration 9, motion 8, mobile 8, copy 8, polish 8.
Average 8.1; no category below 7.

Scoped ESLint and git diff --check pass. TypeScript reports only the existing
polymorphic Tag errors in src/components/ui/glass.tsx at lines 21 and 29.
Screenshots: /tmp/nnk-pye-hero-before-centered.jpg (previous composition),
/tmp/nnk-pye-centered-hero-intro.jpg, /tmp/nnk-pye-centered-hero.jpg and
/tmp/nnk-pye-centered-hero-mobile.jpg.
