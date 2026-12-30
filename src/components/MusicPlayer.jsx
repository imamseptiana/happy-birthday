import { useEffect, useRef, useState } from "react";

function MusicPlayer() {
  const iframeRef = useRef(null);
  const widgetRef = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let widget;
    const script = document.createElement("script");
    script.src = "https://w.soundcloud.com/player/api.js";
    script.async = true;
    script.onload = () => {
      if (!isMounted || !iframeRef.current) return;
      if (!window.SC?.Widget) {
        console.error("The SoundCloud Widget API did not initialize.");
        return;
      }

      widget = window.SC.Widget(iframeRef.current);
      widgetRef.current = widget;
      widget.bind(window.SC.Widget.Events.READY, () => {
        if (isMounted) setIsReady(true);
      });
      widget.bind(window.SC.Widget.Events.PLAY, () => {
        if (isMounted) setIsPlaying(true);
      });
      widget.bind(window.SC.Widget.Events.PAUSE, () => {
        if (isMounted) setIsPlaying(false);
      });
      widget.bind(window.SC.Widget.Events.FINISH, () => {
        if (isMounted) setIsPlaying(false);
      });
    };
    script.onerror = () => {
      console.error("Failed to load the SoundCloud Widget API.");
    };
    document.body.appendChild(script);

    return () => {
      isMounted = false;
      if (widget) {
        widget.unbind(window.SC.Widget.Events.READY);
        widget.unbind(window.SC.Widget.Events.PLAY);
        widget.unbind(window.SC.Widget.Events.PAUSE);
        widget.unbind(window.SC.Widget.Events.FINISH);
      }
      widgetRef.current = null;
      script.remove();
    };
  }, []);

  const toggleMusic = () => {
    if (!isReady || !widgetRef.current) return;

    if (isPlaying) {
      widgetRef.current.pause();
    } else {
      widgetRef.current.play();
    }
  };

  return (
    <>
      <iframe
        ref={iframeRef}
        title="SoundCloud music player"
        src="https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Frexorangecounty%2Fhannah-montana&auto_play=false&hide_related=true&show_comments=false&show_artwork=false&show_user=false&show_reposts=false&show_teaser=false&visual=false"
        allow="autoplay; encrypted-media"
        aria-hidden="true"
        tabIndex={-1}
        className="pointer-events-none fixed -left-[9999px] h-px w-px opacity-0"
      />
      <button
        type="button"
        onClick={toggleMusic}
        disabled={!isReady}
        className="fixed bottom-4 right-4 z-[999] flex h-12 w-12 items-center justify-center rounded-full bg-customBlue text-white shadow-lg disabled:opacity-60"
        aria-label={isPlaying ? "Pause music" : "Play music"}
        title={isPlaying ? "Pause music" : "Play music"}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6"
          fill="currentColor"
          aria-hidden="true"
        >
          {isPlaying ? (
            <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
          ) : (
            <path d="M8 5v14l11-7z" />
          )}
        </svg>
      </button>
    </>
  );
}

export default MusicPlayer;
