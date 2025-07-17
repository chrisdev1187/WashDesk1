import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET(request, props) {
  const params = await props.params;
  try {
    const { queueNumber } = params;

    // Get booking details
    const bookingResult = await pool.query(
      `SELECT 
        b.*,
        c.name as customer_name,
        c.phone_number,
        v.make as vehicle_make,
        v.model as vehicle_model,
        v.license_plate
      FROM bookings b
      LEFT JOIN customers c ON b.customer_id = c.id
      LEFT JOIN vehicles v ON b.vehicle_id = v.id
      WHERE b.queue_number = $1`,
      [queueNumber]
    );

    if (bookingResult.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Booking not found"
        },
        { status: 404 }
      );
    }

    const booking = bookingResult.rows[0];

    // Get wash type details
    const washTypeResult = await pool.query(
      "SELECT * FROM wash_types WHERE id = $1",
      [booking.wash_type_id]
    );
    booking.wash_type = washTypeResult.rows[0];

    // Get additional services
    const servicesResult = await pool.query(
      `SELECT s.* FROM services s
       INNER JOIN booking_services bs ON s.id = bs.service_id
       WHERE bs.booking_id = $1`,
      [booking.id]
    );
    booking.services = servicesResult.rows;

    // Get tuckshop items
    const itemsResult = await pool.query(
      `SELECT i.*, bi.quantity FROM tuckshop_items i
       INNER JOIN booking_items bi ON i.id = bi.item_id
       WHERE bi.booking_id = $1`,
      [booking.id]
    );
    booking.items = itemsResult.rows;

    return NextResponse.json({
      success: true,
      booking
    });
  } catch (error) {
    console.error("Error fetching booking by queue number:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch booking"
      },
      { status: 500 }
    );
  }
} 