---
name: zoneless-change-detection
description: The app runs zoneless — async updates need signals or cdr.detectChanges() or the view won't repaint
metadata:
  type: project
---

The Angular app is **zoneless**: there is no `zone.js` polyfill in `angular.json` and no zone import in `main.ts` (nor an explicit `provideZonelessChangeDetection()` — it just runs without zone).

**Why:** Because there is no Zone.js, mutating a plain component property inside an RxJS `subscribe` callback does NOT trigger change detection. The data arrives but the view does not repaint until the next user event. This shows up as: tables not refreshing after delete/save, dropdowns staying empty after load, and the classic "I had to click the button several times for it to work" — which is easily mistaken for a *slow backend endpoint* but is purely a frontend repaint issue.

**How to apply:** After any async update, either (a) use signals (`signal()`/`computed()`, read as `foo()` in the template) so the change is tracked automatically, or (b) inject `ChangeDetectorRef` and call `this.cdr.detectChanges()` — the established convention across `productos`, `distribuidores`, `dashboard`, etc. Prefer signals for new/refactored components. The `bodega-form` / `bodega-buscar` / `producto-selector` components use this pattern.
