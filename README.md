# Kaia Community

A standalone community-chat experience for the Si Her DeFi, Grow3dge, and Si Her DAO learning programs. The app uses the same Next.js, React, TypeScript, and Tailwind CSS stack as Si-U and keeps program context explicit so it can later be embedded in the learning apps or Si-U.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Current scope

- Switch between separate learning-program communities.
- Browse general, announcements, wins, and help channels.
- Post messages, add reactions, and revisit locally saved messages in the same browser.
- View community updates, help tips, and community guidelines.
- Responsive navigation and chat layout for desktop and mobile.

The current app is a front-end prototype backed by sample data and browser-local message storage. A shared, multi-user experience requires connecting an authenticated chat API and real-time transport; those service details are not configured in this project.
