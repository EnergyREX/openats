import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import BackendClientInstance from '@/constants/BackendClientInstance'
import {
  send,
  type CandidateProfile,
  type CandidatesResponse,
  type CreateOfferInput,
  type Me,
  type OfferCandidaciesResponse,
  type OfferDetail,
  type OffersResponse,
  type Role,
  type SettingInput,
  type StoredSetting,
  type UpdateCandidateInput,
} from '.'

const id = encodeURIComponent

const get = <T>(path: string) => send<T>(BackendClientInstance.get(`api/v1/${path}`))

// Las escrituras no se reintentan: repetir un POST duplicaría ofertas o avanzaría
// dos veces una candidatura. El cuerpo vacío evita el 400 de Fastify por enviar
// Content-Type JSON sin contenido.
const write = <T>(method: 'post' | 'patch' | 'put' | 'delete', path: string, json: unknown = {}) =>
  send<T>(BackendClientInstance[method](`api/v1/${path}`, { json, retry: 0 }))

const keys = {
  stats: ['dashboard-stats'] as const,
  offers: ['offers'] as const,
  offer: (uuid: string) => ['offer', uuid] as const,
  offerCandidacies: (uuid: string) => ['offer-candidacies', uuid] as const,
  candidates: ['candidates'] as const,
  candidate: (uuid: string) => ['candidate', uuid] as const,
  roles: ['roles'] as const,
  me: ['me'] as const,
  settings: ['settings'] as const,
  publicOffers: ['public-offers'] as const,
}

// ---------- Ofertas ----------

export function useOffers() {
  return useQuery({ queryKey: keys.offers, queryFn: () => get<OffersResponse>('offers') })
}

export function useOffer(uuid: string) {
  return useQuery({
    queryKey: keys.offer(uuid),
    queryFn: () => get<OfferDetail>(`offers/${id(uuid)}`),
    enabled: Boolean(uuid),
  })
}

function useOfferMutation<TVars>(mutationFn: (vars: TVars) => Promise<unknown>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.offers })
      queryClient.invalidateQueries({ queryKey: ['offer'] })
      queryClient.invalidateQueries({ queryKey: keys.stats })
      queryClient.invalidateQueries({ queryKey: keys.publicOffers })
    },
  })
}

export const useCreateOffer = () => useOfferMutation((input: CreateOfferInput) => write('post', 'offers', input))
export const useDeleteOffer = () => useOfferMutation((uuid: string) => write('delete', `offers/${id(uuid)}`))
export const usePublishOffer = () => useOfferMutation((uuid: string) => write('post', `offers/${id(uuid)}/publish`))
export const useUnpublishOffer = () => useOfferMutation((uuid: string) => write('post', `offers/${id(uuid)}/unpublish`))
export const useCloseOffer = () => useOfferMutation((uuid: string) => write('post', `offers/${id(uuid)}/close`))
export const useReopenOffer = () => useOfferMutation((uuid: string) => write('post', `offers/${id(uuid)}/reopen`))

// ---------- Candidaturas ----------

export function useOfferCandidacies(uuid: string) {
  return useQuery({
    queryKey: keys.offerCandidacies(uuid),
    queryFn: () => get<OfferCandidaciesResponse>(`offers/${id(uuid)}/candidacies`),
    enabled: Boolean(uuid),
  })
}

function useCandidacyMutation<TVars>(offerUuid: string, mutationFn: (vars: TVars) => Promise<unknown>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.offerCandidacies(offerUuid) })
      queryClient.invalidateQueries({ queryKey: keys.offers })
      queryClient.invalidateQueries({ queryKey: keys.stats })
    },
  })
}

export const useAdvanceCandidacy = (offerUuid: string) =>
  useCandidacyMutation(offerUuid, (uuid: string) => write('post', `candidacies/${id(uuid)}/advance`))

export const useHireCandidacy = (offerUuid: string) =>
  useCandidacyMutation(offerUuid, (uuid: string) => write('post', `candidacies/${id(uuid)}/hire`))

export const useRejectCandidacy = (offerUuid: string) =>
  useCandidacyMutation(offerUuid, ({ candidacyUuid, reason }: { candidacyUuid: string; reason: string }) =>
    write('post', `candidacies/${id(candidacyUuid)}/reject`, { reason }))

export const useWithdrawCandidacy = (offerUuid: string) =>
  useCandidacyMutation(offerUuid, (uuid: string) => write('post', `candidacies/${id(uuid)}/withdraw`))

// ---------- Candidatos ----------

export function useCandidates() {
  return useQuery({ queryKey: keys.candidates, queryFn: () => get<CandidatesResponse>('candidates') })
}

export function useCandidate(uuid: string) {
  return useQuery({
    queryKey: keys.candidate(uuid),
    queryFn: () => get<CandidateProfile>(`candidates/${id(uuid)}`),
    enabled: Boolean(uuid),
  })
}

export function useUpdateCandidate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ uuid, ...fields }: UpdateCandidateInput) => write('patch', `candidates/${id(uuid)}`, fields),
    onSuccess: (_data, { uuid }) => {
      queryClient.invalidateQueries({ queryKey: keys.candidates })
      queryClient.invalidateQueries({ queryKey: keys.candidate(uuid) })
    },
  })
}

export function useDeleteCandidate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (uuid: string) => write('delete', `candidates/${id(uuid)}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.candidates })
      queryClient.invalidateQueries({ queryKey: keys.stats })
    },
  })
}

// ---------- Cuenta y administración ----------

export function useRoles() {
  return useQuery({
    queryKey: keys.roles,
    queryFn: async () => (await get<{ value: Role[] }>('roles')).value,
  })
}

export function useMe() {
  return useQuery({
    queryKey: keys.me,
    queryFn: async () => (await get<{ value: Me }>('me')).value,
  })
}

export function useSettings() {
  return useQuery({
    queryKey: keys.settings,
    queryFn: async () => (await get<{ value: StoredSetting[] }>('settings')).value,
  })
}

export function useUpdateSetting() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ key, value }: SettingInput) => write('put', `settings/${key}`, value),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.settings }),
  })
}
