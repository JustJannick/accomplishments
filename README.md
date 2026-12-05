# Accomplishments

Your accomplishments on a timeline, each with its video. The selected one plays on a big screen at the top, and the timeline underneath is a film strip of thumbnails you can scroll through. Click any thumbnail to play it. Titles and dates are editable right on the timeline (or on the big title), and every new accomplishment is dated the day you add it until you change it.

It uses the same Firebase project and sign-in as justTrain, so the same account works for both.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app: layout, styles and code |
| `config.js` | Firebase project settings, copied from justTrain (public identifiers, not secrets) |
| `fb.js` | Firebase JS SDK bundle (app, auth, firestore), copied from justTrain, exposed as `window.FB` (Apache-2.0) |
| `fonts/` | Schibsted Grotesk and Martian Mono, stored with the app (SIL Open Font License) |
| `sw.js` | Plays your uploaded videos from Firebase Storage using your sign-in, so they never need a public link |
| `cors.json` | One-time setting for the storage bucket (see "Keep videos private") |
| `icon.svg` | Browser tab icon |
| `.nojekyll` | Tells GitHub Pages to serve files as they are |

## Put it online with GitHub Pages

1. On GitHub, create a new repository under JustJannick called `accomplishments`.
2. Upload every file in this folder (drag the folder contents onto the repository page), and commit to `main`.
3. In the repository, go to **Settings → Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
4. After a minute or two it's live at `https://justjannick.github.io/accomplishments/`.

Sign-in works there straight away: it's the same web address (justjannick.github.io) that justTrain already signs in from. If sign-in ever says the address isn't allowed, add it in the Firebase console under **Authentication → Settings → Authorized domains**.

Keep it in its own repository rather than a folder inside `trainingplanner`: justTrain's service worker answers every page load under `/trainingplanner/` with justTrain itself.

## Where things are saved

**Signed in:** each accomplishment is a document in Cloud Firestore at `users/{uid}/milestones/{id}`. justTrain's existing security rules already cover it (a signed-in user can only read and write their own `users/{uid}/` folder), so nothing needs changing there.

**Without an account:** everything stays in this browser (IndexedDB). After signing in later, the app offers to move those entries into the account.

Each document looks like this:

```
title      "Finished the Chicago Marathon"
date       "2025-10-12"            the date shown on the timeline (defaults to the day it was added)
addedAt    1764374400000           when it was added (shown as "Added ..." if the date was changed)
thumb      data:image/jpeg... or an image URL
video      { type: "youtube", id }              YouTube
           { type: "vimeo", id, hash? }         Vimeo
           { type: "drive", id }                Google Drive
           { type: "link", url }                any direct video link
           { type: "cloud", path, name }        uploaded to Firebase Storage (private, no public link)
           { type: "device", name, size }       uploaded, kept in the browser it was added from
```

## Videos

There are two ways to attach a video:

- **Upload a file** (use this for videos only you should see). The file is saved in the browser right away, so it plays immediately. When signed in, the app also uploads it to Firebase Storage so it plays on your other devices, and only your account can play it. Until Storage is turned on, uploads stay on the device you added them from, and the timeline marks them "On one device".
- **Paste a link** (YouTube, Vimeo, Google Drive, or a direct .mp4 link). A linked video is only as private as its settings on that site: anyone who has an unlisted YouTube link can watch it, and private YouTube videos usually won't play inside other sites.

## Keep videos private

Uploaded videos are private to your account:

- The app never saves or shows a shareable link. Firebase creates a download link for every uploaded file, and anyone who has that link can watch the file, so the app throws it away and saves only the file's location.
- To play a video, the app fetches it with your sign-in. The Storage rules below only let your own account read files in your folder. Signed out, or signed in as anyone else, the request is refused.
- Titles, dates and thumbnails are in Firestore under your user, which only your account can read.
- The web page itself is public, but without signing in it shows nothing of yours.

For extra peace of mind, you can revoke a file's download link in the Firebase console: open **Storage**, click the file, and choose **Revoke** under **File location**. The app keeps working, because it never uses that link.

Two setup steps make this work. Both are included in the steps below:

1. The Storage rules (only your account can read and write your folder).
2. A one-time CORS setting on the bucket, which allows the app at justjannick.github.io to download your videos with your sign-in. Without it, the browser blocks the download and the app says so.

### Turn on video storage (optional)

Cloud Storage for Firebase now requires the pay-as-you-go **Blaze** plan; it still includes a no-cost allowance, and you can set a budget alert.

1. In the Firebase console for `trainingplanner-d1be0`, upgrade the project to Blaze (bottom left, **Upgrade**). Optionally add a budget alert in Google Cloud Billing.
2. Go to **Build → Storage → Get started** and create the default bucket. If the bucket name isn't `trainingplanner-d1be0.firebasestorage.app`, put the new name in `storageBucket` in `config.js`.
3. On the **Rules** tab, paste this and publish:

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

4. Allow the app to download your videos with your sign-in (the CORS setting). In the Google Cloud console for the same project, click the **Activate Cloud Shell** icon (top right), then run:

```
cat > cors.json <<'EOF'
[{"origin": ["https://justjannick.github.io"], "method": ["GET"],
  "responseHeader": ["Authorization", "Range", "Content-Type", "Content-Length", "Content-Range", "Accept-Ranges"],
  "maxAgeSeconds": 3600}]
EOF
gcloud storage buckets update gs://trainingplanner-d1be0.firebasestorage.app --cors-file=cors.json
```

   The same settings are in `cors.json` in this folder. To test from your own computer as well, add `"http://localhost:8000"` to the origin list.

5. In the app, open the account menu (person icon) and choose **Try cloud video storage again**. For videos already marked "On one device", open them on that device and choose **Upload video to your account** from the ... menu.

## Backups

The account menu has **Download backup** and **Restore from backup** (a .json file with titles, dates, thumbnails and where each video is). The video files themselves aren't inside the backup. Private uploaded videos stay in Firebase Storage, and restoring reconnects them as long as you're signed in to the same account.

## Try it on your computer

Run `python3 -m http.server 8000` in this folder and open http://localhost:8000. Opening `index.html` directly from disk also works, but only without an account, and YouTube videos won't play from a file on disk.
