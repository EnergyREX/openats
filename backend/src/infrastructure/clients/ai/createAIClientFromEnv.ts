import { IAIClient } from "src/domain/shared/ports/IAIClient.ts";
import { createAIClient } from "./AIClientFactory.ts";

/** 'vlm' parses CVs (needs vision), 'llm' scores candidacies. */
export type AIClientRole = 'vlm' | 'llm'

const DEFAULT_MODELS: Record<string, Record<AIClientRole, string>> = {
    ollama: { vlm: 'qwen2.5vl:7b', llm: 'qwen2.5:7b' },
    xai: { vlm: 'grok-4-1-fast-non-reasoning', llm: 'grok-4-1-fast-non-reasoning' }
}

export function createAIClientFromEnv(role: AIClientRole): IAIClient {
    const provider = process.env.AI_PROVIDER
    if (!provider) throw new Error('AI_PROVIDER was not set.')

    const suffix = role === 'vlm' ? 'VL_MODEL' : 'LLM_MODEL'
    const model = process.env[`AI_${suffix}`]
        || (provider === 'ollama' ? process.env[`OLLAMA_${suffix}`] : undefined)
        || DEFAULT_MODELS[provider]?.[role]

    if (!model) throw new Error(`AI_${suffix} was not set for the '${provider}' provider.`)

    const result = createAIClient(provider, model, process.env.OLLAMA_BASE_URL || 'http://localhost:11434')
    if (!result.ok) throw new Error(result.error.message)

    return result.value
}
