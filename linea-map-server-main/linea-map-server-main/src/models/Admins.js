import {
    Vsl,
    PostgresSchema,
    PostgresColumn,
    PostgresMotor,
    PostgresAdapter
} from 'vsl';

import { hash } from 'bcrypt';
import { pool } from '../db/pool.js';

const schema = new PostgresSchema('admins', {
    columns: [
        new PostgresColumn('id')
            .setType('uuid')
            .primary()
            .default('gen_random_uuid()'),

        new PostgresColumn('name')
            .setType('text')
            .required(),

        new PostgresColumn('password')
            .setType('text')
            .required()
    ]
});

const motor = new PostgresMotor();
const adapter = new PostgresAdapter(pool);

class Admins extends Vsl {
    constructor() {
        super({
            adapter,
            motor,
            schema
        });
    }
}

export const admins = new Admins();
