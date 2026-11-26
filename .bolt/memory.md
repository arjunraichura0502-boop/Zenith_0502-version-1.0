# Project memory

## Product intent & audience

- ZENITH: monochrome editorial website/product (homepage-focused).
- Approved visual direction: Orvante-inspired monochrome design.
- Contains marketing/landing elements: hero headline, CTAs, statistics panel, discipline index, companion guide widget.

## Brand personality & voice

- Editorial, premium, spacious, restrained.
- Monochrome aesthetic — no decorative color introduced.

## Visual design & UX direction

- **Typography:** Archivo for headings; Inter Tight for body text (preferred CSS font names with local fallbacks; remote Google font loader removed due to build failures).
- **Hero layout:** single vertical Flexbox/Grid flow — eyebrow → headline → description → CTA group → statistics panel → discipline index. No absolute positioning for essential text. Reserve headline space for longest typewriter text to prevent layout shift.
- **Responsive headline sizing:** mobile `clamp(2.4rem, 8vw, 3.4rem)`; tablet `clamp(3rem, 6vw, 4.5rem)`; desktop `clamp(4rem, 5.5vw, 5.5rem)`.
- **Header:** logo image + ZENITH wordmark as `flex` group with `align-items:center`, intentional gap, no shrink/wrap. Logo left, nav center, profile right. Compact nav triggers below wide-desktop to avoid collisions at intermediate widths.
- **Background layering:** Layer 1 base color → Layer 2 subtle gradients/texture (`pointer-events:none`, low opacity) → Layer 3 hero content → Layer 4 nav/controls. Texture must be nearly imperceptible.
- **Statistics panel:** 4 even columns desktop; 2-col or 1-col on mobile. Subtle borders, no text wrapping/overflow.
- **Responsive test points:** 320, 375, 430, 768, 1024, 1440, 1920px.

## Decisions, constraints & rationale

- No redesign; only repair layout/layering/alignment within existing Next.js project.
- Removed remote Google font loading from `layout.tsx` because it caused production build failure in this environment; kept font names as preferred CSS with local fallbacks.
- ESLint not configured — `next lint` opens interactive setup prompt and blocks automation. Lint reported BLOCKED.
- TypeScript: PASS. Production build: PASS after font fix.
- Browser screenshot verification NOT TESTED (preview tooling unavailable).
- Preserve existing functionality: Discover/Academy/Ecosystem nav, Feedback, Contact, Profile/auth, Explore ZENITH CTA, Release Updates CTA, companion guide widget, animations, backend/database.

## Open questions & assumptions

- ESLint configuration still needs to be set up non-interactively to unblock lint automation.
- Visual correctness across all 7 breakpoints is assumed from source structure but not screenshot-verified.
- Whether local font fallbacks are visually acceptable vs. restoring remote font loading in a network-enabled environment remains open.