import { run } from "../../../../src/lib/db";
import { NextResponse } from 'next/server';

export async function DELETE(req) {
  try {
    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ message: 'Wash type ID is required.' }, { status: 400 });
    }

    // Delete associated prices first due to foreign key constraints
    await run('DELETE FROM wash_type_vehicle_prices WHERE wash_type_id = ?', [id]);

    const result = await run('DELETE FROM wash_types WHERE id = ?', [id]);
    if (result.changes === 0) {
      return NextResponse.json({ message: 'Wash type not found.' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Wash type deleted successfully' });
  } catch (error) {
    console.error('Error deleting wash type:', error);
    return NextResponse.json({ message: 'Error deleting wash type', error: error.message, details: error.stack }, { status: 500 });
  }
} 