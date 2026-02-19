import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    // TODO: Replace with your actual config from Firebase Console
    apiKey: "API_KEY_PLACEHOLDER",
    authDomain: "white-circle-group.firebaseapp.com",
    projectId: "white-circle-group",
    storageBucket: "white-circle-group.appspot.com",
    messagingSenderId: "SENDER_ID",
    appId: "APP_ID"
};

// Initialize Firebase (Singleton pattern)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
