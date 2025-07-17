import { run } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function DELETE(req) {
  try {
    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ message: 'Service ID is required.' }, { status: 400 });
    }

    const result = await run('DELETE FROM additional_services WHERE id = ?', [id]);
    if (result.changes === 0) {
      return NextResponse.json({ message: 'Service not found.' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Service deleted successfully' });
  } catch (error) {
    console.error('Error deleting service:', error);
    return NextResponse.json({ message: 'Error deleting service', error: error.message, details: error.stack }, { status: 500 });
  }
}