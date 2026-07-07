import { forwardRef, type InputHTMLAttributes } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

const TextField = forwardRef<HTMLInputElement, TextFieldProps>(({ label, error, id, ...rest }, ref) => {
  const fieldId = id ?? label.toLowerCase().replace(/\s+/g, "-");
  const errorId = `${fieldId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-sm font-medium text-ink/80 font-body">
        {label}
      </label>
      <input
        id={fieldId}
        ref={ref}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`w-full rounded-md border px-3 py-2 text-sm font-body bg-white
          focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary
          ${error ? "border-danger" : "border-border"}`}
        {...rest}
      />
      {error && (
        <p id={errorId} role="alert" className="text-xs text-danger font-body">
          {error}
        </p>
      )}
    </div>
  );
});

TextField.displayName = "TextField";
export default TextField;
