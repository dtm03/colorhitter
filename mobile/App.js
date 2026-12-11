import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import styles from './styles';
import { readHighscore, writeHighscore } from './functions';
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
} from './color';

function css(rgb) {
    const [r, g, b] = rgb;
    return `rgb(${r}, ${g}, ${b})`;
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
        let alive = true;
        readHighscore().then((value) => {
            if (!alive) {
                return;
            }
            highscoreRef.current = value;
            setHighscore(value);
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

    const ink = textColorFor(bg);
    const buttonInk = textColorFor(btn);

    return (
        <View style={[styles.container, { backgroundColor: css(bg) }]}>
            <View style={styles.readout}>
                <Text style={[styles.score, { color: ink }]}>Score: {score}</Text>
                <Text style={[styles.highScore, { color: ink }]}>Highscore: {highscore}</Text>
                <Text style={[styles.lastPoints, { color: ink }]}>
                    {lastPoints === null ? ' ' : `+${lastPoints}`}
                </Text>
                <Text style={[styles.detail, { color: ink }]}>
                    {timeOff === null ? ' ' : formatTimeOff(timeOff)}
                </Text>
                <Text style={[styles.detail, { color: ink }]}>
                    {rounds === 0 ? ' ' : formatAverage(score, rounds)}
                </Text>
            </View>
            <Pressable onPress={onHit} disabled={locked}>
                <View style={[styles.button, { backgroundColor: css(btn), borderColor: buttonInk }]}>
                    <Text style={[styles.buttonText, { color: buttonInk }]}>Hit the color!</Text>
                </View>
            </Pressable>
        </View>
    );
}
