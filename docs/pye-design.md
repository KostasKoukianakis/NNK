# PYE: Prevention as a continuous line

## Brief and direction

Redesign the existing periodic health screening page at `/p/pye` for the
Naval Hospital of Crete. Visitors are serving personnel looking for the
department's purpose, the scope of prevention and the people responsible.
The page should feel calm, precise and human. The signature is a clinical
dossier: a large photographic sheet in the introduction, followed by a
circular index that tracks the five existing screening objectives as the
visitor reads. This is an editorial presentation of the service, with no
invented examination results, eligibility rules or booking promises.

Use the existing Next.js App Router, React, CSS Modules, GSAP and Lucide
dependencies. The route remains the existing catch-all route, with a dedicated
view for this one service. Retain the current navigation, footer and shared
button system. Other service pages keep their own presentation. The canonical
Greek service copy remains in `SERVICE_PAGES.pye`; the view receives that
object rather than reproducing its long paragraphs. New interface copy gets
English dictionary entries. No new packages, remote media or fonts.

## Reference interpretation

Study the local MotionSites Prosthetics Hero, Stillmind and Equilibrium
examples for restrained medical imagery, foreground hierarchy and controlled
layering. Adapt their precision and breathing room to the hospital identity.
Use the existing Source Sans 3 and Fragment Mono families, already loaded by
the application. Source Sans 3 supports the Greek text; Fragment Mono is used
only for numbers and short Latin indices. Do not import their logos, content,
video assets, layouts or font stacks. The scroll and text-motion recipes supply
the modest entrance and viewport reveal vocabulary.

## Tokens and typography

The root background is `#eef4fa`, the hospital surface. Use `#044ab3` for
headings, buttons and progress; `#153b63` for reading text; `#526b85` for
secondary labels; and `#c66453` for the single small coral marker. Rules use
blue at 18 percent opacity. A radial glow from `#dceafa` to transparent in the
upper right gives the page atmosphere. An 18px dot grid sits behind the photo,
masked out toward its edges. Keep body text on a solid surface.

The main container is at most 1536px wide, with inline padding
`clamp(22px, 5vw, 80px)`. Headlines use weight 400 and tracking `-.045em`.
The Greek H1 reads "Περιοδικός / Υγειονομικός / Έλεγχος", with an accessible
single heading, line-height 1.02 and size `clamp(48px, 5.6vw, 88px)`. The
second line is a quieter blue. Body paragraphs use `clamp(18px, 1.35vw,
21px)`, line-height 1.65 and a comfortable measure of 62 characters.
Section headings use `clamp(36px, 4vw, 62px)` with line-height 1.08.
Eyebrows are 13px, medium weight and `.08em` tracking; their uppercase
appearance comes from CSS. Visible Greek copy is sentence case in the source.

## Hero composition

Start with a small breadcrumb linking home and organization, followed by
the current page acronym. A two-column grid has tracks `1.12fr 1fr`, a
`clamp(32px, 5vw, 88px)` gap and centered vertical alignment. The left side
contains the department eyebrow, full service title, the short editorial
line "Οργανωμένη πρόληψη. Φροντίδα με επίκεντρο το στέλεχος." and the
shared large blue "Επικοινωνήστε μαζί μας" CTA linking to `/contact`.

The right side is a real photograph of blood sampling from the existing
hospital library: `/media/hospital/laboratory.jpg`. Its blue treatment is
`/media/hospital/editorial/laboratory-blue.webp`. Use the shared
HospitalEditorialImage to retain the site's dither treatment and reveal the
original image on hover. Preserve its existing responsive image loading,
accessible description and static fallback. The image is not a placeholder
or a claim that it depicts the PYE department specifically: caption it as
blood sampling at the hospital's microbiology department.

The photographic sheet has a 5:4 image, a narrow top registration line,
square corners, a background outline sheet offset 16px, and a low-opacity
blue shadow. A large background PYE acronym sits behind the sheet at 13vw,
with an 8 percent blue opacity. A ruled vertical scale on the right and
two small crosshairs frame the image. They are decorative and hidden from
assistive technology. Do not put reading text over the image.

Below the hero, a thin three-column section index links to the department,
prevention and team. Each item contains its two-digit number, label and a
small downward arrow. All links have at least 48px hit areas. On phones,
the links become three separate compact rows so Greek text never squeezes.

## Department and prevention

Section 01 uses a 34/66 editorial split: a small numbered label and headline
on the left, the two complete original lead paragraphs on the right. This
establishes mission and audience before introducing the screening goals.
Separate it from the hero with 100px vertical spacing on desktop and 64px
on mobile. The title reads "Η υγεία σας, σε πλήρη εικόνα.".

Section 02 begins with the canonical "Πρόληψη και έγκαιρη διάγνωση"
heading. Render its first two original paragraphs in a readable two-column
layout, without hiding either behind a disclosure. Then build the signature
objectives passage. On desktop its left track is 36 percent wide and stays
sticky at 132px while the right track shows the five outcomes in a semantic
ordered list. Each row is separated by a rule, with a small number, short
editorial label, complete original bullet and a small arrow-shaped marker.
Rows are 160px or taller, with 32px vertical padding. Active rows receive a
soft blue inset wash and a blue left marker; all copy stays visible.

The circular index is a 320px SVG drawing, not a medical measurement. Draw
two concentric circles, subtle radial ticks, four registration crosses and
a 132px radius progress ring. Center the current two-digit objective number
at 72px, with "/ 05" below. Under it, show the current short label. The
label "Στόχοι του ελέγχου" explains the number. It must never resemble a
live patient monitor or present fabricated health readings.

Select the current row by the one crossing 52 percent of viewport height.
Update via a passive scroll listener with one pending requestAnimationFrame.
Write the progress to a CSS custom property and the active index to data
attributes. Recalculate on viewport resize and observed row-size changes.
Cleanup listeners, observers and scheduled frames on unmount or locale
change. Below 768px the diagram becomes a compact non-sticky horizontal
caption and all outcomes follow in normal document flow.

Place the remaining two original prevention paragraphs after the outcomes
as a quiet conclusion. A vertical coral line, generous inset spacing and a
slightly lighter background distinguish them without adding a floating card.

## Team and contact

Section 03 is a clean staff directory, with the original staffing sentence
and all original roles, names, ranks and qualifications preserved. Use a
two-column grid for responsible and deputy physicians, with an upper rule
and 32px inset spacing. The responsible physician's long qualification is
reading text, not a tiny subtitle. A full-width third row contains the two
organization and programming staff entries. No substitute portraits,
invented biographies or generated doctor images.

Finish with an open contact band: "Θέλετε να μάθετε περισσότερα;", a short
direction to the hospital secretariat and the shared large contact CTA.
Keep the existing contextual footer after the page. All new headings and
links are translated through the application's current locale mechanism.

## Motion, access and responsive acceptance

Hero lines reveal from 28px below with opacity zero over 850ms and easing
`cubic-bezier(.22,1,.36,1)`, with line delays 80/170/260ms. The photo settles
from 1.035 scale over 1100ms. Below-fold text groups reveal once from 24px
below over 700ms at the 90-percent viewport boundary. Use Web Animations
only when observed; static content is visible before JavaScript initializes.
No scroll hijacking, artificial scroll distances or loading prelude.

Under reduced motion, show all content at rest and remove transitions and
autonomous movement. Keep the objective index synchronized without smoothing.
At 1024px reduce gaps and heading size; at 767px stack hero and content,
remove sheet rotation and use a 4:3 image; at 390px use 22px gutters, a
48px Greek title and at least 44px tap targets. English copy can wrap freely
and must not overflow. Focus rings are blue on the light background.

Verify in the actual browser at desktop and 390px. Inspect the first paint,
the settled hero, objectives mid-scroll and team. Check all source text,
anchor targets, contact destination, image loading, console errors, focus
visibility and horizontal overflow. Save before/after screenshots. Use the
available CUA browser for the skill's look-and-fix loop because it is the
supported browser automation surface in this environment.

## Verification

Reviewed the actual page in the in-app browser at 1183 x 987 and 390 x 844,
including Greek and English copy. The section anchors land with 115px
clearance; the desktop objective index sticks at 132px and advances with the
active row. No horizontal overflow or browser console errors were observed.
The complete source introduction, prevention paragraphs, five objectives and
staff information remain present. Refined mobile navigation into full-width
rows, removed duplicated physician names, and localized the split hero title
and new interface copy. The photograph uses the existing editorial dither
component and natural-image hover treatment.

Review scores (out of 10): typography 8, hierarchy 8, media 9, consistency 9,
motion 8, responsive layout 8. Scoped ESLint passes. TypeScript reports only
the existing polymorphic Tag errors in components/ui/glass.tsx (lines 21/29).
Reduced-motion styling and effect guards were inspected in source.
