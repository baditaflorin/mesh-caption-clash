import { useEffect, useState } from "react";
import type { YRoom } from "@baditaflorin/mesh-common";

/** The heart of one phone: for whose line, and how the line read when it got the heart. */
type Heart = { to: string; text: string };
type Line = { peerId: string; text: string };

/**
 * One heart per phone: hearts are kept by the phone that gives them, so a tap on another line
 * moves the heart. It belongs to the words it was given for; a line that says something else has none.
 */
export function useHearts(room: YRoom | null) {
  const [, rerender] = useState(0);
  const hearts = room?.doc.getMap<Heart>("caption-hearts") ?? null;

  useEffect(() => {
    if (!hearts) return;
    const update = () => rerender((n) => n + 1);
    hearts.observe(update);
    return () => hearts.unobserve(update);
  }, [hearts]);

  const isFor = (heart: Heart | undefined, line: Line) =>
    heart?.to === line.peerId && heart.text === line.text;

  return {
    count: (line: Line) => [...(hearts?.values() ?? [])].filter((h) => isFor(h, line)).length,
    isMine: (line: Line) => isFor(hearts?.get(room?.peerId ?? ""), line),
    tap: (line: Line) => {
      if (!room || !hearts || line.peerId === room.peerId) return;
      if (isFor(hearts.get(room.peerId), line)) hearts.delete(room.peerId);
      else hearts.set(room.peerId, { to: line.peerId, text: line.text });
    },
    clear: () => hearts?.clear(),
  };
}
