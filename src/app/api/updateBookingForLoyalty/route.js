import { NextResponse } from "next/server";
import { run, get } from '../../../lib/db';

export async function POST(request) {
  try {
    const { bookingId, clientId, acceptFreeWash } = await request.json();

    if (!bookingId || !clientId) {
      return NextResponse.json({ error: "Missing bookingId or clientId" }, { status: 400 });
    }

    let bookingUpdateQuery = '';
    let clientUpdateQuery = '';
    const bookingUpdateParams = [];
    const clientUpdateParams = [];

    if (acceptFreeWash) {
      // Set booking price to 0 and mark as free wash redeemed
      bookingUpdateQuery = 'UPDATE bookings SET total_price = ?, free_wash_redeemed = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
      bookingUpdateParams.push(0, 1, bookingId);

      // Reset client's wash count for loyalty
      clientUpdateQuery = 'UPDATE clients SET washes_completed_for_loyalty = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
      clientUpdateParams.push(0, clientId);

    } else {
      // Mark as free wash declined (price remains as is)
      bookingUpdateQuery = 'UPDATE bookings SET free_wash_redeemed = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
      bookingUpdateParams.push(0, bookingId);

      // Client's washes_completed_for_loyalty remains as is (at 10)
    }

    if (bookingUpdateQuery) {
        await run(bookingUpdateQuery, bookingUpdateParams);
    }
    if (clientUpdateQuery) {
        await run(clientUpdateQuery, clientUpdateParams);
    }

    return NextResponse.json({ success: true, message: "Booking and loyalty updated successfully." });

  } catch (error) {
    console.error('Error updating booking for loyalty:', error);
    return NextResponse.json({ success: false, message: error.message, error: error.stack }, { status: 500 });
  }
} 