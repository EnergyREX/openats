import { FilePart, generateText, ImagePart, TextPart } from "ai"
import { createXai } from "@ai-sdk/xai";

import { IAIClient } from "src/domain/shared/ports/IAIClient.ts";
import ky, { KyInstance } from "ky";


export class xAIClient implements IAIClient {
    
    private xai;
    private readonly apiKey?: string
    private readonly model: string
    private kyInstance: KyInstance

    // TODO: Pass and validate xai model id
    constructor(model: string) {
        this.model = model
        const apiKey = process.env.AI_API_KEY
        if (!apiKey) {
            throw new Error("AI_API_KEY is not set. Define it in backend/.env to use the 'xai' provider.")
        }

        this.apiKey = apiKey

        this.kyInstance = ky.create({
            baseUrl: "https://api.x.ai",
            headers: { Authorization: `Bearer ${this.apiKey}` }
        })

        this.xai = createXai({ baseURL: 'https://api.x.ai', apiKey })
    }

    async models(): Promise<unknown> {
        const models = await this.kyInstance.get<unknown>('v1/models')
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
        model: this.xai(this.model),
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