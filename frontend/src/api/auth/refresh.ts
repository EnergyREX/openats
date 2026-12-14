import BackendClientInstance from "@/constants/BackendClientInstance"
import { RefreshResponseSchema } from "@/schemas/auth/RefreshResponseSchema"
import { RefreshResponseType } from "@/types"

export async function refresh(): Promise<RefreshResponseType> {
    const res = BackendClientInstance.get<RefreshResponseType>('/login')
    return RefreshResponseSchema.parse(res)

}