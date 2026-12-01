import { createContext } from "react";

/** Sesión del administrador: { usuario, cargandoAuth }. */
export const AuthContext = createContext({ usuario: null, cargandoAuth: true });
