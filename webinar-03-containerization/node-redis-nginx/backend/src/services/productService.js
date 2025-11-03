const { query } = require('../config/database');
const {
  getFromCache,
  setToCache,
  deleteFromCache,
  clearCachePattern,
  CACHE_TTL,
} = require('../config/redis');

const CACHE_KEY_PREFIX = 'product:';
const CACHE_KEY_ALL = 'products:all';

class ProductService {
  // Get all products
  async getAllProducts() {
    try {
      // Try to get from cache first
      const cached = await getFromCache(CACHE_KEY_ALL);
      if (cached) {
        console.log('✓ Products retrieved from cache');
        return cached;
      }

      // If not in cache, get from database
      const result = await query(
        'SELECT * FROM products ORDER BY id ASC'
      );
      
      const products = result.rows;
      
      // Store in cache
      await setToCache(CACHE_KEY_ALL, products, CACHE_TTL);
      console.log('✓ Products retrieved from database and cached');
      
      return products;
    } catch (error) {
      console.error('Error getting all products:', error);
      throw error;
    }
  }

  // Get product by ID
  async getProductById(id) {
    try {
      const cacheKey = `${CACHE_KEY_PREFIX}${id}`;
      
      // Try cache first
      const cached = await getFromCache(cacheKey);
      if (cached) {
        console.log(`✓ Product ${id} retrieved from cache`);
        return cached;
      }

      // Get from database
      const result = await query(
        'SELECT * FROM products WHERE id = $1',
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      const product = result.rows[0];
      
      // Cache the result
      await setToCache(cacheKey, product, CACHE_TTL);
      console.log(`✓ Product ${id} retrieved from database and cached`);
      
      return product;
    } catch (error) {
      console.error(`Error getting product ${id}:`, error);
      throw error;
    }
  }

  // Create new product
  async createProduct(productData) {
    try {
      const { name, description, price, stock, category, image_url } = productData;
      
      const result = await query(
        `INSERT INTO products (name, description, price, stock, category, image_url) 
         VALUES ($1, $2, $3, $4, $5, $6) 
         RETURNING *`,
        [name, description, price, stock || 0, category, image_url]
      );

      const newProduct = result.rows[0];
      
      // Invalidate cache
      await clearCachePattern('products:*');
      await clearCachePattern('product:*');
      
      console.log(`✓ Product ${newProduct.id} created`);
      return newProduct;
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  }

  // Update product
  async updateProduct(id, productData) {
    try {
      const { name, description, price, stock, category, image_url } = productData;
      
      const result = await query(
        `UPDATE products 
         SET name = COALESCE($1, name),
             description = COALESCE($2, description),
             price = COALESCE($3, price),
             stock = COALESCE($4, stock),
             category = COALESCE($5, category),
             image_url = COALESCE($6, image_url)
         WHERE id = $7
         RETURNING *`,
        [name, description, price, stock, category, image_url, id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      const updatedProduct = result.rows[0];
      
      // Invalidate cache
      await deleteFromCache(`${CACHE_KEY_PREFIX}${id}`);
      await deleteFromCache(CACHE_KEY_ALL);
      
      console.log(`✓ Product ${id} updated`);
      return updatedProduct;
    } catch (error) {
      console.error(`Error updating product ${id}:`, error);
      throw error;
    }
  }

  // Delete product
  async deleteProduct(id) {
    try {
      const result = await query(
        'DELETE FROM products WHERE id = $1 RETURNING *',
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      // Invalidate cache
      await deleteFromCache(`${CACHE_KEY_PREFIX}${id}`);
      await deleteFromCache(CACHE_KEY_ALL);
      
      console.log(`✓ Product ${id} deleted`);
      return result.rows[0];
    } catch (error) {
      console.error(`Error deleting product ${id}:`, error);
      throw error;
    }
  }

  // Get products by category
  async getProductsByCategory(category) {
    try {
      const cacheKey = `products:category:${category}`;
      
      const cached = await getFromCache(cacheKey);
      if (cached) {
        console.log(`✓ Products for category ${category} retrieved from cache`);
        return cached;
      }

      const result = await query(
        'SELECT * FROM products WHERE category = $1 ORDER BY id ASC',
        [category]
      );
      
      const products = result.rows;
      await setToCache(cacheKey, products, CACHE_TTL);
      
      console.log(`✓ Products for category ${category} retrieved from database`);
      return products;
    } catch (error) {
      console.error(`Error getting products for category ${category}:`, error);
      throw error;
    }
  }
}

module.exports = new ProductService();

