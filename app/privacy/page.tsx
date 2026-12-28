import type { Metadata } from "next";
import Link from "next/link";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Политика конфиденциальности",
  description:
    "Какие данные собирает сайт OneLife и что с ними происходит: email-подписка, хранение, доступ и отключение счётчика аналитики.",
  alternates: { canonical: "/privacy" },
};

/**
 * Политика описывает только то, что сайт реально делает:
 * - форма подписки сохраняет email на сервере;
 * - список доступен владельцу сайта по приватному ключу;
 * - аналитика (Яндекс.Метрика) подключается, только если задан ID счётчика;
 * - данных не передаём третьим лицам.
 */
export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[url('/background.svg')] bg-cover bg-center text-white print:bg-none">
      <div className="bg-black bg-opacity-70 min-h-screen flex flex-col print:bg-transparent">
        <SiteHeader />

        <main id="main-content" className="container mx-auto px-4 flex-1 w-full">
          <article className="max-w-3xl mx-auto py-16">
            <Link
              href="/"
              className="text-sm text-gray-400 hover:text-red-500 transition-colors"
            >
              ← На главную
            </Link>
            <h1 className="text-4xl font-bold mt-4 mb-6 text-red-500">
              Политика конфиденциальности
            </h1>
            <p className="text-sm text-gray-400 mb-8">
              Коротко и по делу — без юридической воды. Ниже описано, какие
              данные собирает этот сайт и что с ними происходит.
            </p>

            <section className="mt-6">
              <h2 className="text-2xl font-semibold mb-3 text-red-500">
                Какие данные мы собираем
              </h2>
              <ul className="list-disc list-inside space-y-2 text-gray-200 leading-relaxed">
                <li>
                  <strong>Email-адрес</strong> — если вы сами заполнили форму
                  подписки на новости. Других данных форма не запрашивает.
                </li>
                <li>
                  <strong>Данные аналитики</strong> — только если администратор
                  сайта включил счётчик Яндекс.Метрики (cookie, IP-адрес,
                  действия на странице). Пока счётчик не подключён, сайт не
                  отправляет никому ничего.
                </li>
              </ul>
            </section>

            <section className="mt-10">
              <h2 className="text-2xl font-semibold mb-3 text-red-500">
                Зачем нам ваш email
              </h2>
              <p className="text-gray-200 leading-relaxed">
                Только для рассылки новостей об OneLife: анонсы, турниры и
                специальные предложения. Мы не продаём и не передаём список
                подписчиков третьим лицам.
              </p>
            </section>

            <section className="mt-10">
              <h2 className="text-2xl font-semibold mb-3 text-red-500">
                Как хранятся данные
              </h2>
              <p className="text-gray-200 leading-relaxed mb-4">
                Адреса подписчиков сохраняются на сервере сайта. Доступ к
                полному списку есть только у владельца сайта — по приватному
                ключу. Повторная отправка уже существующего email ничего не
                меняет (дубликаты не создаются).
              </p>
              <p className="text-gray-200 leading-relaxed">
                Мы не запрашиваем и не храним пароли, телефоны, платёжные
                данные или другую персональную информацию.
              </p>
            </section>

            <section className="mt-10">
              <h2 className="text-2xl font-semibold mb-3 text-red-500">
                Как отписаться
              </h2>
              <p className="text-gray-200 leading-relaxed mb-4">
                Напишите нам в сообществе ВКонтакте с адреса, на который
                приходят письма, — удалим email из списка в ближайшее время.
              </p>
              <Button asChild className="bg-red-600 hover:bg-red-700 transition-colors">
                <Link
                  href="https://vk.com/mindcraft_creative_studio"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Написать в ВКонтакте
                </Link>
              </Button>
            </section>

            <section className="mt-10">
              <h2 className="text-2xl font-semibold mb-3 text-red-500">
                Изменения политики
              </h2>
              <p className="text-gray-200 leading-relaxed">
                Если политика изменится, обновлённый текст появится на этой
                странице. Существенных изменений без уведомления подписчиков
                не будет.
              </p>
            </section>
          </article>
        </main>

        <SiteFooter />
      </div>
    </div>
  );
}
