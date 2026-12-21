# PYE: an open field of care

Reference: the live desktop composition and scrolling behavior of
https://www.luganolivinglab.ch/en, observed on 19 November 2026.

Use its open, viewport-height introduction, large lower-left type,
three-part caption line, persistent particle field on the right and
oversized editorial sections. Keep the hospital identity, Source Sans,
paper #eef4fa, blue #044ab3, slate #526b85 and coral #c66453. The existing
licensed human point cloud replaces the reference's star. Preserve all
PYE source paragraphs, objectives, staff details, portraits and credits.

Hero: 100svh, minimum 720px desktop, 104px header clearance, 28-64px
gutters. Title 76-136px, line height .96, tracking -.055em, lower left.
Caption row at 43%: prevention, screening, care. Place one contact CTA
under the title and an understated scroll anchor at lower right. No
breadcrumb or extra floating explanatory paragraph.

Keep the particle camera fixed through the hero and department opening,
centred near 76% width / 61% height on desktop. Fade the whole field to
32% intensity as the hero passes, then out as the opening section leaves.
Keep text clearance local to the hero so the editorial copy cannot cut
rectangular gaps into the figure. It assembles once in 1800ms, responds gently
to the pointer and never replaces a visible static bust with an empty
canvas. No-JavaScript and failed-asset cases retain the existing SVG.
Use a smaller, upper-right crop on mobile; protect all real text.

Department: a large 64-100px statement with an indented first line,
then the two complete source paragraphs at 26-38px. Retain open space
between the paragraphs. Place the simple section links at this section's
top, with 44px targets and coral current-section underline.

Prevention: full-width deep-blue panel. Small label and 48-76px heading,
two introductory source paragraphs, then five full-width editorial rows.
Rows have 48-74px titles, accompanying complete source text, a fine white
rule and scroll-linked emphasis. No numbers, noninteractive arrows or
repeated figure. The concluding source paragraphs close the panel with
a large open statement instead of a rounded box.

Team: paper surface, oversized section heading, two portrait profiles
with natural-resolution images (at most 220px display), roles, names and
qualifications. Supporting staff spans the width below. Contact closes
the page with a large question and the standard hospital CTA.

Mobile: 20px gutters, 48-68px hero title, 42-54px section titles, 19-22px
body, single-column objectives and team. No overflow at 360px. Keep
entrances under 1100ms for text, reduced motion static and all information
available without JavaScript. Test client navigation, Back, hash anchors,
English, desktop and mobile. Save and inspect final screenshots.

## Final visual review, 19 November 2026

Inspected the settled hero at 1440 x 1000 and 1112 x 987, and the phone
composition at 390 x 844 and 360 x 800. Inspected the department opening,
prevention introduction/conclusion, objective treatment and both staff
profiles. All original PYE paragraphs, bullets, naval ranks, names,
qualifications, portrait credits and the model licence remain in HTML.
The English switch translates the topic labels, title and section links;
Greek was restored after testing. Section links land below the header.
No horizontal overflow at 360px and no runtime console errors observed.

The screenshot/fix passes addressed the three weakest areas: reduced
overly enlarged staff portraits to their natural-resolution display,
re-cropped the mobile avatar above the title, and replaced per-paragraph
particle masking with one continuous fade to avoid visible horizontal
gaps in the figure. The late desktop and mobile frames were reviewed
again after these adjustments. Reduced-motion behaviour was reviewed
in source; the browser capability does not offer preference emulation.

Scores: first glance 9, signature 9, typography 8, composition 8,
colour/light 8, media integration 8, motion 8, mobile 8, copy 9, polish 8.
Average 8.3; no category below 7. Scoped ESLint and diff whitespace
checks pass. TypeScript reports the existing polymorphic Tag errors in
src/components/ui/glass.tsx:21 and :29; a production build is not claimed.

Final previews in docs/previews/: pye-lugano-desktop.jpg,
pye-lugano-mobile.jpg, pye-lugano-intro.jpg, pye-lugano-prevention.jpg,
pye-lugano-team.jpg and pye-lugano-mobile-content.jpg.
