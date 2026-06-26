import { NextResponse } from 'next/server';

export async function GET() {
  try {
    console.log('Fetching complaints from external API...');
    const response = await fetch('https://complaints.proskilledu.com/api/complaints');
    
    if (!response.ok) {
      console.error('External API error:', response.status, response.statusText);
      return NextResponse.json(
        { error: 'Failed to fetch complaints', status: response.status },
        { status: response.status }
      );
    }
    
    const data = await response.json();
    // console.log('Complaints fetched successfully:', data);
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching complaints:', error);
    return NextResponse.json(
      { error: 'Failed to fetch complaints', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
