import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const response = await fetch('https://exam.proskilledu.com/api/dashboard', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    return NextResponse.json({ 
      success: true, 
      data: data.submissions || [],
      message: 'Exam dashboard data fetched successfully'
    });
  } catch (error) {
    console.error('Error fetching exam dashboard:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch exam dashboard data',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 