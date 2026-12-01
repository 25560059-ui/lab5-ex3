const express = require('express');
const { getProducts, createProduct, updateProduct } = require('../controllers/productController');

const router = express.Router();

router.get('/', getProducts);
router.post('/', createProduct);
router.put('/:id', updateProduct);

module.exports = router;
