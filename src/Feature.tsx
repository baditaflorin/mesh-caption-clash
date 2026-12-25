import { useMemo, useState } from "react";
import { useSharedCaptionContest } from "@baditaflorin/mesh-common";
import type { MeshConfig, YRoom } from "@baditaflorin/mesh-common";
import { useHearts } from "./useHearts";

type Props = { room: YRoom | null; config: MeshConfig };

export function Feature({ room: liveRoom, config }: Props) {
  // `peerId` is new after every reload, `deviceId` is not: one phone, one line, one heart.
  const room = useMemo(
    () => liveRoom && { ...liveRoom, peerId: liveRoom.deviceId ?? liveRoom.peerId },
    [liveRoom],
  );
  const contest = useSharedCaptionContest(room);
  const hearts = useHearts(room);
  const captions = [...contest.captions].sort((a, b) => hearts.count(b) - hearts.count(a));
  const settled = !!contest.mine && hearts.count(contest.mine) > 0;
  const [prompt, setPrompt] = useState("");
  const [caption, setCaption] = useState("");
  const startAgain = () =>
    room?.doc.transact(() => {
      contest.reset();
      hearts.clear();
    });
  return (
    <main className="creative-app caption-app">
      <p className="eyebrow">One line each. One heart each.</p>
      <h1>Caption Clash</h1>
      <p className="lede">
        Set a scene, submit one caption, then give your heart to the funniest line of the others.
        You can change your line until it gets a heart, and move your heart to another line.
      </p>
      {contest.prompt ? (
        <h2 className="prompt">“{contest.prompt}”</h2>
      ) : (
        <form
          className="composer"
          onSubmit={(event) => {
            event.preventDefault();
            if (contest.setPrompt(prompt)) setPrompt("");
          }}
        >
          <label className="sr-only" htmlFor="prompt">
            Contest prompt
          </label>
          <input
            id="prompt"
            maxLength={280}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Set the scene…"
            value={prompt}
          />
          <button disabled={!prompt.trim() || !room} type="submit">
            Set prompt
          </button>
        </form>
      )}
      {contest.prompt && settled ? (
        <p className="settled">Your line has a heart, so it stays as it is.</p>
      ) : contest.prompt ? (
        <form
          className="composer"
          onSubmit={(event) => {
            event.preventDefault();
            if (contest.submit(caption)) setCaption("");
          }}
        >
          <label className="sr-only" htmlFor="caption">
            Your caption
          </label>
          <input
            id="caption"
            maxLength={280}
            onChange={(event) => setCaption(event.target.value)}
            placeholder="Write your caption…"
            value={caption}
          />
          <button disabled={!caption.trim() || !room} type="submit">
            Submit caption
          </button>
        </form>
      ) : null}
      <section aria-label="Caption entries" className="caption-list">
        {captions.map((entry) => (
          <article className="caption" key={entry.peerId}>
            <p>{entry.text}</p>
            <button
              aria-pressed={hearts.isMine(entry)}
              disabled={entry.peerId === room?.peerId}
              type="button"
              onClick={() => hearts.tap(entry)}
            >
              ♥ {hearts.count(entry)}
            </button>
          </article>
        ))}
      </section>
      {contest.prompt ? (
        <button className="subtle" type="button" onClick={startAgain}>
          Start a new clash
        </button>
      ) : null}
      <p aria-live="polite" className="status">
        {room
          ? `${contest.captions.length} caption${contest.captions.length === 1 ? "" : "s"} submitted`
          : config.description}
      </p>
    </main>
  );
}
