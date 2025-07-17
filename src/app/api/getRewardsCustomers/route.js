import { NextResponse } from "next/server";
import { query } from '@/lib/db';

export async function GET() {
  try {
    const result = await query(
      `SELECT
        c.id,
        c.name,
        c.phone_number as phone,
        c.total_bookings,
        c.washes_since_last_free,
        c.allegiance_points,
        c.current_tier_id,
        lt.tier_name AS loyalty_tier_name,
        lt.wash_count_for_free_wash,
        lt.points_multiplier,
        lt.tier_perks,
        COUNT(b.id) AS booking_count,
        COALESCE(SUM(b.total_price), 0) AS total_spent
      FROM
        clients c
      LEFT JOIN
        bookings b ON c.id = b.client_id
      LEFT JOIN
        loyalty_tiers lt ON c.current_tier_id = lt.id
      GROUP BY
        c.id, c.name, c.phone_number, c.total_bookings, c.washes_since_last_free, 
        c.allegiance_points, c.current_tier_id, lt.tier_name, lt.wash_count_for_free_wash, 
        lt.points_multiplier, lt.tier_perks
      ORDER BY
        c.total_bookings DESC, c.allegiance_points DESC`
    );

    return NextResponse.json({ 
      success: true, 
      customers: result 
    });
  } catch (error) {
    console.error("Error fetching rewards customers:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to fetch rewards customers" 
    }, { status: 500 });
  }
} 