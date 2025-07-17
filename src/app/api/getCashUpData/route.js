import { NextResponse } from "next/server";
import { query, get } from '../../../lib/db';

export async function GET() {
  return handler();
}

export async function POST() {
  return handler();
}

async function handler() {
  try {
    // Fetch company settings
    const companySettings = await get('SELECT company_name, company_email, company_phone, vat_rate, include_vat_on_booking, loyalty_program_enabled FROM company_settings WHERE id = 1');
    const includeVat = companySettings?.include_vat_on_booking || false;
    const vatRate = parseFloat(companySettings?.vat_rate) / 100 || 0;

    // Get all completed bookings and sales for today
    const { rows: bookings } = await query(`
      SELECT
        b.id,
        b.client_id,
        b.vehicle_id,
        b.payment_method,
        b.staff_notes,
        b.status,
        b.queue_position,
        b.booking_date,
        b.is_sale,
        b.total_price,
        b.tyre_polish,
        b.created_at,
        b.updated_at,
        c.name as client_name,
        c.phone_number as client_phone,
        c.email as client_email,
        v.vehicle_size_id as booked_vehicle_size_id
      FROM bookings b
      LEFT JOIN clients c ON b.client_id = c.id
      LEFT JOIN vehicles v ON b.vehicle_id = v.id
      LEFT JOIN vehicle_sizes vs ON v.vehicle_size_id = vs.id
      WHERE b.booking_date >= DATE('now', 'localtime', 'start of day')
        AND b.booking_date < DATE('now', 'localtime', 'start of day', '+1 day')
        AND b.status = 'completed'
      ORDER BY b.created_at ASC
    `);

    // Optimize: Fetch all associated booking items in one go
    if (bookings.length > 0) {
      const bookingIds = bookings.map(booking => booking.id);
      const { rows: allItems } = await query(`
        SELECT
          bi.booking_id,
          bi.item_id,
          bi.item_type,
          bi.quantity,
          bi.price_at_booking as item_unit_price,
          CASE bi.item_type
            WHEN 'wash' THEN wt.name
            WHEN 'valet' THEN vs.name
            WHEN 'additional_service' THEN ads.name
            WHEN 'tuckshop_item' THEN ti.name
            ELSE NULL
          END as item_name
        FROM booking_items bi
        LEFT JOIN wash_types wt ON bi.item_id = wt.id AND bi.item_type = 'wash'
        LEFT JOIN valet_services vs ON bi.item_id = vs.id AND bi.item_type = 'valet'
        LEFT JOIN additional_services ads ON bi.item_id = ads.id AND bi.item_type = 'additional_service'
        LEFT JOIN tuckshop_items ti ON bi.item_id = ti.id AND bi.item_type = 'tuckshop_item'
        WHERE bi.booking_id IN (${bookingIds.map(() => '?').join(',')})
      `, bookingIds);

      // Map items to their respective bookings
      const itemsMap = new Map();
      for (const item of allItems) {
        if (!itemsMap.has(item.booking_id)) {
          itemsMap.set(item.booking_id, []);
        }
        itemsMap.get(item.booking_id).push(item);
      }

      for (const booking of bookings) {
        booking.items = itemsMap.get(booking.id) || [];

        // Calculate breakdown totals from booking.items for each booking
        booking.tuckshop_total = 0;
        booking.wash_total = 0;
        booking.valet_total = 0;
        booking.additional_services_total = 0;

        for (const item of booking.items) {
          const itemTotalPrice = item.item_unit_price * item.quantity; // Use item_unit_price from the join
          switch (item.item_type) {
            case 'tuckshop_item':
              booking.tuckshop_total += itemTotalPrice;
              break;
            case 'wash':
              booking.wash_total += itemTotalPrice;
              break;
            case 'valet':
              booking.valet_total += itemTotalPrice;
              break;
            case 'additional_service':
              booking.additional_services_total += itemTotalPrice;
              break;
          }
        }
      }
    }

    // Calculate grand totals and breakdowns
    const totals = bookings.reduce(
      (acc, booking) => {
        const total = booking.total_price;

        if (includeVat) {
          const vatAmount = total - (total / (1 + vatRate));
          acc.totalVat += vatAmount;
        }

        acc.totalRevenue += total;
        if (booking.payment_method?.toLowerCase() === 'cash') {
          acc.cashTotal += total;
        } else if (booking.payment_method?.toLowerCase() === 'card') {
          acc.cardTotal += total;
        }

        acc.tuckshopTotal += booking.tuckshop_total;
        acc.servicesTotal += booking.additional_services_total;
        acc.washesTotal += booking.wash_total;
        acc.valetTotal += booking.valet_total;

        if (booking.is_sale) {
          acc.salesCount += 1;
          acc.salesTotal += total;
        } else {
          acc.bookingsCount += 1;
        }

        return acc;
      },
      {
        totalRevenue: 0,
        totalVat: 0,
        cashTotal: 0,
        cardTotal: 0,
        tuckshopTotal: 0,
        servicesTotal: 0,
        washesTotal: 0,
        valetTotal: 0,
        salesTotal: 0,
        bookingsCount: 0,
        salesCount: 0,
      }
    );

    const cashUpData = {
      date: new Date().toISOString().split('T')[0],
      bookings,
      totals: {
        totalRevenue: totals.totalRevenue.toFixed(2),
        totalVat: totals.totalVat.toFixed(2),
        cashTotal: totals.cashTotal.toFixed(2),
        cardTotal: totals.cardTotal.toFixed(2),
        tuckshopTotal: totals.tuckshopTotal.toFixed(2),
        servicesTotal: totals.servicesTotal.toFixed(2),
        washesTotal: totals.washesTotal.toFixed(2),
        valetTotal: totals.valetTotal.toFixed(2),
        salesTotal: totals.salesTotal.toFixed(2),
        bookingsCount: totals.bookingsCount,
        salesCount: totals.salesCount,
        totalTransactions: totals.bookingsCount + totals.salesCount,
      },
      vatDetails: {
        included: includeVat,
        rate: companySettings?.vat_rate || 0,
      },
      washTypeBreakdown: Object.values(bookings.reduce((acc, booking) => {
        const washItems = booking.items.filter(item => item.item_type === 'wash');
        for (const item of washItems) {
          if (item.item_name) {
            if (!acc[item.item_name]) {
              acc[item.item_name] = { name: item.item_name, count: 0, total: 0 };
            }
            acc[item.item_name].count += item.quantity;
            acc[item.item_name].total += item.item_unit_price * item.quantity; // Use item_unit_price
          }
        }
        return acc;
      }, {})).sort((a, b) => b.total - a.total),

      valetServiceBreakdown: Object.values(bookings.reduce((acc, booking) => {
        const valetItems = booking.items.filter(item => item.item_type === 'valet');
        for (const item of valetItems) {
          if (item.item_name) {
            if (!acc[item.item_name]) {
              acc[item.item_name] = { name: item.item_name, count: 0, total: 0 };
            }
            acc[item.item_name].count += item.quantity;
            acc[item.item_name].total += item.item_unit_price * item.quantity; // Use item_unit_price
          }
        }
        return acc;
      }, {})).sort((a, b) => b.total - a.total),

      additionalServicesBreakdown: Object.values(bookings.reduce((acc, booking) => {
        const additionalItems = booking.items.filter(item => item.item_type === 'additional_service');
        for (const service of additionalItems) {
          if (service.item_name) {
            if (!acc[service.item_name]) {
              acc[service.item_name] = { name: service.item_name, count: 0, total: 0 };
            }
            acc[service.item_name].count += service.quantity;
            acc[service.item_name].total += service.item_unit_price * service.quantity; // Use item_unit_price
          }
        }
        return acc;
      }, {})).sort((a, b) => b.total - a.total),

      tuckshopBreakdown: Object.values(bookings.reduce((acc, booking) => {
        const tuckshopItems = booking.items.filter(item => item.item_type === 'tuckshop_item');
        for (const item of tuckshopItems) {
          if (item.item_name) {
            if (!acc[item.item_name]) {
              acc[item.item_name] = { name: item.item_name, quantity: 0, total: 0 };
            }
            acc[item.item_name].quantity += item.quantity;
            acc[item.item_name].total += item.item_unit_price * item.quantity; // Use item_unit_price
          }
        }
        return acc;
      }, {})).sort((a, b) => b.total - a.total),
    };

    return NextResponse.json({
      success: true,
      cashUpData,
    });
  } catch (error) {
    console.error("Error retrieving cash-up data:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to retrieve cash-up data",
        details: error.message,
      },
      { status: 500 }
    );
  }
} 