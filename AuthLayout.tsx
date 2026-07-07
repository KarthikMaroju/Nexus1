import type { ReactNode } from "react";
import RosterRail from "../components/RosterRail";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export default function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex">
      <RosterRail />
      <main className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-ink/60 font-body">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
