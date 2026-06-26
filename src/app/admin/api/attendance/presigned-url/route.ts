import { NextRequest, NextResponse } from 'next/server';
import { generatePresignedUploadUrl } from '@/lib/s3';

export async function POST(req: NextRequest) {
  try {
    console.log('Presigned URL request received');
    
    const { fileName, contentType } = await req.json();
    console.log('Request data:', { fileName, contentType });

    if (!fileName || !contentType) {
      console.log('Missing required fields');
      return NextResponse.json({ 
        error: 'fileName and contentType are required' 
      }, { status: 400 });
    }

    console.log('Generating presigned URL...');
    const { uploadUrl, key } = await generatePresignedUploadUrl(fileName, contentType);
    console.log('Presigned URL generated successfully');

    return NextResponse.json({ 
      uploadUrl, 
      key,
      success: true 
    });
  } catch (error) {
    console.error('Error generating presigned URL:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      name: error instanceof Error ? error.name : 'Unknown',
      stack: error instanceof Error ? error.stack : 'No stack'
    });
    
    return NextResponse.json({ 
      error: 'Failed to generate upload URL',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 