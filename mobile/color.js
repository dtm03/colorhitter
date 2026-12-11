function randomChannel() {
    return Math.floor(Math.random() * 256);
}

function randomRgb() {
    return [randomChannel(), randomChannel(), randomChannel()];
}

function channelDistance(a, b) {
    return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
}

function farFrom(target) {
    for (let attempt = 0; attempt < 60; attempt++) {
        const color = randomRgb();
        if (channelDistance(color, target) >= 400) {
            return color;
        }
    }
    return target.map((channel) => (channel < 128 ? 255 : 0));
}

// A round travels from a far color, through the button color, out to another
// far color, then reverses. The button color is the point the player is timing.
function buildSweep() {
    const button = randomRgb();
    const from = farFrom(button);
    let away = farFrom(button);
    for (let attempt = 0; attempt < 10 && channelDistance(away, from) < 80; attempt++) {
        away = farFrom(button);
    }
    const approach = channelDistance(from, button);
    const depart = Math.max(channelDistance(button, away), 1);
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
    if (t <= 0) {
        return a.slice();
    }
    if (t >= 1) {
        return b.slice();
    }
    return a.map((channel, index) => channel + (b[index] - channel) * t);
}

function colorAt(sweep, distance) {
    if (distance <= sweep.approach) {
        const t = sweep.approach === 0 ? 1 : distance / sweep.approach;
        return lerpRgb(sweep.from, sweep.button, t);
    }
    const t = sweep.depart === 0 ? 1 : (distance - sweep.approach) / sweep.depart;
    return lerpRgb(sweep.button, sweep.away, t);
}

function displayedColor(rgb) {
    return rgb.map((channel) => Math.max(0, Math.min(255, Math.round(channel))));
}

const SPEED = 130;

function pointsForDiff(diff) {
    // Perfect match is 1000. A small miss stays close to that, then points fall away.
    return Math.max(0, Math.round(1000 * Math.exp(-Math.pow(diff / 80, 2))));
}

function timeOffSeconds(distance, approach) {
    return Math.abs(distance - approach) / SPEED;
}

function formatTimeOff(seconds) {
    return `${seconds.toFixed(2)}s off`;
}

function formatAverage(score, rounds) {
    const average = score / rounds;
    const text = Number.isInteger(average) ? String(average) : average.toFixed(1);
    return `Avg: ${text}`;
}

function textColorFor(rgb) {
    const [r, g, b] = displayedColor(rgb).map((channel) => channel / 255);
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return luminance > 0.55 ? '#111111' : '#ffffff';
}

export {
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
};
