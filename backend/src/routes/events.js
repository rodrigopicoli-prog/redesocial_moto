const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/eventController');
const { authMiddleware, adminMiddleware } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

const optionalAuth = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) return next();
  try {
    const { verifyToken } = require('../utils/jwt');
    req.user = verifyToken(header.split(' ')[1]);
  } catch {}
  next();
};

router.get('/', optionalAuth, ctrl.list);
router.get('/my', authMiddleware, ctrl.myEvents);
router.get('/:id', optionalAuth, ctrl.get);
router.post('/', authMiddleware, upload.single('cover'), ctrl.validateEvent, ctrl.create);
router.put('/:id', authMiddleware, upload.single('cover'), ctrl.validateEvent, ctrl.update);
router.patch('/:id/status', authMiddleware, adminMiddleware, ctrl.updateStatus);

module.exports = router;
