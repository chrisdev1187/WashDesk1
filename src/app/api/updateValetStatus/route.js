import { NextResponse } from "next/server";
import { get, run } from "../../../lib/db";

export async function POST(request) {
  try {
    const { bookingId, status } = await request.json();

    if (!bookingId || !status) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields (bookingId, status)",
        },
        { status: 400 }
      );
    }

    // Validate status (assuming similar valid statuses as updateBookingStatus)
    const validStatuses = ['waiting', 'in-progress', 'completed', 'cancelled', 'picked-up', 'dropped-off']; // Added common valet statuses
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    // Check if booking exists and is a valet booking (optional, but good for data integrity)
    const bookingCheck = await get(
      'SELECT id, booking_type FROM bookings WHERE id = ?',
      [bookingId]
    );

    if (!bookingCheck) {
      return NextResponse.json(
        { success: false, error: "Booking not found" },
        { status: 404 }
      );
    }

    // Update booking status in the bookings table
    await run(
      'UPDATE bookings SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, bookingId]
    );

    return NextResponse.json({
      success: true,
      message: "Valet booking status updated successfully",
    });
  } catch (error) {
    console.error("Error updating valet booking status:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to update valet booking status",
        details: error.message,
      },
      { status: 500 }
    );
  }
} 