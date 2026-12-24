const fs = require('node:fs/promises');
const path = require('node:path');
const { pool } = require('./dbConnect');
async function initializeDatabase() {
  // A single source of truth for the schema, also runnable from pgAdmin.
  await pool.query(await fs.readFile(path.resolve(__dirname, '../../sql/setup.sql'), 'utf8'));
}
module.exports = { initializeDatabase };
