const variants = {
  default: "bg-accent text-white hover:bg-accent/90",
  secondary: "bg-surface text-foreground hover:bg-surface/75",
  ghost: "text-muted hover:bg-surface hover:text-foreground",
};

export function Button({ variant = "default", className = "", type = "button", ...props }) {
  return (
    <button
      type={type}
      data-slot="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-50 ${variants[variant] || variants.default} ${className}`}
      {...props}
    />
  );
}
