
const firebaseConfig = {
  apiKey: "AIzaSyAj6N5VIijyEwxK6J6AUpGvpnhpfNt1-5M",
  authDomain: "result-processing-software.firebaseapp.com",
  projectId: "result-processing-software",
  storageBucket: "result-processing-software.firebasestorage.app",
  messagingSenderId: "521280448380",
  appId: "1:521280448380:web:00c241e213bd848c1426f9"
};

// Initializing Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
