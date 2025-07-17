import { NextResponse } from "next/server";
import { run } from "@/lib/db";

export async function PUT(req, { params }) {
  try {
    const { id } = params;
    const { name, small_price, medium_price, large_price } = await req.json();

    if (!name || small_price === undefined || medium_price === undefined || large_price === undefined) {
      return NextResponse.json({ success: false, error: 'Missing required fields for valet service update.' }, { status: 400 });
    }

    const result = await run(
      'UPDATE valet_services SET name = ?, small_price = ?, medium_price = ?, large_price = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [name, small_price, medium_price, large_price, id]
    );

    if (result.changes === 0) {
      return NextResponse.json({ success: false, message: 'Valet service not found or no changes made.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Valet service updated successfully' });
  } catch (error) {
    console.error('Error updating valet service:', error);
    return NextResponse.json({ success: false, message: 'Error updating valet service', error: error.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = params;

    const result = await run(
      'DELETE FROM valet_services WHERE id = ?',
      [id]
    );

    if (result.changes === 0) {
      return NextResponse.json({ success: false, message: 'Valet service not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Valet service deleted successfully' });
  } catch (error) {
    console.error('Error deleting valet service:', error);
    return NextResponse.json({ success: false, message: 'Error deleting valet service', error: error.message }, { status: 500 });
  }
} 