import { run } from "@/lib/db";
import { NextResponse } from 'next/server';

export async function PUT(req) {
  try {
    const { id, name, price } = await req.json();
    if (!id || !name || price === undefined) {
      return NextResponse.json({ message: 'ID, name, and price are required.' }, { status: 400 });
    }

    const result = await run('UPDATE tuckshop_items SET name = ?, price = ? WHERE id = ?', [name, price, id]);
    if (result.changes === 0) {
      return NextResponse.json({ message: 'Tuck-shop item not found or no changes made.' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Tuck-shop item updated successfully' });
  } catch (error) {
    console.error('Error updating tuck-shop item:', error);
    return NextResponse.json({ message: 'Error updating tuck-shop item', error: error.message, details: error.stack }, { status: 500 });
  }
} 