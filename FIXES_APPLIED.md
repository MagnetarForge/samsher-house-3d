# Samsher Residence — Fixes Applied

## UI
- Kept the two presentation modes: `Modern 3D` and `3D & 2D View`.
- Removed the old Split / Side-by-Side wording from the user-facing mode selector.

## PNG comparison export
- Comparison capture now composes the live Modern 3D render with the actual Ground Floor A-101 SVG drawing.
- Added a hidden mounted copy of the canonical floor-plan SVG so the comparison export works even when the viewer is currently in Modern 3D mode.
- Kept the project footer and comparison labels in the exported image.
- Delayed object URL cleanup for SVG/CSV downloads and attached PNG download anchors before triggering them.

## Client PDF / print presentation
- PDF export opens its window synchronously from the click handler to avoid popup-blocker failures after asynchronous capture.
- The client report now includes the actual 3D + 2D comparison image.
- The Print / Save as PDF control waits for embedded images to decode before invoking print.

## Validation status
- Source edits are complete.
- A production build could not be run in this environment because `npm ci` did not finish and Vite was unavailable in the partial `node_modules` directory.
- Run `npm ci` followed by `npm run build` in a normal Node environment before deployment, then test PNG/PDF in Chrome and Firefox at desktop and mobile sizes.
