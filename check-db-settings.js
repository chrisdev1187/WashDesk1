const { query } = require('./src/lib/db');

async function checkCompanySettings() {
  try {
    console.log('Attempting to query company_settings...');
    const { rows } = await query('SELECT * FROM company_settings');
    if (rows.length > 0) {
      console.log('Company Settings found:', rows);
    } else {
      console.log('No company settings found in the database.');
    }
  } catch (error) {
    console.error('Error checking company settings:', error);
  }
}

checkCompanySettings(); 