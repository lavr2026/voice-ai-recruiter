"use client";

import { COPY } from "@/constants";

interface FooterProps {
  onOpenPrivacy: () => void;
}

export function Footer({ onOpenPrivacy }: FooterProps) {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-5xl px-4 py-3">
        <div className="flex flex-col items-center gap-2 text-xs text-gray-500">
          <button
            onClick={onOpenPrivacy}
            className="hover:text-gray-700 underline"
          >
            {COPY.privacyPolicy}
          </button>
          <p>{COPY.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
