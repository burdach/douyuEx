let VideoToolbarMenu_isOpen = false;
let VideoToolbarMenu_filterExpanded = false;
let VideoToolbarMenu_closeTimer = null;

function initPkg_VideoTools_VideoToolbarMenu() {
    VideoToolbarMenu_insertDom();
    VideoToolbarMenu_bindEvents();
}

function VideoToolbarMenu_insertDom() {
    if (document.getElementById("ex-vtoolbar-menu")) {
        return;
    }
    const ver = typeof curVersion !== "undefined" ? curVersion : "";
    const root = document.createElement("div");
    root.id = "ex-vtoolbar-menu";
    root.className = "vtoolbar-menu";
    root.innerHTML = `
        <button type="button" class="vtoolbar-menu__trigger" title="DouyuEx Ver${ver}" aria-expanded="false" aria-haspopup="true">
            ${VideoToolbarMenu_pokeballSvg}
        </button>
        <div class="vtoolbar-menu__dropdown" role="menu" aria-label="DouyuEx Ver${ver}">
            <div class="vtoolbar-menu__items">
            <div class="vtoolbar-menu__layouts" role="group" aria-label="直播间布局">
                ${Object.entries(RoomLayout_presets).map(([key, preset]) => `
                    <button type="button" role="menuitemradio" aria-checked="false" data-room-layout="${key}">${preset.label}</button>
                `).join("")}
            </div>
            <div class="vtoolbar-menu__divider" role="separator"></div>
            <button type="button" class="vtoolbar-menu__item" id="vtoolbar-menu-joysound" role="menuitem">
                <span class="vtoolbar-menu__item-icon" id="vtoolbar-joysound-icon"></span>
                <span class="vtoolbar-menu__item-label">Joysound 音效</span>
                <span class="vtoolbar-menu__switch" id="vtoolbar-joysound-switch" aria-hidden="true">
                    <span class="vtoolbar-menu__switch-thumb"></span>
                </span>
            </button>
            <button type="button" class="vtoolbar-menu__item vtoolbar-menu__item--filter" id="vtoolbar-menu-filter" role="menuitem" aria-expanded="false">
                <span class="vtoolbar-menu__item-icon">${VideoToolbarMenu_iconFilter}</span>
                <span class="vtoolbar-menu__item-label">画面滤镜</span>
                ${VideoToolbarMenu_iconChevron}
            </button>
            <button type="button" class="vtoolbar-menu__item" id="vtoolbar-menu-copy-live" role="menuitem">
                <span class="vtoolbar-menu__item-icon">${VideoToolbarMenu_iconCopyLive}</span>
                <span class="vtoolbar-menu__item-label">复制直播流地址</span>
            </button>
            <button type="button" class="vtoolbar-menu__item" id="vtoolbar-menu-audio-line" role="menuitem">
                <span class="vtoolbar-menu__item-icon vtoolbar-menu__item-icon--compact">${VideoToolbarMenu_iconAudioLine}</span>
                <span class="vtoolbar-menu__item-label">切换音频线路</span>
            </button>
            <button type="button" class="vtoolbar-menu__item" id="vtoolbar-menu-enhanced-pip" role="menuitem">
                <span class="vtoolbar-menu__item-icon">${VideoToolbarMenu_iconEnhancedPip}</span>
                <span class="vtoolbar-menu__item-label">加强版画中画</span>
            </button>
            <button type="button" class="vtoolbar-menu__item" id="vtoolbar-menu-hide-giftbar" role="menuitem">
                <span class="vtoolbar-menu__item-icon">${VideoToolbarMenu_iconGiftBar}</span>
                <span class="vtoolbar-menu__item-label">隐藏礼物栏</span>
                <span class="vtoolbar-menu__switch" id="vtoolbar-hide-giftbar-switch" aria-hidden="true">
                    <span class="vtoolbar-menu__switch-thumb"></span>
                </span>
            </button>
            <button type="button" class="vtoolbar-menu__item" id="vtoolbar-menu-block-floatad" role="menuitem">
                <span class="vtoolbar-menu__item-icon">${VideoToolbarMenu_iconFloatAd}</span>
                <span class="vtoolbar-menu__item-label">屏蔽浮窗广告</span>
                <span class="vtoolbar-menu__switch" id="vtoolbar-block-floatad-switch" aria-hidden="true">
                    <span class="vtoolbar-menu__switch-thumb"></span>
                </span>
            </button>
            <button type="button" class="vtoolbar-menu__item" id="vtoolbar-menu-hide-rank" role="menuitem">
                <span class="vtoolbar-menu__item-icon">${VideoToolbarMenu_iconHideRank}</span>
                <span class="vtoolbar-menu__item-label">隐藏排行榜</span>
                <span class="vtoolbar-menu__switch" id="vtoolbar-hide-rank-switch" aria-hidden="true">
                    <span class="vtoolbar-menu__switch-thumb"></span>
                </span>
            </button>
            <div class="vtoolbar-menu__divider" role="separator"></div>
            <button type="button" class="vtoolbar-menu__item" id="vtoolbar-menu-expanel" role="menuitem">
                <span class="vtoolbar-menu__item-icon">${VideoToolbarMenu_pokeballSvg}</span>
                <span class="vtoolbar-menu__item-label">DouyuEx 工具条</span>
            </button>
            </div>
        </div>
        <div class="vtoolbar-menu__filter-host" id="ex-vtoolbar-filter-host"></div>
    `;
    const toolbar = VideoTools_getControlbarRight();
    if (toolbar) {
        toolbar.insertBefore(root, toolbar.childNodes[0] || null);
    }
}

function VideoToolbarMenu_syncHideGiftBarUI(isHidden) {
    const switchEl = document.getElementById("vtoolbar-hide-giftbar-switch");
    if (!switchEl) {
        return;
    }
    if (isHidden) {
        switchEl.classList.add("is-on");
    } else {
        switchEl.classList.remove("is-on");
    }
}

function VideoToolbarMenu_syncBlockFloatAdUI(isEnabled) {
    const switchEl = document.getElementById("vtoolbar-block-floatad-switch");
    if (!switchEl) {
        return;
    }
    if (isEnabled) {
        switchEl.classList.add("is-on");
    } else {
        switchEl.classList.remove("is-on");
    }
}

function VideoToolbarMenu_syncHideRankUI(isEnabled) {
    const switchEl = document.getElementById("vtoolbar-hide-rank-switch");
    if (!switchEl) {
        return;
    }
    if (isEnabled) {
        switchEl.classList.add("is-on");
    } else {
        switchEl.classList.remove("is-on");
    }
}

function VideoToolbarMenu_getRoot() {
    return document.getElementById("ex-vtoolbar-menu");
}

function VideoToolbarMenu_isInsideMenu(target) {
    const root = VideoToolbarMenu_getRoot();
    return !!(root && target && root.contains(target));
}

function VideoToolbarMenu_onTriggerEnter() {
    clearTimeout(VideoToolbarMenu_closeTimer);
    VideoToolbarMenu_open();
}

function VideoToolbarMenu_onMenuZoneEnter() {
    clearTimeout(VideoToolbarMenu_closeTimer);
    if (!VideoToolbarMenu_isOpen) {
        VideoToolbarMenu_open();
    }
}

function VideoToolbarMenu_scheduleClose() {
    clearTimeout(VideoToolbarMenu_closeTimer);
    VideoToolbarMenu_closeTimer = setTimeout(() => {
        VideoToolbarMenu_close();
    }, 80);
}

function VideoToolbarMenu_onMenuZoneLeave(e) {
    const related = e.relatedTarget;
    if (VideoToolbarMenu_isInsideMenu(related)) {
        return;
    }
    VideoToolbarMenu_scheduleClose();
}

function VideoToolbarMenu_bindHoverTarget(el, isTrigger) {
    if (!el) {
        return;
    }
    if (isTrigger) {
        el.addEventListener("mouseenter", VideoToolbarMenu_onTriggerEnter);
        el.addEventListener("pointerenter", VideoToolbarMenu_onTriggerEnter);
    } else {
        el.addEventListener("mouseenter", VideoToolbarMenu_onMenuZoneEnter);
        el.addEventListener("pointerenter", VideoToolbarMenu_onMenuZoneEnter);
    }
    el.addEventListener("mouseleave", VideoToolbarMenu_onMenuZoneLeave);
    el.addEventListener("pointerleave", VideoToolbarMenu_onMenuZoneLeave);
}

function VideoToolbarMenu_bindEvents() {
    const root = VideoToolbarMenu_getRoot();
    if (!root) {
        return;
    }
    const trigger = root.querySelector(".vtoolbar-menu__trigger");
    const dropdown = root.querySelector(".vtoolbar-menu__dropdown");
    const filterHost = document.getElementById("ex-vtoolbar-filter-host");
    const filterBtn = document.getElementById("vtoolbar-menu-filter");
    const copyLiveBtn = document.getElementById("vtoolbar-menu-copy-live");
    const audioLineBtn = document.getElementById("vtoolbar-menu-audio-line");
    const enhancedPipBtn = document.getElementById("vtoolbar-menu-enhanced-pip");
    const hideGiftBarBtn = document.getElementById("vtoolbar-menu-hide-giftbar");
    const blockFloatAdBtn = document.getElementById("vtoolbar-menu-block-floatad");
    const hideRankBtn = document.getElementById("vtoolbar-menu-hide-rank");
    const expanelBtn = document.getElementById("vtoolbar-menu-expanel");

    VideoToolbarMenu_bindHoverTarget(trigger, true);
    VideoToolbarMenu_bindHoverTarget(dropdown, false);
    VideoToolbarMenu_bindHoverTarget(filterHost, false);
    trigger.addEventListener("click", (event) => {
        event.stopPropagation();
        VideoToolbarMenu_open();
    });
    root.querySelectorAll("[data-room-layout]").forEach((button) => {
        button.addEventListener("click", (event) => {
            event.stopPropagation();
            RoomLayout_selectPreset(button.dataset.roomLayout);
        });
    });
    RoomLayout_syncMenu();

    if (filterBtn) {
        filterBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            VideoToolbarMenu_toggleFilterPanel();
        });
    }

    if (copyLiveBtn) {
        copyLiveBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (typeof CopyRealLive_copySelected === "function") {
                CopyRealLive_copySelected();
            }
        });
    }

    if (audioLineBtn) {
        audioLineBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (typeof AudioLine_switch === "function") {
                AudioLine_switch();
            }
        });
    }

    if (enhancedPipBtn) {
        enhancedPipBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            VideoToolbarMenu_close();
            if (typeof PictureInPictureControl_launchEnhanced === "function") {
                PictureInPictureControl_launchEnhanced();
            }
        });
    }

    if (hideGiftBarBtn) {
        hideGiftBarBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (typeof toggleRefreshVideo === "function") {
                toggleRefreshVideo();
            }
        });
        if (typeof refresh_Video_getStatus === "function") {
            VideoToolbarMenu_syncHideGiftBarUI(refresh_Video_getStatus());
        }
    }

    if (blockFloatAdBtn) {
        blockFloatAdBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (typeof toggleBlockFloatAd === "function") {
                toggleBlockFloatAd(true);
            }
        });
        if (typeof getBlockFloatAdEnabled === "function") {
            VideoToolbarMenu_syncBlockFloatAdUI(getBlockFloatAdEnabled());
        }
    }

    if (hideRankBtn) {
        hideRankBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (typeof toggleHideRank === "function") {
                toggleHideRank(true);
            }
        });
        if (typeof getHideRankEnabled === "function") {
            VideoToolbarMenu_syncHideRankUI(getHideRankEnabled());
        }
    }

    if (expanelBtn) {
        expanelBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (typeof showExPanel === "function") {
                showExPanel();
            }
        });
    }

    document.addEventListener("keydown", VideoToolbarMenu_onKeydown);
}

function VideoToolbarMenu_onKeydown(e) {
    if (e.key === "Escape") {
        VideoToolbarMenu_close();
        VideoToolbarMenu_hideFilterPanel();
    }
}

function VideoToolbarMenu_open() {
    const root = document.getElementById("ex-vtoolbar-menu");
    if (!root) {
        return;
    }
    const trigger = root.querySelector(".vtoolbar-menu__trigger");
    if (trigger) {
        const rect = trigger.getBoundingClientRect();
        const headerBottom = document.getElementById("js-header")?.getBoundingClientRect().bottom ?? 0;
        const roomAbove = rect.top - Math.max(8, headerBottom) - 28;
        const roomBelow = window.innerHeight - rect.bottom - 36;
        const openBelow = roomAbove < 160 && roomBelow > roomAbove;
        root.classList.toggle("is-below", openBelow);
        root.style.setProperty("--ex-vtoolbar-menu-max-height", `${Math.max(80, openBelow ? roomBelow : roomAbove)}px`);
        trigger.setAttribute("aria-expanded", "true");
    }
    VideoToolbarMenu_isOpen = true;
    root.classList.add("is-open");
}

function VideoToolbarMenu_close() {
    const root = document.getElementById("ex-vtoolbar-menu");
    if (!root) {
        return;
    }
    clearTimeout(VideoToolbarMenu_closeTimer);
    VideoToolbarMenu_isOpen = false;
    root.classList.remove("is-open");
    const trigger = root.querySelector(".vtoolbar-menu__trigger");
    if (trigger) {
        trigger.setAttribute("aria-expanded", "false");
    }
    VideoToolbarMenu_hideFilterPanel();
}

function VideoToolbarMenu_toggleFilterPanel() {
    if (VideoToolbarMenu_filterExpanded) {
        VideoToolbarMenu_hideFilterPanel();
    } else {
        VideoToolbarMenu_showFilterPanel();
    }
}

function VideoToolbarMenu_showFilterPanel() {
    const host = document.getElementById("ex-vtoolbar-filter-host");
    const filterBtn = document.getElementById("vtoolbar-menu-filter");
    if (!host) {
        return;
    }
    VideoToolbarMenu_filterExpanded = true;
    host.classList.add("is-visible");
    if (filterBtn) {
        filterBtn.classList.add("is-active");
        filterBtn.setAttribute("aria-expanded", "true");
    }
    if (typeof Filter_showPanel === "function") {
        Filter_showPanel();
    }
}

function VideoToolbarMenu_hideFilterPanel() {
    const host = document.getElementById("ex-vtoolbar-filter-host");
    const filterBtn = document.getElementById("vtoolbar-menu-filter");
    VideoToolbarMenu_filterExpanded = false;
    if (host) {
        host.classList.remove("is-visible");
    }
    if (filterBtn) {
        filterBtn.classList.remove("is-active");
        filterBtn.setAttribute("aria-expanded", "false");
    }
    if (typeof Filter_hidePanel === "function") {
        Filter_hidePanel();
    }
}

function VideoToolbarMenu_getFilterHost() {
    return document.getElementById("ex-vtoolbar-filter-host");
}
