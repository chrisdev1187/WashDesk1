import { run } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { name, price, description } = await req.json();
    if (!name || price === undefined) {
      return NextResponse.json({ message: 'Name and price are required.' }, { status: 400 });
    }

    const result = await run('INSERT INTO additional_services (name, price, description) VALUES (?, ?, ?)', [name, price, description || null]);
    return NextResponse.json({ message: 'Service created successfully', id: result.lastID });
  } catch (error) {
    console.error('Error creating service:', error);
    return NextResponse.json({ message: 'Error creating service', error: error.message, details: error.stack }, { status: 500 });
  }
}