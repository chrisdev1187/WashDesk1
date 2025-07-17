import { NextResponse } from 'next/server';
import { query } from '../../../lib/db';

export async function GET() {
  return handler();
}

export async function POST() {
  return handler();
}

async function handler() {
  try {
    // Get all bookings for today with their client, vehicle, and size details
    const { rows: bookings } = await query(`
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
        b.total_price,
        b.tyre_polish,
        b.created_at,
        b.updated_at,
        c.name as client_name,
        c.phone_number as client_phone,
        v.license_plate as vehicle_license_plate,
        v.make as vehicle_make,
        v.model as vehicle_model,
        v.color as vehicle_color,
        v.year as vehicle_year,
        v.description as vehicle_description,
        v.vehicle_size_id as booked_vehicle_size_id,
        vs.name as vehicle_size_name
      FROM bookings b
      LEFT JOIN clients c ON b.client_id = c.id
      LEFT JOIN vehicles v ON b.vehicle_id = v.id
      LEFT JOIN vehicle_sizes vs ON v.vehicle_size_id = vs.id
      WHERE DATE(b.booking_date) >= DATE('now', 'localtime')
        AND DATE(b.booking_date) < DATE('now', 'localtime', '+1 day')
        AND b.is_sale = 0 -- Only show service bookings in the queue
      ORDER BY b.queue_position ASC, b.created_at ASC
    `);

    // Optimize: Fetch all associated booking items in one go
    if (bookings.length > 0) {
      const bookingIds = bookings.map(booking => booking.id);
      const { rows: allItems } = await query(`
        SELECT
          bi.booking_id,
          bi.item_id,
          bi.item_type,
          bi.quantity,
          bi.price_at_booking as item_unit_price,
          CASE bi.item_type
            WHEN 'wash' THEN wt.name
            WHEN 'valet' THEN vs.name
            WHEN 'additional_service' THEN ads.name
            WHEN 'tuckshop_item' THEN ti.name
            ELSE NULL
          END as item_name
        FROM booking_items bi
        LEFT JOIN wash_types wt ON bi.item_id = wt.id AND bi.item_type = 'wash'
        LEFT JOIN valet_services vs ON bi.item_id = vs.id AND bi.item_type = 'valet'
        LEFT JOIN additional_services ads ON bi.item_id = ads.id AND bi.item_type = 'additional_service'
        LEFT JOIN tuckshop_items ti ON bi.item_id = ti.id AND bi.item_type = 'tuckshop_item'
        WHERE bi.booking_id IN (${bookingIds.map(() => '?').join(',')})
      `, bookingIds);

      // Map items to their respective bookings
      const itemsMap = new Map();
      for (const item of allItems) {
        if (!itemsMap.has(item.booking_id)) {
          itemsMap.set(item.booking_id, []);
        }
        itemsMap.get(item.booking_id).push(item);
      }

      for (const booking of bookings) {
        booking.items = itemsMap.get(booking.id) || [];
        // Determine the primary service (Wash or Valet) for display purposes if needed
        booking.primaryService = booking.items.find(item => item.item_type === 'wash' || item.item_type === 'valet');
      }
    }

    return NextResponse.json({
      success: true,
      queueData: bookings
    });
  } catch (error) {
    console.error("Error retrieving queue data:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to retrieve queue data",
        details: error.message
      },
      { status: 500 }
    );
  }
} 