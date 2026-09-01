# Palette's Journal - LucidFinance

## 2026-09-01 - Icon-Only Button Accessibility Pattern
**Learning:** Icon-only action buttons (delete transaction, delete budget, modal close, sidebar toggle) in LucidFinance lacked ARIA labels and title tooltips, making them inaccessible to screen reader users and keyboard users relying on tooltips.
**Action:** Always complement icon-only buttons with explicit `aria-label` attributes and `title` tooltips, while marking decorative inner icons with `aria-hidden="true"`.
