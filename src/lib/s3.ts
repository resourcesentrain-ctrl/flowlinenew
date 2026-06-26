import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// Initialize S3 client
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
});

const BUCKET_NAME = process.env.S3_BUCKET || process.env.AWS_S3_BUCKET_NAME || 'wydexbucket';
const FOLDER_NAME = 'flowline-attendance';

export async function generatePresignedUploadUrl(fileName: string, contentType: string): Promise<{ uploadUrl: string; key: string }> {
  // Validate environment variables
  if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY || !BUCKET_NAME) {
    console.error('Missing AWS environment variables:', {
      hasAccessKey: !!process.env.AWS_ACCESS_KEY_ID,
      hasSecretKey: !!process.env.AWS_SECRET_ACCESS_KEY,
      hasBucketName: !!BUCKET_NAME,
      bucketName: BUCKET_NAME,
      region: process.env.AWS_REGION
    });
    throw new Error('AWS credentials not configured');
  }

  const key = `${FOLDER_NAME}/${Date.now()}_${fileName}`;
  
  console.log('Generating presigned URL with:', {
    bucket: BUCKET_NAME,
    key: key,
    contentType: contentType,
    region: process.env.AWS_REGION
  });
  
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    ContentType: contentType,
    // Remove ACL if bucket doesn't allow it
    // ACL: 'public-read',
  });

  try {
    const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 }); // 1 hour
    console.log(`Generated presigned upload URL for: ${key}`);
    return { uploadUrl, key };
  } catch (error) {
    console.error('Error generating presigned upload URL:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      name: error instanceof Error ? error.name : 'Unknown',
      stack: error instanceof Error ? error.stack : 'No stack'
    });
    
    // Try without ACL if it fails
    if (error instanceof Error && error.message.includes('AccessDenied')) {
      console.log('Retrying without ACL...');
      const commandWithoutAcl = new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
        ContentType: contentType,
      });
      
      try {
        const uploadUrl = await getSignedUrl(s3Client, commandWithoutAcl, { expiresIn: 3600 });
        console.log(`Generated presigned upload URL without ACL for: ${key}`);
        return { uploadUrl, key };
      } catch (retryError) {
        console.error('Retry failed:', retryError);
        throw new Error(`Failed to generate upload URL: ${retryError instanceof Error ? retryError.message : 'Unknown error'}`);
      }
    }
    
    throw new Error(`Failed to generate upload URL: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function uploadToS3(file: Buffer, fileName: string, contentType: string): Promise<string> {
  const key = `${FOLDER_NAME}/${Date.now()}_${fileName}`;
  
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: file,
    ContentType: contentType,
    ACL: 'public-read',
  });

  try {
    await s3Client.send(command);
    console.log(`File uploaded successfully: ${key}`);
    return key;
  } catch (error) {
    console.error('S3 upload error:', error);
    throw new Error('Failed to upload file to S3');
  }
}

export async function getSignedDownloadUrl(key: string): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
  });

  try {
    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 }); // 1 hour
    return signedUrl;
  } catch (error) {
    console.error('Error generating signed URL:', error);
    throw new Error('Failed to generate download URL');
  }
}

export function getPublicUrl(key: string): string {
  return `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${key}`;
} 