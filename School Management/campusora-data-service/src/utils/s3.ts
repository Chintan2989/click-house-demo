import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { env } from '../config/env';
import path from 'path';

// Initialize S3 Client
const s3Client = new S3Client({
  region: env.aws.region,
  credentials: {
    accessKeyId: env.aws.accessKeyId,
    secretAccessKey: env.aws.secretAccessKey,
  },
});

export interface UploadResult {
  url: string;
  key: string;
}

/**
 * Upload file to S3 bucket
 * @param file - Multer file object
 * @param folder - Folder path in S3 (e.g., 'organizations', 'campuses')
 * @returns Promise with S3 URL and key
 */
export const uploadFileToS3 = async (
  file: Express.Multer.File,
  folder: string = 'uploads'
): Promise<UploadResult> => {
  try {
    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext).replace(/\s+/g, '-');
    const fileName = `${name}-${timestamp}-${randomString}${ext}`;
    const key = `${folder}/${fileName}`;

    // Upload to S3
    const upload = new Upload({
      client: s3Client,
      params: {
        Bucket: env.aws.s3Bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: 'public-read', // Make files publicly accessible
      },
    });

    await upload.done();

    // Construct public URL
    const url = `https://${env.aws.s3Bucket}.s3.${env.aws.region}.amazonaws.com/${key}`;

    return { url, key };
  } catch (error) {
    console.error('S3 upload error:', error);
    throw new Error('Failed to upload file to S3');
  }
};

/**
 * Delete file from S3 bucket
 * @param key - S3 object key or full URL
 */
export const deleteFileFromS3 = async (key: string): Promise<void> => {
  try {
    // Extract key from URL if full URL is provided
    let s3Key = key;
    if (key.startsWith('http')) {
      const url = new URL(key);
      s3Key = url.pathname.substring(1); // Remove leading '/'
    }

    const command = new DeleteObjectCommand({
      Bucket: env.aws.s3Bucket,
      Key: s3Key,
    });

    await s3Client.send(command);
    console.log(`Deleted file from S3: ${s3Key}`);
  } catch (error) {
    console.error('S3 delete error:', error);
    // Don't throw error for delete failures
  }
};

/**
 * Upload multiple files to S3
 * @param files - Array of Multer file objects
 * @param folder - Folder path in S3
 * @returns Promise with array of upload results
 */
export const uploadFilesToS3 = async (
  files: Express.Multer.File[],
  folder: string = 'uploads'
): Promise<UploadResult[]> => {
  const uploadPromises = files.map((file) => uploadFileToS3(file, folder));
  return Promise.all(uploadPromises);
};
