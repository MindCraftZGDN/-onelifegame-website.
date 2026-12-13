import { NextResponse } from "next/server";

import { factions } from "@/lib/data";

export async function GET() {
  return NextResponse.json(factions);
}
