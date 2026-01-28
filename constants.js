const SELECTORS = {
    PLAYER: '#movie_player',
    VIDEO: 'video',
    AD_SHOWING: '.ad-showing',
    LIVE_BADGE: '.ytp-live-badge',
    DURATION_DISPLAY: '.ytp-time-duration',
    SPONSORBLOCK_DURATION: "#sponsorBlockDurationAfterSkips",

    PANEL: '.ytp-panel',
    PANEL_TITLE: '.ytp-panel-title',
    MENU_ITEM_LABEL: '.ytp-menuitem-label',
    CUSTOM_PLAYBACK_ITEM: '.ytp-menuitem-with-footer',
    PREMIUM_BADGE: '.ytp-menuitem-container-with-badge',
};

const MUTATION_CLASSES = {
    PANEL: 'ytp-panel',
    SPEEDSLIDER_TEXT: 'ytp-speedslider-text',
    PANEL_MENU: 'ytp-panel-menu',
    SPEED_SLIDER_FOOTER: 'ytp-speed-slider-menu-footer'
};

const TEXT_PATTERNS = {
    PLAYBACK_SPEED: 'playback',
    SPEED_REGEX: /^(0\.\d+|1\.?\d*|\d)$/,
    TIME_REGEX: /(\d+):(\d+)(?::(\d+))?/,
    TIME_MATCH_REGEX: /\(([^)]+)\)/
};
