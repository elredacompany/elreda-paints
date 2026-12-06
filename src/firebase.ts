import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyD-mxhNQ7wHaqMj4CCBXFRF8sVBgMBph2Y",
  authDomain: "elreda-paints.firebaseapp.com",
  projectId: "elreda-paints",
  storageBucket: "elreda-paints.firebasestorage.app",
  messagingSenderId: "939508204520",
  appId: "1:939508204520:web:7e03fd4afa82a8577c9a5d",
  measurementId: "G-7N3ZGD8TMG"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const initAnalytics = async () => {
  if (typeof window !== "undefined" && await isSupported()) {
    return getAnalytics(app);
  }
  return null;
};
