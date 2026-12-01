// src/services/imagenes.js
//
// Subida de fotos de paraderos a Firebase Storage.
// Antes de subir, la foto se achica y se comprime en el navegador para que
// cargue rápido en celulares y no gaste espacio de más.

import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { storage } from "../config/firebase";

/** Lado más largo, en píxeles, de la foto guardada. */
const LADO_MAXIMO = 1280;
const CALIDAD_JPEG = 0.8;
/** Tamaño máximo de la foto original. Se comprime antes de subir (storage.rules acepta hasta 5 MB ya comprimida). */
export const TAMANO_MAXIMO_MB = 15;

const CARPETA = "paraderos";

/** Achica y convierte la imagen a JPEG. Devuelve un Blob. */
const comprimir = async (archivo) => {
    const bitmap = await createImageBitmap(archivo);
    const escala = Math.min(1, LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));
    const ancho = Math.round(bitmap.width * escala);
    const alto = Math.round(bitmap.height * escala);

    const canvas = document.createElement("canvas");
    canvas.width = ancho;
    canvas.height = alto;
    canvas.getContext("2d").drawImage(bitmap, 0, 0, ancho, alto);
    bitmap.close();

    return new Promise((resolve, reject) =>
        canvas.toBlob(
            (blob) => (blob ? resolve(blob) : reject(new Error("No se pudo procesar la imagen."))),
            "image/jpeg",
            CALIDAD_JPEG
        )
    );
};

/**
 * Comprime y sube la foto de un paradero.
 * @param {File} archivo
 * @returns {Promise<string>} URL pública de la foto
 */
export const subirFotoParadero = async (archivo) => {
    if (!archivo.type.startsWith("image/")) {
        throw new Error("El archivo no es una imagen.");
    }
    if (archivo.size > TAMANO_MAXIMO_MB * 1024 * 1024) {
        throw new Error(`La imagen pesa más de ${TAMANO_MAXIMO_MB} MB.`);
    }

    const blob = await comprimir(archivo);
    const nombre = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
    const destino = ref(storage, `${CARPETA}/${nombre}`);

    await uploadBytes(destino, blob, { contentType: "image/jpeg", cacheControl: "public, max-age=31536000" });
    return getDownloadURL(destino);
};

/** true si la URL apunta a una foto subida por la app a Firebase Storage. */
export const esFotoPropia = (url) =>
    typeof url === "string" && url.includes("firebasestorage.googleapis.com") && url.includes(`${CARPETA}%2F`);

/**
 * Borra una foto subida por la app. Si la URL es externa o la foto ya no
 * existe, no hace nada (no debe impedir guardar el paradero).
 */
export const borrarFotoParadero = async (url) => {
    if (!esFotoPropia(url)) return;
    try {
        await deleteObject(ref(storage, url));
    } catch (error) {
        console.warn("No se pudo borrar la foto anterior:", error);
    }
};
