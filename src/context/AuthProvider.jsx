// src/context/AuthProvider.jsx

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../config/auth";
import { AuthContext } from "./AuthContext";

/**
 * Mantiene la sesión del administrador. No bloquea la app mientras Firebase
 * revisa la sesión: el mapa público se muestra de inmediato y solo las rutas
 * protegidas esperan (ver ProtectedRoute).
 */
export const AuthProvider = ({ children }) => {
    const [usuario, setUsuario] = useState(null);
    const [cargandoAuth, setCargandoAuth] = useState(true);

    useEffect(() => {
        // Firebase avisa automáticamente cuando el usuario inicia o cierra sesión
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUsuario(user);
            setCargandoAuth(false);
        });

        return () => unsubscribe();
    }, []);

    return (
        <AuthContext.Provider value={{ usuario, cargandoAuth }}>
            {children}
        </AuthContext.Provider>
    );
};
