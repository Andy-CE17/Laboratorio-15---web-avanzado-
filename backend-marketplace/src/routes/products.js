const router = require('express').Router();
const controller = require('../controllers/product.controller');
const { authenticate, requireRole } = require('../middleware/auth');
router.get('/', controller.getAllProducts);
router.get('/:id', controller.getProductById);
router.post('/', authenticate, requireRole('ADMIN'), controller.createProduct);
router.put('/:id', authenticate, requireRole('ADMIN'), controller.updateProduct);
router.delete('/:id', authenticate, requireRole('ADMIN'), controller.deleteProduct);
module.exports = router;
