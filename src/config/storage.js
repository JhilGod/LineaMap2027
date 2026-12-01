// src/config/storage.js
// Firebase Storage (fotos de paraderos, solo panel de administración).

import { getStorage } from "firebase/storage";
import { app } from "./firebase.js";

export const storage = getStorage(app);
