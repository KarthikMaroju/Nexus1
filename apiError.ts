import axios from "axios";
import type { ProblemDetail } from "../types/auth.types";

export function extractApiErrorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (axios.isAxiosError<ProblemDetail>(error) && error.response?.data) {
    const problem = error.response.data;
    if (problem.errors && problem.errors.length > 0) {
      return problem.errors.map((e) => e.message).join(" ");
    }
    if (problem.detail) {
      return problem.detail;
    }
  }
  return fallback;
}
