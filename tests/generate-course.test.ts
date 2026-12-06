import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildCorsHeaders,
  evaluateCorsRequest,
  extractBearerToken,
  MAX_CONTENT_LENGTH,
  MAX_DIFFICULTY,
  MAX_MODULES,
  MIN_DIFFICULTY,
  MIN_MODULES,
  normalizeOrigin,
  parseAllowedOrigins,
  validateGenerateCourseInput,
} from "../supabase/functions/generate-course/helpers.ts";

describe("CORS origin allowlist", () => {
  it("normalizes valid http/https origins and rejects wildcards or paths", () => {
    assert.equal(normalizeOrigin("https://learn.example.com/"), "https://learn.example.com");
    assert.equal(normalizeOrigin("http://localhost:8080"), "http://localhost:8080");
    assert.equal(normalizeOrigin("*"), null);
    assert.equal(normalizeOrigin("https://learn.example.com/path"), null);
    assert.equal(normalizeOrigin("javascript:alert(1)"), null);
  });

  it("parses comma-separated ALLOWED_ORIGIN and ALLOWED_ORIGINS safely", () => {
    const allowed = parseAllowedOrigins(
      "https://app.liquidlearn.dev, *",
      "http://localhost:8080/, https://staging.liquidlearn.dev"
    );
    assert.deepEqual([...allowed], [
      "https://app.liquidlearn.dev",
      "http://localhost:8080",
      "https://staging.liquidlearn.dev",
    ]);
  });

  it("never emits Access-Control-Allow-Origin wildcard when unset or non-matching", () => {
    const emptyAllowed = parseAllowedOrigins(undefined, "");
    const headersWhenUnset = buildCorsHeaders("https://evil.example", emptyAllowed);
    assert.equal(headersWhenUnset["Access-Control-Allow-Origin"], undefined);
    assert.equal(headersWhenUnset.Vary, "Origin");

    const configured = parseAllowedOrigins("https://liquidlearn.dev");
    const headersMismatch = buildCorsHeaders("https://evil.example", configured);
    assert.equal(headersMismatch["Access-Control-Allow-Origin"], undefined);
    assert.equal(headersMismatch.Vary, "Origin");

    const headersMatch = buildCorsHeaders("https://liquidlearn.dev", configured);
    assert.equal(headersMatch["Access-Control-Allow-Origin"], "https://liquidlearn.dev");
    assert.equal(headersMatch.Vary, "Origin");
  });

  it("fails closed on OPTIONS preflight when origin is unset or disallowed", () => {
    const emptyAllowed = parseAllowedOrigins(undefined);
    const unsetPreflight = evaluateCorsRequest("OPTIONS", "https://liquidlearn.dev", emptyAllowed);
    assert.equal(unsetPreflight.allowed, false);
    assert.equal(unsetPreflight.status, 403);
    assert.equal(unsetPreflight.headers["Access-Control-Allow-Origin"], undefined);

    const configured = parseAllowedOrigins("https://liquidlearn.dev");
    const disallowedPreflight = evaluateCorsRequest("OPTIONS", "https://attacker.test", configured);
    assert.equal(disallowedPreflight.allowed, false);
    assert.equal(disallowedPreflight.status, 403);

    const allowedPreflight = evaluateCorsRequest("OPTIONS", "https://liquidlearn.dev", configured);
    assert.equal(allowedPreflight.allowed, true);
    assert.equal(allowedPreflight.status, 204);
    assert.equal(allowedPreflight.headers["Access-Control-Allow-Origin"], "https://liquidlearn.dev");
  });

  it("allows non-browser POST without Origin header while omitting ACAO", () => {
    const configured = parseAllowedOrigins("https://liquidlearn.dev");
    const serverCall = evaluateCorsRequest("POST", null, configured);
    assert.equal(serverCall.allowed, true);
    assert.equal(serverCall.headers["Access-Control-Allow-Origin"], undefined);
    assert.equal(serverCall.headers.Vary, "Origin");
  });
});

describe("Bearer token extraction", () => {
  it("extracts valid Bearer JWT tokens", () => {
    assert.equal(extractBearerToken("Bearer abc.def.ghi"), "abc.def.ghi");
    assert.equal(extractBearerToken("bearer   token-123  "), "token-123");
  });

  it("rejects missing, non-Bearer, or malformed Authorization headers", () => {
    assert.equal(extractBearerToken(null), null);
    assert.equal(extractBearerToken(""), null);
    assert.equal(extractBearerToken("Bearer "), null);
    assert.equal(extractBearerToken("Basic dXNlcjpwYXNz"), null);
    assert.equal(extractBearerToken("Bearer token with spaces"), null);
  });
});

describe("Course generation input validation", () => {
  it("accepts valid content payload with defaults", () => {
    const result = validateGenerateCourseInput({
      content: "  Introduction to TypeScript generics and type narrowing.  ",
      contentType: "text",
      title: "  TypeScript Mastery ",
      difficulty: 3,
      moduleCount: 6,
    });

    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(
        result.data.content,
        "Introduction to TypeScript generics and type narrowing."
      );
      assert.equal(result.data.contentType, "text");
      assert.equal(result.data.title, "TypeScript Mastery");
      assert.equal(result.data.difficulty, 3);
      assert.equal(result.data.moduleCount, 6);
    }
  });

  it("accepts topic-only payloads with bounded defaults", () => {
    const result = validateGenerateCourseInput({
      topic: "Distributed consensus algorithms",
    });

    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.content, "Distributed consensus algorithms");
      assert.equal(result.data.contentType, "topic");
      assert.equal(result.data.difficulty, MIN_DIFFICULTY);
      assert.equal(result.data.moduleCount, 5);
    }
  });

  it("rejects non-object bodies, empty topic/content, and invalid contentType", () => {
    assert.equal(validateGenerateCourseInput(null).ok, false);
    assert.equal(validateGenerateCourseInput(["text"]).ok, false);
    assert.equal(validateGenerateCourseInput({}).ok, false);
    assert.equal(validateGenerateCourseInput({ topic: "   " }).ok, false);
    assert.equal(validateGenerateCourseInput({ content: "" }).ok, false);
    assert.equal(
      validateGenerateCourseInput({
        content: "Valid text",
        contentType: "executable",
      }).ok,
      false
    );
  });

  it("enforces length, difficulty, and moduleCount bounds", () => {
    assert.equal(
      validateGenerateCourseInput({
        content: "x".repeat(MAX_CONTENT_LENGTH + 1),
      }).ok,
      false
    );

    assert.equal(
      validateGenerateCourseInput({
        topic: "Valid topic",
        difficulty: MIN_DIFFICULTY - 1,
      }).ok,
      false
    );

    assert.equal(
      validateGenerateCourseInput({
        topic: "Valid topic",
        difficulty: MAX_DIFFICULTY + 1,
      }).ok,
      false
    );

    assert.equal(
      validateGenerateCourseInput({
        topic: "Valid topic",
        difficulty: 2.5,
      }).ok,
      false
    );

    assert.equal(
      validateGenerateCourseInput({
        topic: "Valid topic",
        moduleCount: MIN_MODULES - 1,
      }).ok,
      false
    );

    assert.equal(
      validateGenerateCourseInput({
        topic: "Valid topic",
        moduleCount: MAX_MODULES + 1,
      }).ok,
      false
    );
  });
});
