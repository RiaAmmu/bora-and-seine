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

    
    
    
    

    const firebaseConfig = {
      apiKey: "AIzaSyBjDfmxC1WO-wWR4NMWdjP4IeGlyt3ttn4",
      authDomain: "hearth-and-hour-cb018.firebaseapp.com",
      projectId: "hearth-and-hour-cb018",
      storageBucket: "hearth-and-hour-cb018.firebasestorage.app",
      messagingSenderId: "948338401105",
      appId: "1:948338401105:web:3b926b5a12ea068ac2fd70",
      measurementId: "G-41CVQKG4GL",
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
