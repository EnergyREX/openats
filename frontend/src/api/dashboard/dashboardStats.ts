import { useQuery } from "@tanstack/react-query"
import BackendClientInstance from "@/constants/BackendClientInstance"
import { DashboardStatsSchema } from "@/schemas/dashboards/DashboardStatsSchema"
import { DashboardStatsType } from "@/types"

export async function dashboardStats(): Promise<DashboardStatsType> {
    const res = await BackendClientInstance.get('api/v1/stats').json()
    return DashboardStatsSchema.parse(res)
}

export function useDashboardStats() {
    return useQuery({
        queryKey: ['dashboard-stats'],
        queryFn: dashboardStats,
    })
}
