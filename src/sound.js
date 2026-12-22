let ctx, on = localStorage.getItem("lednicka-zvuk") !== "0";
export const soundOn = () => on;
export const toggleSound = () => { on = !on; localStorage.setItem("lednicka-zvuk", on ? "1" : "0"); };
const NOTES = {
  step: [[190, 0, 0.05], [150, 0.07, 0.05]],
  ask: [[440, 0, 0.09], [660, 0.1, 0.14]],
  tick: [[900, 0, 0.03]],
  hit: [[392, 0, 0.1], [523, 0.1, 0.1], [784, 0.2, 0.25]],
  miss: [[220, 0, 0.14], [165, 0.14, 0.25]],
  end: [[523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.12], [1047, 0.36, 0.35]],
};
export function play(name) {
  if (!on) return;
  try {
    ctx ||= new AudioContext();
    if (ctx.state === "suspended") ctx.resume();
    for (const [f, at, len] of NOTES[name]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
      o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
    }
  } catch { /* zvuk není nutný */ }
}
