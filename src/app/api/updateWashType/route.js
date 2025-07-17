import { run } from "../../../../src/lib/db";
import { NextResponse } from "next/server";

export async function PUT(req) {
  try {
    const { id, name, display_order, vehicle_prices } = await req.json();

    if (!id || !name || display_order === undefined || !Array.isArray(vehicle_prices)) {
      return NextResponse.json({ message: 'ID, name, display order, and vehicle prices are required.' }, { status: 400 });
    }

    // Update wash_types table
    const washTypeUpdateResult = await run(
      'UPDATE wash_types SET name = ?, display_order = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [name, display_order, id]
    );

    if (washTypeUpdateResult.changes === 0) {
      return NextResponse.json({ message: 'Wash type not found or no changes made to wash type details.' }, { status: 404 });
    }

    // Delete existing prices for this wash type to re-insert updated ones
    await run('DELETE FROM wash_type_vehicle_prices WHERE wash_type_id = ?', [id]);

    // Insert new/updated wash_type_vehicle_prices
    for (const vp of vehicle_prices) {
      if (vp.vehicle_size_id === undefined || vp.price === undefined) {
        console.warn(`Skipping invalid vehicle price entry for wash_type_id ${id}: ${JSON.stringify(vp)}`);
        continue;
      }
      await run(
        'INSERT INTO wash_type_vehicle_prices (wash_type_id, vehicle_size_id, price) VALUES (?, ?, ?)',
        [id, vp.vehicle_size_id, vp.price]
      );
    }

    return NextResponse.json({ message: 'Wash type updated successfully' });
  } catch (error) {
    console.error('Error updating wash type:', error);
    return NextResponse.json({ message: 'Error updating wash type', error: error.message, details: error.stack }, { status: 500 });
  }
} 