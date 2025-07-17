import { run } from '../../../lib/db';
import { NextResponse } from 'next/server';

export async function PUT(req) {
    try {
        const { booking_ids, updates } = await req.json();

        if (!booking_ids || booking_ids.length === 0) {
            return NextResponse.json({ success: false, error: 'No booking IDs provided.' }, { status: 400 });
        }
        if (!updates || Object.keys(updates).length === 0) {
            return NextResponse.json({ success: false, error: 'No update fields provided.' }, { status: 400 });
        }

        const updateFields = [];
        const values = [];

        if (updates.status) {
            updateFields.push(`status = ?`);
            values.push(updates.status);
        }
        if (updates.payment_method) {
            updateFields.push(`payment_method = ?`);
            values.push(updates.payment_method);
        }

        if (updateFields.length === 0) {
             return NextResponse.json({ success: false, error: 'No valid update fields provided.' }, { status: 400 });
        }

        // Add updated_at timestamp
        updateFields.push(`updated_at = CURRENT_TIMESTAMP`);

        // Create placeholders for the IN clause
        const placeholders = booking_ids.map(() => '?').join(', ');
        
        const query = `
            UPDATE bookings
            SET ${updateFields.join(', ')}
            WHERE id IN (${placeholders})
        `;
        
        const result = await run(query, [...values, ...booking_ids]);

        return NextResponse.json({ success: true, message: `Successfully updated ${result.changes} bookings.` });

    } catch (error) {
        console.error('Failed to bulk update bookings:', error);
        return NextResponse.json({ success: false, error: 'Failed to bulk update bookings.', details: error.message }, { status: 500 });
    }
} 