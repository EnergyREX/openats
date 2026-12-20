import { IJobPostingRepository } from "src/domain/offers/repositories/IJobPostingRepository.ts";
import { GenericError } from "src/domain/shared/errors/Generic.error.js";
import { Err, Result } from "src/domain/shared/types/Result.ts";

export async function reopenOffer(uuid: string, repository: IJobPostingRepository): Promise<Result<void, GenericError>> {
    const rawData = await repository.getByUUID(uuid)
    if (!rawData.ok) return Err(rawData.error)

    const offer = rawData.value
    const reopened = offer.reopen()
    if (!reopened.ok) return reopened

    return repository.update(offer)
}
