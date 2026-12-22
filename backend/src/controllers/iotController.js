const crypto = require('crypto');
const { SmartBin, SensorReading, AuditLog } = require('../models');
const { getIO } = require('../sockets/socketHandler');

function buildProvisioningSnippet(bin, rawToken, baseUrl = 'http://<SERVER_IP>:5000') {
  const endpoint = `${baseUrl}/api/v1/iot/telemetry`;
  const mqttTopic = `clearwaste/bins/${bin.binId}/telemetry`;
  const snippet = `// Clear Waste ${bin.hardwareType || 'ESP32'} Telemetry Snippet — ${bin.binId}
// Store WIFI_PASSWORD and DEVICE_TOKEN securely in device NVS/config.h
const char* BIN_ID       = "${bin.binId}";
const char* API_ENDPOINT = "${endpoint}";
const char* DEVICE_TOKEN = "${rawToken}";
const float BIN_DEPTH_CM = ${bin.depthCm || 100}.0f;

// POST JSON payload with header: X-Device-Token: <DEVICE_TOKEN>
// { "binId": "${bin.binId}", "rawDistanceCm": 22.5, "weightKg": 14.2, "temperatureC": 19.8, "gasPpm": 110, "batteryPercent": 96 }`;

  return {
    endpoint,
    headerName: 'X-Device-Token',
    mqttTopic,
    arduinoSnippet: snippet,
  };
}

function timingSafeHexEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
  } catch {
    return false;
  }
}

// @desc    Ingest authenticated real-time telemetry from ESP32 / ESP8266
// @route   POST /api/v1/iot/telemetry
// @access  Device Authenticated (Mandatory X-Device-Token header)
exports.ingestTelemetry = async (req, res, next) => {
  try {
    const rawToken = req.headers['x-device-token'];
    const effectiveBinId = req.body.binId || req.body.id;
    const {
      rawDistanceCm,
      fillLevelPct,
      fill,
      weightKg,
      weight,
      temperatureC,
      temp,
      gasPpm,
      batteryPercent,
      lat,
      lng,
      timestamp,
    } = req.body;

    if (!effectiveBinId) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'binId is required.' },
      });
    }

    const effectiveFill = fillLevelPct !== undefined ? fillLevelPct : fill;
    if (rawDistanceCm === undefined && effectiveFill === undefined) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'Provide rawDistanceCm or fillLevelPct.' },
      });
    }

    const bin = await SmartBin.findOne({ binId: String(effectiveBinId).toUpperCase().trim() }).select(
      '+deviceTokenHash'
    );

    if (!bin || !bin.isActive) {
      return res.status(404).json({
        success: false,
        error: { code: 404, message: `Smart bin ${effectiveBinId} not registered or inactive.` },
      });
    }

    // Mandatory device authentication (never bypass when header is omitted)
    if (!bin.deviceTokenHash) {
      return res.status(403).json({
        success: false,
        error: {
          code: 403,
          message: 'Device has no provisioned API token. Rotate/generate a device token in Admin Hub.',
        },
      });
    }

    if (!rawToken || typeof rawToken !== 'string') {
      return res.status(401).json({
        success: false,
        error: { code: 401, message: 'Missing X-Device-Token authentication header.' },
      });
    }

    const computedHash = SmartBin.verifyDeviceToken(rawToken.trim());
    if (!timingSafeHexEqual(computedHash, bin.deviceTokenHash)) {
      return res.status(401).json({
        success: false,
        error: { code: 401, message: 'Invalid X-Device-Token.' },
      });
    }

    // Compute calibrated fill percentage
    let fillPercent;
    if (effectiveFill !== undefined) {
      const parsedFill = Number(effectiveFill);
      if (Number.isNaN(parsedFill) || parsedFill < 0 || parsedFill > 100) {
        return res.status(400).json({
          success: false,
          error: { code: 400, message: 'fillLevelPct must be a number between 0 and 100.' },
        });
      }
      fillPercent = Math.round(parsedFill);
    } else {
      const parsedDist = Number(rawDistanceCm);
      if (Number.isNaN(parsedDist) || parsedDist < 0 || parsedDist > 500) {
        return res.status(400).json({
          success: false,
          error: { code: 400, message: 'rawDistanceCm must be a number between 0 and 500.' },
        });
      }
      const calibratedDist = Math.max(0, parsedDist + (bin.calibration?.ultrasonicOffsetCm || 0));
      fillPercent = bin.calculateFillFromDistance(calibratedDist);
    }

    const effectiveWeight = weightKg !== undefined ? weightKg : weight;
    const effectiveTemp = temperatureC !== undefined ? temperatureC : temp;

    bin.currentFillPercent = fillPercent;
    if (effectiveWeight !== undefined) {
      const parsedWeight = Number(effectiveWeight);
      if (!Number.isNaN(parsedWeight) && parsedWeight >= 0 && parsedWeight <= 2000) {
        bin.currentWeightKg = parseFloat(parsedWeight.toFixed(2));
      }
    }
    if (effectiveTemp !== undefined) {
      const parsedTemp = Number(effectiveTemp);
      if (!Number.isNaN(parsedTemp) && parsedTemp >= -40 && parsedTemp <= 120) {
        bin.currentTemperatureC = parseFloat(parsedTemp.toFixed(1));
      }
    }
    if (gasPpm !== undefined) {
      const parsedGas = Number(gasPpm);
      if (!Number.isNaN(parsedGas) && parsedGas >= 0 && parsedGas <= 10000) {
        bin.currentGasPpm = parseFloat(parsedGas.toFixed(1));
      }
    }
    if (batteryPercent !== undefined) {
      const parsedBat = Number(batteryPercent);
      if (!Number.isNaN(parsedBat) && parsedBat >= 0 && parsedBat <= 100) {
        bin.batteryPercent = Math.round(parsedBat);
      }
    }

    let readingLocation = undefined;
    if (lat !== undefined && lng !== undefined) {
      const parsedLat = Number(lat);
      const parsedLng = Number(lng);
      if (!Number.isNaN(parsedLat) && !Number.isNaN(parsedLng) && Math.abs(parsedLat) <= 90 && Math.abs(parsedLng) <= 180) {
        bin.location = { type: 'Point', coordinates: [parsedLng, parsedLat] };
        readingLocation = { type: 'Point', coordinates: [parsedLng, parsedLat] };
      }
    }

    bin.lastSeen = new Date();
    bin.updateOperationalStatus();
    await bin.save();

    const parsedDeviceTs = timestamp ? new Date(timestamp) : null;
    await SensorReading.create({
      binId: bin.binId,
      fillPercent,
      rawDistanceCm: rawDistanceCm !== undefined ? Number(rawDistanceCm) : null,
      weightKg: bin.currentWeightKg,
      temperatureC: bin.currentTemperatureC,
      gasPpm: bin.currentGasPpm,
      batteryPercent: bin.batteryPercent,
      ...(readingLocation ? { location: readingLocation } : {}),
      deviceTimestamp: parsedDeviceTs && !Number.isNaN(parsedDeviceTs.getTime()) ? parsedDeviceTs : null,
      recordedAt: new Date(),
    });

    try {
      const io = getIO();
      io.emit('smartbin_telemetry_updated', {
        binId: bin.binId,
        name: bin.name,
        wardName: bin.wardName,
        fillPercent: bin.currentFillPercent,
        weightKg: bin.currentWeightKg,
        temperatureC: bin.currentTemperatureC,
        gasPpm: bin.currentGasPpm,
        batteryPercent: bin.batteryPercent,
        status: bin.status,
        location: bin.location,
        lastSeen: bin.lastSeen,
      });
    } catch {
      // Ignore if socket not ready
    }

    res.status(200).json({
      success: true,
      message: 'Telemetry ingested successfully.',
      data: {
        binId: bin.binId,
        fillPercent,
        weightKg: bin.currentWeightKg,
        gasPpm: bin.currentGasPpm,
        status: bin.status,
        timestamp: bin.lastSeen,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all smart bins with online/stale/offline heartbeat health
// @route   GET /api/v1/iot/bins
// @access  Public / Admin
exports.getBins = async (req, res, next) => {
  try {
    const { wardName, status } = req.query;
    const query = { isActive: true };

    if (wardName) query.wardName = wardName;
    if (status) query.status = status;

    const bins = await SmartBin.find(query).sort({ currentFillPercent: -1 });
    const now = Date.now();
    const formatted = bins.map((b) => {
      const diffMin = b.lastSeen ? (now - new Date(b.lastSeen).getTime()) / (1000 * 60) : 9999;
      let connectionStatus = 'ONLINE';
      if (diffMin > 30) connectionStatus = 'OFFLINE';
      else if (diffMin > 10) connectionStatus = 'STALE';

      return {
        _id: b._id,
        binId: b.binId,
        name: b.name,
        wardName: b.wardName,
        address: b.address,
        location: b.location,
        capacityLiters: b.capacityLiters,
        depthCm: b.depthCm,
        hardwareType: b.hardwareType || 'ESP32',
        serialNumber: b.serialNumber,
        hasGasSensor: b.hasGasSensor,
        hasGps: b.hasGps,
        calibration: b.calibration,
        currentFillPercent: b.currentFillPercent,
        currentWeightKg: b.currentWeightKg,
        currentTemperatureC: b.currentTemperatureC,
        currentGasPpm: b.currentGasPpm,
        batteryPercent: b.batteryPercent,
        status: b.status,
        connectionStatus,
        lastSeen: b.lastSeen,
        fillThresholds: b.fillThresholds,
      };
    });

    res.status(200).json({
      success: true,
      count: formatted.length,
      data: formatted,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get historical time-series sensor readings for a bin
// @route   GET /api/v1/iot/bins/:binId/history
// @access  Public / Admin
exports.getBinHistory = async (req, res, next) => {
  try {
    const { binId } = req.params;
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 30));

    const readings = await SensorReading.find({ binId: binId.toUpperCase() })
      .sort({ recordedAt: -1 })
      .limit(limit);

    res.status(200).json({
      success: true,
      binId: binId.toUpperCase(),
      count: readings.length,
      data: readings.reverse(),
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Admin: Register a new smart bin & return one-time token + ESP32 snippet
// @route   POST /api/v1/iot/bins
// @access  Private (Admin, Super Admin)
exports.createBin = async (req, res, next) => {
  try {
    const {
      binId,
      name,
      wardName,
      address,
      coordinates,
      depthCm,
      capacityLiters,
      hardwareType,
      serialNumber,
      hasGasSensor,
      hasGps,
      calibration,
    } = req.body;

    if (!binId || !name || !wardName || !coordinates) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'Please provide binId, name, wardName, and coordinates.' },
      });
    }

    const bin = new SmartBin({
      binId: binId.toUpperCase().trim(),
      name: name.trim(),
      wardName: wardName.trim(),
      address: address ? address.trim() : 'Srinagar, J&K',
      location: { type: 'Point', coordinates },
      depthCm: depthCm || 100,
      capacityLiters: capacityLiters || 240,
      hardwareType: hardwareType === 'ESP8266' ? 'ESP8266' : 'ESP32',
      serialNumber: serialNumber ? String(serialNumber).trim() : null,
      hasGasSensor: Boolean(hasGasSensor),
      hasGps: Boolean(hasGps),
      calibration: calibration || {},
    });

    const rawToken = bin.generateDeviceToken();
    await bin.save();

    const serverBase = `${req.protocol}://${req.get('host')}`;
    const provisioning = buildProvisioningSnippet(bin, rawToken, serverBase);

    res.status(201).json({
      success: true,
      message: 'Smart Bin provisioned successfully. Store the device token securely; it is shown only once.',
      deviceToken: rawToken,
      provisioning,
      data: bin,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Admin: Rotate a smart bin's device API key and return fresh provisioning snippet
// @route   POST /api/v1/iot/bins/:id/rotate-token
// @access  Private (Admin, Super Admin)
exports.rotateDeviceToken = async (req, res, next) => {
  try {
    const bin = await SmartBin.findById(req.params.id).select('+deviceTokenHash');
    if (!bin) {
      return res.status(404).json({
        success: false,
        error: { code: 404, message: 'Smart Bin not found.' },
      });
    }

    const rawToken = bin.generateDeviceToken();
    await bin.save();

    try {
      await AuditLog.create({
        performedBy: req.user.id,
        action: 'SMART_BIN_TOKEN_ROTATED',
        newValue: bin.binId,
        reason: 'Admin rotated hardware ingest token',
        ipAddress: req.ip || '127.0.0.1',
      });
    } catch {}

    const serverBase = `${req.protocol}://${req.get('host')}`;
    res.status(200).json({
      success: true,
      message: 'Device token rotated. Previous token is immediately invalid.',
      deviceToken: rawToken,
      provisioning: buildProvisioningSnippet(bin, rawToken, serverBase),
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Admin: Update smart bin configuration, calibration, or thresholds
// @route   PATCH /api/v1/iot/bins/:id
// @access  Private (Admin, Super Admin)
exports.updateBin = async (req, res, next) => {
  try {
    const bin = await SmartBin.findById(req.params.id);
    if (!bin) {
      return res.status(404).json({
        success: false,
        error: { code: 404, message: 'Smart Bin not found.' },
      });
    }

    const {
      name,
      wardName,
      address,
      coordinates,
      depthCm,
      capacityLiters,
      isActive,
      fillThresholds,
      calibration,
      hasGasSensor,
      hasGps,
      serialNumber,
    } = req.body;

    if (name) bin.name = name.trim();
    if (wardName) bin.wardName = wardName.trim();
    if (address) bin.address = address.trim();
    if (coordinates && Array.isArray(coordinates)) bin.location.coordinates = coordinates;
    if (depthCm !== undefined) bin.depthCm = parseFloat(depthCm);
    if (capacityLiters !== undefined) bin.capacityLiters = parseFloat(capacityLiters);
    if (isActive !== undefined) bin.isActive = isActive;
    if (hasGasSensor !== undefined) bin.hasGasSensor = Boolean(hasGasSensor);
    if (hasGps !== undefined) bin.hasGps = Boolean(hasGps);
    if (serialNumber !== undefined) bin.serialNumber = String(serialNumber).trim();
    if (fillThresholds) {
      if (fillThresholds.warning !== undefined) bin.fillThresholds.warning = parseFloat(fillThresholds.warning);
      if (fillThresholds.urgent !== undefined) bin.fillThresholds.urgent = parseFloat(fillThresholds.urgent);
      if (fillThresholds.critical !== undefined) bin.fillThresholds.urgent = parseFloat(fillThresholds.critical);
    }
    if (calibration && typeof calibration === 'object') {
      if (calibration.ultrasonicOffsetCm !== undefined) {
        bin.calibration.ultrasonicOffsetCm = parseFloat(calibration.ultrasonicOffsetCm);
      }
      if (calibration.loadCellScaleFactor !== undefined) {
        bin.calibration.loadCellScaleFactor = parseFloat(calibration.loadCellScaleFactor);
      }
      if (calibration.tareOffset !== undefined) {
        bin.calibration.tareOffset = parseFloat(calibration.tareOffset);
      }
      if (calibration.notes !== undefined) bin.calibration.notes = String(calibration.notes).trim();
      bin.calibration.lastCalibratedAt = new Date();
    }

    await bin.save();

    res.status(200).json({
      success: true,
      message: 'Smart bin updated successfully.',
      data: bin,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Admin: Deactivate smart bin
// @route   DELETE /api/v1/iot/bins/:id
// @access  Private (Admin, Super Admin)
exports.deleteBin = async (req, res, next) => {
  try {
    const bin = await SmartBin.findById(req.params.id);
    if (!bin) {
      return res.status(404).json({
        success: false,
        error: { code: 404, message: 'Smart Bin not found.' },
      });
    }

    bin.isActive = false;
    await bin.save();

    res.status(200).json({
      success: true,
      message: 'Smart Bin deactivated.',
    });
  } catch (err) {
    next(err);
  }
};
