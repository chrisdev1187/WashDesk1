import { NextResponse } from "next/server";
import { query, run, get } from '../../../lib/db';

export async function POST(request) {
  try {
    const {
      client_name,
      phone_number,
      marketing_consent = false,
      vehicle_details = {},
      valet_service_id,
      booking_date,
      payment_method,
      staff_notes,
    } = await request.json();

    // Input Validation
    if (!client_name || !phone_number || !valet_service_id || !booking_date || !payment_method) {
      return NextResponse.json({ success: false, message: "Missing required fields: client_name, phone_number, valet_service_id, booking_date, payment_method." }, { status: 400 });
    }

    // 1. Find or create client
    let clientId;
    const existingClient = await get(
      "SELECT id, name, phone_number, marketing_consent, booking_count FROM clients WHERE phone_number = ?",
      [phone_number]
    );

    if (existingClient) {
      clientId = existingClient.id;
      const newBookingCount = (existingClient.booking_count || 0) + 1;
      await run(
        'UPDATE clients SET name = ?, marketing_consent = ?, booking_count = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [client_name, marketing_consent ? 1 : 0, newBookingCount, clientId]
      );
    } else {
      const newClientResult = await run(
        'INSERT INTO clients (name, phone_number, marketing_consent, booking_count) VALUES (?, ?, ?, ?)',
        [client_name, phone_number, marketing_consent ? 1 : 0, 1]
      );
      clientId = newClientResult.lastID;
    }

    // 2. Handle vehicle (create if new, update if existing and provided)
    let vehicleId = null;
    if (Object.keys(vehicle_details).length > 0) {
      const {
        license_plate,
        make,
        model,
        color,
        year,
        description,
        vehicle_size_id
      } = vehicle_details;

      let existingVehicle = null;
      if (license_plate) {
        existingVehicle = await get(
          "SELECT id FROM vehicles WHERE license_plate = ? AND client_id = ?",
          [license_plate, clientId]
        );
      }

      if (existingVehicle) {
        vehicleId = existingVehicle.id;
        await run(
          `UPDATE vehicles SET
            make = COALESCE(?, make),
            model = COALESCE(?, model),
            color = COALESCE(?, color),
            year = COALESCE(?, year),
            description = COALESCE(?, description),
            vehicle_size_id = COALESCE(?, vehicle_size_id),
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?`,
          [
            make || null,
            model || null,
            color || null,
            year || null,
            description || null,
            vehicle_size_id || null,
            vehicleId,
          ]
        );
      } else {
        const newVehicleResult = await run(
          `INSERT INTO vehicles (
            client_id,
            license_plate,
            make,
            model,
            color,
            year,
            description,
            vehicle_size_id
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            clientId,
            license_plate || null,
            make || null,
            model || null,
            color || null,
            year || null,
            description || null,
            vehicle_size_id || null,
          ]
        );
        vehicleId = newVehicleResult.lastID;
      }
    }

    // 3. Get the price of the valet service based on vehicle size
    let valetServicePrice = 0;
    if (valet_service_id && vehicle_details.vehicle_size_id) {
        const valetPriceResult = await get(
            'SELECT price FROM valet_service_vehicle_prices WHERE valet_service_id = ? AND vehicle_size_id = ?',
            [valet_service_id, vehicle_details.vehicle_size_id]
        );
        if (valetPriceResult) {
            valetServicePrice = valetPriceResult.price;
        } else {
            console.warn(`No price found for valet_service_id ${valet_service_id} and vehicle_size_id ${vehicle_details.vehicle_size_id}. Using default price of 0.`);
        }
    } else if (valet_service_id) {
        // Fallback for valet service price if vehicle size is not provided but valet service is
        const valetServiceBasePrice = await get(
            'SELECT MIN(price) as price FROM valet_service_vehicle_prices WHERE valet_service_id = ?',
            [valet_service_id]
        );
        if (valetServiceBasePrice) {
            valetServicePrice = valetServiceBasePrice.price;
        } else {
            console.warn(`No base price found for valet_service_id ${valet_service_id}. Using default price of 0.`);
        }
    }

    // 4. Create the booking in the bookings table
    const bookingResult = await run(
      `INSERT INTO bookings (
        client_id,
        vehicle_id,
        booking_date,
        total_price,
        payment_method,
        staff_notes,
        status,
        is_sale -- Valet bookings are not sales
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        clientId,
        vehicleId,
        booking_date,
        valetServicePrice, // Total price for the booking based on the valet service
        payment_method,
        staff_notes || null,
        "pending", // initial status for valet booking
        0, // is_sale: 0 for service bookings
      ]
    );

    const newBookingId = bookingResult.lastID;

    // 5. Add the valet service to booking_items
    await run(
      `INSERT INTO booking_items (
        booking_id,
        item_id,
        item_type,
        quantity,
        price_at_booking
      ) VALUES (?, ?, ?, ?, ?)`,
      [
        newBookingId,
        valet_service_id,
        "valet",
        1, // Assuming quantity is 1 for a single valet service
        valetServicePrice,
      ]
    );

    return NextResponse.json({
      success: true,
      bookingId: newBookingId,
    });
  } catch (error) {
    console.error("Error creating valet booking:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create valet booking",
        details: error.message,
        stack: error.stack,
      },
      { status: 500 }
    );
  }
} 