const { pool } = require('../config/dbConnect');
async function findAll() {
  const { rows } = await pool.query('SELECT * FROM comments ORDER BY id');
  return rows;
}
async function findByPostId(postId) {
  const { rows } = await pool.query('SELECT * FROM comments WHERE post_id = $1 ORDER BY id', [postId]);
  return rows;
}
async function create({ post_id, author_id, content }) {
  const { rows } = await pool.query(
    'INSERT INTO comments (post_id, author_id, content) VALUES ($1, $2, $3) RETURNING *',
    [post_id, author_id, content]
  );
  return rows[0];
}
module.exports = { findAll, findByPostId, create };
