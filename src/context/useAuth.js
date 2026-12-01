import { useContext } from "react";
import { AuthContext } from "./AuthContext";

/**
 * @returns {{ usuario: import("firebase/auth").User | null, cargandoAuth: boolean }}
 */
export const useAuth = () => useContext(AuthContext);
