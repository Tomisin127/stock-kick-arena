import { describe, expect, it } from "vitest";
import { setup, step, PITCH, GOAL } from "@/lib/engine";
import { requireSuccessfulTransaction } from "@/lib/defi";
import { stockForTicker } from "@/lib/stocks";

describe("Pitch boundaries", () => {
  it.each(["top", "bottom"] as const)("keeps a fast-moving player inside the %s boundary", (side) => {
    const bodies = setup();
    const player = bodies[0]!;
    player.y = side === "top" ? PITCH.t + player.r : PITCH.b - player.r;
    player.vy = side === "top" ? -48 : 48;
    step(bodies);
    expect(player.y).toBeGreaterThanOrEqual(PITCH.t + player.r);
    expect(player.y).toBeLessThanOrEqual(PITCH.b - player.r);
    expect(Math.sign(player.vy)).toBe(side === "top" ? 1 : -1);
  });

  it("does not count a fast missed shot as a goal", () => {
    const bodies = setup();
    const ball = bodies[bodies.length - 1]!;
    ball.x = PITCH.l + ball.r + 10;
    ball.y = PITCH.t + ball.r;
    ball.vy = -48;
    expect(step(bodies)).toBeNull();
    expect(ball.y).toBe(PITCH.t + ball.r);
    expect(ball.vy).toBeGreaterThan(0);
  });

  it("still counts a shot inside the goal mouth", () => {
    const bodies = setup();
    const ball = bodies[bodies.length - 1]!;
    ball.x = (GOAL.x1 + GOAL.x2) / 2;
    ball.y = PITCH.t + ball.r;
    ball.vy = -48;
    expect(step(bodies)).toBe(0);
  });
});

describe("Payment confirmation", () => {
  it("rejects a reverted Base transaction", () => {
    expect(() => requireSuccessfulTransaction({ status: "reverted" })).toThrow("Transaction failed on Base");
  });
  it("accepts a confirmed successful Base transaction", () => {
    expect(() => requireSuccessfulTransaction({ status: "success" })).not.toThrow();
  });
});

describe("Online stock identity", () => {
  it("preserves the opponent's actual tokenized stock", () => {
    expect(stockForTicker("NVDAc")).toMatchObject({ ticker: "NVDAc", name: "NVIDIA" });
  });
  it("does not replace an unknown opponent ticker with Apple", () => {
    expect(stockForTicker("NEWc").ticker).toBe("NEWc");
  });
});