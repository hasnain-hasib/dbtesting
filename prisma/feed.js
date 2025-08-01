const { PrismaClient, SensorStatus } = require('@prisma/client');

const prisma = new PrismaClient();

async function generateSensorData() {
  try {
    // 1. Read all ACTIVE sensors only
    const sensors = await prisma.sensor.findMany({
      where: { status: SensorStatus.ACTIVE },
      include: {
        user: {
          select: { name: true }
        }
      }
    });
    
    if (sensors.length === 0) {
      console.log('⚠️  No ACTIVE sensors found. Run seed scripts and register sensors first.');
      return;
    }
    
    // 2. Generate data for each sensor
    for (const sensor of sensors) {
      const mse = Math.random() * 0.1; // Random MSE between 0-0.1
      const svddScore = Math.random(); // Random SVDD score between 0-1
      const timestamp = new Date();
      
      // 3. Insert into SensorData
      await prisma.sensorData.create({
        data: {
          sensorId: sensor.id,
          mse: mse,
          svddScore: svddScore,
          timestamp: timestamp
        }
      });
      
      // 4. Log to console
      console.log(`Sensor ${sensor.uid} | MSE: ${mse.toFixed(6)} | SVDD: ${svddScore.toFixed(6)} | at ${timestamp.toISOString()}`);
    }
    
  } catch (error) {
    console.error('❌ Error generating sensor data:', error);
  }
}

async function startFeed() {
  console.log('🚀 Starting sensor data feed...');
  console.log('📊 Generating data every 5 seconds for ACTIVE sensors only. Press Ctrl+C to stop.\n');
  
  // Generate initial data
  await generateSensorData();
  
  // Set interval for every 5 seconds
  setInterval(async () => {
    await generateSensorData();
  }, 5000);
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Stopping sensor data feed...');
  await prisma.$disconnect();
  process.exit(0);
});

startFeed();