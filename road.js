class Road {
  constructor(x, width, laneCount = 3) {
    this.x = x;
    this.width = width;
    this.laneCount = laneCount;

    this.left = x - width / 2;
    this.right = x + width / 2;

    const infinity = 1000000;
    this.top = -infinity;
    this.bottom = infinity;

    // Borders as line segments [A, B]
    this.borders = [
      [ { x: this.left, y: this.top }, { x: this.left, y: this.bottom } ],
      [ { x: this.right, y: this.top }, { x: this.right, y: this.bottom } ],
    ];
  }

  getLaneCenter(laneIndex) {
    const laneWidth = this.width / this.laneCount;
    return this.left + laneWidth / 2 + Math.min(laneIndex, this.laneCount - 1) * laneWidth;
  }

  draw(ctx) {
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#dee2e6"; // border color

    // Draw borders
    for (const [A, B] of this.borders) {
      ctx.beginPath();
      ctx.moveTo(A.x, A.y);
      ctx.lineTo(B.x, B.y);
      ctx.stroke();
    }

    // Lane separators (dashed)
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#868e96";
    ctx.setLineDash([20, 20]);
    for (let i = 1; i < this.laneCount; i++) {
      const x = this.left + (this.width * i) / this.laneCount;
      ctx.beginPath();
      ctx.moveTo(x, this.top);
      ctx.lineTo(x, this.bottom);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
}
