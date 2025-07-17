import { NextResponse } from "next/server";
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const { apiKey, deviceId } = await request.json();

    console.log('Updating TextBee config:', { apiKey: apiKey ? '***' : 'empty', deviceId: deviceId ? '***' : 'empty' });

    // Update or insert the configuration
    await query(
      'INSERT OR REPLACE INTO company_settings (id, api_key, device_id) VALUES (1, ?, ?)',
      [apiKey || '', deviceId || '']
    );

    return NextResponse.json({
      success: true,
      message: "TextBee configuration updated successfully"
    });
  } catch (error) {
    console.error("Error updating TextBee config:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update TextBee configuration" },
      { status: 500 }
    );
  }
} 