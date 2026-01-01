// sketch1.js — 文字雨（滑鼠阻擋），嵌入 #sketch-1
new p5((p) => {
  let drops = [];
  const DROP_COUNT = 420;

  let BLOCK_R = 50;
  let WIND = 0.05;
  let GRAVITY = 0.02;
  let BASE_SPEED_MIN = 0.9;
  let BASE_SPEED_MAX = 2.0;
  let TRAIL = 30;

  let el;

  class Drop {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.resetStyle();
      this.vx = p.random(-WIND, WIND);
      this.vy = p.random(BASE_SPEED_MIN, BASE_SPEED_MAX);
    }

    resetStyle() {
      const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
      this.ch = chars[p.int(p.random(chars.length))];
      this.size = p.random(22, 28);
      this.alpha = 255;
    }

    respawnTop() {
      this.x = p.random(p.width);
      this.y = p.random(-120, -20);
      this.resetStyle();
      this.vx = p.random(-WIND, WIND);
      this.vy = p.random(BASE_SPEED_MIN, BASE_SPEED_MAX);
    }

    update(blocker) {
      this.vy += GRAVITY;
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < -30) this.x = p.width + 30;
      if (this.x > p.width + 30) this.x = -30;

      // 滑鼠阻擋（只側滑）
      const dx = this.x - blocker.x;
      const dy = this.y - blocker.y;
      const rx = blocker.r;
      const ry = blocker.r * 1.4;
      const nd = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);

      if (nd < 1.0) {
        const push = 1.0 - nd;
        const side = dx >= 0 ? 1 : -1;

        this.x += side * (4 + 10 * push);
        this.vy *= 0.9 - 0.15 * push;
        this.vy = p.max(this.vy, 0.6);

        this.vx += side * 0.01;
        this.vx = p.constrain(this.vx, -0.4, 0.4);
      }

      if (this.y > p.height + 40) {
        this.respawnTop();
      }
    }

    show() {
      p.textSize(this.size);
      p.stroke(0, 200);
      p.strokeWeight(2);
      p.fill(255, this.alpha);
      p.text(this.ch, this.x, this.y);
    }
  }

  function resizeToContainer() {
    const w = el.clientWidth;
    const h = Math.round((w * 9) / 16);
    p.resizeCanvas(w, h);
  }

  p.setup = () => {
    const mountId = window.P5_MOUNT_ID || "sketch-1";
    el = document.getElementById(mountId);

    const w = el.clientWidth;
    const h = Math.round((w * 9) / 16);
    p.createCanvas(w, h).parent(el);

    p.textFont("monospace");
    p.textAlign(p.CENTER, p.CENTER);

    drops = [];
    for (let i = 0; i < DROP_COUNT; i++) {
      drops.push(new Drop(p.random(p.width), p.random(-p.height, p.height)));
    }

    p.background(0);
  };

  p.windowResized = () => {
    resizeToContainer();
  };

  p.draw = () => {
    p.noStroke();
    p.fill(0, TRAIL);
    p.rect(0, 0, p.width, p.height);

    const blocker = { x: p.mouseX, y: p.mouseY, r: BLOCK_R };

    for (let d of drops) {
      d.update(blocker);
      d.show();
    }
  };
});