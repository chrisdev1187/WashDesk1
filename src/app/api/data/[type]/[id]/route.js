import { query } from "../../../../../lib/db";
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

export async function GET(req, { params }) {
    const { type } = params;
    const { searchParams } = new URL(req.url);
    const includeInactive = searchParams.get('include_inactive') === 'true';

    if (!allowedTypes[type]) {
        return NextResponse.json({ success: false, error: 'Invalid data type requested.' }, { status: 400 });
    }

    const { tableName } = allowedTypes[type];
    
    try {
        let sqlQuery;
        sqlQuery = `SELECT * FROM ${tableName} ORDER BY display_order ASC, name ASC`;

        const { rows } = await query(sqlQuery);
        
        return NextResponse.json({ success: true, data: rows });

    } catch (error) {
        console.error(`Failed to fetch ${type}:`, error);
        return NextResponse.json({ success: false, error: `Failed to fetch ${type}.`, details: error.message }, { status: 500 });
    }
}

export async function PUT(req, { params }) {
    const { type, id } = params;

    if (!allowedTypes[type]) {
        return NextResponse.json({ success: false, error: 'Invalid data type requested.' }, { status: 400 });
    }

    const { tableName } = allowedTypes[type];
    const body = await req.json();
    const { name, display_order, description, prices_by_size, ...otherFields } = body;

    if (!id) {
        return NextResponse.json({ success: false, error: 'ID is required for update.' }, { status: 400 });
    }

    const updateFields = [];
    const updateValues = [];

    if (name !== undefined) { updateFields.push(`name = ?`); updateValues.push(name); }
    if (display_order !== undefined) { updateFields.push(`display_order = ?`); updateValues.push(display_order); }
    if (description !== undefined) { updateFields.push(`description = ?`); updateValues.push(description); }

    if ((type === 'washTypes' || type === 'valetServices') && prices_by_size) {
        const priceTableName = type === 'washTypes' ? 'wash_type_vehicle_prices' : 'valet_service_vehicle_prices';
        const foreignKeyColumn = type === 'washTypes' ? 'wash_type_id' : 'valet_service_id';

        await query(`DELETE FROM ${priceTableName} WHERE ${foreignKeyColumn} = ?`, [id]);

        for (const key in prices_by_size) {
            if (key.startsWith('price_for_size_')) {
                const vehicle_size_id = key.replace('price_for_size_', '');
                const price = parseFloat(prices_by_size[key]);
                if (!isNaN(price)) {
                    await query(
                        `INSERT INTO ${priceTableName} (${foreignKeyColumn}, vehicle_size_id, price) VALUES (?, ?, ?)`,
                        [id, vehicle_size_id, price]
                    );
                }
            }
        }
    }

    updateFields.push(`updated_at = CURRENT_TIMESTAMP`);

    if (updateFields.length === 0 && !(type === 'washTypes' || type === 'valetServices')) {
        return NextResponse.json({ success: false, error: 'No fields to update.' }, { status: 400 });
    }
    
    updateValues.push(id);

    try {
        const sqlQuery = `
            UPDATE ${tableName}
            SET ${updateFields.join(', ')}
            WHERE id = ?
        `;
        
        const result = await query(sqlQuery, updateValues);
        
        if (result.changes === 0 && !(type === 'washTypes' || type === 'valetServices')) {
            return NextResponse.json({ success: false, error: `${type} not found or no changes made.` }, { status: 404 });
        }
        
        const updatedItem = await query(`SELECT * FROM ${tableName} WHERE id = ?`, [id]);
        
        return NextResponse.json({ success: true, data: updatedItem });

    } catch (error) {
        console.error(`Failed to update ${type}:`, error);
        return NextResponse.json({ success: false, error: `Failed to update ${type}.`, details: error.message }, { status: 500 });
    }
}

export async function DELETE(req, { params }) {
    const { type, id } = params;
    if (!allowedTypes[type]) {
        return NextResponse.json({ success: false, error: 'Invalid data type requested.' }, { status: 400 });
    }

    const { tableName } = allowedTypes[type];

    if (!id) {
        return NextResponse.json({ success: false, error: 'ID is required for deletion.' }, { status: 400 });
    }

    try {
        if (type === 'washTypes' || type === 'valetServices') {
            const priceTableName = type === 'washTypes' ? 'wash_type_vehicle_prices' : 'valet_service_vehicle_prices';
            const foreignKeyColumn = type === 'washTypes' ? 'wash_type_id' : 'valet_service_id';
            await query(`DELETE FROM ${priceTableName} WHERE ${foreignKeyColumn} = ?`, [id]);
        }

        const sqlQuery = `DELETE FROM ${tableName} WHERE id = ?`;
        const result = await query(sqlQuery, [id]);

        if (result.changes === 0) {
            return NextResponse.json({ success: false, error: `${type} not found.` }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: `${type} deleted successfully.` });

    } catch (error) {
        console.error(`Failed to delete ${type}:`, error);
        return NextResponse.json({ success: false, error: `Failed to delete ${type}.`, details: error.message }, { status: 500 });
    }
}