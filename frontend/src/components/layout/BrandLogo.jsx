export function BrandLogo({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" fill="var(--color-primary-600)" />
      <path
        d="M7 20.5H11.5L14.5 13L18.5 24L22 16.5L24.5 20.5H29"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="29" cy="20.5" r="2" fill="var(--color-accent-100)" />
    </svg>
  );
}
