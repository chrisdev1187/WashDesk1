import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET(request, props) {
  const params = await props.params;
  try {
    const { filename } = params;
    const filePath = path.join(process.cwd(), "data", "bookings", filename);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        {
          success: false,
          error: "Report not found"
        },
        { status: 404 }
      );
    }

    // Read file content
    const fileContent = fs.readFileSync(filePath);

    // Create response with file content
    const response = new NextResponse(fileContent);
    
    // Set headers for file download
    response.headers.set("Content-Type", "text/csv");
    response.headers.set(
      "Content-Disposition",
      `attachment; filename="${filename}"`
    );

    return response;
  } catch (error) {
    console.error("Error downloading CSV report:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to download report"
      },
      { status: 500 }
    );
  }
} 