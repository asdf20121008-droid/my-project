
import { initializeApp } from "firebase/app";
import { getDatabase, ref, set } from "firebase/database";
import { getAuth, User } from "firebase/auth";

const PLACEHOLDER_API_KEY = "AIzaSyC_placeholder_api_key_for_testing";
const apiKey = process.env.FIREBASE_API_KEY || PLACEHOLDER_API_KEY;

// Flag to check if real Firebase credentials are provided
export const isFirebaseConfigured = apiKey !== PLACEHOLDER_API_KEY;

// Firebase configuration
const firebaseConfig = {
  apiKey: apiKey,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || "placeholder-project.firebaseapp.com",
  databaseURL: process.env.FIREBASE_DATABASE_URL || "https://placeholder-project-default-rtdb.firebaseio.com",
  projectId: process.env.FIREBASE_PROJECT_ID || "placeholder-project",
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "placeholder-project.appspot.com",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "123456789012",
  appId: process.env.FIREBASE_APP_ID || "1:123456789012:web:a1b2c3d4e5f6a7b8c9d0e1f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Realtime Database and get a reference to the service
export const database = getDatabase(app);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Function to save user info to Realtime Database
export const saveUserInfo = (user: User, phoneNumber: string) => {
    // Only attempt to save to DB if we have a valid configuration to prevent errors
    if (!isFirebaseConfigured) {
        return Promise.resolve();
    }

    return set(ref(database, 'users/' + user.uid), {
        email: user.email,
        phoneNumber: phoneNumber,
        createdAt: new Date().toISOString()
    });
};
