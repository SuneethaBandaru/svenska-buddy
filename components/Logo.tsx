export default function Logo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className={className}>
      <path d="M8 4h24a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H18l-8 7v-7H8a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6z" fill="#005b99" />
      <rect x="13" y="4" width="5" height="26" fill="#fecc02" />
      <rect x="2" y="14.5" width="36" height="5" fill="#fecc02" />
      <path d="M8 4h24a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H18l-8 7v-7H8a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6z" fill="none" stroke="#003e6b" strokeWidth="1.5" />
    </svg>
  );
}
