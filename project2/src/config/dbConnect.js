const { Pool } = require('pg');
const {
  DB_HOST,
  DB_PORT,
  DB_NAME,
  DB_USER,
  DB_PASSWORD,
  DB_MAX_CONNECT,
  DB_IDLETIMEOUT,
  DB_CONNECTIONTIMEOUT,
  DATABASE_URL,
  TEST_DATABASE_URL,
} = require('./envs');

const dbConnectionLocal = {
  host: DB_HOST,
  port: DB_PORT,
  database: DB_NAME,
  user: DB_USER,
  password: DB_PASSWORD,
  max: Number(DB_MAX_CONNECT),
  idleTimeoutMillis: Number(DB_IDLETIMEOUT),
  connectionTimeoutMillis: Number(DB_CONNECTIONTIMEOUT),
};

const dbConnectionProduction = {
  connectionString: DATABASE_URL,
};

let connection = DATABASE_URL ? dbConnectionProduction : dbConnectionLocal;
if (process.env.NODE_ENV === 'test') {
  // Never run integration tests against a production URL or ordinary database.
  if (TEST_DATABASE_URL) {
    const database = decodeURIComponent(new URL(TEST_DATABASE_URL).pathname.slice(1));
    if (!database.endsWith('_test')) throw new Error('TEST_DATABASE_URL must name a database ending in _test');
    connection = { connectionString: TEST_DATABASE_URL };
  } else {
    connection = { ...dbConnectionLocal, database: DB_NAME.endsWith('_test') ? DB_NAME : DB_NAME + '_test' };
  }
}
const pool = new Pool(connection);

module.exports = {
  pool,
};
