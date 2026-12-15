let audio: AudioContext | undefined;
export function play(
  kind: "press" | "turn" | "danger" | "end" | "stamp" | "right" | "tab",
) {
  try {
    const ctx = (audio ??= new AudioContext());
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    const tones = {
      press: [110, 68],
      turn: [440, 660, 880],
      danger: [294, 233, 196],
      end: [392, 494, 587, 784],
      stamp: [140, 85, 45],
      right: [523, 784],
      tab: [580],
    }[kind];
    tones.forEach((freq, i) => {
      const start = ctx.currentTime + i * (kind === "press" ? 0.055 : 0.105);
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.type = kind === "danger" ? "triangle" : "sine";
      o.frequency.value = freq;
      if (kind === "stamp" || kind === "press")
        o.frequency.exponentialRampToValueAtTime(34, start + 0.1);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(
        kind === "press" ? 0.028 : 0.088,
        start + 0.008,
      );
      g.gain.exponentialRampToValueAtTime(
        0.0001,
        start + (kind === "tab" ? 0.07 : kind === "press" ? 0.11 : 0.46),
      );
      o.connect(g).connect(ctx.destination);
      o.start(start);
      o.stop(start + 0.49);
    });
  } catch {
    /* Audio is optional on embedded browsers. */
  }
}
