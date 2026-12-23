# Kaia Community

A standalone community-chat experience for the Si Her DeFi, Grow3dge, and Si Her DAO learning programs. The app uses the same Next.js, React, TypeScript, and Tailwind CSS stack as Si-U and keeps program context explicit so it can later be embedded in the learning apps or Si-U.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the learner dashboard, or [http://localhost:3000/community](http://localhost:3000/community) for the community chat.

## Current scope

- Switch between separate learning-program communities.
- Browse general, announcements, wins, and help channels.
- Post messages, add reactions, and revisit locally saved messages in the same browser.
- View community updates, help tips, and community guidelines.
- Responsive navigation and chat layout for desktop and mobile.
- Learner home dashboard with profile, badge progress, onboarding module, and certificate status.
- Open the Kaia assistant from the launcher, with first-visit, returning-visit, and expanded welcome states.

The assistant panel docks at 400×800 on desktop and fills the viewport at widths up to 520px. Its welcome state is stored in browser local storage. The composer includes attachment and language menus, expanding drafts, reply context, and sending, failure, and rate-limit states.

The frontend calls the separate `backend` app server over SSE. The backend
verifies the app JWT, resolves the member through the Kaia member lookup,
persists messages, enforces 20 messages per 10 minutes, and calls OpenClaw.
The browser does not receive the gateway token. Set
`NEXT_PUBLIC_KAIA_API_URL` to the app server URL.

For local development, set `NEXT_PUBLIC_KAIA_AUTH_TOKEN` to a JWT signed by
the backend's `JWT_SECRET` or `JWT_PUBLIC_KEY`. The JWT must contain a
`memberId`, `sub`, or `id` claim, or an `email` claim, plus the app's
`program`, `programName`, or `programId`. Embedded integrations can pass an
`authToken` prop to `KaiaAssistant` instead.

The UI still accepts `kaia:reply`, `kaia:send-failed`, and
`kaia:rate-limited` events for non-chat integrations. Dispatch
`kaia:registration-confirmed` to unlock the member-chat tab.
