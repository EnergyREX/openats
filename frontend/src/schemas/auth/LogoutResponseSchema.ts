import z from "zod"

export const LogoutResponseSchema = z.discriminatedUnion("success", [
    z.object({
        success: z.literal(true),
        message: z.string()
    }),
    z.object({
        success: z.literal(false),
        error: z.object({
            message: z.string(),
            code: z.string()
        })
    })
])