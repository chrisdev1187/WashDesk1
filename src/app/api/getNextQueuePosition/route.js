import { NextResponse } from 'next/server';
import { get } from '@/lib/db';

export async function GET() {
  try {
    // Get the highest queue position for the current day, considering only non-sale bookings
    const result = await get(`
      SELECT COALESCE(MAX(queue_position), 0) + 1 as next_position
      FROM bookings
      WHERE booking_date >= DATE('now', 'localtime')
        AND booking_date < DATE('now', 'localtime', '+1 day')
        AND is_sale = 0 -- Only consider service bookings for queue
    `);

    const nextPosition = result && typeof result.next_position === 'number' ? result.next_position : 1;

    return NextResponse.json({
      success: true,
      position: nextPosition
    });
  } catch (error) {
    console.error('Error fetching next queue position:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch next queue position', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST() {
  return GET();
} 