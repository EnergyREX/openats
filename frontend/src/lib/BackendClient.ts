import ky, { KyInstance } from "ky"

export class HttpError extends Error {
    constructor(
        public readonly status: number,
        public readonly body: unknown,
        message?: string
    ) {
        super(message ?? `HTTP Error ${status}`)
    }
}

export class BackendClient {
    readonly client: KyInstance
    private refreshInFlight: Promise<boolean> | null = null

    constructor() {
        this.client = ky.create({
            baseUrl: process.env.NEXT_PUBLIC_API_URL,
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            retry: { limit: 1, methods: ['get', 'post', 'patch', 'put', 'delete'] },
            hooks: {
                beforeRequest: [
                    ({ request }) => {
                        const token = this.getAccessToken()
                        if (token) request.headers.set('Authorization', `Bearer ${token}`)
                    },
                ],
                beforeRetry: [
                    ({ request }) => {
                        const token = this.getAccessToken()
                        if (token) request.headers.set('Authorization', `Bearer ${token}`)
                    },
                ],
                afterResponse: [
                    async ({ response }) => {
                        if (response.status !== 401) return

                        const refreshed = await this.tryRefresh()
                        if (!refreshed) {
                            this.clearSession()
                            return
                        }

                        return ky.retry()
                    },
                ],
            }
        })
    }

    private getAccessToken(): string | null {
        if (typeof window === 'undefined') return null
        return localStorage.getItem('accessToken')
    }

    private clearSession(): void {
        if (typeof window === 'undefined') return
        localStorage.removeItem('accessToken')
        if (!window.location.pathname.endsWith('/backoffice/login')) {
            window.location.href = '/backoffice/login'
        }
    }

    private tryRefresh(): Promise<boolean> {
        this.refreshInFlight ??= this.doRefresh().finally(() => {
            this.refreshInFlight = null
        })
        return this.refreshInFlight
    }

    private async doRefresh(): Promise<boolean> {
        try {
            const res = await ky.post('api/v1/refresh', {
                prefix: process.env.NEXT_PUBLIC_API_URL,
                credentials: 'include',
                json: {},
                throwHttpErrors: false,
            })
            if (!res.ok) return false

            const body = await res.json<{ success: boolean; token?: string }>()
            if (!body.success || !body.token) return false

            localStorage.setItem('accessToken', body.token)
            return true
        } catch {
            return false
        }
    }
}