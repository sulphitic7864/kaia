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

The assistant panel docks at 400×800 on desktop and fills the viewport at widths up to 520px. Its welcome state is stored in browser local storage. The composer includes attachment and language menus, expanding drafts, reply context, and sending, failure, and rate-limit states. It is not connected to an assistant backend yet: outgoing prompts remain local. The UI can receive `kaia:reply` events with `{ message: string }`, `kaia:send-failed` events with an optional `{ question: string }`, and `kaia:rate-limited` events with `{ retryAfterSeconds: number }`; dispatch `kaia:registration-confirmed` to unlock the member-chat tab. A shared, multi-user experience requires connecting an authenticated chat API and real-time transport; those service details are not configured in this project.
