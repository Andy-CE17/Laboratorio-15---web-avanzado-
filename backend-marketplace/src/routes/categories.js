const router = require('express').Router();
const controller = require('../controllers/category.controller');
const { authenticate, requireRole } = require('../middleware/auth');
router.get('/', controller.list);
router.post('/', authenticate, requireRole('ADMIN'), controller.create);
module.exports = router;
