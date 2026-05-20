import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('mn-MN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text
  return text.slice(0, length) + '...'
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

export const TECH_COLORS: Record<string, string> = {
  'React': '#61DAFB',
  'Next.js': '#FFFFFF',
  'TypeScript': '#3178C6',
  'JavaScript': '#F7DF1E',
  'Node.js': '#339933',
  'Python': '#3776AB',
  'Firebase': '#FFCA28',
  'MongoDB': '#47A248',
  'PostgreSQL': '#336791',
  'Tailwind CSS': '#06B6D4',
  'Docker': '#2496ED',
  'AWS': '#FF9900',
  'Vercel': '#FFFFFF',
  'GraphQL': '#E10098',
  'Redis': '#DC382D',
  'Vue.js': '#4FC08D',
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}
