import { query, run, get } from "@/lib/db";
import { NextResponse } from 'next/server';

const allowedTypes = {
    services: { tableName: 'additional_services', hasDisplayOrder: false },
    tuckshopItems: { tableName: 'tuckshop_items', hasDisplayOrder: false },
    washTypes: { tableName: 'wash_types', hasDisplayOrder: true },
    valetServices: { tableName: 'valet_services', hasDisplayOrder: false },
    vehicleSizes: { tableName: 'vehicle_sizes', hasDisplayOrder: false },
    loyaltyTiers: { tableName: 'loyalty_tiers', hasDisplayOrder: false },
    companySettings: { tableName: 'company_settings', hasDisplayOrder: false }
};

export async function GET(request, { params }) {
  const { type } = params || {};
  const config = allowedTypes[type];

  if (!type || !config) {
    console.error(`[API GET /data/[type]] Invalid or missing type parameter: ${type}`);
    return NextResponse.json({ success: false, message: 'Invalid data type requested or missing type parameter.' }, { status: 400 });
  }

  try {
    let sql = `SELECT * FROM ${config.tableName}`;
    if (config.hasDisplayOrder) {
      sql += ` ORDER BY display_order ASC`;
    }

    const data = await query(sql);

    // Special handling for wash_types and valet_services to include prices_by_size
    if (type === 'washTypes' || type === 'valetServices') {
      const priceTableName = type === 'washTypes' ? 'wash_type_vehicle_prices' : 'valet_service_vehicle_prices';
      const typeIdColumn = type === 'washTypes' ? 'wash_type_id' : 'valet_service_id';

      const pricesData = await query(`
        SELECT ${typeIdColumn}, vehicle_size_id, price 
        FROM ${priceTableName}
      `);

      const vehicleSizesData = await query('SELECT id, name FROM vehicle_sizes');

      const vehicleSizesMap = new Map(vehicleSizesData.map(size => [size.id, size.name]));

      const dataWithPrices = data.map(item => {
        const prices = {};
        pricesData.filter(p => p[typeIdColumn] === item.id).forEach(p => {
          const sizeName = vehicleSizesMap.get(p.vehicle_size_id);
          if (sizeName) {
            prices[`price_for_size_${p.vehicle_size_id}`] = parseFloat(p.price);
          }
        });
        return { ...item, prices_by_size: prices };
      });
      return NextResponse.json({ success: true, data: dataWithPrices });
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error(`Error retrieving ${type}:`, error);
    return NextResponse.json({ success: false, message: `Failed to retrieve ${type}.`, error: error.message }, { status: 500 });
  }
}

export async function POST(req, { params }) {
    console.log('--- POST function started in [type]/route.js ---'); // Very early log
    const { type } = params;
    const config = allowedTypes[type];

    if (!config) {
        return NextResponse.json({ success: false, message: 'Invalid data type requested.' }, { status: 400 });
    }

    let body;
    try {
        body = await req.json();
    } catch (parseError) {
        return NextResponse.json({ success: false, message: 'Invalid JSON body.', error: parseError.message }, { status: 400 });
    }

    console.log('[API POST] Received request body:', body); 

    if (!body.name) {
        return NextResponse.json({ success: false, message: 'Name is required.' }, { status: 400 });
    }

    let newItemId;
    const tableName = config.tableName;

    try {
        // Handle type-specific logic and database operations
        if (type === 'services' || type === 'tuckshopItems') {
            const { name, price } = body;
            // Ensure price is treated as a number
            const parsedPrice = parseFloat(price); 

            if (!name || isNaN(parsedPrice)) { // Check for NaN price after parsing
                console.error(`[API POST] Validation failed for ${type}: name=${name}, price=${price} (parsed: ${parsedPrice})`);
                return NextResponse.json({ success: false, message: 'Name and a valid price are required.' }, { status: 400 });
            }
            
            console.log(`[API POST] Inserting into ${tableName}: name=${name}, price=${parsedPrice}`);
            const result = await run(`INSERT INTO ${tableName} (name, price) VALUES (?, ?)`, [name, parsedPrice]);
            newItemId = result.lastID;
            console.log(`[API POST] Inserted ${type} with ID: ${newItemId}`);

        } else if (type === 'washTypes' || type === 'valetServices') {
            const { name, prices_by_size, display_order } = body;
            const priceTableName = type === 'washTypes' ? 'wash_type_vehicle_prices' : 'valet_service_vehicle_prices';
            const typeIdColumn = type === 'washTypes' ? 'wash_type_id' : 'valet_service_id';

            if (!name || !prices_by_size) {
                return NextResponse.json({ success: false, message: 'Name and prices by size are required.' }, { status: 400 });
            }

            const { rows: vehicleSizesData } = await query('SELECT id FROM vehicle_sizes');
            const validVehicleSizeIds = new Set(vehicleSizesData.map(size => size.id));
            console.log('[API POST] Valid Vehicle Size IDs from DB:', Array.from(validVehicleSizeIds));

            const mainInsertSql = config.hasDisplayOrder 
                ? `INSERT INTO ${tableName} (name, display_order) VALUES (?, ?)`
                : `INSERT INTO ${tableName} (name) VALUES (?)`;
            const mainInsertParams = config.hasDisplayOrder
                ? [name, parseInt(display_order, 10) || 0]
                : [name];

            const result = await run(mainInsertSql, mainInsertParams);
            newItemId = result.lastID;
            console.log(`[API POST] Inserted ${type} (main record) with ID: ${newItemId}`);

            if (newItemId === undefined || newItemId === null) {
                const criticalError = `Critical Error: newItemId is undefined or null after ${tableName} insertion. Value: ${newItemId}`; 
                console.error('[API POST]', criticalError); // Log this critical error explicitly
                throw new Error(criticalError); // Re-throw to be caught by main catch block
            }

            console.log('[API POST] Checking price processing condition: type=', type, 'prices_by_size=', prices_by_size);

            if ((type === 'washTypes' || type === 'valetServices') && prices_by_size) {
                for (const key in prices_by_size) {
                    if (key.startsWith('price_for_size_')) {
                        const vehicle_size_id_str = key.replace('price_for_size_', '');
                        let vehicle_size_id = parseInt(vehicle_size_id_str, 10);
                        const price = parseFloat(prices_by_size[key]);

                        // If parsing results in NaN, set to a known invalid ID (e.g., 0 or -1) to ensure validation catches it
                        if (isNaN(vehicle_size_id)) {
                            vehicle_size_id = 0; // Use 0 as an invalid ID to force failure in validVehicleSizeIds.has()
                        }

                        console.log(`[API POST] Debugging price entry: key=${key}, vehicle_size_id_str=${vehicle_size_id_str}, parsed_vehicle_size_id=${vehicle_size_id}, parsed_price=${price}`);
                        console.log(`[API POST] Current Valid Vehicle Size IDs: ${Array.from(validVehicleSizeIds).join(',')}`);

                        // AGGRESSIVE VALIDATION HERE
                        if (!validVehicleSizeIds.has(vehicle_size_id)) {
                            console.error(`[API POST] Invalid or unknown vehicle_size_id ${vehicle_size_id} for key ${key}. Not found in valid IDs. Skipping price insertion.`);
                            continue; // Skip this price entry if the vehicle_size_id is invalid
                        }

                        if (isNaN(price)) {
                            console.error(`[API POST] Invalid price detected for key ${key}: ${prices_by_size[key]}. Skipping price insertion.`);
                            continue; // Skip this price entry if price is invalid
                        }

                        // If all checks pass, attempt insertion
                        try {
                            console.log(`[API POST] Inserting price: newItemId: ${newItemId}, vehicle_size_id: ${vehicle_size_id}, price: ${price}`);
                            const priceInsertSql = `INSERT INTO ${priceTableName} (${typeIdColumn}, vehicle_size_id, price) VALUES (?, ?, ?)`;
                            console.log('[API POST] Price Insert SQL:', priceInsertSql);
                            console.log('[API POST] Price Insert Values:', [newItemId, vehicle_size_id, price]);
                            console.log('[API POST] Prepared price values for insertion:', { newItemId, vehicle_size_id, price });
                            await run(priceInsertSql, [newItemId, vehicle_size_id, price]);
                        } catch (priceError) {
                            console.error(`[API POST] Database error inserting price for key ${key}:`, priceError);
                            // It's crucial to return an error here to prevent partial data save
                            return NextResponse.json({ 
                                success: false, 
                                message: `Failed to add price for vehicle size ${vehicle_size_id}.`, 
                                error: priceError.message 
                            }, { status: 500 });
                        }
                    }
                }
            } else {
                console.warn('[API POST] prices_by_size missing or invalid for washTypes/valetServices, or type mismatch. Body:', body);
                // Optionally return an error if prices_by_size is mandatory for these types
            }
        } else if (type === 'vehicleSizes') { // Correct handling for vehicle_sizes
            const { name } = body;
            if (!name) {
                console.error(`[API POST] Validation failed for ${type}: name=${name}`);
                return NextResponse.json({ success: false, message: 'Name is required for vehicle sizes.' }, { status: 400 });
            }
            console.log(`[API POST] Inserting into ${tableName}: name=${name}`);
            const result = await run(`INSERT INTO ${tableName} (name) VALUES (?)`, [name]);
            newItemId = result.lastID;
            console.log(`[API POST] Inserted ${type} with ID: ${newItemId}`);
        }
        else {
            console.warn('[API POST] Unknown type encountered:', type);
            return NextResponse.json({ success: false, message: 'Unsupported data type for POST operation.' }, { status: 400 });
        }

        return NextResponse.json({ success: true, message: `${type} added successfully`, id: newItemId });

    } catch (error) {
        console.error(`Error in POST /api/data/${type}:`, error);
        return NextResponse.json({ success: false, message: `Failed to add ${type}.`, error: error.message }, { status: 500 });
    }
}

export async function PUT(req, { params }) {
    console.log('--- PUT function started in [type]/route.js ---'); // Early log
    const { type } = params;
    const config = allowedTypes[type];

    if (!config) {
        return NextResponse.json({ success: false, message: 'Invalid data type requested.' }, { status: 400 });
    }

    let body;
    try {
        body = await req.json();
    } catch (parseError) {
        return NextResponse.json({ success: false, message: 'Invalid JSON body for PUT.', error: parseError.message }, { status: 400 });
    }

    const { id, name, price, prices_by_size, display_order } = body;
    console.log('[API PUT] Received request body:', body);

    if (!id) {
        return NextResponse.json({ success: false, message: 'ID is required for update.' }, { status: 400 });
    }
    if (!name && price === undefined && !prices_by_size) { // Allow partial updates if only display_order changes
        return NextResponse.json({ success: false, message: 'Name, price, or prices by size are required for update.' }, { status: 400 });
    }

    const tableName = config.tableName;

    try {
        if (type === 'services' || type === 'tuckshopItems') {
            const parsedPrice = parseFloat(price);
            if (!name || isNaN(parsedPrice)) {
                return NextResponse.json({ success: false, message: 'Name and a valid price are required for update.' }, { status: 400 });
            }
            console.log(`[API PUT] Updating ${tableName} ID ${id}: name=${name}, price=${parsedPrice}`);
            const result = await run(`UPDATE ${tableName} SET name = ?, price = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [name, parsedPrice, id]);
            console.log(`[API PUT] Update result for ${tableName} ID ${id}: changes=${result.changes}`);

        } else if (type === 'washTypes' || type === 'valetServices') {
            const priceTableName = type === 'washTypes' ? 'wash_type_vehicle_prices' : 'valet_service_vehicle_prices';
            const typeIdColumn = type === 'washTypes' ? 'wash_type_id' : 'valet_service_id';

            // Update main record
            if (name !== undefined || display_order !== undefined) {
                let updateSql = `UPDATE ${tableName} SET updated_at = CURRENT_TIMESTAMP`;
                const updateParams = [];
                if (name !== undefined) {
                    updateSql += `, name = ?`;
                    updateParams.push(name);
                }
                if (config.hasDisplayOrder && display_order !== undefined) {
                    updateSql += `, display_order = ?`;
                    updateParams.push(parseInt(display_order, 10) || 0);
                }
                updateSql += ` WHERE id = ?`;
                updateParams.push(id);
                console.log(`[API PUT] Updating ${tableName} main record ID ${id}: SQL=${updateSql}, Params=${updateParams}`);
                const mainUpdateResult = await run(updateSql, updateParams);
                console.log(`[API PUT] Main record update result: changes=${mainUpdateResult.changes}`);
            }

            // Handle prices_by_size update
            if (prices_by_size) {
                const { rows: vehicleSizesData } = await query('SELECT id FROM vehicle_sizes');
                const validVehicleSizeIds = new Set(vehicleSizesData.map(size => size.id));
                console.log('[API PUT] Valid Vehicle Size IDs from DB:', Array.from(validVehicleSizeIds));

                console.log(`[API PUT] Deleting existing prices for ${type} ID ${id} from ${priceTableName}`);
                await run(`DELETE FROM ${priceTableName} WHERE ${typeIdColumn} = ?`, [id]);

                for (const key in prices_by_size) {
                    if (key.startsWith('price_for_size_')) {
                        const vehicle_size_id_str = key.replace('price_for_size_', '');
                        let vehicle_size_id = parseInt(vehicle_size_id_str, 10);
                        const price = parseFloat(prices_by_size[key]);

                        if (isNaN(vehicle_size_id)) {
                            console.warn(`[API PUT] Invalid numeric vehicle_size_id detected from key: ${key}. Setting to 0 for validation.`);
                            vehicle_size_id = 0; // Set to invalid to trigger error if not found by name
                        }

                        console.log(`[API PUT] Debugging price entry: key=${key}, vehicle_size_id_str=${vehicle_size_id_str}, parsed_vehicle_size_id=${vehicle_size_id}, parsed_price=${price}`);
                        console.log(`[API PUT] Current Valid Vehicle Size IDs: ${Array.from(validVehicleSizeIds).join(',')}`);

                        if (!validVehicleSizeIds.has(vehicle_size_id)) {
                            console.error(`[API PUT] Invalid or unknown vehicle_size_id ${vehicle_size_id} for key ${key}. Not found in valid IDs. Skipping price insertion.`);
                            continue; 
                        }
                        if (isNaN(price)) {
                            console.error(`[API PUT] Invalid price detected for key ${key}: ${prices_by_size[key]}. Skipping price insertion.`);
                            continue; 
                        }

                        try {
                            console.log(`[API PUT] Inserting new price: typeId: ${id}, vehicle_size_id: ${vehicle_size_id}, price: ${price}`);
                            await run(`INSERT INTO ${priceTableName} (${typeIdColumn}, vehicle_size_id, price) VALUES (?, ?, ?)`, [id, vehicle_size_id, price]);
                        } catch (priceError) {
                            console.error(`[API PUT] Database error inserting price during update for key ${key}:`, priceError);
                            return NextResponse.json({ 
                                success: false, 
                                message: `Failed to update price for vehicle size ${vehicle_size_id}.`, 
                                error: priceError.message 
                            }, { status: 500 });
                        }
                    }
                }
            } else {
                console.warn('[API PUT] prices_by_size missing or invalid for wash_types/valet_services during update. Body:', body);
            }
        } else if (type === 'vehicleSizes') { // Correct handling for vehicle_sizes
            const { name } = body;
            if (!name) {
                console.error(`[API PUT] Validation failed for ${type}: name=${name}`);
                return NextResponse.json({ success: false, message: 'Name is required for vehicle sizes.' }, { status: 400 });
            }
            console.log(`[API PUT] Updating ${tableName} ID ${id}: name=${name}`);
            const result = await run(`UPDATE ${tableName} SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [name, id]);
            console.log(`[API PUT] Update result for ${tableName} ID ${id}: changes=${result.changes}`);
        }
        else {
            console.warn('[API PUT] Unknown type encountered:', type);
            return NextResponse.json({ success: false, message: 'Unsupported data type for PUT operation.' }, { status: 400 });
        }

        return NextResponse.json({ success: true, message: `${type} updated successfully` });

    } catch (error) {
        console.error(`Error in PUT /api/data/${type}/${id}:`, error);
        return NextResponse.json({ success: false, message: `Failed to update ${type}.`, error: error.message }, { status: 500 });
    }
}

export async function DELETE(req, { params }) {
    console.log('--- DELETE function started in [type]/route.js ---');
    try { // Outer try-catch for any unexpected errors
        const { type, id } = params;

        console.log(`[API DELETE] Received request for type: ${type}, ID: ${id}`);

        const config = allowedTypes[type];

        if (!config) {
            console.error(`[API DELETE] Invalid or missing type parameter: ${type}`);
            return NextResponse.json({ success: false, message: 'Invalid data type requested.' }, { status: 400 });
        }

        if (!id) {
            console.error(`[API DELETE] ID is required for deletion. Type: ${type}`);
            return NextResponse.json({ success: false, message: 'ID is required for deletion.' }, { status: 400 });
        }

        const tableName = config.tableName;

        console.log(`[API DELETE] Attempting to delete from ${tableName} with ID: ${id}`);
        let result;
        try {
            result = await run(`DELETE FROM ${tableName} WHERE id = ?`, [id]);
            console.log(`[API DELETE] Database delete operation result for ${tableName} ID ${id}:`, result);
        } catch (dbError) {
            console.error(`[API DELETE] Database error during main deletion for ${tableName} ID ${id}:`, dbError);
            return NextResponse.json({ success: false, message: `Database error during deletion of ${type}.`, error: dbError.message }, { status: 500 });
        }

        if (result.changes === 0) {
            console.warn(`[API DELETE] No record found or deleted for ${tableName} with ID: ${id}. Sending 404.`);
            return NextResponse.json({ success: false, message: `No ${type} found with ID ${id} or no changes made.` }, { status: 404 });
        }

        // Special handling for wash_types and valet_services to delete associated prices
        if (type === 'washTypes') {
            const priceTableName = 'wash_type_vehicle_prices';
            const typeIdColumn = 'wash_type_id';
            console.log(`[API DELETE] Also attempting to delete from ${priceTableName} for ${typeIdColumn} ${id}`);
            try {
                await run(`DELETE FROM ${priceTableName} WHERE ${typeIdColumn} = ?`, [id]);
                console.log(`[API DELETE] Successfully deleted associated prices from ${priceTableName}`);
            } catch (priceDbError) {
                console.error(`[API DELETE] Database error deleting associated prices for wash_type ${id} from ${priceTableName}:`, priceDbError);
                // Decide if this error should block the main deletion success. For now, it will return 500.
                return NextResponse.json({ success: false, message: `Failed to delete associated wash type prices.`, error: priceDbError.message }, { status: 500 });
            }
        } else if (type === 'valetServices') {
            const priceTableName = 'valet_service_vehicle_prices';
            const typeIdColumn = 'valet_service_id';
            console.log(`[API DELETE] Also attempting to delete from ${priceTableName} for ${typeIdColumn} ${id}`);
            try {
                await run(`DELETE FROM ${priceTableName} WHERE ${typeIdColumn} = ?`, [id]);
                console.log(`[API DELETE] Successfully deleted associated prices from ${priceTableName}`);
            } catch (priceDbError) {
                console.error(`[API DELETE] Database error deleting associated prices for valet_service ${id} from ${priceTableName}:`, priceDbError);
                return NextResponse.json({ success: false, message: `Failed to delete associated valet service prices.`, error: priceDbError.message }, { status: 500 });
            }
        }

        console.log(`[API DELETE] Successfully completed deletion for ${type} with ID: ${id}. Sending success response.`);
        return NextResponse.json({ success: true, message: `${type} deleted successfully.` });

    } catch (outerError) {
        console.error(`[API DELETE] Uncaught error in DELETE function for type ${params.type} ID ${params.id}:`, outerError);
        return NextResponse.json({ success: false, message: `An unexpected error occurred during deletion.`, error: outerError.message }, { status: 500 });
    }
}