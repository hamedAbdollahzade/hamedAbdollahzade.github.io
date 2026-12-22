# Webino AB cinematic landing — phase 1

A review branch, not a production deployment. The existing bilingual Next.js static export, public routes, project content, SEO and request/contact flows remain in place.

## Design
- `webino. / Hamed AB`: midnight navy, titanium and cyan. Closed glossy dark mask only; no exposed human face.
- Short dismissible boot scene; first visit per tab, omitted for deep links/reduced motion.
- Original lightweight WebP art as an always-available fallback. Desktop loads a Three.js scene with a textured actor, 3D parallax, weighted head/palm surface deformation, ambient particles, eye/palm glows, and pointer/hover/focus responses. The actor is **render-based 2.5D**, not a skeletal, fully rigged 3D character yet. Mobile, limited WebGL, paused or reduced-motion modes remain usable, with motion minimized.
- Service anchors are restored; a featured Zhin Collection project uses the existing desktop/mobile project screenshots and mock device frames. Existing projects and localized service routes remain.
- The hero palm is an actual accessible link to the request section. Existing theme toggle, language switch, chat, soundtrack and navigation remain.

## Verification
`npm ci`, `npm run typecheck`, `npm run build`. Review `/`, `/en/`, mobile layout, intro, desktop WebGL, cursor response, pause, reduced-motion fallback, services, featured project navigation and project request anchor.

## Later refinement
A professionally rigged GLB, based on the approved closed-mask design, can replace the textured actor to enable larger independent head turns, arm movement and cinematic camera moves. Keep the existing fallback and reduced-motion behavior.
