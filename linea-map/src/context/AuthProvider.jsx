// src/context/AuthProvider.jsx

import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../config/firebase";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [usuario, setUsuario] = useState(null);
    const [cargandoAuth, setCargandoAuth] = useState(true);

    useEffect(() => {
        // Firebase escucha automáticamente si el usuario inicia o cierra sesión
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUsuario(user);
            setCargandoAuth(false);
        });
        
        return () => unsubscribe();
    }, []);

    // Evitamos renderizar la app hasta saber si el usuario está logueado o no
    if (cargandoAuth) {
        return <div style={{ height: "100vh", display: "flex", justifyContent: "center", alignItems: "center", background: "var(--background)", color: "var(--text)" }}>Cargando sistema...</div>;
    }

    return (
        <AuthContext.Provider value={{ usuario }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);