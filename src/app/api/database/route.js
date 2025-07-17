import { query } from "../../../../src/lib/db";
import { NextResponse } from "next/server";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const tableName = searchParams.get('table');

  if (!tableName) {
    // If no table name is provided, return a list of all tables
    try {
      const { rows: tables } = await query("SELECT name FROM sqlite_master WHERE type='table'");
      return NextResponse.json({ success: true, data: tables.map(t => t.name) });
    } catch (error) {
      console.error('Error fetching table names:', error);
      return NextResponse.json({ success: false, message: 'Error fetching table names', error: error.message }, { status: 500 });
    }
  }

  // If a table name is provided, return its content
  try {
    const { rows: data } = await query(`SELECT * FROM ${tableName}`);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error(`Error fetching data from table ${tableName}:`, error);
    return NextResponse.json({ success: false, message: `Error fetching data from table ${tableName}`, error: error.message }, { status: 500 });
  }
}