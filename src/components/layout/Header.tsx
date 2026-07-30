"use client";

import { Button } from "@/components/ui/Button";
import { COPY } from "@/constants";

interface HeaderProps {
  onOpenSettings: () => void;
}

export function Header({ onOpenSettings }: HeaderProps) {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <div>
          <h1 className="text-lg font-bold text-gray-900">
            {COPY.appTitle}
          </h1>
          <p className="text-xs text-gray-500">{COPY.appSubtitle}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={onOpenSettings}>
          {COPY.settings}
        </Button>
      </div>
    </header>
  );
}
