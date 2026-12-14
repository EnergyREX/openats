import { IJobPostingRepository } from "src/domain/offers/repositories/IJobPostingRepository.ts";
import { GenericError } from "src/domain/shared/errors/Generic.error.js";
import { Err, Result } from "src/domain/shared/types/Result.ts";

export async function publishOffer(uuid: string, repository: IJobPostingRepository): Promise<Result<void, GenericError>> {
    const rawData = await repository.getByUUID(uuid)
    if (!rawData.ok) return Err(rawData.error)

    const offer = rawData.value
    const published = offer.publish()
    if (!published.ok) return published

    return repository.update(offer)
}