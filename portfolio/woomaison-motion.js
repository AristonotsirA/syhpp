// Offsets, motion and loop lengths from the Figma timelines.
const sequences = [
    { id: "196:90", duration: 4000, layers: [
        { id: "196:94", start: 0.025, end: 0.15, y: -20 },
        { id: "196:95", start: 0.1, end: 0.225, y: 24 },
        { id: "196:98", start: 0.4, end: 0.5, x: -30 },
        { id: "196:100", start: 0.45, end: 0.55, x: -30 },
        { id: "196:102", start: 0.5, end: 0.6, x: -30 },
        { id: "196:127", start: 0.175, end: 0.325, y: 30 },
        { id: "196:128", start: 0.25, end: 0.4, y: 30 },
    ] },
    { id: "414:2", duration: 4700, layers: [
        { id: "414:7", start: 0.04255, end: 0.15957, y: 40 },
        { id: "414:9", start: 0.17021, end: 0.28723, y: 40 },
        { id: "414:11", start: 0.29787, end: 0.41489, y: 40 },
        { id: "414:13", start: 0.44681, end: 0.57447, y: 30, scale: 0.9, scaleEasing: "cubic-bezier(0.45, 1.45, 0.8, 1)" },
    ] },
    { id: "196:104", duration: 4000, layers: [
        { id: "196:107", start: 0.025, end: 0.15, y: 24 },
        { id: "196:108", start: 0.0875, end: 0.2125, y: 24 },
        { id: "196:110", start: 0.2, end: 0.3, scale: 0.8 },
        { id: "196:112", start: 0.275, end: 0.35, x: -16 },
        { id: "196:113", start: 0.35, end: 0.45, scale: 0.8 },
        { id: "196:115", start: 0.425, end: 0.5, x: -16 },
        { id: "196:116", start: 0.5, end: 0.6, scale: 0.8 },
        { id: "196:118", start: 0.575, end: 0.65, x: -16 },
        { id: "196:119", start: 0.65, end: 0.75, scale: 0.8 },
    ] },
    { id: "414:48", duration: 6000, layers: [
        { id: "414:52", start: 0, end: 0.08333, y: 20 },
        { id: "414:87", start: 0.58333, end: 0.65 },
    ] },
    { id: "414:227", duration: 5000, layers: [
        { id: "414:228", start: 0, end: 0.1, y: 20 },
        { id: "414:229", start: 0.04, end: 0.14, y: 20 },
        { id: "414:233", start: 0.14, end: 0.28, y: 80 },
        { id: "414:241", start: 0.23, end: 0.37, y: 80 },
        { id: "414:249", start: 0.32, end: 0.46, y: 80 },
    ] },
];

const reviewSteps = [
    [0, "0건"], [11.458, "2,726건"], [12.917, "5,281건"], [14.375, "7,671건"],
    [15.833, "9,902건"], [17.292, "11,980건"], [18.75, "13,909건"], [20.208, "15,695건"],
    [21.667, "17,344건"], [23.125, "18,861건"], [24.583, "20,251건"], [26.042, "21,521건"],
    [27.5, "22,676건"], [28.958, "23,720건"], [30.417, "24,661건"], [31.875, "25,502건"],
    [33.333, "26,250건"], [34.792, "26,910건"], [36.25, "27,488건"], [37.708, "27,989건"],
    [39.167, "28,418건"], [40.625, "28,781건"], [42.083, "29,084건"], [43.542, "29,333건"],
    [45, "29,531건"], [46.458, "29,686건"], [47.917, "29,802건"], [49.375, "29,886건"],
    [50.833, "29,941건"], [52.292, "29,975건"], [53.75, "29,993건"], [55.208, "29,999건"],
    [56.667, "30,000건"],
];

function revealFrames(from, to, {start, end}, easing = "ease-out") {
    const frames = [
        { ...from, offset: start, easing },
        { ...to, offset: end },
        { ...to, offset: 1 },
    ];
    if (start > 0) frames.unshift({ ...from, offset: 0 });
    return frames;
}

function playSequence(panel, sequence) {
    const options = { duration: sequence.duration, iterations: Infinity };
    const startTime = document.timeline.currentTime;
    const animations = sequence.layers.flatMap(layer => {
        const node = panel.querySelector(`[data-node-id="${layer.id}"]`);
        const from = { opacity: 0 };
        const to = { opacity: 1 };

        if (layer.x || layer.y) {
            from.translate = `calc(${layer.x ?? 0} * var(--unit)) calc(${layer.y ?? 0} * var(--unit))`;
            to.translate = "0px 0px";
        }

        const tracks = [node.animate(revealFrames(from, to, layer), options)];
        if (layer.scale) {
            tracks.push(node.animate(revealFrames({scale: layer.scale}, {scale: 1}, layer, layer.scaleEasing), options));
        }
        for (const track of tracks) track.startTime = startTime;
        return tracks;
    });

    const count = panel.querySelector("[data-review-count]");
    let nextFrame;
    if (count) {
        function updateCount() {
            const progress = (animations[0].currentTime % sequence.duration) / sequence.duration * 100;
            const step = reviewSteps.findLast(([offset]) => progress >= offset);
            if (count.textContent !== step[1]) count.textContent = step[1];
            nextFrame = requestAnimationFrame(updateCount);
        }
        updateCount();
    }

    return () => {
        for (const animation of animations) animation.cancel();
        if (count) {
            cancelAnimationFrame(nextFrame);
            count.textContent = reviewSteps.at(-1)[1];
        }
    };
}

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const active = new Map();
const panels = new Map(sequences.map(sequence => [
    document.querySelector(`[data-node-id="${sequence.id}"]`),
    sequence,
]));
const visibilityThreshold = 0.25;
const observer = new IntersectionObserver(entries => {
    for (const {target, intersectionRatio} of entries) {
        if (!reducedMotion.matches && intersectionRatio >= visibilityThreshold) {
            if (!active.has(target)) active.set(target, playSequence(target, panels.get(target)));
        } else if (active.has(target)) {
            active.get(target)();
            active.delete(target);
        }
    }
}, { threshold: visibilityThreshold });

function updateMotionPreference() {
    observer.disconnect();
    for (const stop of active.values()) stop();
    active.clear();
    if (!reducedMotion.matches) {
        for (const panel of panels.keys()) observer.observe(panel);
    }
}

reducedMotion.addEventListener("change", updateMotionPreference);
updateMotionPreference();
