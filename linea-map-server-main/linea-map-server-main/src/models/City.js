import { Vsl } from 'vsl';
import {
    PostgresAdapter,
    PostGISMotor,
    PostgresSchema,
    PostgresColumn
} from 'vsl';

import { pool } from '../db/pool.js';

const motor = new PostGISMotor();
const adapter = new PostgresAdapter(pool);

const citySchema = new PostgresSchema('cities', {
    columns: [
        new PostgresColumn('id')
            .setType('uuid')
            .primary()
            .default('gen_random_uuid()'),

        new PostgresColumn('name')
            .setType('text')
            .required()
            .unique(),

        new PostgresColumn('bounds')
            .setType('polygon')
            .required(),
            
        new PostgresColumn("streets_processed")
            .setType("boolean")
            .default("false")
            .required()
    ]
});

class City extends Vsl {
    constructor() {
        super({
            adapter,
            motor,
            schema: citySchema
        });
    }
}

export const city = new City();