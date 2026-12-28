import type { Metadata } from "next";
import Link from "next/link";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PrintButton } from "@/components/print-button";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Правила игры",
  description:
    "Краткий обзор правил OneLife: цель игры, отряды из 6 фигур, карты четырёх типов, смена дня и ночи, тайлы поля, артефакты силы.",
  alternates: { canonical: "/rules" },
};

/**
 * Краткий обзор правил строго по фактам игры (без выдуманных чисел):
 * всё, что здесь написано, дублирует данные лендинга. Полные правила
 * с примерами и балансом идут в коробке игры.
 */

export default function RulesPage() {
  return (
    <div className="min-h-screen bg-[url('/background.svg')] bg-cover bg-center bg-fixed text-white print:bg-none">
      <div className="bg-black bg-opacity-70 min-h-screen flex flex-col print:bg-transparent">
        <SiteHeader />

        <main id="main-content" className="container mx-auto px-4 flex-1 w-full">
          <article className="max-w-3xl mx-auto py-16">
            <div className="flex items-center justify-between gap-4 print:hidden">
              <Link
                href="/"
                className="text-sm text-gray-400 hover:text-red-500 transition-colors print:hidden"
              >
                ← На главную
              </Link>
              <PrintButton label="Распечатать обзор правил" />
            </div>
            <h1 className="text-4xl font-bold mt-4 mb-4 text-red-500">
              Правила игры
            </h1>
            <p className="text-lg text-gray-200 mb-2">
              Краткий обзор правил OneLife — чтобы понять, как устроена игра,
              ещё до первой партии. Полные правила с примерами, схемами и
              тонкостями баланса идут в коробке.
            </p>

            <section className="mt-10">
              <h2 className="text-2xl font-semibold mb-3 text-red-500">
                Цель игры
              </h2>
              <p className="text-gray-200 leading-relaxed mb-4">
                Первым набрать <strong>8 победных очков</strong> (16 в
                командной игре). Очки приносятся тремя путями: уничтожение
                фигур противников, удержание ключевых точек и захват флагов
                врага.
              </p>
            </section>

            <section className="mt-10">
              <h2 className="text-2xl font-semibold mb-3 text-red-500">
                Отряды и ход
              </h2>
              <p className="text-gray-200 leading-relaxed mb-4">
                Каждый игрок управляет отрядом из <strong>6 фигур</strong>, но
                за один ход командует только <strong>двумя</strong> из них —
                приходится постоянно решать, кто пойдёт в атаку, а кто
                удержит позицию.
              </p>
              <p className="text-gray-200 leading-relaxed">
                У каждой фигуры всего <strong>1 единица здоровья</strong>: любое
                успешное поражение выводит её из игры, поэтому каждое решение
                критически важно.
              </p>
            </section>

            <section className="mt-10">
              <h2 className="text-2xl font-semibold mb-3 text-red-500">
                Карты и кубики
              </h2>
              <p className="text-gray-200 leading-relaxed mb-4">
                Основные механики — карт-менеджмент и кубиковая атака. В игре
                четыре типа карт:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-200 mb-4">
                <li><strong>Атака</strong> — поражение фигур противника</li>
                <li><strong>Защита</strong> — сохранение своих фигур</li>
                <li><strong>Передвижение</strong> — маневрирование по полю</li>
                <li><strong>Действие</strong> — специальные эффекты</li>
              </ul>
              <p className="text-gray-200 leading-relaxed">
                У каждой фракции своя колода из 40 карт (160 в коробке на все
                фракции), а для атак используются кубики D4. Количество
                действий за ход ограничено — планируйте заранее.
              </p>
            </section>

            <section className="mt-10">
              <h2 className="text-2xl font-semibold mb-3 text-red-500">
                День и ночь
              </h2>
              <p className="text-gray-200 leading-relaxed">
                Игра чередует раунды дня и ночи: от времени суток зависят
                способности некоторых фигур и карт. Это добавляет второй
                уровень стратегии — следите за табло день/ночь и планируйте
                ходы наперёд.
              </p>
            </section>

            <section className="mt-10">
              <h2 className="text-2xl font-semibold mb-3 text-red-500">
                Поле боя
              </h2>
              <p className="text-gray-200 leading-relaxed mb-4">
                Бой идёт на гексагональном поле из нескольких типов тайлов:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-200">
                <li><strong>Флаг и лагерь</strong> — для расстановки юнитов и флага</li>
                <li><strong>Трава</strong> — стандартный тайл</li>
                <li><strong>Укрепление</strong> — даёт юниту +1 к урону или броне</li>
                <li><strong>Вода</strong> — разграничивает игроков</li>
                <li><strong>Ключевая точка</strong> — цель для победы</li>
              </ul>
            </section>

            <section className="mt-10">
              <h2 className="text-2xl font-semibold mb-3 text-red-500">
                Артефакты силы
              </h2>
              <p className="text-gray-200 leading-relaxed">
                На поле лежат карты артефактов (10 в коробке). Артефакт —
                мощный предмет, за который стоит бороться: игрок, уничтоживший
                артефакт, получает случайный мощный бонус из колоды артефактов,
                что может значительно повлиять на ход партии.
              </p>
            </section>

            <section className="mt-10">
              <h2 className="text-2xl font-semibold mb-3 text-red-500">
                Препятствия и флаги
              </h2>
              <p className="text-gray-200 leading-relaxed">
                Используйте 11 фишек препятствий, чтобы укрываться и
                блокировать пути противника, и захватывайте вражеские флаги
                (4 фишки флагов) — это один из источников победных очков.
              </p>
            </section>

            <section className="mt-10">
              <h2 className="text-2xl font-semibold mb-3 text-red-500">
                Что в коробке
              </h2>
              <p className="text-gray-200 leading-relaxed">
                4 игровых поля, табло день/ночь, 4 фракционных листа, 160
                игральных карт, 24 фишки юнитов (в премиум-версии — 3D-модели),
                фишки препятствий и флагов, карты артефактов, кубики D4 и
                другие компоненты. Полный список —{" "}
                <Link
                  href="/#components"
                  className="text-red-500 hover:underline"
                >
                  в разделе «Компоненты игры»
                </Link>
                .
              </p>
            </section>

            <div className="mt-12 p-6 bg-gray-800 bg-opacity-50 rounded-lg text-center print:hidden">
              <p className="text-lg mb-4">
                Готовы привести свою фракцию к победе?
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button
                  asChild
                  className="bg-red-600 hover:bg-red-700 transition-colors"
                >
                  <Link href="/#buy">Купить OneLife</Link>
                </Button>
                <Button
                  variant="outline"
                  asChild
                  className="border-gray-500 hover:border-red-500 transition-colors"
                >
                  <Link href="/#faq">Частые вопросы</Link>
                </Button>
              </div>
              <p className="mt-4 text-sm text-gray-400">
                Это обзор для знакомства с игрой: точные значения и полные
                правила — в коробке игры.
              </p>
            </div>
          </article>
        </main>

        <SiteFooter />
      </div>
    </div>
  );
}
