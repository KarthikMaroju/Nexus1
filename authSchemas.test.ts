import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "../utils/authSchemas";

describe("loginSchema", () => {
  it("accepts a valid email and non-empty password", () => {
    const result = loginSchema.safeParse({ email: "jane@nexushr.com", password: "anything" });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid email", () => {
    const result = loginSchema.safeParse({ email: "not-an-email", password: "anything" });
    expect(result.success).toBe(false);
  });

  it("rejects an empty password", () => {
    const result = loginSchema.safeParse({ email: "jane@nexushr.com", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("registerSchema", () => {
  const validBase = {
    firstName: "Jane",
    lastName: "Doe",
    email: "jane@nexushr.com",
    password: "StrongP@ss1",
    confirmPassword: "StrongP@ss1",
  };

  it("accepts fully valid registration input", () => {
    expect(registerSchema.safeParse(validBase).success).toBe(true);
  });

  it("rejects a password missing a special character", () => {
    const result = registerSchema.safeParse({
      ...validBase,
      password: "StrongPass1",
      confirmPassword: "StrongPass1",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a password shorter than 8 characters", () => {
    const result = registerSchema.safeParse({ ...validBase, password: "Sh0rt!", confirmPassword: "Sh0rt!" });
    expect(result.success).toBe(false);
  });

  it("rejects mismatched password confirmation", () => {
    const result = registerSchema.safeParse({ ...validBase, confirmPassword: "Different1@" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toContain("confirmPassword");
    }
  });
});
