import { useEffect, useRef, useState } from "react";
import {
  NEXT_ROUND_DELAY_MS,
  advance,
  buildSweep,
  colorAt,
  toCss,
  channelDistance,
  pointsForDiff,
  timeOffSeconds,
  formatTimeOff,
  formatAverage,
} from "../../mobile/color.js";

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
  const lockedRef = useRef(false);
  const scoreRef = useRef(0);
  const highscoreRef = useRef(0);
  const timeoutRef = useRef(null);

  const applyRound = (sweep) => {
    sweepRef.current = sweep;
    distanceRef.current = 0;
    directionRef.current = 1;
    lockedRef.current = false;
    setBg(colorAt(sweep, 0));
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
        const next = advance(sweep, distanceRef.current, directionRef.current, dt);
        distanceRef.current = next.distance;
        directionRef.current = next.direction;
        setBg(colorAt(sweep, next.distance));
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

    const diff = channelDistance(colorAt(sweep, distanceRef.current), sweep.button);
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

    timeoutRef.current = setTimeout(() => applyRound(buildSweep()), NEXT_ROUND_DELAY_MS);
  };

  useEffect(() => {
    const onKey = (event) => {
      if (event.code !== "Space") {
        return;
      }
      event.preventDefault();
      if (event.repeat) {
        return;
      }
      onHit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="app-root" style={{ backgroundColor: toCss(bg) }}>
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
        style={{ backgroundColor: toCss(btn) }}
      >
        Hit the color!
      </button>
      <p className="hint">Press space when the background matches the button.</p>
    </div>
  );
}
