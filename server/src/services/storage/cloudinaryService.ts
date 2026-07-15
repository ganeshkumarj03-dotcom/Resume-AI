import { v2 as cloudinary } from 'cloudinary';
import { config } from '../../config';

// Configure Cloudinary
cloudinary.config({
  cloud_name: config.cloudinaryCloudName,
  api_key: config.cloudinaryApiKey,
  api_secret: config.cloudinaryApiSecret,
});

/**
 * Upload a file buffer to Cloudinary.
 * Returns the secure URL of the uploaded file.
 */
export async function uploadToCloudinary(
  buffer: Buffer,
  fileName: string,
  folder: string = 'resumes'
): Promise<string> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `ratemyresume/${folder}`,
        resource_type: 'raw',
        public_id: fileName.replace(/\.[^/.]+$/, ''), // Remove extension
        format: fileName.split('.').pop(),
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          reject(new Error('Failed to upload file'));
        } else {
          resolve(result!.secure_url);
        }
      }
    );

    uploadStream.end(buffer);
  });
}

/**
 * Delete a file from Cloudinary.
 */
export async function deleteFromCloudinary(publicId: string): Promise<void> {
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'raw' });
  } catch (error) {
    console.error('Cloudinary delete error:', error);
  }
}

export default cloudinary;
