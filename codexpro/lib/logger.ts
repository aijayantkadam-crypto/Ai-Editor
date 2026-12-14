import { env } from "@/lib/env";

type LogFields = Record<string, unknown>;

const SECRET_KEYS = /^(password|token|secret|authorization|cookie|api[-_]?key)$/i;

function redact(fields: LogFields): LogFields {
  return Object.fromEntries(
    Object.entries(fields).map(([key, value]) => [
      key,
      SECRET_KEYS.test(key) ? "[redacted]" : value,
    ]),
  );
}

function write(level: string, message: string, fields?: LogFields): void {
  if (level === "debug" && env.LOG_LEVEL !== "debug") return;
  const payload = fields ? { message, ...redact(fields) } : { message };
  console.log(JSON.stringify({ level, time: new Date().toISOString(), ...payload }));
}

export const logger = {
  debug: (message: string, fields?: LogFields) => write("debug", message, fields),
  info: (message: string, fields?: LogFields) => write("info", message, fields),
  warn: (message: string, fields?: LogFields) => write("warn", message, fields),
  error: (message: string, fields?: LogFields) => write("error", message, fields),
};

export function redactError(err: unknown): { name: string; message: string } {
  if (err instanceof Error) {
    return { name: err.name, message: err.message };
  }
  return { name: "UnknownError", message: "non-error thrown" };
}
