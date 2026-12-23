/* Decorations: bells, Santa hat, pine trees and Santa's sleigh. All drawn with SVG. */
const addDecor = (parent, className, html) => {
  const element = document.createElement("div");
  element.className = className;
  element.innerHTML = html;
  element.setAttribute("aria-hidden", "true");
  parent.append(element);
  return element;
};

// ---------- Hanging jingle bells: [position %, string length px] ----------
const BELL = `<svg viewBox="0 0 40 52">
  <path d="M20 8C11 9 11 20 9 29Q8 35 3 39H37Q32 35 31 29C29 20 29 9 20 8Z" fill="#D9BC7F"/>
  <path d="M15 14Q12 24 12 33" stroke="#FFF0DC" stroke-width="2" fill="none" opacity=".7"/>
  <circle cx="20" cy="43" r="4" fill="#B8955A"/>
  <path d="M20 8L9 2Q6 9 9 13ZM20 8L31 2Q34 9 31 13Z" fill="#C8202F"/>
  <circle cx="20" cy="8" r="3.5" fill="#E0414E"/></svg>`;

addDecor(document.body, "bells", [[3, 70], [11, 34], [20, 52], [31, 22], [44, 40], [56, 18], [66, 30]]
  .map(([x, length], i) => `<div class="bell" style="left:${x}%;animation-delay:-${i * 0.7}s">
    <i style="height:${length}px"></i>${BELL}</div>`).join(""));

// ---------- Santa hat on the quiz box ----------
addDecor(document.querySelector(".panel"), "hat", `<svg viewBox="0 0 90 70">
  <path d="M14 52C18 22 40 6 58 10C72 13 80 26 80 40L70 32C68 40 66 48 64 54Z" fill="#C8202F"/>
  <path d="M58 10C48 20 46 36 50 52L64 54C66 48 68 40 70 32C70 22 66 14 58 10Z" fill="#9E1420"/>
  <rect x="6" y="48" width="66" height="16" rx="8" fill="#FFF0DC"/>
  <circle cx="79" cy="43" r="9" fill="#FFF0DC"/></svg>`);

// ---------- Pine trees along the bottom ----------
const tree = (x, height) => {
  const tier = (top, half, bottom) => `M${x} ${top}L${x + half} ${bottom}H${x - half}Z`;
  const y = 200 - height;
  return tier(y, height * 0.18, y + height * 0.45) + tier(y + height * 0.2, height * 0.24, y + height * 0.7) +
    tier(y + height * 0.42, height * 0.3, 200);
};
["left", "right"].forEach((side) => {
  addDecor(document.body, `trees ${side}`, `<svg viewBox="0 0 260 200">
    <path d="${tree(40, 190) + tree(105, 130) + tree(160, 90) + tree(205, 60)}" fill="#2A0307"/></svg>`);
});

// ---------- Santa's sleigh ----------
const reindeer = (x, lead) => `<g transform="translate(${x} 24)">
  <g fill="#D9BC7F"><ellipse cx="30" cy="35" rx="18" ry="9"/><path d="M38 30L52 15L60 20L48 40Z"/>
  <ellipse cx="59" cy="19" rx="9" ry="5" transform="rotate(20 59 19)"/><path d="M14 30L6 25L15 37Z"/></g>
  <g stroke="#D9BC7F" stroke-width="2.6" fill="none" stroke-linecap="round">
    <path d="M54 14C50 7 52 3 45 1M51 8L56 2M57 15C58 8 65 8 65 1"/>
    <path class="legs back" d="M19 40L9 51L1 52M25 42L20 54L13 58"/>
    <path class="legs front" d="M42 40L53 49L62 48M38 42L43 54L52 57"/></g>
  ${lead ? '<circle cx="68" cy="23" r="3.5" fill="#FF3B3B"/>' : ""}</g>`;

const sleigh = addDecor(document.body, "santa", `<svg viewBox="0 0 420 110">
  <path d="M96 46Q180 70 238 52T382 46" stroke="#D9BC7F" fill="none"/>
  <circle cx="46" cy="42" r="19" fill="#6E4A2A"/>
  <ellipse cx="82" cy="46" rx="15" ry="18" fill="#C8202F"/>
  <circle cx="84" cy="24" r="8" fill="#F2C9A8"/>
  <path d="M77 27Q84 46 94 27Q86 32 77 27Z" fill="#FFF0DC"/>
  <path d="M75 20Q80 2 66 6Q76 10 77 14L93 20Z" fill="#C8202F"/><circle cx="66" cy="7" r="4" fill="#FFF0DC"/>
  <path d="M20 38C20 68 40 76 68 76H108C126 76 128 60 134 46L118 50C112 60 100 58 92 52H52C40 52 36 46 34 34Z" fill="#9E1420" stroke="#D9BC7F" stroke-width="2.5"/>
  <path d="M18 90H118C142 90 146 68 130 66M45 76V90M100 76V90" stroke="#D9BC7F" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${reindeer(184)}${reindeer(262)}${reindeer(340, true)}</svg>`);

// Flies across every 16 seconds, at a new height, alternating direction
let leftToRight = true;
function flySanta() {
  const width = sleigh.offsetWidth;
  const [from, to] = leftToRight ? [-width, innerWidth] : [innerWidth, -width];
  const flip = leftToRight ? 1 : -1;
  // Fly above or below the quiz box so the sleigh stays in view
  const panel = document.querySelector(".panel").getBoundingClientRect();
  const height = sleigh.offsetHeight;
  const y = leftToRight
    ? Math.random() * Math.max(0, panel.top - height)
    : Math.min(Math.max(panel.bottom - 10, innerHeight * 0.65), innerHeight - height);
  sleigh.animate([0, 0.25, 0.5, 0.75, 1].map((t, i) => ({
    transform: `translate(${from + (to - from) * t}px, ${y + (i % 2 ? -12 : 8)}px) scaleX(${flip})`
  })), { duration: 11000 });
  leftToRight = !leftToRight;
}
if (!reducedMotion) {
  setTimeout(flySanta, 2000);
  setInterval(() => !document.hidden && flySanta(), 16000);
}
