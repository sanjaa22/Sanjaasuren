import { v2 as cloudinary } from 'cloudinary'

// Configure on every import to pick up env vars correctly in Next.js
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
})

export default cloudinary

export const CLOUDINARY_FOLDERS = {
  PROJECTS: 'portfolio/projects',
  AVATAR: 'portfolio/avatar',
  MEDIA: 'portfolio/media',
  RESUME: 'portfolio/resume',
}

export async function uploadToCloudinary(
  file: string,
  folder: string,
  options?: Record<string, unknown>
) {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder,
      resource_type: 'auto',
      ...options,
    })
    return { success: true, data: result }
  } catch (error) {
    console.error('Cloudinary upload error:', error)
    return { success: false, error: 'Upload failed' }
  }
}

export async function deleteFromCloudinary(publicId: string, resourceType: string = 'image') {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType as 'image' | 'video' | 'raw',
    })
    return { success: true, data: result }
  } catch (error) {
    console.error('Cloudinary delete error:', error)
    return { success: false, error: 'Delete failed' }
  }
}

export async function getCloudinaryImages(folder: string) {
  try {
    const result = await cloudinary.search
      .expression(`folder:${folder}`)
      .sort_by('created_at', 'desc')
      .max_results(50)
      .execute()
    return { success: true, data: result.resources }
  } catch (error) {
    console.error('Cloudinary search error:', error)
    return { success: false, error: 'Search failed' }
  }
}
