import { run } from "@/lib/db";
import { NextResponse } from "next/server";

export async function DELETE(req) {
  try {
    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ message: 'Valet service ID is required.' }, { status: 400 });
    }

    // Delete associated prices first due to foreign key constraints
    await run('DELETE FROM valet_service_vehicle_prices WHERE valet_service_id = ?', [id]);

    const result = await run('DELETE FROM valet_services WHERE id = ?', [id]);
    if (result.changes === 0) {
      return NextResponse.json({ message: 'Valet service not found.' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Valet service deleted successfully' });
  } catch (error) {
    console.error('Error deleting valet service:', error);
    return NextResponse.json({ message: 'Error deleting valet service', error: error.message, details: error.stack }, { status: 500 });
  }
} 