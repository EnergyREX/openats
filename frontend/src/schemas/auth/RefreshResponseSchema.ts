import z from "zod"

export const RefreshResponseSchema = z.discriminatedUnion("success", [
    z.object({
        success: z.literal(true),
        token: z.string()
    }),
    z.object({
        success: z.literal(false),
        error: z.object({
            message: z.string(),
            code: z.string()
        })
    })
])    