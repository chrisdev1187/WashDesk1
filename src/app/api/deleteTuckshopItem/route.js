import { run } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function DELETE(req) {
  try {
    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ message: 'Tuck-shop item ID is required.' }, { status: 400 });
    }

    const result = await run('DELETE FROM tuckshop_items WHERE id = ?', [id]);
    if (result.changes === 0) {
      return NextResponse.json({ message: 'Tuck-shop item not found.' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Tuck-shop item deleted successfully' });
  } catch (error) {
    console.error('Error deleting tuck-shop item:', error);
    return NextResponse.json({ message: 'Error deleting tuck-shop item', error: error.message, details: error.stack }, { status: 500 });
  }
} 