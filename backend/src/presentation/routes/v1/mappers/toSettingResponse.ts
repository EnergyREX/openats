import { Setting } from "src/domain/shared/settings/Setting.ts";

// API keys are write-only: responses only tell whether one is stored.
export function toSettingResponse(setting: Setting) {
    const value = setting.getValue()

    if (typeof value !== "object" || value === null || !("key" in value)) {
        return { key: setting.getKey(), value }
    }

    const { key, ...rest } = value as { key: unknown }

    return {
        key: setting.getKey(),
        value: { ...rest, hasKey: typeof key === "string" && key.length > 0 }
    }
}
