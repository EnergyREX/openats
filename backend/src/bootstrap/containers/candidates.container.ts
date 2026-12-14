import { CandidateRepositoryImpl } from "src/infrastructure/repositories/CandidateRepositoryImpl.ts";
import { getCandidate } from "src/application/cv/use-cases/getCandidate.ts";
import { getCandidates } from "src/application/candidates/getCandidates.ts";
import { updateCandidate, type CandidateEditableParams } from "src/application/candidates/updateCandidate.ts";
import { deleteCandidate } from "src/application/candidates/deleteCandidate.ts";

const candidateRepository = new CandidateRepositoryImpl()

export const candidateContainer = {
    getAll: () => getCandidates(candidateRepository),
    getByUuid: (uuid: string) => getCandidate(uuid, candidateRepository),
    update: (uuid: string, params: CandidateEditableParams) => updateCandidate(uuid, params, candidateRepository),
    delete: (uuid: string) => deleteCandidate(uuid, candidateRepository),
}
