import { NextResponse } from "next/server";
import { query } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const phone_number = searchParams.get('phone_number');
    const name = searchParams.get('name');

    if (!phone_number && !name) {
      return NextResponse.json({ error: "Phone number or name is required" }, { status: 400 });
    }

    let searchQuery = '';
    let searchParamsArray = [];

    if (phone_number && name) {
      // Search by both phone and name
      searchQuery = `
        SELECT
          c.id as client_id,
          c.name as client_name,
          c.phone_number as client_phone,
          c.marketing_consent,
          v.id as vehicle_id,
          v.license_plate,
          v.make,
          v.model,
          v.color,
          v.year,
          v.description,
          vs.name as vehicle_size_name
        FROM clients c
        LEFT JOIN vehicles v ON c.id = v.client_id
        LEFT JOIN vehicle_sizes vs ON v.vehicle_size_id = vs.id
        WHERE (c.phone_number LIKE ? OR c.name LIKE ?)
        ORDER BY c.name ASC
      `;
      searchParamsArray = [`%${phone_number}%`, `%${name}%`];
    } else if (phone_number) {
      // Search by phone only
      searchQuery = `
        SELECT
          c.id as client_id,
          c.name as client_name,
          c.phone_number as client_phone,
          c.marketing_consent,
          v.id as vehicle_id,
          v.license_plate,
          v.make,
          v.model,
          v.color,
          v.year,
          v.description,
          vs.name as vehicle_size_name
        FROM clients c
        LEFT JOIN vehicles v ON c.id = v.client_id
        LEFT JOIN vehicle_sizes vs ON v.vehicle_size_id = vs.id
        WHERE c.phone_number LIKE ?
        ORDER BY c.name ASC
      `;
      searchParamsArray = [`%${phone_number}%`];
    } else if (name) {
      // Search by name only
      searchQuery = `
        SELECT
          c.id as client_id,
          c.name as client_name,
          c.phone_number as client_phone,
          c.marketing_consent,
          v.id as vehicle_id,
          v.license_plate,
          v.make,
          v.model,
          v.color,
          v.year,
          v.description,
          vs.name as vehicle_size_name
        FROM clients c
        LEFT JOIN vehicles v ON c.id = v.client_id
        LEFT JOIN vehicle_sizes vs ON v.vehicle_size_id = vs.id
        WHERE c.name LIKE ?
        ORDER BY c.name ASC
      `;
      searchParamsArray = [`%${name}%`];
    }

    const result = await query(searchQuery, searchParamsArray);

    return NextResponse.json({ success: true, customers: result.rows });
  } catch (error) {
    console.error("Error searching customers:", error);
    return NextResponse.json({ success: false, error: "Failed to search customers", details: error.message }, { status: 500 });
  }
} 