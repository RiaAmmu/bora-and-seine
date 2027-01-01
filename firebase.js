(async () => {
  const { initializeApp
  } = await import("https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js");
  const {
      getAuth,
      GoogleAuthProvider,
      signInWithPopup,
      signInWithEmailAndPassword,
      createUserWithEmailAndPassword,
      signOut,
      onAuthStateChanged,
  } = await import("https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js");
  const {
      getFirestore,
      doc,
      getDoc,
      setDoc,
  } = await import("https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js");
  const {
      getStorage,
      ref,
      uploadBytes,
      getDownloadURL,
      deleteObject,
  } = await import("https://www.gstatic.com/firebasejs/11.6.1/firebase-storage.js");

    
    
    
    

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDL5qo8oW70R8gsgL9SKrhbzOBS_k4uUlw",
  authDomain: "bora-and-seine.firebaseapp.com",
  projectId: "bora-and-seine",
  storageBucket: "bora-and-seine.firebasestorage.app",
  messagingSenderId: "381775033625",
  appId: "1:381775033625:web:0247951899442d8785c188",
  measurementId: "G-7RXJ6REXP4"
};

    const app = initializeApp(firebaseConfig);
    window.__fb = {
      auth: getAuth(app),
      db: getFirestore(app),
      storage: getStorage(app),
      GoogleAuthProvider,
      signInWithPopup,
      signInWithEmailAndPassword,
      createUserWithEmailAndPassword,
      signOut,
      onAuthStateChanged,
      doc,
      getDoc,
      setDoc,
      ref,
      uploadBytes,
      getDownloadURL,
      deleteObject,
    };
    window.dispatchEvent(new Event("firebase-ready"));
})();
