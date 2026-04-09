export function formatZodError(error) {
  if (!error || !error.issues) return [];

  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}