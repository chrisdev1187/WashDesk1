import { run } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { name, vehicle_prices } = await req.json();

    if (!name || !Array.isArray(vehicle_prices) || vehicle_prices.length === 0) {
      return NextResponse.json({ message: 'Name and vehicle prices are required.' }, { status: 400 });
    }

    // Insert into valet_services table
    const valetServiceResult = await run(
      'INSERT INTO valet_services (name) VALUES (?)',
      [name]
    );
    const valetServiceId = valetServiceResult.lastID;

    // Insert into valet_service_vehicle_prices table
    for (const vp of vehicle_prices) {
      if (vp.vehicle_size_id === undefined || vp.price === undefined) {
        console.warn(`Skipping invalid vehicle price entry for valet_service_id ${valetServiceId}: ${JSON.stringify(vp)}`);
        continue;
      }
      await run(
        'INSERT INTO valet_service_vehicle_prices (valet_service_id, vehicle_size_id, price) VALUES (?, ?, ?)',
        [valetServiceId, vp.vehicle_size_id, vp.price]
      );
    }

    return NextResponse.json({ message: 'Valet service created successfully', id: valetServiceId });
  } catch (error) {
    console.error('Error creating valet service:', error);
    return NextResponse.json({ message: 'Error creating valet service', error: error.message, details: error.stack }, { status: 500 });
  }
} 