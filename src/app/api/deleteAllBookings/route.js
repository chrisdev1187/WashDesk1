import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function DELETE() {
  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');

    // Using TRUNCATE to reset tables and their identity columns.
    // CASCADE will remove dependent rows in other tables.
    // Ensure foreign keys have ON DELETE CASCADE for full effect.
    await client.query('TRUNCATE TABLE bookings, clients, vehicles, booking_items RESTART IDENTITY CASCADE');

    await client.query('COMMIT');
    
    return NextResponse.json({ success: true, message: 'All booking data has been deleted.' });
  } catch (error) {
    if (client) {
      await client.query('ROLLBACK');
    }
    console.error('Error deleting all booking data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete all booking data.' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.release();
    }
  }
} 