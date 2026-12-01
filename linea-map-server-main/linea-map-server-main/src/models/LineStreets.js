import { PostGISMotor, Vsl } from "vsl";
import {
    PostgresAdapter,
    PostgresMotor,
    PostgresSchema,
    PostgresColumn,
    PostgresForeignKey
} from "vsl";

import { pool } from "../db/pool.js";

const motor = new PostGISMotor();
const adapter = new PostgresAdapter(pool);

const lineStreetSchema = new PostgresSchema("line_streets", {
    columns: [
        new PostgresColumn("line_id")
            .setType("uuid")
            .required(),

        new PostgresColumn("street_id")
            .setType("uuid")
            .required()
    ],

    foreignKeys: [
        new PostgresForeignKey("line_id")
            .references("lines", "id")
            .onDelete("CASCADE"),

        new PostgresForeignKey("street_id")
            .references("streets", "id")
            .onDelete("CASCADE")
    ]
});

class LineStreets extends Vsl {
    constructor() {
        super({
            adapter,
            motor,
            schema: lineStreetSchema
        });
    }
}

export const lineStreets = new LineStreets();