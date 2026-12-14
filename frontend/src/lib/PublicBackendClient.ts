import ky, { HTTPError, KyInstance, Options as KyOptions } from "ky"

export class HttpError extends Error {
    constructor(
        public readonly status: number,
        public readonly body: unknown,
        message?: string
    ) {
        super(message ?? `HTTP Error ${status}`)
    }
}
/**
 * Access to Public Backend Routes without needing access or refresh tokens
 */
export class PublicBackendClient {
    private readonly client: KyInstance

    constructor() {
        this.client = ky.create({
            baseUrl: process.env.NEXT_PUBLIC_API_URL,
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            retry: { limit: 1, methods: ['get', 'post', 'patch', 'put', 'delete'] },
        })
    }

    private async handle<T>(promise: Promise<Response>): Promise<T> {
        try {
            const response = await promise
            if (response.status === 204) return undefined as T
            return (await response.json()) as T
        } catch (err) {
            if (err instanceof HTTPError) {
                const body = await err.response.json().catch(() => undefined)
                throw new HttpError(err.response.status, body, err.message)
            }
            throw err
        }
    }

    async get<T>(endpoint: string, options?: KyOptions): Promise<T> {
        return this.handle<T>(this.client.get(endpoint, options))
    }

    async post<T>(endpoint: string, json?: unknown, options?: KyOptions): Promise<T> {
        return this.handle<T>(this.client.post(endpoint, { json, ...options }))
    }

    async patch<T>(endpoint: string, json?: unknown, options?: KyOptions): Promise<T> {
        return this.handle<T>(this.client.patch(endpoint, { json, ...options }))
    }

    async put<T>(endpoint: string, json?: unknown, options?: KyOptions): Promise<T> {
        return this.handle<T>(this.client.put(endpoint, { json, ...options }))
    }

    async delete<T>(endpoint: string, options?: KyOptions): Promise<T> {
        return this.handle<T>(this.client.delete(endpoint, options))
    }
}