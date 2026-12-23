/* Christmas music made with the Web Audio API: two traditional tunes, no audio files. */
const PITCH = { D4: 294, E4: 330, "F#4": 370, G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, F5: 698, "F#5": 740, G5: 784, A5: 880, B5: 988, C6: 1047 };

// "note:beats"
const JINGLE = "E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 ";
const TUNE = (
  JINGLE + "E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 " +
  JINGLE + "G5:1 G5:1 F5:1 D5:1 C5:4 " +
  "D5:1 G5:1 G5:.5 A5:.5 G5:.5 F#5:.5 E5:1 E5:1 E5:1 A5:1 A5:.5 B5:.5 A5:.5 G5:.5 F#5:1 D5:1 D5:1 " +
  "B5:1 B5:.5 C6:.5 B5:.5 A5:.5 G5:1 E5:1 D5:.5 D5:.5 E5:1 A5:1 F#5:1 G5:3"
).split(" ").map((item) => item.split(":"));

let musicGain = null, musicTimer = null;

function playTune() {
  const { context } = SOUND;
  let time = context.currentTime + 0.1;
  TUNE.forEach(([note, beats]) => {
    const length = beats * 0.27;
    [1, 2].forEach((octave) => { // a soft second octave gives a music-box tone
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = PITCH[note] * octave;
      gain.gain.setValueAtTime(0.06 / octave ** 2, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + length + 0.15);
      oscillator.connect(gain).connect(musicGain);
      oscillator.start(time);
      oscillator.stop(time + length + 0.2);
    });
    time += length;
  });
  musicTimer = setTimeout(playTune, (time - context.currentTime + 1) * 1000); // loop
}

document.getElementById("music-toggle").onclick = (event) => {
  const on = !musicGain;
  if (on) {
    SOUND.context ||= new AudioContext();
    SOUND.context.resume();
    musicGain = SOUND.context.createGain();
    musicGain.connect(SOUND.context.destination);
    playTune();
  } else {
    clearTimeout(musicTimer);
    musicGain.disconnect();
    musicGain = null;
  }
  event.currentTarget.textContent = `♫ Music: ${on ? "On" : "Off"}`;
  event.currentTarget.setAttribute("aria-pressed", on);
};
