import { NextResponse } from "next/server";
import { get, all } from '@/lib/db';

export async function POST(request) {
  try {
    const { bookingId } = await request.json();

    if (!bookingId) {
      return NextResponse.json(
        { error: "Booking ID is required" },
        { status: 400 }
      );
    }

    // Get company settings - assuming company_settings table has a single row with ID 1
    const companySettings = await get('SELECT * FROM company_settings WHERE id = 1');

    // Get booking details with client, vehicle, and primary service (wash or valet)
    const booking = await get(
      `SELECT 
        b.id,
        b.client_id,
        b.vehicle_id,
        b.payment_method,
        b.staff_notes,
        b.status,
        b.queue_position,
        b.booking_date,
        b.pickup_location,
        b.dropoff_location,
        b.user_id,
        b.is_sale,
        b.total_price,
        b.created_at,
        b.updated_at,
        b.loyalty_points_earned,
        b.free_wash_redeemed,
        c.name as client_name,
        c.phone_number as client_phone,
        c.email as client_email,
        c.address as client_address,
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
      LEFT JOIN vehicle_sizes vs ON v.vehicle_size_id = vs.id
      WHERE b.id = ?`,
      [bookingId]
    );

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      );
    }

    // Get all items associated with the booking
    const items = await all(`
      SELECT
        bi.item_id,
        bi.item_type,
        bi.quantity,
        bi.price_at_booking,
        CASE bi.item_type
          WHEN 'wash' THEN wt.name
          WHEN 'valet' THEN vs.name
          WHEN 'additional_service' THEN ads.name
          WHEN 'tuckshop_item' THEN ti.name
          ELSE NULL
        END as item_name,
        CASE bi.item_type
          WHEN 'wash' THEN (SELECT wtvp.price FROM wash_type_vehicle_prices wtvp WHERE wtvp.wash_type_id = wt.id AND wtvp.vehicle_size_id = v.vehicle_size_id)
          WHEN 'valet' THEN (SELECT vsvp.price FROM valet_service_vehicle_prices vsvp WHERE vsvp.valet_service_id = vs.id AND vsvp.vehicle_size_id = v.vehicle_size_id)
          WHEN 'additional_service' THEN ads.price
          WHEN 'tuckshop_item' THEN ti.price
          ELSE NULL
        END as item_price_for_size
      FROM booking_items bi
      LEFT JOIN wash_types wt ON bi.item_id = wt.id AND bi.item_type = 'wash'
      LEFT JOIN valet_services vs ON bi.item_id = vs.id AND bi.item_type = 'valet'
      LEFT JOIN additional_services ads ON bi.item_id = ads.id AND bi.item_type = 'additional_service'
      LEFT JOIN tuckshop_items ti ON bi.item_id = ti.id AND bi.item_type = 'tuckshop_item'
      LEFT JOIN vehicles v ON b.vehicle_id = v.id
      WHERE bi.booking_id = ?
    `, [bookingId]);

    // Group items for easier consumption in the frontend
    const washType = items.find(item => item.item_type === 'wash');
    const valetService = items.find(item => item.item_type === 'valet');
    const additionalServices = items.filter(item => item.item_type === 'additional_service');
    const tuckshopItems = items.filter(item => item.item_type === 'tuckshop_item');

    const finalBookingDetails = {
      ...booking,
      wash_type: washType,
      valet_service: valetService,
      additional_services: additionalServices,
      tuckshop_items: tuckshopItems,
    };

    return NextResponse.json({
      success: true,
      booking: finalBookingDetails,
      company_settings: companySettings
    });
  } catch (error) {
    console.error("Error fetching booking details:", error.message, error.stack);
    return NextResponse.json(
      { success: false, error: "Failed to fetch booking details", details: error.message, stack: error.stack },
      { status: 500 }
    );
  }
} 