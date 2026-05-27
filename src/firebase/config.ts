import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import firebaseConfig from "../firebase-applet-config.json";

let app: any = null;
let db: any = null;
let auth: any = null;
let isFirebaseEnabled = false;

if (firebaseConfig && firebaseConfig.apiKey && firebaseConfig.apiKey !== "") {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId || undefined);
    auth = getAuth(app);
    isFirebaseEnabled = true;
    console.log("Firebase initialized successfuly.");
  } catch (error) {
    console.error("Firebase initialization failed, running in localStorage mode:", error);
  }
} else {
  console.log("Firebase config not yet established, operating in localStorage mode.");
}

export { app, db, auth, isFirebaseEnabled };
export { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged };
export type { FirebaseUser };
