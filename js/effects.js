/* Visual and sound effects. Nothing here changes quiz logic. */
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Sound: short tones from the Web Audio API, off by default ----------
const SOUND = {
  enabled: false,
  context: null,
  notes: { correct: [660, 880], wrong: [220, 165], tick: [1000], finish: [523, 659, 784, 1047] },
  play(name) {
    if (!this.enabled) return;
    this.context ||= new AudioContext();
    this.notes[name].forEach((frequency, i) => {
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      const start = this.context.currentTime + i * 0.11;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.08, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
      oscillator.connect(gain).connect(this.context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.2);
    });
  }
};

// ---------- Sound button ----------
document.getElementById("sound-toggle").onclick = (event) => {
  SOUND.enabled = !SOUND.enabled;
  event.currentTarget.textContent = `♪ Sound: ${SOUND.enabled ? "On" : "Off"}`;
  event.currentTarget.setAttribute("aria-pressed", SOUND.enabled);
  SOUND.play("correct");
};

// ---------- Ripple on buttons and level pills ----------
document.addEventListener("pointerdown", (event) => {
  const target = event.target.closest("button, .levels span");
  if (!target || target.disabled || reducedMotion) return;
  const box = target.getBoundingClientRect();
  const ripple = document.createElement("i");
  ripple.className = "ripple";
  ripple.style.left = `${event.clientX - box.left}px`;
  ripple.style.top = `${event.clientY - box.top}px`;
  ripple.onanimationend = () => ripple.remove();
  target.append(ripple);
});
