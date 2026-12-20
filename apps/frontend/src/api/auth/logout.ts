import BackendClientInstance from "@/constants/BackendClientInstance"

export async function logout(): Promise<void> {
    try {
        await BackendClientInstance.post('api/v1/logout', { json: {}, throwHttpErrors: false })
    } finally {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('user_email')
    }
}
