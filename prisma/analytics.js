const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// TimescaleDB-specific analytics queries
async function runAnalytics() {
  console.log('📈 Running TimescaleDB Analytics...\n');
  
  try {
    // 1. Last 24 hours average MSE per sensor
    console.log('1️⃣ Average MSE per sensor (last 24 hours):');
    const avgMSE = await prisma.$queryRaw`
      SELECT 
        s.uid as sensor_uid,
        s.name as sensor_name,
        AVG(sd.mse) as avg_mse,
        COUNT(*) as data_points
      FROM sensor_data sd
      JOIN sensors s ON sd."sensorId" = s.id
      WHERE sd.timestamp >= NOW() - INTERVAL '24 hours'
      GROUP BY s.uid, s.name
      ORDER BY avg_mse ASC;
    `;
    console.table(avgMSE);
    
    // 2. Hourly data points count (last 24 hours)
    console.log('\n2️⃣ Hourly data points (last 24 hours):');
    const hourlyCount = await prisma.$queryRaw`
      SELECT 
        time_bucket('1 hour', timestamp) as hour,
        COUNT(*) as data_points
      FROM sensor_data
      WHERE timestamp >= NOW() - INTERVAL '24 hours'
      GROUP BY hour
      ORDER BY hour DESC
      LIMIT 24;
    `;
    console.table(hourlyCount);
    
    // 3. Sensor performance comparison
    console.log('\n3️⃣ Sensor Performance Comparison (last hour):');
    const performance = await prisma.$queryRaw`
      SELECT 
        s.uid,
        s.name,
        AVG(sd.mse) as avg_mse,
        AVG(sd."svddScore") as avg_svdd,
        MIN(sd.timestamp) as first_reading,
        MAX(sd.timestamp) as last_reading
      FROM sensor_data sd
      JOIN sensors s ON sd."sensorId" = s.id
      WHERE sd.timestamp >= NOW() - INTERVAL '1 hour'
      GROUP BY s.uid, s.name
      ORDER BY avg_mse ASC;
    `;
    console.table(performance);
    
    // 4. Data volume statistics
    console.log('\n4️⃣ Database Statistics:');
    const stats = await prisma.$queryRaw`
      SELECT 
        COUNT(*) as total_records,
        MIN(timestamp) as oldest_record,
        MAX(timestamp) as newest_record,
        COUNT(DISTINCT "sensorId") as active_sensors
      FROM sensor_data;
    `;
    console.table(stats);
    
    // 5. Anomaly detection (high MSE values)
    console.log('\n5️⃣ Potential Anomalies (MSE > 0.05):');
    const anomalies = await prisma.$queryRaw`
      SELECT 
        s.uid,
        sd.mse,
        sd."svddScore",
        sd.timestamp
      FROM sensor_data sd
      JOIN sensors s ON sd."sensorId" = s.id
      WHERE sd.mse > 0.05
      AND sd.timestamp >= NOW() - INTERVAL '1 hour'
      ORDER BY sd.mse DESC
      LIMIT 10;
    `;
    
    if (anomalies.length > 0) {
      console.table(anomalies);
    } else {
      console.log('✅ No anomalies detected in the last hour.');
    }
    
  } catch (error) {
    console.error('❌ Analytics error:', error);
  }
}

async function startAnalyticsMonitor() {
  console.log('🔍 Starting Analytics Monitor...');
  console.log('Running analytics every 30 seconds. Press Ctrl+C to stop.\n');
  
  // Run initial analytics
  await runAnalytics();
  
  // Run analytics every 30 seconds
  setInterval(async () => {
    console.log('\n' + '='.repeat(80));
    await runAnalytics();
  }, 30000);
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Stopping analytics monitor...');
  await prisma.$disconnect();
  process.exit(0);
});

if (require.main === module) {
  startAnalyticsMonitor();
}

module.exports = { runAnalytics };