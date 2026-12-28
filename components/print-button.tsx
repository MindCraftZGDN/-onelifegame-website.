"use client";

import { Printer } from "lucide-react";

/**
 * Кнопка печати страницы (для «Распечатать обзор правил»).
 * Клиентский компонент: использует window.print(); на бумаге сама
 * скрывается через print:hidden.
 */
export function PrintButton({ label = "Распечатать" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 border border-gray-600 text-gray-300 hover:text-white hover:border-gray-400 transition-colors px-4 py-2 rounded-md text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
    >
      <Printer className="h-4 w-4" aria-hidden />
      {label}
    </button>
  );
}
