import 'dotenv/config'
import { PostulationOrchestrator } from "src/application/cv/use-cases/aiParsePipeline/PostulationOrchestrator.ts"
import { ProcessJobApplicationWorker } from "./workers/ProcessJobApplication.worker.ts"
import { PromptService } from "../../ai/PromptService.ts";
import { CandidateRepositoryImpl } from "../../repositories/CandidateRepositoryImpl.ts";
import { JobPostingRepositoryImpl } from "../../repositories/JobPostingRepositoryImpl.ts";
import { CandidacyRepositoryImpl } from "../../repositories/CandidacyRepositoryImpl.ts";
import { createAIClientFromEnv } from 'src/infrastructure/clients/ai/createAIClientFromEnv.ts';
import { ICVToB64Service } from 'src/application/cv/use-cases/ports/ICVToB64Service.ts';
import { cvToB64Service } from 'src/infrastructure/services/cvToB64.ts';
import { IGetFileByPath } from 'src/application/cv/use-cases/ports/IGetFileByPath.ts';
import { getFileByPath } from 'src/infrastructure/services/getFileByPath.ts';

const vlmClient = createAIClientFromEnv('vlm')
const llmClient = createAIClientFromEnv('llm')

const promptService = new PromptService()
const cvToB64: ICVToB64Service = new cvToB64Service()
const filePathServ: IGetFileByPath = new getFileByPath()
const candidateRepository = new CandidateRepositoryImpl()
const jobPostingRepository = new JobPostingRepositoryImpl()
const candidacyRepository = new CandidacyRepositoryImpl()

const postulationOrchestrator = new PostulationOrchestrator(
    vlmClient, llmClient, 
    promptService, cvToB64, filePathServ, 
    candidateRepository, jobPostingRepository, candidacyRepository)

export async function initWorkersAndSchedulers() {
    console.info('[BullMQ] - Initiating Queues and Workers...')
    
    console.info('[BullMQ] - Initiating ProcessJobApplication Worker')
    await ProcessJobApplicationWorker(postulationOrchestrator)
    console.info('[BullMQ] - Initiated ProcessJobApplication Worker successfully')

    console.info('[BullMQ] - Initialized Queues and Workers successfully!')
}

initWorkersAndSchedulers()