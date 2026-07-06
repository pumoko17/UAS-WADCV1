/**
 * Database optimization utilities and monitoring
 */

const prisma = require('./database');
const { logger } = require('./logger');

/**
 * Monitor database connection pool status
 */
const monitorConnectionPool = async () => {
  try {
    // Get database info (this will test the connection)
    const result = await prisma.$queryRaw`
      SELECT 
        datname as database,
        usename as user,
        count(*) as connections
      FROM pg_stat_activity
      GROUP BY datname, usename
    `;

    logger.info({
      message: 'Database connection pool status',
      connections: result,
    });

    return result;
  } catch (error) {
    logger.error({
      message: 'Failed to monitor connection pool',
      error: error.message,
    });
  }
};

/**
 * Get slow queries from PostgreSQL logs
 * (Requires PostgreSQL log_min_duration_statement to be set)
 */
const analyzeQueryPerformance = async (minDurationMs = 1000) => {
  try {
    // This query assumes pg_stat_statements extension is installed
    const result = await prisma.$queryRaw`
      SELECT 
        query,
        calls,
        total_time,
        mean_time,
        max_time
      FROM pg_stat_statements
      WHERE mean_time > ${minDurationMs}
      ORDER BY mean_time DESC
      LIMIT 10
    `;

    if (result.length > 0) {
      logger.warn({
        message: 'Slow queries detected',
        queries: result,
      });
    }

    return result;
  } catch (error) {
    // pg_stat_statements might not be installed
    logger.debug({
      message: 'Could not analyze query performance (pg_stat_statements not available)',
    });
    return [];
  }
};

/**
 * Optimize table statistics
 */
const optimizeTableStatistics = async () => {
  try {
    await prisma.$executeRaw`ANALYZE`;

    logger.info({
      message: 'Table statistics optimized',
    });
  } catch (error) {
    logger.error({
      message: 'Failed to optimize table statistics',
      error: error.message,
    });
  }
};

/**
 * Check database size
 */
const checkDatabaseSize = async () => {
  try {
    const result = await prisma.$queryRaw`
      SELECT 
        pg_database.datname,
        pg_size_pretty(pg_database_size(pg_database.datname)) as size
      FROM pg_database
      WHERE datname = current_database()
    `;

    logger.info({
      message: 'Database size check',
      size: result[0]?.size,
    });

    return result[0];
  } catch (error) {
    logger.error({
      message: 'Failed to check database size',
      error: error.message,
    });
  }
};

/**
 * Get index usage statistics
 */
const analyzeIndexUsage = async () => {
  try {
    const result = await prisma.$queryRaw`
      SELECT 
        schemaname,
        tablename,
        indexname,
        idx_scan,
        idx_tup_read,
        idx_tup_fetch
      FROM pg_stat_user_indexes
      ORDER BY idx_scan DESC
      LIMIT 20
    `;

    logger.info({
      message: 'Index usage statistics',
      count: result.length,
    });

    return result;
  } catch (error) {
    logger.error({
      message: 'Failed to analyze index usage',
      error: error.message,
    });
  }
};

/**
 * Get unused indexes
 */
const findUnusedIndexes = async () => {
  try {
    const result = await prisma.$queryRaw`
      SELECT 
        schemaname,
        tablename,
        indexname,
        idx_scan
      FROM pg_stat_user_indexes
      WHERE idx_scan = 0
      ORDER BY pg_relation_size(indexrelid) DESC
    `;

    if (result.length > 0) {
      logger.warn({
        message: 'Unused indexes found',
        count: result.length,
        indexes: result,
      });
    }

    return result;
  } catch (error) {
    logger.error({
      message: 'Failed to find unused indexes',
      error: error.message,
    });
  }
};

/**
 * Vacuum database to reclaim space
 * (Should be run during low-traffic periods)
 */
const vacuumDatabase = async (full = false) => {
  try {
    const command = full ? 'VACUUM FULL' : 'VACUUM';
    await prisma.$executeRaw`VACUUM`;

    logger.info({
      message: 'Database vacuumed successfully',
      type: command,
    });
  } catch (error) {
    logger.error({
      message: 'Failed to vacuum database',
      error: error.message,
    });
  }
};

/**
 * Run comprehensive database health check
 */
const runDatabaseHealthCheck = async () => {
  logger.info({
    message: 'Starting comprehensive database health check',
  });

  try {
    // Test connection
    await prisma.$queryRaw`SELECT 1`;

    // Check sizes
    const size = await checkDatabaseSize();

    // Check slow queries
    const slowQueries = await analyzeQueryPerformance(1000);

    // Check index usage
    const indexUsage = await analyzeIndexUsage();

    // Check unused indexes
    const unusedIndexes = await findUnusedIndexes();

    logger.info({
      message: 'Database health check completed',
      summary: {
        databaseSize: size?.size,
        slowQueriesCount: slowQueries.length,
        indexesUsed: indexUsage.length,
        unusedIndexesCount: unusedIndexes.length,
      },
    });

    return {
      healthy: true,
      size,
      slowQueries,
      indexUsage,
      unusedIndexes,
    };
  } catch (error) {
    logger.error({
      message: 'Database health check failed',
      error: error.message,
    });

    return {
      healthy: false,
      error: error.message,
    };
  }
};

module.exports = {
  monitorConnectionPool,
  analyzeQueryPerformance,
  optimizeTableStatistics,
  checkDatabaseSize,
  analyzeIndexUsage,
  findUnusedIndexes,
  vacuumDatabase,
  runDatabaseHealthCheck,
};
