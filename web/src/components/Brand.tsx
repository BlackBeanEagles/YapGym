import Link from "next/link";

export function Mark() {
  return (
    <svg viewBox="0 0 36 36" fill="currentColor" aria-hidden="true">
      <path d="M1 2H6Q10 2 12 6L18 16L24 6Q26 2 30 2H35L22 23V27Q22 34 14 35V23Z" />
    </svg>
  );
}
export function Brand() {
  return (
    <Link className="brand" href="/">
      <Mark />
      YapGym
    </Link>
  );
}
