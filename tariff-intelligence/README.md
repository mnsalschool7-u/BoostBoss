# Pequod tariff intelligence

Run `npm start` from the repository root, then open `/tariff-intelligence/`.
The existing Express static middleware serves this route; `npm run build`
also includes it in the static deployment output. No additional dependencies
or credentials are required.

The page reuses Pequod's shared font, logo, and CSS primitives. Native ES modules,
CSS transitions, and requestAnimationFrame keep it compatible with the current
HTML/Express site without a second framework build.

## Model

Original duties = shipment value × original rate / 100.
Corrected duties = shipment value × corrected rate / 100.
Potential savings = original duties − corrected duties.
Annual savings = potential savings × monthly shipments × 12.
Reduction = savings / original duties × 100; unavailable for a zero baseline.

All inputs are illustrative assumptions, processed only in the browser. No
classification inference or live tariff lookup occurs. Actual duties may include
origin-specific measures, fees, taxes, specific duties, and other adjustments.
Higher corrected rates show negative savings. Invalid fields retain the last
valid comparison and display a validation message. Currency is displayed rounded
to whole dollars while calculations retain precision.

## Presentation and testing

Click Present to hide controls and show a 16:9 canvas. Escape or Exit presentation
restores the inputs. Desktop is recommended for slide screenshots; on narrow
phones the presentation canvas retains its landscape width and can be scrolled.
Normal mode stacks the panels on mobile. Reduced-motion preferences are respected.

Run `npm test` for default, negative, zero, invalid, and volume-scaling cases.
Run `npm run build` to package the page. Existing classification and ShipSmart
workflows are not modified.
