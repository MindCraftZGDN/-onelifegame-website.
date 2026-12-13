"use client";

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
        className={`h-full border-gray-700 bg-gray-800 bg-opacity-50 transition-colors ${styles.border}`}
      >
        <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
          <span className="text-5xl" aria-hidden>
            {faction.icon}
          </span>
          <h3 className={`text-xl font-semibold ${styles.title}`}>
            {faction.name}
          </h3>
          <p className="text-sm text-gray-300">{faction.description}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
