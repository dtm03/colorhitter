const SPEED = 130;
const MIN_BUTTON_DISTANCE = 400;
const MIN_ENDPOINT_DISTANCE = 80;
const MAX_POINTS = 1000;
const POINTS_FALLOFF = 80;

export const NEXT_ROUND_DELAY_MS = 900;

function randomChannel() {
    return Math.floor(Math.random() * 256);
}

function randomRgb() {
    return [randomChannel(), randomChannel(), randomChannel()];
}

export function channelDistance(a, b) {
    return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
}

function farFrom(target) {
    for (let attempt = 0; attempt < 60; attempt++) {
        const color = randomRgb();
        if (channelDistance(color, target) >= MIN_BUTTON_DISTANCE) {
            return color;
        }
    }
    return target.map((channel) => (channel < 128 ? 255 : 0));
}

export function buildSweep() {
    const button = randomRgb();
    const from = farFrom(button);
    let away = farFrom(button);
    for (let attempt = 0; attempt < 10 && channelDistance(away, from) < MIN_ENDPOINT_DISTANCE; attempt++) {
        away = farFrom(button);
    }
    const approach = channelDistance(from, button);
    const depart = channelDistance(button, away);
    return {
        button,
        from,
        away,
        approach,
        depart,
        length: approach + depart,
    };
}

function lerpRgb(a, b, t) {
    return a.map((channel, index) => Math.round(channel + (b[index] - channel) * t));
}

export function colorAt(sweep, distance) {
    if (distance <= sweep.approach) {
        return lerpRgb(sweep.from, sweep.button, distance / sweep.approach);
    }
    return lerpRgb(sweep.button, sweep.away, (distance - sweep.approach) / sweep.depart);
}

export function toCss([r, g, b]) {
    return `rgb(${r}, ${g}, ${b})`;
}

export function advance(sweep, distance, direction, seconds) {
    const next = distance + direction * SPEED * seconds;
    if (next >= sweep.length) {
        return { distance: sweep.length, direction: -1 };
    }
    if (next <= 0) {
        return { distance: 0, direction: 1 };
    }
    return { distance: next, direction };
}

export function pointsForDiff(diff) {
    return Math.round(MAX_POINTS * Math.exp(-((diff / POINTS_FALLOFF) ** 2)));
}

export function timeOffSeconds(distance, approach) {
    return Math.abs(distance - approach) / SPEED;
}

export function formatTimeOff(seconds) {
    return `${seconds.toFixed(2)}s off`;
}

export function formatAverage(score, rounds) {
    const average = score / rounds;
    const text = Number.isInteger(average) ? String(average) : average.toFixed(1);
    return `Avg: ${text}`;
}
