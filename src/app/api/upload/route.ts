import { NextRequest, NextResponse } from 'next/server'
import { verifyAuthToken, successResponse, errorResponse, unauthorizedResponse } from '@/lib/auth'
import cloudinary, { CLOUDINARY_FOLDERS, getCloudinaryImages } from '@/lib/cloudinary'

// GET - list all media files
export async function GET(request: NextRequest) {
  const auth = await verifyAuthToken(request)
  if (!auth.authenticated) return unauthorizedResponse(auth.error)

  try {
    const result = await getCloudinaryImages('portfolio')
    if (!result.success) return errorResponse('Failed to fetch media')

    const files = (result.data as Record<string, unknown>[]).map((r) => ({
      id: r.asset_id as string,
      publicId: r.public_id as string,
      url: r.url as string,
      secureUrl: r.secure_url as string,
      format: r.format as string,
      width: r.width as number | undefined,
      height: r.height as number | undefined,
      bytes: r.bytes as number,
      resourceType: r.resource_type as string,
      folder: r.folder as string | undefined,
      createdAt: r.created_at as string,
    }))

    return successResponse(files)
  } catch (error) {
    console.error('GET /api/upload error:', error)
    return errorResponse('Failed to fetch media')
  }
}

// POST - upload a file
export async function POST(request: NextRequest) {
  const auth = await verifyAuthToken(request)
  if (!auth.authenticated) return unauthorizedResponse(auth.error)

  // 1. Validate credentials are present
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET

  if (!cloudName || !apiKey || !apiSecret) {
    const missing = [
      !cloudName && 'NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME',
      !apiKey && 'CLOUDINARY_API_KEY',
      !apiSecret && 'CLOUDINARY_API_SECRET',
    ].filter(Boolean).join(', ')

    console.error(`Missing Cloudinary env vars: ${missing}`)
    return NextResponse.json(
      { success: false, error: `Missing Cloudinary configuration: ${missing}` },
      { status: 500 }
    )
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const folder = (formData.get('folder') as string) || CLOUDINARY_FOLDERS.MEDIA

    if (!file) return errorResponse('No file provided', 400)

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      return errorResponse('File too large. Maximum size is 10MB.', 400)
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const base64 = `data:${file.type};base64,${buffer.toString('base64')}`

    console.log(`Uploading to Cloudinary: folder=${folder}, type=${file.type}, size=${file.size}`)

    const result = await cloudinary.uploader.upload(base64, {
      folder,
      resource_type: 'auto',
      // These options help avoid 403 on some account configurations
      use_filename: false,
      unique_filename: true,
      overwrite: false,
    })

    console.log(`Cloudinary upload success: ${result.public_id}`)
    return successResponse(result, 'File uploaded successfully')

  } catch (error: unknown) {
    // Detailed error logging
    const err = error as { message?: string; http_code?: number; name?: string }
    console.error('Cloudinary upload error details:', {
      message: err?.message,
      http_code: err?.http_code,
      name: err?.name,
    })

    // Specific error messages for common issues
    if (err?.http_code === 403) {
      return NextResponse.json(
        {
          success: false,
          error: 'Cloudinary authentication failed (403). Check your API Key and API Secret in .env.local. Make sure CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET are correct.',
          debug: {
            cloud_name_set: !!cloudName,
            api_key_set: !!apiKey,
            api_key_preview: apiKey ? apiKey.slice(0, 6) + '...' : null,
            api_secret_set: !!apiSecret,
          },
        },
        { status: 500 }
      )
    }

    if (err?.http_code === 401) {
      return NextResponse.json(
        { success: false, error: 'Cloudinary credentials invalid (401). Regenerate your API credentials at cloudinary.com/console.' },
        { status: 500 }
      )
    }

    return errorResponse(`Upload failed: ${err?.message || 'Unknown error'}`)
  }
}
