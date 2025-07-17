import { run } from "../../../../src/lib/db";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { name, display_order, vehicle_prices } = await req.json();

    if (!name || display_order === undefined || !Array.isArray(vehicle_prices) || vehicle_prices.length === 0) {
      return NextResponse.json({ message: 'Name, display order, and vehicle prices are required.' }, { status: 400 });
    }

    // Insert into wash_types table
    const washTypeResult = await run(
      'INSERT INTO wash_types (name, display_order) VALUES (?, ?)',
      [name, display_order]
    );
    const washTypeId = washTypeResult.lastID;

    // Insert into wash_type_vehicle_prices table
    for (const vp of vehicle_prices) {
      if (vp.vehicle_size_id === undefined || vp.price === undefined) {
        console.warn(`Skipping invalid vehicle price entry: ${JSON.stringify(vp)}`);
        continue;
      }
      await run(
        'INSERT INTO wash_type_vehicle_prices (wash_type_id, vehicle_size_id, price) VALUES (?, ?, ?)',
        [washTypeId, vp.vehicle_size_id, vp.price]
      );
    }

    return NextResponse.json({ message: 'Wash type created successfully', id: washTypeId });
  } catch (error) {
    console.error('Error creating wash type:', error);
    return NextResponse.json({ message: 'Error creating wash type', error: error.message, details: error.stack }, { status: 500 });
  }
}