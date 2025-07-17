import { NextResponse } from "next/server";
import { query } from '@/lib/db';

export async function GET() {
  try {
    // Fetch all users with their subscription information
    const users = await query(`
      SELECT 
        u.id,
        u.name,
        u.email,
        u.created_at,
        u.status,
        COALESCE(us.plan_id, 'free') as current_plan,
        us.subscription_end
      FROM users u
      LEFT JOIN user_subscriptions us ON u.id = us.user_id 
        AND us.status = 'active' 
        AND us.subscription_end > CURRENT_TIMESTAMP
      ORDER BY u.created_at DESC
    `);

    // For each user, get their subscription history
    const usersWithHistory = await Promise.all(
      users.map(async (user) => {
        const subscriptions = await query(`
          SELECT plan_id, plan_name, status, created_at, subscription_end
          FROM user_subscriptions 
          WHERE user_id = ? 
          ORDER BY created_at DESC
        `, [user.id]);

        return {
          ...user,
          subscriptions
        };
      })
    );

    return NextResponse.json({
      success: true,
      users: usersWithHistory
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json({
      success: false,
      error: "Failed to fetch users"
    }, { status: 500 });
  }
} 