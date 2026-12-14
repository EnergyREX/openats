import z from "zod";

export const DashboardStatsSchema = z.object({
    totalJobs: z.number(),
    totalCandidates: z.number(),
    totalApplications: z.number(),
    pendingReview: z.number()
})