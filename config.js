// Firebase project settings, shared with justTrain (same project, same sign-in).
// These values only say where the database is; they are not secret.
// Your data is protected by the Firestore security rules: only you can read or change
// what's under users/{your id}/. Accomplishments are stored in users/{uid}/milestones.
// Video files are kept on each device you add them to; only titles, dates and thumbnails sync.
// To sync the video files themselves through Firebase Storage instead, set this to true and
// follow "Sync video files (optional)" in the README. That needs the Blaze plan.
window.CLOUD_VIDEOS = false;

window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyDfWZEAfYA12DOeZx2pAt1FKoEkJJmRWSU",
  authDomain: "trainingplanner-d1be0.firebaseapp.com",
  projectId: "trainingplanner-d1be0",
  storageBucket: "trainingplanner-d1be0.firebasestorage.app",
  messagingSenderId: "495990479434",
  appId: "1:495990479434:web:dc537cd2dc5423397664b3"
};
