"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SITE_CONFIG } from "@/data/site-config";
import { Navbar } from "./Navbar";
import { Hero } from "./Hero";
import { Toast } from "./Toast";
import { Footer } from "./Footer";

export function LandingShell() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showComingSoon = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setToastMessage(SITE_CONFIG.toast.comingSoonMessage);
    timerRef.current = setTimeout(() => {
      setToastMessage(null);
      timerRef.current = null;
    }, SITE_CONFIG.toast.durationMs);
  }, []);

  const dismissToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToastMessage(null);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#061436]">
      <Navbar onComingSoon={showComingSoon} />
      <Toast message={toastMessage} onClose={dismissToast} />
      <main className="flex-1">
        <Hero onComingSoon={showComingSoon} />
      </main>
      <Footer />
    </div>
  );
}
