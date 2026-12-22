const {
  DumpingReport,
  User,
  EcoCreditTransaction,
  Notification,
  SystemSetting,
  AuditLog,
} = require('../models');
const { getIO } = require('../sockets/socketHandler');

const SLA_HOURS_BY_SEVERITY = {
  CRITICAL: 12,
  HIGH: 24,
  MEDIUM: 72,
  LOW: 120,
};

function computeSlaDueAt(severity) {
  const hours = SLA_HOURS_BY_SEVERITY[severity] || 72;
  return new Date(Date.now() + hours * 60 * 60 * 1000);
}

// @desc    Check for nearby open dumping reports (duplicate warning before submitting)
// @route   GET /api/v1/reports/nearby?lng=74.8&lat=34.08&radiusMeters=150
// @access  Public (returns anonymized summaries only — no PII)
exports.checkNearbyReports = async (req, res, next) => {
  try {
    const lng = parseFloat(req.query.lng);
    const lat = parseFloat(req.query.lat);
    const radiusMeters = Math.min(2000, Math.max(25, parseFloat(req.query.radiusMeters) || 150));

    if (Number.isNaN(lng) || Number.isNaN(lat)) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'Valid numeric lng and lat query parameters are required.' },
      });
    }

    const nearby = await DumpingReport.find({
      status: { $nin: ['RESOLVED', 'REJECTED'] },
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [lng, lat] },
          $maxDistance: radiusMeters,
        },
      },
    })
      .select('wardName address wasteCategory severity status createdAt location')
      .limit(5);

    res.status(200).json({
      success: true,
      radiusMeters,
      count: nearby.length,
      hasPossibleDuplicate: nearby.length > 0,
      data: nearby,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Submit an illicit open-dumping complaint
// @route   POST /api/v1/reports
// @access  Private (Citizen)
exports.submitReport = async (req, res, next) => {
  try {
    const {
      wasteCategory = 'MIXED_MUNICIPAL',
      severity = 'MEDIUM',
      description,
      address,
      wardName = 'Lal Chowk',
      coordinates,
    } = req.body;

    const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;

    let locationCoords = [74.7973, 34.0837];
    if (coordinates) {
      if (typeof coordinates === 'string') {
        try {
          locationCoords = JSON.parse(coordinates);
        } catch {
          locationCoords = coordinates.split(',').map((n) => parseFloat(n.trim()));
        }
      } else if (Array.isArray(coordinates)) {
        locationCoords = coordinates.map((n) => parseFloat(n));
      }
    } else if (req.user.location?.coordinates) {
      locationCoords = req.user.location.coordinates;
    }

    if (
      !Array.isArray(locationCoords) ||
      locationCoords.length !== 2 ||
      locationCoords.some((n) => Number.isNaN(n))
    ) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'Invalid coordinates. Expected [longitude, latitude].' },
      });
    }

    const report = await DumpingReport.create({
      citizenId: req.user.id,
      photoUrl,
      location: {
        type: 'Point',
        coordinates: locationCoords,
      },
      wardName,
      address: address ? address.trim() : 'Srinagar, J&K',
      wasteCategory,
      severity,
      description: description ? description.trim() : 'Open waste dumping report',
      status: 'SUBMITTED',
      slaDueAt: computeSlaDueAt(severity),
    });

    try {
      const io = getIO();
      io.to('admin_room').emit('new_dumping_report', {
        reportId: report._id,
        wardName: report.wardName,
        severity: report.severity,
        wasteCategory: report.wasteCategory,
        location: report.location,
        slaDueAt: report.slaDueAt,
        submittedAt: report.createdAt,
      });
    } catch {
      // Socket not ready
    }

    res.status(201).json({
      success: true,
      message: 'Open-dumping complaint registered with municipal authorities.',
      data: report,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get dumping reports (anonymized for public; full details for Admin/Super Admin)
// @route   GET /api/v1/reports
// @access  Public (PII stripped unless Admin)
exports.getReports = async (req, res, next) => {
  try {
    const { wardName, status, severity } = req.query;
    const query = {};

    if (wardName) query.wardName = wardName;
    if (status) query.status = status;
    if (severity) query.severity = severity;

    const isAdmin = req.user && (req.user.role === 'ADMIN' || req.user.role === 'SUPER_ADMIN');
    let reportQuery = DumpingReport.find(query).sort({ createdAt: -1 }).limit(100);

    if (isAdmin) {
      reportQuery = reportQuery.populate('citizenId', 'name email wardName');
    } else {
      reportQuery = reportQuery.select('-citizenId -adminNotes');
    }

    const reports = await reportQuery;
    const now = Date.now();
    const enriched = reports.map((r) => {
      const obj = r.toObject();
      const isOverdue =
        obj.slaDueAt &&
        !['RESOLVED', 'REJECTED'].includes(obj.status) &&
        new Date(obj.slaDueAt).getTime() < now;
      return { ...obj, isOverdue };
    });

    res.status(200).json({
      success: true,
      count: enriched.length,
      data: enriched,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Citizen: View own submitted dumping complaints
// @route   GET /api/v1/reports/my
// @access  Private (Citizen)
exports.getMyReports = async (req, res, next) => {
  try {
    const reports = await DumpingReport.find({ citizenId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: reports.length,
      data: reports,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Spatial clustering of open-dumping complaints into recurring 250m Hotspots
// @route   GET /api/v1/reports/hotspots
// @access  Public
exports.getHotspots = async (req, res, next) => {
  try {
    const reports = await DumpingReport.find({ status: { $nin: ['RESOLVED', 'REJECTED'] } });

    const CLUSTER_RADIUS_DEG = 0.003;
    const hotspots = [];
    const visited = new Set();

    for (let i = 0; i < reports.length; i++) {
      if (visited.has(reports[i]._id.toString())) continue;

      const base = reports[i];
      const clusterMembers = [base];
      visited.add(base._id.toString());

      for (let j = i + 1; j < reports.length; j++) {
        if (visited.has(reports[j]._id.toString())) continue;
        const target = reports[j];

        const dx = base.location.coordinates[0] - target.location.coordinates[0];
        const dy = base.location.coordinates[1] - target.location.coordinates[1];
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist <= CLUSTER_RADIUS_DEG) {
          clusterMembers.push(target);
          visited.add(target._id.toString());
        }
      }

      if (clusterMembers.length >= 2) {
        const avgLng =
          clusterMembers.reduce((sum, r) => sum + r.location.coordinates[0], 0) /
          clusterMembers.length;
        const avgLat =
          clusterMembers.reduce((sum, r) => sum + r.location.coordinates[1], 0) /
          clusterMembers.length;

        hotspots.push({
          hotspotId: `HOTSPOT_${hotspots.length + 1}`,
          wardName: base.wardName,
          incidentCount: clusterMembers.length,
          centroid: [avgLng, avgLat],
          radiusMeters: 250,
          highestSeverity: clusterMembers.some((r) => r.severity === 'CRITICAL')
            ? 'CRITICAL'
            : clusterMembers.some((r) => r.severity === 'HIGH')
            ? 'HIGH'
            : 'MEDIUM',
          reports: clusterMembers.map((r) => ({
            id: r._id,
            category: r.wasteCategory,
            date: r.createdAt,
          })),
        });
      }
    }

    res.status(200).json({
      success: true,
      count: hotspots.length,
      clusterThresholdMeters: 250,
      note:
        hotspots.length === 0
          ? 'Insufficient recurring reports within 250m to identify hotspots.'
          : 'Clusters reflect submitted report coordinates only; no individual identification is performed.',
      data: hotspots,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Admin: Verify, assign, escalate, or resolve complaint & award dynamic Eco-Credits
// @route   PATCH /api/v1/reports/:id/verify
// @access  Private (Admin, Super Admin)
exports.verifyReport = async (req, res, next) => {
  try {
    const { status, adminNotes, escalated } = req.body;
    const report = await DumpingReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        error: { code: 404, message: 'Dumping report not found.' },
      });
    }

    const previousStatus = report.status;
    if (status) report.status = status;
    if (adminNotes !== undefined) report.adminNotes = String(adminNotes).trim();
    if (escalated !== undefined) report.escalated = Boolean(escalated);
    if (status === 'VERIFIED') {
      report.verifiedAt = new Date();
      report.verifiedBy = req.user.id;
    }
    if (status === 'RESOLVED') {
      report.resolvedAt = new Date();
    }

    await report.save();

    // Audit trail for status transitions
    try {
      await AuditLog.create({
        performedBy: req.user.id,
        action: 'DUMPING_REPORT_STATUS_UPDATED',
        previousValue: previousStatus,
        newValue: report.status,
        reason: adminNotes || `Report ${report._id} updated by admin`,
        ipAddress: req.ip || '127.0.0.1',
      });
    } catch {
      // Do not fail report transition on audit log error
    }

    // Award dynamic Eco-Credits idempotently when transitioning to VERIFIED or RESOLVED
    let creditsAwarded = 0;
    if (
      (status === 'VERIFIED' || status === 'RESOLVED') &&
      previousStatus !== 'VERIFIED' &&
      previousStatus !== 'RESOLVED'
    ) {
      const targetCitizenId = report.citizenId;
      const idempotencyKey = `VERIFIED_REPORT_${report._id}_${targetCitizenId}`;
      const existingTx = await EcoCreditTransaction.findOne({ idempotencyKey });

      if (!existingTx && targetCitizenId) {
        const config = await SystemSetting.findOne({ key: 'DEFAULT_REWARD_CONFIG' });
        const rewardPoints =
          config && typeof config.dumpingReportPoints === 'number'
            ? config.dumpingReportPoints
            : 50;

        if (rewardPoints > 0) {
          creditsAwarded = rewardPoints;
          const citizen = await User.findByIdAndUpdate(
            targetCitizenId,
            { $inc: { ecoCredits: creditsAwarded } },
            { new: true }
          );
          if (citizen) {
            citizen.updateTier();
            await citizen.save();

            await EcoCreditTransaction.create({
              userId: targetCitizenId,
              activityType: 'VERIFIED_DUMPING_REPORT',
              creditsEarned: creditsAwarded,
              amount: creditsAwarded,
              referenceType: 'REPORT',
              referenceId: report._id.toString(),
              idempotencyKey,
              balanceAfter: citizen.ecoCredits,
              description: `Citizen reward for verified dumping report in ${report.wardName}`,
            });

            report.ecoCreditsAwarded = true;
            await report.save();

            await Notification.create({
              userId: targetCitizenId,
              type: 'REPORT_VERIFIED',
              title: 'Dumping Report Verified',
              message: `Municipal authorities verified your dumping report. +${creditsAwarded} Eco-Credits added to your account.`,
              data: { reportId: report._id, creditsAwarded },
            });
          }
        }
      }
    }

    res.status(200).json({
      success: true,
      message: `Report status updated to ${report.status}.`,
      data: report,
      creditsAwarded,
    });
  } catch (err) {
    next(err);
  }
};
