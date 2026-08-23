export const canManageTasks = (role?: string) =>
  role === "ADMIN" || role === "MANAGER";

export const canUpdateOwnTaskStatus = (role?: string) => role === "EMPLOYEE";
