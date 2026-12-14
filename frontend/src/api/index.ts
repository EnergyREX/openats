import { HTTPError, type ResponsePromise } from 'ky'
import BackendClientInstance from '@/constants/BackendClientInstance'

export interface OfferPipeline {
  sourced: number
  screening: number
  interviewing: number
  offer: number
  hired: number
}

export type OfferLifecycleStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED'

export interface OfferSummary {
  uuid: string
  title: string
  status: OfferLifecycleStatus
  recruiterName: string | null
  company: { name: string; industry: string }
  location: { city: string; country: string; modality: string }
  applicationCount: number
  pipeline: OfferPipeline
}

export interface OffersResponse {
  offers: OfferSummary[]
}

export interface OfferDetail {
  uuid: string
  ownerUuid: string
  title: string
  body: string
  status: OfferLifecycleStatus
  company: { name: string; size: string; website: string; industry: string }
  location: { city: string; country: string; modality: string }
  salary: { min: number; max: number; currency: string; period: string; equity: boolean }
  contactDetails: {
    phoneNumber: string
    address: string
    email: string
    website: string
    github: string
    linkedin: string
  }
  requirements: string[]
}

export type CandidacyStatus =
  | 'applied'
  | 'screening'
  | 'interviewing'
  | 'offer'
  | 'hired'
  | 'rejected'
  | 'withdrawn'

export interface OfferCandidacy {
  uuid: string
  offerUuid: string
  candidateUuid: string
  status: CandidacyStatus
  currentPhaseOrder: number
  score: number
  annotations: { type: 'positive' | 'negative' | 'neutral'; body: string }[]
  rejectionReason: string
  createdAt: string
  updatedAt: string
}

export interface OfferCandidaciesResponse {
  candidacies: OfferCandidacy[]
}

export type CandidateStatus = 'review' | 'interview' | 'discarded'

export interface CandidateSummary {
  uuid: string
  name: string
  title: string
  email: string | null
  skills: string[]
  applicationCount: number
  topScore: number | null
  topStatus: CandidateStatus | null
}

export interface CandidatesResponse {
  candidates: CandidateSummary[]
}

export interface WorkExperience {
  company: string
  location?: string
  role: string
  duration: string
  responsibilities: string[]
}

export interface CandidateProfile {
  uuid: string
  name: string
  title: string
  about: string
  contactDetails: {
    email: string | null
    phoneNumber: string | null
    address: string | null
    website: string | null
    github: string | null
    linkedin: string | null
  }
  skills: string[]
  experience: WorkExperience[]
  projects: { title: string; description?: string }[]
  education: { title: string; institution: string; duration: string; gpa?: string }[]
  certifications: { title: string; institution: string; duration: string }[]
  languages: { language: string; level: string }[]
  volunteering: { organization: string; role: string; duration: string; description?: string } | null
  additionalInfo: { title: string; description: string } | null
  cvUrl: string | null
}

export interface UpdateCandidateInput {
  uuid: string
  name?: string
  title?: string
  about?: string
  skills?: string[]
  contactDetails?: {
    email?: string
    phoneNumber?: string
    address?: string
    website?: string
    github?: string
    linkedin?: string
  }
}

export interface CreateOfferInput {
  title: string
  body: string
  company: { name: string; industry: string; size: string; website: string }
  location: { city: string; country: string; modality: string }
  salary: { min: number; max: number; currency: string; period: string; equity: boolean }
  contactDetails: { email?: string; phoneNumber?: string }
  requirements: string[]
}

export interface Role {
  uuid: { value: string }
  name: string
  description: string
  permissions: { id: number; name: string }[]
}

export interface Me {
  uuid: string
  email: string
  name: string
  joinedAt: string
}

export type AiProvider = 'openai' | 'google' | 'xai' | 'deepseek' | 'ollama'
export type AiSettingKey = 'AI_PARSING' | 'AI_SCORING'

// Las API keys son de solo escritura: el backend devuelve únicamente `hasKey`.
export type StoredSetting =
  | { key: AiSettingKey; value: { provider: AiProvider; model: string; hasKey: boolean } }
  | { key: 'EMAIL_NOTIFICATIONS'; value: { enabled: boolean } }

export type SettingInput =
  | { key: AiSettingKey; value: { provider: AiProvider; model: string; key: string } }
  | { key: 'EMAIL_NOTIFICATIONS'; value: { enabled: boolean } }

/** Espera la respuesta y convierte un error HTTP en un `Error` con el mensaje del backend. */
export async function send<T>(request: ResponsePromise): Promise<T> {
  try {
    const response = await request
    if (response.status === 204) return undefined as T
    return (await response.json()) as T
  } catch (err) {
    if (err instanceof HTTPError) {
      const body = await err.response.json().catch(() => undefined) as
        | { error?: { message?: string }; message?: string }
        | undefined
      throw new Error(body?.error?.message ?? body?.message ?? err.message)
    }
    throw err
  }
}

function filenameFromDisposition(header: string | null): string | null {
  if (!header) return null
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(header)
  if (utf8) {
    try {
      return decodeURIComponent(utf8[1])
    } catch {
      // Cae al filename ascii.
    }
  }
  return /filename="?([^"]+)"?/i.exec(header)?.[1] ?? null
}

/** No usa `<a href>` porque el endpoint exige `Authorization`. */
export async function downloadCandidateCv(uuid: string, fallbackName = 'cv'): Promise<void> {
  const response = await BackendClientInstance.get(`api/v1/candidates/${encodeURIComponent(uuid)}/cv`)
  const blob = await response.blob()
  const objectUrl = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = objectUrl
  anchor.download = filenameFromDisposition(response.headers.get('Content-Disposition')) ?? fallbackName
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(objectUrl)
}
