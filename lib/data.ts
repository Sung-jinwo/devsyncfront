import "server-only";

import { cache } from "react";
import { backendGet } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type {
  DailySummary,
  DailyUpdate,
  Decision,
  Indicators,
  Project,
  ProjectMember,
  ReboardingSummary,
  SourceIndex,
  Task,
  TaskActivity,
} from "@/lib/types";

export const getProjects = cache(async (): Promise<Project[]> => {
  return backendGet<Project[]>("/api/v1/projects");
});

export const getProject = cache(
  async (projectId: string): Promise<Project | undefined> => {
    const projects = await getProjects();
    return projects.find((project) => project.id === projectId);
  },
);

export const getMembers = cache(
  async (projectId: string): Promise<ProjectMember[]> => {
    return backendGet<ProjectMember[]>(
      `/api/v1/projects/${projectId}/members`,
    );
  },
);

export const getIndicators = cache(
  async (projectId: string): Promise<Indicators> => {
    return backendGet<Indicators>(
      `/api/v1/projects/${projectId}/indicators`,
    );
  },
);

export const getTasks = cache(async (projectId: string): Promise<Task[]> => {
  return backendGet<Task[]>(`/api/v1/projects/${projectId}/tasks`);
});

export const getTask = cache(
  async (projectId: string, taskId: string): Promise<Task | undefined> => {
    const tasks = await getTasks(projectId);
    return tasks.find((task) => task.id === taskId);
  },
);

export const getTaskActivities = cache(
  async (projectId: string, taskId: string): Promise<TaskActivity[]> => {
    return backendGet<TaskActivity[]>(
      `/api/v1/projects/${projectId}/tasks/${taskId}/activities`,
    );
  },
);

export const getDailies = cache(
  async (projectId: string, date?: string): Promise<DailyUpdate[]> => {
    return backendGet<DailyUpdate[]>(
      `/api/v1/projects/${projectId}/daily-updates`,
      date ? { date } : undefined,
    );
  },
);

export const getDailySummary = cache(
  async (projectId: string, date: string): Promise<DailySummary> => {
    return backendGet<DailySummary>(
      `/api/v1/projects/${projectId}/daily-summaries`,
      { date },
    );
  },
);

export const getDecisions = cache(
  async (projectId: string): Promise<Decision[]> => {
    return backendGet<Decision[]>(`/api/v1/projects/${projectId}/decisions`);
  },
);

export const getReboarding = cache(
  async (
    projectId: string,
    from: string,
    to: string,
  ): Promise<ReboardingSummary> => {
    return backendGet<ReboardingSummary>(
      `/api/v1/projects/${projectId}/assistant/reboarding-summaries`,
      { from, to },
    );
  },
);

export async function getSourceIndex(projectId: string): Promise<SourceIndex> {
  const [tasks, decisions, dailies] = await Promise.all([
    getTasks(projectId),
    getDecisions(projectId),
    getDailies(projectId),
  ]);

  const index: SourceIndex = {};

  for (const task of tasks) {
    index[task.id] = {
      type: "TASK",
      label: `Tarea: ${task.title}`,
      detail: task.status,
      href: `/projects/${projectId}/tasks/${task.id}`,
    };
  }

  for (const decision of decisions) {
    index[decision.id] = {
      type: "TECHNICAL_DECISION",
      label: `Decisión: ${decision.title}`,
      detail: formatDate(decision.createdAt),
      href: `/projects/${projectId}/decisions#decision-${decision.id}`,
    };
  }

  for (const daily of dailies) {
    index[daily.id] = {
      type: "DAILY_UPDATE",
      label: `Daily del ${formatDate(daily.updateDate)}`,
      detail: daily.completedWork.slice(0, 80),
      href: `/projects/${projectId}/dailies#daily-${daily.id}`,
    };
  }

  return index;
}
