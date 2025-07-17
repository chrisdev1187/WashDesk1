import { NextResponse } from "next/server";
import { query } from '@/lib/db';

export async function GET() {
  try {
    const result = await query(
      'SELECT booking_loyalty_enabled, washes_for_free_wash, allegiance_program_enabled FROM company_settings WHERE id = 1'
    );

    if (result.length > 0) {
      return NextResponse.json({
        success: true,
        settings: {
          bookingLoyaltyEnabled: Boolean(result[0].booking_loyalty_enabled),
          washesForFreeWash: result[0].washes_for_free_wash || 10,
          allegianceProgramEnabled: Boolean(result[0].allegiance_program_enabled)
        }
      });
    } else {
      return NextResponse.json({
        success: true,
        settings: {
          bookingLoyaltyEnabled: false,
          washesForFreeWash: 10,
          allegianceProgramEnabled: false
        }
      });
    }
  } catch (error) {
    console.error("Error getting loyalty settings:", error);
    return NextResponse.json(
      { success: false, error: "Failed to get loyalty settings" },
      { status: 500 }
    );
  }
} 