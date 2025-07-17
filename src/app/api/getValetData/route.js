import { NextResponse } from "next/server";
import { query } from "@/lib/db"; // Assuming pool is now query from db.js

export async function GET() {
  return handler();
}

export async function POST() {
  return handler();
}

async function handler() {
  try {
    const { rows: valetBookings } = await query(`
      SELECT
        b.id,
        b.payment_method,
        b.staff_notes,
        b.status,
        b.queue_position,
        b.booking_date,
        b.pickup_location,
        b.dropoff_location,
        b.user_id,
        b.is_sale,
        b.is_valet,
        b.total_price,
        b.created_at,
        b.updated_at,
        c.name as client_name,
        c.phone as client_phone,
        v.license_plate as vehicle_license_plate,
        v.make as vehicle_make,
        v.model as vehicle_model,
        v.color as vehicle_color,
        v.year as vehicle_year,
        v.description as vehicle_description,
        v.vehicle_size_id,
        vs.name as vehicle_size_name
      FROM bookings b
      LEFT JOIN clients c ON b.client_id = c.id
      LEFT JOIN vehicles v ON b.vehicle_id = v.id
      LEFT JOIN vehicle_sizes vs ON v.vehicle_size_id = vs.id
      WHERE b.is_valet = 1
      ORDER BY b.booking_date ASC, b.created_at ASC
    `);

    // Get all associated items (specifically valet services) for each valet booking
    for (const booking of valetBookings) {
      const { rows: items } = await query(`
        SELECT
          bi.item_id,
          bi.item_type,
          bi.quantity,
          bi.price_at_booking,
          vs.name as item_name,
          vsvp.price as item_unit_price
        FROM booking_items bi
        LEFT JOIN valet_services vs ON bi.item_id = vs.id AND bi.item_type = 'valet'
        LEFT JOIN valet_service_vehicle_prices vsvp ON bi.item_id = vsvp.valet_service_id AND booking.vehicle_size_id = vsvp.vehicle_size_id AND bi.item_type = 'valet'
        WHERE bi.booking_id = ? AND bi.item_type = 'valet'
      `, [booking.id]);
      booking.valet_services = items; // Store valet specific items under a new key
    }

    return NextResponse.json({
      success: true,
      valetData: valetBookings,
    });
  } catch (error) {
    console.error("Error fetching valet data:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch valet data",
        details: error.message,
      },
      { status: 500 }
    );
  }
} 