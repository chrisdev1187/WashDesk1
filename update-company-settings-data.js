const { run } = require('./src/lib/db');

async function updateCompanySettingsData() {
  try {
    console.log('Attempting to update company_settings table...');

    const updateResult = await run(
      `UPDATE company_settings SET
         receipt_fields = ?,
         booking_form_fields = ?
       WHERE id = 1`,
      [JSON.stringify({}), JSON.stringify({})]
    );

    if (updateResult.changes > 0) {
      console.log('Successfully updated receipt_fields and booking_form_fields in company_settings to empty JSON objects.');
    } else {
      console.log('No changes made to company_settings. It might not exist or already has valid data.');
    }
  } catch (error) {
    console.error('Error updating company_settings data:', error);
  } finally {
    // It's good practice to close the database connection if it's not handled by the main application lifecycle
    // In this case, db.js exports a singleton, so it might not be strictly necessary, but for a standalone script, it's good.
    // process.exit(); // Consider if you need to explicitly exit after this script runs
  }
}

updateCompanySettingsData(); 