"use client";

import Image from "next/image";
import { motion } from "framer-motion";

import { Card, CardContent } from "@/components/ui/card";
import type { Faction } from "@/lib/data";

const colorStyles: Record<Faction["color"], { title: string; border: string }> = {
  blue: { title: "text-blue-400", border: "hover:border-blue-400/60" },
  green: { title: "text-green-400", border: "hover:border-green-400/60" },
  purple: { title: "text-purple-400", border: "hover:border-purple-400/60" },
  gray: { title: "text-gray-300", border: "hover:border-gray-300/60" },
};

interface FactionCardProps {
  faction: Faction;
}

export function FactionCard({ faction }: FactionCardProps) {
  const styles = colorStyles[faction.color] ?? colorStyles.gray;

  return (
    <motion.div whileHover={{ scale: 1.04 }}>
      <Card
        className={`h-full overflow-hidden border-gray-700 bg-gray-800 bg-opacity-50 transition-colors ${styles.border}`}
      >
        <div className="relative aspect-[4/3]">
          <Image
            src={faction.art}
            alt={faction.artAlt}
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw"
          />
        </div>
        <CardContent className="flex flex-col items-center gap-2 p-5 pt-4 text-center">
          <h3 className={`text-xl font-semibold ${styles.title}`}>
            <span aria-hidden className="mr-2">{faction.icon}</span>
            {faction.name}
          </h3>
          <p className="text-sm text-gray-300">{faction.description}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
