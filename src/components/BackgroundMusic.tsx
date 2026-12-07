import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

const AUDIO_SRC = '/audio/musica.mp3';
const INITIAL_VOLUME = 0.25;

export const BackgroundMusic = memo(function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const userPausedRef = useRef(false);
  const hasErrorRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = INITIAL_VOLUME;

    let cancelled = false;
    let listenersAttached = false;

    const cleanupListeners = () => {
      if (!listenersAttached) return;
      listenersAttached = false;
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('touchend', handleFirstInteraction);
    };

    const tryPlay = async () => {
      if (cancelled || hasErrorRef.current || userPausedRef.current) {
        cleanupListeners();
        return false;
      }

      try {
        audio.volume = INITIAL_VOLUME;
        await audio.play();
        cleanupListeners();
        return true;
      } catch {
        return false;
      }
    };

    function handleFirstInteraction(event: Event) {
      if (
        buttonRef.current &&
        event.target instanceof Node &&
        buttonRef.current.contains(event.target)
      ) {
        cleanupListeners();
        return;
      }

      void tryPlay();
    }

    const attachListeners = () => {
      if (cancelled || listenersAttached || userPausedRef.current || hasErrorRef.current) return;
      listenersAttached = true;
      window.addEventListener('click', handleFirstInteraction, { passive: true });
      window.addEventListener('keydown', handleFirstInteraction, { passive: true });
      window.addEventListener('touchend', handleFirstInteraction, { passive: true });
    };

    void tryPlay().then((started) => {
      if (!cancelled && !started && !userPausedRef.current && !hasErrorRef.current) {
        attachListeners();
      }
    });

    return () => {
      cancelled = true;
      cleanupListeners();
    };
  }, []);

  const handleToggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || hasErrorRef.current) return;

    if (!audio.paused) {
      userPausedRef.current = true;
      audio.pause();
      return;
    }

    userPausedRef.current = false;
    audio.volume = INITIAL_VOLUME;
    void audio.play().catch(() => {
      setIsPlaying(false);
    });
  }, []);

  const handlePlay = useCallback(() => {
    setIsPlaying(true);
  }, []);

  const handlePause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handleError = useCallback(() => {
    hasErrorRef.current = true;
    setIsPlaying(false);
    setHasError(true);
  }, []);

  if (hasError) {
    return null;
  }

  return (
    <>
      <audio
        ref={audioRef}
        src={AUDIO_SRC}
        loop
        preload="auto"
        onPlay={handlePlay}
        onPause={handlePause}
        onError={handleError}
      />

      <button
        ref={buttonRef}
        type="button"
        className={`music-fab ${isPlaying ? 'music-fab--playing' : 'music-fab--paused'}`}
        onClick={handleToggle}
        aria-label="Música de fundo"
        aria-pressed={isPlaying}
      >
        <span key={isPlaying ? 'playing' : 'paused'} className="music-fab__icon" aria-hidden="true">
          {isPlaying ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </span>
      </button>
    </>
  );
});
