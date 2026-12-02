const cover = document.querySelector(".cover");
const coverVideo = cover.querySelector(".cover-video");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let coverVisible = false;

function syncCoverPlayback() {
    if (coverVisible && !document.hidden && !reduceMotion.matches) {
        coverVideo.play().catch(() => {
            // The poster stays visible if playback is unavailable.
        });
    } else {
        coverVideo.pause();
    }
}

document.addEventListener("visibilitychange", syncCoverPlayback);
reduceMotion.addEventListener("change", syncCoverPlayback);

new IntersectionObserver(([entry]) => {
    coverVisible = entry.isIntersecting;
    syncCoverPlayback();
}).observe(cover);
