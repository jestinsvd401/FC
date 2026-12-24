export function isMissingDatabase(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return /P1001|P1017|Can't reach database|Environment variable not found: DATABASE_URL/i.test(
    message,
  );
}

export function isMissingTable(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return /P2021|P2010|does not exist|password_reset_requests/i.test(message);
}
