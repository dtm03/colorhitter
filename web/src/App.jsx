import React, { useEffect, useRef, useState } from "react";
import {
  SPEED,
  buildSweep,
  colorAt,
  displayedColor,
  channelDistance,
  pointsForDiff,
  timeOffSeconds,
  formatTimeOff,
  formatAverage,
  textColorFor,
} from "../../mobile/color.js";

function css(rgb) {
  const [r, g, b] = rgb;
  return `rgb(${r}, ${g}, ${b})`;
}

function readHighscore() {
  const value = parseInt(localStorage.getItem("highscore"), 10);
  return Number.isFinite(value) ? value : 0;
}

function writeHighscore(value) {
  localStorage.setItem("highscore", String(value));
}

export default function App() {
  const [bg, setBg] = useState([0, 0, 0]);
  const [btn, setBtn] = useState([255, 255, 255]);
  const [score, setScore] = useState(0);
  const [highscore, setHighscore] = useState(0);
  const [lastPoints, setLastPoints] = useState(null);
  const [timeOff, setTimeOff] = useState(null);
  const [rounds, setRounds] = useState(0);
  const [locked, setLocked] = useState(false);

  const sweepRef = useRef(null);
  const distanceRef = useRef(0);
  const directionRef = useRef(1);
  const colorRef = useRef([0, 0, 0]);
  const lockedRef = useRef(false);
  const scoreRef = useRef(0);
  const highscoreRef = useRef(0);
  const timeoutRef = useRef(null);
  const onHitRef = useRef(() => {});

  const applyRound = (sweep) => {
    const initial = displayedColor(colorAt(sweep, 0));
    sweepRef.current = sweep;
    distanceRef.current = 0;
    directionRef.current = 1;
    colorRef.current = initial;
    lockedRef.current = false;
    setBg(initial);
    setBtn(sweep.button);
    setLocked(false);
  };

  useEffect(() => {
    const stored = readHighscore();
    highscoreRef.current = stored;
    setHighscore(stored);
    applyRound(buildSweep());

    let last = performance.now();
    let frame = 0;
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const sweep = sweepRef.current;
      if (sweep && !lockedRef.current) {
        let distance = distanceRef.current + directionRef.current * SPEED * dt;
        if (distance >= sweep.length) {
          distance = sweep.length;
          directionRef.current = -1;
        } else if (distance <= 0) {
          distance = 0;
          directionRef.current = 1;
        }
        distanceRef.current = distance;
        const next = displayedColor(colorAt(sweep, distance));
        colorRef.current = next;
        setBg(next);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeoutRef.current);
    };
  }, []);

  const onHit = () => {
    const sweep = sweepRef.current;
    if (!sweep || lockedRef.current) {
      return;
    }
    lockedRef.current = true;
    setLocked(true);

    const diff = channelDistance(colorRef.current, sweep.button);
    const gained = pointsForDiff(diff);
    setLastPoints(gained);
    setTimeOff(timeOffSeconds(distanceRef.current, sweep.approach));
    setRounds((count) => count + 1);

    scoreRef.current += gained;
    setScore(scoreRef.current);
    if (scoreRef.current > highscoreRef.current) {
      highscoreRef.current = scoreRef.current;
      setHighscore(scoreRef.current);
      writeHighscore(scoreRef.current);
    }

    timeoutRef.current = setTimeout(() => applyRound(buildSweep()), 900);
  };
  onHitRef.current = onHit;

  useEffect(() => {
    const onKey = (event) => {
      if (event.code !== "Space") {
        return;
      }
      event.preventDefault();
      if (event.repeat) {
        return;
      }
      onHitRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const ink = textColorFor(bg);
  const buttonInk = textColorFor(btn);

  return (
    <div className="app-root" style={{ backgroundColor: css(bg), color: ink }}>
      <div className="readout">
        <div className="score">Score: {score}</div>
        <div className="highscore">Highscore: {highscore}</div>
        <div className="last-points">{lastPoints === null ? "\u00a0" : `+${lastPoints}`}</div>
        <div className="detail">{timeOff === null ? "\u00a0" : formatTimeOff(timeOff)}</div>
        <div className="detail">{rounds === 0 ? "\u00a0" : formatAverage(score, rounds)}</div>
      </div>
      <button
        type="button"
        className="hit-btn"
        onClick={onHit}
        disabled={locked}
        style={{
          backgroundColor: css(btn),
          color: buttonInk,
          borderColor: buttonInk,
        }}
      >
        Hit the color!
      </button>
      <p className="hint">Press space when the background matches the button.</p>
    </div>
  );
}
