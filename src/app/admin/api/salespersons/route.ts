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

const defaultSalespersons: Salesperson[] = [
  { _id: 'sp1', name: 'Salesperson 1' },
  { _id: 'sp2', name: 'Salesperson 2' },
  { _id: 'sp3', name: 'Salesperson 3' }
];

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
      console.warn('Failed to fetch salespersons from remote API. Using fallback list.');
      return NextResponse.json({ salespersons: defaultSalespersons });
    }
    const data = await res.json();
    // Filter for users with name and _id, and exclude teamleader and admin
    const salespersons: Salesperson[] = Array.isArray(data)
      ? data.filter((u: User) => u.name && u._id && u.role !== 'admin' && u.role !== 'teamleader').map((u: User) => ({ _id: u._id, name: u.name }))
      : [];
    return NextResponse.json({ salespersons: salespersons.length > 0 ? salespersons : defaultSalespersons });
  } catch (err) {
    console.error('Error fetching salespersons, using fallback:', err);
    return NextResponse.json({ salespersons: defaultSalespersons });
  }
}
