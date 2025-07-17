import { NextResponse } from "next/server";
import { get, run } from "../../../lib/db";

export async function POST(request) {
  try {
    const { id, bookingDate, status, assignedStaff, notes, vehicleDetails, tyre_polish } = await request.json();

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json({ success: false, error: "Valid booking ID is required" }, { status: 400 });
    }

    const bookingId = parseInt(id);

    // Check if booking exists in the bookings table and is a valet booking (optional check)
    const existingBooking = await get(
      'SELECT id, vehicle_id FROM bookings WHERE id = ?',
      [bookingId]
    );

    if (!existingBooking) {
      return NextResponse.json({ success: false, error: "Booking not found" }, { status: 404 });
    }

    // Build update query dynamically for the bookings table
    const updateFields = [];
    const values = [];

    if (bookingDate) {
      updateFields.push(`booking_date = ?`);
      values.push(new Date(bookingDate).toISOString().split("T")[0]);
    }

    if (status) {
      const validStatuses = ["waiting", "in-progress", "completed", "cancelled", "picked-up", "dropped-off"];
      if (!validStatuses.includes(status)) {
        return NextResponse.json({ success: false, error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` }, { status: 400 });
      }
      updateFields.push(`status = ?`);
      values.push(status);
    }

    if (notes !== undefined) {
      updateFields.push(`staff_notes = ?`); 
      values.push(notes || null);
    }

    if (tyre_polish !== undefined) {
      updateFields.push(`tyre_polish = ?`);
      values.push(tyre_polish ? 1 : 0);
    }

    // Handle vehicleDetails update if provided and a vehicle_id exists for the booking
    if (vehicleDetails && existingBooking.vehicle_id) {
      const vehicleUpdateFields = [];
      const vehicleValues = [];

      if (vehicleDetails.license_plate) {
        vehicleUpdateFields.push(`license_plate = ?`);
        vehicleValues.push(vehicleDetails.license_plate);
      }
      if (vehicleDetails.make) {
        vehicleUpdateFields.push(`make = ?`);
        vehicleValues.push(vehicleDetails.make);
      }
      if (vehicleDetails.model) {
        vehicleUpdateFields.push(`model = ?`);
        vehicleValues.push(vehicleDetails.model);
      }
      if (vehicleDetails.color) {
        vehicleUpdateFields.push(`color = ?`);
        vehicleValues.push(vehicleDetails.color);
      }
      if (vehicleDetails.year) {
        vehicleUpdateFields.push(`year = ?`);
        vehicleValues.push(vehicleDetails.year);
      }
      if (vehicleDetails.description) {
        vehicleUpdateFields.push(`description = ?`);
        vehicleValues.push(vehicleDetails.description);
      }
      if (vehicleDetails.vehicle_size_id) {
        vehicleUpdateFields.push(`vehicle_size_id = ?`);
        vehicleValues.push(vehicleDetails.vehicle_size_id);
      }

      if (vehicleUpdateFields.length > 0) {
        await run(
          `UPDATE vehicles SET ${vehicleUpdateFields.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
          [...vehicleValues, existingBooking.vehicle_id]
        );
      }
    }

    if (updateFields.length === 0 && (!vehicleDetails || Object.keys(vehicleDetails).length === 0)) {
      return NextResponse.json({ success: false, error: "No fields provided for update" }, { status: 400 });
    }

    // Update the booking itself
    if (updateFields.length > 0) {
      await run(
        `UPDATE bookings SET ${updateFields.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [...values, bookingId]
      );
    }

    return NextResponse.json({
      success: true,
      message: "Valet booking updated successfully",
    });
  } catch (error) {
    console.error("Error updating valet booking:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update valet booking", details: error.message },
      { status: 500 }
    );
  }
}