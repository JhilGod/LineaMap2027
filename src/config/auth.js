// src/config/auth.js
// Firebase Authentication (solo para el login y el panel de administración).

import { getAuth } from "firebase/auth";
import { app } from "./firebase.js";

export const auth = getAuth(app);
