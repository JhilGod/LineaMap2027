import { Vsl } from "vsl";
import {
    PostgresAdapter,
    PostgresMotor,
    PostgresSchema,
    PostgresColumn,
    PostgresForeignKey
} from "vsl";

import { pool } from "../db/pool.js";

const motor = new PostgresMotor();
const adapter = new PostgresAdapter(pool);

const carrierSchema = new PostgresSchema("carriers", {
    columns: [
        new PostgresColumn("id")
            .setType("uuid")
            .primary()
            .default("gen_random_uuid()"),

        new PostgresColumn("company_id")
            .setType("uuid")
            .required(),

        new PostgresColumn("name")
            .setType("text")
            .required(),

        new PostgresColumn("base_cost")
            .setType("decimal")
            .required(),

        new PostgresColumn("base_cost_type")
            .setType("text")
            .required(),

        new PostgresColumn("contact")
            .setType("text"),

        new PostgresColumn("contact_type")
            .setType("text")
    ],

    foreignKeys: [
        new PostgresForeignKey("company_id")
            .references("companies", "id")
            .onDelete("CASCADE")
    ]
});

class Carrier extends Vsl {
    constructor() {
        super({
            adapter,
            motor,
            schema: carrierSchema
        });
    }
}

export const carrier = new Carrier();