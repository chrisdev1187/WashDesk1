import { NextResponse } from 'next/server';
import { pool } from '../../../lib/db';

export async function POST(request) {
  let client;
  try {
    const { bookingId } = await request.json();

    if (!bookingId) {
      return NextResponse.json(
        { error: "Missing booking ID" },
        { status: 400 }
      );
    }

    client = await pool.connect();
    await client.query('BEGIN');

    // Update booking status to cancelled
    await client.query(
      'UPDATE bookings SET status = $1 WHERE id = $2',
      ['cancelled', bookingId]
    );

    await client.query('COMMIT');

    return NextResponse.json({
      success: true,
      message: "Booking cancelled successfully"
    });
  } catch (error) {
    if (client) {
      await client.query('ROLLBACK');
    }
    console.error("Error cancelling booking:", error);
    return NextResponse.json(
      { error: "Failed to cancel booking" },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.release();
    }
  }
} 