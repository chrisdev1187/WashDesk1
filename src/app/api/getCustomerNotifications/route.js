import { NextResponse } from "next/server";
import { query } from '@/lib/db';

export async function GET() {
  try {
    const notifications = await query(`
      SELECT cn.*, c.name as customer_name, c.phone_number
      FROM customer_notifications cn
      JOIN clients c ON cn.client_id = c.id
      WHERE cn.is_read = 0
      ORDER BY cn.created_at DESC
      LIMIT 50
    `);

    return NextResponse.json({
      success: true,
      notifications
    });
  } catch (error) {
    console.error("Error getting customer notifications:", error);
    return NextResponse.json(
      { success: false, error: "Failed to get customer notifications" },
      { status: 500 }
    );
  }
} 