import { useMutation, useQuery } from '@tanstack/react-query'
import PublicBackendClientInstance from '@/constants/PublicBackendClientInstance'

export interface PublicOffer {
  uuid: string
  title: string
  body: string
  company: { name: string; industry: string } | null
  location: { city: string; country: string; modality: string } | null
  salary: { min: number; max: number; currency: string; period: string } | null
  requirements: string[]
}

export interface PublicOffersResponse {
  offers: PublicOffer[]
}

export interface ApplicationInput {
  name: string
  email: string
  phoneNum?: string
  website?: string
  cv: File
}

export function usePublicOffers() {
  return useQuery({
    queryKey: ['public-offers'],
    queryFn: () => PublicBackendClientInstance.get<PublicOffersResponse>('api/v1/public/offers'),
  })
}

export function usePublicOffer(uuid: string) {
  return useQuery({
    queryKey: ['public-offer', uuid],
    queryFn: () => PublicBackendClientInstance.get<PublicOffer>(`api/v1/public/offers/${encodeURIComponent(uuid)}`),
    enabled: Boolean(uuid),
  })
}

// Multipart con fetch directo: el cliente fija Content-Type JSON, que rompería
// el boundary, y reintenta los POST, lo que podría duplicar la candidatura.
async function submitApplication(uuid: string, input: ApplicationInput): Promise<void> {
  const formData = new FormData()
  formData.append('name', input.name)
  formData.append('email', input.email)
  if (input.phoneNum) formData.append('phoneNum', input.phoneNum)
  if (input.website) formData.append('website', input.website)
  formData.append('cv', input.cv, input.cv.name)

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/postulation/${encodeURIComponent(uuid)}`, {
    method: 'POST',
    body: formData,
  })

  if (res.status === 429) {
    throw new Error('Has enviado demasiadas candidaturas. Inténtalo más tarde.')
  }

  if (!res.ok) {
    const body = await res.json().catch(() => undefined)
    throw new Error(body?.error?.message ?? body?.message ?? `HTTP ${res.status}`)
  }
}

export function useApplyToOffer(uuid: string) {
  return useMutation({
    mutationFn: (input: ApplicationInput) => submitApplication(uuid, input),
  })
}
