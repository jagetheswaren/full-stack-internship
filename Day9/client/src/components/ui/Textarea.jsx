import { forwardRef } from "react";

export const Textarea = forwardRef(function Textarea({ className = "", ...props }, ref) {
  return (
    <textarea
      ref={ref}
      data-slot="textarea"
      className={`w-full resize-none bg-transparent text-sm text-foreground outline-none placeholder:text-muted disabled:cursor-not-allowed ${className}`}
      {...props}
    />
  );
});
