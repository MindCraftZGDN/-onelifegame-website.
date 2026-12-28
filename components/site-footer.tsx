import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="bg-gray-900 py-8">
      <div className="container mx-auto px-4 text-center">
        <p>&copy; {new Date().getFullYear()} OneLife. Все права защищены.</p>
        <p className="mt-2">
          <Link
            href="https://vk.com/mindcraft_creative_studio"
            className="hover:underline text-red-500 transition-colors"
          >
            Следите за нами в ВКонтакте
          </Link>
          <span className="text-gray-600 mx-2" aria-hidden="true">·</span>
          <Link
            href="/privacy"
            className="hover:underline text-gray-400 transition-colors"
          >
            Политика конфиденциальности
          </Link>
        </p>
      </div>
    </footer>
  );
}
