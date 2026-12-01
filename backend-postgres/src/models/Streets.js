import {
    PostGISMotor,
    PostgresAdapter,
    PostgresColumn,
    PostgresForeignKey,
    PostgresSchema,
    Vsl
} from "vsl";

import { pool } from "../db/pool.js";

const streetSchema = new PostgresSchema("streets", {
    columns: [
        new PostgresColumn("id")
            .setType("uuid")
            .primary()
            .default("gen_random_uuid()"),

        new PostgresColumn("name")
            .setType("text")
            .required(),

        new PostgresColumn("city_id")
            .setType("uuid")
            .required(),

        new PostgresColumn("geometry")
            .setType("linestring")
            .required()
    ],

    foreignKeys: [
        new PostgresForeignKey("city_id")
            .references("cities", "id")
            .onDelete("CASCADE")
    ]
});

const motor = new PostGISMotor();
const adapter = new PostgresAdapter(pool);

class Streets extends Vsl {
    constructor() {
        super({
            adapter,
            motor,
            schema: streetSchema
        });
    }
}

export const streets = new Streets();