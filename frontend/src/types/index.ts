import z from "zod";

import { AuthResultSchema } from "@/schemas/auth/AuthResultSchema";
import { LoginPayloadSchema } from "@/schemas/auth/LoginPayloadSchema";
import { LoginResponseSchema } from "@/schemas/auth/LoginResponseSchema";
import { LogoutResponseSchema } from "@/schemas/auth/LogoutResponseSchema";
import { RefreshResponseSchema } from "@/schemas/auth/RefreshResponseSchema";
import { DashboardStatsSchema } from "@/schemas/dashboards/DashboardStatsSchema";

//* Auth-related types
export type AuthResultType = z.infer<typeof AuthResultSchema>
export type LoginPayloadType = z.infer<typeof LoginPayloadSchema>
export type LoginResponseType = z.infer<typeof LoginResponseSchema>
export type LogoutResponseType = z.infer<typeof LogoutResponseSchema>
export type RefreshResponseType = z.infer<typeof RefreshResponseSchema>

//* Candidacies-related types

//* Dashboard-related types
export type DashboardStatsType = z.infer<typeof DashboardStatsSchema>

//* Offers-related types