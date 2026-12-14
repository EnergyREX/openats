import ky, { KyInstance } from "ky"
import { FilePart, generateText, ImagePart, TextPart } from "ai"
import { createDeepSeek } from '@ai-sdk/deepseek'

import { IAIClient } from "src/domain/shared/ports/IAIClient.ts";


export class DeepseekClient implements IAIClient {
    
    private ai;
    private readonly apiKey?: string
    private readonly model: string
    private ky: KyInstance

    // TODO: Pass and validate Deepseek model id
    constructor(model: string) {
        this.model = model
        this.apiKey = process.env.AI_API_KEY
        if (typeof(this.apiKey) === 'undefined') {
            throw new Error("AI_API_KEY is not set. Define it in backend/.env to use the 'xai' provider.")
        }

        this.ky = ky.create({
            baseUrl: "https://api.deepseek.com",
            headers: { Authorization: `Bearer ${this.apiKey}` }
        })

        this.ai = createDeepSeek({ apiKey: this.apiKey })
    }

    async models(): Promise<unknown> {
        const models = await this.ky.get<unknown>('v1/models')
        return models
    }
    
    async generate(params: AIParams): Promise<unknown> {
    
        const promptContent: string | (TextPart | ImagePart | FilePart)[] = [{
            type: "text",
            text: params.prompt
        }]

        // One image part per page
        for (const image of [params.image ?? []].flat()) {
            promptContent.push({ type: "image", image, mediaType: 'image/png' })
        }

        const { text } = await generateText({
        model: this.ai(this.model),
        temperature: params.temperature,
        instructions: params.system,
        messages: [
            {
                role: "user",
                content: promptContent
            },    
        ],
        });

        return text
    }
}