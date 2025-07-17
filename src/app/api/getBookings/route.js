import { NextResponse } from "next/server";
import { query } from "@/lib/db"; // Assuming @/lib/db is correctly configured alias

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');

    let queryString = `SELECT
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
        b.is_valet,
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
        vs.name as vehicle_size_name
      FROM bookings b
      LEFT JOIN clients c ON b.client_id = c.id
      LEFT JOIN vehicles v ON b.vehicle_id = v.id
      LEFT JOIN vehicle_sizes vs ON v.vehicle_size_id = vs.id`;
    
    const queryParams = [];

    if (date) {
      queryString += ` WHERE DATE(b.booking_date) = ?`;
      queryParams.push(date);
    }

    queryString += ` ORDER BY b.booking_date DESC, b.queue_position ASC`;

    const { rows: bookings } = await query(queryString, queryParams);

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
      }
    }

    return NextResponse.json({
      success: true,
      bookings
    });
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch bookings",
        details: error.message
      },
      { status: 500 }
    );
  }
} 