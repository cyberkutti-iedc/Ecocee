export type OptLevel = "default" | "debug" | "release";

export type ApiErrorCode =
  | "INVALID_REQUEST"
  | "FORBIDDEN"
  | "PAYLOAD_TOO_LARGE"
  | "RATE_LIMITED"
  | "SERVICE_BUSY"
  | "COMPILER_UNAVAILABLE"
  | "INTERNAL_ERROR"
  | "NETWORK_ERROR"
  | "ABORTED";

export interface ApiErrorEnvelope {
  error: {
    code: ApiErrorCode;
    message: string;
    retry_after_secs?: number;
  };
}

export interface PlaygroundLimits {
  max_source_bytes: number;
  max_request_bytes: number;
  max_output_bytes: number;
  max_args: number;
  compile_timeout_ms: number;
  exec_timeout_ms: number;
  max_concurrent_jobs: number;
  rate_limit_requests: number;
  rate_limit_window_secs?: number;
}

export const DEFAULT_PLAYGROUND_LIMITS: PlaygroundLimits = {
  max_source_bytes: 65536,
  max_request_bytes: 131072,
  max_output_bytes: 65536,
  max_args: 16,
  compile_timeout_ms: 15000,
  exec_timeout_ms: 5000,
  max_concurrent_jobs: 2,
  rate_limit_requests: 30,
  rate_limit_window_secs: 60,
};

export interface PingResponse {
  status: string;
  api_version: string;
}

export interface HealthResponse {
  status: string;
  api_version: string;
  compiler_available: boolean;
  compiler_version: string | null;
  active_jobs: number;
  max_concurrent_jobs: number;
}

export interface InfoResponse {
  api_version: string;
  compiler_version: string | null;
  target_arch: string;
  target_os: string;
  sandbox: string | Record<string, unknown>;
  limits: Partial<PlaygroundLimits>;
  doctor_summary?: string[] | null;
}

export interface Diagnostic {
  severity: "error" | "warning" | "note" | "help" | string;
  code: string | null;
  message: string;
  line: number | null;
  column: number | null;
  end_column: number | null;
  help: string | null;
}

export interface CompileResult {
  success: boolean;
  exit_code: number | null;
  timed_out: boolean;
  duration_ms: number;
  diagnostics: Diagnostic[];
  stderr: string;
  binary_size_bytes?: number | null;
}

export interface CompileRequest {
  source: string;
  opt_level?: OptLevel;
  check_only?: boolean;
}

export interface CompileResponse {
  api_version: string;
  compile: CompileResult;
}

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exit_code: number | null;
  signal: number | string | null;
  timed_out: boolean;
  stdout_truncated: boolean;
  stderr_truncated: boolean;
  duration_ms: number;
}

export interface ExecuteRequest {
  source: string;
  opt_level?: OptLevel;
  args?: string[];
  stdin?: string;
}

export interface ExecuteResponse {
  api_version: string;
  compile: CompileResult;
  execution: ExecutionResult | null;
}

export class PlaygroundApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly retryAfterSecs?: number;
  readonly endpoint?: string;

  constructor(params: {
    code: ApiErrorCode;
    message: string;
    status: number;
    retryAfterSecs?: number;
    endpoint?: string;
  }) {
    super(params.message);
    this.name = "PlaygroundApiError";
    this.code = params.code;
    this.status = params.status;
    this.retryAfterSecs = params.retryAfterSecs;
    this.endpoint = params.endpoint;
  }
}
