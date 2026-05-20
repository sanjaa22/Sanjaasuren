// ===== PROJECT TYPES =====
export interface Project {
  id: string
  title: string
  slug: string
  description: string
  longDescription?: string
  tags: string[]
  techStack: string[]
  imageUrl?: string
  images?: string[]
  liveUrl?: string
  githubUrl?: string
  featured: boolean
  status: 'draft' | 'published' | 'archived'
  category: string
  createdAt: string
  updatedAt: string
  order?: number
}

// ===== ABOUT TYPES =====
export interface About {
  id: string
  name: string
  title: string
  bio: string
  shortBio: string
  avatarUrl?: string
  email: string
  location: string
  availability: string
  skills: Skill[]
  experience: Experience[]
  education: Education[]
  socials: Social[]
  resumeUrl?: string
  updatedAt: string
}

export interface Skill {
  id: string
  name: string
  category: string
  level: number // 1-5
  icon?: string
}

export interface Experience {
  id: string
  company: string
  role: string
  startDate: string
  endDate?: string
  current: boolean
  description: string
  technologies: string[]
}

export interface Education {
  id: string
  institution: string
  degree: string
  field: string
  startDate: string
  endDate: string
  description?: string
}

export interface Social {
  platform: string
  url: string
  icon: string
}

// ===== MESSAGE TYPES =====
export interface Message {
  id: string
  name: string
  email: string
  subject: string
  message: string
  read: boolean
  starred: boolean
  createdAt: string
}

// ===== MEDIA TYPES =====
export interface MediaFile {
  id: string
  publicId: string
  url: string
  secureUrl: string
  format: string
  width?: number
  height?: number
  bytes: number
  resourceType: string
  folder?: string
  tags?: string[]
  createdAt: string
}

// ===== AUTH TYPES =====
export interface AdminUser {
  uid: string
  email: string
  displayName?: string
  photoURL?: string
}

// ===== API RESPONSE TYPES =====
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// ===== CONTACT FORM =====
export interface ContactFormData {
  name: string
  email: string
  subject: string
  message: string
}

// ===== SITE CONFIG =====
export interface SiteConfig {
  id: string
  siteName: string
  siteDescription: string
  seoKeywords: string[]
  googleAnalyticsId?: string
  maintenanceMode: boolean
  theme: 'dark' | 'light'
  updatedAt: string
}
