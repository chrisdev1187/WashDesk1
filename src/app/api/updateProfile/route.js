import { NextResponse } from "next/server";
import { query } from '@/lib/db';

export async function PUT(request) {
  try {
    const body = await request.json();
    const { name, email, phone, company, address } = body;

    // For now, we'll use a default user ID of 1
    // In a real app with Vercel Auth, this would come from the session
    const userId = 1;

    // Update user profile
    await query(
      `UPDATE users 
       SET name = ?, email = ?, phone = ?, company = ?, address = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [name, email, phone, company, address, userId]
    );

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    return NextResponse.json({
      success: false,
      error: "Failed to update profile"
    }, { status: 500 });
  }
} 