import { run } from "@/lib/db";
import { NextResponse } from "next/server";

export async function PUT(request) {
  try {
    const body = await request.json();
    // console.log('Received body for updateCompanySettings:', body);
    const {
      company_name,
      company_phone,
      company_email,
      operating_hours,
      vat_rate,
      include_vat_on_booking,
      booking_form_fields,
      receipt_fields,
      loyalty_program_enabled,
      address,
      currency_symbol,
    } = body;

    // Convert boolean to integer for SQLite
    const loyaltyProgramEnabledInt = loyalty_program_enabled ? 1 : 0;

    const sql = `
      UPDATE company_settings SET
        company_name = ?,
        company_phone = ?,
        company_email = ?,
        operating_hours = ?,
        vat_rate = ?,
        include_vat_on_booking = ?,
        booking_form_fields = ?,
        receipt_fields = ?,
        loyalty_program_enabled = ?,
        address = ?,
        currency_symbol = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = 1
    `;

    const values = [
      company_name,
      company_phone,
      company_email,
      operating_hours,
      vat_rate,
      include_vat_on_booking ? 1 : 0,
      JSON.stringify(booking_form_fields),
      JSON.stringify(receipt_fields),
      loyaltyProgramEnabledInt,
      address,
      currency_symbol,
    ];

    // console.log('SQL query for updateCompanySettings:', sql);
    // console.log('Values for updateCompanySettings:', values);

    const result = await run(sql, values);

    if (result.changes === 0) {
        return NextResponse.json({ success: false, message: "Company settings not found or no changes made." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Company settings updated successfully",
    });
  } catch (error) {
    console.error("Error updating company settings:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update company settings", details: error.message },
      { status: 500 }
    );
  }
} 