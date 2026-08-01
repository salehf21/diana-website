"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type MouseEvent, type ReactNode } from "react";

import { coverThenNavigate } from "@/motion/transitions";

/**
 * Link that plays the stitch wipe BEFORE navigation (DESIGN_REVISIONS §7).
 * Modified clicks (new tab etc.) fall through to default behavior.
 */
export function TransitionLink({
  href,
  children,
  className,
  ...rest
}: {
  href: string;
  children: ReactNode;
  className?: string;
} & Record<string, unknown>) {
  const router = useRouter();
  const pathname = usePathname();

  const onClick = (e: MouseEvent<HTMLAnchorElement>): void => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (href === pathname) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    coverThenNavigate(() => router.push(href));
  };

  return (
    <Link href={href} onClick={onClick} className={className} {...rest}>
      {children}
    </Link>
  );
}
