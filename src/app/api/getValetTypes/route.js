import { NextResponse } from 'next/server';
import { query } from '../../../lib/db'; // Assuming pool is now query

export async function GET() {
  try {
    const { rows: valetServices } = await query('SELECT * FROM valet_services ORDER BY id');
    
    return NextResponse.json({ success: true, valetTypes: valetServices });
  } catch (error) {
    console.error('Error fetching valet services:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch valet services' },
      { status: 500 }
    );
  }
} 