import { NextResponse } from "next/server";
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const { serviceType, serviceId, points } = await request.json();

    if (!serviceType || !serviceId || points === undefined) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if service points record exists
    const existingRecord = await query(`
      SELECT id FROM service_points 
      WHERE service_type = ? AND service_id = ?
    `, [serviceType, serviceId]);

    if (existingRecord.length > 0) {
      // Update existing record
      await query(`
        UPDATE service_points 
        SET points_per_service = ?, updated_at = CURRENT_TIMESTAMP
        WHERE service_type = ? AND service_id = ?
      `, [points, serviceType, serviceId]);
    } else {
      // Insert new record
      await query(`
        INSERT INTO service_points (service_type, service_id, points_per_service, created_at, updated_at)
        VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `, [serviceType, serviceId, points]);
    }

    return NextResponse.json({
      success: true,
      message: "Service points updated successfully"
    });
  } catch (error) {
    console.error("Error updating service points:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update service points" },
      { status: 500 }
    );
  }
} 