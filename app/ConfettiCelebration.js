"use client";

import { useEffect, useState } from "react";
import Confetti from "react-confetti";

export default function ConfettiCelebration() {
  const [viewport, setViewport] = useState(null);

  useEffect(() => {
    const updateViewport = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    updateViewport();
    window.addEventListener("resize", updateViewport);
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
