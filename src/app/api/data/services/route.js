import { query, run } from "@/lib/db";
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const { rows: services } = await query('SELECT * FROM additional_services');
    return NextResponse.json({ success: true, data: services });
  } catch (error) {
    console.error('Error fetching services:', error);
    return NextResponse.json({ success: false, message: 'Error fetching services', error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { name, price, description } = await request.json();

    if (!name || !price) {
      return NextResponse.json({ error: "Missing required fields for creating service" }, { status: 400 });
    }

    const result = await run(
      'INSERT INTO additional_services (name, price, description) VALUES (?, ?, ?)',
      [name, price, description || '']
    );

    return NextResponse.json({ success: true, message: 'Service created successfully', id: result.lastID });
  } catch (error) {
    console.error('Error creating service:', error);
    return NextResponse.json({ success: false, message: 'Error creating service', error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { id, name, price, description } = await request.json();

    if (!id || !name || !price) {
      return NextResponse.json({ error: "Missing required fields for updating service" }, { status: 400 });
    }

    const result = await run(
      'UPDATE additional_services SET name = ?, price = ?, description = ? WHERE id = ?',
      [name, price, description || '', id]
    );

    if (result.changes === 0) {
      return NextResponse.json({ success: false, message: 'Service not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Service updated successfully' });
  } catch (error) {
    console.error('Error updating service:', error);
    return NextResponse.json({ success: false, message: 'Error updating service', error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json({ error: "Missing required field: id" }, { status: 400 });
    }

    const result = await run(
      'DELETE FROM additional_services WHERE id = ?',
      [id]
    );

    if (result.changes === 0) {
      return NextResponse.json({ success: false, message: 'Service not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Service deleted successfully' });
  } catch (error) {
    console.error('Error deleting service:', error);
    return NextResponse.json({ success: false, message: 'Error deleting service', error: error.message }, { status: 500 });
  }
} 