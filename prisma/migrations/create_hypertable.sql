-- Convert sensor_data table to TimescaleDB hypertable
-- Run this after your initial Prisma migration

-- Create the hypertable (partitioned by timestamp)
SELECT create_hypertable('sensor_data', 'timestamp');

-- Add compression policy (compress data older than 7 days)
ALTER TABLE sensor_data SET (
    timescaledb.compress,
    timescaledb.compress_segmentby = 'sensorId'
);

SELECT add_compression_policy('sensor_data', INTERVAL '7 days');

-- Add retention policy (delete data older than 90 days)
SELECT add_retention_policy('sensor_data', INTERVAL '90 days');