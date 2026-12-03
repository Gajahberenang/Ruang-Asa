"use client";

import { useEffect } from "react";

export default function ScrollWatcher() {
  useEffect(() => {
    const onScroll = () => {
      document.documentElement.dataset.scrolled =
        window.scrollY > 8 ? "true" : "false";
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return null;
}
