/**
 * Demo Data Seeding Disabled
 * -----------------------------------------------------------------------------
 * Clear Waste enforces a Zero Demo Data / Zero Demo Logins policy.
 * Fake accounts, passwords, bins, vehicles, listings, and sample readings
 * are intentionally NOT seeded.
 *
 * To initialize the real system:
 *   1. Configure MONGODB_URI, JWT_SECRET, and SUPER_ADMIN_EMAIL in backend/.env.
 *   2. Start the backend server (`npm run dev:backend`). The bootstrap utility
 *      ensures your configured SUPER_ADMIN_EMAIL exists with role SUPER_ADMIN.
 *   3. Create real citizen accounts via /register (OTP-verified).
 *   4. Provision real smart bins, drivers, schedules, recyclers, and rewards
 *      from the Admin Operations Hub.
 */
console.log('==============================================================');
console.log('[Seeder] Demo data seeding is disabled in Clear Waste.');
console.log('[Seeder] Configure SUPER_ADMIN_EMAIL in .env and start the');
console.log('[Seeder] server to bootstrap your real Super Admin account.');
console.log('==============================================================');
process.exit(0);
