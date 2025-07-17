import { query, run } from "@/lib/db";
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const { rows: washTypes } = await query(`
      SELECT wt.*, 
             GROUP_CONCAT(wvp.price || '_' || vs.name || '_' || wvp.vehicle_size_id) AS prices_by_size
      FROM wash_types wt
      LEFT JOIN wash_type_vehicle_prices wvp ON wt.id = wvp.wash_type_id
      LEFT JOIN vehicle_sizes vs ON wvp.vehicle_size_id = vs.id
      GROUP BY wt.id
      ORDER BY wt.display_order ASC
    `);

    const formattedWashTypes = washTypes.map(wt => {
      const prices = {};
      if (wt.prices_by_size) {
        wt.prices_by_size.split(',').forEach(priceWithSize => {
          const [price, sizeName, sizeId] = priceWithSize.split('_');
          prices[sizeName] = parseFloat(price);
          // Also store price by ID for easier lookup in frontend forms
          prices[`price_for_size_${sizeId}`] = parseFloat(price);
        });
      }
      return { ...wt, prices_by_size: prices };
    });

    return NextResponse.json({ success: true, data: formattedWashTypes });
  } catch (error) {
    console.error('Error fetching wash types:', error);
    return NextResponse.json({ success: false, message: 'Error fetching wash types', error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch (parseError) {
    console.error('[API POST /washTypes] JSON parse error:', parseError);
    return NextResponse.json({ success: false, message: 'Invalid JSON body.', error: parseError.message }, { status: 400 });
  }

  const { name, display_order, prices_by_size } = body;

  if (!name) {
    return NextResponse.json({ error: "Name is required for creating wash type" }, { status: 400 });
  }

  let washTypeId = null;
  try {
    const washTypeResult = await run(
      'INSERT INTO wash_types (name, display_order) VALUES (?, ?)',
      [name, display_order]
    );
    washTypeId = washTypeResult.lastID;

    if (washTypeId === undefined || washTypeId === null) {
      throw new Error(`Critical Error: washTypeId is undefined or null after wash_types insertion. Value: ${washTypeId}`);
    }

    if (prices_by_size) {
      const { rows: vehicleSizesData } = await query(`SELECT id, name FROM vehicle_sizes`);
      const validVehicleSizeIds = new Set(vehicleSizesData.map(size => size.id));

      for (const key in prices_by_size) {
        if (key.startsWith('price_for_size_')) {
          const vehicle_size_id_str = key.replace('price_for_size_', '');
          const price = parseFloat(prices_by_size[key]);
          
          let vehicle_size_id_num = parseInt(vehicle_size_id_str, 10);

          if (isNaN(vehicle_size_id_num) || !validVehicleSizeIds.has(vehicle_size_id_num)) {
              const { rows: sizeLookup } = await query(`SELECT id FROM vehicle_sizes WHERE name = ?`, [vehicle_size_id_str]);
              if (sizeLookup.length > 0) {
                  vehicle_size_id_num = sizeLookup[0].id;
              } else {
                  throw new Error(`Invalid vehicle size specification for price key '${key}'. Input was '${vehicle_size_id_str}'. Please ensure all vehicle sizes are valid IDs or names.`);
              }
          }

          if (isNaN(price)) {
              throw new Error(`Invalid price value '${prices_by_size[key]}' for price key '${key}'. Price must be a number.`);
          }
          
          try {
            await run(
              'INSERT INTO wash_type_vehicle_prices (wash_type_id, vehicle_size_id, price) VALUES (?, ?, ?)',
              [washTypeId, vehicle_size_id_num, price]
            );
          } catch (priceError) {
            throw new Error(`Failed to insert price for vehicle_size_id ${vehicle_size_id_num}. Details: ${priceError.message}`);
          }
        }
      }
    } else {
    }

    return NextResponse.json({ success: true, message: 'Wash type created successfully', id: washTypeId });
  } catch (error) {
    console.error('Error creating wash type:', error);
    return NextResponse.json({ success: false, message: 'Error creating wash type', error: error.message, details: error.stack }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { id, name, display_order, prices_by_size } = await request.json();

    if (!id || !name || !prices_by_size) {
      return NextResponse.json({ error: "ID, name, and prices by size are required for updating wash type" }, { status: 400 });
    }

    const washTypeUpdateResult = await run(
      'UPDATE wash_types SET name = ?, display_order = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [name, display_order, id]
    );

    if (washTypeUpdateResult.changes === 0) {
    }

    await run('DELETE FROM wash_type_vehicle_prices WHERE wash_type_id = ?', [id]);

    for (const vehicleSizeId in prices_by_size) {
      const price = prices_by_size[vehicleSizeId];
      await run(
        'INSERT INTO wash_type_vehicle_prices (wash_type_id, vehicle_size_id, price) VALUES (?, ?, ?)',
        [id, parseInt(vehicleSizeId), parseFloat(price)]
      );
    }

    return NextResponse.json({ success: true, message: 'Wash type updated successfully' });
  } catch (error) {
    console.error('Error updating wash type:', error);
    return NextResponse.json({ success: false, message: 'Error updating wash type', error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json({ error: "Missing required field: id" }, { status: 400 });
    }

    const result = await run(
      'DELETE FROM wash_types WHERE id = ?',
      [id]
    );

    if (result.changes === 0) {
      return NextResponse.json({ success: false, message: 'Wash type not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Wash type deleted successfully' });
  } catch (error) {
    console.error('Error deleting wash type:', error);
    return NextResponse.json({ success: false, message: 'Error deleting wash type', error: error.message }, { status: 500 });
  }
} 