const RoomLayout_presets = {
    clean: { label: "纯净观看", blockFloatAd: true, hideRank: true, hideGiftBar: true, width: 280 },
    chat: { label: "大弹幕区", blockFloatAd: true, hideRank: true, hideGiftBar: false, width: 460 },
    full: { label: "完整布局", blockFloatAd: false, hideRank: false, hideGiftBar: false }
};

let RoomLayout_sidebar = null;
let RoomLayout_stage = null;
let RoomLayout_handle = null;
let RoomLayout_resizeObserver = null;
let RoomLayout_drag = null;

function RoomLayout_storageKey() {
    return isRid(rid) ? `ExSave_RoomLayout_${rid}` : null;
}

function RoomLayout_getState() {
    const key = RoomLayout_storageKey();
    if (key) {
        try {
            const saved = JSON.parse(localStorage.getItem(key));
            if (saved && typeof saved === "object" && !Array.isArray(saved)) return saved;
        } catch (e) {}
    }
    return {};
}

function RoomLayout_getPreset(state) {
    return Object.hasOwn(RoomLayout_presets, state.preset) ? RoomLayout_presets[state.preset] : null;
}

function RoomLayout_getToggle(name) {
    const state = RoomLayout_getState();
    const preset = RoomLayout_getPreset(state);
    if (preset) return typeof state[name] === "boolean" ? state[name] : preset[name];
}

function RoomLayout_writeState(state) {
    const key = RoomLayout_storageKey();
    if (!key) return false;
    try {
        localStorage.setItem(key, JSON.stringify(state));
        return true;
    } catch (e) {
        return false;
    }
}

function RoomLayout_saveToggle(name, enabled) {
    const state = RoomLayout_getState();
    const preset = RoomLayout_getPreset(state);
    if (!preset) return false;
    if (enabled === preset[name]) {
        delete state[name];
    } else {
        state[name] = enabled;
    }
    RoomLayout_writeState(state);
    RoomLayout_syncMenu();
    return true;
}

function RoomLayout_selectPreset(name) {
    const preset = RoomLayout_getPreset({ preset: name });
    if (!preset) return;
    const { width } = RoomLayout_getState();
    if (!RoomLayout_writeState({ preset: name, width })) {
        showMessage("无法保存当前直播间的布局", "error");
        return;
    }
    setBlockFloatAdEnabled(preset.blockFloatAd, { skipSave: true });
    setHideRankEnabled(preset.hideRank, { skipSave: true });
    RoomLayout_updateSidebar();
    setRefreshVideoHidden(preset.hideGiftBar, { skipSave: true });
    RoomLayout_syncMenu();
    showMessage(`已切换至${preset.label}`);
}

function RoomLayout_syncMenu() {
    const state = RoomLayout_getState();
    const preset = RoomLayout_getPreset(state);
    const customized = preset && ["blockFloatAd", "hideRank", "hideGiftBar"].some(
        (name) => typeof state[name] === "boolean" && state[name] !== preset[name]
    );
    document.querySelectorAll("#ex-vtoolbar-menu [data-room-layout]").forEach((button) => {
        const selected = !!preset && !customized && button.dataset.roomLayout === state.preset;
        button.setAttribute("aria-checked", String(selected));
    });
    Refresh_BarrageFrame_syncUI();
}

function initPkg_RoomLayout() {
    if (!RoomLayout_storageKey()) return;

    RoomLayout_resizeObserver = new ResizeObserver(() => RoomLayout_updateSidebar());
    RoomLayout_mountHandle();

    // 直播间切换全屏或播放器重建时，侧栏节点可能被替换。
    const observer = new MutationObserver(() => {
        if (!RoomLayout_sidebar?.isConnected || !RoomLayout_handle?.isConnected) RoomLayout_mountHandle();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const fullscreenObserver = new MutationObserver(RoomLayout_updateSidebar);
    fullscreenObserver.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", RoomLayout_updateSidebar);
}

function RoomLayout_mountHandle() {
    const aside = document.getElementById("js-player-asideMain");
    const sidebar = aside?.closest('[class*="sidebar__"], .layout-Player-aside');
    if (!sidebar) return;

    RoomLayout_stage?.classList.remove("ex-room-chat-sized");
    RoomLayout_stage?.style.removeProperty("--ex-room-chat-width");
    RoomLayout_stage?.style.removeProperty("--ex-room-chat-gap");
    RoomLayout_sidebar?.classList.remove("ex-room-chat-sidebar");
    RoomLayout_handle?.remove();
    RoomLayout_drag = null;
    RoomLayout_sidebar = sidebar;
    RoomLayout_stage = sidebar.parentElement;

    const handle = document.createElement("div");
    handle.className = "ex-room-chat-resize";
    handle.tabIndex = 0;
    handle.title = "拖动调整弹幕栏宽度，双击恢复默认宽度";
    handle.setAttribute("role", "separator");
    handle.setAttribute("aria-label", "调整弹幕栏宽度");
    handle.setAttribute("aria-orientation", "vertical");
    handle.setAttribute("aria-controls", aside.id);
    handle.addEventListener("pointerdown", RoomLayout_startDrag);
    handle.addEventListener("pointermove", RoomLayout_moveDrag);
    handle.addEventListener("pointerup", (event) => RoomLayout_endDrag(event, true));
    handle.addEventListener("pointercancel", (event) => RoomLayout_endDrag(event, false));
    handle.addEventListener("lostpointercapture", (event) => RoomLayout_endDrag(event, false));
    handle.addEventListener("keydown", RoomLayout_resizeWithKeyboard);
    handle.addEventListener("dblclick", (event) => {
        event.preventDefault();
        event.stopPropagation();
        RoomLayout_saveWidth();
    });
    RoomLayout_handle = handle;
    sidebar.classList.add("ex-room-chat-sidebar");
    sidebar.appendChild(handle);
    RoomLayout_resizeObserver.disconnect();
    RoomLayout_resizeObserver.observe(RoomLayout_stage);
    RoomLayout_resizeObserver.observe(sidebar);
    RoomLayout_updateSidebar();
}

function RoomLayout_updateSidebar() {
    if (!RoomLayout_handle?.isConnected) return;
    const state = RoomLayout_getState();
    const width = RoomLayout_drag?.width ?? state.width ?? RoomLayout_getPreset(state)?.width;
    const stage = RoomLayout_stage;
    const stageWidth = stage.clientWidth;
    const maxWidth = Math.min(560, Math.floor(stageWidth * 0.46), stageWidth - 428);
    const minWidth = 220;
    const widthToApply = Number.isFinite(width) && maxWidth >= minWidth
        ? Math.min(maxWidth, Math.max(minWidth, Math.round(width)))
        : null;
    stage.classList.toggle("ex-room-chat-sized", widthToApply !== null);
    if (widthToApply === null) {
        stage.style.removeProperty("--ex-room-chat-width");
        stage.style.removeProperty("--ex-room-chat-gap");
    } else {
        stage.style.setProperty("--ex-room-chat-width", `${widthToApply}px`);
        const sidebarStyle = getComputedStyle(RoomLayout_sidebar);
        if (sidebarStyle.position === "fixed" || sidebarStyle.position === "absolute") {
            stage.style.setProperty("--ex-room-chat-gap", sidebarStyle.marginLeft);
        } else {
            stage.style.removeProperty("--ex-room-chat-gap");
        }
    }
    const currentWidth = Math.round(RoomLayout_sidebar.getBoundingClientRect().width);
    RoomLayout_handle.hidden = maxWidth < minWidth || currentWidth === 0 || (currentWidth < minWidth && widthToApply === null);
    RoomLayout_handle.setAttribute("aria-valuemin", String(Math.min(minWidth, currentWidth)));
    RoomLayout_handle.setAttribute("aria-valuemax", String(Math.max(maxWidth, currentWidth)));
    RoomLayout_handle.setAttribute("aria-valuenow", String(currentWidth));
}

function RoomLayout_saveWidth(width) {
    const state = RoomLayout_getState();
    if (width === undefined) {
        delete state.width;
    } else {
        state.width = width;
    }
    if (!RoomLayout_writeState(state)) showMessage("无法保存当前直播间的弹幕栏宽度", "error");
    RoomLayout_updateSidebar();
    resizeWindow();
}

function RoomLayout_startDrag(event) {
    if (RoomLayout_drag || event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    event.stopPropagation();
    const handle = event.currentTarget;
    handle.focus({ preventScroll: true });
    handle.setPointerCapture(event.pointerId);
    RoomLayout_drag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startWidth: Math.round(RoomLayout_sidebar.getBoundingClientRect().width)
    };
    handle.classList.add("is-dragging");
}

function RoomLayout_moveDrag(event) {
    const drag = RoomLayout_drag;
    if (drag?.pointerId !== event.pointerId) return;
    if (drag.width === undefined && Math.abs(event.clientX - drag.startX) < 3) return;
    drag.width = drag.startWidth + drag.startX - event.clientX;
    RoomLayout_updateSidebar();
}

function RoomLayout_endDrag(event, commit) {
    const drag = RoomLayout_drag;
    if (drag?.pointerId !== event.pointerId) return;
    const width = Number(RoomLayout_handle.getAttribute("aria-valuenow"));
    RoomLayout_drag = null;
    RoomLayout_handle.classList.remove("is-dragging");
    if (commit && drag.width !== undefined && width !== drag.startWidth) {
        RoomLayout_saveWidth(width);
    } else {
        RoomLayout_updateSidebar();
    }
}

function RoomLayout_resizeWithKeyboard(event) {
    const widths = { ArrowLeft: 20, ArrowRight: -20 };
    if (!Object.hasOwn(widths, event.key) && event.key !== "Enter") return;
    event.preventDefault();
    event.stopPropagation();
    if (event.key === "Enter") {
        RoomLayout_saveWidth();
        return;
    }
    const currentWidth = Number(RoomLayout_handle.getAttribute("aria-valuenow"));
    const minWidth = Number(RoomLayout_handle.getAttribute("aria-valuemin"));
    const maxWidth = Number(RoomLayout_handle.getAttribute("aria-valuemax"));
    RoomLayout_saveWidth(Math.min(maxWidth, Math.max(minWidth, currentWidth + widths[event.key])));
}
