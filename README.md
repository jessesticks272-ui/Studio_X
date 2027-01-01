# LyTune Studio X

LyTune Studio X is a web platform for independent producers and artists. The public site is deployed through Vercel; Firebase provides authentication, Firestore data, and Storage for public preview clips.

## Main user journeys

- Public discovery: homepage, Explore, Trending, Market, and creator directory.
- Accounts: email/password and Google authentication through Firebase Authentication.
- Producer workspace: creator profile, Studio, beat metadata, and public preview upload.
- Community: creator follows, messages, and feedback. Public directory identity is stored separately from private account records.
- Licensing: public license information and listed prices. Checkout is currently a non-payment placeholder; no purchases, payouts, or automatic license delivery are available.

## Development

The site is a static multi-page web app using HTML, CSS, and browser ES modules. Vercel serves the website and the `api/` serverless functions.

- Open the project through a local static server for development. Firebase modules and browser modules should not be tested using `file://`.
- Install server dependencies with `npm install` before testing Vercel API routes locally.
- Firebase web configuration is in `firebase-config.js`. Firebase web config is public by design; never put service-account credentials, private keys, or provider secrets in browser files.
- `firestore.rules` and `storage.rules` define backend access. `firebase.json` maps these files for Firebase CLI deployment.
- A GitHub commit does not deploy Firebase rules. After reviewing changes, publish them separately with `firebase deploy --only firestore:rules,storage` or through Firebase Console.

## Preview upload safety

Studio accepts preview clips only, with a maximum duration of 90 seconds and a maximum size of 15 MB. Uploaded previews are publicly playable. Producers must upload only audio they own or have permission to share. Do not upload full masters or confidential audio.

Full-track protection, secure payment processing, license acceptance, and post-payment delivery are not implemented. The beat detail page shows listed prices but disables purchases until that workflow is built and tested. AI Search, stem-separation and signed Blob upload endpoints are disabled until they have verified access controls, real catalog integration and usage limits. The legacy `POST /api/beats` writer is also disabled because Studio publishes through Firestore.

## Launch checks

Use [PRODUCER_BETA_CHECKLIST.md](PRODUCER_BETA_CHECKLIST.md) before inviting producers. Test authentication, profile publishing, preview upload/playback, messaging, feedback privacy, and mobile layouts using separate test accounts.

## Remote image delivery and theme support

- All non-logo image references should use HTTPS remote media, not repository image files.
- `cloudinary-media.js` optimizes supported remote images through Cloudinary's image-fetch delivery API and processes images added dynamically by producer cards and profile pages.
- Set `CLOUDINARY_CLOUD_NAME` in the Vercel project environment variables. The new `/api/media-config` endpoint returns only this public cloud name, and `cloudinary-config.js` loads it automatically. Until it is set, the site keeps using its existing HTTPS image URLs so pages do not break.
- Never put a Cloudinary API secret, private key, or upload credential in browser JavaScript. Uploads require a server-side signed flow and server environment variables.
- `theme.js` stores the light/dark preference across pages, applies shared contrast fixes, and provides a theme toggle on pages that do not already have one.
- The LyTune logo is intentionally exempt from image proxying so the brand mark stays unchanged.


## Current media and theme status

The only local image asset retained for the website is the original SVG logo at
`assets/images/logo.svg`. The incorrect duplicate PNG and unused local photos/video
were removed. `theme.js` is loaded across the website to keep light/dark mode
consistent. Cloudinary delivery code and the `/api/media-config` endpoint are ready, but the image proxy cannot activate
until `CLOUDINARY_CLOUD_NAME` is configured in Vercel. The browser never receives the Cloudinary API secret. API secrets must stay
server-side and must never be committed to this repository.
