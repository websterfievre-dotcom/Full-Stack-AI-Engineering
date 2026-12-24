const {Router} = require('express');
const rateLimiter = require('../middlewares/rateLimiter');
const authorsRoutes = require('./authors.routes');
const postsRoutes = require('./posts.routes');

const router = Router();

router.use(rateLimiter);

router.use('/authors', authorsRoutes);
router.use('/posts', postsRoutes);
router.use('/comments', require('./comments.routes'));

module.exports = router;