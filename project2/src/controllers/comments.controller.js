const comments = require('../services/comments.service');
const posts = require('../services/posts.service');
async function listComments(req, res, next) {
  try { res.json(await comments.findAll()); } catch (err) { next(err); }
}
async function listPostComments(req, res, next) {
  try {
    await posts.findById(req.params.id);
    res.json(await comments.findByPostId(req.params.id));
  } catch (err) { next(err); }
}
async function createComment(req, res, next) {
  try { res.status(201).json(await comments.create(req.body)); } catch (err) { next(err); }
}
module.exports = { listComments, listPostComments, createComment };
