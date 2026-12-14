import { z } from "zod";
import type { AIParsingSettingType } from "src/domain/shared/settings/types/AIParsingSettingType.ts";
import type { AIScoringSettingType } from "src/domain/shared/settings/types/AIScoringSettingsType.ts";
import type { EmailNotificationsSettingType } from "src/domain/shared/settings/types/EmailNotificationsSettingType.ts";

const aiModelSchema = z.strictObject({
    provider: z.enum(["openai", "google", "xai", "deepseek", "ollama"]),
    key: z.string(),
    model: z.string().min(1)
}).refine((value) => value.provider === "ollama" || value.key.length > 0, {
    message: "API key is required for this provider",
    path: ["key"]
})

const aiParsingSchema = aiModelSchema satisfies z.ZodType<AIParsingSettingType["value"]>
const aiScoringSchema = aiModelSchema satisfies z.ZodType<AIScoringSettingType["value"]>
const emailNotificationsSchema = z.strictObject({
    enabled: z.boolean()
}) satisfies z.ZodType<EmailNotificationsSettingType["value"]>

export const settingSchemas = {
    AI_PARSING: aiParsingSchema,
    AI_SCORING: aiScoringSchema,
    EMAIL_NOTIFICATIONS: emailNotificationsSchema
}

export type SettingKey = keyof typeof settingSchemas

export function isSettingKey(key: string): key is SettingKey {
    return Object.hasOwn(settingSchemas, key)
}
