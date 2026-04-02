// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDXE8ubwNbrbRrSOdeAtEKm78r9Yplmu7U",
  authDomain: "fir-adv-f6f68.firebaseapp.com",
  projectId: "fir-adv-f6f68",
  storageBucket: "fir-adv-f6f68.firebasestorage.app",
  messagingSenderId: "86871108121",
  appId: "1:86871108121:web:3e5993364725a034b75888",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
