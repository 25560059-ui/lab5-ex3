const Category = require('../models/Category');
const Product = require('../models/Product');

exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find().populate('categoryId', 'name').sort({ createdAt: -1 });
    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { categoryId, name, quantity, price, status } = req.body;
    if (!categoryId || !name || price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'categoryId, name, and price are required',
      });
    }

    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const product = await Product.create({
      categoryId,
      name,
      quantity: quantity ?? 0,
      price,
      ...(status !== undefined ? { status } : {}),
    });

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const updates = {};
    ['categoryId', 'name', 'quantity', 'price', 'status'].forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.categoryId !== undefined) {
      const category = await Category.findById(updates.categoryId);
      if (!category) {
        return res.status(404).json({ success: false, message: 'Category not found' });
      }
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, message: 'Product updated', data: product });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
