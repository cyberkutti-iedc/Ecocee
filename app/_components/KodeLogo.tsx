import type { SVGProps } from "react";

interface KodeLogoProps extends SVGProps<SVGSVGElement> {
  variant?: "mark" | "mono" | "app-icon";
  size?: number;
}

/**
 * Kode brand mark — plump purple & gold owl matching public/kode/logo.png.
 */
export function KodeLogo({
  variant = "mark",
  size = 32,
  className = "",
  ...props
}: KodeLogoProps) {
  if (variant === "app-icon") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden={props["aria-label"] ? undefined : true}
        {...props}
      >
        <defs>
          <linearGradient id="kodeAppBody" x1="16" y1="14" x2="48" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9B57DB" />
            <stop offset="60%" stopColor="#7B2FBE" />
            <stop offset="100%" stopColor="#23123A" />
          </linearGradient>
          <linearGradient id="kodeAppGold" x1="28" y1="30" x2="36" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE082" />
            <stop offset="50%" stopColor="#F5A623" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="14" fill="#140A20" />
        <rect x="1" y="1" width="62" height="62" rx="13" stroke="#23123A" strokeWidth="1.5" />
        <path
          d="M17 15.5L24.5 20C26.8 19 29 18.4 30.8 18.2L32 14.5L33.4 18.2C35 18.4 37.2 19 39.5 20L47 15.5C48.8 21 49.2 26.8 48.6 32.5C47.8 42.5 41.2 50.5 32 50.5C22.8 50.5 16.2 42.5 15.4 32.5C14.8 26.8 15.2 21 17 15.5Z"
          fill="url(#kodeAppBody)"
          stroke="#C58BF2"
          strokeWidth="0.9"
        />
        <circle cx="25" cy="29" r="7.6" fill="#F4ECFC" />
        <circle cx="39" cy="29" r="7.6" fill="#F4ECFC" />
        <circle cx="25" cy="29" r="4.3" fill="#D97706" />
        <circle cx="39" cy="29" r="4.3" fill="#D97706" />
        <circle cx="25" cy="29" r="3.1" fill="#140A20" />
        <circle cx="39" cy="29" r="3.1" fill="#140A20" />
        <circle cx="26.4" cy="27.6" r="1.1" fill="#F4ECFC" />
        <circle cx="40.4" cy="27.6" r="1.1" fill="#F4ECFC" />
        <path d="M29.4 32C29.4 30.8 34.6 30.8 34.6 32L32 37.2L29.4 32Z" fill="url(#kodeAppGold)" />
        <rect x="21.5" y="49" width="6.5" height="3.5" rx="1.75" fill="url(#kodeAppGold)" />
        <rect x="36" y="49" width="6.5" height="3.5" rx="1.75" fill="url(#kodeAppGold)" />
      </svg>
    );
  }

  if (variant === "mono") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden={props["aria-label"] ? undefined : true}
        {...props}
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M16 14L24 19C26.5 17.8 29 17.2 30.8 17L32 13L33.5 17C35.2 17.2 37.5 17.8 40 19L48 14C50 20 50.5 26 49.8 32C49 43 42 52 32 52C22 52 15 43 14.2 32C13.5 26 14 20 16 14ZM24.5 21.5C20.6 21.5 17.5 24.6 17.5 28.5C17.5 32.4 20.6 35.5 24.5 35.5C28.4 35.5 31.5 32.4 31.5 28.5C31.5 24.6 28.4 21.5 24.5 21.5ZM39.5 21.5C35.6 21.5 32.5 24.6 32.5 28.5C32.5 32.4 35.6 35.5 39.5 35.5C43.4 35.5 46.5 32.4 46.5 28.5C46.5 24.6 43.4 21.5 39.5 21.5ZM29.2 31.8L32 37.5L34.8 31.8H29.2Z"
          fill="currentColor"
        />
        <circle cx="24.5" cy="28.5" r="3.2" fill="currentColor" />
        <circle cx="39.5" cy="28.5" r="3.2" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
    >
      <defs>
        <linearGradient id="kodeBody" x1="16" y1="12" x2="48" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9B57DB" />
          <stop offset="55%" stopColor="#7B2FBE" />
          <stop offset="100%" stopColor="#23123A" />
        </linearGradient>
        <linearGradient id="kodeWing" x1="12" y1="28" x2="52" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7B2FBE" />
          <stop offset="100%" stopColor="#23123A" />
        </linearGradient>
        <linearGradient id="kodeGold" x1="28" y1="30" x2="36" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE082" />
          <stop offset="50%" stopColor="#F5A623" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      <path
        d="M16 14L24 19C26.5 17.8 29 17.2 30.8 17L32 13L33.5 17C35.2 17.2 37.5 17.8 40 19L48 14C50 20 50.5 26 49.8 32C49 43 42 52 32 52C22 52 15 43 14.2 32C13.5 26 14 20 16 14Z"
        fill="url(#kodeBody)"
        stroke="#C58BF2"
        strokeWidth="0.9"
      />
      <path d="M14.2 28C10.8 32 11 40 16.5 44C15.2 39 14.5 33.5 14.2 28Z" fill="url(#kodeWing)" />
      <path d="M49.8 28C53.2 32 53 40 47.5 44C48.8 39 49.5 33.5 49.8 28Z" fill="url(#kodeWing)" />
      <circle cx="24.5" cy="28.5" r="8.2" fill="#F4ECFC" />
      <circle cx="39.5" cy="28.5" r="8.2" fill="#F4ECFC" />
      <circle cx="24.5" cy="28.5" r="4.6" fill="#D97706" />
      <circle cx="39.5" cy="28.5" r="4.6" fill="#D97706" />
      <circle cx="24.5" cy="28.5" r="3.4" fill="#140A20" />
      <circle cx="39.5" cy="28.5" r="3.4" fill="#140A20" />
      <circle cx="26" cy="27" r="1.2" fill="#F4ECFC" />
      <circle cx="41" cy="27" r="1.2" fill="#F4ECFC" />
      <path d="M29.2 31.8C29.2 30.4 34.8 30.4 34.8 31.8L32 37.5L29.2 31.8Z" fill="url(#kodeGold)" />
      <rect x="21" y="50.5" width="7" height="3.8" rx="1.9" fill="url(#kodeGold)" />
      <rect x="36" y="50.5" width="7" height="3.8" rx="1.9" fill="url(#kodeGold)" />
    </svg>
  );
}
