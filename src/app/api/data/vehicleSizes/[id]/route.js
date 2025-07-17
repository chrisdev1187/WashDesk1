import { query, run } from "@/lib/db";
import { NextResponse } from "next/server";

export async function PUT(req, { params }) {
  try {
    const { id } = params;
    const { name } = await req.json();

    if (!name) {
      return NextResponse.json({ success: false, error: 'Vehicle size name is required.' }, { status: 400 });
    }

    const result = await run(
      'UPDATE vehicle_sizes SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [name, id]
    );

    if (result.changes === 0) {
      return NextResponse.json({ success: false, message: 'Vehicle size not found or no changes made.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Vehicle size updated successfully' });
  } catch (error) {
    console.error('Error updating vehicle size:', error);
    return NextResponse.json({ success: false, message: 'Error updating vehicle size', error: error.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = params;

    const result = await run(
      'DELETE FROM vehicle_sizes WHERE id = ?',
      [id]
    );

    if (result.changes === 0) {
      return NextResponse.json({ success: false, message: 'Vehicle size not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Vehicle size deleted successfully' });
  } catch (error) {
    console.error('Error deleting vehicle size:', error);
    return NextResponse.json({ success: false, message: 'Error deleting vehicle size', error: error.message }, { status: 500 });
  }
} 