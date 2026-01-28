function formatTime(seconds) {
    if (!isFinite(seconds) || isNaN(seconds)) return '--:--';

    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);

    return h
        ? `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
        : `${m}:${s.toString().padStart(2, '0')}`;
}

function parseTimeToSeconds(timeString) {
    const parts = timeString.trim().match(TEXT_PATTERNS.TIME_REGEX);
    if (!parts) return null;

    const hours = parts[3] ? parseInt(parts[1]) : 0;
    const minutes = parts[3] ? parseInt(parts[2]) : parseInt(parts[1]);
    const seconds = parts[3] ? parseInt(parts[3]) : parseInt(parts[2]);

    return hours * 3600 + minutes * 60 + seconds;
}

function isLiveVideo() {
    const liveIcon = document.querySelector(SELECTORS.LIVE_BADGE);
    return liveIcon && liveIcon.offsetParent !== null;
}

function getBaseDuration(video) {
    if (!video) return null;

    const sponsorBlockEl = document.querySelector(SELECTORS.SPONSORBLOCK_DURATION);

    if (sponsorBlockEl) {
        const sbText = sponsorBlockEl.textContent.trim();
        const timeMatch = sbText.match(TEXT_PATTERNS.TIME_MATCH_REGEX);

        if (timeMatch) {
            const sbDuration = parseTimeToSeconds(timeMatch[1]);
            if (sbDuration && isFinite(sbDuration)) {
                return sbDuration;
            }
        }
    }

    return video.duration;
}

function updateCustomSpeedDisplay(panel) {
    const customPlaybackItem = panel.querySelector(SELECTORS.CUSTOM_PLAYBACK_ITEM);

    if (!customPlaybackItem || !customPlaybackItem.ariaChecked) return;

    const input = customPlaybackItem.querySelector('input');
    if (!input) return;

    const speedValue = parseFloat(input.value);
    if (isNaN(speedValue) || speedValue <= 0 || !isFinite(speedValue)) return;

    const baseDuration = getBaseDuration(video);
    if (!baseDuration || !isFinite(baseDuration)) return;

    const adjustedTime = baseDuration / speedValue;
    const formatted = formatTime(adjustedTime);

    const label = customPlaybackItem.querySelector(SELECTORS.MENU_ITEM_LABEL);
    if (label) {
        label.textContent = `Custom: (${speedValue}) → ${formatted}`;
    }
}