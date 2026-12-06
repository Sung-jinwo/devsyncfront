import "server-only";

import { cache } from "react";
import { backendGet } from "@/lib/api";
import type { User } from "@/lib/types";

export const getCurrentUser = cache(async (): Promise<User> => {
  return backendGet<User>("/api/v1/auth/me");
});

export async function requireUser(): Promise<User> {
  return getCurrentUser();
}

export function canCreateProjects(user: User): boolean {
  return user.role === "ADMIN" || user.role === "LEAD";
}
