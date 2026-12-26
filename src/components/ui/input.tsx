import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex min-h-[44px] w-full rounded-lg border border-ink/20 bg-card px-3.5 py-2 text-[14px] text-foreground transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-civic disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Input };
