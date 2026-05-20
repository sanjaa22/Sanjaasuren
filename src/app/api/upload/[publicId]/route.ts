import { NextRequest } from 'next/server'
import { verifyAuthToken, successResponse, errorResponse, unauthorizedResponse } from '@/lib/auth'
import { deleteFromCloudinary } from '@/lib/cloudinary'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { publicId: string } }
) {
  const auth = await verifyAuthToken(request)
  if (!auth.authenticated) return unauthorizedResponse(auth.error)

  try {
    const publicId = decodeURIComponent(params.publicId)
    const result = await deleteFromCloudinary(publicId)

    if (!result.success) return errorResponse('Delete failed')

    return successResponse(null, 'File deleted')
  } catch (error) {
    console.error('DELETE /api/upload/[publicId] error:', error)
    return errorResponse('Delete failed')
  }
}
