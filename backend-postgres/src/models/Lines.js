import { Vsl } from "vsl";
import {
    PostgresAdapter,
    PostGISMotor,
    PostgresSchema,
    PostgresColumn,
    PostgresForeignKey
} from "vsl";

import { pool } from "../db/pool.js";

const motor = new PostGISMotor();
const adapter = new PostgresAdapter(pool);

const lineSchema = new PostgresSchema("lines", {
    columns: [
        new PostgresColumn("id")
            .setType("uuid")
            .primary()
            .default("gen_random_uuid()"),

        new PostgresColumn("city_id")
            .setType("uuid")
            .required(),

        new PostgresColumn("carrier_id")
            .setType("uuid"),

        new PostgresColumn("name")
            .setType("text")
            .required(),

        new PostgresColumn("geometry")
            .setType("linestring")
            .required(),

        new PostgresColumn("cost")
            .setType("decimal")
            .required(),

        new PostgresColumn("cost_type")
            .setType("text")
            .required(),

        new PostgresColumn("schedule")
            .setType("text"),

        new PostgresColumn("active")
            .setType("boolean")
            .default("true")
            .required()
    ],

    foreignKeys: [
        new PostgresForeignKey("city_id")
            .references("cities", "id")
            .onDelete("CASCADE"),

        new PostgresForeignKey("carrier_id")
            .references("carriers", "id")
            .onDelete("SET NULL")
    ]
});

class Lines extends Vsl {
    constructor() {
        super({
            adapter,
            motor,
            schema: lineSchema
        });
    }
}

export const lines = new Lines();