// src/utils/tarifa.js
//
// Determina qué tarifa corresponde según la hora.
// IMPORTANTE: confirmar el horario nocturno oficial de los colectivos de Arica
// y ajustar estas dos constantes si es distinto.

/** Hora (0-23) desde la que rige la tarifa nocturna. */
export const HORA_INICIO_NOCHE = 22;
/** Hora (0-23) en que vuelve la tarifa diurna. */
export const HORA_FIN_NOCHE = 6;

/** true si la fecha cae en horario de tarifa nocturna. */
export const esHorarioNocturno = (fecha = new Date()) => {
    const hora = fecha.getHours();
    return hora >= HORA_INICIO_NOCHE || hora < HORA_FIN_NOCHE;
};

/** Devuelve { monto, nocturna } con la tarifa que corresponde ahora. */
export const tarifaActual = (linea, fecha = new Date()) => {
    const nocturna = esHorarioNocturno(fecha);
    return { monto: nocturna ? linea.tarifaNoche : linea.tarifaDia, nocturna };
};

/** Formatea un monto en pesos chilenos: 1300 -> "$1.300". */
export const formatearPesos = (monto) => `$${Number(monto).toLocaleString("es-CL")}`;
