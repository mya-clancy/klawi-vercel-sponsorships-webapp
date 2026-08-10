import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "gen-lang-client-0890328288",
  appId: "1:1030026349929:web:bd54dc93b20f6329f281f8",
  apiKey: "AIzaSyA4DUpI-Pkc3LuSA9rgWbHBSi25t8Z6ZNQ",
  authDomain: "gen-lang-client-0890328288.firebaseapp.com",
  storageBucket: "gen-lang-client-0890328288.firebasestorage.app",
  messagingSenderId: "1030026349929",
  measurementId: ""
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, "ai-studio-vercelwebappstud-81caeafe-fccb-447b-8eab-828a2ab4937a");
