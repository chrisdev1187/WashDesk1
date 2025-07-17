import { NextResponse } from "next/server";
import { query, run, get } from "@/lib/db";

export async function GET() {
  try {
    const { rows: valetServices } = await query(`
      SELECT vs.*, 
             GROUP_CONCAT(vsvp.price || '_' || vz.name || '_' || vsvp.vehicle_size_id) AS prices_by_size
      FROM valet_services vs
      LEFT JOIN valet_service_vehicle_prices vsvp ON vs.id = vsvp.valet_service_id
      LEFT JOIN vehicle_sizes vz ON vsvp.vehicle_size_id = vz.id
      GROUP BY vs.id
      ORDER BY vs.name ASC
    `);

    const formattedValetServices = valetServices.map(vs => {
      const prices = {};
      if (vs.prices_by_size) {
        vs.prices_by_size.split(',').forEach(priceWithSize => {
          const [price, sizeName, sizeId] = priceWithSize.split('_');
          prices[sizeName] = parseFloat(price);
          prices[`price_for_size_${sizeId}`] = parseFloat(price);
        });
      }
      return { ...vs, prices_by_size: prices };
    });

    return NextResponse.json({
      success: true,
      data: formattedValetServices,
    });
  } catch (error) {
    console.error("Error retrieving valet services:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to retrieve valet services",
        details: error.message,
      },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const { name, prices_by_size } = await req.json();

    if (!name || !prices_by_size) {
      return NextResponse.json({ success: false, error: 'Name and prices by size are required for valet service.' }, { status: 400 });
    }

    // Fetch valid vehicle sizes from the database
    const { rows: vehicleSizesData } = await query('SELECT id FROM vehicle_sizes');
    const validVehicleSizeIds = new Set(vehicleSizesData.map(size => size.id));

    const valetServiceResult = await run(
      'INSERT INTO valet_services (name) VALUES (?)',
      [name]
    );
    const valetServiceId = valetServiceResult.lastID;

    if (valetServiceId === undefined || valetServiceId === null) {
        const criticalError = `Critical Error: valetServiceId is undefined or null after valet_services insertion. Value: ${valetServiceId}`; 
        console.error('[API POST Valet]', criticalError); 
        throw new Error(criticalError);
    }

    // Insert prices into valet_service_vehicle_prices
    for (const key in prices_by_size) {
      if (key.startsWith('price_for_size_')) {
        const vehicle_size_id_str = key.replace('price_for_size_', '');
        let vehicle_size_id = parseInt(vehicle_size_id_str, 10);
        const price = parseFloat(prices_by_size[key]);

        if (isNaN(vehicle_size_id)) {
            const sizeName = key.replace('price_for_size_', ''); 
            const existingSize = await get('SELECT id FROM vehicle_sizes WHERE name = ?', [sizeName]);
            if (existingSize) {
                vehicle_size_id = existingSize.id;
            } else {
                console.error(`[API POST Valet] Could not determine a valid vehicle_size_id for key '${key}'. Skipping price insertion for this entry.`);
                continue; 
            }
        }

        if (isNaN(price)) {
            console.error(`[API POST Valet] Invalid price detected for key '${key}': ${prices_by_size[key]}. Skipping price insertion.`);
            continue; 
        }

        if (!validVehicleSizeIds.has(vehicle_size_id)) {
            console.error(`[API POST Valet] Invalid or unknown vehicle_size_id '${vehicle_size_id}' for key '${key}'. Not found in valid IDs: ${Array.from(validVehicleSizeIds).join(',')}. Skipping price insertion.`);
            continue; 
        }

        try {
          await run(
            'INSERT INTO valet_service_vehicle_prices (valet_service_id, vehicle_size_id, price) VALUES (?, ?, ?)',
            [valetServiceId, vehicle_size_id, price]
          );
        } catch (priceError) {
          console.error(`[API POST Valet] Error inserting price for key '${key}':`, priceError);
        }
      }
    }

    return NextResponse.json({ success: true, message: 'Valet service added successfully', id: valetServiceId });
  } catch (error) {
    console.error('Error adding valet service:', error);
    return NextResponse.json({ success: false, message: 'Error adding valet service', error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const { id, name, prices_by_size } = await req.json();

    if (!id || !name || !prices_by_size) {
      return NextResponse.json({ success: false, error: 'ID, name, and prices by size are required for updating valet service.' }, { status: 400 });
    }

    // Fetch valid vehicle sizes from the database for validation
    const { rows: vehicleSizesData } = await query('SELECT id FROM vehicle_sizes');
    const validVehicleSizeIds = new Set(vehicleSizesData.map(size => size.id));

    // Update the valet_services table
    const valetServiceUpdateResult = await run(
      'UPDATE valet_services SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [name, id]
    );

    if (valetServiceUpdateResult.changes === 0) {
       console.log(`Valet service with ID ${id} not found or no changes to main fields, proceeding with price update.`);
    }

    // Delete existing prices for this valet service
    const deleteResult = await run('DELETE FROM valet_service_vehicle_prices WHERE valet_service_id = ?', [id]);

    // Insert new prices into valet_service_vehicle_prices
    for (const key in prices_by_size) {
      if (key.startsWith('price_for_size_')) {
        const vehicle_size_id_str = key.replace('price_for_size_', '');
        let vehicle_size_id = parseInt(vehicle_size_id_str, 10);
        const price = parseFloat(prices_by_size[key]);

        if (isNaN(vehicle_size_id)) {
            const sizeName = key.replace('price_for_size_', ''); 
            const existingSize = await get('SELECT id FROM vehicle_sizes WHERE name = ?', [sizeName]);
            if (existingSize) {
                vehicle_size_id = existingSize.id;
            } else {
                console.error(`[API PUT Valet] Could not determine a valid vehicle_size_id for key '${key}'. Skipping price update for this entry.`);
                continue; 
            }
        }

        if (isNaN(price)) {
            console.error(`[API PUT Valet] Invalid price detected for key '${key}': ${prices_by_size[key]}. Skipping price update.`);
            continue; 
        }

        if (!validVehicleSizeIds.has(vehicle_size_id)) {
            console.error(`[API PUT Valet] Invalid or unknown vehicle_size_id '${vehicle_size_id}' for key '${key}'. Not found in valid IDs: ${Array.from(validVehicleSizeIds).join(',')}. Skipping price update.`);
            continue; 
        }

        try {
          await run(
            'INSERT INTO valet_service_vehicle_prices (valet_service_id, vehicle_size_id, price) VALUES (?, ?, ?)',
            [id, vehicle_size_id, price]
          );
        } catch (priceError) {
          console.error(`[API PUT Valet] Error inserting price for key '${key}' during update:`, priceError);
        }
      }
    }

    return NextResponse.json({ success: true, message: 'Valet service updated successfully' });
  } catch (error) {
    console.error('Error updating valet service:', error);
    return NextResponse.json({ success: false, message: 'Error updating valet service', error: error.message }, { status: 500 });
  }
}