import z from "zod";

export const LoginPayloadSchema = z.object({
    email: z.string(),
    password: z.string()   
})