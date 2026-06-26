import { NextResponse } from 'next/server';

// Replace with your DB logic
let permissionsStore: Record<string, string[]> = {};

export async function GET() {
  return NextResponse.json(permissionsStore);
}

export async function POST(request: Request) {
  const data = await request.json();
  permissionsStore = data; // Save to DB in production
  return NextResponse.json({ success: true });
}