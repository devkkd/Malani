"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export default function NotFoundClient() {
  const router = useRouter();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          router.replace("/");
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [router]);

  return (
    <div className="min-h-screen bg-[#FFFEF5] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-8">

        {/* Logo */}
        <Link href="/" className="inline-flex items-end gap-2">
          <div className="relative w-10 h-10">
            <Image
              src="/images/logo/logo.png"
              alt="Malani Impex Logo"
              fill
              sizes="40px"
              className="object-contain"
            />
          </div>
          <span className="text-3xl text-[#666141] leading-none">malani</span>
          <span className="text-[#666141] text-lg font-light opacity-80">impex inc.</span>
        </Link>

        {/* 404 */}
        <div className="space-y-3">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#666141]/60">
            404 · Page Not Found
          </p>
          <h1 className="text-3xl md:text-4xl text-black font-normal leading-tight">
            This page doesn't exist
          </h1>
          <p className="text-black/60 text-sm md:text-base leading-relaxed">
            The page you're looking for has been moved, removed, or never existed.
          </p>
        </div>

        {/* Countdown */}
        <div className="inline-flex items-center gap-2 text-sm text-black/40">
          <span>Redirecting to homepage in</span>
          <span className="w-7 h-7 rounded-full bg-[#666141] text-white flex items-center justify-center text-xs font-medium">
            {countdown}
          </span>
        </div>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="bg-[#666141] text-[#FFFEF5] px-8 py-3 rounded-full text-sm font-medium hover:bg-[#555135] transition-colors"
          >
            Go to Homepage
          </Link>
          <Link
            href="/collection"
            className="border border-[#666141]/30 text-[#666141] px-8 py-3 rounded-full text-sm font-medium hover:border-[#666141] transition-colors"
          >
            Browse Collection
          </Link>
        </div>

      </div>
    </div>
  );
}
