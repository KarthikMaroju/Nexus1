import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout";
import TextField from "../../components/TextField";
import Button from "../../components/Button";
import { registerSchema, type RegisterFormValues } from "../../utils/authSchemas";
import { useRegister } from "../../api/useAuth";
import { extractApiErrorMessage } from "../../utils/apiError";
import { ROUTES } from "../../constants/routes";

export default function RegisterPage() {
  const registerMutation = useRegister();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) });

  const onSubmit = (values: RegisterFormValues) => {
    const { confirmPassword: _confirmPassword, ...payload } = values;
    registerMutation.mutate(payload);
  };

  return (
    <AuthLayout title="Create your account" subtitle="Get started with NexusHR in a minute">
      {registerMutation.isError && (
        <div role="alert" className="mb-4 rounded-md bg-danger-light text-danger text-sm font-body px-3 py-2">
          {extractApiErrorMessage(registerMutation.error)}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid grid-cols-2 gap-3">
          <TextField label="First name" autoComplete="given-name" error={errors.firstName?.message} {...register("firstName")} />
          <TextField label="Last name" autoComplete="family-name" error={errors.lastName?.message} {...register("lastName")} />
        </div>
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <TextField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <Button type="submit" isLoading={registerMutation.isPending}>
          Create account
        </Button>
      </form>

      <p className="mt-8 text-sm text-ink/60 font-body">
        Already have an account?{" "}
        <Link to={ROUTES.LOGIN} className="text-primary font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
