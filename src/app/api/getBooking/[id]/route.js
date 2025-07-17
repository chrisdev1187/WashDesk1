import { NextResponse } from "next/server";
import { query, get } from "@/lib/db";

export async function GET(request, { params }) {
  try {
    const { id } = params;
    console.log(`Fetching booking with ID: ${id}`);

    if (!id) {
      return NextResponse.json({ success: false, error: "Booking ID is required." }, { status: 400 });
    }

    const { rows: bookingRows } = await query(`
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
        c.email as client_email,
        v.license_plate as vehicle_license_plate,
        v.make as vehicle_make,
        v.model as vehicle_model,
        v.color as vehicle_color,
        v.year as vehicle_year,
        v.description as vehicle_description,
        vs.name as vehicle_size_name,
        cs.vat_rate,
        cs.include_vat_on_booking
      FROM bookings b
      LEFT JOIN clients c ON b.client_id = c.id
      LEFT JOIN vehicles v ON b.vehicle_id = v.id
      LEFT JOIN vehicle_sizes vs ON v.vehicle_size_id = vs.id
      LEFT JOIN company_settings cs ON cs.id = 1
      WHERE b.id = ?
    `, [id]);

    if (bookingRows.length === 0) {
      return NextResponse.json({ success: false, error: "Booking not found." }, { status: 404 });
    }

    const booking = bookingRows[0];

    const { rows: items } = await query(`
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
      WHERE bi.booking_id = ?
    `, [id]);

    booking.items = items;

    // Calculate VAT if applicable
    if (booking.include_vat_on_booking) {
      booking.vat_amount = booking.total_price * (booking.vat_rate / 100);
      booking.total_price_inc_vat = booking.total_price + booking.vat_amount;
    } else {
      booking.vat_amount = 0;
      booking.total_price_inc_vat = booking.total_price;
    }

    console.log("Successfully fetched booking:", booking);
    return NextResponse.json({ success: true, booking });

  } catch (error) {
    console.error(`Error fetching booking with ID ${params.id}:`, error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch booking details",
        details: error.message,
      },
      { status: 500 }
    );
  }
}