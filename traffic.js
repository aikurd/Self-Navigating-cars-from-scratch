class DummyCar {
  constructor(x, y, width, height, speed = 2.0, color = "#e63946") {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.speed = speed;
    this.angle = 0; // straight up
    this.color = color;

    this.polygon = this.#createPolygon();
  }

  update(roadBorders) {
    // Move straight up the road
    this.y -= Math.cos(this.angle) * this.speed;

    // Recompute polygon for collisions/visuals
    this.polygon = this.#createPolygon();

    // (Optional) we could stop if they hit borders, but for now they slide through
    // If you want them to respect borders, uncomment:
    // if (this.#hitsBorder(roadBorders)) {
    //   this.y += Math.cos(this.angle) * this.speed; // revert
    // }
  }

  #hitsBorder(roadBorders) {
    for (let i = 0; i < this.polygon.length; i++) {
      const A = this.polygon[i];
      const B = this.polygon[(i + 1) % this.polygon.length];
      for (const border of roadBorders) {
        if (getIntersection(A, B, border[0], border[1])) return true;
      }
    }
    return false;
  }

  #createPolygon() {
    const points = [];
    const rad = Math.hypot(this.width, this.height) / 2;
    const alpha = Math.atan2(this.width, this.height);

    points.push({ x: this.x - Math.sin(this.angle - alpha) * rad, y: this.y - Math.cos(this.angle - alpha) * rad });
    points.push({ x: this.x - Math.sin(this.angle + alpha) * rad, y: this.y - Math.cos(this.angle + alpha) * rad });
    points.push({ x: this.x - Math.sin(this.angle - alpha + Math.PI) * rad, y: this.y - Math.cos(this.angle - alpha + Math.PI) * rad });
    points.push({ x: this.x - Math.sin(this.angle + alpha + Math.PI) * rad, y: this.y - Math.cos(this.angle + alpha + Math.PI) * rad });
    return points;
  }

  draw(ctx) {
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#8d99ae";
    ctx.fillStyle = this.color;

    ctx.beginPath();
    ctx.moveTo(this.polygon[0].x, this.polygon[0].y);
    for (let i = 1; i < this.polygon.length; i++) {
      ctx.lineTo(this.polygon[i].x, this.polygon[i].y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}
