# PYE refinement

Historical design record. The current layout and final review are in
pye-lugano-design.md, following the later Lugano reference request.

## Design

Keep the large, centred point-cloud bust and its 2200ms intro in the hero.
Remove the hospital eyebrow, upper-right label and lower-left caption.
Use the same #eef4fa surface as the body at the page's top edge. Put the
blue radial light on the hero stage only, with transparent edges, so the
navbar and page meet without a horizontal colour seam.

Replace boxed section tabs with 18px text links in an open, wrapping row.
Use a 2px underline for hover, keyboard focus and the current section,
with no arrows, separators, decorative numbers or full-width border.
On phones, let the links wrap naturally with a 44px minimum target.

Remove all particle anchors except the hero. The department becomes a
two-column editorial heading and prose composition. The prevention
objectives retain their scroll emphasis and gain an abstract circular
progress graphic: 256px viewBox, radius 94, five nodes, blue stroke and
one coral active node. Crossfade the existing objective labels inside
the circle over 350ms; no human silhouette. Keep the index sticky on
desktop and in normal flow on phones.

Set the two original conclusion paragraphs inside a soft blue wash with
36px corners and clamp(28px, 5vw, 72px) padding. Use 19-21px for the first
paragraph and 25-38px for the final statement, maximum 43ch. No isolated
plus or vertical coral rule. Preserve the complete original copy.

Give each doctor an editorial profile with a square 160-200px portrait,
role, name, qualifications and a small source credit. Keep all ranks and
staff names intact. Stack cards on phones; do not upscale image files.

## Verified portrait sources

- Nikolaos Anousakis-Vlachochristou: his named biography on Psycholozin,
  https://www.psycholozin.gr/h-omada-tou-psycholozin/nikos-anousakis.html
  Source image: /images/omada_photos/nikos_anousakis_out.jpg, 284 x 284.
- Efstathios Kostopoulos: his own practice website,
  https://chaniaorthopaedic.com/
  Source image: /wp-content/uploads/2023/11/dr-kostopoulos-linkedin-pic.jpg,
  220 x 220.

Store both as local WebP images at their original resolution. Show the
source links with each portrait. The public sources are modest resolution;
larger official originals can replace them without changing the layout.

## Motion and verification

Keep all real information in semantic HTML. Respect reduced motion for
the hero, reveals, circle progress and active-section styling. Do not add
dependencies. Verify desktop, phone, section navigation, portrait loads,
hero-only canvas rendering and console errors. Run scoped ESLint and
TypeScript; keep unrelated pre-existing errors outside this change.

## Screenshot/fix review

Verified the live page at 1267 x 987, 390 x 844, and 360 x 800, including
Greek and English. Reviewed the assembling and settled hero, the five
scroll-linked objectives, the conclusion and both doctor profiles. Only
one particle anchor remains. Both local portraits load, section links
land below the header, and a single link receives aria-current. No
horizontal overflow or runtime console errors were observed. The only
console warnings were development Fast Refresh reload notices.

The visual passes fixed the abrupt navbar/page background edge, removed
the repeated human graphics, and improved cramped English doctor names
by placing naval ranks below the portrait/name row. Portrait sources now
occupy one line, and roles and names align at the top of each profile.
The full original rank and qualifications remain visible. Temporary
viewport overrides were reset, Greek restored, and the preview left at
the top of the page. Reduced-motion behavior was reviewed in source;
browser emulation was not available in the supplied viewport capability.

Review scores: first glance 8, signature 8, typography 8, composition 8,
colour/light 8, media integration 8, motion 8, mobile 8, copy 9, polish 8.
Average 8.1, no category below 7. Scoped ESLint and git diff --check pass.
TypeScript reports only the existing polymorphic Tag errors at
src/components/ui/glass.tsx:21 and :29.

Screenshots:
- /tmp/nnk-pye-refinement-before.jpg
- /tmp/nnk-pye-refined-intro.jpg
- /tmp/nnk-pye-refined-desktop.jpg
- /tmp/nnk-pye-refined-prevention.jpg
- /tmp/nnk-pye-refined-team.jpg
- /tmp/nnk-pye-refined-mobile.jpg
