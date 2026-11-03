/**
 * Clean Demo Data Script for Clear Waste (waste_management_db)
 * Removes simulated and demo records while preserving root Super Admin.
 */

const path = require('path');
const dotenv = require(path.join(__dirname, '..', 'backend', 'node_modules', 'dotenv'));
const mongoose = require(path.join(__dirname, '..', 'backend', 'node_modules', 'mongoose'));

dotenv.config({ path: path.join(__dirname, '..', 'backend', '.env') });

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('ERROR: MONGODB_URI not found in backend/.env');
  process.exit(1);
}

// User accounts to preserve (user's real super admin)
const PRESERVED_EMAILS = ['faysalwani9086@gmail.com'];

async function cleanDemoData() {
  console.log('[Cleanup] Connecting to MongoDB...');
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  console.log('[Cleanup] Connected to database:', db.databaseName);

  const collectionsToClear = [
    'collectionrequests',
    'collectionruns',
    'collectionschedules',
    'compostactivities',
    'dumpingreports',
    'ecocredittransactions',
    'notifications',
    'orders',
    'pendingregistrations',
    'products',
    'recyclerdirectories',
    'resourcelistings',
    'sensorreadings',
    'smartbinalerts',
    'smartbins',
    'vehiclelocations',
    'vehicles',
    'auditlogs',
  ];

  console.log('\n===========================================');
  console.log('--- CLEANING DEMO DATA COLLECTIONS ---');
  console.log('===========================================');
  const report = {};

  for (const collName of collectionsToClear) {
    try {
      const coll = db.collection(collName);
      const countBefore = await coll.countDocuments();
      if (countBefore > 0) {
        const result = await coll.deleteMany({});
        report[collName] = { before: countBefore, deleted: result.deletedCount, after: 0 };
        console.log(`✓ ${collName}: Deleted ${result.deletedCount} demo records (was ${countBefore}) -> 0`);
      } else {
        report[collName] = { before: 0, deleted: 0, after: 0 };
        console.log(`- ${collName}: Already 0 records`);
      }
    } catch (err) {
      console.error(`✗ Error clearing ${collName}:`, err.message);
    }
  }

  // Clean demo users but preserve real super admin
  console.log('\n--- CLEANING DEMO USERS ---');
  try {
    const usersColl = db.collection('users');
    const totalUsersBefore = await usersColl.countDocuments();
    const demoUsersToDelete = await usersColl.find({ email: { $nin: PRESERVED_EMAILS } }).toArray();
    console.log(`Found ${demoUsersToDelete.length} demo users to remove:`);
    demoUsersToDelete.forEach(u => console.log(`  - ${u.email} (${u.role})`));

    const deleteResult = await usersColl.deleteMany({ email: { $nin: PRESERVED_EMAILS } });
    console.log(`✓ Deleted ${deleteResult.deletedCount} demo users.`);

    // Reset any demo points or test data on preserved super admin
    await usersColl.updateOne(
      { email: 'faysalwani9086@gmail.com' },
      { $set: { ecoCredits: 0 } }
    );
    const usersAfter = await usersColl.countDocuments();
    report['users'] = { before: totalUsersBefore, deleted: deleteResult.deletedCount, after: usersAfter };
    console.log(`✓ Preserved root super admin (${PRESERVED_EMAILS.join(', ')}). Remaining users: ${usersAfter}`);
  } catch (err) {
    console.error('✗ Error cleaning users:', err.message);
  }

  // Confirm systemsettings preserved
  const settingsColl = db.collection('systemsettings');
  const settingsCount = await settingsColl.countDocuments();
  report['systemsettings'] = { before: settingsCount, deleted: 0, after: settingsCount };
  console.log(`✓ System Settings preserved: ${settingsCount} document`);

  console.log('\n===========================================');
  console.log('✅ DEMO DATA CLEANUP COMPLETED SUCCESSFULLY');
  console.log('Summary report:');
  console.table(report);
  console.log('===========================================\n');

  await mongoose.disconnect();
}

cleanDemoData().catch((err) => {
  console.error('Fatal cleanup error:', err);
  process.exit(1);
});
