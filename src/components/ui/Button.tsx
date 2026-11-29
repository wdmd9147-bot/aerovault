import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "ghost";

const base =
  "group relative inline-flex items-center gap-3 overflow-hidden rounded-full px-6 py-3 text-sm font-medium tracking-tight transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

const variants: Record<Variant, string> = {
  primary: "bg-fg text-bg hover:bg-accent",
  ghost: "border border-line text-fg hover:border-fg/60 hover:bg-white/5",
};

type ButtonProps = {
  variant?: Variant;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Pill button with an icon that slides on hover. Renders <Link> when `href` is set. */
export function Button({
  variant = "primary",
  icon,
  children,
  className,
  ...props
}: ButtonProps & (({ href: string } & Omit<ComponentProps<typeof Link>, "className">) | ({ href?: undefined } & ComponentProps<"button">))) {
  const content = (
    <>
      <span className="relative">{children}</span>
      {icon ? (
        <span className="relative inline-flex size-4 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          {icon}
        </span>
      ) : null}
    </>
  );
  const classes = cn(base, variants[variant], className);

  if (props.href !== undefined) {
    return (
      <Link className={classes} {...(props as ComponentProps<typeof Link>)}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" className={classes} {...(props as ComponentProps<"button">)}>
      {content}
    </button>
  );
}
