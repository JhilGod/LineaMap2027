// src/config/firestore.js
// Firestore completo (con escucha en tiempo real). Lo usan el panel de
// administración y los scripts. La vista pública usa la versión "lite"
// (ver services/datos.js).

import { getFirestore } from "firebase/firestore";
import { app } from "./firebase.js";

export const db = getFirestore(app);
