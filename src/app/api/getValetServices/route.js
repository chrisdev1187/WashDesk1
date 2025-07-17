import { query } from "@/lib/db";

export async function GET() {
  try {
    const { rows: valetServices } = await query("SELECT * FROM valet_services") || { rows: [] };
    const { rows: valetServicePrices } = await query("SELECT * FROM valet_service_vehicle_prices") || { rows: [] };

    const servicesMap = new Map();
    valetServices.forEach(service => {
      servicesMap.set(service.id, { ...service, prices_by_size: {} });
    });

    valetServicePrices.forEach(priceEntry => {
      const service = servicesMap.get(priceEntry.valet_service_id);
      if (service) {
        service.prices_by_size[`price_for_size_${priceEntry.vehicle_size_id}`] = priceEntry.price;
      }
    });

    const formattedValetServices = Array.from(servicesMap.values());

    return new Response(JSON.stringify({ success: true, valetServices: formattedValetServices }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error fetching valet services:", error);
    return new Response(JSON.stringify({ success: false, error: "Failed to fetch valet services", details: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
} 