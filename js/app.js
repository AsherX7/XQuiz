const get = (id) => document.getElementById(id);
const SECONDS = { easy: 20, medium: 25, hard: 30 };
const state = { questions: [], index: 0, score: 0, locked: false, seconds: 0, deadline: 0, timerId: null };

const shuffle = (list) => list
  .map((item) => ({ item, order: Math.random() }))
  .sort((a, b) => a.order - b.order)
  .map(({ item }) => item);

function showScreen(name) {
  ["welcome", "quiz", "results"].forEach((screen) => {
    get(`${screen}-screen`).hidden = screen !== name;
  });
  // Remove the decorative frame only while the welcome screen is visible.
  document.querySelector(".panel").classList.toggle("welcome-active", name === "welcome");
}

async function startQuiz() {
  const button = get("start-button");
  if (button.disabled) return;
  button.disabled = true;
  const level = document.querySelector('input[name="level"]:checked').value;
  Object.assign(state, { questions: shuffle(QUESTIONS[level]), index: 0, score: 0, seconds: SECONDS[level] });
  try {
    await snowTransition(button);
    showScreen("quiz");
    showQuestion();
  } finally {
    button.disabled = false;
  }
}

// A short burst of snow gathers around the Begin button, then scatters outward.
function snowTransition(button) {
  if (reducedMotion) return Promise.resolve();
  const burst = get("snow-burst");
  const rect = button.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;
  burst.replaceChildren();
  burst.classList.add("active");

  const animations = [];
  for (let i = 0; i < 64; i++) {
    const flake = document.createElement("span");
    flake.className = "burst-flake";
    flake.textContent = i % 3 === 0 ? "✦" : "❄";
    flake.style.left = `${originX}px`;
    flake.style.top = `${originY}px`;
    burst.append(flake);
    const angle = (Math.PI * 2 * i) / 64 + (Math.random() - 0.5) * 0.22;
    const distance = 90 + Math.random() * Math.max(innerWidth, innerHeight) * 0.42;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    const size = 9 + Math.random() * 13;
    flake.style.fontSize = `${size}px`;
    animations.push(flake.animate([
      { transform: "translate(-50%, -50%) scale(.25) rotate(0deg)", opacity: 0 },
      { transform: "translate(-50%, -50%) scale(1) rotate(90deg)", opacity: 1, offset: 0.15 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.5) rotate(360deg)`, opacity: 0 }
    ], { duration: 850 + Math.random() * 250, easing: "cubic-bezier(.15,.65,.25,1)", fill: "forwards" }));
  }

  get("welcome-screen").classList.add("screen-leaving");
  return Promise.all(animations.map((animation) => animation.finished.catch(() => {}))).then(() => {
    burst.replaceChildren();
    burst.classList.remove("active");
    get("welcome-screen").classList.remove("screen-leaving");
  });
}

function showQuestion() {
  const [question, correct, ...wrong] = state.questions[state.index];
  state.locked = false;
  get("question-count").textContent = `Question ${state.index + 1} of ${state.questions.length}`;
  get("score").textContent = `Score: ${state.score}`;
  get("progress").value = state.index + 1;
  get("question-text").textContent = question;
  get("feedback").textContent = "";
  get("next-button").hidden = true;

  get("answers").replaceChildren(...shuffle([correct, ...wrong]).map((text) => {
    const button = document.createElement("button");
    button.className = "answer";
    button.textContent = text;
    button.onclick = () => finishQuestion(text);
    return button;
  }));

  // Restart the page-turn animation
  const page = get("quiz-screen");
  page.classList.remove("flip");
  void page.offsetWidth;
  page.classList.add("flip");

  startTimer();
}

// Uses a deadline, so the time stays accurate even in a background tab
function startTimer() {
  clearInterval(state.timerId);
  state.deadline = Date.now() + state.seconds * 1000;
  let shown = state.seconds + 1;

  const tick = () => {
    const left = Math.max(0, Math.ceil((state.deadline - Date.now()) / 1000));
    if (left === shown) return;
    shown = left;
    get("timer").textContent = `⏱ ${left}s`;
    get("timer").classList.toggle("urgent", left <= 5);
    if (left === 0) return finishQuestion(null);
    if (left <= 5) SOUND.play("tick");
  };
  tick();
  state.timerId = setInterval(tick, 200);
}

// Single exit point for every question: a click or the timer (choice = null)
function finishQuestion(choice) {
  if (state.locked) return;
  state.locked = true;
  clearInterval(state.timerId);
  if (Date.now() >= state.deadline) choice = null; // clicked after time ran out

  const correct = state.questions[state.index][1];
  if (choice === correct) state.score++;

  [...get("answers").children].forEach((button) => {
    const isCorrect = button.textContent === correct;
    const isWrongChoice = !isCorrect && button.textContent === choice;
    button.disabled = true;
    if (isCorrect) button.classList.add("correct");
    if (isWrongChoice) button.classList.add("wrong");
  });

  get("score").textContent = `Score: ${state.score}`;
  const wrongText = choice === null ? "⏱ Time's up!" : "✗ Not quite.";
  get("feedback").textContent = choice === correct ? "✓ Correct!" : `${wrongText} Answer: ${correct}`;
  SOUND.play(choice === correct ? "correct" : "wrong");
  get("next-button").textContent = state.index === state.questions.length - 1 ? "See Results" : "Next Question";
  get("next-button").hidden = false;
  get("next-button").focus({ preventScroll: true });
}

function nextQuestion() {
  state.index++;
  if (state.index < state.questions.length) return showQuestion();
  const percent = (state.score / state.questions.length) * 100;
  get("final-score").textContent = `${state.score} / ${state.questions.length}`;
  get("result-message").textContent =
    percent === 100 ? "Flawless! You are the star on top of the tree." :
    percent >= 70 ? "Splendid! Santa has you on the Nice List." :
    percent >= 40 ? "Good effort. A little more festive cheer and you're there." :
    "The snow was thick this round. Try again!";
  get("letter-message").textContent =
    percent === 100 ? "Ho ho ho! An absolutely perfect score. Your hard work and Christmas spirit have made the whole North Pole cheer. Keep shining!" :
    percent >= 70 ? "What a splendid effort! The elves tell me you showed wonderful knowledge and determination. I have a very special place for you on the Nice List." :
    percent >= 40 ? "You gave it a good try, and that is what matters most. Even the brightest Christmas stars need a little practice to shine. Keep learning and try again!" :
    "Every great champion has a first try. Don't let a tricky quiz dim your Christmas spirit. The elves and I believe in you—give it another go!";
  showScreen("results");
  SOUND.play("finish");
}

get("start-button").onclick = startQuiz;
get("next-button").onclick = nextQuestion;
get("replay-button").onclick = () => showScreen("welcome");

// Santa's Letter: use the native dialog API and keep a safe close fallback.
const letterDialog = get("santa-letter");
get("letter-seal").addEventListener("click", () => {
  if (typeof letterDialog.showModal === "function") letterDialog.showModal();
  else letterDialog.setAttribute("open", "");
});
get("close-letter").addEventListener("click", () => {
  if (typeof letterDialog.close === "function" && letterDialog.open) letterDialog.close();
  else letterDialog.removeAttribute("open");
});
letterDialog.addEventListener("click", (event) => {
  if (event.target === letterDialog) {
    if (typeof letterDialog.close === "function" && letterDialog.open) letterDialog.close();
    else letterDialog.removeAttribute("open");
  }
});
letterDialog.addEventListener("cancel", () => {
  // Native Escape-key dismissal is allowed; this handler intentionally does not prevent it.
});
