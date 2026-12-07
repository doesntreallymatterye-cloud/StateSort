# StateSort Design Guide

StateSort is a small working tool for people organizing a list of businesses. Favor clear labels, easy correction, and readable records over marketing content.

## Typography and color

Use Segoe UI with native system fallbacks. Body text is 16px; desktop table text and labels are at least 14px. Mobile inputs use 16px to remain readable and avoid browser zoom. Use a 38–52px headline, 19–20px panel titles, and 12–13px only for secondary metadata.

Use forest green `#285640` for primary actions and the brand, dark green `#233c32` for text, muted gray-green `#68756d` for supporting text, white panels, and a cool neutral `#f5f7f4` background. Borders use `#e0e7de`; errors use `#a1302c` with a pale red background. Keep the surface flat and the palette restrained.

## Layout and components

The desktop workspace has a wider entry panel and a narrower results panel. Below 960px, stack them. Below 640px, convert each entry into a labeled name field above city/state fields. The results table can scroll horizontally on narrow screens so every value remains available.

Use 6–8px control corners, 11–14px panel corners, 20–26px panel padding, and 22–28px between panels. Primary buttons are filled green; sample loading is a secondary outlined action. Use consistent simple stroke SVG icons and the same three-line brand mark as the favicon. The empty-results illustration explains grouping; do not add unrelated stock photos, badges, testimonials, or decorative sections.

## Interactions and accessibility

Start with 10 blank editable records. Sample loading fills the inputs without submitting. Validate the complete list on submission, focus an error summary on failure, and link every error to its field. Preserve entries when showing errors. Once validation has run, refresh field errors as inputs change.

Show full state names and preserve every submitted business. Hide old results after edits. Announce loading, errors, and grouping through a polite live region. On small screens, scroll to successful results; respect reduced-motion preferences. Keep keyboard focus visible, provide a skip link, and use semantic table headings and state row groups. Render user input as text.
