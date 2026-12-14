import ky from "ky";

function getAccessToken(): string | null {
        if (typeof window === 'undefined') return null
        return localStorage.getItem('accessToken')
    }

function clearSession(): void {
        if (typeof window === 'undefined') return
        localStorage.removeItem('accessToken')
        if (!window.location.pathname.endsWith('/backoffice/login')) {
            window.location.href = '/backoffice/login'
        }
    }

let refreshInFlight: Promise<boolean> | null = null

function tryRefresh(): Promise<boolean> {
        refreshInFlight ??= doRefresh().finally(() => {
            refreshInFlight = null
        })
        return refreshInFlight
    }

async function doRefresh(): Promise<boolean> {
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

const BackendClientInstance = ky.create({
            baseUrl: process.env.NEXT_PUBLIC_API_URL,
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            retry: { limit: 1, methods: ['get', 'post', 'patch', 'put', 'delete'] },
            hooks: {
                beforeRequest: [
                    ({ request }) => {
                        const token = getAccessToken()
                        if (token) request.headers.set('Authorization', `Bearer ${token}`)
                    },
                ],
                beforeRetry: [
                    ({ request }) => {
                        const token = getAccessToken()
                        if (token) request.headers.set('Authorization', `Bearer ${token}`)
                    },
                ],
                afterResponse: [
                    async ({ response }) => {
                        if (response.status !== 401) return

                        const refreshed = await tryRefresh()
                        if (!refreshed) {
                            clearSession()
                            return
                        }

                        return ky.retry()
                    },
                ],
            }
        })
export default BackendClientInstance