import { pool } from "./pool.js";
import { city } from "../models/City.js";
import { admins } from "../models/Admins.js";
import { streets } from "../models/Streets.js";
import { company } from "../models/Company.js";
import { carrier } from "../models/Carrier.js";
import { lines } from "../models/Lines.js";
import { lineStreets } from "../models/LineStreets.js";

export const initDatabase = async () => {
    await pool.query("SELECT 1");
    await city.createTable();
    await admins.createTable();
    await company.createTable();
    await carrier.createTable();
    await streets.createTable();
    await lines.createTable();
    await lineStreets.createTable();

    // Procesar calles de OSM (igual que antes)
    await pool.query(`
        BEGIN;
        WITH inserted AS (
            INSERT INTO streets (name, city_id, geometry)
            SELECT
                r.name,
                c.id,
                r.way
            FROM planet_osm_roads r
            JOIN cities c
                ON ST_Within(r.way, c.bounds)
            WHERE c.streets_processed = false
              AND r.name IS NOT NULL
            RETURNING city_id
        )
        UPDATE cities c
        SET streets_processed = true
        FROM (
            SELECT DISTINCT city_id
            FROM inserted
        ) i
        WHERE c.id = i.city_id;
        COMMIT;
    `);
};