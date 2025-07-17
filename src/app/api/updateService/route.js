import { run } from "@/lib/db";
import { NextResponse } from 'next/server';

export async function PUT(req) {
  try {
    const { id, name, price, description } = await req.json();
    if (!id || !name || price === undefined) {
      return NextResponse.json({ message: 'ID, name, and price are required.' }, { status: 400 });
    }

    const result = await run('UPDATE additional_services SET name = ?, price = ?, description = ? WHERE id = ?', [name, price, description || null, id]);
    if (result.changes === 0) {
      return NextResponse.json({ message: 'Service not found or no changes made.' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Service updated successfully' });
  } catch (error) {
    console.error('Error updating service:', error);
    return NextResponse.json({ message: 'Error updating service', error: error.message, details: error.stack }, { status: 500 });
  }
} 