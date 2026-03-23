import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap",
    "rounded-md text-sm font-medium",
    "font-sans tracking-wide",
    "transition-all duration-200 ease-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-copper-400 focus-visible:ring-offset-2 focus-visible:ring-offset-noir-950",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary: [
          "bg-gradient-to-br from-copper-500 via-copper-400 to-copper-500",
          "text-noir-950 font-semibold",
          "border border-copper-400/50",
          "shadow-[0_2px_8px_rgba(184,115,51,0.3)]",
          "hover:from-copper-400 hover:via-copper-300 hover:to-copper-400",
          "hover:shadow-[0_4px_20px_rgba(184,115,51,0.4)]",
          "hover:-translate-y-0.5",
          "active:translate-y-0 active:shadow-[0_2px_8px_rgba(184,115,51,0.3)]",
        ],
        secondary: [
          "bg-transparent",
          "text-noir-100",
          "border border-noir-600",
          "hover:border-copper-500 hover:text-copper-400",
          "hover:bg-copper-500/5",
          "hover:-translate-y-0.5",
          "active:translate-y-0",
        ],
        ghost: [
          "bg-transparent",
          "text-noir-300",
          "hover:text-copper-400",
          "hover:bg-copper-500/10",
        ],
        destructive: [
          "bg-loss-400/10",
          "text-loss-400",
          "border border-loss-400/30",
          "hover:bg-loss-400/20",
          "hover:border-loss-400/50",
          "hover:-translate-y-0.5",
          "active:translate-y-0",
        ],
        link: [
          "text-copper-400 underline-offset-4",
          "hover:underline hover:text-copper-300",
        ],
        outline: [
          "border border-noir-600 bg-noir-900/50",
          "text-noir-100",
          "hover:bg-noir-800 hover:border-noir-500",
        ],
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-12 px-6 text-base",
        xl: "h-14 px-8 text-lg",
        icon: "h-10 w-10",
        "icon-sm": "h-8 w-8",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
