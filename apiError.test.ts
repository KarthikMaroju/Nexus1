import { describe, expect, it } from "vitest";
import { AxiosError } from "axios";
import { extractApiErrorMessage } from "./apiError";

function buildAxiosError(data: unknown, status = 400): AxiosError {
  const error = new AxiosError("Request failed");
  error.response = {
    data,
    status,
    statusText: "Bad Request",
    headers: {},
    // @ts-expect-error - minimal config stub is sufficient for this unit test
    config: {},
  };
  return error;
}

describe("extractApiErrorMessage", () => {
  it("returns the field-level validation messages when present", () => {
    const error = buildAxiosError({
      title: "VALIDATION_FAILED",
      status: 400,
      detail: "Validation failed",
      errors: [{ field: "email", message: "Enter a valid email address" }],
    });

    expect(extractApiErrorMessage(error)).toBe("Enter a valid email address");
  });

  it("falls back to the top-level detail message when no field errors exist", () => {
    const error = buildAxiosError({
      title: "DUPLICATE_RESOURCE",
      status: 409,
      detail: "An account with this email already exists",
    });

    expect(extractApiErrorMessage(error)).toBe("An account with this email already exists");
  });

  it("returns the fallback message for non-axios errors", () => {
    expect(extractApiErrorMessage(new Error("boom"), "Custom fallback")).toBe("Custom fallback");
  });
});
