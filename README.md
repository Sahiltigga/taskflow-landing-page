# FocusFlow

FocusFlow is a productivity landing page and dashboard app that turns scattered tasks into a calm, focused daily workflow. It includes a marketing homepage, sign in / sign up flows, and an interactive task dashboard with a built-in focus timer — all built with plain HTML, CSS, and JavaScript.

## Features

- **Landing page** – animated hero with a live interactive task mockup, focus mode preview, scroll-reveal sections, and a mobile navigation drawer.
- **Authentication flow** – sign in, sign up, and social login (Google/GitHub demo), with form validation, password visibility toggle, and one-click demo credentials.
- **Dashboard** – personalized greeting, task list with add/complete/delete/filter/search, live progress bar and focus ring, and a Pomodoro-style focus timer (25/15/5 minute presets).
- **Light/Dark theme** – persisted theme preference with flash-free loading and synced toggle buttons across pages.
- **Toast notifications** – lightweight in-app notifications for actions like sign in, sign out, and task updates.
- **Responsive design** – verified at ~390px (mobile) and 1440px (desktop) widths.

## Tech Stack

- HTML5, CSS3, vanilla JavaScript (no frameworks)
- Node.js (built-in `http` module) for local static file serving

## Project Structure

```
.
├── index.html          # Landing / marketing page
├── signin.html          # Sign in page
├── signup.html          # Sign up page
├── dashboard.html        # Authenticated user dashboard
├── style.css             # Global/shared styles
├── auth.css               # Sign in / sign up page styles
├── dashboard.css          # Dashboard-specific styles
├── script.js               # Landing page interactions (nav, hero demo, modals)
├── auth.js                  # Authentication & session engine (localStorage-based)
├── dashboard.js               # Dashboard logic (tasks, timer, sidebar)
├── theme.js                    # Light/Dark theme engine
├── server.js                    # Simple static file server
└── Decisions.md                  # Design & implementation notes
```

## Getting Started

### Option 1: Run with the included Node server

```bash
node server.js
```

Then open the app at:

```
https://focusly-product.netlify.app/
```

### Option 2: Open directly in a browser

Since this is a static site, you can also just open `index.html` directly in your browser. (Note: some browsers restrict certain features for files opened via `file://`, so using the server above is recommended.)

## Using the App

1. Visit the homepage and click **Get started** or **Sign in**.
2. Use one of the quick demo accounts on the sign in page, or create your own:
   - `alex@focusflow.io` / `password123`
   - `sarah@focusflow.io` / `password123`
3. You'll be redirected to the dashboard, where you can add, complete, filter, and delete tasks, and start a focus timer session.
4. Toggle light/dark mode from the theme button in the header — your preference is remembered across visits.
5. Sign out from the profile menu to return to a guest view.

## Authentication Notes

This project uses a **demo, client-side authentication system** stored in the browser's `localStorage` — there is no real backend, database, or password hashing. It's designed to demonstrate the full user journey (landing page → sign in → dashboard → task interaction → sign out) rather than to be production-ready. See `Decisions.md` for the reasoning behind this choice and what a production version would add (secure backend auth, hashed passwords, session tokens, and a persistent database).

## License

This project is provided as-is for demonstration purposes.
