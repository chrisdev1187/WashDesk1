import { NextResponse } from "next/server";
import { query } from '@/lib/db';

export async function GET() {
  try {
    console.log('Getting TextBee config...');
    
    // Always return a successful response with empty config as fallback
    const defaultConfig = {
      success: true,
      config: {
        apiKey: '',
        deviceId: ''
      }
    };

    try {
      const result = await query(
        'SELECT api_key, device_id FROM company_settings WHERE id = 1'
      );

      console.log('Query result:', result);

      if (result && result.rows && result.rows.length > 0) {
        return NextResponse.json({
          success: true,
          config: {
            apiKey: result.rows[0].api_key || '',
            deviceId: result.rows[0].device_id || ''
          }
        });
      } else {
        // If no settings exist, create default record
        console.log('Creating default company_settings record...');
        
        try {
          await query(
            'INSERT OR REPLACE INTO company_settings (id, api_key, device_id) VALUES (1, ?, ?)',
            ['', '']
          );
          
          return NextResponse.json(defaultConfig);
        } catch (insertError) {
          console.error('Error creating default record:', insertError);
          return NextResponse.json(defaultConfig);
        }
      }
    } catch (queryError) {
      console.error('Database query error:', queryError);
      return NextResponse.json(defaultConfig);
    }
  } catch (error) {
    console.error("Unexpected error in getTextBeeConfig:", error);
    
    // Always return a successful response to prevent page crashes
    return NextResponse.json({
      success: true,
      config: {
        apiKey: '',
        deviceId: ''
      }
    });
  }
} 