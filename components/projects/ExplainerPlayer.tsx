"use client";

import { useRef, useState } from "react";

type PlayerProps = { title: string; src: string; poster: string; captions: string };

export function ExplainerPlayer({ title, src, poster, captions }: PlayerProps) {
  const player = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative">
      <video
        ref={player}
        className="aspect-video w-full rounded-md border border-border-strong bg-black focus-visible:outline-accent"
        aria-label={`${title} explainer`}
        controls={started}
        playsInline
        preload="none"
        poster={poster}
        width="1920"
        height="1080"
        src={src}
        onError={() => setFailed(true)}
      >
        <track kind="captions" src={captions} srcLang="en" label="English" />
      </video>
      {!started && (
        <a
          href={src}
          aria-label={`Watch ${title} explainer`}
          className="group absolute inset-0 grid place-items-center rounded-md bg-black/10"
          onClick={(event) => {
            const video = player.current;
            // The link still opens the MP4 before hydration or if scripts fail.
            if (
              !video ||
              failed ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
            event.preventDefault();
            setStarted(true);
            video
              .play()
              .then(() => video.focus({ preventScroll: true }))
              .catch(() => setFailed(true));
          }}
        >
          <span className="grid size-14 place-items-center rounded-full border border-bg bg-accent text-bg shadow-lg transition-colors group-hover:bg-white group-focus-visible:bg-white">
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 3 21 12 6 21Z" />
            </svg>
          </span>
        </a>
      )}
      {failed && (
        <p role="status" className="mt-2 text-sm">
          Can’t play inline. Open the video directly or read the transcript below.
        </p>
      )}
    </div>
  );
}
