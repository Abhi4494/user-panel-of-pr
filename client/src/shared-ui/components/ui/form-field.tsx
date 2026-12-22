import * as React from "react";

import { cn } from "@/shared-ui/lib/utils";
import { Label } from "./label";

export interface FormFieldProps {
  label?: React.ReactNode;
  htmlFor?: string;
  required?: boolean;
  helper?: React.ReactNode;
  error?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

const FormField = React.forwardRef<HTMLDivElement, FormFieldProps>(
  ({ label, htmlFor, required, helper, error, className, children }, ref) => {
    const message = error ?? helper;
    return (
      <div ref={ref} className={cn("flex flex-col gap-1.5", className)}>
        {label != null && (
          <Label htmlFor={htmlFor}>
            {label}
            {required && (
              <span className="ml-0.5 text-destructive" aria-hidden="true">
                *
              </span>
            )}
          </Label>
        )}
        {children}
        {message != null && (
          <p
            className={cn(
              "text-xs",
              error ? "text-destructive" : "text-muted-foreground"
            )}
          >
            {message}
          </p>
        )}
      </div>
    );
  }
);
FormField.displayName = "FormField";

export { FormField };
