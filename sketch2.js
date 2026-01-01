// sketch2.js — 煙火（點擊爆炸），嵌入 #sketch-2
new p5((p) => {
  let fireworks = [];
  let gravity;
  let gStrength = 0.18;

  let el;

  function resizeToContainer() {
    const w = el.clientWidth;
    const h = Math.round((w * 9) / 16);
    p.resizeCanvas(w, h);
  }

  class Particle {
    constructor(x, y, isRocket, hu) {
      this.pos = p.createVector(x, y);
      this.isRocket = isRocket;
      this.hu = hu;
      this.lifespan = 255;
      this.acc = p.createVector(0, 0);

      if (isRocket) {
        this.vel = p.createVector(0, 0);
      } else {
        this.vel = p5.Vector.random2D().mult(p.random(3, 10));
      }
    }

    applyForce(f) {
      this.acc.add(f);
    }

    update() {
      this.vel.add(this.acc);
      this.pos.add(this.vel);
      this.acc.mult(0);

      if (!this.isRocket) {
        this.vel.mult(0.94);
        this.lifespan -= 4;
      }
    }

    done() {
      return this.lifespan < 0;
    }

    show() {
      p.strokeWeight(this.isRocket ? 6 : 4);
      const sat = this.isRocket ? 120 : 100;
      const bri = this.isRocket ? 220 : 210;
      p.stroke(this.hu, sat, bri, this.lifespan);
      p.point(this.pos.x, this.pos.y);
    }
  }

  class Firework {
    constructor(targetX, targetY) {
      const pastelHues = [190, 210, 260, 300, 50];
      this.hu = p.random(pastelHues);

      this.targetX = targetX;
      this.targetY = targetY;

      // 火箭從底部升空
      this.rocket = new Particle(targetX, p.height, true, this.hu);

      // 根據目標高度計算初速
      let dy = p.height - this.targetY;
      let v0 = -p.sqrt(2 * gStrength * dy) * 1.05;
      this.rocket.vel.y = v0;

      this.exploded = false;
      this.particles = [];
    }

    update() {
      if (!this.exploded) {
        this.rocket.applyForce(gravity);
        this.rocket.update();

        if (this.rocket.pos.y <= this.targetY || this.rocket.vel.y >= 0) {
          this.exploded = true;
          this.explode();
        }
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        this.particles[i].applyForce(gravity);
        this.particles[i].update();
        if (this.particles[i].done()) this.particles.splice(i, 1);
      }
    }

    explode() {
      for (let i = 0; i < 140; i++) {
        this.particles.push(
          new Particle(this.targetX, this.targetY, false, this.hu)
        );
      }
    }

    done() {
      return this.exploded && this.particles.length === 0;
    }

    show() {
      if (!this.exploded) this.rocket.show();
      for (let pt of this.particles) pt.show();
    }
  }

  p.setup = () => {
    const mountId = window.P5_MOUNT_ID || "sketch-2";
    el = document.getElementById(mountId);

    const w = el.clientWidth;
    const h = Math.round((w * 9) / 16);
    p.createCanvas(w, h).parent(el);

    p_attachStyleFix();

    p.colorMode(p.HSB, 360, 255, 255, 255);
    gravity = p.createVector(0, gStrength);

    p.background(0);
  };

  // 讓這個作品只在自己的 canvas 隱藏游標（不影響整個頁面）
  function p_attachStyleFix() {
    const c = el.querySelector("canvas");
    if (c) c.style.cursor = "none";
  }

  p.windowResized = () => {
    resizeToContainer();
  };

  p.draw = () => {
    // 殘影
    p.background(0, 0, 0, 30);

    for (let i = fireworks.length - 1; i >= 0; i--) {
      fireworks[i].update();
      fireworks[i].show();
      if (fireworks[i].done()) fireworks.splice(i, 1);
    }
  };

  p.mousePressed = () => {
    // 只有滑鼠在這個 canvas 上才觸發
    if (p.mouseX < 0 || p.mouseX > p.width || p.mouseY < 0 || p.mouseY > p.height) return;
    fireworks.push(new Firework(p.mouseX, p.mouseY));
  };
});