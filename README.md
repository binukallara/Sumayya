# Warmly Invites — Single Wedding Edition

A GitHub-ready digital wedding invitation built with Next.js, Tailwind CSS v4 and Firebase.

## Included

- Two invitation layouts: 3D fold/open card and scrolling invitation
- Responsive design for mobile and desktop
- Countdown timer
- Couple, date, venue and Google Maps details
- RSVP form saved to Firestore
- WhatsApp/native share and print-to-PDF
- Admin login with Google Authentication
- Admin editor for wedding details, cover photo and background music
- Firebase Firestore and Storage rules

## 1. Requirements

- Node.js 20.9 or newer
- A Firebase project
- A Google account to use as the admin
- GitHub repository

## 2. Firebase setup

In Firebase Console:

1. Open your existing Firebase project.
2. Add a **Web App** under Project settings.
3. Copy its web configuration values.
4. Go to Authentication → Sign-in method → enable **Google**.
5. Go to Authentication → Settings → Authorized domains and add your deployed domain.
6. Create a Cloud Firestore database.
7. Enable Firebase Storage.
8. In Firestore and Storage rules, replace `REPLACE_WITH_ADMIN_EMAIL` with the exact admin Google email.
9. Publish the rules.

> Important: Do not leave the placeholder admin email in the rules. If you do, the admin cannot save changes. Do not use open write rules in production.

## 3. Configure environment

Copy `.env.local.example` to `.env.local` and enter your Firebase web app values:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_ADMIN_EMAIL=admin@example.com
```

The Firebase web config is designed to be public. Security is enforced by Firebase Authentication and the Firestore/Storage rules. Never put service-account private keys in this project.

## 4. Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

Admin page: http://localhost:3000/admin

Sign in with the exact Google account configured in `NEXT_PUBLIC_ADMIN_EMAIL`.

## 5. Deploy

### Vercel (simple option)

1. Push this project to GitHub.
2. Import the repository in Vercel.
3. Add all `.env.local` variables in Vercel → Project Settings → Environment Variables.
4. Deploy.
5. Add the deployed domain to Firebase Authentication → Authorized domains.

### Firebase App Hosting

Connect the GitHub repository to Firebase App Hosting and configure the same environment variables in the App Hosting backend environment settings. Deploy the app and add its domain to Firebase Authentication's authorized domains.

## 6. Edit invitation content

Open `/admin`, sign in, edit names/date/time/venue/map/message, upload the cover photo or MP3, then click **Save Invitation**.

The public invitation reads the `weddings/main` Firestore document. If no document exists yet, the sample values in `src/lib/types.ts` are displayed.

## 7. RSVP data

Guest replies are stored in:

`weddings/main/rsvps`

Read access is restricted to the configured admin in Firestore rules. Public guests can submit an RSVP, but cannot read other guests' replies.

## 8. Personalise the sample

The starter content uses the example names and venue shown in the sample wedding card. Change these in `/admin` after Firebase is configured, or edit `defaultWedding` in `src/lib/types.ts`.

## Notes / current scope

- This is a **single wedding** website, not a multi-customer SaaS platform.
- The gallery field is ready in the data model, but the current simple admin screen only includes a cover image and music upload.
- PDF export uses the browser's Print → Save as PDF feature.
- The scrolling view and fold/open view are both included. The fold animation is a CSS 3D effect, not a video.
- The sample Malayalam toggle is a starter UI language switch; customise the translated copy in `src/components/Invitation.tsx` before publishing if you need every section fully translated.
