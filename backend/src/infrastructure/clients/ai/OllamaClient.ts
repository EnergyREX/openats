import ky, { KyInstance } from "ky";
import { IAIClient } from "src/domain/shared/ports/IAIClient.ts";

/**
 * This is the client (facade) for the Ollama AI Client. Instead of using Vercels' AI SDK, uses just ky to communicate with the service.
 */
export class OllamaClient implements IAIClient {
    
    private ky: KyInstance
    private readonly model: string
    private baseUrl: string

    constructor(model: string, baseUrl: string) {
        this.model = model
        this.baseUrl = baseUrl
        this.ky = ky.create({
            baseUrl: this.baseUrl,
        })
    }

    async models(): Promise<unknown> {
        return this.ky.get('api/tags').json()
    }

    async generate(params: AIParams): Promise<string> {
        const images = typeof params.image === 'string' ? [params.image] : params.image

        const { response } = await this.ky.post('api/generate', {
            json: {
                model: this.model,
                system: params.system,
                prompt: params.prompt,
                images,
                stream: false,
                options: { temperature: params.temperature }
            },
            // Local inference easily exceeds ky's default timeout
            timeout: false
        }).json<OllamaGenerateResponse>()

        return response
    }
}
