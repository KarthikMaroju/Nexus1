import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useLocation } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout";
import TextField from "../../components/TextField";
import Button from "../../components/Button";
import { loginSchema, type LoginFormValues } from "../../utils/authSchemas";
import { useLogin } from "../../api/useAuth";
import { extractApiErrorMessage } from "../../utils/apiError";
import { ROUTES, API_BASE_URL } from "../../constants/routes";

export default function LoginPage() {
  const location = useLocation() as { state?: { justRegistered?: boolean } };
  const loginMutation = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = (values: LoginFormValues) => {
    loginMutation.mutate(values);
  };

  const googleLoginUrl = `${API_BASE_URL.replace(/\/api\/v1$/, "")}/oauth2/authorization/google`;

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your NexusHR account">
      {location.state?.justRegistered && (
        <div className="mb-4 rounded-md bg-primary-light text-primary-dark text-sm font-body px-3 py-2">
          Account created. Check your inbox to verify your email before signing in.
        </div>
      )}

      {loginMutation.isError && (
        <div role="alert" className="mb-4 rounded-md bg-danger-light text-danger text-sm font-body px-3 py-2">
          {extractApiErrorMessage(loginMutation.error)}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <Button type="submit" isLoading={loginMutation.isPending}>
          Sign in
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs text-ink/40 font-body">or</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <a
        href={googleLoginUrl}
        className="flex items-center justify-center gap-2 w-full rounded-md border border-border py-2.5 text-sm font-medium font-body hover:bg-black/5 transition-colors"
      >
        Continue with Google
      </a>

      <p className="mt-8 text-sm text-ink/60 font-body">
        Don&apos;t have an account?{" "}
        <Link to={ROUTES.REGISTER} className="text-primary font-medium hover:underline">
          Create one
        </Link>
      </p>
    </AuthLayout>
  );
}
