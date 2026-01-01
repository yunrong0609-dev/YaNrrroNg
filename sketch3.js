// sketch3.js — 眼睛（視線追蹤＋文字繞圈），嵌入 #sketch-3
new p5((p) => {
  let el;

  function resizeToContainer() {
    const w = el.clientWidth;
    const h = Math.round((w * 9) / 16);
    p.resizeCanvas(w, h);
  }

  p.setup = () => {
    const mountId = window.P5_MOUNT_ID || "sketch-3";
    el = document.getElementById(mountId);

    const w = el.clientWidth;
    const h = Math.round((w * 9) / 16);
    p.createCanvas(w, h).parent(el);

    p.angleMode(p.RADIANS);
    p.textFont("sans-serif");

    // 只隱藏這個 canvas 的游標
    const c = el.querySelector("canvas");
    if (c) c.style.cursor = "none";
  };

  p.windowResized = () => {
    resizeToContainer();
  };

  p.draw = () => {
    p.background(235);

    p.translate(p.width / 2, p.height / 2);

    // 圓形半徑要跟畫布大小走，不然小卡片/大卡片會不協調
    const R = p.min(p.width, p.height) * 0.22;

    p.noStroke();
    p.fill("#A7D8F0");
    p.circle(0, 0, R * 2);

    drawEyes(0, -6, R);

    const mx = p.mouseX - p.width / 2;
    const my = p.mouseY - p.height / 2;
    const centerAng = p.atan2(my, mx);

    const textRadius = R + p.max(24, R * 0.35);
    drawTextOnCircleFollow("YaNrrroNg", textRadius, centerAng, p.max(16, R * 0.28));
  };

  function drawEyes(cx, cy, R) {
    const ex1 = cx - R * 0.32;
    const ex2 = cx + R * 0.32;
    const ey = cy - R * 0.06;

    p.noStroke();
    p.fill(255);
    p.circle(ex1, ey, R * 0.55);
    p.circle(ex2, ey, R * 0.55);

    const mx = p.mouseX - p.width / 2;
    const my = p.mouseY - p.height / 2;

    const p1 = pupilPos(ex1, ey, mx, my, R * 0.14);
    const p2 = pupilPos(ex2, ey, mx, my, R * 0.14);

    p.fill(0);
    p.circle(p1.x, p1.y, R * 0.16);
    p.circle(p2.x, p2.y, R * 0.16);
  }

  function pupilPos(ex, ey, mx, my, limit) {
    let vx = mx - ex;
    let vy = my - ey;
    const d = p.sqrt(vx * vx + vy * vy) || 1;
    vx /= d;
    vy /= d;
    return { x: ex + vx * limit, y: ey + vy * limit };
  }

  function drawTextOnCircleFollow(textStr, radius, centerAng, fontSize) {
    p.push();
    p.fill(0);
    p.noStroke();
    p.textSize(fontSize);
    p.textAlign(p.CENTER, p.CENTER);

    const spacingFactor = 1.05;

    let widths = [];
    let totalW = 0;
    for (let i = 0; i < textStr.length; i++) {
      const w = p.textWidth(textStr[i]) * spacingFactor;
      widths.push(w);
      totalW += w;
    }

    const totalAng = totalW / radius;
    let ang = centerAng - totalAng / 2;

    for (let i = 0; i < textStr.length; i++) {
      const da = widths[i] / radius;
      const aCenter = ang + da / 2;

      p.push();
      p.translate(p.cos(aCenter) * radius, p.sin(aCenter) * radius);
      p.rotate(aCenter + p.PI / 2);
      p.text(textStr[i], 0, 0);
      p.pop();

      ang += da;
    }

    p.pop();
  }
});