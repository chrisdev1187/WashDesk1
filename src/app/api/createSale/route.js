import { NextResponse } from 'next/server';
import { query, run } from '../../../lib/db';

export async function POST(req) {
  try {
    const { payment_method, staff_notes, sale_items, total_price, customer_name, customer_phone, marketing_consent } = await req.json();

    if (!payment_method || !sale_items || !Array.isArray(sale_items) || sale_items.length === 0 || total_price === undefined) {
      return NextResponse.json({ success: false, error: 'Invalid sale data provided.' }, { status: 400 });
    }

    let clientId = null;
    if (customer_name || customer_phone) {
        // Check if client exists
        let clientResult = await query('SELECT id FROM clients WHERE phone_number = ?', [customer_phone]);
        if (clientResult.rows.length > 0) {
            clientId = clientResult.rows[0].id;
        } else {
            // Create new client if not exists
            const clientInsertResult = await run(
                'INSERT INTO clients (name, phone_number, marketing_consent) VALUES (?, ?, ?)',
                [customer_name || 'Unknown', customer_phone || null, marketing_consent ? 1 : 0]
            );
            clientId = clientInsertResult.lastID;
        }
    }

    // Insert sale into bookings table (marked as is_sale = 1)
    const bookingInsertResult = await run(
      'INSERT INTO bookings (client_id, payment_method, staff_notes, status, is_sale, total_price, booking_date, booking_time, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)',
      [clientId, payment_method, staff_notes, 'completed', 1, total_price, new Date().toISOString().split('T')[0], new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })]
    );
    const saleId = bookingInsertResult.lastID;

    // Insert each sale item into booking_items
    for (const item of sale_items) {
      if (!item.id || !item.quantity || !item.type || item.price_at_booking === undefined) {
        console.warn('Skipping invalid sale item:', item);
        continue;
      }

      await run(
        'INSERT INTO booking_items (booking_id, item_id, item_type, quantity, price_at_booking) VALUES (?, ?, ?, ?, ?)',
        [saleId, item.id, item.type, item.quantity, item.price_at_booking]
      );
    }

    return NextResponse.json({ success: true, message: 'Sale recorded successfully!', saleId });
  } catch (error) {
    console.error('Error recording sale:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to record sale. Please try again.', details: error.message },
      { status: 500 }
    );
  }
} 