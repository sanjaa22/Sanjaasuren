'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Upload, Trash2, Copy, Check, Loader2, Image as ImageIcon, Film } from 'lucide-react'
import toast from 'react-hot-toast'
import { useDropzone } from 'react-dropzone'
import { useAuth } from '@/hooks/useAuth'
import { MediaFile } from '@/types'
import { formatFileSize, formatDate } from '@/lib/utils'

export default function AdminMediaPage() {
  const { getAuthHeaders } = useAuth()
  const [media, setMedia] = useState<MediaFile[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)

  const fetchMedia = useCallback(async () => {
    try {
      const headers = await getAuthHeaders()
      const res = await fetch('/api/upload', { headers: headers as Record<string, string> })
      const data = await res.json()
      if (data.success) setMedia(data.data)
    } catch {
      toast.error('Failed to load media')
    } finally {
      setLoading(false)
    }
  }, [getAuthHeaders])

  useEffect(() => { fetchMedia() }, [fetchMedia])

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (!acceptedFiles.length) return
    setUploading(true)

    for (const file of acceptedFiles) {
      try {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('folder', 'portfolio/media')

        const headers = await getAuthHeaders()
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: headers as Record<string, string>,
          body: formData,
        })
        const data = await res.json()
        if (data.success) {
          setMedia(prev => [data.data, ...prev])
          toast.success(`${file.name} uploaded!`)
        }
      } catch {
        toast.error(`Failed to upload ${file.name}`)
      }
    }
    setUploading(false)
  }, [getAuthHeaders])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'video/*': [] },
    multiple: true,
  })

  async function copyUrl(url: string, id: string) {
    await navigator.clipboard.writeText(url)
    setCopied(id)
    toast.success('URL copied!')
    setTimeout(() => setCopied(null), 2000)
  }

  async function handleDelete(file: MediaFile) {
    if (!confirm(`Delete "${file.publicId}"?`)) return
    setDeleting(file.id)
    try {
      const headers = await getAuthHeaders()
      const res = await fetch(`/api/upload/${encodeURIComponent(file.publicId)}`, {
        method: 'DELETE',
        headers: headers as Record<string, string>,
      })
      const data = await res.json()
      if (data.success) {
        setMedia(prev => prev.filter(m => m.id !== file.id))
        if (selected === file.id) setSelected(null)
        toast.success('File deleted')
      } else {
        toast.error(data.error || 'Delete failed')
      }
    } catch {
      toast.error('Delete failed')
    } finally {
      setDeleting(null)
    }
  }

  const selectedFile = media.find(m => m.id === selected)

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="font-display text-3xl text-[#E8F4FF]">Media Library<span className="text-[#38BDF8]">.</span></h1>
        <p className="font-body text-sm text-[rgba(148,185,220,0.5)] mt-1">{media.length} files stored in Cloudinary</p>
      </div>

      {/* Upload Zone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all mb-8 ${
          isDragActive ? 'border-[#38BDF8] bg-[#38BDF8]/5' : 'border-ink-700 hover:border-[#38BDF8]/50'
        }`}
      >
        <input {...getInputProps()} />
        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="animate-spin text-[#38BDF8]" size={32} />
            <p className="font-body text-sm text-[rgba(148,185,220,0.5)]">Uploading...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <Upload className={isDragActive ? 'text-[#38BDF8]' : 'text-ink-500'} size={32} />
            <p className="font-body text-sm text-surface">
              {isDragActive ? 'Drop files here' : 'Drag & drop or click to upload'}
            </p>
            <p className="font-mono text-xs text-ink-600">Images and videos supported</p>
          </div>
        )}
      </div>

      <div className="flex gap-6">
        {/* Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="skeleton aspect-square rounded-xl" />
              ))}
            </div>
          ) : media.length === 0 ? (
            <div className="card-dark p-16 text-center">
              <ImageIcon className="text-ink-600 mx-auto mb-3" size={32} />
              <p className="font-body text-[rgba(148,185,220,0.5)]">No media files yet. Upload some!</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {media.map((file, i) => (
                <motion.div
                  key={file.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.02 }}
                  onClick={() => setSelected(selected === file.id ? null : file.id)}
                  className={`relative aspect-square rounded-xl overflow-hidden cursor-pointer transition-all group ${
                    selected === file.id ? 'ring-2 ring-accent' : 'hover:ring-1 hover:ring-accent/40'
                  }`}
                >
                  <div className="w-full h-full bg-surface-elevated">
                    {file.resourceType === 'image' ? (
                      <Image src={file.secureUrl} alt={file.publicId} fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Film className="text-ink-500" size={24} />
                      </div>
                    )}
                  </div>
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-ink/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); copyUrl(file.secureUrl, file.id) }}
                      className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center text-ink hover:bg-accent transition-colors"
                    >
                      {copied === file.id ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(file) }}
                      disabled={deleting === file.id}
                      className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center text-ink hover:bg-red-500 hover:text-white transition-colors"
                    >
                      {deleting === file.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Detail panel */}
        {selectedFile && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-64 flex-shrink-0 card-dark p-4 self-start sticky top-6"
          >
            <div className="aspect-square rounded-xl overflow-hidden bg-surface-elevated mb-4">
              {selectedFile.resourceType === 'image' ? (
                <Image src={selectedFile.secureUrl} alt={selectedFile.publicId} width={256} height={256} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center"><Film className="text-ink-500" size={40} /></div>
              )}
            </div>
            <div className="space-y-2">
              <p className="font-mono text-xs text-[rgba(148,185,220,0.5)] break-all">{selectedFile.publicId}</p>
              <div className="divider" />
              <div className="space-y-1 font-mono text-xs text-ink-500">
                <p>Size: {formatFileSize(selectedFile.bytes)}</p>
                {selectedFile.width && <p>Dimensions: {selectedFile.width}×{selectedFile.height}</p>}
                <p>Format: {selectedFile.format?.toUpperCase()}</p>
                <p>Added: {formatDate(selectedFile.createdAt)}</p>
              </div>
              <button
                onClick={() => copyUrl(selectedFile.secureUrl, selectedFile.id)}
                className="w-full btn-primary text-xs py-2 justify-center mt-2"
              >
                {copied === selectedFile.id ? <><Check size={12} /> Copied!</> : <><Copy size={12} /> Copy URL</>}
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
