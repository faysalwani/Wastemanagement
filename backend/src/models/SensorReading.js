const mongoose = require('mongoose');

const SensorReadingSchema = new mongoose.Schema(
  {
    binId: {
      type: String,
      required: true,
      index: true,
      uppercase: true,
    },
    fillPercent: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    rawDistanceCm: {
      type: Number,
      default: null,
    },
    weightKg: {
      type: Number,
      default: 0,
      min: 0,
    },
    temperatureC: {
      type: Number,
      default: null,
    },
    gasPpm: {
      type: Number,
      default: null,
      min: 0,
    },
    batteryPercent: {
      type: Number,
      default: 100,
      min: 0,
      max: 100,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
      },
      coordinates: {
        type: [Number],
      },
    },
    deviceTimestamp: {
      type: Date,
      default: null,
    },
    recordedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false,
    versionKey: false,
  }
);

// Compound index for querying specific bin time-series telemetry
SensorReadingSchema.index({ binId: 1, recordedAt: -1 });

module.exports = mongoose.model('SensorReading', SensorReadingSchema);
