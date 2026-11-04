import React, { useEffect, useRef, useState } from "react";

/* Utility helpers */
function randColor() {
  return {
    r: Math.random() * 255,
    g: Math.random() * 255,
    b: Math.random() * 255,
  };
}
function intRandColor() {
  return {
    r: Math.floor(Math.random() * 256),
    g: Math.floor(Math.random() * 256),
    b: Math.floor(Math.random() * 256),
  };
}
function rgbToCss(c) {
  return `rgb(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)})`;
}
function colorDistance(a, b) {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}
function readableTextColor(c) {
  const lum = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
  return lum > 140 ? "black" : "white";
}

/* Game component */
export default function App() {
  const [buttonColor, setButtonColor] = useState(intRandColor());

  const [running, setRunning] = useState(true);
  const [lastScore, setLastScore] = useState(null);
  const [totalScore, setTotalScore] = useState(0);
  const [round, setRound] = useState(1);

  const bgRef = useRef(randColor());
  const rafRef = useRef(null);
  const runningRef = useRef(running);
  runningRef.current = running;

  const holdRef = useRef({ active: false, expiresAt: 0 });

  const SPEED = 1.5; // approach speed (faster)
  const HOLD_MS = 2; // shorter hold period
  const EPSILON_PER_CHANNEL = 0.5; // rounding threshold to decide equality
  const MIN_BG_DISTANCE_AFTER_HOLD = 110; // ensure new bg is far from button

  useEffect(() => {
    document.body.style.backgroundColor = rgbToCss(bgRef.current);
    return () => {};
  }, []);

  useEffect(() => {
    let last = performance.now();

    function step(now) {
      const dt = Math.max(0, (now - last) / 1000);
      last = now;

      rafRef.current = requestAnimationFrame(step);

      if (!runningRef.current) return;

      if (holdRef.current.active) {
        if (now >= holdRef.current.expiresAt) {
          let tries = 0;
          let newBg;
          do {
            newBg = randColor();
            tries++;
          } while (
            colorDistance(newBg, buttonColor) < MIN_BG_DISTANCE_AFTER_HOLD &&
            tries < 30
          );
          bgRef.current = newBg;
          document.body.style.backgroundColor = rgbToCss(bgRef.current);
          holdRef.current.active = false;
        } else {
          return;
        }
      }

      const alpha = 1 - Math.exp(-SPEED * dt);
      const current = bgRef.current;
      const target = buttonColor;
      current.r += (target.r - current.r) * alpha;
      current.g += (target.g - current.g) * alpha;
      current.b += (target.b - current.b) * alpha;

      document.body.style.backgroundColor = rgbToCss(current);

      const roundedMatch =
        Math.abs(Math.round(current.r) - target.r) <= EPSILON_PER_CHANNEL &&
        Math.abs(Math.round(current.g) - target.g) <= EPSILON_PER_CHANNEL &&
        Math.abs(Math.round(current.b) - target.b) <= EPSILON_PER_CHANNEL;

      if (roundedMatch) {
        bgRef.current = { r: target.r, g: target.g, b: target.b };
        document.body.style.backgroundColor = rgbToCss(bgRef.current);
        holdRef.current.active = true;
        holdRef.current.expiresAt = now + HOLD_MS;
      }
    }

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [buttonColor]);

  function handleHit() {
    if (!running) return;

    const visibleBg = {
      r: Math.round(bgRef.current.r),
      g: Math.round(bgRef.current.g),
      b: Math.round(bgRef.current.b),
    };
    const dist = colorDistance(visibleBg, buttonColor);
    const maxDist = Math.sqrt(255 * 255 * 3);
    const closeness = Math.max(0, 1 - dist / maxDist);

    const points = Math.round(Math.max(0, Math.pow(closeness, 5) * 100));
    setLastScore(points);
    setTotalScore((p) => p + points);

    setTimeout(() => {
      nextRound();
    }, 300);
  }

  function nextRound() {
    const newColor = intRandColor();
    setButtonColor(newColor);
    let newBg = randColor();
    let tries = 0;
    while (
      colorDistance(newBg, newColor) < MIN_BG_DISTANCE_AFTER_HOLD &&
      tries < 30
    ) {
      newBg = randColor();
      tries++;
    }
    bgRef.current = newBg;
    document.body.style.backgroundColor = rgbToCss(bgRef.current);
    setRunning(true);
    setRound((r) => r + 1);
  }

  return (
    <div className="app-root">
      <div className="ui">
        <h1 className="title">Color Hitter</h1>

        <div className="scoreboard">
          <div>Round: {round}</div>
          <div>Total: {totalScore}</div>
          <div>Last: {lastScore === null ? "-" : lastScore}</div>
        </div>

        <div className="center-area">
          <button
            className="hit-btn"
            onClick={handleHit}
            style={{
              background: `rgb(${buttonColor.r}, ${buttonColor.g}, ${buttonColor.b})`,
              color: readableTextColor(buttonColor),
            }}
          >
            HIT
          </button>
        </div>

        <div className="controls">
          <button
            className="small"
            onClick={() => {
              setButtonColor(intRandColor());
            }}
          >
            Randomize Target
          </button>
        </div>

        <p className="legend">
          The background chases the button color then jumps to a new color and
          chases again.
        </p>
      </div>
    </div>
  );
}
