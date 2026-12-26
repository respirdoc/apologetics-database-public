import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "pressable inline-flex items-center justify-center gap-2 font-medium transition-[background-color,color,box-shadow,transform] duration-150 ease-out disabled:opacity-50 disabled:pointer-events-none [&_svg]:translate-y-px",
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-accent-fg hover:bg-accent-hover shadow-[0_1px_0_rgba(255,255,255,0.12)_inset]",
        secondary:
          "bg-surface text-fg hover:bg-surface-2 shadow-[var(--shadow-border)]",
        ghost: "bg-transparent text-fg hover:bg-accent-soft",
        link: "bg-transparent text-accent hover:text-accent-hover px-0 h-auto",
      },
      size: {
        md: "h-11 px-5 text-[0.95rem] rounded-full",
        sm: "h-9 px-3 text-sm rounded-full",
        icon: "size-11 rounded-full",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { static?: boolean };

export function Button({
  className,
  variant,
  size,
  static: isStatic,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        buttonVariants({ variant, size }),
        isStatic && "active:scale-100 motion-reduce:active:scale-100",
        className,
      )}
      {...props}
    />
  );
}

export { buttonVariants };
