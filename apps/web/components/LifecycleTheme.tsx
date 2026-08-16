"use client";

import { useEffect } from "react";
import { getProfile } from "@/lib/demo-session";
import type { LifecycleMode } from "@/lib/domain/lifecycle-mode";

/**
 * Keeps the visual tone of the app in sync with the active life-stage.
 * Product rules remain in the lifecycle domain; this component owns only
 * the presentational data attribute consumed by global CSS tokens.
 */
export function LifecycleTheme() {
  useEffect(() => {
    let active = true;

    const applyMode = (kind?: LifecycleMode) => {
      if (!kind) {
        delete document.body.dataset.lifecycle;
        return;
      }
      document.body.dataset.lifecycle = kind;
    };

    const onLifecycleChange = (event: Event) => {
      applyMode((event as CustomEvent<{ kind?: LifecycleMode }>).detail?.kind);
    };

    void getProfile({ refresh: true })
      .then((profile) => {
        if (!active) return;
        if (!profile?.lifecycle?.active) {
          delete document.body.dataset.lifecycle;
          return;
        }
        applyMode(profile.lifecycle.active.kind);
      })
      .catch(() => {
        if (active) delete document.body.dataset.lifecycle;
      });

    window.addEventListener("mira:lifecycle-change", onLifecycleChange);
    return () => {
      active = false;
      window.removeEventListener("mira:lifecycle-change", onLifecycleChange);
    };
  }, []);

  return null;
}
