/**
 * Snow and, at midnight, the New Year fireworks.
 * Stands still for people who prefer less motion. Slow devices get no snow at all.
 */
import { reducedMotion } from "./dom.ts";

type Mode = "snow" | "fireworks";
interface Flake {
  x: number;
  y: number;
  size: number;
  speed: number;
  phase: number;
}
interface Spark {
  x: number;
  y: number;
  dx: number;
  dy: number;
  life: number;
  color: string;
}
/** Milliseconds between two pictures. Above this, the animation also slows down the game. */
const SLOW = 45;
const COLORS = ["#f2c14e", "#e07a5f", "#b58ad0", "#f3edfb", "#7fb89a"];

export class Sky {
  readonly #canvas: HTMLCanvasElement;
  readonly #ctx: CanvasRenderingContext2D;
  readonly #onBang: () => void;
  #mode: Mode = "snow";
  #flakes: Flake[] = [];
  #sparks: Spark[] = [];
  #last = 0;
  #nextBang = 0;
  #slowFrames = 0;

  constructor(canvas: HTMLCanvasElement, onBang: () => void) {
    this.#canvas = canvas;
    this.#ctx = canvas.getContext("2d")!;
    this.#onBang = onBang;
    addEventListener("resize", () => this.#resize());
    matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", () => this.#start());
    this.#resize();
    this.#start();
  }

  show(mode: Mode): void {
    this.#mode = mode;
    this.#nextBang = 0;
    if (this.#quiet) this.#still();
  }

  #resize(): void {
    // Snow does not need the sharpness of a phone screen, and more pixels make slow phones stutter.
    this.#canvas.width = innerWidth;
    this.#canvas.height = innerHeight;
    this.#flakes = Array.from({ length: Math.min(90, Math.round(innerWidth / 11)) }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      size: 1 + Math.random() * 2.6,
      speed: 14 + Math.random() * 34,
      phase: Math.random() * 7,
    }));
    if (this.#quiet) this.#still();
  }

  get #slow(): boolean {
    return this.#slowFrames > 20;
  }
  get #quiet(): boolean {
    return reducedMotion() || this.#slow;
  }

  #start(): void {
    if (this.#quiet) {
      this.#still();
      return;
    }
    this.#last = performance.now();
    requestAnimationFrame(this.#frame);
  }

  /** One quiet picture instead of an animation. */
  #still(): void {
    this.#ctx.clearRect(0, 0, innerWidth, innerHeight);
    if (!this.#slow) this.#drawSnow();
    this.#sparks = [];
    if (this.#mode !== "fireworks") return;
    this.#bang(innerWidth * 0.2, innerHeight * 0.2);
    this.#bang(innerWidth * 0.55, innerHeight * 0.12);
    this.#bang(innerWidth * 0.84, innerHeight * 0.26);
    for (const spark of this.#sparks) {
      spark.x += spark.dx * 0.6;
      spark.y += spark.dy * 0.6;
    }
    this.#drawSparks();
  }

  readonly #frame = (now: number): void => {
    this.#slowFrames = Math.max(0, this.#slowFrames + (now - this.#last > SLOW ? 1 : -1));
    if (this.#quiet) {
      this.#still();
      return;
    }
    // Browsers pause hidden pages. The limit prevents a jump when the player returns.
    const seconds = Math.min(0.05, (now - this.#last) / 1000);
    this.#last = now;
    this.#ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const flake of this.#flakes) {
      flake.y += flake.speed * seconds;
      flake.x += Math.sin(now / 1600 + flake.phase) * 9 * seconds;
      if (flake.y > innerHeight + 4) {
        flake.y = -4;
        flake.x = Math.random() * innerWidth;
      }
    }
    this.#drawSnow();
    if (this.#mode === "fireworks" && now > this.#nextBang) {
      this.#nextBang = now + 550 + Math.random() * 700;
      this.#bang(
        innerWidth * (0.1 + Math.random() * 0.8),
        innerHeight * (0.08 + Math.random() * 0.34),
      );
      this.#onBang();
    }
    for (const spark of this.#sparks) {
      spark.x += spark.dx * seconds;
      spark.y += spark.dy * seconds;
      spark.dy += 46 * seconds;
      spark.life -= seconds * 0.62;
    }
    this.#sparks = this.#sparks.filter((spark) => spark.life > 0);
    this.#drawSparks();
    requestAnimationFrame(this.#frame);
  };

  #bang(x: number, y: number): void {
    const color = COLORS[Math.floor(Math.random() * COLORS.length)]!;
    const size = 60 + Math.random() * 70;
    for (let i = 0; i < 46; i++) {
      const angle = (i / 46) * Math.PI * 2;
      const speed = size * (i % 2 ? 1 : 0.62);
      this.#sparks.push({
        x,
        y,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed,
        life: 1,
        color: i % 2 ? color : "#fbf0da",
      });
    }
  }

  #drawSnow(): void {
    this.#ctx.fillStyle = "rgba(243, 237, 251, .75)";
    for (const { x, y, size } of this.#flakes) this.#dot(x, y, size);
  }

  #drawSparks(): void {
    for (const { x, y, life, color } of this.#sparks) {
      this.#ctx.globalAlpha = Math.max(0, life);
      this.#ctx.fillStyle = color;
      this.#dot(x, y, 2.6);
    }
    this.#ctx.globalAlpha = 1;
  }

  #dot(x: number, y: number, size: number): void {
    this.#ctx.beginPath();
    this.#ctx.arc(x, y, size, 0, Math.PI * 2);
    this.#ctx.fill();
  }
}
