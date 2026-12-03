# Product Guidelines — Connect Through Blood

## 1. Voice & Editorial Tone
- **Calm, Urgent, and Human:** People visiting for blood requests may be stressed. Copy must be concise, reassuring, and action-first—never bureaucratic or generic.
- **Transparent & Community-First:** Emphasize voluntary, fee-free peer-to-peer connection without sounding overly promotional.
- **Clear Microcopy:** Use direct labels (`Find Compatible Donors`, `Post Urgent Request`, `Verify Eligibility`) and plain language for medical intervals and blood-type compatibility.

## 2. Intentional Multi-Gradient Color Architecture
Rather than mixing all gradients arbitrarily on one screen, each gradient has a dedicated semantic role across the multi-page experience while maintaining WCAG AA contrast for text and controls:
- **Crimson Pulse (`#200122` → `#6f0000`):** Primary hero backdrops, emergency/critical-urgency banners, and high-stakes CTA anchors.
- **Trust Bridge (`#4568dc` → `#b06ab3`):** Donor onboarding, matching cards, and active search/filter panels.
- **Vital Clarity (`#43c6ac` → `#191654`):** Compatibility matrix, medical eligibility guides, and verification badges.
- **Warm Gratitude (`#ffafbd` → `#ffc3a0`):** Donor appreciation, community impact stories, and post-donation recovery tips (paired with dark high-contrast ink text `#1a1025`).
- **Alive Assist (`#3494e6` → `#ec6ead`):** Floating Help Chatbot launcher, interactive highlights, and step-progress indicators.

## 3. Bespoke UI & Anti-Template Craftsmanship
- **Editorial Hierarchy:** Pair an expressive display font with a highly legible geometric/humanist sans-serif body font and tabular numerals (`tabular-nums`) for units, distances, and response times.
- **Purposeful Surfaces:** Use layered glassmorphic or deep-ink cards with subtle hairline borders (`1px solid rgba(255,255,255,0.14)`) and real depth instead of uniform drop-shadow boxes.
- **Asymmetric & Scannable Layouts:** Vary section rhythms across pages (split sticky-scroll columns, editorial timelines, interactive matrices) so every page feels custom-engineered.
- **Zero Placeholder Clutter:** No lorem ipsum, no decorative badge overload, and no redundant hero fluff blocking urgent actions.

## 4. Parallax Animation Standards
- **Layered Depth Across Every Page:** Each page incorporates multi-plane parallax layers (background gradient meshes/svg contours, midground floating blood-cell/geometric motifs, foreground editorial cards) that respond smoothly to scroll position.
- **60fps GPU Performance:** Animate only `transform` and `opacity` using `requestAnimationFrame` / scroll-linked CSS/JS transforms (`will-change: transform` sparingly) to prevent layout thrashing.
- **Accessibility First:** Honor `@media (prefers-reduced-motion: reduce)` by disabling scroll-driven translation while preserving static visual hierarchy and instant transitions.

## 5. Integrated Help Chatbot UX
- **Always Reachable, Never Obstructive:** Persistent floating launcher across all pages with keyboard focus support (`Esc` to close) and mobile-friendly drawer sizing.
- **Context-Aware Guidance:** Pre-populate relevant quick prompts based on the current page (e.g., *"Can O- donate to A+?"* on Compatibility, *"How do I post an urgent request?"* on Home/Request).
- **Safety Boundaries:** Clearly state that the chatbot provides general donor/platform guidance—not clinical diagnosis—and surface emergency contact options for life-threatening situations.

## 6. Trust, Privacy & Zero-Fee Commitment
- Never expose personal phone numbers or exact home addresses publicly without explicit consent or verified match confirmation.
- Reinforce prominently that Connect Through Blood facilitates **100% voluntary, zero-fee** connections and never sells blood.
