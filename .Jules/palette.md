## 2026-08-31 - Icon-Only Action Accessibility in Dark Tailwind UI
**Learning:** Icon-only control elements (sidebar toggles, modal close buttons, pagination chevrons, and inline table row delete buttons) using Boxicons `<i class="bx ..."></i>` frequently lack accessible names and keyboard focus rings in dark mode Tailwind designs, making them invisible or ambiguous to screen readers and keyboard users.
**Action:** Always pair icon-only controls with `aria-label`, standard `focus-visible:ring-2` focus state classes, and mark decorative icons with `aria-hidden="true"`.
