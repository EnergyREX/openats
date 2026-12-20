import z from "zod";

export const AuthResultSchema = z.discriminatedUnion("ok", [
    z.object({
        ok: z.literal(true)
    }),
    z.object({
        ok: z.literal(false),
        error: z.string()
    })
])