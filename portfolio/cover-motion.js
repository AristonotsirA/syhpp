const cover = document.querySelector(".cover");
const coverVideo = cover.querySelector(".cover-video");
const coverToggle = cover.querySelector(".cover-video-toggle");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let allowPlayback = !reduceMotion.matches;
let coverVisible = false;

function updateCoverToggle() {
    coverToggle.textContent = coverVideo.paused ? "영상 재생" : "영상 일시정지";
}

function syncCoverPlayback() {
    if (allowPlayback && coverVisible && !document.hidden) {
        coverVideo.play().catch(updateCoverToggle);
    } else {
        coverVideo.pause();
    }
}

coverVideo.addEventListener("play", updateCoverToggle);
coverVideo.addEventListener("pause", updateCoverToggle);
coverVideo.addEventListener("error", () => { coverToggle.hidden = true; });
coverToggle.addEventListener("click", () => {
    allowPlayback = coverVideo.paused;
    syncCoverPlayback();
});
document.addEventListener("visibilitychange", syncCoverPlayback);
reduceMotion.addEventListener("change", ({matches}) => {
    allowPlayback = !matches;
    syncCoverPlayback();
});

new IntersectionObserver(([entry]) => {
    coverVisible = entry.isIntersecting;
    syncCoverPlayback();
}).observe(cover);

coverToggle.hidden = false;
