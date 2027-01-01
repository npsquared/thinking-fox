# Printables: implementation

**Updated:** 2027-01-01 · [Design](design.md) · [Testing](testing.md)

## Approach
`source/school/printables.js` adds one overlay, `#printout`, to the page. `SHEETS[room]()` returns a
worksheet's HTML with fresh random numbers capped by the child's grade (`topFor`); `certificate(room)`
returns the certificate. Pictures are the game's own canvases (`cubeArt`, `SNACK`, `trophyArt`) turned
into `data:` images, so nothing is fetched. Rods and number lines are plain HTML sized in fractions of
the row (`--n` slots, `--w` rod length), so rod ends line up with ticks at any page width.

## Wiring
- `drawParents` (parents.js) shows `printButtons()`; `parentsAct` sends `data-act="print"` to `openPrint`.
- `openPrint` adds `printing` to `body`; the `@media print` rules hide everything else. Back removes it.
- Print calls `window.print()`; if a browser blocks it, a line asks the parent to open the game in its own tab.
- The file is built after `parents` in `SCHOOL` (build.py) and uses plain listeners, because `tap` is
  defined later in main.js.
