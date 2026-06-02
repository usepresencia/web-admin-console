import type { LogLevel } from "@/domain/log/Log";

export interface LogDTO {
  id: string;
  correlationId: string;
  level: LogLevel;
  message: string;
  service: string;
  timestamp: string;
}
