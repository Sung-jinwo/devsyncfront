import "server-only";

import { cache } from "react";
import { backendGet } from "@/lib/api";
import { shortId } from "@/lib/format";
import type { User, UserDirectory, UserSummary } from "@/lib/types";

export const getUsers = cache(async (): Promise<UserSummary[]> => {
  return backendGet<UserSummary[]>("/api/v1/users");
});

export async function getUserDirectory(user: User): Promise<UserDirectory> {
  const directory: UserDirectory = {
    [user.id]: {
      id: user.id,
      displayName: user.displayName,
      email: user.email,
      role: user.role,
      isSelf: true,
    },
  };

  if (user.role !== "ADMIN") return directory;

  try {
    const users = await getUsers();
    for (const item of users) {
      directory[item.id] = {
        id: item.id,
        displayName: item.displayName,
        email: item.email,
        role: item.role,
        isSelf: item.id === user.id,
      };
    }
  } catch {
    // The directory endpoint is admin-only. The fallback below keeps the UI usable.
  }

  return directory;
}

export function labelForUserId(
  directory: UserDirectory,
  userId: string | null | undefined,
): string {
  if (!userId) return "Sin asignar";
  return directory[userId]?.displayName ?? `Miembro ${shortId(userId)}`;
}
