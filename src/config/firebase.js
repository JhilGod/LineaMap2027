// src/config/firebase.js
//
// Inicialización de Firebase (solo la app). Cada servicio está en su archivo
// para que la vista pública descargue únicamente lo que usa:
//   - config/firestore.js: Firestore completo (panel de administración, scripts)
//   - config/auth.js, config/storage.js: login y fotos (panel de administración)
//   - services/datos.js usa Firestore "lite", mucho más liviano, para leer datos.
//
// Esta configuración es pública por diseño: lo que protege los datos son las
// reglas de firestore.rules y storage.rules.

import { initializeApp } from "firebase/app";

const firebaseConfig = {
    apiKey: "AIzaSyDaourUoy1CgLslN9UxO-9DyTz3IjhRVpI",
    authDomain: "linea-map.firebaseapp.com",
    projectId: "linea-map",
    storageBucket: "linea-map.firebasestorage.app",
    messagingSenderId: "350770978437",
    appId: "1:350770978437:web:cf2ef2b5e9b4c6a33e13ec",
    measurementId: "G-LD6E7P550C"
};

export const app = initializeApp(firebaseConfig);
