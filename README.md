# Duna onboarding dashboard

Interactive, responsive implementation of the supplied dashboard reference. Built with HTML, CSS and JavaScript; no build step or runtime dependencies.

## Run

`npm run dev`, then open http://127.0.0.1:5173.

## Deploy

Run `vercel --prod` in this directory, or import it into Vercel with Framework Preset set to Other and no build command.

## Interactions

- Start date, flow, risk, business type and legal form filters.
- Keyboard accessible weekly chart and explanation tooltips.
- Task age heatmap, application drill-down, searchable application list and reminder preview.
- Outstanding tasks ignore the application start date filter.
- Dialogs support Escape and outside click; layout adapts to mobile.

All data is illustrative and generated locally. Default headline metrics and counts reproduce the supplied reference. Filtered cohort counts are calculated from the sample records; task timing and survey statistics are illustrative aggregates. No external financial institution or messaging service is connected. Reminder previews do not send messages.
