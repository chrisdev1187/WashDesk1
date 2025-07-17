import { NextResponse } from "next/server";
import { query, run, get } from "@/lib/db";
import { faker } from "@faker-js/faker";

export async function POST(request) {
  try {
    const { count } = await request.json();
    const numBookings = Math.min(Math.max(parseInt(count) || 5, 1), 100);

    const { rows: washTypes } = await query("SELECT id, name FROM wash_types");
    const { rows: vehicleSizes } = await query("SELECT id, name FROM vehicle_sizes");

    if (washTypes.length === 0) {
      return NextResponse.json({ success: false, error: "No wash types found in the database. Please add some first." }, { status: 400 });
    }
    if (vehicleSizes.length === 0) {
      return NextResponse.json({ success: false, error: "No vehicle sizes found in the database. Please add some first." }, { status: 400 });
    }

    const { rows: queueResult } = await query(`
      SELECT COALESCE(MAX(queue_position), 0) as max_position 
      FROM bookings 
      WHERE created_at >= date('now')
        AND created_at < date('now', '+1 day')
    `);
    let nextQueuePosition = queueResult[0].max_position + 1;

    for (let i = 0; i < numBookings; i++) {
      const phoneNumber = `0${faker.number.int({ min: 6, max: 8 })}${faker.string.numeric(7)}`;
      
      // Create client
      const clientResult = await run(
        `INSERT INTO clients (name, phone_number, marketing_consent, booking_count) VALUES (?, ?, ?, ?)`,
        [faker.person.fullName(), phoneNumber, faker.datatype.boolean() ? 1 : 0, 1]
      );
      const clientId = clientResult.lastID;

      // Select a random vehicle size and find its ID
      const randomVehicleSize = faker.helpers.arrayElement(vehicleSizes);
      const vehicleSizeId = randomVehicleSize.id;

      // Create vehicle
      const vehicleResult = await run(
        `INSERT INTO vehicles (client_id, vehicle_size_id, description, make, model, color, license_plate) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          clientId,
          vehicleSizeId,
          faker.vehicle.vehicle(),
          faker.vehicle.manufacturer(),
          faker.vehicle.model(),
          faker.vehicle.color(),
          faker.vehicle.type().substring(0, 3).toUpperCase() + faker.string.alphanumeric(3).toUpperCase() + 'ZN'
        ]
      );
      const vehicleId = vehicleResult.lastID;

      const washType = faker.helpers.arrayElement(washTypes);

      // Get the price based on selected wash type and vehicle size
      let price = 0;
      const washPriceResult = await get(
          'SELECT price FROM wash_type_vehicle_prices WHERE wash_type_id = ? AND vehicle_size_id = ?',
          [washType.id, vehicleSizeId]
      );
      if (washPriceResult) {
          price = washPriceResult.price;
      } else {
          console.warn(`No price found for wash_type_id ${washType.id} and vehicle_size_id ${vehicleSizeId}. Using default price of 0.`);
      }
      
      const currentQueuePosition = nextQueuePosition++;
      
      // Create booking
      const bookingResult = await run(
        `INSERT INTO bookings (
          client_id, vehicle_id, total_price, payment_method,
          staff_notes, queue_position, status, is_sale, tyre_polish, booking_date
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          clientId,
          vehicleId,
          price,
          faker.helpers.arrayElement(["Cash", "Card"]),
          faker.datatype.boolean() ? faker.lorem.sentence() : null,
          currentQueuePosition,
          "waiting",
          0,
          faker.datatype.boolean() ? 1 : 0,
          new Date().toISOString(),
        ]
      );
      const bookingId = bookingResult.lastID;

      // Insert into booking_items for the wash type
      await run(
        `INSERT INTO booking_items (booking_id, item_id, item_type, quantity, price_at_booking) VALUES (?, ?, ?, ?, ?)`,
        [bookingId, washType.id, 'wash', 1, price]
      );
    }

    return NextResponse.json({
      success: true,
      count: numBookings,
      message: `Successfully created ${numBookings} test bookings`,
    });
  } catch (error) {
    console.error("Error creating test bookings:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create test bookings", details: error.message },
      { status: 500 }
    );
  }
} 