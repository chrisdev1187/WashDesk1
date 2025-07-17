import { NextResponse } from 'next/server';
import { get, run } from '@/lib/db';

export async function POST(request) {
  try {
    const { bookingId, status } = await request.json();

    if (!bookingId || !status) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate status
    const validStatuses = ['waiting', 'in-progress', 'completed', 'cancelled', 'dropped-off', 'picked-up'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid status. Must be one of: waiting, in-progress, completed, cancelled, dropped-off, picked-up" },
        { status: 400 }
      );
    }

    // Check if booking exists
    const bookingCheck = await get(
      'SELECT id FROM bookings WHERE id = ?',
      [bookingId]
    );

    if (!bookingCheck) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      );
    }

    // Update booking status and updated_at timestamp
    await run(
      'UPDATE bookings SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, bookingId]
    );

    // If the booking is completed, update client's loyalty wash count
    if (status === 'completed') {
      const booking = await get('SELECT client_id, is_valet FROM bookings WHERE id = ?', [bookingId]);

      if (booking && !booking.is_valet) { // Only update for non-valet bookings
        const companySettings = await get('SELECT loyalty_program_enabled FROM company_settings WHERE id = 1');
        if (companySettings && companySettings.loyalty_program_enabled) {
          const client = await get('SELECT washes_completed_for_loyalty FROM clients WHERE id = ?', [booking.client_id]);
          const currentWashes = (client && client.washes_completed_for_loyalty) ? client.washes_completed_for_loyalty : 0;
          await run(
            'UPDATE clients SET washes_completed_for_loyalty = ? WHERE id = ?',
            [currentWashes + 1, booking.client_id]
          );
          console.log(`Client ${booking.client_id} washes_completed_for_loyalty incremented to ${currentWashes + 1}`);
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: "Booking status updated successfully"
    });
  } catch (error) {
    console.error("Error updating booking status:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to update booking status",
        details: error.message 
      },
      { status: 500 }
    );
  }
} 