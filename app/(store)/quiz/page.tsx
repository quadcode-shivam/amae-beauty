import type { Metadata } from "next";
import { Quiz } from "@/components/Quiz";

export const metadata: Metadata = { title: "Know Your Skin" };

export default function QuizPage() {
  return <Quiz />;
}
