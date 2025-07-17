import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
  try {
    const { rows: valetBookings } = await query(`
      SELECT
        b.id,
        b.client_id,
        b.vehicle_id,
        b.payment_method,
        b.staff_notes,
        b.status,
        b.queue_position,
        b.booking_date,
        b.is_sale,
        b.is_valet,
        b.total_price,
        b.tyre_polish,
        b.created_at,
        b.updated_at,
        c.name as client_name,
        c.phone_number as client_phone,
        c.email as client_email,
        v.license_plate as vehicle_license_plate,
        v.make as vehicle_make,
        v.model as vehicle_model,
        v.color as vehicle_color,
        v.year as vehicle_year,
        v.description as vehicle_description,
        vs.name as vehicle_size_name,
        val_s.name as valet_type_name
      FROM bookings b
      LEFT JOIN clients c ON b.client_id = c.id
      LEFT JOIN vehicles v ON b.vehicle_id = v.id
      LEFT JOIN vehicle_sizes vs ON v.vehicle_size_id = vs.id
      LEFT JOIN booking_items bi ON b.id = bi.booking_id AND bi.item_type = 'valet'
      LEFT JOIN valet_services val_s ON bi.item_id = val_s.id
      WHERE b.is_valet = 1
    `);

    return NextResponse.json({ success: true, bookings: valetBookings });
  } catch (error) {
    console.error("Error fetching valet bookings:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch valet bookings", details: error.message },
      { status: 500 }
    );
  }
} 