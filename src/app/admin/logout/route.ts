import { NextResponse } from 'next/server';

export async function GET() {
  // This route can be used for server-side logout if needed
  // For now, we're handling logout client-side with localStorage
  return NextResponse.json({ message: 'Logout successful' });
} 