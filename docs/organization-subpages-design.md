# Organization subpages: one hospital, distinct services

## Scope

The user has approved continuing across the remaining organization subpages.
Preserve the completed organization explorer, clinical directory, PYE page,
nursing landing page and hyperbaric page. Replace old glass-panel layouts on
all remaining service, nursing detail, sector and clinic routes. Preserve all
source paragraphs, lists, contact details, published doctor data and actual
booking rules. Never invent staff photographs or statistics.

## Visual system

Use existing Source Sans, #eef4fa hospital paper, #044ab3 blue, #153b63 body,
#526b85 muted text and #c66453 coral accents. Maximum wrap 1480px, inline
padding clamp(22px,5vw,80px). Breadcrumbs 14px with 44px link targets. H1
clamp(44px,6vw,88px), weight400, line-height1.02, tracking-.045em, balanced
lines. Body20px/1.65, main introductory paragraph24px/1.5. Section heading
clamp(30px,3.3vw,46px), weight400, tracking-.025em. No decorative indices.
Reuse CtaLink default size lg with wrapping labels and blue focus outlines.

Service hero: .95fr/1.05fr, min-height540px, gap32px. Text has a short service
label, title and a concise descriptive line, followed by the primary CTA.
The art occupies a 560 x 460 coordinate space with perspective represented
by actual SVG faces, blue translucent fills, fine contours and halftone dots.
The blueprint grid is 48px and radially faded. Each subject must relate to
the service: pharmacy blister/bottle, administrative folder and records,
finance ledger, nursing safety shield/checklist, nursing coordination chart.
These are illustrations, not clinical instructions or hospital data.

Use a 1.15s assembly of separate object layers, followed by a slow12s tracing
signal along the illustrated process. No unrelated perpetual floating shapes.
Pointer motion is limited to +/-8px and +/-2deg on the illustration; reset on
leave. Draw contour lines over1.4s and stagger layer entry by90ms. Pause all
looping SVG/CSS animation when its hero is offscreen. Reduced motion shows
the complete illustration and disables all motion and pointer response.

The director's biography uses the real 4:5 portrait in a separate editorial
hero, not the hand illustration. Show the full biography, with the existing
service dates and courses. A continuous reading rail and generous chapter
spacing organise long text. Short heading paragraphs become subheadings;
all original words remain available. Existing decorative list prefixes may
be removed from displayed lists without changing substantive copy.

## Reading and service navigation

Below the hero, place the original introduction in an open two-column area:
small contextual heading at left, all paragraphs at right. Long pages then
use a sticky24% section rail and76% reading column, gap64px. Rail links are
18px/1.4, minimum44px, active underline coral. Sections are separated by
80px of whitespace and a fine blue rule; every third chapter receives a
soft radial blue wash. Body text remains limited to70ch. Lists are open
rows, each with a small coral mark rather than an arrow or number. Paragraphs remain whole so their existing English translations are retained.

Contact sections use larger28-36px phone links, real tel/mailto hrefs and
wrap long email addresses. Related destinations become full-width editorial
rows with an actual CtaLink, not an arrow added to plain information. For
short service hubs, give direct access to their child departments. No empty
staff/photo placeholders. Main-page access must remain available inside
burger disclosures using explicitly named overview links.

## Clinic pages

Retain the already designed hyperbaric page. Other clinics use the same
palette with photo-led heroes. The photograph fills the viewport-wide hero
from the top of the page, behind the fixed transparent navbar and breadcrumb.
Desktop height is clamp(680px, 100svh, 1000px). An #eef4fa gradient runs from opaque at the left to
transparent at the right, with a lower fade into the next section. Copy
uses54% of the content width above the image. Use the user's existing local
room photographs. Keep the original colour photo available on hover through
the existing editorial dither image component. The user requested removing
visible hero captions. Retain accurate generated-image descriptions in alt
text and the existing source registry.

The service description appears below the short hero title, without trimming
or dropping paragraphs. The quick-information band uses three open columns:
actual floor, actual phone, and actual booking status. Do not infer that an
informational clinic has online booking. If online booking is unavailable,
use telephone/contact guidance. Only display the original registry message
when no published doctor is available. Use real staff images only where an
existing source provides them. Original rich service sections retain their
full content and destination links.

Clinic-sector pages use the live department list filtered by the relevant
sector and the same photographic editorial rows. Each row identifies the
clinic and leads to its actual route. No repeated anatomical human figure.

## Motion implementation

Keep static content server-rendered. A single small client motion boundary
owns observers and pointer listeners. Reveal visible chapters via WAAPI:
opacity0/translateY24px to opacity1/translateY0,700ms,
cubic-bezier(.22,1,.36,1). Portrait/photo entrance uses clip-path and
scale1.035 to1 over1000ms. Never hide HTML with CSS while waiting for JS.
Use one scheduled scroll read to update the active section link. Disconnect
observers, remove listeners and cancel owned animations on unmount or route
change. React key the motion boundary by route to refresh observers correctly.

## Responsive and verification

Below1024px use a smaller48-68px title and440px minimum hero. Below768px
stack hero copy and art, use art270-330px high and title40-56px. Clinic photographs remain full-hero backgrounds, with a top-to-bottom
legibility gradient and 220px of space after the copy to expose the room.
The mobile breadcrumb starts below the navbar at 96px, and copy at 195px.
Section navigation becomes a
wrapping row; no sticky horizontal scroller. Reading is one column with
24px gaps, sections60px apart. Information rows stack on narrow phones.
All link targets remain44px or larger. Respect safe viewport width and
reduced motion; no horizontal overflow at360px.

References studied: the precision and restrained layer entrances of the
Network Hero and USD Halo examples, and the image discovery treatment of
Interactive Discovery. Adapt techniques to hospital content and existing
local assets; import none of their brand copy, typefaces or decorative UI.

Verify every remaining route returns200, including aliases and sector pages.
Review desktop and phone screenshots for pharmacy, administration, finance,
nursing principles, director biography and several clinic types. Inspect
actual phone/booking destinations, long content, navigation and browser
console. Run scoped ESLint, TypeScript and git diff --check. Existing unrelated
TypeScript errors in src/components/ui/glass.tsx are the known baseline.

## Completed verification, 2026-11-19

- Redesigned9 service pages,3 sector indexes and17 clinic pages. The existing
  hyperbaric design is retained. All30 checked routes return200 and include an
  h1. The3 explicit service-overview aliases redirect to their intended pages.
- Compared the rendered text against every original paragraph, list item,
  information row and destination label on16 rich source pages: no missing text.
  Department descriptions and visiting notes also remain in the clinic intro.
- Verified34 original/blue department image files exist. Reviewed service art,
  portrait, reading index, pharmacy hours and phone, sector rows and full-image
  clinic heroes in the browser. Fixed the initial light-navbar contrast, SVG
  transform conflicts and photo integration during the screenshot review.
- Reviewed desktop at1280 and1440px, and phone at360 and390px. Additional DOM
  checks across11 representative phone routes found no horizontal overflow or
  broken loaded images. Full-hero clinic photos use a vertical mobile gradient.
- Checked English clinic/service copy and returned the preview to Greek.
  Added English translations for new copy, cleaned list text and image alt text.
- Confirmed service overview links inside the burger and navigated to the
  hospital pharmacy through it. Confirmed artwork animation pauses offscreen.
  Reduced-motion rules disable CSS motion and the client observer animations.
- Scoped ESLint and git diff --check pass. TypeScript reports only the existing
  polymorphic Tag errors at src/components/ui/glass.tsx:21 and:29. Browser logs
  contain development refresh/LCP notices, with no observed runtime errors.

Final visual review: first glance8, signature8, typography8, composition8,
colour9, media integration9, motion8, mobile8, copy8, polish8. Service diagrams
and clinic photography share the hospital palette while using different media.
No new external image source or invented staff portrait is required.

Final clinic refinement: moved the photo to page coordinate y=0 behind the navbar and breadcrumb, and removed visible hero captions at the user's request. Checked four clinic routes at 360px: hero top=0, breadcrumb top=96px, navbar bottom=86px, no captions and no horizontal overflow.
