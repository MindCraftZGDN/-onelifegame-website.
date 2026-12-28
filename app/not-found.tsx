import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <p className="text-8xl font-bold text-red-500 mb-4">404</p>
      <h1 className="text-2xl font-semibold mb-2">Страница не найдена</h1>
      <p className="text-gray-400 mb-8 max-w-md">
        Похоже, этот отряд заблудился в туманах средневековья. Вернитесь на
        главное поле боя.
      </p>
      <Button asChild className="bg-red-600 hover:bg-red-700 transition-colors">
        <Link href="/">На главную</Link>
      </Button>
    </div>
  );
}
