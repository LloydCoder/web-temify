import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";

type BrandLogoProps = {
  href?: Route;
  label?: string;
  width?: number;
};

export default function BrandLogo({
  href: Route = "/" as Route,
  label = "Web-Temify home",
  width = 183,
}: BrandLogoProps) {
  return (
    <Link className="wordmark" href={href} aria-label={label}>
      <Image
        src="/brand/svg/web-temify-logo-horizontal.svg"
        alt="Web-Temify"
        width={width}
        height={40}
        unoptimized
      />
    </Link>
  );
}
