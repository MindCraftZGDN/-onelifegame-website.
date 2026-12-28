"use client";

import { useEffect } from "react";

/**
 * Граница ошибок приложения (app/error.tsx): ловит ошибки рендера
 * на клиенте и сервере внутри страниц и предлагает повторить.
 * Ошибки протоколируются в консоль — при подключении Sentry сюда
 * добавится вызов Sentry.captureException(error).
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("OneLife: ошибка страницы:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-onelife-dark text-white flex items-center justify-center px-4">
      <div className="text-center max-w-md py-24">
        <h1 className="text-4xl font-bold mb-4 text-red-500">
          Что-то пошло не так
        </h1>
        <p className="text-lg text-gray-300 mb-8">
          Страница не загрузилась. Обычно повторная попытка помогает; если
          ошибка осталась — напишите нам в ВКонтакте.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="bg-red-600 hover:bg-red-700 transition-colors text-white text-lg px-6 py-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            Попробовать снова
          </button>
          <a
            href="/"
            className="border border-gray-600 hover:border-gray-400 transition-colors text-white text-lg px-6 py-3 rounded-md"
          >
            На главную
          </a>
        </div>
      </div>
    </div>
  );
}
