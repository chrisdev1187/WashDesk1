import { NextResponse } from "next/server";
import { query } from "../../../lib/db";

export async function GET() {
  try {
    const { rows: tuckshopItems } = await query(`
      SELECT id, name, price, created_at, updated_at
      FROM tuckshop_items
      ORDER BY name ASC
    `);

    return NextResponse.json({
      success: true,
      tuckshopItems,
    });
  } catch (error) {
    console.error("Error retrieving tuckshop items:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to retrieve tuckshop items",
        details: error.message,
      },
      { status: 500 }
    );
  }
} 