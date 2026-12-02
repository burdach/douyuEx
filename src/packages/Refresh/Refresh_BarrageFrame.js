let refresh_BarrageFrame_isExpanded = false;

function initPkg_Refresh_BarrageFrame() {
    try {
        const saved = JSON.parse(localStorage.getItem("ExSave_Refresh"));
        refresh_BarrageFrame_isExpanded = saved?.barrageFrame?.status === true;
    } catch (e) {}

    const toolbar = document.querySelector(".Barrage-toolbar");
    if (toolbar && !document.getElementById("refresh-barrage-frame")) {
        const button = document.createElement("a");
        button.className = "refresh-barrage";
        button.id = "refresh-barrage-frame";
        button.innerHTML = '<svg id="refresh-barrage-frame__svg" class="icon" viewBox="0 0 1024 1024" width="16" height="16" aria-hidden="true"><path d="M4 735L512 227l508 508H4z" fill="currentColor"></path></svg><span id="refresh-barrage-frame__text" class="Barrage-toolbarText">拉高</span>';
        button.addEventListener("click", () => {
            if (RoomLayout_getToggle("hideRank") !== undefined) {
                toggleHideRank(true);
            } else if (refresh_BarrageFrame_isExpanded) {
                Refresh_BarrageFrame_setExpanded(false);
            } else {
                PostbirdAlertBox.confirm({
                    title: "提示",
                    content: "是否拉高弹幕框，隐藏日榜周榜",
                    okBtn: "确定",
                    cancelBtn: "取消",
                    onConfirm: () => Refresh_BarrageFrame_setExpanded(true),
                    onCancel: () => {}
                });
            }
        });
        toolbar.prepend(button);
    }
    Refresh_BarrageFrame_syncUI();
}

function Refresh_BarrageFrame_setExpanded(expanded) {
    refresh_BarrageFrame_isExpanded = expanded;
    Refresh_BarrageFrame_syncUI();
    saveData_Refresh();
}

function Refresh_BarrageFrame_syncUI() {
    const roomSetting = RoomLayout_getToggle("hideRank");
    document.documentElement.classList.toggle("ex-barrage-frame-expanded", roomSetting === undefined && refresh_BarrageFrame_isExpanded);
    const button = document.getElementById("refresh-barrage-frame");
    if (!button) return;

    const expanded = roomSetting ?? refresh_BarrageFrame_isExpanded;
    button.classList.toggle("ex-active", expanded);
    button.style.color = expanded ? "#fff" : "#afafaf";
    document.getElementById("refresh-barrage-frame__text").textContent = expanded ? "还原" : "拉高";
}

function refresh_BarrageFrame_getStatus() {
    return refresh_BarrageFrame_isExpanded;
}
