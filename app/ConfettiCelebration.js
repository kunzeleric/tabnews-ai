"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// Carrega react-confetti em chunk separado, fora do bundle inicial.
const Confetti = dynamic(() => import("react-confetti"), { ssr: false });

export default function ConfettiCelebration() {
  const [viewport, setViewport] = useState(null);

  useEffect(() => {
    // Respeita usuários que preferem menos animação: nem baixa o confete.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const updateViewport = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    updateViewport();
    window.addEventListener("resize", updateViewport, { passive: true });
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  if (!viewport) {
    return null;
  }

  return (
    <Confetti
      width={viewport.width}
      height={viewport.height}
      numberOfPieces={300}
      recycle={false}
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 50,
      }}
    />
  );
}
