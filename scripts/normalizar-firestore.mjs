// scripts/normalizar-firestore.mjs
//
// Revisa los datos de Firestore y los pasa al formato oficial definido en
// src/utils/formatos.js:
//   - Rutas de "lineas" guardadas como texto JSON  ->  [{ lat, lng }, ...]
//   - Coordenadas de "paraderos" como objeto       ->  GeoPoint
//   - Paraderos duplicados (mismo nombre y misma ubicación) -> se borran las copias
//   - Líneas sin recorrido -> solo se informan, no se tocan
//
// USO
//   Ver qué cambiaría (no modifica nada):
//     node scripts/normalizar-firestore.mjs
//
//   Aplicar los cambios (requiere una cuenta administradora):
//     ADMIN_EMAIL=tu@correo.cl ADMIN_PASSWORD=... node scripts/normalizar-firestore.mjs --aplicar
//
// Recomendado: exporta un respaldo de Firestore desde la consola de Firebase
// antes de usar --aplicar.

import { collection, getDocs, doc, updateDoc, deleteDoc, GeoPoint } from "firebase/firestore";
import { signInWithEmailAndPassword } from "firebase/auth";
import { db, auth } from "../src/config/firebase.js";
import { parseRuta, rutaParaGuardar, parseCoordenadasParadero } from "../src/utils/formatos.js";

const APLICAR = process.argv.includes("--aplicar");

const esRutaOficial = (valor) =>
    Array.isArray(valor) &&
    valor.every((p) => p && typeof p === "object" && !Array.isArray(p) && typeof p.lat === "number" && typeof p.lng === "number");

const cambios = [];

// ---------- LÍNEAS ----------
const lineas = await getDocs(collection(db, "lineas"));
console.log(`\nLíneas encontradas: ${lineas.size}`);

for (const d of lineas.docs) {
    const datos = d.data();
    const nombre = datos.nombre || d.id;
    const actualizacion = {};

    for (const campo of ["ruta_ida", "ruta_vuelta"]) {
        const valor = datos[campo];
        if (esRutaOficial(valor)) continue;
        actualizacion[campo] = rutaParaGuardar(parseRuta(valor));
    }

    for (const campo of ["tarifaDia", "tarifaNoche"]) {
        if (datos[campo] !== undefined && typeof datos[campo] !== "number") {
            actualizacion[campo] = Number(datos[campo]);
        }
    }

    const puntosIda = parseRuta(datos.ruta_ida).length;
    const puntosVuelta = parseRuta(datos.ruta_vuelta).length;
    if (puntosIda < 2 && puntosVuelta < 2) {
        console.log(`  ⚠ "${nombre}" no tiene recorrido dibujado (no se muestra en el mapa).`);
    } else if (puntosIda < 2 || puntosVuelta < 2) {
        console.log(`  ⚠ "${nombre}" tiene solo ${puntosIda < 2 ? "la vuelta" : "la ida"} dibujada.`);
    }

    if (Object.keys(actualizacion).length > 0) {
        console.log(`  → "${nombre}": convertir ${Object.keys(actualizacion).join(", ")} (ida ${puntosIda} pts, vuelta ${puntosVuelta} pts)`);
        cambios.push({ tipo: "actualizar", ref: doc(db, "lineas", d.id), datos: actualizacion });
    }
}

// ---------- PARADEROS ----------
const paraderos = await getDocs(collection(db, "paraderos"));
console.log(`\nParaderos encontrados: ${paraderos.size}`);

const vistos = new Map();
const ordenados = [...paraderos.docs].sort((a, b) => a.id.localeCompare(b.id));

for (const d of ordenados) {
    const datos = d.data();
    const nombre = datos.nombre || d.id;
    const coords = parseCoordenadasParadero(datos.coordenadas);

    if (!coords) {
        console.log(`  ⚠ "${nombre}" (${d.id}) no tiene coordenadas válidas (no se muestra en el mapa).`);
        continue;
    }

    const clave = `${String(nombre).trim().toLowerCase()}|${coords.latitude.toFixed(6)}|${coords.longitude.toFixed(6)}`;
    if (vistos.has(clave)) {
        console.log(`  ✗ "${nombre}" (${d.id}) es copia de ${vistos.get(clave)} → borrar`);
        cambios.push({ tipo: "borrar", ref: doc(db, "paraderos", d.id) });
        continue;
    }
    vistos.set(clave, d.id);

    if (!(datos.coordenadas instanceof GeoPoint)) {
        console.log(`  → "${nombre}" (${d.id}): convertir coordenadas a GeoPoint`);
        cambios.push({
            tipo: "actualizar",
            ref: doc(db, "paraderos", d.id),
            datos: { coordenadas: new GeoPoint(coords.latitude, coords.longitude) },
        });
    }
}

// ---------- RESULTADO ----------
console.log(`\nCambios pendientes: ${cambios.length}`);

if (cambios.length === 0) {
    console.log("Los datos ya están en el formato oficial.");
    process.exit(0);
}

if (!APLICAR) {
    console.log("Modo revisión: no se modificó nada. Agrega --aplicar para guardar los cambios.");
    process.exit(0);
}

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error("Faltan ADMIN_EMAIL y ADMIN_PASSWORD para iniciar sesión como administrador.");
    process.exit(1);
}
await signInWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);

for (const c of cambios) {
    if (c.tipo === "actualizar") await updateDoc(c.ref, c.datos);
    else await deleteDoc(c.ref);
}
console.log(`Listo: se aplicaron ${cambios.length} cambios.`);
process.exit(0);
