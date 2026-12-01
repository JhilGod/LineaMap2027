import pkg from 'pg';
const { Pool } = pkg;
import { getEnv } from '../config/env.js';

export const pool = new Pool({
  host: getEnv('DB_HOST'),
  port: parseInt(getEnv('DB_PORT'), 10),
  database: getEnv('DB_NAME'),
  user: getEnv('DB_USER'),
  password: getEnv('DB_PASSWORD'),
});