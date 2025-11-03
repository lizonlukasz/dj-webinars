const express = require('express');
const router = express.Router();
const productService = require('../services/productService');

// GET /api/products - Get all products
router.get('/', async (req, res) => {
  try {
    const products = await productService.getAllProducts();
    res.json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error('Error in GET /api/products:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch products',
      message: error.message,
    });
  }
});

// GET /api/products/:id - Get product by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const product = await productService.getProductById(id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error(`Error in GET /api/products/${req.params.id}:`, error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch product',
      message: error.message,
    });
  }
});

// POST /api/products - Create new product
router.post('/', async (req, res) => {
  try {
    const { name, description, price, stock, category, image_url } = req.body;

    // Validation
    if (!name || !price) {
      return res.status(400).json({
        success: false,
        error: 'Name and price are required',
      });
    }

    if (isNaN(price) || price < 0) {
      return res.status(400).json({
        success: false,
        error: 'Price must be a positive number',
      });
    }

    const newProduct = await productService.createProduct({
      name,
      description,
      price,
      stock,
      category,
      image_url,
    });

    res.status(201).json({
      success: true,
      data: newProduct,
    });
  } catch (error) {
    console.error('Error in POST /api/products:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create product',
      message: error.message,
    });
  }
});

// PUT /api/products/:id - Update product
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock, category, image_url } = req.body;

    // Validation
    if (price !== undefined && (isNaN(price) || price < 0)) {
      return res.status(400).json({
        success: false,
        error: 'Price must be a positive number',
      });
    }

    const updatedProduct = await productService.updateProduct(id, {
      name,
      description,
      price,
      stock,
      category,
      image_url,
    });

    if (!updatedProduct) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    res.json({
      success: true,
      data: updatedProduct,
    });
  } catch (error) {
    console.error(`Error in PUT /api/products/${req.params.id}:`, error);
    res.status(500).json({
      success: false,
      error: 'Failed to update product',
      message: error.message,
    });
  }
});

// DELETE /api/products/:id - Delete product
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deletedProduct = await productService.deleteProduct(id);

    if (!deletedProduct) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    res.json({
      success: true,
      message: 'Product deleted successfully',
      data: deletedProduct,
    });
  } catch (error) {
    console.error(`Error in DELETE /api/products/${req.params.id}:`, error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete product',
      message: error.message,
    });
  }
});

// GET /api/products/category/:category - Get products by category
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const products = await productService.getProductsByCategory(category);
    
    res.json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error(`Error in GET /api/products/category/${req.params.category}:`, error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch products by category',
      message: error.message,
    });
  }
});

module.exports = router;

