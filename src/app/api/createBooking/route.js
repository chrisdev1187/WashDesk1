import { NextResponse } from "next/server";
import { query, run, get } from '../../../lib/db';

export async function POST(request) {
  console.log("Entered createBooking API POST handler.");
  let requestBody;
  try {
    requestBody = await request.json();
    console.log("Parsed request body:", requestBody);
  } catch (error) {
    console.error("Error parsing request body in createBooking API:", error);
    return NextResponse.json({ success: false, message: "Invalid request body format.", error: error.message }, { status: 400 });
  }

  try {
    const { name, phone, marketingConsent, vehicle_size_id, vehicle_description, tyre_polish, wash_type_id, selected_services, selected_tuckshop_items, payment_method, staff_notes, queue_position, isSale = false, existingClientId } = requestBody;
    console.log("Extracted booking details:", { name, phone, vehicle_size_id, wash_type_id, selected_services, isSale });

    if (!name || !phone || !payment_method) {
      console.log("Missing essential client or payment information.");
      return NextResponse.json({ error: "Missing essential client or payment information." }, { status: 400 });
    }

    if (!isSale && (!selected_services || selected_services.length === 0 || !selected_services.some(item => item.item_type === 'wash' || item.item_type === 'valet'))) {
      console.log("For a service booking, a wash type or valet service is required.");
      return NextResponse.json({ error: "For a service booking, a wash type or valet service is required." }, { status: 400 });
    }

    if (isSale && (!selected_services || selected_services.length === 0 || (!selected_services.some(item => item.item_type === 'tuckshop_item') && !selected_services.some(item => item.item_type === 'additional_service')))) {
      console.log("For a sale, at least one product or service is required.");
      return NextResponse.json({ error: "For a sale, at least one product or service is required." }, { status: 400 });
    }

    const settingsResult = await get('SELECT vat_rate, include_vat_on_booking, loyalty_program_enabled FROM company_settings WHERE id = 1');
    const companySettings = settingsResult || {};
    console.log("Company Settings:", companySettings);
    const freeWashThreshold = 10; // Hardcoding 10 as per user's request

    let clientId;
    console.log("Searching for existing client with phone number:", phone);
    const { rows: existingClientByPhone } = await query(
      'SELECT id, name, phone_number, marketing_consent, booking_count FROM clients WHERE phone_number = ?',
      [phone]
    );
    console.log("Existing client search result:", existingClientByPhone);

    if (existingClientByPhone.length > 0) {
      const client = existingClientByPhone[0];
      clientId = client.id;
      const newBookingCount = (client.booking_count || 0) + 1;
      console.log(`Updating existing client ${clientId} with new booking_count: ${newBookingCount}`);
      await run(
        'UPDATE clients SET name = ?, marketing_consent = ?, booking_count = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [name, marketingConsent ? 1 : 0, newBookingCount, clientId]
      );
    } else if (existingClientId) {
      clientId = parseInt(existingClientId);
      console.log("Updating client with provided existingClientId:", clientId);
      await run(
        'UPDATE clients SET name = ?, phone_number = ?, marketing_consent = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [name, phone, marketingConsent ? 1 : 0, clientId]
      );
    } else {
      console.log("Inserting new client with booking_count 1.");
      const newClientResult = await run(
        'INSERT INTO clients (name, phone_number, marketing_consent, booking_count) VALUES (?, ?, ?, ?)',
        [name, phone, marketingConsent ? 1 : 0, 1]
      );
      clientId = newClientResult.lastID;
      console.log("New client ID:", clientId);
    }

    let vehicleId = null;
    if (vehicle_size_id || vehicle_description) {
      console.log("Inserting new vehicle.");
      const newVehicleResult = await run(
        'INSERT INTO vehicles (client_id, vehicle_size_id, description, created_at, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)',
        [
          clientId,
          vehicle_size_id,
          vehicle_description || null
        ]
      );
      vehicleId = newVehicleResult.lastID;
      console.log("New vehicle ID:", vehicleId);
    }

    let finalCalculatedPrice = 0;
    let freeWashAvailable = false;
    let newWashesCompleted = 0;

    // Recalculate total price based on backend data
    if (selected_services && selected_services.length > 0) {
      for (const item of selected_services) {
        let price = item.price_at_booking; // Default to frontend price, will be overridden if backend price available
        if (item.item_type === 'wash' && vehicle_size_id) {
          const washPriceResult = await get(
            'SELECT price FROM wash_type_vehicle_prices WHERE wash_type_id = ? AND vehicle_size_id = ?',
            [item.item_id, vehicle_size_id]
          );
          if (washPriceResult) {
            price = washPriceResult.price;
          } else {
            console.warn(`No price found for wash_type_id ${item.item_id} and vehicle_size_id ${vehicle_size_id}. Using frontend price.`);
          }
        } else if (item.item_type === 'additional_service') {
            const additionalServiceResult = await get('SELECT price FROM additional_services WHERE id = ?', [item.item_id]);
            if (additionalServiceResult) {
                price = additionalServiceResult.price;
            } else {
                console.warn(`No price found for additional_service_id ${item.item_id}. Using frontend price.`);
            }
        } else if (item.item_type === 'valet') {
            // For valet, we might need a separate lookup or it's handled differently
            // For now, assuming price_at_booking is reliable or further logic needed
            console.log("Valet service price calculation needs review.");
        }
        finalCalculatedPrice += price * item.quantity;
      }
    }

    if (selected_tuckshop_items && selected_tuckshop_items.length > 0) {
      for (const item of selected_tuckshop_items) {
        const tuckshopItemResult = await get('SELECT price FROM tuckshop_items WHERE id = ?', [item.item_id]);
        let price = item.price_at_booking; // Default to frontend price
        if (tuckshopItemResult) {
            price = tuckshopItemResult.price;
        } else {
            console.warn(`No price found for tuckshop_item_id ${item.item_id}. Using frontend price.`);
        }
        finalCalculatedPrice += price * item.quantity;
      }
    }

    // Apply VAT if enabled
    if (companySettings.include_vat_on_booking && companySettings.vat_rate > 0) {
        finalCalculatedPrice += finalCalculatedPrice * (parseFloat(companySettings.vat_rate) / 100);
    }

    if (companySettings.loyalty_program_enabled && clientId) {
      console.log("Checking loyalty program for client ID:", clientId);
      const currentClient = await get('SELECT washes_completed_for_loyalty FROM clients WHERE id = ?', [clientId]);
      const washesBeforeCurrentBooking = (currentClient.washes_completed_for_loyalty || 0);
      newWashesCompleted = washesBeforeCurrentBooking + 1;
      console.log(`Washes before: ${washesBeforeCurrentBooking}, new washes completed: ${newWashesCompleted}`);

      if (newWashesCompleted === freeWashThreshold) {
        freeWashAvailable = true;
        console.log("Free wash is now available!");
      }
    } else {
        newWashesCompleted = 0;
        console.log("Loyalty program not enabled or no client.");
    }

    const bookingSql = `INSERT INTO bookings (
      client_id, vehicle_id, payment_method, staff_notes, status,
      queue_position, is_sale, total_price, tyre_polish, booking_date, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`;

    const bookingValues = [
      clientId,
      vehicleId,
      payment_method,
      staff_notes || null,
      isSale ? 'completed' : 'pending',
      isSale ? null : queue_position,
      isSale ? 1 : 0,
      finalCalculatedPrice,
      tyre_polish ? 1 : 0,
      new Date().toISOString(),
    ];

    console.log("Inserting new booking with values:", bookingValues);
    const bookingResult = await run(bookingSql, bookingValues);
    console.log("Booking insertion result:", bookingResult);
    console.log("New booking ID:", bookingResult.lastID);

    if (companySettings.loyalty_program_enabled && clientId) {
        console.log("Updating client washes_completed_for_loyalty.");
        await run('UPDATE clients SET washes_completed_for_loyalty = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [newWashesCompleted, clientId]);
    }

    for (const item of selected_services) {
        console.log("Processing service item:", item);
        let priceToBook = item.price_at_booking;

        if (item.item_type === 'wash' && vehicle_size_id) {
            console.log(`Fetching wash price for wash_type_id: ${item.item_id} and vehicle_size_id: ${vehicle_size_id}`);
            const washPriceResult = await get(
                'SELECT price FROM wash_type_vehicle_prices WHERE wash_type_id = ? AND vehicle_size_id = ?',
                [item.item_id, vehicle_size_id]
            );
            console.log("Wash price query result:", washPriceResult);
            if (washPriceResult) {
                priceToBook = washPriceResult.price;
            } else {
                console.warn(`No price found for wash_type_id ${item.item_id} and vehicle_size_id ${vehicle_size_id}. Using frontend price.`);
            }
        }
        console.log("Price to book for item", item.item_id, ":", priceToBook);

      await run(
        'INSERT INTO booking_items (booking_id, item_id, item_type, quantity, price_at_booking) VALUES (?, ?, ?, ?, ?)',
        [bookingResult.lastID, item.item_id, item.item_type, item.quantity, priceToBook]
      );
      console.log("Inserted booking item:", item.item_id);
    }

    for (const item of selected_tuckshop_items) {
      console.log("Processing tuckshop item:", item);
      await run(
        'INSERT INTO booking_items (booking_id, item_id, item_type, quantity, price_at_booking) VALUES (?, ?, ?, ?, ?)',
        [bookingResult.lastID, item.item_id, item.item_type, item.quantity, item.price_at_booking]
      );
      console.log("Inserted tuckshop item:", item.item_id);
    }

    const finalBookingDetails = {
      id: bookingResult.lastID,
      queue_position: isSale ? null : queue_position,
      totalPrice: finalCalculatedPrice,
      freeWashAvailable: freeWashAvailable,
      clientId: clientId,
    };

    console.log("Booking creation successful. Returning response:", finalBookingDetails);
    return NextResponse.json({
      success: true,
      message: 'Booking created successfully',
      bookingId: bookingResult.lastID,
      freeWashAvailable,
      clientId,
      company_settings: companySettings
    });

  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json({ success: false, message: error.message, error: error.stack }, { status: 500 });
  }
}