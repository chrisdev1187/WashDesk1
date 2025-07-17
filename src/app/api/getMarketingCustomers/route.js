import { NextResponse } from "next/server";
import { query } from "../../../lib/db";

export async function GET() {
  try {
    console.log('Fetching marketing customers...');
    
    // First check if there are any clients with marketing consent
    const consentCheck = await query(
      'SELECT COUNT(*) as count FROM clients WHERE marketing_consent = 1'
    );
    console.log('Clients with marketing consent:', consentCheck.rows[0]?.count || 0);
    
    // Check all clients to see their marketing consent status
    const allClients = await query(
      'SELECT id, name, marketing_consent FROM clients LIMIT 5'
    );
    console.log('Sample clients:', allClients);
    
    const result = await query(
      `SELECT
        c.id,
        c.name,
        c.phone_number as phone,
        c.marketing_consent,
        COUNT(b.id) AS booking_count,
        MAX(b.created_at) AS last_booking_date
      FROM
        clients c
      LEFT JOIN
        bookings b ON c.id = b.client_id
      WHERE
        c.marketing_consent = 1
      GROUP BY
        c.id, c.name, c.phone_number, c.marketing_consent
      ORDER BY
        c.name ASC`
    );

    console.log('Marketing customers query result:', result);
    console.log('Number of customers found:', result.rows ? result.rows.length : 0);

    return NextResponse.json({
      success: true,
      customers: result.rows || [],
    });
  } catch (error) {
    console.error("Error fetching marketing customers:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch marketing customers",
        details: error.message,
      },
      { status: 500 }
    );
  }
} 