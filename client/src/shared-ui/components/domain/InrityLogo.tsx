import * as React from "react";

import { cn } from "@/shared-ui/lib/utils";

/**
 * InrityLogo — the Inrity AI wordmark (inline SVG, Figma 826:4747): a purple
 * gradient pill with the "Inrity" mark. Shared across every service's metric
 * panels so the AI-insight affordance is identical everywhere.
 */
export interface InrityLogoProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

const InrityLogo = React.forwardRef<SVGSVGElement, InrityLogoProps>(
  ({ className, ...props }, ref) => (
    <svg
      ref={ref}
      className={cn("h-5 w-auto", className)}
      viewBox="0 0 90 29"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M0 4C0 1.79086 1.79086 0 4 0H85.3549C87.5641 0 89.3549 1.79086 89.3549 4V25C89.3549 27.2091 87.5641 29 85.3549 29H4C1.79086 29 0 27.2091 0 25V4Z" fill="url(#inrity_grad)" />
      <mask id="im0" style={{ maskType: "luminance" }} maskUnits="userSpaceOnUse" x="8" y="9" width="11" height="12">
        <path d="M8 9.09H18.22V20.5H8V9.09Z" fill="white" />
      </mask>
      <g mask="url(#im0)">
        <path fillRule="evenodd" clipRule="evenodd" d="M9.46 9.94V18.06L8 17.21V9.09L9.46 9.94ZM12.22 18.11L16.16 15.83L14.69 14.99L12.22 16.42V18.11ZM12.22 20.55L18.27 17.05L16.81 16.21L12.22 18.86V20.55ZM11.58 11.16V20.55L10.12 19.71V10.31L11.58 11.16Z" fill="white" />
      </g>
      <mask id="im1" style={{ maskType: "luminance" }} maskUnits="userSpaceOnUse" x="12" y="8" width="11" height="12">
        <path d="M12.14 8.5H22.35V19.91H12.14V8.5Z" fill="white" />
      </mask>
      <g mask="url(#im1)">
        <mask id="im2" style={{ maskType: "luminance" }} maskUnits="userSpaceOnUse" x="11" y="8" width="12" height="13">
          <path d="M22.37 8.32H11.92V20.13H22.37V8.32Z" fill="white" />
        </mask>
        <g mask="url(#im2)">
          <mask id="im3" style={{ maskType: "luminance" }} maskUnits="userSpaceOnUse" x="12" y="8" width="11" height="12">
            <path d="M12.19 8.55H22.35V19.91H12.19V8.55Z" fill="white" />
          </mask>
          <g mask="url(#im3)">
            <path fillRule="evenodd" clipRule="evenodd" d="M20.95 19.12V10.99L22.41 11.84V19.96L20.95 19.12ZM18.19 10.95L14.25 13.22L15.72 14.07L18.19 12.64V10.95ZM18.19 8.5L12.14 12L13.6 12.85L18.19 10.19V8.5ZM18.83 17.9V8.5L20.29 9.35V18.74L18.83 17.9Z" fill="white" />
          </g>
        </g>
      </g>
      <path d="M31.59 10.27V19H29.48V10.27H31.59ZM35.6 15.27V19H33.51V12.45H35.49V13.66H35.57C35.71 13.26 35.96 12.94 36.31 12.71C36.66 12.48 37.07 12.37 37.56 12.37C38.02 12.37 38.42 12.47 38.75 12.68C39.09 12.88 39.36 13.17 39.55 13.54C39.74 13.91 39.83 14.34 39.83 14.83V19H37.74V15.24C37.75 14.87 37.65 14.59 37.47 14.38C37.28 14.18 37.02 14.08 36.69 14.08C36.48 14.08 36.28 14.13 36.12 14.22C35.95 14.32 35.82 14.45 35.73 14.63C35.64 14.8 35.6 15.02 35.6 15.27ZM41.72 19V12.45H43.74V13.65H43.81C43.93 13.22 44.12 12.89 44.39 12.68C44.66 12.47 44.98 12.37 45.34 12.37C45.43 12.37 45.53 12.37 45.63 12.39C45.74 12.4 45.83 12.42 45.92 12.44V14.25C45.82 14.22 45.69 14.19 45.53 14.17C45.37 14.15 45.23 14.14 45.1 14.14C44.85 14.14 44.63 14.2 44.43 14.31C44.24 14.42 44.08 14.57 43.97 14.76C43.86 14.96 43.8 15.18 43.8 15.45V19H41.72ZM47.37 19V12.45H49.45V19H47.37ZM48.41 11.69C48.12 11.69 47.87 11.6 47.66 11.4C47.45 11.21 47.34 10.97 47.34 10.69C47.34 10.42 47.45 10.19 47.66 10C47.87 9.8 48.12 9.7 48.41 9.7C48.71 9.7 48.96 9.8 49.17 10C49.38 10.19 49.48 10.42 49.48 10.69C49.48 10.97 49.38 11.21 49.17 11.4C48.96 11.6 48.71 11.69 48.41 11.69ZM55.07 12.45V13.99H50.94V12.45H55.07ZM51.81 10.89H53.89V16.94C53.89 17.07 53.91 17.17 53.95 17.25C53.99 17.33 54.06 17.38 54.14 17.42C54.21 17.45 54.31 17.47 54.42 17.47C54.5 17.47 54.58 17.46 54.67 17.44C54.76 17.43 54.83 17.41 54.88 17.4L55.19 18.91C55.09 18.93 54.95 18.97 54.77 19.01C54.59 19.06 54.38 19.08 54.13 19.09C53.64 19.12 53.22 19.06 52.87 18.92C52.52 18.78 52.26 18.57 52.07 18.28C51.89 17.98 51.8 17.62 51.81 17.17V10.89ZM58.01 21.45C57.76 21.45 57.52 21.43 57.3 21.39C57.08 21.36 56.89 21.31 56.73 21.25L57.19 19.73C57.4 19.8 57.58 19.84 57.75 19.85C57.91 19.86 58.06 19.84 58.18 19.77C58.3 19.71 58.39 19.6 58.46 19.43L58.54 19.24L56.21 12.45H58.39L59.6 17.13H59.67L60.89 12.45H63.09L60.62 19.63C60.5 19.98 60.33 20.3 60.11 20.57C59.9 20.85 59.62 21.06 59.27 21.22C58.93 21.38 58.51 21.45 58.01 21.45ZM70.75 19H68.48L71.43 10.27H74.24L77.18 19H74.91L72.86 12.47H72.8L70.75 19ZM70.45 15.57H75.19V17.17H70.45V15.57ZM80.23 10.27V19H78.12V10.27H80.23Z" fill="white" />
      <defs>
        <linearGradient id="inrity_grad" x1="89.35" y1="14.5" x2="0" y2="14.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7847DC" />
          <stop offset="0.333" stopColor="#AE0DFF" />
          <stop offset="0.667" stopColor="#4F39F6" />
          <stop offset="1" stopColor="#7847DC" />
        </linearGradient>
      </defs>
    </svg>
  )
);
InrityLogo.displayName = "InrityLogo";

export { InrityLogo };
