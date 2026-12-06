export const MIN_CONTENT_LENGTH = 1;
export const MAX_CONTENT_LENGTH = 20_000;
export const MAX_TITLE_LENGTH = 200;
export const MAX_TOPIC_LENGTH = 500;
export const MIN_DIFFICULTY = 1;
export const MAX_DIFFICULTY = 5;
export const DEFAULT_DIFFICULTY = 1;
export const MIN_MODULES = 1;
export const MAX_MODULES = 10;
export const DEFAULT_MODULES = 5;

export const ALLOWED_CONTENT_TYPES = [
  "text",
  "file",
  "url",
  "pdf",
  "docx",
  "link",
  "topic",
] as const;

export type AllowedContentType = (typeof ALLOWED_CONTENT_TYPES)[number];

export interface ValidatedCourseRequest {
  content: string;
  contentType: AllowedContentType;
  title: string;
  difficulty: number;
  moduleCount: number;
}

export type CourseValidationResult =
  | { ok: true; data: ValidatedCourseRequest }
  | { ok: false; error: string };

export interface CorsEvaluation {
  allowed: boolean;
  status: number;
  headers: Record<string, string>;
}

const ALLOWED_HEADERS = "authorization, x-client-info, apikey, content-type";
const ALLOWED_METHODS = "POST, OPTIONS";

export function normalizeOrigin(rawOrigin: string): string | null {
  const trimmed = rawOrigin.trim();
  if (!trimmed || trimmed === "*") {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    if (parsed.pathname !== "/" || parsed.search || parsed.hash) {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

export function parseAllowedOrigins(
  ...rawSources: Array<string | null | undefined>
): Set<string> {
  const allowlist = new Set<string>();

  for (const source of rawSources) {
    if (!source) {
      continue;
    }
    for (const part of source.split(",")) {
      const normalized = normalizeOrigin(part);
      if (normalized) {
        allowlist.add(normalized);
      }
    }
  }

  return allowlist;
}

export function buildCorsHeaders(
  requestOrigin: string | null,
  allowedOrigins: ReadonlySet<string>
): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": ALLOWED_HEADERS,
    "Access-Control-Allow-Methods": ALLOWED_METHODS,
    Vary: "Origin",
  };

  if (requestOrigin) {
    const normalized = normalizeOrigin(requestOrigin);
    if (normalized && allowedOrigins.has(normalized)) {
      headers["Access-Control-Allow-Origin"] = normalized;
    }
  }

  return headers;
}

export function evaluateCorsRequest(
  method: string,
  requestOrigin: string | null,
  allowedOrigins: ReadonlySet<string>
): CorsEvaluation {
  const headers = buildCorsHeaders(requestOrigin, allowedOrigins);
  const originMatched = Boolean(headers["Access-Control-Allow-Origin"]);

  if (method === "OPTIONS") {
    if (!originMatched) {
      return {
        allowed: false,
        status: 403,
        headers: { Vary: "Origin" },
      };
    }

    return {
      allowed: true,
      status: 204,
      headers,
    };
  }

  if (requestOrigin !== null && !originMatched) {
    return {
      allowed: false,
      status: 403,
      headers: { Vary: "Origin" },
    };
  }

  return {
    allowed: true,
    status: 200,
    headers,
  };
}

export function extractBearerToken(authHeader: string | null): string | null {
  if (!authHeader) {
    return null;
  }

  const trimmed = authHeader.trim();
  const match = /^Bearer\s+(\S+)$/i.exec(trimmed);
  if (!match) {
    return null;
  }

  return match[1] || null;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateIntegerInRange(
  value: unknown,
  fieldName: string,
  min: number,
  max: number
): { ok: true; value: number } | { ok: false; error: string } {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    return { ok: false, error: `${fieldName} must be an integer` };
  }
  if (value < min || value > max) {
    return {
      ok: false,
      error: `${fieldName} must be between ${min} and ${max}`,
    };
  }
  return { ok: true, value };
}

export function validateGenerateCourseInput(
  payload: unknown
): CourseValidationResult {
  if (!isPlainObject(payload)) {
    return { ok: false, error: "Request body must be a JSON object" };
  }

  const hasContent = payload.content !== undefined;
  const hasTopic = payload.topic !== undefined;

  if (!hasContent && !hasTopic) {
    return { ok: false, error: "Either content or topic is required" };
  }

  let resolvedContent = "";

  if (hasContent) {
    if (typeof payload.content !== "string") {
      return { ok: false, error: "content must be a string" };
    }
    const trimmedContent = payload.content.trim();
    if (
      trimmedContent.length < MIN_CONTENT_LENGTH ||
      trimmedContent.length > MAX_CONTENT_LENGTH
    ) {
      return {
        ok: false,
        error: `content must be between ${MIN_CONTENT_LENGTH} and ${MAX_CONTENT_LENGTH} characters`,
      };
    }
    resolvedContent = trimmedContent;
  }

  if (hasTopic) {
    if (typeof payload.topic !== "string") {
      return { ok: false, error: "topic must be a string" };
    }
    const trimmedTopic = payload.topic.trim();
    const maxLen = hasContent ? MAX_TOPIC_LENGTH : MAX_CONTENT_LENGTH;
    if (trimmedTopic.length < MIN_CONTENT_LENGTH || trimmedTopic.length > maxLen) {
      return {
        ok: false,
        error: `topic must be between ${MIN_CONTENT_LENGTH} and ${maxLen} characters`,
      };
    }
    if (!hasContent) {
      resolvedContent = trimmedTopic;
    }
  }

  let contentType: AllowedContentType = hasContent ? "text" : "topic";
  if (payload.contentType !== undefined) {
    if (
      typeof payload.contentType !== "string" ||
      !(ALLOWED_CONTENT_TYPES as readonly string[]).includes(payload.contentType)
    ) {
      return {
        ok: false,
        error: `contentType must be one of: ${ALLOWED_CONTENT_TYPES.join(", ")}`,
      };
    }
    contentType = payload.contentType as AllowedContentType;
  }

  let title = "";
  if (payload.title !== undefined && payload.title !== null) {
    if (typeof payload.title !== "string") {
      return { ok: false, error: "title must be a string" };
    }
    const trimmedTitle = payload.title.trim();
    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      return {
        ok: false,
        error: `title must not exceed ${MAX_TITLE_LENGTH} characters`,
      };
    }
    title = trimmedTitle;
  }

  let difficulty = DEFAULT_DIFFICULTY;
  if (payload.difficulty !== undefined) {
    const diffCheck = validateIntegerInRange(
      payload.difficulty,
      "difficulty",
      MIN_DIFFICULTY,
      MAX_DIFFICULTY
    );
    if (!diffCheck.ok) {
      return diffCheck;
    }
    difficulty = diffCheck.value;
  }

  const rawModuleCount =
    payload.moduleCount ?? payload.modules ?? payload.lessonCount;
  let moduleCount = DEFAULT_MODULES;
  if (rawModuleCount !== undefined) {
    const moduleCheck = validateIntegerInRange(
      rawModuleCount,
      "moduleCount",
      MIN_MODULES,
      MAX_MODULES
    );
    if (!moduleCheck.ok) {
      return moduleCheck;
    }
    moduleCount = moduleCheck.value;
  }

  return {
    ok: true,
    data: {
      content: resolvedContent,
      contentType,
      title,
      difficulty,
      moduleCount,
    },
  };
}
