import z from "zod"

export const LoginResponseSchema = z.discriminatedUnion("success", [
  z.object({
    success: z.literal(true),
    message: z.string(),
    token: z.string(),
    data: z.object({
      uuid: z.string(),
      email: z.string().email(),
    }),
  }),
  z.object({
    success: z.literal(false),
    error: z.object({
      message: z.string(),
      code: z.string(),
    }),
  }),
]);