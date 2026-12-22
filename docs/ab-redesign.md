# Webino AB cinematic landing — phase 1

A review branch, not a production deployment. The existing bilingual Next.js static export, public routes, project content, SEO and request/contact flows remain in place.

## Design
- `webino. / Hamed AB`: midnight navy, titanium and cyan. Closed glossy dark mask only; no exposed human face.
- Short dismissible boot scene; first visit per tab, omitted for deep links/reduced motion.
- Original lightweight WebP art as an always-available fallback. Desktop loads a Three.js scene with a textured actor, 3D parallax, weighted head/palm surface deformation, ambient particles, eye/palm glows, and pointer/hover/focus responses. The actor is **render-based 2.5D**, not a skeletal, fully rigged 3D character yet. Mobile, limited WebGL, paused or reduced-motion modes remain usable, with motion minimized.
- Service anchors are restored; a featured Zhin Collection project uses the existing desktop/mobile project screenshots and mock device frames. Existing projects and localized service routes remain.
- The hero palm is an actual accessible link to the request section. Language switch, chat, soundtrack and navigation remain; phase 4 fixes the site to one dark palette.

## Verification
`npm ci`, `npm run typecheck`, `npm run build`. Review `/`, `/en/`, mobile layout, intro, desktop WebGL, cursor response, pause, reduced-motion fallback, services, featured project navigation and project request anchor.

## Later refinement
A professionally rigged GLB, based on the approved closed-mask design, can replace the textured actor to enable larger independent head turns, arm movement and cinematic camera moves. Keep the existing fallback and reduced-motion behavior.

## Phase 2 — depth, glass and scroll story
- Oversized masked-AB hero, natural first-visit full-width blinking-eye intro, repeatable decorative palm impact, branching glass cracks and restoration. After natural intro completion, the impact plays once; pointer/keyboard can replay or pause it on the hero. All controls remain accessible; reduced-motion users skip these effects.
- Native scroll chapters (not scroll hijacking) with a pinned masked AB background for every service, then selected work. The chapter focus, stage camera, depth-curved render, eye light and palm respond to pointer and progress. Touch devices use lightweight image parallax.
- The current soundtrack starts after a trusted click/tap or suitable key activation, rather than trying to bypass autoplay restrictions. User pause is remembered; actual Web Audio bass and melody drive the glow and scene colors. Reduced motion keeps the lighting steady.
- This continues to use the original render mapped onto a curved 2.5D surface; a fully rigged animated humanoid model remains a distinct future upgrade.

## Phase 3 — persistent viewport
- A single fixed AB stage is mounted beside the homepage shell and survives every native scroll step, from hero through services, projects, request, process, learning, team, FAQ, contact and footer. Only the foreground content and scroll-driven state change. No second actor/canvas is mounted for service chapters.
- Desktop content stays in an independently scrolling left column; mobile uses a top pinned, lightweight robot background while foreground cards scroll through the lower viewport. Pointer and scroll tracking, progress label, glass replay, soundtrack and pause controls remain available. No scroll locking or forced navigation.

## Phase 4: layout refinement

- One midnight/cyan palette on both locales and every route; old light-mode preferences no longer affect the site or HTML resume. The PDF remains print-friendly.
- Desktop uses an opaque square right-hand navigation rail, with a broader content column, flat sections and a single permanent responsive AB scene. The full hero retains its large actor while subsequent chapters leave room for wide project cards and forms. Mobile keeps the reachable compact bottom dock.
- Project grid is the default; optional 3D carousel remains.

## Phase 5: compact services, contact and request page

- Four service categories in a responsive 2×2 grid; all five original service detail pages remain reachable. No full-height slide per service.
- `/project-request/` and `/en/project-request/` are standalone shareable form routes. The legacy `/project-brief/` URL still works; old home anchors redirect. Form submission remains user-controlled via their chosen messenger.
- Contact has four square actions, a taller map with navigation options, and unified footer. Process cards and code playground adapt to small widths.
- AB uses matching original, closed-fist windup and forward-strike keyframes. Glass cracks appear at the actual strike point across the viewport; it is decorative, reversible, and respects reduced-motion.

## Phase 6: mobile scroll

- Phone widths keep AB in the hero; the robot scrolls away with the first section. A compact, accessible AB avatar appears in the upper corner after leaving the hero, and returns to the top when tapped. The big pinned desktop actor is unchanged. Mobile sections no longer reserve vertical space for a pinned robot.

## Phase 7: mobile dock

- Five equal navigation slots on mobile. Home and services, centered project request, projects and menu; secondary links remain in the hamburger dialog. Desktop navigation is unchanged.
