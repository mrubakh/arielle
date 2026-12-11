/** The page's one shared Web Audio context (web only). */
let ctx: AudioContext | undefined;

export function context(): AudioContext {
  if (!ctx) {
    // iPhone: Web Audio is silenced by the ring/silent switch unless the page asks for
    // "playback", the same treatment the narrator's voice already gets.
    try {
      const session = (navigator as any).audioSession;
      if (session && session.type !== 'playback') session.type = 'playback';
    } catch {}
    const C = (window as any).AudioContext || (window as any).webkitAudioContext;
    ctx = new C() as AudioContext;
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return ctx;
}

/**
 * Browsers (iPhone Safari above all) only let sound start from inside a tap. Music under a
 * story starts a moment after the tap, so wake the audio on the first touch anywhere and
 * keep it awake, playing one silent sample to fully unlock it.
 */
function unlock() {
  try {
    const c = context();
    const b = c.createBuffer(1, 1, 22050);
    const src = c.createBufferSource();
    src.buffer = b;
    src.connect(c.destination);
    src.start(0);
  } catch {}
}
if (typeof document !== 'undefined') {
  for (const ev of ['touchend', 'pointerup', 'click', 'keydown']) {
    document.addEventListener(ev, unlock, { capture: true, passive: true });
  }
}

