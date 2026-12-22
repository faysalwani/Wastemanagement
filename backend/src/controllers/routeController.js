const { SmartBin } = require('../models');

// Srinagar Central Municipal Solid Waste Depot (Lal Chowk / Batamaloo)
const DEPOT_COORDINATES = [74.808, 34.0725];

function haversineDistanceKm(coord1, coord2) {
  const R = 6371;
  const dLat = ((coord2[1] - coord1[1]) * Math.PI) / 180;
  const dLng = ((coord2[0] - coord1[0]) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((coord1[1] * Math.PI) / 180) *
      Math.cos((coord2[1] * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function computeLoopDistanceKm(stops) {
  if (stops.length === 0) return 0;
  let total = 0;
  let prev = DEPOT_COORDINATES;
  for (const stop of stops) {
    total += haversineDistanceKm(prev, stop.coordinates);
    prev = stop.coordinates;
  }
  total += haversineDistanceKm(prev, DEPOT_COORDINATES);
  return total;
}

// Nearest Neighbor + 2-Opt Local Search TSP Heuristic Solver
function solveTSP(waypoints) {
  if (waypoints.length <= 1) return [...waypoints];

  const unvisited = [...waypoints];
  const route = [];
  let currentCoord = DEPOT_COORDINATES;

  while (unvisited.length > 0) {
    let nearestIdx = 0;
    let minDist = Infinity;
    for (let i = 0; i < unvisited.length; i++) {
      const dist = haversineDistanceKm(currentCoord, unvisited[i].coordinates);
      if (dist < minDist) {
        minDist = dist;
        nearestIdx = i;
      }
    }
    const nextStop = unvisited.splice(nearestIdx, 1)[0];
    route.push(nextStop);
    currentCoord = nextStop.coordinates;
  }

  // 2-opt refinement
  if (route.length >= 4) {
    let improved = true;
    let iter = 0;
    while (improved && iter < 50) {
      improved = false;
      iter++;
      const bestDist = computeLoopDistanceKm(route);
      for (let i = 0; i < route.length - 1; i++) {
        for (let k = i + 1; k < route.length; k++) {
          const candidate = [
            ...route.slice(0, i),
            ...route.slice(i, k + 1).reverse(),
            ...route.slice(k + 1),
          ];
          if (computeLoopDistanceKm(candidate) + 1e-6 < bestDist) {
            route.splice(0, route.length, ...candidate);
            improved = true;
          }
        }
      }
    }
  }

  return route;
}

// @desc    Generate optimized collection route from REAL urgent smart bins (baseline vs optimized)
// @route   GET /api/v1/routes/optimize
// @access  Public / Driver / Admin
exports.getOptimizedRoute = async (req, res, next) => {
  try {
    const { wardName, minFill = 75 } = req.query;
    const threshold = Math.min(100, Math.max(0, parseInt(minFill, 10) || 75));

    const binQuery = { currentFillPercent: { $gte: threshold }, isActive: true };
    if (wardName) binQuery.wardName = wardName;

    const urgentBins = await SmartBin.find(binQuery).sort({ binId: 1 });

    // Real baseline order (fixed registration/ID sequence, no fabricated demo bins)
    const rawWaypoints = urgentBins.map((b) => ({
      id: b._id,
      type: 'SMART_BIN',
      identifier: b.binId,
      name: b.name,
      wardName: b.wardName,
      coordinates: b.location.coordinates,
      fillPercent: b.currentFillPercent,
      estimatedWeightKg: b.currentWeightKg || 0,
      priority: b.currentFillPercent >= 90 ? 'CRITICAL' : 'HIGH',
    }));

    const baselineDistanceKm = computeLoopDistanceKm(rawWaypoints);
    const orderedWaypoints = solveTSP(rawWaypoints);

    let prevCoord = DEPOT_COORDINATES;
    orderedWaypoints.forEach((wp, index) => {
      const legDist = haversineDistanceKm(prevCoord, wp.coordinates);
      wp.stopSequence = index + 1;
      wp.legDistanceKm = parseFloat(legDist.toFixed(2));
      prevCoord = wp.coordinates;
    });

    const totalDistanceKm = computeLoopDistanceKm(orderedWaypoints);
    const totalTimeMinutes =
      orderedWaypoints.length > 0
        ? Math.round((totalDistanceKm / 25) * 60 + orderedWaypoints.length * 5)
        : 0;

    const savedKm = Math.max(0, baselineDistanceKm - totalDistanceKm);
    const distanceReductionPercent =
      baselineDistanceKm > 0 ? parseFloat(((savedKm / baselineDistanceKm) * 100).toFixed(1)) : 0;
    const fuelSavedLiters = parseFloat((savedKm * 0.28).toFixed(2));

    res.status(200).json({
      success: true,
      depot: {
        name: 'Srinagar Central Solid Waste Depot',
        coordinates: DEPOT_COORDINATES,
      },
      summary: {
        totalStops: orderedWaypoints.length,
        minFillThresholdPercent: threshold,
        baselineDistanceKm: parseFloat(baselineDistanceKm.toFixed(2)),
        totalDistanceKm: parseFloat(totalDistanceKm.toFixed(2)),
        distanceReductionPercent,
        estimatedDurationMinutes: totalTimeMinutes,
        fuelSavedLiters,
        isEstimate: true,
        algorithm: 'Nearest-Neighbor + 2-Opt Local Search',
        benchmarkTag: 'Simulated Path Estimate (Haversine Distance vs. Fixed ID-Order Baseline)',
      },
      manifest: orderedWaypoints,
    });
  } catch (err) {
    next(err);
  }
};
