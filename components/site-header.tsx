"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Ссылки навигации. Анкеры ведут на лендинг ("/#about"), поэтому шапка
 * одинаково работает и на главной, и на внутренних страницах (/rules).
 */
export const navLinks = [
  { href: "/#about", label: "О игре" },
  { href: "/#factions", label: "Фракции" },
  { href: "/#features", label: "Особенности" },
  { href: "/#mechanics", label: "Механики" },
  { href: "/#components", label: "Компоненты" },
  { href: "/rules", label: "Правила" },
  { href: "/#buy", label: "Купить" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="container mx-auto px-4 py-8">
      <nav
        aria-label="Основная навигация"
        className="flex justify-between items-center"
      >
        <Link href="/" aria-label="OneLife — на главную">
          <Image src="/logo.svg" alt="OneLife Logo" width={150} height={50} priority />
        </Link>
        <div className="hidden md:flex space-x-4 items-center">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-red-500 transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <Button
            variant="outline"
            asChild
            className="bg-red-600 text-white border-red-600 hover:bg-red-700 transition-colors"
          >
            <Link href="/#buy">Купить сейчас</Link>
          </Button>
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
          className="md:hidden p-2 rounded-md text-white hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>
      {menuOpen && (
        <div
          id="mobile-menu"
          className="md:hidden mt-4 pb-4 border-b border-gray-700"
        >
          <div className="flex flex-col space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="py-1 hover:text-red-500 transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <Button
              variant="outline"
              asChild
              className="bg-red-600 text-white border-red-600 hover:bg-red-700 transition-colors"
            >
              <Link href="/#buy" onClick={closeMenu}>Купить сейчас</Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
