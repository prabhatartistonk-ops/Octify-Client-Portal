# Octify Client Portal (UI)

The Client Portal for Octify, built as UI only. No API is connected yet: every screen uses demo data, and API services are added later.

Stack: React 19, Vite 8, Tailwind CSS 4, React Router 7, Zustand 5, Lucide icons, DM Sans and IBM Plex Mono fonts.

## Run

```bash
npm install
npm run dev           # http://localhost:5173
npm run build         # production build in dist/
npm run lint          # oxlint
npm run format        # prettier --write
npm run check         # lint + format check + build (run before every PR) 
```

 
The session timeout warning runs inside the portal (15 minutes idle, 60 second warning).

No API is connected. `features/auth/data/authMockService.js` returns the same shapes the real service will. In development, each auth screen shows a "Demo mode" box with test values (code `123456`). Limits live in `features/auth/data/authConfig.js`.

Use the user menu (top right) to preview the portal as each role.

 
## Rules

- **UI only for now.** No `fetch`, no axios, no API calls. Put demo data in `features/<module>/data/`.
- **Colours come from tokens.** Taken from the approved light and dark reference screens (brand `#332fff`). Use `text-brand-fg` for brand-coloured text and links (it is lighter in dark mode), `bg-brand` for fills.
- Use Tailwind names such as `bg-surface`, `text-muted`, `border-line`, `bg-brand`, `text-danger`. Never hard-code hex colours in components. Change colours only in `src/styles/tokens.css`.
- **Dark mode** works through the same tokens. Use `dark:` only when a token is not enough.
- **Shared UI first.** Reuse `components/ui/*` before writing a new button, badge, modal or input.
- **Join classes with `cn()`** from `lib/utils.js`.
- **Menu and permissions:** menu items are in `lib/navigation.js` (PRD 61.2 order). Role access in `lib/permissions.js` is a proposal for UI preview only; the server will decide real permissions.
- **Money** is kept in the smallest unit (cents) and shown with `formatMoney()`.
- **Mask sensitive values** (document numbers, phone, email, API key IDs) with `maskValue()`.
- Every list screen needs empty, loading and error states (`StatusViews.jsx`).
- **Async actions** go through `useAsyncAction` (loading, error, no double submit). Forms use `noValidate` and show our own messages.
- **Before a PR:** `npm run check` must pass with no warnings.

## Building a module

Each module page in `features/<module>/pages/` is a placeholder that lists its planned screens. On the day a module is built:

1. Replace the placeholder page with the real screens, following the screen guide section shown on the page.
2. Add demo data in `features/<module>/data/`.
3. Add sub-routes inside the module page (routes already accept `/<module>/*`).
 