import { NextResponse } from 'next/server'
import { v2 as cloudinary } from 'cloudinary'

/**
 * GET /api/upload/check
 * Tests actual upload permission by uploading a tiny 1x1 PNG then deleting it.
 */
export async function GET() {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET

  const envStatus = {
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: cloudName ? `✅ "${cloudName}"` : '❌ MISSING',
    CLOUDINARY_API_KEY: apiKey ? `✅ "${apiKey.slice(0, 6)}..."` : '❌ MISSING',
    CLOUDINARY_API_SECRET: apiSecret ? `✅ "${apiSecret.slice(0, 4)}..."` : '❌ MISSING',
  }

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json({
      success: false,
      error: 'Missing env vars in .env.local',
      env: envStatus,
    })
  }

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true })

  // 1x1 transparent PNG as base64 — smallest possible valid image
  const tiny1x1png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

  try {
    // Try uploading the tiny image
    const result = await cloudinary.uploader.upload(tiny1x1png, {
      folder: 'portfolio/_test',
      public_id: `test_${Date.now()}`,
      resource_type: 'image',
    })

    // Clean up — delete the test image
    await cloudinary.uploader.destroy(result.public_id).catch(() => null)

    return NextResponse.json({
      success: true,
      message: '✅ Upload works! Cloudinary is configured correctly.',
      env: envStatus,
      uploaded_to: result.secure_url,
    })
  } catch (error: unknown) {
    const err = error as { message?: string; http_code?: number; error?: { message: string } }
    const msg = err?.error?.message || err?.message || 'Unknown error'
    const code = err?.http_code

    return NextResponse.json({
      success: false,
      error: `Upload test failed (HTTP ${code ?? 'unknown'}): ${msg}`,
      env: envStatus,
      raw_error: msg,
      fix: code === 403 || code === 401 || msg.includes('permission') || msg.includes('forbidden')
        ? 'Go to https://console.cloudinary.com/settings/api-keys → Edit your API key → enable Upload + Write permissions, OR generate a new key with all permissions enabled.'
        : 'Unknown error — check your Cloudinary account status.',
    })
  }
}
