# Nursing Service: dot-matrix care hero

## Scope

Only /p/organosi/nosileftiki is under review. Wait for the user's approval
before redesigning another organization subpage. Preserve the existing
page content, navigation, standard large CTAs, real director portrait,
sector illustrations and phone links.

The user supplied the complete "Kindred - Dot-Matrix Hands Hero" prompt
and asked for those hands in the hospital colours and blueprint style.
This replaces the earlier procedural hand mesh. Use the supplied photographic
anatomy rather than trying to pose the old mesh again. The reference's brand,
font, copy, nav and rainbow CTA are outside this revision.

## Visual direction and source

Retain hospital Source Sans typography, pale blue #eef4fa background,
blue #044ab3 ink, muted #526b85 and coral #c66453. Arms enter from opposite
viewport edges. A restrained 64px blueprint grid fades out radially behind
the dot-matrix hands. Keep the existing light wash and vertical stage mask.
No extra decorative labels, numbering or arrows.

The local 1600 x 905 hand sheet was supplied by the user:
public/media/nursing/kindred-hands-sheet.webp. Its four crops are
LA [0,.06,.47,.40], RA [.53,.06,.47,.40], LB [0,.55,.47,.40] and
RB [.53,.55,.47,.40]. The source URL and adaptation are recorded in
public/media/nursing/kindred-hands-SOURCE.txt. No third-party license
was supplied or inferred. No external image is fetched at runtime.

## Composition

Preserve the current 1536px maximum wrap, clamp(22px,5vw,80px) gutters
and the two-line, left-aligned title above the hands. The hero minimum
height is clamp(610px,100svh - 215px,850px), or 540px on short desktops.
The full-viewport art stage starts at 29% and takes 52% of the hero height.
The subtitle and existing contact CTA remain below the illustration.

Below 1024px stack the title, a 280-370px full-width art stage, and the
copy/CTA. Below 768px use a 220px stage and stacked copy/CTA. Constrain
the responsive grid to minmax(0,1fr) so the viewport-wide art cannot
expand the content column. Keep title 40-60px on phones.

## Canvas renderer

NursingCareScene is a focused client component using Canvas 2D. It no
longer imports Three.js or the old geometry JSON. Load the local sheet
once and pre-slice the four tiles to 420px wide, preserving their original
aspect ratio. Use two small offscreen canvases, one field pixel per dot.
Draw the pointing pair into field A and the open pair into field B, then
sample their luminance to obtain photographic shading.

DPR is capped at 2. Desktop pitch is max(5px,width/205); phone pitch is
2.6px for readable fingers. Row pitch is 2.05 times horizontal pitch,
retaining the LED scanline character. Seed each dot with
.55*hash(i,j)+.45*hash(j*3.1,7.7). Radius levels are .26,.52,.78,1 with
base radius .46*pitch, and the smallest level uses .38*base radius.
Quantise clamp((1-luminance-.16)/.42,0,1) using threshold level-.13.
All dots use #044ab3. Fade the centre with smoothstep(.025,.075,cx),
where cx is normalised distance from the viewport centre.

Hand width is .53*viewport width on desktop and .66 on phones. Preserve
crop aspect ratio and centre vertically at .52*stage height. Base left
x=-.045*width; right x=width-handWidth+.045*width. Pivot each hand at its
corresponding viewport edge.

## Motion

Use the supplied 20-second counter-phase loop. With a=2*pi*t/20 and
phase 0 for left, pi for right:
- Reach: (.035*sin(a+phase)+.012*sin(2*a+1.3+phase))*width.
- Scale: 1+.07*sin(a+.9+phase).
- Roll: (left?1:-1)*.045*sin(a+2.1+phase).

The right hand dissolves to its open pose at 2.4s and back at 10.4s;
the left at 6.2s and 14.6s. Each transition takes 1.6s. A deterministic
per-dot seed selects the old or new field. The dissolve front thins and
flickers within .12 of the current mix value. Rare rows sample a shift
of up to four columns at seven ticks per second. Shimmer factor is
.86+.14*sin(t*3.2+seed*40).

On initial entry, dots assemble from their corresponding viewport edge
over 1.8 seconds, using individually seeded arrival and scatter. Pointer
translation is limited to +/-5px horizontally and +/-3px vertically,
smoothed with 1-exp(-dt*4.5). Keep title/copy entrances and all existing
section reveals unchanged.

Cap drawing at 30fps on desktop and 24fps on phones. Batch dots into
four paths and reuse the typed seed/level buffers. Pause RAF offscreen
and when the document is hidden. Clean up observers, RAF, listeners and
image handlers on unmount. Reduced motion renders a static pointing pair
without intro, drift, shimmer, pose switching, pointer motion or glitch.

## Fallback

Keep a transparent 1600 x 560 static blue dot-matrix WebP beneath the
canvas until its first successful draw. It also remains available when
JavaScript, the source image or canvas cannot load. Build it with Pillow:

    python scripts/build-nursing-halftone.py

Output: public/media/nursing/kindred-hands-blueprint.webp. Never add a query
string to its Next Image source; localPatterns forbids image queries.

## Validation

Check 1280 x 720, 1267 x 987, 390 x 844 and 360 x 800, including initial
assembly, pointing/open poses, fallback loading, no horizontal overflow,
unchanged text and destinations, and offscreen pause. Review screenshots
at docs/previews/nursing-kindred-desktop.jpg and nursing-kindred-mobile.jpg.

Scoped ESLint and git diff --check must pass. Project TypeScript currently
has unrelated baseline errors in src/components/ui/glass.tsx:21,29 for
its polymorphic Tag. Do not change that component as part of this task.

### Completed review

Reviewed the live canvas at 1280 x 720, 1267 x 987, 390 x 844 and
360 x 800. Confirmed the assembling and completed intro states, both
photographic poses, a loaded fallback and no horizontal overflow. Reduced
the mobile pitch from 3.2px to 2.6px after reviewing finger detail. Confirmed
RAF pauses after following the hero's contact link. The fresh test tab has
no warnings or errors. Reduced-motion behavior was inspected in source;
runtime preference emulation was unavailable.

Scoped lint and diff checks pass. The route returns HTTP 200. TypeScript
reports only the previously documented glass.tsx errors. Final clear open-pose
desktop preview: docs/previews/nursing-kindred-desktop-tall.jpg. The regular
desktop preview also captures the intentional dot dissolve between poses.

The burger's Nursing Service disclosure previously contained only its three
child pages. Added an explicitly named "Nursing Service" entry pointing at
the parent page. Verified it in the live menu and also followed the existing
Nursing Service link from the selected DNY profile on /organization.
