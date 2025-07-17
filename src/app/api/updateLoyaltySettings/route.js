import { NextResponse } from "next/server";
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const { bookingLoyaltyEnabled, washesForFreeWash, allegianceProgramEnabled } = await request.json();

    await query(
      'UPDATE company_settings SET booking_loyalty_enabled = ?, washes_for_free_wash = ?, allegiance_program_enabled = ? WHERE id = 1',
      [
        bookingLoyaltyEnabled ? 1 : 0,
        washesForFreeWash || 10,
        allegianceProgramEnabled ? 1 : 0
      ]
    );

    return NextResponse.json({
      success: true,
      message: "Loyalty settings updated successfully"
    });
  } catch (error) {
    console.error("Error updating loyalty settings:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update loyalty settings" },
      { status: 500 }
    );
  }
} 