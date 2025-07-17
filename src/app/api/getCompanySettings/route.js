import { query, run } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const { rows } = await query("SELECT * FROM company_settings LIMIT 1");
    const settings = rows[0];

    if (!settings) {
      return NextResponse.json({ success: false, message: "Company settings not found" }, { status: 404 });
    }

    // The `receipt_fields` and `booking_form_fields` are stored as JSON strings.
    // Parse them before sending to the frontend.
    if (settings.receipt_fields) {
      try {
        settings.receipt_fields = JSON.parse(settings.receipt_fields);
      } catch (e) {
        console.error("Error parsing receipt_fields:", e);
        settings.receipt_fields = {}; // Default to empty object on parse error
      }
    }
    if (settings.booking_form_fields) {
      try {
        settings.booking_form_fields = JSON.parse(settings.booking_form_fields);
      } catch (e) {
        console.error("Error parsing booking_form_fields:", e);
        settings.booking_form_fields = {}; // Default to empty object on parse error
      }
    }
    // console.log('Raw receipt_fields from DB:', settings.receipt_fields);
    // console.log('Raw booking_form_fields from DB:', settings.booking_form_fields);

    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    console.error('Error fetching company settings:', error);
    return NextResponse.json({ success: false, message: 'Error fetching company settings', error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const { company_name, address, company_email, company_phone, booking_form_fields, receipt_fields, loyalty_program_enabled, vat_rate, show_logo_on_receipt, show_vat_on_receipt, receipt_modal_size, include_vat_on_booking, logo_url, operating_hours } = await req.json();

    const result = await run(
      'UPDATE company_settings SET company_name = ?, address = ?, company_email = ?, company_phone = ?, booking_form_fields = ?, receipt_fields = ?, loyalty_program_enabled = ?, vat_rate = ?, show_logo_on_receipt = ?, show_vat_on_receipt = ?, receipt_modal_size = ?, include_vat_on_booking = ?, logo_url = ?, operating_hours = ? WHERE id = 1',
      [company_name, address, company_email, company_phone, JSON.stringify(booking_form_fields), JSON.stringify(receipt_fields), loyalty_program_enabled ? 1 : 0, vat_rate, show_logo_on_receipt ? 1 : 0, show_vat_on_receipt ? 1 : 0, receipt_modal_size, include_vat_on_booking ? 1 : 0, logo_url, operating_hours]
    );
    
    if (result.changes === 0) {
      return NextResponse.json({ success: false, message: 'Company settings not found or no changes made.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: 'Company settings updated successfully' });
  } catch (error) {
    console.error('Error updating company settings:', error);
    return NextResponse.json({ success: false, message: 'Error updating company settings', error: error.message }, { status: 500 });
  }
} 