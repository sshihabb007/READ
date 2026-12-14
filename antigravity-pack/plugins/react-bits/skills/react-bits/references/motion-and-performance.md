# React Bits — Motion Discipline, Categories & Performance Guide

## 1. The 5 Component Categories + Sound Lab (223 Components + 201 Sounds)

| Category | Count | Best Used For | Typical Dependencies |
| :--- | :---: | :--- | :--- |
| **`TextAnimations`** | 33 | Hero headlines, editorial reveals, counters, kinetic badges (`SplitText`, `BlurText`, `DecryptedText`, `ShinyText`, `CountUp`, `RotatingText`) | Zero-dep CSS, `motion`, or `gsap` |
| **`Animations`** | 39 | Scroll entrances, pointer/cursor effects, hover reveals, borders & image fx (`AnimatedContent`, `FadeContent`, `GlareHover`, `Magnet`, `ElectricBorder`) | Zero-dep CSS, `motion`, `gsap`, or `three`/`ogl` |
| **`Components`** | 48 | Interactive cards, docks, galleries, carousels, nav menus, steppers (`GlassSurface`, `Dock`, `SpotlightCard`, `Masonry`, `FlowingMenu`, `ChromaGrid`) | Zero-dep CSS, `motion`, `gsap`, or `three`/`ogl` |
| **`Micro`** | 35 | Tactile buttons, toggles, sliders, loaders, toasts, ratings (`SquishSwitch`, `HoldButton`, `SwipeToast`, `SpringCheck`, `LatticeLoader`, `PromptBar`) | Zero-dep CSS or `motion` |
| **`Backgrounds`** | 68 | Full-bleed hero/section shaders, grids, particles, aurora, dither (`Aurora`, `Dither`, `Silk`, `LiquidChrome`, `DotGrid`, `Particles`, `Beams`, `Antigravity`) | `ogl`, `three`, `canvas`, or CSS |
| **`Sounds`** | 201 | `SoundEngine` + 200 Web Audio UI taps, switches, chimes, impacts, risers | Zero external deps (Web Audio API) |

## 2. Dependency & Bundle-Weight Tiers
Choose the lightest tier that achieves the design intent:

1. **Tier 0 — Zero extra runtime dependencies (CSS / Canvas / Web Audio):** Fast startup, tiny JS bundle, easiest mobile performance. Check `dependencies: []` via `react_bits.mjs info <Name>`.
2. **Tier 1 — Lightweight animation runtime (`motion` or `gsap` + `@gsap/react`):** Ideal for kinetic typography, scroll Choreography, layout transitions, and spring micro-interactions.
3. **Tier 2 — Lightweight WebGL (`ogl`):** Smooth full-bleed fragment shaders with a much smaller footprint than Three.js.
4. **Tier 3 — Full 3D / Physics (`three`, `@react-three/fiber`, `@react-three/drei`, `matter-js`):** Reserve for a single signature hero or interactive showcase; always lazy-load (`React.lazy` / `next/dynamic({ ssr: false })`) and pause off-screen.

## 3. Production Hardening Checklist
- **Cap simultaneous effects at 2–3 per page:** Pair at most **one** ambient background with **one** headline reveal and lightweight micro-interactions.
- **Pause off-screen canvases/shaders:** Wrap heavy `Backgrounds` in an `IntersectionObserver` (or unmount when scrolled far out of view) so background tabs and scrolled-past heroes stop burning GPU cycles.
- **Respect `prefers-reduced-motion: reduce`:** Render a crisp static fallback (final text state or static CSS gradient) whenever reduced motion is requested.
- **Mobile fallback:** On coarse pointers / small screens (`max-width: 768px`), reduce DPR (`Math.min(window.devicePixelRatio, 1.5)`), lower particle counts, or substitute a lightweight CSS gradient/poster image.
- **Foreground contrast:** Animated gradients and particle backgrounds can reduce legibility; apply a subtle radial or linear scrim behind body copy and CTA buttons so WCAG AA (4.5:1 normal text, 3:1 large text) always holds.
