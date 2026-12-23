import type { Metadata } from "next";
import { MemoryGame } from "@/components/MemoryGame";

export const metadata: Metadata = { title: "Makeup Memory Game" };

export default function GamePage() {
  return <MemoryGame />;
}
