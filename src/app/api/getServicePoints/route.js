import { NextResponse } from "next/server";
import { query } from '@/lib/db';

export async function GET() {
  try {
    console.log('Fetching service points...');

    // Get wash types with points
    const washTypes = await query(`
      SELECT wt.id, wt.name, COALESCE(sp.points_per_service, 1) as points
      FROM wash_types wt
      LEFT JOIN service_points sp ON sp.service_type = 'wash' AND sp.service_id = wt.id
    `);
    console.log('Wash types found:', washTypes?.length || 0);

    // Get additional services with points
    const additionalServices = await query(`
      SELECT as.id, as.name, COALESCE(sp.points_per_service, 1) as points
      FROM additional_services as
      LEFT JOIN service_points sp ON sp.service_type = 'additional_service' AND sp.service_id = as.id
    `);
    console.log('Additional services found:', additionalServices?.length || 0);

    // Get valet services with points
    const valetServices = await query(`
      SELECT vs.id, vs.name, COALESCE(sp.points_per_service, 1) as points
      FROM valet_services vs
      LEFT JOIN service_points sp ON sp.service_type = 'valet' AND sp.service_id = vs.id
    `);
    console.log('Valet services found:', valetServices?.length || 0);

    return NextResponse.json({
      success: true,
      servicePoints: {
        washTypes: washTypes || [],
        additionalServices: additionalServices || [],
        valetServices: valetServices || []
      }
    });
  } catch (error) {
    console.error("Error getting service points:", error);
    return NextResponse.json(
      { success: false, error: "Failed to get service points", details: error.message },
      { status: 500 }
    );
  }
} 