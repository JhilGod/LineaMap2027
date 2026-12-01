import { Vsl } from "vsl";
import {
    PostgresAdapter,
    PostgresSchema,
    PostgresColumn
} from "vsl";

import { pool } from "../db/pool.js";

const adapter = new PostgresAdapter(pool);

const companySchema = new PostgresSchema("companies", {
    columns: [
        new PostgresColumn("id")
            .setType("uuid")
            .primary()
            .default("gen_random_uuid()"),

        new PostgresColumn("name")
            .setType("text")
            .required()
            .unique(),

        new PostgresColumn("address")
            .setType("text"),

        new PostgresColumn("phone")
            .setType("text"),

        new PostgresColumn("email")
            .setType("text")
    ]
});

class Company extends Vsl {
    constructor() {
        super({
            adapter,
            schema: companySchema
        });
    }
}

export const company = new Company();