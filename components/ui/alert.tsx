import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const alertVariants = cva(
  "relative w-full rounded-md border px-4 py-3 text-sm [&>svg+div]:translate-y-[-2px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-3.5 [&>svg~*]:pl-7",
  {
    variants: {
      variant: {
        default:
          "border-[rgba(30,10,51,0.14)] bg-[#F4F0F7] text-[#1E0A33] dark:border-[rgba(244,236,252,0.16)] dark:bg-[#190A2B] dark:text-[#F4ECFC]",
        destructive:
          "border-[#FF6F83]/45 bg-[#FF6F83]/10 text-[#7A1023] dark:text-[#FFC5CE] [&>svg]:text-[#FF6F83]",
        warning:
          "border-[#F5A623]/45 bg-[#F5A623]/10 text-[#6F4300] dark:text-[#FFE0A6] [&>svg]:text-[#F5A623]",
        success:
          "border-[#2FCB9F]/45 bg-[#2FCB9F]/10 text-[#0B5A44] dark:text-[#A9F2DD] [&>svg]:text-[#2FCB9F]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const Alert = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => (
  <div
    ref={ref}
    role="alert"
    className={cn(alertVariants({ variant }), className)}
    {...props}
  />
));
Alert.displayName = "Alert";

const AlertTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn("mb-1 font-semibold leading-none tracking-tight", className)}
    {...props}
  />
));
AlertTitle.displayName = "AlertTitle";

const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-xs leading-relaxed [&_p]:leading-relaxed", className)}
    {...props}
  />
));
AlertDescription.displayName = "AlertDescription";

export { Alert, AlertTitle, AlertDescription };
