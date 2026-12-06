# Accomplishments

Your accomplishments on a timeline, each with its video. The selected one plays on a big screen at the top, and the timeline underneath is a film strip of thumbnails you can scroll through. Click any thumbnail to play it. Titles and dates are editable right on the timeline (or on the big title), and every new accomplishment is dated the day you add it until you change it. Each one can also have an audience size (a dropdown: < 5, > 5, > 10, > 20, > 50, > 100, > 200, > 500) and a description, shown together beside the video on wider screens and under the title on phones; click either to change it.

It uses the same Firebase project and sign-in as justTrain, so the same account works for both. Titles, dates, descriptions, thumbnails and pictures sync to all your devices. Video files stay on each device you add them to, so they never leave your devices. Nothing costs money.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app: layout, styles and code |
| `config.js` | Firebase project settings, copied from justTrain (public identifiers, not secrets), and the `CLOUD_VIDEOS` switch (off) |
| `fb.js` | Firebase JS SDK bundle (app, auth, firestore), copied from justTrain, exposed as `window.FB` (Apache-2.0) |
| `manifest.webmanifest`, `icons/` | Lets you add the app to a phone's home screen, where it opens as its own app |
| `fonts/` | Schibsted Grotesk and Martian Mono, stored with the app (SIL Open Font License) |
| `access.js` | The approval check, shared with justTrain: new accounts wait for the owner's approval, and the owner approves them from **Manage access** |
| `firestore.rules` | The Firestore security rules for both apps (paste them in the Firebase console) |
| `icon.svg` | Browser tab icon |
| `sw.js`, `cors.json` | Only used if you turn on video syncing (see the end of this file) |
| `.nojekyll` | Tells GitHub Pages to serve files as they are |

## Put it online with GitHub Pages

1. On GitHub, create a new public repository under JustJannick called `accomplishments`.
2. Upload every file in this folder (drag the folder's contents onto the repository page), and commit to `main`.
3. In the repository, go to **Settings → Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
4. After a minute or two it's live at `https://justjannick.github.io/accomplishments/`.

Sign-in works there straight away: it's the same web address (justjannick.github.io) that justTrain already signs in from. If sign-in ever says the address isn't allowed, add it in the Firebase console under **Authentication → Settings → Authorized domains**.

Keep it in its own repository rather than a folder inside `trainingplanner`: justTrain's service worker answers every page load under `/trainingplanner/` with justTrain itself.

## Install it on your phone

Add the app to your home screen. It then opens full screen like an app, and its saved videos are protected from Safari's storage clean-up (see below).

- **iPhone:** open the site in Safari, tap the Share button, then **Add to Home Screen**. Open the app from the new icon and sign in there: a home-screen app keeps its own storage, separate from Safari.
- **Android:** open the site in Chrome, tap the three-dot menu, then **Add to Home screen** (or **Install app**).

## Where things are saved

**Signed in:** each accomplishment (title, date, description, thumbnail, and which video or pictures it has) is a document in Cloud Firestore at `users/{uid}/milestones/{id}`. Each of its pictures is a separate document under it, at `users/{uid}/milestones/{id}/pictures/{pictureId}`. justTrain's existing security rules already cover it (a signed-in user can only read and write their own `users/{uid}/` folder), so nothing needs changing there. This stays within Firebase's free Spark plan.

**Video files:** stored in the browser on each device you add them to (IndexedDB), never uploaded anywhere.

**Pictures:** resized to a JPEG of at most about 650 KB (1600 pixels on the long side) and saved with your account, so they show on every device. Firestore's free plan includes 1 GiB of stored data, which holds well over a thousand pictures. Without an account, they're kept in the browser.

Using the app always needs a signed-in, approved account (see "Who can use it"). Opening `index.html` straight from your computer's disk is the one exception, for testing: then everything stays in that browser.

Each document looks like this:

```
title      "Finished the Chicago Marathon"
audience   "gt500"                 optional: lt5, gt5, gt10, gt20, gt50, gt100, gt200 or gt500 (shown as < 5 ... > 500)
description "Crossed the finish line on Columbus Drive..."   optional, can be several lines
date       "2025-10-12"            the date shown on the timeline (defaults to the day it was added)
addedAt    1764374400000           when it was added (shown as "Added ..." if the date was changed)
thumb      data:image/jpeg... or an image URL
video      { type: "device", name, size }       a video file kept on each device it's attached on
           { type: "pictures", pics: [ids] }    up to 12 pictures, shown as a slideshow; the first is the thumbnail
           { type: "youtube", id }              YouTube
           { type: "vimeo", id, hash? }         Vimeo
           { type: "drive", id }                Google Drive
           { type: "link", url }                any direct video link
```

## Videos and pictures

- **Upload a file** (for videos only you should see). The file is saved in the browser on that device and plays there. Other devices show the card with its title, date and thumbnail, marked **Not on this device**. To watch it on another device too, tap the card there and choose **Attach video file** (also in the **...** menu), then pick the same video. Each device keeps its own copy.
- **Add pictures** when there's no video: up to 12 per accomplishment. They show as a slideshow in the big player (arrows, or swipe on a phone), and the first one is the thumbnail on the timeline. Pictures sync to all your devices on their own.
- **Paste a link** (YouTube, Vimeo, Google Drive, or a direct .mp4 link). Links play on every device, but a linked video is only as private as its settings on that site: anyone who has an unlisted YouTube link can watch it.

Browser storage isn't a backup. Clearing browsing data or removing the browser deletes the videos stored on that device, so keep your originals (Photos, Files, or a computer). Safari also deletes a site's stored data after seven days of Safari use without opening the site; apps added to the home screen are exempt, which is why installing it on your iPhone matters.

## Who can use it

Only you, and people you approve. Anyone can open the web address, but the app shows nothing until they sign in, and a new account sees "Waiting for approval" until you approve it. You do that from the person menu, **Manage access** (justTrain has the same button on its Setup page). One approval covers both apps, and you can remove someone's access at any time.

The lock itself is in the Firestore security rules (`firestore.rules`), so it holds even for someone who changes the page's code: an account that isn't approved can't read or write anything. Approval requests are stored in `appAccess/{uid}`. Paste your own User UID (Firebase console, Authentication, Users) into the rules where it says `PASTE_YOUR_USER_ID`.

GitHub Pages can't put a login in front of the page itself on a free account, so the page's code stays public. It contains no data.

## Privacy

- Video files never leave your devices.
- Titles, dates, descriptions, thumbnails and pictures are in Firestore under your user, which only your account can read.
- The web page itself is public, but without signing in it shows nothing of yours.

## Backups

The account menu has **Download backup** and **Restore from backup** (a .json file with titles, dates, descriptions, thumbnails, pictures and video links). Video files aren't inside the backup; keep the originals.

## Try it on your computer

Run `python3 -m http.server 8000` in this folder and open http://localhost:8000 (sign-in works there, because Firebase allows localhost). Opening `index.html` directly from disk runs it without an account, for testing only; YouTube videos won't play from a file on disk.

## Sync video files (optional, not set up)

If you later want uploaded videos to play on every device without attaching them on each one, the app can store them privately in Firebase Storage, readable only with your sign-in. That needs Firebase's pay-as-you-go Blaze plan (it includes a free allowance).

1. Upgrade the Firebase project to Blaze and set a budget alert.
2. In **Build → Storage**, click **Get started**, choose `us-central1`, and start in production mode.
3. On the Storage **Rules** tab, publish:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /users/{uid}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

4. In Google Cloud Shell (console.cloud.google.com, project trainingplanner-d1be0), apply the CORS setting from `cors.json`:

```
gcloud storage buckets update gs://trainingplanner-d1be0.firebasestorage.app --cors-file=cors.json
```

5. In `config.js`, change `window.CLOUD_VIDEOS = false;` to `true`, and upload it to GitHub.
6. For each existing video, open it on a device that has it and choose **...**, **Upload video to your account**.
