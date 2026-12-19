const audio = document.querySelector("#audio");

let title;
let artist;
let imgHref;
let duration = 0;
let volume = 0;

let isNowPlaying = false;
let isActive = false;

let stateInterval;

let lastCurrentTime = 0;

let fadeInt = null;

function pauseFade() {
    if (fadeInt) cancelAnimationFrame(fadeInt);
    const startVolume = audio.volume;
    const step = 0.01;
    let t = 0;
    function tick() {
        t = Math.min(t + step, 1);
        audio.volume = startVolume * (1 - t) * (1 - t);
        if (t < 1) fadeInt = requestAnimationFrame(tick);
        else {
            audio.pause();
            audio.volume = volume;
            fadeInt = null;
        }
    }
    fadeInt = requestAnimationFrame(tick);
}
function playFade() {
    if (fadeInt) cancelAnimationFrame(fadeInt);
    const step = 0.01;
    let t = 0;
    audio.volume = 0;
    audio.play();
    function tick() {
        t = Math.min(t + step, 1);
        audio.volume = volume * t * t;
        if (t < 1) fadeInt = requestAnimationFrame(tick);
        else {
            audio.volume = volume;
            fadeInt = null;
        }
    }
    fadeInt = requestAnimationFrame(tick);
}

function sendState() {
    const data = {
        currentTime: lastCurrentTime,
        duration,
        title,
        artist,
        imgHref,
        isNowPlaying
    }
    window.electronAPI.sendState(data);
}

window.electronAPI.onStartSong(data => {
    console.log(data);
    const audioPath = `file://${data.filePath}`;
    isActive = true;
    title = data.title;
    artist = data.author;
    duration = data.duration;
    imgHref = data.imgHref;
    stateInterval = setInterval(() => {
        if (!isActive) {
            clearInterval(stateInterval);
            stateInterval = null;
        }
        sendState();
    }, 2000)

    audio.src = audioPath;
    audio.load();

    if ("mediaSession" in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
            title: data.title,
            artist: data.author,
            artwork: [{ src: data.imgHref }]
        })
    }

    if (!isNowPlaying) {
        playFade();
        isNowPlaying = true;
    } else audio.play();
})

window.electronAPI.onPlayPause(() => {
    if (!isActive) return
    if (isNowPlaying) pauseFade();
    else playFade();
    isNowPlaying = !isNowPlaying;
    sendState();
})

window.electronAPI.onSetVolume(data => {
    if (data.isVolumeOn) {
        audio.volume = data.value / 100;
        volume = data.value / 100;
    } else {
        audio.volume = 0;
        volume = 0;
    }
})

window.electronAPI.onSeekTo(data => {
    audio.currentTime = data;
})

if ("mediaSession" in navigator) {
    navigator.mediaSession.setActionHandler("pause", () => {
        isNowPlaying = false;
        pauseFade();
        console.log("pause");
    })
    navigator.mediaSession.setActionHandler("play", () => {
        isNowPlaying = true;
        playFade()
        console.log("play");
    })
    navigator.mediaSession.setActionHandler("previoustrack", () => {
        window.electronAPI.prev();
    })
    navigator.mediaSession.setActionHandler("nexttrack", () => {
        window.electronAPI.next();
    })
}

audio.addEventListener("timeupdate", () => {
    if (!isActive) return;
    lastCurrentTime = audio.currentTime;
    sendState();
})

audio.addEventListener("ended", () => {
    isNowPlaying = false;
    window.electronAPI.ended();
    sendState();
})