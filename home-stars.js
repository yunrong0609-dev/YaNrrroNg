// home-stars.js — 首頁星星背景（instance mode），掛到 #home-bg
new p5((p) => {
  let stars = [];
  const STAR_COUNT = 160;
  let el;

  function sizeFromContainer() {
    const w = el.clientWidth;
    const h = el.clientHeight;
    return { w, h };
  }

  class Star {
    constructor(x, y) {
      this.home = p.createVector(x, y);
      this.pos = p.createVector(x, y);
      this.vel = p5.Vector.random2D().mult(p.random(0.1, 0.6));
      this.acc = p.createVector(0, 0);
      this.size = p.random(6, 11);
      this.rotation = p.random(p.TWO_PI);
      this.rotSpeed = p.random(-0.01, 0.01);
    }

    update() {
      const mouse = p.createVector(p.mouseX, p.mouseY);
      const d = p5.Vector.dist(this.pos, mouse);

      // 避開滑鼠
      const avoidRadius = 130;
      if (d < avoidRadius) {
        let force = p5.Vector.sub(this.pos, mouse);
        force.normalize();
        force.mult(p.map(d, 0, avoidRadius, 2.2, 0));
        this.acc.add(force);
      }

      // 回到原位
      let back = p5.Vector.sub(this.home, this.pos);
      back.mult(0.008);
      this.acc.add(back);

      // 微漂浮
      this.acc.add(p5.Vector.random2D().mult(0.015));

      this.vel.add(this.acc);
      this.vel.limit(2.5);
      this.pos.add(this.vel);
      this.vel.mult(0.95);
      this.acc.mult(0);

      this.rotation += this.rotSpeed;
    }

    show() {
      p.push();
      p.translate(this.pos.x, this.pos.y);
      p.rotate(this.rotation);
      p.noStroke();
      p.fill(255);
      starShape(0, 0, this.size * 0.5, this.size, 5);
      p.pop();
    }
  }

  function starShape(x, y, innerR, outerR, points) {
    p.beginShape();
    let angle = p.TWO_PI / points;
    let halfAngle = angle / 2;

    for (let a = -p.HALF_PI; a < p.TWO_PI - p.HALF_PI; a += angle) {
      p.vertex(x + p.cos(a) * outerR, y + p.sin(a) * outerR);
      p.vertex(
        x + p.cos(a + halfAngle) * innerR,
        y + p.sin(a + halfAngle) * innerR
      );
    }
    p.endShape(p.CLOSE);
  }

  p.setup = () => {
    el = document.getElementById("home-bg");
    const { w, h } = sizeFromContainer();

    p.createCanvas(w, h).parent(el);
    p.angleMode(p.RADIANS);

    stars = [];
    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push(new Star(p.random(p.width), p.random(p.height)));
    }

    p.background(0);
  };

  p.windowResized = () => {
    const { w, h } = sizeFromContainer();
    p.resizeCanvas(w, h);

    // 重新分布 home 位置，避免縮放後星星集中角落
    stars.forEach((s) => {
      s.home.x = p.constrain(s.home.x, 0, p.width);
      s.home.y = p.constrain(s.home.y, 0, p.height);
    });
  };

  p.draw = () => {
    p.noStroke();
    p.fill(0, 30);
    p.rect(0, 0, p.width, p.height);

    for (let s of stars) {
      s.update();
      s.show();
    }
  };
});