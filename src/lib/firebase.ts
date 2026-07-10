import { initializeApp } from "firebase/app";

import { getAuth } from "firebase/auth";

import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAG36TiHqiYRfrICumCK3WUGUsNjmR7-v0",
  authDomain: "webees-121074.firebaseapp.com",
  projectId: "webees-121074",
  storageBucket: "webees-121074.appspot.com",
  messagingSenderId: "494800551322",
  appId: "1:494800551322:web:f3f874b58ece6576444e23",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = getFirestore(app);
