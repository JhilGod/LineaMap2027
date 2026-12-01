// src/services/datos.js
//
// Único lugar donde la vista pública lee datos de Firestore.
// Devuelve siempre los datos en el formato normalizado de utils/formatos.js.

import { collection, getDocs } from "firebase/firestore";
import { db } from "../config/firebase";
import { normalizarLinea, normalizarParadero } from "../utils/formatos";
import { calcularRutasCercanas } from "../utils/radar";

/** Metros alrededor de un paradero para considerar que una línea pasa por él. */
const RADIO_PARADERO = 300;

export const cargarLineas = async () => {
    const snapshot = await getDocs(collection(db, "lineas"));
    return snapshot.docs
        .map((doc) => normalizarLinea(doc.id, doc.data()))
        .sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { numeric: true }));
};

export const cargarParaderos = async (lineas) => {
    const snapshot = await getDocs(collection(db, "paraderos"));
    return snapshot.docs
        .map((doc) => normalizarParadero(doc.id, doc.data()))
        .filter((p) => p.coordenadas)
        .map((p) => ({
            ...p,
            lineasIds: calcularRutasCercanas(
                [p.coordenadas.latitude, p.coordenadas.longitude],
                lineas,
                RADIO_PARADERO
            ),
        }));
};
