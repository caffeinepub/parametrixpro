# Specification

## Summary
**Goal:** Make transitions between the three final-stage tabs and generated drawing views feel smooth, consistent, and professional without changing the existing workflow.

**Planned changes:**
- Add smooth, subtle animated transitions for switching between the three main tabs (Dimension Mode, Final 3D Model Mode, Final CAD Chassis Mode) that avoid layout jumps/overlap and remain responsive.
- Respect reduced-motion preferences by disabling or minimizing tab and drawing animations while keeping all content fully visible.
- Improve CAD drawing regeneration/appearance transitions for the four views (Top/Front/Side/Isometric), including when toggling “Show Dimensions,” using presentation-only animation that does not alter SVG geometry.
- Ensure “Copy Drawing” copies a complete, fully visible SVG regardless of animation state.
- Align the Drawing Preview transition in Final 3D Model Mode with the CAD drawing transition style, and prevent flicker/re-animation on unrelated re-renders unless the underlying generated output changes.

**User-visible outcome:** Switching between the three tabs and viewing/regenerating drawings feels continuous and polished, with consistent animations (or no-op under reduced motion), no flicker, and reliable full-content copying for drawings.
