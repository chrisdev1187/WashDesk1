import { run } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { name, price } = await req.json();
    if (!name || price === undefined) {
      return NextResponse.json({ message: 'Name and price are required.' }, { status: 400 });
    }

    const result = await run('INSERT INTO tuckshop_items (name, price) VALUES (?, ?)', [name, price]);
    return NextResponse.json({ message: 'Tuck-shop item created successfully', id: result.lastID });
  } catch (error) {
    console.error('Error creating tuck-shop item:', error);
    return NextResponse.json({ message: 'Error creating tuck-shop item', error: error.message, details: error.stack }, { status: 500 });
  }
}