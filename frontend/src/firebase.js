import { initializeApp } from "firebase/app";
import { getFunctions, connectFunctionsEmulator } from "firebase/functions";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";

// Updated Firebase configuration to point to the correct project ID.
const firebaseConfig = {
  apiKey: "mock-api-key-crowdpulse",
  authDomain: "crowdpulse-ai-f6995.firebaseapp.com",
  projectId: "crowdpulse-ai-f6995",
  storageBucket: "crowdpulse-ai-f6995.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef"
};

const app = initializeApp(firebaseConfig);
const functions = getFunctions(app);
const db = getFirestore(app);

// Connect to the local emulators during development.
if (import.meta.env.DEV) {
  console.log("Connecting to local Cloud Functions emulator on 127.0.0.1:5001...");
  connectFunctionsEmulator(functions, "127.0.0.1", 5001);

  console.log("Connecting to local Firestore emulator on 127.0.0.1:8080...");
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}

export { functions, db };
