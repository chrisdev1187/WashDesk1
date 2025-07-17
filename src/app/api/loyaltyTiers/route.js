import { NextResponse } from "next/server";
import { query } from '@/lib/db';

export async function GET() {
  try {
    const result = await query(
      'SELECT id, tier_name, min_bookings, min_total_spent, discount_percentage, description, wash_count_for_free_wash, points_multiplier, tier_perks FROM loyalty_tiers ORDER BY min_bookings ASC'
    );
    return NextResponse.json({ success: true, tiers: result });
  } catch (error) {
    console.error("Error fetching loyalty tiers:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch loyalty tiers" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { 
      id, 
      tier_name, 
      min_bookings, 
      min_total_spent,
      discount_percentage, 
      description,
      wash_count_for_free_wash,
      points_multiplier,
      tier_perks
    } = await request.json();

    if (!id || !tier_name || min_bookings === undefined || discount_percentage === undefined || !description) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await query(
      `UPDATE loyalty_tiers 
       SET tier_name = ?, min_bookings = ?, min_total_spent = ?, discount_percentage = ?, 
           description = ?, wash_count_for_free_wash = ?, points_multiplier = ?, tier_perks = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [tier_name, min_bookings, min_total_spent, discount_percentage, description, 
       wash_count_for_free_wash || 0, points_multiplier || 1.0, tier_perks || '', id]
    );

    return NextResponse.json({ success: true, message: "Loyalty tier updated successfully" });
  } catch (error) {
    console.error("Error updating loyalty tier:", error);
    return NextResponse.json({ success: false, error: "Failed to update loyalty tier" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { 
      tier_name, 
      min_bookings, 
      min_total_spent,
      discount_percentage, 
      description,
      wash_count_for_free_wash,
      points_multiplier,
      tier_perks
    } = await request.json();

    if (!tier_name || min_bookings === undefined || discount_percentage === undefined || !description) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await query(
      `INSERT INTO loyalty_tiers 
       (tier_name, min_bookings, min_total_spent, discount_percentage, description, 
        wash_count_for_free_wash, points_multiplier, tier_perks)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [tier_name, min_bookings, min_total_spent || 0, discount_percentage, description, 
       wash_count_for_free_wash || 0, points_multiplier || 1.0, tier_perks || '']
    );

    return NextResponse.json({ success: true, message: "Loyalty tier created successfully" });
  } catch (error) {
    console.error("Error creating loyalty tier:", error);
    return NextResponse.json({ success: false, error: "Failed to create loyalty tier" }, { status: 500 });
  }
} 