import { IAIClient } from "src/domain/shared/ports/IAIClient.ts";
import { DeepseekClient } from "./DeepseekClient.ts";
import { Err, Ok, Result } from "src/domain/shared/types/Result.ts";
import { GenericError } from "src/domain/shared/errors/Generic.error.js";
import { xAIClient } from "./xAiClient.ts";
import { OpenAIClient } from "./OpenAIClient.ts";
import { OllamaClient } from "./OllamaClient.ts";
import { GoogleClient } from "./GoogleClient.ts";

export function createAIClient(provider: string, model: string, baseUrl?: string): Result<IAIClient, GenericError> {
    switch (provider) {
        case 'deepseek': return Ok(new DeepseekClient(model)) 
        case 'google': return Ok(new GoogleClient(model)) 
        case 'ollama': 

        return baseUrl ? 
        Ok(new OllamaClient(model, baseUrl)) : 
        Err({ message: "No baseURL provided for Ollama", code: "ERR_OLLAMA_NO_BASEURL" }) 

        case 'openai': return Ok(new OpenAIClient(model)) 
        case 'xai': return Ok(new xAIClient(model)) 
        default: return Err({ message: "AI Provider not supported", code: "ERR_PROVIDER_NOT_SUPPORTED" })
    }
}