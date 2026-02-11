"use client";

import * as React from "react";
import { cn } from "../lib";

export type SelectFieldProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: React.ReactNode;
  labelClassName?: string;
};

export function SelectField({
  label,
  labelClassName,
  className,
  id,
  children,
  ...props
}: SelectFieldProps) {
  const generatedId = React.useId();
  const selectId = id ?? generatedId;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={selectId} className={cn(labelClassName)}>
        {label}
      </label>
      <select
        id={selectId}
        className={cn("border border-black rounded-md p-3", className)}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}
