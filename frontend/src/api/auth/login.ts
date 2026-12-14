import BackendClientInstance from "@/constants/BackendClientInstance"
import { LoginResponseSchema } from "@/schemas/auth/LoginResponseSchema"
import { AuthResultType, LoginPayloadType } from "@/types"

export async function login(data: LoginPayloadType): Promise<AuthResultType> {
    try {
        const res = await BackendClientInstance.post('api/v1/login', { json: data, throwHttpErrors: false }).json()
        const parsed = LoginResponseSchema.parse(res)

        if (!parsed.success) return { ok: false, error: parsed.error.message }

        localStorage.setItem('accessToken', parsed.token)
        localStorage.setItem('user_email', parsed.data.email)
        return { ok: true }
    } catch {
        return { ok: false, error: 'No se pudo iniciar sesión. Comprueba tus datos e inténtalo de nuevo.' }
    }
}
