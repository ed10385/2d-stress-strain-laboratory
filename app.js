const $ = (id) => document.getElementById(id);
const deg = (radians) => radians * 180 / Math.PI;
const rad = (degrees) => degrees * Math.PI / 180;
const fmt = (value, decimals = 2) => {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  if (abs !== 0 && (abs >= 100000 || abs < 0.001)) return value.toExponential(3);
  return value.toFixed(decimals).replace(/\.?0+$/, "");
};

function stressState(sx, sy, txy) {
  const avg = (sx + sy) / 2;
  const radius = Math.hypot((sx - sy) / 2, txy);
  const p1 = avg + radius;
  const p2 = avg - radius;
  const thetaP1 = deg(0.5 * Math.atan2(2 * txy, sx - sy));
  const thetaP2 = thetaP1 + 90;
  const thetaTMax = thetaP1 + 45;
  return { sx, sy, txy, avg, radius, p1, p2, thetaP1, thetaP2, thetaTMax };
}

function planeStress(s, thetaDeg) {
  const theta = rad(thetaDeg);
  const sn = s.avg + (s.sx - s.sy) / 2 * Math.cos(2 * theta) + s.txy * Math.sin(2 * theta);
  const st = -(s.sx - s.sy) / 2 * Math.sin(2 * theta) + s.txy * Math.cos(2 * theta);
  return { sn, st };
}

function cssColor(name) {
  return getComputedStyle(document.body).getPropertyValue(name).trim();
}

function setupCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  const dpr = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width: rect.width, height: rect.height };
}

function drawMohr() {
  const sx = Number($("sx").value) || 0;
  const sy = Number($("sy").value) || 0;
  const txy = Number($("txy").value) || 0;
  const theta = Number($("planeAngle").value);
  const s = stressState(sx, sy, txy);
  const p = planeStress(s, theta);
  const canvas = $("mohrCanvas");
  const dimensions = setupCanvas(canvas);
  if (!dimensions) return;
  const { ctx, width, height } = dimensions;
  ctx.clearRect(0, 0, width, height);

  const pad = 48;
  const minX = Math.min(sy, sx, s.p2, s.avg - s.radius, 0);
  const maxX = Math.max(sy, sx, s.p1, s.avg + s.radius, 0);
  const maxY = Math.max(s.radius, Math.abs(txy), 1);
  const spanX = (maxX - minX) || 1;
  const spanY = 2 * maxY || 1;
  const scale = Math.min((width - 2 * pad) / (spanX || 1), (height - 2 * pad) / (spanY || 1));
  const cxCenter = width / 2 - ((minX + maxX) / 2 - s.avg) * scale;
  const cy = height / 2;

  const mx = (value) => cxCenter + (value - s.avg) * scale;
  const my = (value) => cy - value * scale;

  ctx.strokeStyle = cssColor("--line");
  ctx.fillStyle = cssColor("--muted");
  ctx.lineWidth = 1;
  ctx.font = "12px Inter, sans-serif";
  ctx.beginPath();
  ctx.moveTo(pad, cy); ctx.lineTo(width - pad, cy);
  ctx.moveTo(mx(s.avg), pad); ctx.lineTo(mx(s.avg), height - pad);
  ctx.stroke();

  ctx.strokeStyle = cssColor("--primary");
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(mx(s.avg), cy, s.radius * scale, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = cssColor("--teal");
  ctx.beginPath(); ctx.arc(mx(s.p1), cy, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx(s.p2), cy, 5, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = cssColor("--text");
  ctx.fillText("σ₁ " + fmt(s.p1) + " MPa", mx(s.p1) - 35, cy - 12);
  ctx.fillText("σ₂ " + fmt(s.p2) + " MPa", mx(s.p2) - 35, cy - 12);

  ctx.strokeStyle = cssColor("--danger");
  ctx.fillStyle = cssColor("--danger");
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(mx(sx), my(txy), 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(mx(sx), my(txy));
  ctx.lineTo(mx(p.sn), my(p.st));
  ctx.stroke();
  ctx.beginPath(); ctx.arc(mx(p.sn), my(p.st), 6, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = cssColor("--muted");
  ctx.textAlign = "center";
  ctx.fillText("Normal stress σ (MPa)", width / 2, height - 13);
  ctx.save();
  ctx.translate(14, height / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText("Shear stress τ (MPa)", 0, 0);
  ctx.restore();

  const ticks = 5;
  ctx.textAlign = "left";
  for (let i = 0; i <= ticks; i++) {
    const value = minX + spanX * i / ticks;
    const x = mx(s.avg) + (value - s.avg) * scale;
    ctx.fillText(fmt(value, 0), x - 10, cy + 18);
  }
}

function drawElement() {
  const sx = Number($("sx").value) || 0;
  const sy = Number($("sy").value) || 0;
  const txy = Number($("txy").value) || 0;
  const theta = Number($("planeAngle").value);
  const s = stressState(sx, sy, txy);
  const p = planeStress(s, theta);
  const canvas = $("elementCanvas");
  const dimensions = setupCanvas(canvas);
  if (!dimensions) return;
  const { ctx, width, height } = dimensions;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate(-rad(theta));

  const square = Math.min(width, height) * 0.38;
  ctx.strokeStyle = cssColor("--text");
  ctx.fillStyle = cssColor("--panel");
  ctx.lineWidth = 2;
  ctx.fillRect(-square / 2, -square / 2, square, square);
  ctx.strokeRect(-square / 2, -square / 2, square, square);

  ctx.fillStyle = cssColor("--primary");
  ctx.font = "bold 13px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("σn = " + fmt(p.sn) + " MPa", 0, -square / 2 - 28);
  ctx.fillStyle = cssColor("--text");
  ctx.fillText("σy = " + fmt(sy) + " MPa", 0, square / 2 + 28);
  ctx.fillText("τ = " + fmt(p.st) + " MPa", 0, 4);

  ctx.strokeStyle = cssColor("--primary");
  ctx.beginPath();
  ctx.moveTo(-square / 2 - 36, -square / 2); ctx.lineTo(-square / 2 - 36, square / 2);
  ctx.moveTo(-square / 2 - 42, -square / 2); ctx.lineTo(-square / 2 - 30, -square / 2);
  ctx.moveTo(-square / 2 - 42, square / 2); ctx.lineTo(-square / 2 - 30, square / 2);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = cssColor("--muted");
  ctx.font = "12px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("θ = " + fmt(theta, 0) + "° counterclockwise", width / 2, height - 18);
}

function updateStress() {
  const sx = Number($("sx").value) || 0;
  const sy = Number($("sy").value) || 0;
  const txy = Number($("txy").value) || 0;
  const theta = Number($("planeAngle").value);
  const s = stressState(sx, sy, txy);
  const p = planeStress(s, theta);
  $("p1").textContent = fmt(s.p1) + " MPa";
  $("p2").textContent = fmt(s.p2) + " MPa";
  $("tmax").textContent = fmt(s.radius) + " MPa";
  $("p1Angle").textContent = "θp = " + fmt(s.thetaP1, 1) + "°";
  $("p2Angle").textContent = "θp = " + fmt(s.thetaP2, 1) + "°";
  $("tmaxAngle").textContent = "θ = " + fmt(s.thetaTMax, 1) + "°";
  $("sn").textContent = fmt(p.sn) + " MPa";
  $("st").textContent = fmt(p.st) + " MPa";
  $("snAngle").textContent = "at θ = " + fmt(theta, 0) + "°";
  $("stAngle").textContent = p.st >= 0 ? "positive" : "negative";
  $("planeValue").textContent = fmt(theta, 0) + "°";
  $("elementAngle").textContent = "θ = " + fmt(theta, 0) + "°";
  drawMohr();
  drawElement();
}

function rosetteState() {
  const micro = (id) => (Number($(id).value) || 0) * 1e-6;
  const type = $("rosetteType").value;
  let ex, ey, gxy;
  if (type === "rectangular") {
    const e0 = micro("e0");
    const e45 = micro("e45");
    const e90 = micro("e90");
    ex = e0;
    ey = e90;
    gxy = 2 * e45 - ex - ey;
  } else {
    const e0 = micro("e0");
    const e60 = micro("e45");
    const e120 = micro("e90");
    ex = e0;
    ey = (2 * (e60 + e120) / 3) - e0 / 3;
    gxy = (2 / Math.sqrt(3)) * (e60 - e120);
  }
  return { ex, ey, gxy };
}

function drawRosette() {
  const r = rosetteState();
  const type = $("rosetteType").value;
  const canvas = $("rosetteCanvas");
  const dimensions = setupCanvas(canvas);
  if (!dimensions) return;
  const { ctx, width, height } = dimensions;
  ctx.clearRect(0, 0, width, height);

  const cx = width * 0.5;
  const cy = height * 0.52;
  const radius = Math.min(width, height) * 0.28;
  ctx.strokeStyle = cssColor("--line");
  ctx.fillStyle = cssColor("--panel");
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.72, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const angles = type === "rectangular" ? [0, 45, 90] : [0, 60, 120];
  const values = [r.ex, type === "rectangular" ? rosetteState().ey : rosetteState().gxy];
  const raw = [microFromInput("e0"), microFromInput("e45"), microFromInput("e90")];
  ctx.font = "bold 13px Inter, sans-serif";
  ctx.textAlign = "center";
  angles.forEach((a, i) => {
    const theta = rad(-a);
    const x = cx + radius * Math.cos(theta);
    const y = cy + radius * Math.sin(theta);
    ctx.strokeStyle = i === 0 ? cssColor("--primary") : i === 1 ? cssColor("--teal") : cssColor("--amber");
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle;
    ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = cssColor("--text");
    ctx.fillText(a + "°", x + (a === 0 ? 24 : 0), y + (a === 90 ? -12 : 20));
    ctx.fillStyle = ctx.strokeStyle;
    ctx.fillText(fmt(raw[i] * 1e6, 1) + " με", x + (a === 0 ? 24 : 0), y + (a === 90 ? 5 : 38));
  });

  ctx.fillStyle = cssColor("--muted");
  ctx.font = "12px Inter, sans-serif";
  ctx.fillText("εx = " + fmt(r.ex * 1e6, 2) + " με", cx, height - 58);
  ctx.fillText("εy = " + fmt(r.ey * 1e6, 2) + " με", cx, height - 38);
  ctx.fillText("γxy = " + fmt(r.gxy * 1e6, 2) + " με", cx, height - 18);
}

function microFromInput(id) {
  return (Number($(id).value) || 0) * 1e-6;
}

function updateStrain() {
  const r = rosetteState();
  const exU = r.ex * 1e6;
  const eyU = r.ey * 1e6;
  const gxyU = r.gxy * 1e6;
  const avg = (r.ex + r.ey) / 2;
  const diff = (r.ex - r.ey) / 2;
  const radius = Math.hypot(diff, r.gxy / 2);
  const ep1 = avg + radius;
  const ep2 = avg - radius;
  const theta = deg(0.5 * Math.atan2(r.gxy, r.ex - r.ey));

  $("strainEx").textContent = fmt(exU, 2);
  $("strainEy").textContent = fmt(eyU, 2);
  $("strainGxy").textContent = fmt(gxyU, 2);
  $("strainP1").textContent = fmt(ep1 * 1e6, 2);
  $("strainP2").textContent = fmt(ep2 * 1e6, 2);
  $("strainP1Angle").textContent = "θp = " + fmt(theta, 1) + "°";
  $("strainP2Angle").textContent = "θp = " + fmt(theta + 90, 1) + "°";

  const E = Number($("youngs").value) || 0;
  const v = Number($("poisson").value) || 0;
  if (E > 0 && v > -1 && v < 0.5) {
    const sx = E * (r.ex + v * r.ey) / (1 - v * v);
    const sy = E * (r.ey + v * r.ex) / (1 - v * v);
    const txy = E * r.gxy / (2 * (1 + v));
    const s = stressState(sx, sy, txy);
    $("strainStress").textContent = fmt(s.p1, 1) + " / " + fmt(s.p2, 1);
  } else {
    $("strainStress").textContent = "Check E / ν";
  }
  drawRosette();
}

function setRosetteLabels() {
  const type = $("rosetteType").value;
  $("g45Label").style.display = "";
  $("g90Label").style.display = "";
  $("g45Label").childNodes[0].nodeValue = type === "rectangular" ? "ε₄₅ " : "ε₆₀ ";
  $("g90Label").childNodes[0].nodeValue = type === "rectangular" ? "ε₉₀ " : "ε₁₂₀ ";
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((item) => item.classList.remove("active"));
    document.querySelectorAll(".panel").forEach((panel) => panel.classList.remove("active"));
    tab.classList.add("active");
    $(tab.dataset.tab + "Panel").classList.add("active");
    requestAnimationFrame(() => {
      updateStress();
      updateStrain();
    });
  });
});

["sx", "sy", "txy", "planeAngle"].forEach((id) => $(id).addEventListener("input", updateStress));
$("resetPlane").addEventListener("click", () => { $("planeAngle").value = 25; updateStress(); });
["e0", "e45", "e90", "youngs", "poisson"].forEach((id) => $(id).addEventListener("input", updateStrain));
$("rosetteType").addEventListener("change", () => { setRosetteLabels(); updateStrain(); });
$("sampleRosette").addEventListener("click", () => {
  const type = $("rosetteType").value;
  if (type === "rectangular") {
    $("e0").value = 600; $("e45").value = 250; $("e90").value = -200;
  } else {
    $("e0").value = 600; $("e45").value = 500; $("e90").value = 200;
  }
  updateStrain();
});
$("themeButton").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  updateStress();
  updateStrain();
});

window.addEventListener("resize", () => { updateStress(); updateStrain(); });
setRosetteLabels();
updateStress();
updateStrain();
