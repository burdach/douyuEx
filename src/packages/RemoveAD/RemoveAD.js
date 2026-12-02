function initPkg_RemoveAD() {
    let count = 0;
    let t = setInterval(() => {
        count++;
        let a = getValidDom([".PlayerToolbar-ContentCell .PlayerToolbar-Wealth", "#js-backpack-enter", "#js-barrage-list"]);
        if (a != undefined) {
            clearInterval(t);
            optimizePageStyle();

            initPkg_RemoveMsgNotice();
            return;
        }
        if (count >= 30) {
            clearInterval(t);
        }
    }, 1000);
}
// .dy-ModalRadius-mask,dy-ModalRadius-wrap{display:none !important;}
function getBlockFloatAdEnabled() {
    const roomSetting = RoomLayout_getToggle("blockFloatAd");
    if (roomSetting !== undefined) return roomSetting;
    try {
        const ret = localStorage.getItem("ExSave_BlockFloatAd");
        if (ret === null || ret === undefined) {
            return true;
        }
        const parsed = JSON.parse(ret);
        if (parsed && typeof parsed.enabled === "boolean") {
            return parsed.enabled;
        }
    } catch (e) {}
    return true;
}

function applyBlockFloatAdStyle(enabled) {
    if (enabled) {
        StyleHook_set("Ex_Style_BlockFloatAd", `
        /* 直播间右侧悬浮活动挂件轮播（如主播营地、钻粉节、鱼乐盛典等，普通/网页全屏均生效） */
        #js-room-activity,
        .liveNextActivityCommonPendant,
        .ActBase,
        .ActPendantCarousel,
        .widgetsItem__hmIdQ,
        [class*="ActivityAnchorCamp"],
        [class*="ActivityDiamond"],
        [class*="liveNextActivity"],
        /* 视频区右下角/悬浮下载卡片与游戏推广浮窗（如跃动小子、狂点妖妖灵等） */
        #js-layout-fixed-right,
        .xinghai__Q-64u,
        .case__f4yex [class*="xinghai__"],
        .IconCardAdBoundsBox,
        #IconCardAdBounds,
        .IconCardAdCard,
        .IconCardAdCardBigNew,
        .IconCardAd,
        .CloseVideoPlayerAd,
        .VideoAboveVivoAd,
        .ScreenBannerAd,
        .XinghaiAd,
        /* 视频区内部推广/CPS/活动弹窗广告槽（保留 #js-player-dialog 本身与扩展按钮） */
        #js-player-dialog .CPSDialog-container,
        #js-player-dialog [data-sign-name="CaptureMomentAd"],
        #js-player-dialog .CarnivalUserBoxWrap,
        #js-player-dialog .LittleLuckyV2,
        #js-player-dialog .GamePropShopWebviewWrap,
        #js-player-dialog .PendantActiveControl,
        #js-player-dialog .InteractPlayWithPanel,
        #js-player-video-above .video-above,
        .ActPayDialog,
        /* 弹幕栏顶部悬浮推广广告 */
        .aside-top-uspension-box,
        #js-player-asideTopSuspension,
        .sidebar__1GmLR [class*="advert__"],
        /* 标题栏右侧悬浮推广角标与页角悬浮推广 */
        .title__bZh27 [class*="activeContainer__"],
        [class*="werbungText__"],
        .LadderNav,
        #js-bottom-right-recommendAd,
        #js-bottom-right-cloudGame,
        .bacpCommonKeFu,
        .SharePanel,
        .CommonShareToolkit,
        .corner-ad-495ade,
        [class*="corner-ad-"],
        .recommendAD-54569e,
        [class*="recommendAD-"],
        .recommendApp-0e23eb,
        [class*="recommendApp-"],
        .recommendView-3e8b62,
        [class*="recommendView-"],
        .FloatAd,
        [class*="FloatAd"],
        [class*="floatAd"] {
            display: none !important;
        }
        #js-player-asideMain {
            top: 0 !important;
        }
        `);
    } else {
        StyleHook_remove("Ex_Style_BlockFloatAd");
    }
}

function syncBlockFloatAdUI(enabled) {
    const cb = document.getElementById("extool__blockfloatad");
    if (cb) {
        cb.checked = !!enabled;
    }
    if (typeof VideoToolbarMenu_syncBlockFloatAdUI === "function") {
        VideoToolbarMenu_syncBlockFloatAdUI(!!enabled);
    }
}

function setBlockFloatAdEnabled(enabled, options) {
    const opts = options || {};
    const state = !!enabled;
    if (!opts.skipSave && !RoomLayout_saveToggle("blockFloatAd", state)) {
        try {
            localStorage.setItem("ExSave_BlockFloatAd", JSON.stringify({ enabled: state }));
        } catch (e) {}
    }
    applyBlockFloatAdStyle(state);
    syncBlockFloatAdUI(state);
    if (opts.showToast && typeof showMessage === "function") {
        showMessage(state ? "已开启屏蔽浮窗广告" : "已关闭屏蔽浮窗广告", state ? "success" : "info");
    }
}

function toggleBlockFloatAd(showToast) {
    setBlockFloatAdEnabled(!getBlockFloatAdEnabled(), { showToast: showToast !== false });
}

function getHideRankEnabled() {
    const roomSetting = RoomLayout_getToggle("hideRank");
    if (roomSetting !== undefined) return roomSetting;
    try {
        const ret = localStorage.getItem("ExSave_HideRank");
        if (ret === null || ret === undefined) {
            return true;
        }
        const parsed = JSON.parse(ret);
        if (parsed && typeof parsed.enabled === "boolean") {
            return parsed.enabled;
        }
    } catch (e) {}
    return true;
}

function applyHideRankStyle(enabled) {
    if (document.body) {
        document.body.classList.toggle("ex-hide-rank", !!enabled);
    }
    if (enabled) {
        StyleHook_set("Ex_Style_HideRank", `
        /* 仅隐藏右侧排行榜列表内容（甜品叠塔横幅与 Top 榜单），保留顶部 40px 在线榜/活跃榜/贵宾/钻粉人数栏 */
        .layout-Player-asideMainTop {
            display: flex !important;
            flex-direction: column !important;
        }
        .layout-Player-rank {
            position: relative !important;
            flex: 0 0 40px !important;
            height: 40px !important;
            min-height: 40px !important;
            max-height: 40px !important;
            overflow: hidden !important;
        }
        .layout-Player-rank .ChatRank,
        .layout-Player-rank .ChatRank-rankWraper,
        .layout-Player-rank .ChatTabContainer {
            height: 40px !important;
            min-height: 40px !important;
            max-height: 40px !important;
            overflow: hidden !important;
        }
        .layout-Player-rank .ChatTabContainer-conWraper {
            display: none !important;
            height: 0 !important;
            overflow: hidden !important;
        }
        .layout-Player-asideMainTop .layout-Player-barrageStage {
            position: relative !important;
            top: 0 !important;
            flex: 1 1 auto !important;
            height: auto !important;
            min-height: 0 !important;
        }
        .layout-Player-asideMainTop #js-player-barrage,
        .layout-Player-asideMainTop .Barrage {
            top: 0 !important;
            height: 100% !important;
        }
        `);
    } else {
        StyleHook_remove("Ex_Style_HideRank");
    }
}

function syncHideRankUI(enabled) {
    const cb = document.getElementById("extool__hiderank");
    if (cb) {
        cb.checked = !!enabled;
    }
    if (typeof VideoToolbarMenu_syncHideRankUI === "function") {
        VideoToolbarMenu_syncHideRankUI(!!enabled);
    }
}

function setHideRankEnabled(enabled, options) {
    const opts = options || {};
    const state = !!enabled;
    if (!opts.skipSave && !RoomLayout_saveToggle("hideRank", state)) {
        try {
            localStorage.setItem("ExSave_HideRank", JSON.stringify({ enabled: state }));
        } catch (e) {}
    }
    applyHideRankStyle(state);
    syncHideRankUI(state);
    if (opts.showToast && typeof showMessage === "function") {
        showMessage(state ? "已开启隐藏排行榜（弹幕区已拉高）" : "已关闭隐藏排行榜", state ? "success" : "info");
    }
}

function toggleHideRank(showToast) {
    setHideRankEnabled(!getHideRankEnabled(), { showToast: showToast !== false });
}

function removeAD() {
    applyBlockFloatAdStyle(getBlockFloatAdEnabled());
    applyHideRankStyle(getHideRankEnabled());
    StyleHook_set("Ex_Style_RemoveAD", `
    .CustomGroupGuide,.FudaiGiftToolBarTips,.UserInfo-tryEnterHiddenLead,.BargainingKit,.AnchorPocketTips,.FishShopTip,.FollowGuide,.CloudGameLink,.RoomText-icon-horn,.RoomText-list,.Search-ad,.RedEnvelopAd,.noHandlerAd-0566b9,.PcDiversion,.DropMenuList-ad,.DropPane-ad,.WXTipsBox,.igl_bg-b0724a,.closure-ab91fb,.css-widgetWrapper-EdVVC,.watermark-442a18,[class*="watermark-"],.FollowGuide-FadeOut,.MatchSystemChatRoomEntry-roomTabs,.FansMedalDialog-normal,.GameLauncher,.Title-ad,.Bottom-ad,.SignBarrage,.SignBaseComponent-sign-ad,.SuperFansBubble,.is-noLogin,.PlayerToolbar-signCont,#js-widget,.Frawdroom,.HeaderGif-right,.HeaderGif-left,.liveos-workspace{display:none !important;}
    .Barrage-topFloater{z-index:999}
    .danmuAuthor-3d7b4a, .danmuContent-25f266{overflow: initial}
    .BattleShipTips{display:none !important;}
    .LastLiveTime{display:none !important;}
    .TurntableLottery-actTips{display:none !important;}
    .feedback-e27241{display:none !important;}
    .FansMedalEnter-maxFlag{display:none !important;}
    .Header-follow-listBox{max-height:640px !important;}

    .GuessGameMiniPanelB-wrapper{display:none !important;}

    .ZoomTip{display:none !important;}

    /*福利券*/
    .PlayerToolbar-couponInfo{display:none !important;}
    /*太空探险tips*/
    .AroundStarsActTips-actTips,.AroundStarsMoonBoxTips,.AroundStarsPlanetTips{display:none !important;}
    /*优化页面*/
    #js-barrage-list-parent{scrollbar-width: none;-ms-overflow-style: none;width:98%;height:100%}
    #js-barrage-list-parent::-webkit-scrollbar{display: none;}
    /*陪玩*/
    .InteractPlayWithEnter-enterTips1{display:none !important;}

    /*恢复emoji彩色 chrome加粗情况下emoji会变灰，需要找一个fontweight起始值在500的字体库才可以兼容*/

    /*去除还在电脑面前的mask*/
    .mask1-63237a,.mask2-a8df6e,.panel1-1484c9,.panel2-5ece0e{
        display: none!important;
    }
    /*直播间顶部广告*/
    .room-top-banner-box,
    #js-room-top-banner {
        display: none!important;
    }
    /*Live-Next 底部推广文案与广告容器（保留 #js-player-interactive-panel 及页面主滚动区 .wm-general / .bc-wrapper，避免退出网页全屏后页面无法上下滚动）*/
    .InteractABAd-signText,
    .werbungContainer__2sv7h,
    [class*="werbungContainer__"],
    .Search-Panel-Advert {
        display: none!important;
    }
    /* 顶部导航栏任务福利、客户端下载推广与活动横幅槽（保留首页/直播/分类/搜索/关注/历史/登录） */
    #js-header .Header-taskentry-wrap,
    #js-header .Header-download-wrap,
    #js-header .HeaderNav,
    #js-header .SupremeRightHeader,
    .ChatBarrageCollect-tip.is-redPoint {
        display: none!important;
    }
    /* 聊天区活动成就推广角标（保留正常用户聊天文字）及钻粉榜活动横幅 */
    #js-barrage-list img.Baby-image.is-achievement,
    #js-barrage-list [data-achievementid],
    .DfsRankGivingActBanner,
    .DiamondsFansRankContainer-skinbg {
        display: none!important;
    }
    `);
}

function optimizePageStyle() {
    // 弹幕框滚动条隐藏
    let dom_list = document.getElementById("js-barrage-list");
    if (dom_list && dom_list.parentNode) {
        dom_list.parentNode.id = "js-barrage-list-parent";
    }
}
