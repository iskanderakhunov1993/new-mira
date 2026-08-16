import Link from "next/link";
import { BookOpenText, CalendarRange, CirclePlus, Home, Lightbulb } from "lucide-react";

type AppTabBarProps = {
  active: "today" | "diary" | "analytics" | "insights" | "knowledge";
  analyticsLabel?: string;
};

const items = [
  { id: "today", label: "Сегодня", href: "/today", icon: Home },
  { id: "diary", label: "Отметить", href: "/diary?section=symptoms", icon: CirclePlus },
  { id: "analytics", label: "Мой цикл", href: "/analytics", icon: CalendarRange },
  { id: "insights", label: "Инсайты", href: "/insights", icon: Lightbulb },
  { id: "knowledge", label: "Знания", href: "/knowledge", icon: BookOpenText },
] as const;

export function AppTabBar({ active, analyticsLabel = "Мой цикл" }: AppTabBarProps) {
  return (
    <nav className="bottom-nav" aria-label="Разделы приложения">
      {items.map(({ id, label, href, icon: Icon }) => <Link className={`${active === id ? "active" : ""}${id === "diary" ? " primary-action" : ""}`} href={href} key={id}><Icon /><span>{id === "analytics" ? analyticsLabel : label}</span></Link>)}
    </nav>
  );
}
