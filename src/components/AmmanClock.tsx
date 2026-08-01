"use client";

import { useEffect, useState } from "react";

/** Live Amman clock (Olha's Kyiv-clock device, relocated to Diana's city). */
export function AmmanClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Amman",
      hour: "2-digit",
      minute: "2-digit",
    });
    const tick = (): void => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="meta tabular-nums" suppressHydrationWarning>
      Amman ( GMT+3 ) {time}
    </span>
  );
}
