import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import fs from 'fs';
import path from 'path';
import { createObjectCsvWriter } from 'csv-writer';

export async function POST(req) {
  try {
    const { startDate, endDate } = await req.json();

    // Get all bookings for the period with client and vehicle details
    const { rows: bookings } = await query(
      `SELECT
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
      LEFT JOIN vehicle_sizes vs ON v.vehicle_size_id = vs.id
      WHERE DATE(b.booking_date) BETWEEN $1 AND $2
      ORDER BY b.booking_date ASC, b.created_at ASC`,
      [startDate, endDate]
    );

    // Fetch all associated items for each booking
    for (const booking of bookings) {
      const { rows: items } = await query(`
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
          END as item_name
        FROM booking_items bi
        LEFT JOIN wash_types wt ON bi.item_id = wt.id AND bi.item_type = 'wash'
        LEFT JOIN valet_services vs ON bi.item_id = vs.id AND bi.item_type = 'valet'
        LEFT JOIN additional_services ads ON bi.item_id = ads.id AND bi.item_type = 'additional_service'
        LEFT JOIN tuckshop_items ti ON bi.item_id = ti.id AND bi.item_type = 'tuckshop_item'
        WHERE bi.booking_id = $1
      `, [booking.id]);
      booking.items = items;

      // Format items into readable strings for CSV
      booking.wash_services = booking.items
        .filter(item => item.item_type === 'wash')
        .map(item => `${item.item_name} (${item.price_at_booking})`)
        .join(', ');

      booking.valet_services = booking.items
        .filter(item => item.item_type === 'valet')
        .map(item => `${item.item_name} (${item.price_at_booking})`)
        .join(', ');

      booking.additional_services = booking.items
        .filter(item => item.item_type === 'additional_service')
        .map(item => `${item.item_name} (${item.price_at_booking} x ${item.quantity})`)
        .join(', ');

      booking.tuckshop_items = booking.items
        .filter(item => item.item_type === 'tuckshop_item')
        .map(item => `${item.item_name} (${item.price_at_booking} x ${item.quantity})`)
        .join(', ');

      // Ensure total_amount is available and correctly formatted
      booking.total_amount = booking.total_price.toFixed(2);
    }

    // Create data directory if it doesn't exist
    const dataDir = path.join(process.cwd(), 'data', 'bookings');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    // Generate filename with date range
    const filename = `bookings_${startDate}_to_${endDate}.csv`;
    const filePath = path.join(dataDir, filename);

    // Create CSV writer
    const csvWriter = createObjectCsvWriter({
      path: filePath,
      header: [
        { id: 'id', title: 'Booking ID' },
        { id: 'queue_position', title: 'Queue Position' },
        { id: 'client_name', title: 'Client Name' },
        { id: 'client_phone', title: 'Phone Number' },
        { id: 'client_email', title: 'Email' },
        { id: 'vehicle_license_plate', title: 'License Plate' },
        { id: 'vehicle_make', title: 'Vehicle Make' },
        { id: 'vehicle_model', title: 'Vehicle Model' },
        { id: 'vehicle_color', title: 'Vehicle Color' },
        { id: 'vehicle_year', title: 'Vehicle Year' },
        { id: 'vehicle_size_name', title: 'Vehicle Size' },
        { id: 'vehicle_description', title: 'Vehicle Description' },
        { id: 'wash_services', title: 'Wash Services' },
        { id: 'valet_services', title: 'Valet Services' },
        { id: 'additional_services', title: 'Additional Services' },
        { id: 'tuckshop_items', title: 'Tuckshop Items' },
        { id: 'total_amount', title: 'Total Amount' },
        { id: 'payment_method', title: 'Payment Method' },
        { id: 'status', title: 'Status' },
        { id: 'is_sale', title: 'Is Sale' },
        { id: 'is_valet', title: 'Is Valet' },
        { id: 'booking_date', title: 'Booking Date' },
        { id: 'pickup_location', title: 'Pickup Location' },
        { id: 'dropoff_location', title: 'Dropoff Location' },
        { id: 'staff_notes', title: 'Staff Notes' },
        { id: 'created_at', title: 'Created At' },
        { id: 'updated_at', title: 'Updated At' }
      ]
    });

    // Write data to CSV
    await csvWriter.writeRecords(bookings);

    return NextResponse.json({
      success: true,
      message: 'Cash-up report generated successfully',
      filename: filename
    });

  } catch (error) {
    console.error('Error generating cash-up report:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to generate cash-up report',
      details: error.message
    }, { status: 500 });
  }
} 