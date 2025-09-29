class Sensor {
  constructor(car, rayCount = 5, rayLength = 150, raySpread = Math.PI / 2) {
    this.car = car;
    this.rayCount = rayCount;  // number of rays (configurable)
    this.rayLength = rayLength;      // how far the sensor can see
    this.raySpread = raySpread; // total field of view in radians

    this.rays = [];     // each ray is [startPoint, endPoint]
    this.readings = []; // closest intersection per ray
  }

  update(roadBorders, traffic = []) {
    this.#castRays();
    this.readings = [];
    for (let i = 0; i < this.rays.length; i++) {
      this.readings.push(this.#getReading(this.rays[i], roadBorders, traffic));
    }
  }

  #getReading(ray, roadBorders, traffic) {
    let touches = [];

    // Check road borders
    for (const border of roadBorders) {
      const touch = getIntersection(
        ray[0],
        ray[1],
        border[0],
        border[1]
      );
      if (touch) touches.push(touch);
    }

    // Check traffic car edges
    for (const t of traffic) {
      const poly = t.polygon;
      for (let i = 0; i < poly.length; i++) {
        const A = poly[i];
        const B = poly[(i + 1) % poly.length];
        const touch = getIntersection(ray[0], ray[1], A, B);
        if (touch) touches.push(touch);
      }
    }

    if (touches.length === 0) {
      return null;
    }

    // Get the closest touch (smallest offset along the ray)
    const offsets = touches.map((t) => t.offset);
    const minOffset = Math.min(...offsets);
    return touches.find((t) => t.offset === minOffset);
  }

  #castRays() {
    this.rays = [];
    for (let i = 0; i < this.rayCount; i++) {
      const ratio = this.rayCount === 1 ? 0.5 : i / (this.rayCount - 1);
      const rayAngle = lerp(
        this.raySpread / 2,
        -this.raySpread / 2,
        ratio
      ) + this.car.angle;

      const start = { x: this.car.x, y: this.car.y };
      const end = {
        x: this.car.x - Math.sin(rayAngle) * this.rayLength,
        y: this.car.y - Math.cos(rayAngle) * this.rayLength,
      };
      this.rays.push([start, end]);
    }
  }

  draw(ctx) {
    for (let i = 0; i < this.rayCount; i++) {
      const ray = this.rays[i];
      let end = ray[1];
      if (this.readings[i]) {
        end = this.readings[i];
      }

      // Visible segment (to intersection or full length)
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffd166";
      ctx.beginPath();
      ctx.moveTo(ray[0].x, ray[0].y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();

      // Remaining segment (dimmed)
      ctx.strokeStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath();
      ctx.moveTo(end.x, end.y);
      ctx.lineTo(ray[1].x, ray[1].y);
      ctx.stroke();
    }
  }
}
