const { Router } = require('express');
const controller = require('../controllers/comments.controller');
const validateCommentBody = require('../middlewares/validateCommentBody');
const router = Router();
router.get('/', controller.listComments);
router.post('/', validateCommentBody, controller.createComment);
module.exports = router;
