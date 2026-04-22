const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/favoriteController');
const { authMiddleware } = require('../middlewares/auth');

router.post('/:id/favorite', authMiddleware, ctrl.add);
router.delete('/:id/favorite', authMiddleware, ctrl.remove);
router.get('/favorites', authMiddleware, ctrl.list);

module.exports = router;
