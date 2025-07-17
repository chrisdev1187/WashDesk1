import { run } from "@/lib/db";
import { NextResponse } from "next/server";

export async function PUT(req) {
  try {
    const { id, name, vehicle_prices } = await req.json();

    if (!id || !name || !Array.isArray(vehicle_prices)) {
      return NextResponse.json({ message: 'ID, name, and vehicle prices are required.' }, { status: 400 });
    }

    // Update valet_services table
    const valetServiceUpdateResult = await run(
      'UPDATE valet_services SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [name, id]
    );

    if (valetServiceUpdateResult.changes === 0) {
      return NextResponse.json({ message: 'Valet service not found or no changes made to valet service details.' }, { status: 404 });
    }

    // Delete existing prices for this valet service to re-insert updated ones
    await run('DELETE FROM valet_service_vehicle_prices WHERE valet_service_id = ?', [id]);

    // Insert new/updated valet_service_vehicle_prices
    for (const vp of vehicle_prices) {
      if (vp.vehicle_size_id === undefined || vp.price === undefined) {
        console.warn(`Skipping invalid vehicle price entry for valet_service_id ${id}: ${JSON.stringify(vp)}`);
        continue;
      }
      await run(
        'INSERT INTO valet_service_vehicle_prices (valet_service_id, vehicle_size_id, price) VALUES (?, ?, ?)',
        [id, vp.vehicle_size_id, vp.price]
      );
    }

    return NextResponse.json({ message: 'Valet service updated successfully' });
  } catch (error) {
    


    console.error('Error updating valet service:', error);
    return NextResponse.json({ message: 'Error updating valet service', error: error.message, details: error.stack }, { status: 500 });
  }
} 