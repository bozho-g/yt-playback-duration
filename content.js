const player = document.querySelector(SELECTORS.PLAYER);
let wasAdShowing = false;
let originalDurationText = null;
let video = null;

const observer = new MutationObserver((mutationList) => {
    const isAdShowing = document.querySelector(SELECTORS.AD_SHOWING);

    if (wasAdShowing && !isAdShowing) {
        updatePlaybackDisplay();
    }

    wasAdShowing = !!isAdShowing;

    updatePlaybackTimes(mutationList);
    updatePlaybackDisplay();
});

if (player) {
    observer.observe(player, {
        attributes: true,
        attributeFilter: ['class'],
        childList: true,
        subtree: true
    });

    const isAdShowing = document.querySelector(SELECTORS.AD_SHOWING);
    if (!isAdShowing) {
        updatePlaybackDisplay();
    }
}

function setActiveVideo(newVideo) {
    if (!newVideo || newVideo === video) return;

    video = newVideo;
    originalDurationText = null;

    attachVideoListeners(video);
    updateAdjustedDuration(video);
}

function updatePlaybackTimes(mutationList) {
    const isPanelMutation = mutationList.some(mutation => {
        const classes = mutation.target.classList;
        return classes && (
            classes.contains(MUTATION_CLASSES.PANEL) ||
            classes.contains(MUTATION_CLASSES.SPEEDSLIDER_TEXT) ||
            classes.contains(MUTATION_CLASSES.PANEL_MENU) ||
            classes.contains(MUTATION_CLASSES.SPEED_SLIDER_FOOTER)
        );
    });

    if (!isPanelMutation) {
        return;
    }

    if (isLiveVideo()) {
        return;
    }

    const panel = document.querySelector(SELECTORS.PANEL);
    if (!panel) return;
    const header = panel.querySelector(SELECTORS.PANEL_TITLE);

    if (!header || !header.textContent.toLowerCase().includes(TEXT_PATTERNS.PLAYBACK_SPEED)) return;

    updateCustomSpeedDisplay(panel);

    const menuItems = panel.querySelectorAll(SELECTORS.MENU_ITEM_LABEL);
    menuItems.forEach(item => {
        const speedMatch = item.textContent.match(TEXT_PATTERNS.SPEED_REGEX);

        if (!speedMatch || !video) return;

        const baseDuration = getBaseDuration(video);
        if (!baseDuration || !isFinite(baseDuration) || isNaN(baseDuration) || baseDuration <= 0) return;

        const speed = parseFloat(speedMatch[1]);
        if (isNaN(speed) || speed <= 0 || !isFinite(speed)) return;
        const adjustedTime = baseDuration / speed;

        const formatted = formatTime(adjustedTime);

        if (!item.textContent.includes('→')) {
            const premiumDiv = Array.from(item.childNodes).find(node => node.classList && node.classList.contains(SELECTORS.PREMIUM_BADGE.slice(1)));

            if (premiumDiv) {
                premiumDiv.firstChild.textContent = `${premiumDiv.firstChild.textContent} → ${formatted}`;
            } else {
                item.textContent = `${item.textContent} → ${formatted}`;
            }
        }
    });
}

function updateAdjustedDuration(video) {
    if (!video) return;

    const durationEl = document.querySelector(SELECTORS.DURATION_DISPLAY);
    if (!durationEl) return;
    let baseDuration = video.duration;

    const sponsorBlockEl = document.querySelector(SELECTORS.SPONSORBLOCK_DURATION);

    if (sponsorBlockEl) {
        const sbDurationText = sponsorBlockEl.textContent.trim();
        const timeMatch = sbDurationText.match(TEXT_PATTERNS.TIME_MATCH_REGEX);

        if (timeMatch) {
            const sbDuration = parseTimeToSeconds(timeMatch[1]);
            if (sbDuration) {
                baseDuration = sbDuration;
                sponsorBlockEl.style.display = 'none';
            }
        }
    }

    if (!originalDurationText) {
        originalDurationText = durationEl.textContent.trim();
    }

    if (!isFinite(baseDuration) || isNaN(baseDuration) || baseDuration <= 0) {
        durationEl.textContent = originalDurationText;
        if (sponsorBlockEl) sponsorBlockEl.style.display = '';
        return;
    }

    if (video.playbackRate !== 1) {
        const adjustedSeconds = baseDuration / video.playbackRate;
        durationEl.textContent =
            `${originalDurationText} (${formatTime(adjustedSeconds)})`;
    } else {
        durationEl.textContent = originalDurationText;
        if (sponsorBlockEl) sponsorBlockEl.style.display = '';
    }
}

function updatePlaybackDisplay() {
    const currentVideo = document.querySelector(SELECTORS.VIDEO);
    if (!currentVideo) return;

    setActiveVideo(currentVideo);
}

function attachVideoListeners(video) {
    if (video._rateListenerAttached) return;

    video.addEventListener('ratechange', () => {
        updateAdjustedDuration(video);
    });

    video.addEventListener('loadedmetadata', () => {
        updateAdjustedDuration(video);
    });

    video.addEventListener('emptied', () => {
        originalDurationText = null;
    });

    video._rateListenerAttached = true;
}