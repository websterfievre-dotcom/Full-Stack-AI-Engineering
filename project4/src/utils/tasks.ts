import type { Task, TaskFilter } from "../types/Task";
export function validateTask(title: string, description: string) {
  if (!title.trim()) return "Task title is required.";
  if (title.trim().length > 120) return "Title must be 120 characters or fewer.";
  if (description.trim().length > 1000) return "Description must be 1,000 characters or fewer.";
  return "";
}
export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  return filter === "all" ? tasks : tasks.filter(task => task.completed === (filter === "completed"));
}
