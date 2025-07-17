import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const reportsDir = path.join(process.cwd(), "data", "bookings");
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }

    // Read all files in the directory
    const files = fs.readdirSync(reportsDir);
    
    // Filter for CSV files and get their stats
    const reports = files
      .filter(file => file.endsWith(".csv"))
      .map(filename => {
        const filePath = path.join(reportsDir, filename);
        const stats = fs.statSync(filePath);
        return {
          filename,
          created_at: stats.birthtime,
          size: stats.size
        };
      })
      .sort((a, b) => b.created_at - a.created_at); // Sort by creation date, newest first

    return NextResponse.json({
      success: true,
      reports
    });
  } catch (error) {
    console.error("Error fetching CSV reports:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch CSV reports"
      },
      { status: 500 }
    );
  }
} 