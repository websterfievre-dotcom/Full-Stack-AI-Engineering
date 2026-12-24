const path = require('node:path');
const dotenv = require('dotenv');

if (process.env.NODE_ENV !== 'production') {
  dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });
}

const PORT = Number(process.env.PORT || 3000);
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = Number(process.env.DB_PORT || 5432);
const DB_NAME = process.env.DB_NAME || 'miniblogapi';
const DB_USER = process.env.DB_USER || 'postgres';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_MAX_CONNECT = Number(process.env.DB_MAX_CONNECT || 20);
const DB_IDLETIMEOUT = Number(process.env.DB_IDLETIMEOUT || 30000);
const DB_CONNECTIONTIMEOUT = Number(process.env.DB_CONNECTIONTIMEOUT || 2000);
const DATABASE_URL = process.env.DATABASE_URL || '';
const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL || '';

module.exports = {
  PORT, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD,
  DB_MAX_CONNECT, DB_IDLETIMEOUT, DB_CONNECTIONTIMEOUT, DATABASE_URL, TEST_DATABASE_URL,
};
