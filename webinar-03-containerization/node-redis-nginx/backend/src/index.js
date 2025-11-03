const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');

// Import configurations
const { pool, healthCheck: dbHealthCheck } = require('./config/database');
const { connectRedis, healthCheck: redisHealthCheck } = require('./config/redis');

// Import routes
const productsRouter = require('./routes/products');

// Import middleware
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// Initialize express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet()); // Security headers
app.use(cors()); // Enable CORS
app.use(compression()); // Compress responses
app.use(morgan('combined')); // HTTP request logger
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Health check endpoint
app.get('/health', async (req, res) => {
  const dbHealth = await dbHealthCheck();
  const redisHealth = await redisHealthCheck();

  const healthy = dbHealth.healthy && redisHealth.healthy;

  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {
      database: dbHealth,
      redis: redisHealth,
    },
  });
});

// API routes
app.get('/', (req, res) => {
  res.json({
    message: 'Products API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      products: '/api/products',
    },
  });
});

app.use('/api/products', productsRouter);

// Error handling middleware (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

// Graceful shutdown
const gracefulShutdown = async (signal) => {
  console.log(`\n${signal} received. Starting graceful shutdown...`);
  
  // Close server
  server.close(async () => {
    console.log('HTTP server closed');
    
    try {
      // Close database pool
      await pool.end();
      console.log('Database pool closed');
      
      // Close Redis connection
      const { redisClient } = require('./config/redis');
      await redisClient.quit();
      console.log('Redis connection closed');
      
      console.log('Graceful shutdown completed');
      process.exit(0);
    } catch (error) {
      console.error('Error during graceful shutdown:', error);
      process.exit(1);
    }
  });

  // Force shutdown after timeout
  setTimeout(() => {
    console.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

// Initialize and start server
let server;

const startServer = async () => {
  try {
    // Connect to Redis
    await connectRedis();
    
    // Test database connection
    const dbHealth = await dbHealthCheck();
    if (!dbHealth.healthy) {
      throw new Error('Database connection failed');
    }

    // Start server
    server = app.listen(PORT, () => {
      console.log('=================================');
      console.log(`✓ Server running on port ${PORT}`);
      console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`✓ Health check: http://localhost:${PORT}/health`);
      console.log('=================================');
    });

    // Handle graceful shutdown
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();

module.exports = app;

