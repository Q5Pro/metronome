// Made in discord.gg/codeshare · astra-dev.com.tr
const $ = (id) => document.getElementById(id);
let ctx = null, running = false, beat = 0, nextTime = 0, timerId = null, taps = [];

function setBpm(v) {
  const bpm = Math.min(300, Math.max(30, Math.round(v)));
  $("bpm").value = bpm; $("bpmVal").textContent = bpm;
}
const bpm = () => Number($("bpm").value);
const beatsPerBar = () => Number($("sig").value);

function buildLights() {
  $("lights").innerHTML = "";
  for (let i = 0; i < beatsPerBar(); i++) {
    const d = document.createElement("div");
    d.className = "light" + (i === 0 ? " accent" : "");
    $("lights").appendChild(d);
  }
}

function click(t, accent) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = accent ? 1500 : 1000;
  g.gain.setValueAtTime(accent ? 0.9 : 0.5, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  o.connect(g); g.connect(ctx.destination);
  o.start(t); o.stop(t + 0.06);
}

function flash(i, t) {
  setTimeout(() => {
    [...$("lights").children].forEach((l, j) => l.classList.toggle("on", j === i));
  }, Math.max(0, (t - ctx.currentTime) * 1000));
}

function scheduler() {
  // 6/8 and 7/8 count eighth notes, so the beat is twice as fast
  const unit = Number($("sig").value) >= 6 ? 0.5 : 1;
  const interval = (60 / bpm()) * unit;
  while (nextTime < ctx.currentTime + 0.1) {
    const b = beat % beatsPerBar();
    click(nextTime, b === 0);
    flash(b, nextTime);
    nextTime += interval; beat++;
  }
}

async function toggle() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") await ctx.resume();
  running = !running;
  $("toggle").textContent = running ? "Stop" : "Start";
  if (running) { beat = 0; nextTime = ctx.currentTime + 0.05; timerId = setInterval(scheduler, 25); }
  else { clearInterval(timerId); [...$("lights").children].forEach((l) => l.classList.remove("on")); }
}

function tap() {
  const now = performance.now();
  taps = taps.filter((t) => now - t < 2500);
  taps.push(now);
  if (taps.length >= 2) {
    const gaps = taps.slice(1).map((t, i) => t - taps[i]);
    setBpm(60000 / (gaps.reduce((a, b) => a + b) / gaps.length));
  }
}

$("bpm").addEventListener("input", (e) => setBpm(e.target.value));
$("minus").addEventListener("click", () => setBpm(bpm() - 1));
$("plus").addEventListener("click", () => setBpm(bpm() + 1));
$("toggle").addEventListener("click", toggle);
$("tap").addEventListener("click", tap);
$("sig").addEventListener("change", () => { beat = 0; buildLights(); });
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "SELECT") return;
  if (e.code === "Space") { e.preventDefault(); toggle(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); setBpm(bpm() + 1); }
  else if (e.key === "ArrowDown") { e.preventDefault(); setBpm(bpm() - 1); }
  else if (e.key.toLowerCase() === "t") tap();
});
buildLights();
