import { z } from "zod";
import { TASK_STATUSES } from "./types";

export const signupSchema = z.object({
  orgName: z.string().trim().min(2, "Workspace name must be at least 2 characters").max(80),
  name: z.string().trim().min(1, "Name is required").max(80),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
});

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const createClientSchema = z.object({
  name: z.string().trim().min(1, "Client name is required").max(120),
  email: z.string().trim().email("Enter a valid email address").optional().or(z.literal("")),
});

export const createProjectSchema = z.object({
  clientId: z.string().trim().min(1, "Choose a client"),
  name: z.string().trim().min(1, "Project name is required").max(120),
  budget: z
    .string()
    .trim()
    .refine((v) => v === "" || !Number.isNaN(Number(v)), "Budget must be a number")
    .optional(),
  dueDate: z.string().trim().optional(),
});

export const createTaskSchema = z.object({
  projectId: z.string().trim().min(1),
  title: z.string().trim().min(1, "Task title is required").max(200),
});

export const moveTaskSchema = z.object({
  taskId: z.string().trim().min(1),
  status: z.enum(TASK_STATUSES as unknown as [string, ...string[]]),
  order: z.number().int().min(0),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateClientInput = z.infer<typeof createClientSchema>;
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type MoveTaskInput = z.infer<typeof moveTaskSchema>;
