// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: "petapp-d5e54.firebaseapp.com",
  projectId: "petapp-d5e54",
  storageBucket: "petapp-d5e54.firebasestorage.app",
  messagingSenderId: "360890774465",
  appId: "1:360890774465:web:6393c46f2992faaff3b540",
  measurementId: "G-5QTYZ5TLHD"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db=getFirestore(app)
// const analytics = getAnalytics(app);