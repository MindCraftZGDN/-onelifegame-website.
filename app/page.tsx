"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import { Braces, Clock, Gem, Layers, Shield, Sword, Users, Wind } from "lucide-react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FactionCard } from "@/components/FactionCard";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SITE_URL } from "@/lib/site";
import { factions, VIDEO_EMBED_URL } from "@/lib/data";

interface FeatureItem {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const features: FeatureItem[] = [
  { icon: <Sword className="h-12 w-12" />, title: "Тактические сражения", description: "Каждая фигура имеет всего 1 единицу здоровья, делая каждое решение критически важным" },
  { icon: <Shield className="h-12 w-12" />, title: "Смена дня и ночи", description: "Игровой процесс меняется в зависимости от времени суток, влияя на способности фигур" },
  { icon: <Wind className="h-12 w-12" />, title: "Уникальные фракции", description: "Каждая фракция обладает своими уникальными механиками и картами" },
  { icon: <Braces className="h-12 w-12" />, title: "Стратегическое управление", description: "Управляйте только двумя фигурами из шести за ход" },
  { icon: <Layers className="h-12 w-12" />, title: "Динамичное поле боя", description: "Используйте препятствия и захватывайте ключевые точки для победы" },
  { icon: <Gem className="h-12 w-12" />, title: "Артефакты силы", description: "Сражайтесь за мощные артефакты, дающие уникальные преимущества" },
];

const gameComponents = [
  { name: "Игровые поля", count: 4 },
  { name: "Памятка по тайлам игрового поля", count: 1 },
  { name: "Табло день/ночь", count: 1 },
  { name: "Фракционные листы", count: 4 },
  { name: "Фишки юнитов", count: 24, note: "(в премиум версии: 3D модели)" },
  { name: "Фишки препятствий", count: 11 },
  { name: "Фишки флагов", count: 4 },
  { name: "Прочие фишки", count: 7 },
  { name: "Спас монеты", count: 4 },
  { name: "Игральные карты", count: 160, note: "(по 40 на каждую фракцию)" },
  { name: "Карты артефакта", count: 10 },
  { name: "Кубики D4", count: 4 },
];

const faqItems = [
  {
    question: "Сколько человек могут играть в OneLife?",
    answer: "OneLife предназначена для 2-4 игроков. Возможна как индивидуальная, так и командная игра.",
  },
  {
    question: "Какова средняя продолжительность игры?",
    answer: "Средняя продолжительность игры составляет 60-120 минут, в зависимости от количества игроков и их опыта.",
  },
  {
    question: "Как работает механика дня и ночи?",
    answer: "Игра чередует раунды дня и ночи, влияя на способности некоторых фигур и карт. Это добавляет дополнительный уровень стратегии и разнообразия в игровой процесс.",
  },
  {
    question: "Что такое артефакты в игре?",
    answer: "Артефакты - это мощные предметы на поле боя, которые можно захватить. Игрок, уничтоживший артефакт, получает случайный мощный бонус из колоды артефактов, что может значительно повлиять на ход игры.",
  },
  {
    question: "Сколько фигур у каждого игрока?",
    answer: "Каждый игрок управляет отрядом из 6 фигур своей фракции, но за один ход двигает только две из них — приходится решать, кто пойдёт в атаку, а кто удержит позицию.",
  },
  {
    question: "Что входит в комплект игры?",
    answer: "4 игровых поля, табло день/ночь, 4 фракционных листа, 160 игральных карт (по 40 на фракцию), 24 фишки юнитов, 11 фишек препятствий, фишки флагов, карты артефактов, кубики D4 и другие компоненты. Полный список — в разделе «Компоненты игры».",
  },
  {
    question: "Сколько стоит OneLife и где её купить?",
    answer: "Рекомендованная розничная цена — 3999 рублей. Игра доступна в магазинах «Игромания», «Hobby Games» и сети «Мосигра» — подробнее в разделе «Где купить».",
  },
];

/** JSON-LD: структурированные данные для поисковиков (карточка игры + FAQ). */
const boardGameLd = {
  "@context": "https://schema.org",
  "@type": "BoardGame",
  name: "OneLife",
  description:
    "Тактическая PvP игра для 2–4 игроков в мире средневекового фэнтези: карт-менеджмент, кубиковая атака, смена дня и ночи, артефакты силы.",
  image: `${SITE_URL}/og.png`,
  numberOfPlayers: {
    "@type": "QuantitativeValue",
    minValue: 2,
    maxValue: 4,
  },
  offers: {
    "@type": "Offer",
    price: "3999",
    priceCurrency: "RUB",
    availability: "https://schema.org/InStock",
    url: SITE_URL,
  },
};

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqItems.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

/**
 * Арт игры: реальные иллюстрации фракций и схемы поля (public/art/).
 * Ассеты не хранятся в git — восстанавливаются командой `npm run art`
 * (см. scripts/art.manifest.json). Alt-тексты — по VLM-описаниям.
 */
const factionArt = [
  { src: "/art/art-humans-heroes.jpg", alt: "Арт фракции Люди: герои-приключенцы с посохами и доспехами на фоне мрачного замка", faction: "Люди", title: "Герои у замка" },
  { src: "/art/art-humans-shaman.jpg", alt: "Арт фракции Люди: воин-шаман в рогатой золотой маске с посохом на болоте", faction: "Люди", title: "Воин-шаман" },
  { src: "/art/art-elves-queen.jpg", alt: "Арт фракции Эльфы: эльфийская королева в серебряных доспехах на фоне леса", faction: "Эльфы", title: "Эльфийская королева" },
  { src: "/art/art-elves-archer.jpg", alt: "Арт фракции Эльфы: лесной лучник в зелёном плаще и доспехах", faction: "Эльфы", title: "Лесной лучник" },
  { src: "/art/art-infected-creature.jpg", alt: "Арт фракции Заражённые: древо-существо из гнилого дерева и жёлтой слизи с грибами", faction: "Заражённые", title: "Древо-существо" },
  { src: "/art/art-infected-monster.jpg", alt: "Арт фракции Заражённые: грибной монстр с фиолетовой шляпкой на троне из корней", faction: "Заражённые", title: "Грибной монстр" },
  { src: "/art/art-undead-lich.jpg", alt: "Арт фракции Нежить: скелет-лич в синем плаще на троне в готической библиотеке", faction: "Нежить", title: "Лич в библиотеке" },
  { src: "/art/art-undead-necromancer.jpg", alt: "Арт фракции Нежить: скелет-некромант в чёрном плаще с саблями на фоне огня", faction: "Нежить", title: "Некромант с саблями" },
];

const fieldArt = [
  { src: "/art/field-pvp.jpg", alt: "Схема PvP-раскладки: гексагональное поле из разноцветных тайлов", faction: "Игровое поле", title: "PvP-раскладка" },
  { src: "/art/field-scheme.jpg", alt: "Цветная схема гексагонального поля с типами тайлов и легендой", faction: "Игровое поле", title: "Схема типов тайлов" },
];

export default function LandingPage() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [subscribeError, setSubscribeError] = useState<string | null>(null);
  const [subscribeNotice, setSubscribeNotice] = useState<string | null>(null);

  // Возвращаемому посетителю не показываем форму заново:
  // факт подписки храним в localStorage (приватный режим — просто пропускаем).
  useEffect(() => {
    try {
      if (window.localStorage.getItem("onelife:subscribed") === "1") {
        setSubscribed(true);
      }
    } catch {
      // localStorage недоступен — не критично
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubscribeError(null);
    setSubscribeNotice(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; duplicate?: boolean }
        | null;
      if (res.ok && data?.ok) {
        setSubscribed(true);
        setSubscribeNotice(
          data.duplicate
            ? "Этот email уже был в списке — вы всё ещё подписаны."
            : null
        );
        setEmail("");
        try {
          window.localStorage.setItem("onelife:subscribed", "1");
        } catch {
          // localStorage недоступен — не критично
        }
      } else {
        setSubscribeError("Проверьте адрес email и попробуйте снова.");
      }
    } catch {
      setSubscribeError("Не удалось отправить запрос. Попробуйте позже.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-[url('/background.svg')] bg-cover bg-center bg-fixed text-white">
      <div className="bg-black bg-opacity-70 min-h-screen">
        <SiteHeader />

        <main id="main-content" className="container mx-auto px-4">
          <section className="text-center py-20">
            <motion.h1
              className="text-6xl font-bold mb-6 text-red-500"
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              Добро пожаловать в OneLife
            </motion.h1>
            <motion.p
              className="text-2xl mb-8"
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              Тактическая PvP игра в мире средневекового фэнтези
            </motion.p>
            <motion.div
              className="flex justify-center space-x-8 mb-8"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <div className="flex items-center">
                <Users className="w-6 h-6 mr-2" />
                <span>2-4 игрока</span>
              </div>
              <div className="flex items-center">
                <Clock className="w-6 h-6 mr-2" />
                <span>60-120 минут</span>
              </div>
              <div className="flex items-center">
                <span>Возраст: 12+</span>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
            >
              <Button size="lg" asChild className="bg-red-600 hover:bg-red-700 text-xl px-8 py-4 transition-colors">
                <Link href="#buy">Начать игру</Link>
              </Button>
            </motion.div>
          </section>

          <section id="about" className="py-20">
            <h2 className="text-4xl font-bold mb-6 text-center text-red-500">О игре</h2>
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="md:w-1/2">
                <p className="text-lg mb-4">
                  OneLife - это захватывающая тактическая PvP игра для 2-4 игроков,
                  сочетающая в себе элементы карточных и настольных игр в уникальном
                  сеттинге средневекового фэнтези.
                </p>
                <p className="text-lg mb-4">
                  Ваша цель - набрать 8 победных очков (16 в командной игре), уничтожая фигуры противников,
                  удерживая ключевые точки и захватывая флаги врага.
                </p>
                <p className="text-lg">
                  Управляйте отрядом из 6 фигур, используйте уникальные способности своей фракции,
                  и станьте величайшим полководцем в мире OneLife!
                </p>
              </div>
              <div className="md:w-1/2">
                <Image src="/gameplay.svg" alt="OneLife Gameplay" width={600} height={400} className="rounded-lg shadow-lg" />
              </div>
            </div>
          </section>

          <section id="factions" className="py-20">
            <h2 className="text-4xl font-bold mb-6 text-center text-red-500">Фракции</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {factions.map((faction) => (
                <FactionCard key={faction.name} faction={faction} />
              ))}
            </div>
          </section>

          <section id="features" className="py-20">
            <h2 className="text-4xl font-bold mb-6 text-center text-red-500">Особенности игры</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature) => (
                <motion.div
                  key={feature.title}
                  className="bg-gray-800 bg-opacity-50 p-6 rounded-lg"
                  whileHover={{ scale: 1.05 }}
                >
                  <div className="text-4xl mb-4 text-red-500">{feature.icon}</div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </section>

          <section id="mechanics" className="py-20">
            <h2 className="text-4xl font-bold mb-6 text-center text-red-500">Механики игры</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-2xl font-semibold mb-4">Основные механики</h3>
                <ul className="list-disc list-inside space-y-2">
                  <li>Карт-менеджмент и кубиковая атака</li>
                  <li>Смена дня и ночи, влияющая на игровой процесс</li>
                  <li>Уникальные способности фракций</li>
                  <li>Ограничение на количество действий за ход</li>
                  <li>Стратегическое использование препятствий</li>
                  <li>Погоня за мощным артефактом</li>
                </ul>
              </div>
              <div>
                <h3 className="text-2xl font-semibold mb-4">Игровое поле</h3>
                <p className="mb-4">Гексагональное поле с несколькими типами тайлов:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Флаг и лагерь - для расстановки юнитов и флага</li>
                  <li>Трава - стандартный тайл</li>
                  <li>Укрепление - +1 к урону/броне для юнита</li>
                  <li>Вода - разграничивает игроков</li>
                  <li>Ключевая точка - цель для победы</li>
                </ul>
              </div>
            </div>
            <div className="mt-8">
              <h3 className="text-2xl font-semibold mb-4">Типы карт</h3>
              <p>В игре используются 4 типа карт:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                {["Атака", "Защита", "Передвижение", "Действие"].map((cardType) => (
                  <div key={cardType} className="bg-gray-800 bg-opacity-50 p-4 rounded-lg">
                    <h4 className="text-xl font-semibold mb-2">{cardType}</h4>
                    <p className="text-sm">Выполняет одноименную функцию в игре</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section id="components" className="py-20">
            <h2 className="text-4xl font-bold mb-6 text-center text-red-500">Компоненты игры</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {gameComponents.map((component) => (
                <div key={component.name} className="bg-gray-800 bg-opacity-50 p-4 rounded-lg">
                  <h3 className="text-xl font-semibold mb-2">{component.name}</h3>
                  <p className="text-sm">Количество: {component.count}</p>
                  {component.note && <p className="text-sm text-gray-400">{component.note}</p>}
                </div>
              ))}
            </div>
          </section>

          <section id="artwork" className="py-20">
            <h2 className="text-4xl font-bold mb-6 text-center text-red-500">Арт игры</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {factionArt.map((art) => (
                <figure key={art.src}>
                  <div className="relative aspect-[4/3]">
                    <Image
                      src={art.src}
                      alt={art.alt}
                      fill
                      className="object-cover rounded-lg shadow-lg"
                      sizes="(min-width: 1024px) 25vw, 50vw"
                    />
                  </div>
                  <figcaption className="mt-2 text-center text-sm">
                    <span className="text-red-400">{art.faction}</span>
                    <span className="text-gray-400"> · {art.title}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 max-w-4xl mx-auto">
              {fieldArt.map((art) => (
                <figure key={art.src}>
                  <div className="relative aspect-[4/3]">
                    <Image
                      src={art.src}
                      alt={art.alt}
                      fill
                      className="object-cover rounded-lg shadow-lg"
                      sizes="(min-width: 768px) 33vw, 100vw"
                    />
                  </div>
                  <figcaption className="mt-2 text-center text-sm">
                    <span className="text-red-400">{art.faction}</span>
                    <span className="text-gray-400"> · {art.title}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>

          <section id="video" className="py-20">
            <h2 className="text-4xl font-bold mb-6 text-center text-red-500">Видеогайд OneLife</h2>
            {VIDEO_EMBED_URL ? (
              <div className="aspect-video max-w-3xl mx-auto">
                <iframe
                  src={VIDEO_EMBED_URL}
                  title="Видеогайд OneLife"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full rounded-lg shadow-lg"
                ></iframe>
              </div>
            ) : (
              <div className="max-w-3xl mx-auto text-center">
                <Image
                  src="/gameplay.svg"
                  alt="Видеогайд OneLife скоро появится"
                  width={600}
                  height={400}
                  className="rounded-lg shadow-lg mx-auto"
                />
                <p className="mt-4 text-gray-300">
                  Видеогайд скоро появится — следите за обновлениями.
                </p>
              </div>
            )}
          </section>

          <section id="faq" className="py-20">
            <h2 className="text-4xl font-bold mb-6 text-center text-red-500">Часто задаваемые вопросы</h2>
            <Accordion type="single" collapsible className="w-full max-w-2xl mx-auto">
              {faqItems.map((item, index) => (
                <AccordionItem key={item.question} value={`item-${index + 1}`} className="border-b border-gray-700">
                  <AccordionTrigger className="text-lg">{item.question}</AccordionTrigger>
                  <AccordionContent className="text-gray-300">{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          <section id="buy" className="py-20">
            <h2 className="text-4xl font-bold mb-6 text-center text-red-500">Где купить OneLife</h2>
            <div className="bg-gray-800 bg-opacity-50 p-8 rounded-lg max-w-2xl mx-auto">
              <p className="text-lg mb-4">
                OneLife доступна для покупки в следующих магазинах:
              </p>
              <ul className="list-disc list-inside space-y-2 mb-6">
                <li>Магазин настольных игр &quot;Игромания&quot;</li>
                <li>Онлайн-магазин &quot;Hobby Games&quot;</li>
                <li>Сеть магазинов &quot;Мосигра&quot;</li>
              </ul>
              <p className="text-lg mb-4">
                Рекомендованная розничная цена: <span className="font-bold text-yellow-400">3999 рублей</span>
              </p>
              <Button asChild className="w-full bg-red-600 hover:bg-red-700 text-xl transition-colors">
                <Link
                  href="https://vk.com/mindcraft_creative_studio"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Вопросы о покупке — в ВКонтакте
                </Link>
              </Button>
            </div>
          </section>

          <section id="newsletter" className="py-20">
            <h2 className="text-4xl font-bold mb-6 text-center text-red-500">Подпишитесь на новости</h2>
            <div className="bg-gray-800 bg-opacity-50 p-8 rounded-lg max-w-2xl mx-auto">
              <p className="text-lg mb-4">
                Будьте в курсе последних обновлений, турниров и специальных предложений!
              </p>
              {subscribed ? (
                <div>
                  <p className="text-lg text-green-400" role="status" aria-live="polite">Спасибо за подписку!</p>
                  {subscribeNotice && (
                    <p className="mt-2 text-sm text-gray-400" aria-live="polite">{subscribeNotice}</p>
                  )}
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Input
                      type="email"
                      required
                      placeholder="Ваш email"
                      aria-label="Ваш email для подписки на новости"
                      className="flex-grow bg-gray-700 text-white"
                      value={email}
                      disabled={submitting}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="bg-red-600 hover:bg-red-700 transition-colors"
                    >
                      {submitting ? "Отправляем…" : "Подписаться"}
                    </Button>
                  </div>
                  <label className="flex items-start gap-2 text-sm text-gray-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent}
                      required
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-1 h-4 w-4 shrink-0 accent-red-600"
                    />
                    <span>
                      Я согласен на обработку моего email для рассылки новостей
                      в соответствии с{" "}
                      <Link href="/privacy" className="underline text-red-400 hover:text-red-300 transition-colors">
                        политикой конфиденциальности
                      </Link>
                      . Отписаться можно в любой момент.
                    </span>
                  </label>
                </form>
              )}
              {subscribeError && <p className="mt-3 text-sm text-red-400" role="alert">{subscribeError}</p>}
            </div>
          </section>

          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(boardGameLd) }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
          />
        </main>

        <SiteFooter />
      </div>
    </div>
    </MotionConfig>
  );
}
