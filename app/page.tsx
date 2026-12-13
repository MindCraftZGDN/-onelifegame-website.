"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Braces, Clock, Shield, Sword, Users, Wind } from "lucide-react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FactionCard } from "@/components/FactionCard";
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
  { icon: "🛡", title: "Динамичное поле боя", description: "Используйте препятствия и захватывайте ключевые точки для победы" },
  { icon: "💎", title: "Артефакты силы", description: "Сражайтесь за мощные артефакты, дающие уникальные преимущества" },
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
];

const conceptArt = [
  { src: "/concept-art-1.svg", alt: "Концепт-арт 1: крепость людей" },
  { src: "/concept-art-2.svg", alt: "Концепт-арт 2: леса эльфов" },
  { src: "/concept-art-3.svg", alt: "Концепт-арт 3: земли нежити" },
];

export default function LandingPage() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subscribeError, setSubscribeError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubscribeError(null);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setSubscribed(true);
        setEmail("");
      } else {
        setSubscribeError("Проверьте адрес email и попробуйте снова.");
      }
    } catch {
      setSubscribeError("Не удалось отправить запрос. Попробуйте позже.");
    }
  };

  return (
    <div className="min-h-screen bg-[url('/background.svg')] bg-cover bg-center bg-fixed text-white">
      <div className="bg-black bg-opacity-70 min-h-screen">
        <header className="container mx-auto px-4 py-8">
          <nav className="flex justify-between items-center">
            <Image src="/logo.svg" alt="OneLife Logo" width={150} height={50} priority />
            <div className="hidden md:flex space-x-4 items-center">
              <Link href="#about" className="hover:text-red-500 transition-colors">О игре</Link>
              <Link href="#factions" className="hover:text-red-500 transition-colors">Фракции</Link>
              <Link href="#features" className="hover:text-red-500 transition-colors">Особенности</Link>
              <Link href="#mechanics" className="hover:text-red-500 transition-colors">Механики</Link>
              <Link href="#components" className="hover:text-red-500 transition-colors">Компоненты</Link>
              <Link href="#buy" className="hover:text-red-500 transition-colors">Купить</Link>
              <Button variant="outline" className="bg-red-600 text-white border-red-600 hover:bg-red-700 transition-colors">
                <Link href="#buy">Купить сейчас</Link>
              </Button>
            </div>
          </nav>
        </header>

        <main className="container mx-auto px-4">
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
                <p className="mb-4">Гексагональное поле с 6 типами тайлов:</p>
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
            <h2 className="text-4xl font-bold mb-6 text-center text-red-500">Концепт-арт</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {conceptArt.map((art) => (
                <Image key={art.src} src={art.src} alt={art.alt} width={400} height={300} className="rounded-lg shadow-lg" />
              ))}
            </div>
          </section>

          <section id="video" className="py-20">
            <h2 className="text-4xl font-bold mb-6 text-center text-red-500">Видеогайд OneLife</h2>
            <div className="aspect-video max-w-3xl mx-auto">
              <iframe
                src={VIDEO_EMBED_URL}
                title="Видеогайд OneLife"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full rounded-lg shadow-lg"
              ></iframe>
            </div>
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
              <Button className="w-full bg-red-600 hover:bg-red-700 text-xl transition-colors">Купить сейчас</Button>
            </div>
          </section>

          <section id="newsletter" className="py-20">
            <h2 className="text-4xl font-bold mb-6 text-center text-red-500">Подпишитесь на новости</h2>
            <div className="bg-gray-800 bg-opacity-50 p-8 rounded-lg max-w-2xl mx-auto">
              <p className="text-lg mb-4">
                Будьте в курсе последних обновлений, турниров и специальных предложений!
              </p>
              {subscribed ? (
                <p className="text-lg text-green-400">Спасибо за подписку!</p>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4">
                  <Input
                    type="email"
                    required
                    placeholder="Ваш email"
                    className="flex-grow bg-gray-700 text-white"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Button type="submit" className="bg-red-600 hover:bg-red-700 transition-colors">Подписаться</Button>
                </form>
              )}
              {subscribeError && <p className="mt-3 text-sm text-red-400">{subscribeError}</p>}
            </div>
          </section>
        </main>

        <footer className="bg-gray-900 py-8">
          <div className="container mx-auto px-4 text-center">
            <p>&copy; {new Date().getFullYear()} OneLife. Все права защищены.</p>
            <p className="mt-2">
              <Link href="https://vk.com/mindcraft_creative_studio" className="hover:underline text-red-500 transition-colors">
                Следите за нами в ВКонтакте
              </Link>
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
