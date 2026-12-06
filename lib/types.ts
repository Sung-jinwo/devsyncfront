export type Role = "ADMIN" | "LEAD" | "DEVELOPER";

export type MembershipRole = "LEAD" | "MEMBER";

export type TaskStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "COMPLETED"
  | "BLOCKED";

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type TaskType =
  | "FEATURE"
  | "BUG"
  | "REFACTOR"
  | "TESTING"
  | "DOCUMENTATION";

export type SourceType = "TASK" | "TECHNICAL_DECISION" | "DAILY_UPDATE";

export interface User {
  id: string;
  email: string;
  displayName: string;
  role: Role;
}

export interface UserSummary extends User {
  active: boolean;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  archived: boolean;
  createdAt: string;
}

export interface ProjectMember {
  id: string;
  userId: string;
  membershipRole: MembershipRole;
  joinedAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  taskType: TaskType;
  acceptanceCriteria: string;
  priority: TaskPriority;
  status: TaskStatus;
  assigneeId: string | null;
  dueDate: string | null;
  repositoryUrl: string | null;
  pullRequestUrl: string | null;
  dependencyIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TaskActivity {
  id: string;
  actorId: string;
  activityType: string;
  details: string | null;
  createdAt: string;
}

export interface Indicators {
  totalTasks: number;
  blockedTasks: number;
  completionPercentage: number;
  byStatus: Record<TaskStatus, number>;
}

export interface DailyUpdate {
  id: string;
  projectId: string;
  userId: string;
  updateDate: string;
  completedWork: string;
  plannedWork: string;
  blockers: string | null;
  supportNeeded: string | null;
  createdAt: string;
}

export interface SourceReference {
  type: SourceType;
  id: string;
}

export interface DailySummary {
  date: string;
  updateCount: number;
  blockerCount: number;
  summary: string;
  sources: SourceReference[];
}

export interface Decision {
  id: string;
  projectId: string;
  title: string;
  context: string;
  alternatives: string;
  decision: string;
  justification: string;
  createdBy: string;
  createdAt: string;
}

export interface SimilarTask {
  id: string;
  title: string;
  score: number;
}

export interface DuplicateWarning {
  code: "possible_duplicate";
  confirmationToken: string;
  expiresAt: string;
  similarTasks: SimilarTask[];
}

export interface AssistantAnswer {
  answer: string;
  sources: SourceReference[];
}

export interface ReboardingSummary {
  from: string;
  to: string;
  summary: string;
  sources: SourceReference[];
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresAt: string;
  user: User;
}

export interface UserLabel {
  id: string;
  displayName: string;
  email?: string;
  role?: Role;
  isSelf?: boolean;
}

export type UserDirectory = Record<string, UserLabel>;

export interface SourceTarget {
  type: SourceType;
  label: string;
  detail: string;
  href: string;
}

export type SourceIndex = Record<string, SourceTarget>;

export const TASK_STATUSES: TaskStatus[] = [
  "PENDING",
  "IN_PROGRESS",
  "IN_REVIEW",
  "BLOCKED",
  "COMPLETED",
];

export const TASK_PRIORITIES: TaskPriority[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
];

export const TASK_TYPES: TaskType[] = [
  "FEATURE",
  "BUG",
  "REFACTOR",
  "TESTING",
  "DOCUMENTATION",
];

export const ROLES: Role[] = ["ADMIN", "LEAD", "DEVELOPER"];
