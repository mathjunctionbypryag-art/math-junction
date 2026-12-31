"use client";
import { useEffect } from "react";

// Registers the service worker so the site can be installed on a phone.
export default function Pwa() {
  useEffect(() => {
    if ("serviceWorker" in navigator && location.hostname !== "localhost") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}
