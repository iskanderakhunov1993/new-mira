import type { Metadata } from "next";
import { LandingLab } from "@/components/LandingLab";

export const metadata: Metadata = {
  title: "Mira — варианты лендинга",
  description: "Витрина направлений дизайна лендинга Mira.",
  robots: { index: false, follow: false },
};

export default function LandingLabPage() {
  return <LandingLab />;
}
