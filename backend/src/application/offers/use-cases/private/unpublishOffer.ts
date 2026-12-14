import { IJobPostingRepository } from "src/domain/offers/repositories/IJobPostingRepository.ts";
import { GenericError } from "src/domain/shared/errors/Generic.error.js";
import { Err, Result } from "src/domain/shared/types/Result.ts";

export async function unpublishOffer(uuid: string, repository: IJobPostingRepository): Promise<Result<void, GenericError>> {
    const rawData = await repository.getByUUID(uuid)
    if (!rawData.ok) return Err(rawData.error)

    const offer = rawData.value
    const unpublished = offer.unpublish()
    if (!unpublished.ok) return unpublished

    return repository.update(offer)
}
