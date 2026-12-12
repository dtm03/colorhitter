import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import styles from './styles';
import { readHighscore, writeHighscore } from './functions';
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
} from './color';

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
        let alive = true;
        readHighscore().then((value) => {
            if (!alive || value <= highscoreRef.current) {
                return;
            }
            highscoreRef.current = value;
            setHighscore(value);
            writeHighscore(value);
        });
        applyRound(buildSweep());

        let last = Date.now();
        let frame = 0;
        const tick = () => {
            const now = Date.now();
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
            alive = false;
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

    return (
        <View style={[styles.container, { backgroundColor: toCss(bg) }]}>
            <View style={styles.readout}>
                <Text style={styles.score}>Score: {score}</Text>
                <Text style={styles.highScore}>Highscore: {highscore}</Text>
                <Text style={styles.lastPoints}>
                    {lastPoints === null ? ' ' : `+${lastPoints}`}
                </Text>
                <Text style={styles.detail}>
                    {timeOff === null ? ' ' : formatTimeOff(timeOff)}
                </Text>
                <Text style={styles.detail}>
                    {rounds === 0 ? ' ' : formatAverage(score, rounds)}
                </Text>
            </View>
            <Pressable
                onPress={onHit}
                disabled={locked}
                style={[styles.button, { backgroundColor: toCss(btn) }]}
            >
                <Text style={styles.buttonText}>Hit the color!</Text>
            </Pressable>
        </View>
    );
}
