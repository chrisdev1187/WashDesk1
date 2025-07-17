import { NextResponse } from "next/server";
import { query } from "../../../lib/db";

export async function GET() {
  try {
    console.log('Fetching all customers with bookings...');
    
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
      GROUP BY
        c.id, c.name, c.phone_number, c.marketing_consent
      ORDER BY
        booking_count DESC, c.name ASC`
    );

    console.log('All customers with bookings query result:', result);
    console.log('Number of customers found:', result ? result.length : 0);

    return NextResponse.json({
      success: true,
      customers: result || [],
    });
  } catch (error) {
    console.error("Error fetching all customers with bookings:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch all customers with bookings",
        details: error.message,
      },
      { status: 500 }
    );
  }
} 