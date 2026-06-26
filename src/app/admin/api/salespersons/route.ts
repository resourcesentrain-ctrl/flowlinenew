import { NextResponse } from 'next/server';
import { generateJWT } from '@/lib/jwt';

interface User {
  _id: string;
  name: string;
  role: string;
}

interface Salesperson {
  _id: string;
  name: string;
}

export async function GET() {
  try {
    // Generate JWT token for authentication
    const token = generateJWT({ 
      id: 'flowline-admin',
      email: 'admin@flowline.com',
      role: 'admin'
    });

    const res = await fetch('https://proskill.wydex.co/api/users', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!res.ok) {
      return NextResponse.json({ error: 'Failed to fetch salespersons' }, { status: 500 });
    }
    const data = await res.json();
    // Filter for users with name and _id, and exclude teamleader and admin
    const salespersons: Salesperson[] = Array.isArray(data)
      ? data.filter((u: User) => u.name && u._id && u.role !== 'admin' && u.role !== 'teamleader').map((u: User) => ({ _id: u._id, name: u.name }))
      : [];
    return NextResponse.json({ salespersons });
  } catch {
    return NextResponse.json({ error: 'Error fetching salespersons' }, { status: 500 });
  }
}
