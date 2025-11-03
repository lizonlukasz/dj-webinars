const redis = require('redis');
const fs = require('fs');

// Read password from Docker secret
const getPassword = () => {
  const passwordFile = process.env.REDIS_PASSWORD_FILE;
  if (passwordFile && fs.existsSync(passwordFile)) {
    return fs.readFileSync(passwordFile, 'utf8').trim();
  }
  // Fallback for development
  return process.env.REDIS_PASSWORD || '';
};

// Redis client configuration
const redisClient = redis.createClient({
  socket: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
  },
  password: getPassword(),
  database: 0,
});

// Error handling
redisClient.on('error', (err) => {
  console.error('Redis Client Error:', err);
});

redisClient.on('connect', () => {
  console.log('✓ Connected to Redis');
});

redisClient.on('ready', () => {
  console.log('✓ Redis client ready');
});

// Connect to Redis
const connectRedis = async () => {
  try {
    await redisClient.connect();
  } catch (error) {
    console.error('Failed to connect to Redis:', error);
    throw error;
  }
};

// Cache helper functions
const CACHE_TTL = 300; // 5 minutes

const getFromCache = async (key) => {
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Redis GET error:', error);
    return null;
  }
};

const setToCache = async (key, value, ttl = CACHE_TTL) => {
  try {
    await redisClient.setEx(key, ttl, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error('Redis SET error:', error);
    return false;
  }
};

const deleteFromCache = async (key) => {
  try {
    await redisClient.del(key);
    return true;
  } catch (error) {
    console.error('Redis DELETE error:', error);
    return false;
  }
};

const clearCachePattern = async (pattern) => {
  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(keys);
    }
    return true;
  } catch (error) {
    console.error('Redis CLEAR PATTERN error:', error);
    return false;
  }
};

// Health check function
const healthCheck = async () => {
  try {
    await redisClient.ping();
    return { healthy: true, message: 'Redis connection is healthy' };
  } catch (error) {
    return { healthy: false, message: error.message };
  }
};

module.exports = {
  redisClient,
  connectRedis,
  getFromCache,
  setToCache,
  deleteFromCache,
  clearCachePattern,
  healthCheck,
  CACHE_TTL,
};

