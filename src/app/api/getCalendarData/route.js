import { query, db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        console.log("Attempting to fetch calendar data from database:", db.filename);
        // Query for bookings data (excluding valets)
        const bookingsQuery = `
            SELECT
                DATE(created_at) as event_date,
                COUNT(*) as booking_count,
                SUM(total_price) as daily_total
            FROM bookings
            WHERE is_valet = 0
            GROUP BY event_date
            ORDER BY event_date;
        `;
        const { rows: bookingsResult } = await query(bookingsQuery);

        // Query for valet data
        const valetQuery = `
            SELECT
                DATE(created_at) as event_date,
                COUNT(*) as valet_count,
                SUM(total_price) as daily_total_valet
            FROM bookings
            WHERE is_valet = 1
            GROUP BY event_date
            ORDER BY event_date;
        `;
        const { rows: valetResult } = await query(valetQuery);
        
        // Merge the results
        const calendarData = {};

        bookingsResult.forEach(row => {
            const dateStr = new Date(row.event_date).toISOString().split('T')[0];
            calendarData[dateStr] = {
                date: dateStr,
                booking_count: parseInt(row.booking_count, 10),
                daily_total: parseFloat(row.daily_total),
                valet_count: 0,
                is_booking_day: true,
                is_valet_day: false,
            };
        });

        valetResult.forEach(row => {
            const dateStr = new Date(row.event_date).toISOString().split('T')[0];
            if (calendarData[dateStr]) {
                calendarData[dateStr].valet_count = parseInt(row.valet_count, 10);
                calendarData[dateStr].daily_total += parseFloat(row.daily_total_valet);
                calendarData[dateStr].is_valet_day = true;
            } else {
                // This case handles days with valets but no standard bookings
                calendarData[dateStr] = {
                    date: dateStr,
                    booking_count: 0,
                    daily_total: parseFloat(row.daily_total_valet),
                    valet_count: parseInt(row.valet_count, 10),
                    is_booking_day: false,
                    is_valet_day: true,
                };
            }
        });

        const dataArray = Object.values(calendarData).sort((a, b) => new Date(a.date) - new Date(b.date));

        return NextResponse.json({ success: true, data: dataArray });

    } catch (error) {
        console.error('Failed to fetch calendar data:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch calendar data.', details: error.message }, { status: 500 });
    }
} 