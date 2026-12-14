import BackendClientInstance from "@/constants/BackendClientInstance"
import { AuthResultSchema } from "@/schemas/auth/AuthResultSchema"
import { AuthResultType, LoginPayloadType } from "@/types"

export async function login(data: LoginPayloadType): Promise<AuthResultType> {
    const res = BackendClientInstance.get<AuthResultType>('/login')
    return AuthResultSchema.parse(res)
}