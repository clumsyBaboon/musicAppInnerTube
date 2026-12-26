const list = [
    {
        name: "photo1",
        pos: -4,
        needChange: true
    },
    {
        name: "photo2",
        pos: -3,
        needChange: true
    },
    {
        name: "photo3",
        pos: -2,
        needChange: true
    },
    {
        name: "photo4",
        pos: -1,
        needChange: true
    },
    {
        name: "photo5",
        pos: 0,
        needChange: true
    },
    {
        name: "photo6",
        pos: 1,
        needChange: true
    },
    {
        name: "photo7",
        pos: 2,
        needChange: true
    },
    {
        name: "photo8",
        pos: 3,
        needChange: true
    },
    {
        name: "photo9",
        pos: 4,
        needChange: true
    },
]

let playlistId;
let playingNumber;

let isCursorDragging = false;
let videoDuration;

let lastQueue = [];

let lyrics_type = null;
let lyrics_list = null;
let last = null;
let openedLyrics = false;

function loop(times) {
    list.forEach(element => {
        element.pos += times;
        if (element.pos >= 5 || element.pos <= -5) {
            element.pos = element.pos * -1 + times;
            element.needChange = true;
            document.querySelector(`#${element.name}`).style.backgroundImage = "var(--default-album-photo)";
        }
        document.querySelector(`#${element.name}`).className = `album-photo pos${element.pos}`;
    })
}

function loop_from_site(value) {
    for (const element of list) if (element.name == `photo${value}` && !element.needChange && element.pos != 0) {
        window.electronAPI.goTo(element.pos);
        return;
    }
}

function command_next() { window.electronAPI.next() }

function command_prev() { window.electronAPI.prev() }

function command_play_pause() { window.electronAPI.playPause() }

function secToMin(sec) {
    const minutes = Math.floor(sec / 60);
    const seconds = Math.floor(sec) % 60;
    const paddedSeconds = String(seconds).padStart(2, "0");
    return `${minutes}:${paddedSeconds}`;
}

window.addEventListener("load", async () => {
    const tempQueue = await window.electronAPI.requireQueue();
    if (!tempQueue.queue.length) return;
    playingNumber = tempQueue.nowPlaying;
    newQueueCF(tempQueue);
})

function mapImgHref(link) {
    const baseStr = link.split("=")[0];
    return `${baseStr}=s544`;
}

function newQueueCF(tempQueue) {
    list.forEach(element => {
        if (playingNumber + element.pos >= 0 && playingNumber + element.pos < tempQueue.queue.length) {
            const thumbnails = mapImgHref(tempQueue.queue[playingNumber + element.pos].imgHref);
            document.querySelector(`#${element.name}`).style.backgroundImage = `url(${thumbnails})`;
            element.needChange = false;
        } else {
            document.querySelector(`#${element.name}`).style.backgroundImage = "var(--default-album-photo)";
            element.needChange = true;
        }
    })
    lastQueue = tempQueue.queue;
}

window.electronAPI.onStateUpdate(data => {
    updateScreen(data);
});

async function updateScreen(data) {
    if (!lastQueue.length) {
        const tempQueue = await window.electronAPI.requireQueue();
        if (!tempQueue.queue.length) return;
        newQueueCF(tempQueue);
    }
    if (playingNumber == undefined) playingNumber = data.nowPlaying;
    const playingNumberTemp = data.nowPlaying;

    if (playingNumber - playingNumberTemp != 0) loop(playingNumber - playingNumberTemp);
    list.forEach(element => {
        if (element.needChange) {
            if (playingNumberTemp + element.pos >= 0 && playingNumberTemp + element.pos < lastQueue.length) {
                const thumbnails = mapImgHref(lastQueue[playingNumberTemp + element.pos].imgHref);
                document.querySelector(`#${element.name}`).style.backgroundImage = `url(${thumbnails})`;
                element.needChange = false;
            } else {
                document.querySelector(`#${element.name}`).style.backgroundImage = "var(--default-album-photo)";
                element.needChange = true;
            }
        }
    })
    playingNumber = playingNumberTemp;
}