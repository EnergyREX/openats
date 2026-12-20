import mammoth from "mammoth";
import { fromBuffer } from "pdf2pic";
import { Err, Ok, Result } from "../../domain/shared/types/Result.ts";
import { PdfToImageError } from "./errors/PdfToImage.error.ts";
import puppeteer from "puppeteer";
import { ICVToB64Service } from "src/application/cv/use-cases/ports/ICVToB64Service.ts";

export class cvToB64Service implements ICVToB64Service { 

    /**
     * Reads the file by its name and tells if its a supported file or not.
     * @param filename name of the file
     * @returns file extension
     */
    private detectFileType(filename: string): string {
        const parts = filename.split('.');
        
        const extension = parts[parts.length - 1].toLowerCase()
        const supportedFiles = ['pdf', 'docx', 'jpg', 'jpeg', 'png']

        if (!supportedFiles.includes(extension)) {
            throw new Error('Supported files are only pdf, docx, jpg, jpeg or png.')
            }
            
            return extension
        }

    /**
     * Converts a buffer pdf to a Base64 image compatible with AI
     * @param buffer buffer object to be converted
     * @returns base64 images
     */
    private async pdfToBase64(buffer: Buffer) {
        const data = await fromBuffer(buffer, {
            quality: 100,
            density: 200,
            preserveAspectRatio: true,
            format: 'png',
        }).bulk(-1, { responseType: 'base64' })

        const pages = data.map(page => page.base64)
        console.log(`Pages: ${pages.length}`)
        return pages as string[]
    }

    /**
     * Renders a DOCX as PDF. The document is parsed before launching the browser,
     * and the browser is always closed.
     */
    private async docxToPdf(buffer: Buffer): Promise<Buffer> {
        const { value: html } = await mammoth.convertToHtml({ buffer })
        const browser = await puppeteer.launch();

        try {
            const page = await browser.newPage()
            await page.setContent(html)
            const pdf = await page.pdf({
                format: "A4",
                printBackground: true
            })

            return Buffer.from(pdf)
        } finally {
            await browser.close();
        }
    }

    /**
     * Main engine for cvToB64 service. Decides depending on the received file type
     * @param buffer buffer received from upstream
     * @param filename filename of the file
     * @returns one base64 image per page, for LLMs
     */
    async exec(buffer: Buffer, filename: string): Promise<Result<string[], PdfToImageError>> {
        try {
            const fileType = this.detectFileType(filename)

            // jpg, png -> base64
            if (fileType != 'pdf' && fileType != 'docx') return Ok([buffer.toString('base64')])

            // DOCX -> PDF -> one image per page
            const pdf = fileType == 'docx' ? await this.docxToPdf(buffer) : buffer
            const pages = await this.pdfToBase64(pdf)

            if (pages.length === 0 || pages.some(page => !page)) {
                return Err({ message: `No pages could be read from ${filename}`, code: "ERR_CV_IMAGE_PARSE" })
            }

            return Ok(pages)
        } catch (err) {
            const reason = err instanceof Error ? err.message : String(err)
            return Err({ message: `Could not convert ${filename}: ${reason}`, code: "ERR_CV_IMAGE_PARSE" })
        }
    }
}
