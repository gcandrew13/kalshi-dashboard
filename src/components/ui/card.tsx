import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const cardVariants = cva(
  [
    "rounded-lg",
    "relative overflow-hidden",
    "transition-all duration-300 ease-out",
  ],
  {
    variants: {
      variant: {
        default: [
          "bg-noir-900",
          "border border-noir-700",
          // Subtle top accent line
          "before:absolute before:inset-x-0 before:top-0 before:h-px",
          "before:bg-gradient-to-r before:from-transparent before:via-copper-500/50 before:to-transparent",
        ],
        elevated: [
          "bg-noir-800",
          "border border-noir-600",
          "shadow-xl shadow-noir-950/50",
          "before:absolute before:inset-x-0 before:top-0 before:h-px",
          "before:bg-gradient-to-r before:from-transparent before:via-copper-500/60 before:to-transparent",
        ],
        hero: [
          "bg-gradient-to-br from-noir-900 via-noir-800 to-noir-900",
          "border border-noir-600",
          // Animated gradient border effect
          "before:absolute before:inset-0 before:p-[1px] before:rounded-lg",
          "before:bg-gradient-to-r before:from-copper-500 before:via-copper-400 before:to-copper-500",
          "before:bg-[length:200%_200%] before:animate-[gradient-shift_4s_ease_infinite]",
          "before:-z-10",
          // Inner content mask
          "after:absolute after:inset-[1px] after:rounded-[7px] after:bg-gradient-to-br",
          "after:from-noir-900 after:via-noir-800 after:to-noir-900 after:-z-10",
        ],
        glass: [
          "bg-noir-900/80 backdrop-blur-xl",
          "border border-copper-500/10",
          "shadow-2xl shadow-noir-950/50",
        ],
        interactive: [
          "bg-noir-900",
          "border border-noir-700",
          "hover:border-copper-500/50",
          "hover:shadow-lg hover:shadow-copper-500/5",
          "hover:-translate-y-0.5",
          "cursor-pointer",
          "before:absolute before:inset-x-0 before:top-0 before:h-px",
          "before:bg-gradient-to-r before:from-transparent before:via-copper-500/30 before:to-transparent",
          "hover:before:via-copper-500/70",
        ],
      },
      grain: {
        true: "grain",
        false: "",
      },
      corners: {
        true: "corner-accent",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      grain: false,
      corners: false,
    },
  }
);

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant, grain, corners, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(cardVariants({ variant, grain, corners, className }))}
      {...props}
    />
  )
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "font-display text-xl leading-none tracking-tight text-noir-100",
      className
    )}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-noir-400 font-sans", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
));
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent, cardVariants };
