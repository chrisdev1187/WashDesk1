import { query, run } from "@/lib/db";
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const { rows: tuckshopItems } = await query('SELECT * FROM tuckshop_items');
    return NextResponse.json({ success: true, data: tuckshopItems });
  } catch (error) {
    console.error('Error fetching tuck-shop items:', error);
    return NextResponse.json({ success: false, message: 'Error fetching tuck-shop items', error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { name, price } = await request.json();

    if (!name || !price) {
      return NextResponse.json({ error: "Missing required fields for creating tuckshop item" }, { status: 400 });
    }

    const result = await run(
      'INSERT INTO tuckshop_items (name, price) VALUES (?, ?)',
      [name, price]
    );

    return NextResponse.json({ success: true, message: 'Tuckshop item created successfully', id: result.lastID });
  } catch (error) {
    console.error('Error creating tuckshop item:', error);
    return NextResponse.json({ success: false, message: 'Error creating tuckshop item', error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { id, name, price } = await request.json();

    if (!id || !name || !price) {
      return NextResponse.json({ error: "Missing required fields for updating tuckshop item" }, { status: 400 });
    }

    const result = await run(
      'UPDATE tuckshop_items SET name = ?, price = ? WHERE id = ?',
      [name, price, id]
    );

    if (result.changes === 0) {
      return NextResponse.json({ success: false, message: 'Tuckshop item not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Tuckshop item updated successfully' });
  } catch (error) {
    console.error('Error updating tuckshop item:', error);
    return NextResponse.json({ success: false, message: 'Error updating tuckshop item', error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json({ error: "Missing required field: id" }, { status: 400 });
    }

    const result = await run(
      'DELETE FROM tuckshop_items WHERE id = ?',
      [id]
    );

    if (result.changes === 0) {
      return NextResponse.json({ success: false, message: 'Tuckshop item not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Tuckshop item deleted successfully' });
  } catch (error) {
    console.error('Error deleting tuckshop item:', error);
    return NextResponse.json({ success: false, message: 'Error deleting tuckshop item', error: error.message }, { status: 500 });
  }
} 