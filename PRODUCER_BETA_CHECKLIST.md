# LyTune Studio X — Producer Beta Checklist

Use this before inviting more producers or asking anyone to upload valuable music.

## Current beta scope
- Producers can create an account and choose a producer role.
- Producer dashboard links to the Studio workspace.
- Studio accepts public preview clips only (maximum 90 seconds and 15 MB), and stores beat metadata in Firestore.
- Explore is wired to subscribe to published beats in Firestore.
- A feedback form now stores signed-in user feedback in Firestore.
- Checkout is not connected to a payment provider. Do not promise completed purchases, payouts, or automatic license delivery.

## Required manual setup in Firebase Console
1. Open the Firebase project `lytune-studio-x`.
2. In Firestore Database → Rules, review and publish the rules in `firestore.rules` from the repository.
3. Confirm Firebase Authentication has Email/Password enabled. If using Google sign-in, enable Google and add the production domain under Authorized domains.
4. Confirm Firebase Storage is active and the bucket matches `firebase-config.js`.
5. Deploy both `firestore.rules` and `storage.rules` using the Firebase CLI (`firebase deploy --only firestore:rules,storage`) or paste and publish the reviewed rules in Firebase Console.
6. When prompted, enable the Firebase Storage rules connection to Cloud Firestore so Storage can verify that the uploader has the `producer` role.
7. Do not assume a GitHub commit publishes Firebase rules. Verify the published rules in the Firebase Console after deployment.

## Smoke test
- [ ] Open the production site in a private/incognito browser window.
- [ ] Create a new test account as a producer.
- [ ] Confirm the account lands on the producer dashboard.
- [ ] Verify the account email before testing any public preview upload.
- [ ] Open Studio and upload a test preview clip that is 90 seconds or shorter, 15 MB or smaller, and safe to share publicly.
- [ ] Confirm the success message appears and the beat is in the producer catalog.
- [ ] Open Explore in another tab and confirm the published beat appears without manually reloading.
- [ ] Open the beat page and test the audio preview.
- [ ] Submit the feedback form and confirm a success message.
- [ ] Sign in as a different account and confirm the feedback record is not readable by that account.
- [ ] Test the same essential steps on a phone-sized screen.
- [ ] Test messaging between two test accounts, including inbox names and message ordering.
- [ ] Confirm public profile documents expose only display name, role and photo URL, never account email.
- [ ] Test checkout and confirm it clearly states that payment is not live and makes no charge.
- [ ] Confirm the legacy `POST /api/beats`, AI Search, stem-separation and Blob upload endpoints remain disabled until protected integrations are ready.

## Release blockers / cautions
- **Audio protection:** the current Studio flow accepts public preview clips only under the separate `previews/` Storage path. Storage rules allow public reads of that preview path and deny all other paths, including older `beats/` uploads. Re-upload any old preview through the new Studio flow after rules are published. Do not upload full masters or confidential audio. Protected master delivery is not implemented.
- **Payments:** checkout is a non-payment placeholder. A secure payment integration, server-side verification, license acceptance, and post-payment delivery are still needed.
- **Rules deployment:** the repository rules need to be published to Firebase. Verify them with two test accounts after publishing.
- **Storage security:** publish `storage.rules`, then test that a producer can upload only to their own folder, files over 15 MB are rejected, non-audio files are rejected, and another account cannot overwrite or delete their previews.
- **Live verification:** code in GitHub does not prove the Vercel deployment is updated or that the deployed site can reach Firebase. Confirm the production URL and browser console during the smoke test.

## Feedback prompts for invited producers
1. Could you create your account without help?
2. Was it obvious where to upload a beat?
3. Did the beat appear in Explore after publishing?
4. Did the preview play correctly on your phone?
5. What was confusing, broken, or missing?
6. What one feature would make you return next week?
