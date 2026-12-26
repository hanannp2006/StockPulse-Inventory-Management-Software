import { Router } from 'express';
import {
  adjustStock,
  createProduct,
  deleteProduct,
  getAllStockMovements,
  getProducts,
  getProductStats,
  getStockMovements,
  updateProduct,
} from '../controllers/productController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  adjustStockSchema,
  createProductSchema,
  updateProductSchema,
} from '../validators/productValidator.js';

const router = Router();

router.use(requireAuth);

router.get('/stats', getProductStats);
router.get('/movements', getAllStockMovements);
router.get('/', getProducts);
router.post('/', validate(createProductSchema), createProduct);
router.put('/:id', validate(updateProductSchema), updateProduct);
router.delete('/:id', deleteProduct);
router.post('/:id/adjust', validate(adjustStockSchema), adjustStock);
router.get('/:id/movements', getStockMovements);

export default router;
