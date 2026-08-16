"use client";

import React, { useState } from "react";
import { switchPhase } from "@/app/actions/phase";
import {
  UserPhase,
  phaseLabels,
  phaseDescriptions,
} from "@/lib/domain/phase-system";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { ChevronDown, AlertCircle } from "lucide-react";

const PHASES: UserPhase[] = [
  UserPhase.FIRST_CYCLES,
  UserPhase.ACTIVE_CYCLE,
  UserPhase.PRE_PREGNANCY,
  UserPhase.PREGNANCY,
  UserPhase.PERIMENOPAUSE,
  UserPhase.POST_MENOPAUSE,
];

interface PhaseSwitcherProps {
  currentPhase: UserPhase;
  userId: string;
}

export function PhaseSwitcher({ currentPhase, userId }: PhaseSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPhase, setSelectedPhase] = useState<UserPhase | null>(null);
  const [reason, setReason] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePhaseSelect = (phase: UserPhase) => {
    if (phase === currentPhase) {
      setIsOpen(false);
      return;
    }
    setSelectedPhase(phase);
    setIsDialogOpen(true);
    setIsOpen(false);
  };

  const handleConfirm = async () => {
    if (!selectedPhase) return;

    setIsLoading(true);
    setError("");

    try {
      await switchPhase(selectedPhase, reason || undefined);
      // Перезагрузить страницу для обновления
      window.location.reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Ошибка при переключении категории"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setIsDialogOpen(false);
    setSelectedPhase(null);
    setReason("");
    setError("");
  };

  return (
    <>
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger>
          <Button variant="outline" className="gap-2">
            <span>{phaseLabels[currentPhase]}</span>
            <ChevronDown className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <div className="px-2 py-2">
            <p className="text-xs font-semibold text-gray-600 mb-2 uppercase">
              Выберите вашу категорию
            </p>
          </div>
          {PHASES.map((phase) => {
            const isActive = phase === currentPhase;
            return (
              <DropdownMenuItem
                key={phase}
                onClick={() => handlePhaseSelect(phase)}
                className={isActive ? "bg-purple-100" : ""}
                disabled={isLoading}
              >
                <div className="flex-1">
                  <p className="font-medium text-sm">{phaseLabels[phase]}</p>
                  <p className="text-xs text-gray-600">
                    {phaseDescriptions[phase]}
                  </p>
                </div>
                {isActive && <span className="ml-2 text-green-600">✓</span>}
              </DropdownMenuItem>
            );
          })}
          <DropdownMenuSeparator />
          <div className="px-2 py-2 text-xs text-gray-500">
            ℹ️ Вы можете изменить категорию в любой момент
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Confirmation Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Переключить на другую категорию?</DialogTitle>
            <DialogDescription className="mt-2">
              Вы переходите с <strong>{phaseLabels[currentPhase]}</strong> на{" "}
              <strong>
                {selectedPhase ? phaseLabels[selectedPhase] : ""}
              </strong>
            </DialogDescription>
          </DialogHeader>

          {selectedPhase && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 my-4">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-800">
                  {phaseDescriptions[selectedPhase]}
                </p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Причина переключения (необязательно)
            </label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Например: Я забеременела, цикл изменился, другое..."
              className="resize-none"
              rows={3}
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={handleCancel} disabled={isLoading}>
              Отмена
            </Button>
            <Button onClick={handleConfirm} disabled={isLoading}>
              {isLoading ? "Переключение..." : "Подтвердить"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
