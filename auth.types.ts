export type RoleName = "ROLE_ADMIN" | "ROLE_HR" | "ROLE_MANAGER" | "ROLE_EMPLOYEE";

export interface UserResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  emailVerified: boolean;
  roles: RoleName[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresInSeconds: number;
  user: UserResponse;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface ProblemDetail {
  type?: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
  errors?: { field: string; message: string }[];
}
