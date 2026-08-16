"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface HealthAlert {
  id: string;
  type: "health_warning" | "cycle_alert" | "appointment_reminder" | "health_check";
  title: string;
  message: string;
  severity: "info" | "warning" | "critical";
  isRead: boolean;
  createdAt: string;
  actionUrl?: string;
}

interface AlertsContainerProps {
  alerts?: HealthAlert[];
  onMarkAsRead?: (id: string) => void;
  onDismiss?: (id: string) => void;
}

// Alert Component
function AlertItem({ alert, onMarkAsRead, onDismiss }: { alert: HealthAlert; onMarkAsRead?: (id: string) => void; onDismiss?: (id: string) => void }) {
  const severityColors = {
    info: "bg-blue-50 border-blue-200",
    warning: "bg-yellow-50 border-yellow-200",
    critical: "bg-red-50 border-red-200",
  };

  const severityIcons = {
    info: "ℹ️",
    warning: "⚠️",
    critical: "🚨",
  };

  const typeLabels = {
    health_warning: "Предупреждение о здоровье",
    cycle_alert: "Оповещение о цикле",
    appointment_reminder: "Напоминание о приёме",
    health_check: "Проверка здоровья",
  };

  return (
    <div className={`border-l-4 p-3 rounded-r-lg ${severityColors[alert.severity]} border-opacity-75`}>
      <div className="flex gap-3">
        <span className="text-2xl">{severityIcons[alert.severity]}</span>
        <div className="flex-1">
          <div className="flex justify-between items-start mb-1">
            <h4 className="font-semibold text-sm text-gray-900">{alert.title}</h4>
            <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded">{typeLabels[alert.type]}</span>
          </div>
          <p className="text-sm text-gray-700 mb-2">{alert.message}</p>
          <div className="flex gap-2 items-center">
            {alert.actionUrl && (
              <a
                href={alert.actionUrl}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 underline"
              >
                Подробнее →
              </a>
            )}
            <div className="flex gap-2 ml-auto">
              {onMarkAsRead && !alert.isRead && (
                <button
                  onClick={() => onMarkAsRead(alert.id)}
                  className="text-xs text-gray-600 hover:text-gray-900 border border-gray-300 px-2 py-1 rounded hover:bg-white transition-colors"
                >
                  Прочитано
                </button>
              )}
              {onDismiss && (
                <button
                  onClick={() => onDismiss(alert.id)}
                  className="text-xs text-gray-600 hover:text-gray-900 border border-gray-300 px-2 py-1 rounded hover:bg-white transition-colors"
                >
                  Закрыть
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Alerts Container
export function AlertsContainer({ alerts = [], onMarkAsRead, onDismiss }: AlertsContainerProps) {
  const [filter, setFilter] = useState<"all" | "unread" | "critical">("unread");

  const filteredAlerts = alerts.filter((alert) => {
    if (filter === "unread") return !alert.isRead;
    if (filter === "critical") return alert.severity === "critical";
    return true;
  });

  const unreadCount = alerts.filter((a) => !a.isRead).length;
  const criticalCount = alerts.filter((a) => a.severity === "critical").length;

  if (alerts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">🔔 Оповещения</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 text-gray-500">
            <p className="text-sm">Нет новых оповещений</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center justify-between">
          <span>🔔 Оповещения {unreadCount > 0 && <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full ml-2">{unreadCount}</span>}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Filter Buttons */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setFilter("unread")}
            className={`text-xs px-3 py-1 rounded font-medium transition-colors ${
              filter === "unread"
                ? "bg-blue-500 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Непрочитанные ({unreadCount})
          </button>
          <button
            onClick={() => setFilter("critical")}
            className={`text-xs px-3 py-1 rounded font-medium transition-colors ${
              filter === "critical"
                ? "bg-red-500 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Срочные ({criticalCount})
          </button>
          <button
            onClick={() => setFilter("all")}
            className={`text-xs px-3 py-1 rounded font-medium transition-colors ${
              filter === "all"
                ? "bg-gray-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Все ({alerts.length})
          </button>
        </div>

        {/* Alerts List */}
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {filteredAlerts.length > 0 ? (
            filteredAlerts.map((alert) => (
              <AlertItem
                key={alert.id}
                alert={alert}
                onMarkAsRead={onMarkAsRead}
                onDismiss={onDismiss}
              />
            ))
          ) : (
            <div className="text-center py-6 text-gray-500">
              <p className="text-sm">
                {filter === "unread" && "Нет непрочитанных оповещений"}
                {filter === "critical" && "Нет срочных оповещений"}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Alert Generator (for different phases)
export function generatePhaseAlerts(phase: string): HealthAlert[] {
  const baseAlerts: Record<string, Omit<HealthAlert, "id" | "createdAt" | "isRead">[]> = {
    ACTIVE_CYCLE: [
      {
        type: "cycle_alert",
        title: "Пик фертильности",
        message: "Вы находитесь в пике фертильности. Если вы планируете беременность, это лучшее время!",
        severity: "info",
        actionUrl: "/dashboard?tab=fertility",
      },
      {
        type: "health_check",
        title: "Напоминание: логирование симптомов",
        message: "Не забывайте регулярно записывать симптомы для получения персональных рекомендаций.",
        severity: "info",
        actionUrl: "/dashboard",
      },
    ],
    PRE_PREGNANCY: [
      {
        type: "health_check",
        title: "Проверьте витамины",
        message: "Уровень фолиевой кислоты должен быть достаточным перед беременностью.",
        severity: "warning",
        actionUrl: "/dashboard",
      },
      {
        type: "appointment_reminder",
        title: "Время предзачаточной консультации",
        message: "Рекомендуется проконсультироваться с гинекологом перед планированием.",
        severity: "info",
        actionUrl: "/dashboard",
      },
    ],
    PREGNANCY: [
      {
        type: "health_check",
        title: "Предстоит УЗИ",
        message: "Не забудьте подготовиться к УЗИ на 12-й неделе.",
        severity: "info",
        actionUrl: "/dashboard",
      },
      {
        type: "health_warning",
        title: "Симптомы требуют внимания",
        message: "Если вас беспокоят острые боли, обратитесь к врачу.",
        severity: "critical",
        actionUrl: "/dashboard",
      },
    ],
    PERIMENOPAUSE: [
      {
        type: "health_check",
        title: "Отслеживание горячих вспышек",
        message: "Регулярное логирование приливов помогает врачу подобрать лучшее лечение.",
        severity: "info",
        actionUrl: "/dashboard",
      },
      {
        type: "health_warning",
        title: "Проверка плотности костей",
        message: "Рекомендуется пройти скрининг остеопороза.",
        severity: "warning",
        actionUrl: "/dashboard",
      },
    ],
    POST_MENOPAUSE: [
      {
        type: "health_check",
        title: "Рекомендуемые проверки здоровья",
        message: "Маммография и гинекологический осмотр должны быть ежегодными.",
        severity: "info",
        actionUrl: "/dashboard",
      },
      {
        type: "health_warning",
        title: "Здоровье сердца",
        message: "Регулярное движение снижает риск сердечных заболеваний.",
        severity: "warning",
        actionUrl: "/dashboard",
      },
    ],
  };

  return (baseAlerts[phase] || []).map((alert, idx) => ({
    id: `${phase}-${idx}`,
    ...alert,
    isRead: false,
    createdAt: new Date().toISOString(),
  }));
}
