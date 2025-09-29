class Car {
  constructor(x, y, width, height, controlType = "KEYS", color = "#2ec4b6", sensorCount = 5, sensorLength = 150, sensorFov = Math.PI / 2) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;

    // Kinematics / physics-ish params (tuned for a nice feel)
    this.speed = 0;
    this.acceleration = 0.2;
    this.maxSpeed = 3.0;
    this.friction = 0.05;
    this.angle = 0; // radians; 0 means pointing "up" on screen

    this.color = color;

    this.controls = new Controls(controlType);
    this.sensor = new Sensor(this, sensorCount, sensorLength, sensorFov);

    // Neural network brain for AI
    this.useBrain = controlType === "AI";
    if (this.useBrain) {
      // Two outputs: [left, right]; forward always true, reverse false
      this.brain = new NeuralNetwork([this.sensor.rayCount, 6, 2]);
    }

    this.damaged = false;
    this.polygon = this.#createPolygon();
  }

  update(roadBorders, traffic = []) {
    if (!this.damaged) {
      this.#move();
      this.polygon = this.#createPolygon();
      this.damaged = this.#assessDamage(roadBorders, traffic);
    }
    if (this.sensor) this.sensor.update(roadBorders, traffic);

    if (this.useBrain && this.sensor) {
      // Convert sensor readings to normalized inputs [0..1]
      const offsets = this.sensor.readings.map((r) => (r ? 1 - r.offset : 0));
      const outputs = NeuralNetwork.feedForward(offsets, this.brain);

      // AI policy for Step 5: always move forward, never reverse; NN controls only steering
      this.controls.forward = true;
      this.controls.reverse = false;
      this.controls.left = !!outputs[0];
      this.controls.right = !!outputs[1];
      // If both turn signals are on, cancel them to go straight
      if (this.controls.left && this.controls.right) {
        this.controls.left = false;
        this.controls.right = false;
      }
    }
  }

  #createPolygon() {
    const points = [];
    const rad = Math.hypot(this.width, this.height) / 2;
    const alpha = Math.atan2(this.width, this.height);

    // Front-left
    points.push({
      x: this.x - Math.sin(this.angle - alpha) * rad,
      y: this.y - Math.cos(this.angle - alpha) * rad,
    });
    // Front-right
    points.push({
      x: this.x - Math.sin(this.angle + alpha) * rad,
      y: this.y - Math.cos(this.angle + alpha) * rad,
    });
    // Rear-right
    points.push({
      x: this.x - Math.sin(this.angle - alpha + Math.PI) * rad,
      y: this.y - Math.cos(this.angle - alpha + Math.PI) * rad,
    });
    // Rear-left
    points.push({
      x: this.x - Math.sin(this.angle + alpha + Math.PI) * rad,
      y: this.y - Math.cos(this.angle + alpha + Math.PI) * rad,
    });
    return points;
  }

  #assessDamage(roadBorders, traffic) {
    // Against road borders
    for (let i = 0; i < this.polygon.length; i++) {
      const A = this.polygon[i];
      const B = this.polygon[(i + 1) % this.polygon.length];
      for (const border of roadBorders) {
        const C = border[0];
        const D = border[1];
        if (getIntersection(A, B, C, D)) {
          return true;
        }
      }
    }
    // Against traffic cars
    for (const t of traffic) {
      if (polysIntersect(this.polygon, t.polygon)) {
        return true;
      }
    }
    return false;
  }

  #move() {
    // Throttle/brake
    if (this.controls.forward) {
      this.speed += this.acceleration;
    }
    if (this.controls.reverse) {
      this.speed -= this.acceleration;
    }

    // Clamp speed
    if (this.speed > this.maxSpeed) this.speed = this.maxSpeed;
    if (this.speed < -this.maxSpeed * 0.5) this.speed = -this.maxSpeed * 0.5; // slower reverse

    // Friction — gently pull speed toward 0 when no input
    if (this.speed > 0) {
      this.speed -= this.friction;
      if (this.speed < 0) this.speed = 0;
    }
    if (this.speed < 0) {
      this.speed += this.friction;
      if (this.speed > 0) this.speed = 0;
    }

    // Steering — only makes sense when moving; reverse flips steering
    if (this.speed !== 0) {
      const flip = this.speed > 0 ? 1 : -1;
      if (this.controls.left) this.angle += 0.03 * flip;
      if (this.controls.right) this.angle -= 0.03 * flip;
    }

    // Translate position along the car's heading
    this.x -= Math.sin(this.angle) * this.speed;
    this.y -= Math.cos(this.angle) * this.speed; // angle 0 moves up (y decreases)
  }

  draw(ctx) {
    // Car body as polygon (lets us visualize exact shape for collisions)
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#0b7285";
    ctx.fillStyle = this.damaged ? "#495057" : this.color;

    ctx.beginPath();
    ctx.moveTo(this.polygon[0].x, this.polygon[0].y);
    for (let i = 1; i < this.polygon.length; i++) {
      ctx.lineTo(this.polygon[i].x, this.polygon[i].y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Small direction marker from center to front midpoint
    const frontMid = {
      x: (this.polygon[0].x + this.polygon[1].x) / 2,
      y: (this.polygon[0].y + this.polygon[1].y) / 2,
    };
    ctx.strokeStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(frontMid.x, frontMid.y);
    ctx.stroke();

    // Draw sensors on top of the car
    if (this.sensor) {
      this.sensor.draw(ctx);
    }
  }
}
