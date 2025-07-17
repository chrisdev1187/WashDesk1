import { query, run } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get('include_inactive') === 'true';
    
    let sql = 'SELECT * FROM vehicle_sizes';
    const params = [];

    // No active/inactive concept for vehicle sizes yet, but keeping the pattern
    // if (includeInactive) {
    //   sql += " WHERE is_active = ?";
    //   params.push(1);
    // }

    const { rows: vehicleSizes } = await query(sql, params);
    console.log('[API GET /vehicleSizes] Fetched vehicle sizes:', vehicleSizes);
    return NextResponse.json({ success: true, data: vehicleSizes });
  } catch (error) {
    console.error('Error fetching vehicle sizes:', error);
    return NextResponse.json({ success: false, message: 'Error fetching vehicle sizes', error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { name } = await req.json();
    if (!name) {
      return NextResponse.json({ success: false, error: 'Vehicle size name is required.' }, { status: 400 });
    }

    const result = await run(
      'INSERT INTO vehicle_sizes (name) VALUES (?)',
      [name]
    );

    return NextResponse.json({ success: true, message: 'Vehicle size added successfully', id: result.lastID });
  } catch (error) {
    console.error('Error adding vehicle size:', error);
    return NextResponse.json({ success: false, message: 'Error adding vehicle size', error: error.message }, { status: 500 });
  }
} 