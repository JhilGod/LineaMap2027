// scripts/normalizar-firestore.mjs
//
// Revisa los datos de Firestore y los pasa al formato oficial definido en
// src/utils/formatos.js. La lógica está en src/utils/normalizacion.js, la misma
// que usa la sección "Mantenimiento" del panel de administración (la forma más
// fácil de aplicar los cambios, sin escribir tu contraseña en la terminal).
//
// USO
//   Ver qué cambiaría (no modifica nada):
//     pnpm normalizar-datos
//
//   Aplicar los cambios (requiere una cuenta administradora):
//     ADMIN_EMAIL=tu@correo.cl ADMIN_PASSWORD=... pnpm normalizar-datos --aplicar

import { collection, getDocs, doc, writeBatch, GeoPoint } from "firebase/firestore";
import { signInWithEmailAndPassword } from "firebase/auth";
import { db } from "../src/config/firestore.js";
import { auth } from "../src/config/auth.js";
import { planificarNormalizacion } from "../src/utils/normalizacion.js";

const APLICAR = process.argv.includes("--aplicar");

const leer = async (nombre) =>
    (await getDocs(collection(db, nombre))).docs.map((d) => ({ id: d.id, datos: d.data() }));

const lineas = await leer("lineas");
const paraderos = await leer("paraderos");
console.log(`Líneas: ${lineas.length} · Paraderos: ${paraderos.length}`);

const { cambios, avisos } = planificarNormalizacion(lineas, paraderos, {
    esGeoPoint: (v) => v instanceof GeoPoint,
    crearGeoPoint: (lat, lng) => new GeoPoint(lat, lng),
});

if (avisos.length) {
    console.log("\nAvisos (revisar a mano):");
    avisos.forEach((a) => console.log(`  ⚠ ${a}`));
}

console.log(`\nCambios pendientes: ${cambios.length}`);
cambios.forEach((c) => console.log(`  ${c.tipo === "borrar" ? "✗" : "→"} ${c.descripcion}`));

if (cambios.length === 0) {
    console.log("Los datos ya están en el formato oficial.");
    process.exit(0);
}

if (!APLICAR) {
    console.log("\nModo revisión: no se modificó nada. Agrega --aplicar para guardar los cambios.");
    process.exit(0);
}

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error("Faltan ADMIN_EMAIL y ADMIN_PASSWORD para iniciar sesión como administrador.");
    process.exit(1);
}
await signInWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);

const lote = writeBatch(db);
for (const c of cambios) {
    const ref = doc(db, c.coleccion, c.id);
    if (c.tipo === "borrar") lote.delete(ref);
    else lote.update(ref, c.datos);
}
await lote.commit();
console.log(`\nListo: se aplicaron ${cambios.length} cambios.`);
process.exit(0);
