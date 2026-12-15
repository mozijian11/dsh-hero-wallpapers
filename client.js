window.__ModuleLoader__.load({
  id: 'dsh-hero-wallpapers',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef, useCallback } = React

    const NS = 'hok-wallpapers'
    const PANEL_ID = 'hok-wallpapers'
    const STORAGE_KEY = 'hok-hero-wallpapers:preferences:v1'
    const DSH_WALLPAPER_STORAGE_KEY = 'hok-hero-wallpapers:dsh-background:v1'
    const CLASS_ORDER = ['tank', 'fighter', 'assassin', 'mage', 'marksman', 'support', 'other']
    const CLASS_LABEL_KEY = {
      tank: 'classTank',
      fighter: 'classFighter',
      assassin: 'classAssassin',
      mage: 'classMage',
      marksman: 'classMarksman',
      support: 'classSupport',
      other: 'classOther',
    }
    const RECENT_WINDOW_MS = 45 * 24 * 60 * 60 * 1000

    const ZH = {
      sidebarLabel: '王者壁纸',
      title: '王者荣耀 · 英雄壁纸',
      subtitle: '{heroes} 位英雄 · {skins} 张官方高清原画 · 最高 3750 × 2112',
      heroesTitle: '英雄',
      heroesCount: '显示 {shown} / {total}',
      searchLabel: '搜索英雄或皮肤',
      searchPlaceholder: '搜索英雄 / 皮肤 / 拼音',
      clearSearch: '清空搜索',
      filterLabel: '按职业筛选',
      all: '全部',
      classTank: '坦克',
      classFighter: '战士',
      classAssassin: '刺客',
      classMage: '法师',
      classMarksman: '射手',
      classSupport: '辅助',
      classOther: '其他',
      heroListLabel: '英雄列表',
      heroSkinsCount: '{count} 款皮肤',
      noHeroes: '没有找到匹配的英雄',
      noHeroesHint: '换个关键词，或清除职业筛选再试试。',
      clearFilters: '清除筛选',
      viewerActions: '壁纸操作',
      previewFullscreen: '全屏预览',
      downloadOriginal: '下载原图',
      viewOriginal: '官方原图',
      applyDsh: '设为 DSH 壁纸',
      removeDsh: '取消 DSH 壁纸',
      activeDshHeader: 'DSH 背景：{hero} · {skin}',
      dshBackgroundBadge: 'DSH 界面背景',
      dshWallpaperApplied: '已将「{hero} · {skin}」设为 DSH 界面背景，切回对话或主页即可看到。',
      dshWallpaperAppliedUnpersisted: '已将「{hero} · {skin}」设为 DSH 界面背景；但无法写入本地存储，重启 DSH 后需要重新应用。',
      dshWallpaperRemoved: '已取消 DSH 界面背景壁纸。',
      dshWallpaperRemovedUnpersisted: '已取消 DSH 界面背景；但无法更新本地存储，重启 DSH 后可能恢复。',
      dshWallpaperStaleRemoved: '原先应用的壁纸已不在当前壁纸库中，已取消 DSH 界面背景。',
      newBadge: '新',
      baseSkin: '原皮',
      skinFallback: '皮肤',
      skinsTitle: '皮肤壁纸',
      skinsCount: '{count} 张',
      skinStripLabel: '{hero}的皮肤壁纸',
      skinDate: '上线 {date}',
      resolution: '官方高清原画',
      sync: '同步官方',
      syncing: '同步中…',
      lastSync: '上次同步 {time}',
      neverSynced: '尚未同步 · 当前使用内置快照',
      autoInfo: '每 6 小时自动检查更新',
      syncErrorShort: '同步失败，正在显示本地已有壁纸',
      syncTimeout: '同步耗时较长，请重试',
      loading: '正在载入英雄壁纸…',
      loadFailed: '壁纸库载入失败：{error}',
      retry: '重试',
      syncDone: '已是最新官方数据',
      syncAddedBoth: '发现 {heroes} 位新英雄、{skins} 张新壁纸',
      syncAddedHeroes: '发现 {heroes} 位新英雄',
      syncAddedSkins: '发现 {skins} 张新壁纸',
      syncFailed: '同步失败：{error}',
      imageLoading: '原画载入中…',
      imageFailed: '原画载入失败，请检查网络后重试。',
      imageRetry: '重试载入',
      emptySelection: '请选择一位英雄查看壁纸',
      close: '关闭预览',
      previousSkin: '上一款皮肤',
      nextSkin: '下一款皮肤',
      fullscreenLabel: '{hero} · {skin} 全屏预览',
      skinSourceNote: '壁纸来自王者荣耀官方资料库，版权归腾讯所有。',
      crashed: '壁纸页面出了点问题',
      crashHint: '点击重试继续；如果仍然失败，请刷新页面。你的数据与设置不受影响。',
    }

    const EN = {
      sidebarLabel: 'Honor wallpapers',
      title: 'Honor of Kings · Hero wallpapers',
      subtitle: '{heroes} heroes · {skins} official HD artworks · up to 3750 × 2112',
      heroesTitle: 'Heroes',
      heroesCount: '{shown} of {total}',
      searchLabel: 'Search heroes or skins',
      searchPlaceholder: 'Search heroes, skins, or pinyin',
      clearSearch: 'Clear search',
      filterLabel: 'Filter by class',
      all: 'All',
      classTank: 'Tank',
      classFighter: 'Fighter',
      classAssassin: 'Assassin',
      classMage: 'Mage',
      classMarksman: 'Marksman',
      classSupport: 'Support',
      classOther: 'Other',
      heroListLabel: 'Hero list',
      heroSkinsCount: '{count} skins',
      noHeroes: 'No heroes match your search',
      noHeroesHint: 'Try another keyword or clear the class filter.',
      clearFilters: 'Clear filters',
      viewerActions: 'Wallpaper actions',
      previewFullscreen: 'Fullscreen',
      downloadOriginal: 'Download original',
      viewOriginal: 'Official image',
      applyDsh: 'Set as DSH wallpaper',
      removeDsh: 'Remove DSH wallpaper',
      activeDshHeader: 'DSH background: {hero} · {skin}',
      dshBackgroundBadge: 'DSH background',
      dshWallpaperApplied: '“{hero} · {skin}” is now the DSH background. Open the conversation or home page to see it.',
      dshWallpaperAppliedUnpersisted: '“{hero} · {skin}” is now the DSH background, but it could not be saved locally and will need to be reapplied after restarting DSH.',
      dshWallpaperRemoved: 'Removed the DSH background wallpaper.',
      dshWallpaperRemovedUnpersisted: 'Removed the DSH background, but the local setting could not be updated; it may return after restarting DSH.',
      dshWallpaperStaleRemoved: 'The previously applied wallpaper is no longer in the catalog, so the DSH background was removed.',
      newBadge: 'New',
      baseSkin: 'Base skin',
      skinFallback: 'Skin',
      skinsTitle: 'Skin wallpapers',
      skinsCount: '{count}',
      skinStripLabel: 'Skin wallpapers for {hero}',
      skinDate: 'Released {date}',
      resolution: 'Official HD artwork',
      sync: 'Sync official data',
      syncing: 'Syncing…',
      lastSync: 'Last synced {time}',
      neverSynced: 'Not synced yet · using bundled snapshot',
      autoInfo: 'Checks for updates every 6 hours',
      syncErrorShort: 'Sync failed; showing the local catalog',
      syncTimeout: 'Sync is taking longer than expected; try again',
      loading: 'Loading hero wallpapers…',
      loadFailed: 'Could not load the wallpaper catalog: {error}',
      retry: 'Retry',
      syncDone: 'You have the latest official data',
      syncAddedBoth: '{heroes} new heroes and {skins} new wallpapers found',
      syncAddedHeroes: '{heroes} new heroes found',
      syncAddedSkins: '{skins} new wallpapers found',
      syncFailed: 'Sync failed: {error}',
      imageLoading: 'Loading artwork…',
      imageFailed: 'Could not load the artwork. Check your connection and try again.',
      imageRetry: 'Retry image',
      emptySelection: 'Pick a hero to view wallpapers',
      close: 'Close preview',
      previousSkin: 'Previous skin',
      nextSkin: 'Next skin',
      fullscreenLabel: 'Fullscreen preview of {hero} · {skin}',
      skinSourceNote: 'Wallpapers come from the official Honor of Kings database. All rights belong to Tencent.',
      crashed: 'Something went wrong in the wallpaper page',
      crashHint: 'Press Retry to continue; refresh the page if it happens again. Your data and settings are unaffected.',
    }

    const CSS = `
.hokwp-root { box-sizing: border-box; container-type: inline-size; container-name: hokwp; display: flex; flex-direction: column; height: 100%; min-height: 0; padding-top: calc(20px + var(--dsh-frame-top-clearance, 0px)); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 1.5; }
.hokwp-root *, .hokwp-lightbox * { box-sizing: border-box; }
.hokwp-root button, .hokwp-root input, .hokwp-root a { font-family: inherit; }
.hokwp-icon { display: block; flex: none; }
.hokwp-header { flex: none; display: flex; align-items: center; gap: 16px; flex-wrap: wrap; padding: 10px 22px 14px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.hokwp-brand { display: flex; align-items: center; gap: 12px; flex: 1 1 300px; min-width: 0; }
.hokwp-brand-text { min-width: 0; }
.hokwp-mark { width: 40px; height: 40px; flex: none; display: grid; place-items: center; border-radius: 12px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.hokwp-title { margin: 0; font-size: 18px; line-height: 1.3; font-weight: 600; letter-spacing: .01em; }
.hokwp-subtitle { margin: 3px 0 0; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.hokwp-head-right { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; justify-content: flex-end; margin-left: auto; }
.hokwp-sync-meta { display: flex; flex-direction: column; gap: 1px; text-align: right; font-size: 11px; color: var(--dsw-alias-label-secondary); line-height: 1.45; }
.hokwp-sync-error { color: var(--dsw-alias-state-error-primary); }
.hokwp-applied-dsh { display: flex; align-items: center; gap: 5px; min-width: 0; max-width: 300px; padding: 3px 4px 3px 10px; border-radius: 999px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.35; }
.hokwp-applied-dsh > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hokwp-applied-clear { appearance: none; flex: none; width: 20px; height: 20px; margin: 0; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--dsw-alias-label-secondary); display: grid; place-items: center; cursor: pointer; }
.hokwp-applied-clear:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.hokwp-btn { appearance: none; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 32px; padding: 0 12px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 1.2; font-weight: 500; cursor: pointer; white-space: nowrap; transition: background-color .15s ease, border-color .15s ease, color .15s ease, opacity .15s ease; }
.hokwp-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.hokwp-btn:disabled { opacity: .55; cursor: default; }
.hokwp-btn-primary { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, var(--dsw-alias-border-l1)); color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, var(--dsw-alias-bg-layer-1)); }
.hokwp-btn-primary:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 19%, var(--dsw-alias-bg-layer-1)); }
.hokwp-body { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: 292px minmax(0, 1fr); }
.hokwp-rail { min-width: 0; min-height: 0; display: flex; flex-direction: column; border-right: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); }
.hokwp-rail-head { flex: none; padding: 14px 14px 10px; display: flex; flex-direction: column; gap: 10px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.hokwp-search { position: relative; display: flex; align-items: center; }
.hokwp-search-icon { position: absolute; left: 10px; display: flex; color: var(--dsw-alias-label-secondary); pointer-events: none; }
.hokwp-search input { width: 100%; height: 34px; padding: 0 30px 0 32px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 1.4; outline: none; }
.hokwp-search input::placeholder { color: var(--dsw-alias-label-secondary); opacity: .85; }
.hokwp-search input:focus { border-color: var(--dsw-alias-state-business-primary); }
.hokwp-search-clear { appearance: none; position: absolute; right: 5px; width: 24px; height: 24px; padding: 0; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; display: grid; place-items: center; }
.hokwp-search-clear:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.hokwp-rail-title { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.hokwp-rail-title h2 { margin: 0; font-size: 12px; font-weight: 600; letter-spacing: .04em; color: var(--dsw-alias-label-secondary); }
.hokwp-count { font-size: 11px; color: var(--dsw-alias-label-secondary); white-space: nowrap; }
.hokwp-filters { display: flex; flex-wrap: wrap; gap: 6px; }
.hokwp-chip { appearance: none; border: 1px solid var(--dsw-alias-border-l1); background: transparent; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.2; padding: 6px 10px; border-radius: 999px; cursor: pointer; transition: background-color .15s ease, color .15s ease, border-color .15s ease; }
.hokwp-chip:hover { background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); }
.hokwp-chip[aria-pressed="true"] { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-brand-primary); font-weight: 600; }
.hokwp-rail-list { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 7px 7px 14px; display: flex; flex-direction: column; gap: 1px; scrollbar-width: thin; scrollbar-color: var(--dsw-alias-border-l2) transparent; }
.hokwp-hero { appearance: none; flex: none; width: 100%; border: 0; border-radius: 10px; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; display: flex; align-items: center; gap: 10px; padding: 7px 8px; position: relative; transition: background-color .14s ease; }
.hokwp-hero:hover { background: var(--dsw-alias-bg-layer-1); }
.hokwp-hero[aria-pressed="true"] { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, var(--dsw-alias-bg-layer-1)); }
.hokwp-hero[aria-pressed="true"]::before { content: ""; position: absolute; left: 0; top: 9px; bottom: 9px; width: 3px; border-radius: 0 3px 3px 0; background: var(--dsw-alias-brand-primary); }
.hokwp-hero-avatar { width: 38px; height: 38px; flex: none; border-radius: 9px; object-fit: cover; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-2); display: block; }
.hokwp-hero-avatar-fallback { width: 38px; height: 38px; flex: none; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-2); display: grid; place-items: center; color: var(--dsw-alias-label-secondary); font-weight: 600; }
.hokwp-hero-text { min-width: 0; flex: 1 1 auto; display: flex; flex-direction: column; gap: 1px; }
.hokwp-hero-name { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 13px; font-weight: 500; }
.hokwp-hero-name > span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hokwp-hero-meta { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 11px; color: var(--dsw-alias-label-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hokwp-dot { width: 3px; height: 3px; border-radius: 50%; background: currentColor; flex: none; opacity: .6; }
.hokwp-new { flex: none; display: inline-flex; align-items: center; height: 16px; padding: 0 5px; border-radius: 5px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent); color: var(--dsw-alias-brand-primary); font-size: 10px; font-weight: 600; line-height: 1; }
.hokwp-empty { padding: 28px 16px; text-align: center; color: var(--dsw-alias-label-secondary); display: flex; flex-direction: column; align-items: center; gap: 8px; }
.hokwp-empty strong { margin: 0; color: var(--dsw-alias-label-primary); font-weight: 500; font-size: 13px; }
.hokwp-empty p { margin: 0; font-size: 12px; max-width: 230px; }
.hokwp-main { min-width: 0; min-height: 0; overflow-y: auto; padding: 18px 22px 28px; scrollbar-width: thin; scrollbar-color: var(--dsw-alias-border-l2) transparent; }
.hokwp-viewer { max-width: 1080px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
.hokwp-viewer-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px 16px; flex-wrap: wrap; }
.hokwp-viewer-title { min-width: 0; display: flex; flex-direction: column; gap: 6px; }
.hokwp-viewer-title h2 { margin: 0; font-size: 20px; line-height: 1.2; font-weight: 600; letter-spacing: .01em; }
.hokwp-viewer-sub { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.hokwp-tag { display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border-radius: 6px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1; white-space: nowrap; }
.hokwp-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.hokwp-stage { position: relative; width: 100%; aspect-ratio: 3750 / 2112; overflow: hidden; border-radius: 16px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-2); box-shadow: 0 12px 34px color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent); }
.hokwp-stage > img { display: block; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity .28s ease; }
.hokwp-stage > img[data-loaded="true"] { opacity: 1; }
.hokwp-stage-loading { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: var(--dsw-alias-label-secondary); font-size: 12px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 82%, transparent); pointer-events: none; }
.hokwp-stage-failed { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 24px; text-align: center; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); font-size: 12px; }
.hokwp-stage-failed p { margin: 0; max-width: 360px; }
.hokwp-stage-shade { position: absolute; left: 0; right: 0; bottom: 0; display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; padding: 58px 20px 16px; background: linear-gradient(to top, rgba(0, 0, 0, .82), rgba(0, 0, 0, 0)); color: #fff; pointer-events: none; }
.hokwp-stage-name { margin: 0; font-size: clamp(20px, 2.3vw, 30px); line-height: 1.18; font-weight: 700; letter-spacing: .01em; text-shadow: 0 2px 14px rgba(0, 0, 0, .55); }
.hokwp-stage-meta { margin-top: 6px; display: flex; align-items: center; flex-wrap: wrap; gap: 7px; font-size: 12px; color: rgba(255, 255, 255, .88); text-shadow: 0 1px 8px rgba(0, 0, 0, .55); }
.hokwp-stage-meta .hokwp-dot { opacity: .7; background: currentColor; }
.hokwp-stage-res { flex: none; display: inline-flex; align-items: center; height: 24px; padding: 0 9px; border-radius: 7px; background: rgba(10, 10, 12, .48); border: 1px solid rgba(255, 255, 255, .32); color: #fff; font-size: 11px; white-space: nowrap; backdrop-filter: blur(8px); }
.hokwp-quote { margin: 0; padding-left: 11px; border-left: 2px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 50%, var(--dsw-alias-border-l1)); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.65; }
.hokwp-skins { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.hokwp-skins-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.hokwp-skins-head h3 { margin: 0; font-size: 13px; font-weight: 600; }
.hokwp-skin-list { display: flex; gap: 9px; overflow-x: auto; padding: 2px 2px 9px; scrollbar-width: thin; scrollbar-color: var(--dsw-alias-border-l2) transparent; }
.hokwp-skin { appearance: none; flex: 0 0 90px; width: 90px; display: flex; flex-direction: column; gap: 5px; padding: 5px; border-radius: 11px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); color: inherit; font: inherit; text-align: left; cursor: pointer; transition: border-color .15s ease, background-color .15s ease; }
.hokwp-skin:hover { border-color: var(--dsw-alias-border-l2); }
.hokwp-skin[aria-pressed="true"] { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 65%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, var(--dsw-alias-bg-layer-1)); }
.hokwp-skin-thumb { position: relative; display: block; width: 100%; aspect-ratio: 1; border-radius: 7px; overflow: hidden; background: var(--dsw-alias-bg-layer-2); }
.hokwp-skin-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }
.hokwp-skin-badge { position: absolute; top: 4px; left: 4px; display: inline-flex; align-items: center; height: 16px; padding: 0 4px; border-radius: 4px; background: rgba(0, 0, 0, .62); color: #fff; font-size: 10px; font-weight: 600; line-height: 1; backdrop-filter: blur(4px); }
.hokwp-skin-check { position: absolute; top: 4px; right: 4px; width: 18px; height: 18px; border-radius: 50%; display: grid; place-items: center; background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); box-shadow: 0 1px 6px rgba(0, 0, 0, .25); }
.hokwp-skin-name { display: block; width: 100%; padding: 0 1px 1px; font-size: 11px; line-height: 1.35; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hokwp-note { margin: 2px 0 0; font-size: 11px; color: var(--dsw-alias-label-secondary); }
.hokwp-state { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 28px; text-align: center; color: var(--dsw-alias-label-secondary); }
.hokwp-state > strong { color: var(--dsw-alias-label-primary); font-size: 14px; font-weight: 500; }
.hokwp-state > p { margin: 0; max-width: 460px; font-size: 12px; overflow-wrap: anywhere; }
@keyframes hokwp-spin { to { transform: rotate(360deg); } }
.hokwp-spinner { width: 22px; height: 22px; flex: none; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--dsw-alias-label-secondary) 25%, transparent); border-top-color: var(--dsw-alias-brand-primary); animation: hokwp-spin .85s linear infinite; }
.hokwp-spinner-sm { width: 13px; height: 13px; border-width: 1.5px; }
.hokwp-spin { animation: hokwp-spin .9s linear infinite; }
.hokwp-toast { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); z-index: 11000; max-width: min(92vw, 540px); padding: 10px 14px; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary); box-shadow: 0 10px 30px color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent); font-size: 12px; line-height: 1.5; display: flex; align-items: center; gap: 8px; }
.hokwp-toast-error { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 55%, var(--dsw-alias-border-l2)); }
.hokwp-toast-dot { width: 7px; height: 7px; border-radius: 50%; flex: none; background: var(--dsw-alias-state-success-primary); }
.hokwp-toast-error .hokwp-toast-dot { background: var(--dsw-alias-state-error-primary); }
.hokwp-lightbox { position: fixed; inset: 0; z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 58px 68px 74px; background: rgba(6, 6, 9, .94); }
.hokwp-lightbox-media { position: relative; display: flex; align-items: center; justify-content: center; width: min(calc(100vw - 136px), calc((100vh - 152px) * 1.7756)); max-width: 100%; aspect-ratio: 3750 / 2112; max-height: 100%; }
.hokwp-lightbox-img { display: block; width: 100%; height: 100%; object-fit: contain; border-radius: 10px; box-shadow: 0 24px 90px rgba(0, 0, 0, .55); background: #0b0b0e; opacity: 0; transition: opacity .28s ease; }
.hokwp-lightbox-img[data-loaded="true"] { opacity: 1; }
.hokwp-lightbox-loading, .hokwp-lightbox-failed { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 20px; text-align: center; color: rgba(255, 255, 255, .86); font-size: 12px; pointer-events: none; }
.hokwp-lightbox-failed { pointer-events: auto; border-radius: 10px; background: rgba(12, 12, 16, .55); }
.hokwp-lightbox-failed p { margin: 0; max-width: 360px; }
.hokwp-lightbox .hokwp-spinner { border-color: rgba(255, 255, 255, .22); border-top-color: #fff; }
.hokwp-lightbox-caption { position: absolute; left: 50%; bottom: -48px; transform: translateX(-50%); display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 6px 10px; max-width: min(90vw, 760px); color: rgba(255, 255, 255, .92); font-size: 13px; text-align: center; text-shadow: 0 1px 6px rgba(0, 0, 0, .6); }
.hokwp-lightbox-caption strong { font-weight: 600; }
.hokwp-lightbox-caption span { color: rgba(255, 255, 255, .62); font-size: 11px; }
.hokwp-lightbox-btn { appearance: none; position: absolute; padding: 0; margin: 0; border: 1px solid rgba(255, 255, 255, .26); border-radius: 10px; background: rgba(20, 20, 24, .55); color: #fff; cursor: pointer; display: grid; place-items: center; backdrop-filter: blur(8px); transition: background-color .15s ease, border-color .15s ease; }
.hokwp-lightbox-btn:hover { background: rgba(38, 38, 44, .8); border-color: rgba(255, 255, 255, .42); }
.hokwp-lightbox-close { top: 18px; right: 20px; width: 38px; height: 38px; }
.hokwp-lightbox-nav { top: 50%; transform: translateY(-50%); width: 42px; height: 64px; }
.hokwp-lightbox-prev { left: 16px; }
.hokwp-lightbox-next { right: 16px; }
.hokwp-root button:focus-visible, .hokwp-root a:focus-visible, .hokwp-root input:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 2px; }
.hokwp-lightbox button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
@container hokwp (max-width: 980px) {
  .hokwp-body { grid-template-columns: 250px minmax(0, 1fr); }
  .hokwp-main { padding: 16px 16px 24px; }
}
@container hokwp (max-width: 760px) {
  .hokwp-header { padding: 8px 14px 12px; gap: 10px; }
  .hokwp-head-right { margin-left: 0; width: 100%; justify-content: space-between; }
  .hokwp-sync-meta { text-align: left; }
  .hokwp-body { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
  .hokwp-rail { max-height: 46vh; border-right: 0; border-bottom: 1px solid var(--dsw-alias-border-l1); }
  .hokwp-rail-head { padding: 10px 12px 8px; gap: 8px; }
  .hokwp-rail-list { padding: 5px 6px 8px; }
  .hokwp-hero-avatar, .hokwp-hero-avatar-fallback { width: 32px; height: 32px; border-radius: 8px; }
  .hokwp-main { padding: 12px 12px 22px; }
  .hokwp-viewer { gap: 12px; }
  .hokwp-viewer-title h2 { font-size: 18px; }
  .hokwp-stage { border-radius: 12px; }
  .hokwp-stage-shade { padding: 44px 14px 12px; }
  .hokwp-stage-res { display: none; }
  .hokwp-actions { width: 100%; }
  .hokwp-actions .hokwp-btn { flex: 1 1 auto; }
}
@container hokwp (max-width: 420px) {
  .hokwp-title { font-size: 16px; }
  .hokwp-btn { padding: 0 10px; min-height: 31px; }
  .hokwp-hero { padding: 6px 7px; gap: 8px; }
  .hokwp-skin { flex-basis: 82px; width: 82px; }
}
@media (max-width: 760px) {
  .hokwp-lightbox { padding: 58px 8px 74px; }
  .hokwp-lightbox-media { width: min(calc(100vw - 16px), calc((100vh - 160px) * 1.7756)); }
  .hokwp-lightbox-nav { width: 36px; height: 52px; }
  .hokwp-lightbox-prev { left: 8px; }
  .hokwp-lightbox-next { right: 8px; }
  .hokwp-lightbox-close { top: 12px; right: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .hokwp-root *, .hokwp-lightbox * { transition-duration: .01ms !important; animation-duration: .01ms !important; animation-iteration-count: 1 !important; scroll-behavior: auto !important; }
}
`

    function fmt(template, vars = {}) {
      return String(template ?? '').replace(/\{(\w+)\}/g, (match, key) => (Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match))
    }

    function api(path) {
      const relative = String(path ?? '').replace(/^\/+/, '')
      if (typeof document === 'undefined') return `/${relative}`
      const url = new URL(relative, document.baseURI)
      return `${url.pathname}${url.search}${url.hash}`
    }

    function wallUrl(key, variant, nonce = 0, download = false) {
      const params = new URLSearchParams({ key, variant })
      if (nonce > 0) params.set('v', String(nonce))
      if (download) params.set('download', '1')
      return api(`/hok-wallpapers/image?${params.toString()}`)
    }

    function dateMs(value) {
      if (!value) return 0
      const parsed = Date.parse(`${value}T00:00:00Z`)
      return Number.isNaN(parsed) ? 0 : parsed
    }

    function formatDateTime(value) {
      const parsed = Date.parse(value ?? '')
      if (!Number.isFinite(parsed)) return ''
      try {
        return new Intl.DateTimeFormat(undefined, {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date(parsed))
      } catch {
        return new Date(parsed).toLocaleString()
      }
    }

    function readPreferences() {
      const fallback = { heroId: null, skinByHero: {} }
      try {
        if (typeof window === 'undefined' || !window.localStorage) return fallback
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (!raw) return fallback
        const parsed = JSON.parse(raw)
        if (!parsed || typeof parsed !== 'object') return fallback
        return {
          heroId: typeof parsed.heroId === 'string' ? parsed.heroId : null,
          skinByHero:
            parsed.skinByHero && typeof parsed.skinByHero === 'object' && !Array.isArray(parsed.skinByHero)
              ? parsed.skinByHero
              : {},
        }
      } catch {
        return fallback
      }
    }

    function writePreferences(preferences) {
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
        }
      } catch {
        // A browser with storage disabled still gets a fully working gallery;
        // only the remembered selection is lost.
      }
    }

    function readDshWallpaper() {
      try {
        if (typeof window === 'undefined' || !window.localStorage) return null
        const raw = window.localStorage.getItem(DSH_WALLPAPER_STORAGE_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw)
        if (!parsed || typeof parsed !== 'object' || typeof parsed.skinKey !== 'string' || !parsed.skinKey) {
          return null
        }
        return {
          heroId: typeof parsed.heroId === 'string' ? parsed.heroId : '',
          heroName: typeof parsed.heroName === 'string' ? parsed.heroName : '',
          skinKey: parsed.skinKey,
          skinName: typeof parsed.skinName === 'string' ? parsed.skinName : '',
        }
      } catch {
        return null
      }
    }

    function writeDshWallpaper(value) {
      try {
        if (typeof window === 'undefined' || !window.localStorage) return false
        if (value) window.localStorage.setItem(DSH_WALLPAPER_STORAGE_KEY, JSON.stringify(value))
        else window.localStorage.removeItem(DSH_WALLPAPER_STORAGE_KEY)
        return true
      } catch {
        // The background remains active for this session when storage is blocked.
        return false
      }
    }

    /**
     * The gallery and the shell-wide background sheet are separate slot entries,
     * so they share the applied wallpaper through this small store. The choice is
     * written to localStorage, making the DSH background survive reloads while the
     * style element itself stays owned by the overlay slot and disappears cleanly
     * when the plugin is disabled.
     */
    function createDshWallpaperStore() {
      let current = readDshWallpaper()
      const listeners = new Set()
      const emit = () => {
        for (const listener of [...listeners]) {
          try {
            listener()
          } catch {
            // One broken subscriber must not keep the others from updating.
          }
        }
      }
      return {
        get: () => current,
        set: (value) => {
          if (!value || typeof value.skinKey !== 'string' || !value.skinKey) {
            current = null
          } else {
            current = {
              heroId: typeof value.heroId === 'string' ? value.heroId : '',
              heroName: typeof value.heroName === 'string' ? value.heroName : '',
              skinKey: value.skinKey,
              skinName: typeof value.skinName === 'string' ? value.skinName : '',
            }
          }
          const persisted = writeDshWallpaper(current)
          emit()
          return persisted
        },
        clear: () => {
          current = null
          const persisted = writeDshWallpaper(null)
          emit()
          return persisted
        },
        syncFromStorage: () => {
          const next = readDshWallpaper()
          const same =
            (current === null && next === null) ||
            (current &&
              next &&
              current.heroId === next.heroId &&
              current.heroName === next.heroName &&
              current.skinKey === next.skinKey &&
              current.skinName === next.skinName)
          if (!same) {
            current = next
            emit()
          }
        },
        subscribe: (listener) => {
          listeners.add(listener)
          return () => {
            listeners.delete(listener)
          }
        },
      }
    }

    function useDshWallpaper(store) {
      const [value, setValue] = useState(() => store.get())
      useEffect(() => {
        const update = () => setValue(store.get())
        update()
        return store.subscribe(update)
      }, [store])
      return value
    }

    function buildDshBackgroundCss(imageUrl) {
      // Encode the characters that could terminate the CSS url() token. The URL is
      // generated by wallUrl() from a catalog key, so this is an extra guard rather
      // than a path for untrusted input.
      const safeUrl = String(imageUrl).replace(/["\\\r\n]/g, (character) => encodeURIComponent(character))
      const wash = 'color-mix(in srgb, var(--dsw-alias-bg-base) 58%, transparent)'
      return [
        ':root [data-conversation-content],',
        ":root [data-slot='sidebar'] > * {",
        `  background-image: linear-gradient(${wash}, ${wash}), url("${safeUrl}") !important;`,
        '  background-size: cover !important;',
        '  background-position: center !important;',
        '  background-repeat: no-repeat !important;',
        '  background-attachment: fixed !important;',
        '}',
      ].join('\n')
    }

    function AppWallpaper({ store }) {
      const applied = useDshWallpaper(store)
      if (!applied?.skinKey) return null
      return h(
        'style',
        { 'data-hokwp-dsh-wallpaper': applied.skinKey },
        buildDshBackgroundCss(wallUrl(applied.skinKey, 'a')),
      )
    }

    const fallbackDshWallpaperStore = createDshWallpaperStore()

    function classLabel(t, classKey) {
      return t(CLASS_LABEL_KEY[classKey] ?? 'classOther')
    }

    function pickDefaultSkin(hero) {
      if (!hero?.skins?.length) return null
      return hero.skins.find((skin) => !skin.isBase) ?? hero.skins[0]
    }

    function heroAvatar(hero) {
      const base = hero.skins.find((skin) => skin.isBase)
      const skin = base ?? hero.skins.find((item) => item.e)
      return skin?.e ? wallUrl(skin.key, 'e') : ''
    }

    function findLatestSkin(heroes) {
      let best = null
      for (const hero of heroes) {
        for (const skin of hero.skins) {
          const value = dateMs(skin.releaseDate)
          if (!best || value > best.value) best = { hero, skin, value }
        }
      }
      return best
    }

    function resolveSelection(catalog, preferences) {
      const heroes = (catalog?.heroes ?? []).filter((hero) => Array.isArray(hero.skins) && hero.skins.length > 0)
      if (heroes.length === 0) return { heroId: null, skinKey: null }
      const rememberedHero = preferences?.heroId ? heroes.find((hero) => hero.id === preferences.heroId) : null
      if (rememberedHero) {
        const rememberedKey = preferences?.skinByHero?.[rememberedHero.id]
        const skin =
          rememberedHero.skins.find((item) => item.key === rememberedKey) ?? pickDefaultSkin(rememberedHero)
        if (skin) return { heroId: rememberedHero.id, skinKey: skin.key }
      }
      const latest = findLatestSkin(heroes)
      if (latest?.hero && latest.skin) return { heroId: latest.hero.id, skinKey: latest.skin.key }
      const firstHero = heroes[0]
      const firstSkin = pickDefaultSkin(firstHero)
      return { heroId: firstHero.id, skinKey: firstSkin?.key ?? null }
    }

    function iconProps(size = 14) {
      return {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: false,
        className: 'hokwp-icon',
      }
    }

    function IconSearch({ size = 14 } = {}) {
      return h('svg', iconProps(size), h('circle', { cx: 11, cy: 11, r: 7 }), h('path', { d: 'M20 20l-3.6-3.6' }))
    }

    function IconClose({ size = 14 } = {}) {
      return h('svg', iconProps(size), h('path', { d: 'M6 6l12 12M18 6L6 18' }))
    }

    function IconSync({ size = 14 } = {}) {
      return h(
        'svg',
        iconProps(size),
        h('path', { d: 'M20 11a8 8 0 0 0-14.9-4M4 3v4h4' }),
        h('path', { d: 'M4 13a8 8 0 0 0 14.9 4M20 21v-4h-4' }),
      )
    }

    function IconFullscreen({ size = 14 } = {}) {
      return h(
        'svg',
        iconProps(size),
        h('path', { d: 'M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M3 16v3a2 2 0 0 0 2 2h3' }),
      )
    }

    function IconDownload({ size = 14 } = {}) {
      return h(
        'svg',
        iconProps(size),
        h('path', { d: 'M12 3v12M7.5 10.5L12 15l4.5-4.5M4 21h16' }),
      )
    }

    function IconWallpaper({ size = 14 } = {}) {
      return h(
        'svg',
        iconProps(size),
        h('rect', { x: 3, y: 4.5, width: 18, height: 13, rx: 2.5 }),
        h('path', { d: 'M8 20.5h8M12 17.5v3' }),
        h('path', { d: 'M6.2 14l3.3-3.3 2.6 2.6 2-2 3.7 3.7' }),
      )
    }

    function IconExternal({ size = 14 } = {}) {
      return h(
        'svg',
        iconProps(size),
        h('path', { d: 'M14 3h7v7M21 3l-9 9' }),
        h('path', { d: 'M10 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5' }),
      )
    }

    function IconCheck({ size = 12 } = {}) {
      return h('svg', iconProps(size), h('path', { d: 'M5 12.5l4.2 4.2L19 6.5' }))
    }

    function IconChevronLeft({ size = 20 } = {}) {
      return h('svg', iconProps(size), h('path', { d: 'M15 5l-7 7 7 7' }))
    }

    function IconChevronRight({ size = 20 } = {}) {
      return h('svg', iconProps(size), h('path', { d: 'M9 5l7 7-7 7' }))
    }

    function BrandMark({ size = 24 } = {}) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 36 36', 'aria-hidden': true, focusable: false, style: { display: 'block' } },
        h('rect', { x: 6, y: 8.5, width: 24, height: 19, rx: 5, fill: 'none', stroke: '#d0534d', strokeWidth: 2.1 }),
        h('circle', { cx: 23.5, cy: 14, r: 2, fill: '#e2b45c' }),
        h('path', {
          d: 'M9 24 14 18.5 17.5 22 20.5 19 27.5 24.5',
          fill: 'none',
          stroke: '#c94343',
          strokeWidth: 2.2,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      )
    }

    function SidebarIcon({ size = 16 } = {}) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 36 36',
          fill: 'none',
          'aria-hidden': true,
          focusable: false,
          style: { display: 'block' },
        },
        h('rect', { x: 6, y: 8.5, width: 24, height: 19, rx: 5, stroke: 'currentColor', strokeWidth: 2 }),
        h('circle', { cx: 23.5, cy: 14, r: 2, fill: 'currentColor', opacity: '.65' }),
        h('path', {
          d: 'M9 24 14 18.5 17.5 22 20.5 19 27.5 24.5',
          stroke: 'currentColor',
          strokeWidth: 2,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      )
    }

    class WallpaperBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { error: null }
      }

      static getDerivedStateFromError(error) {
        return { error }
      }

      componentDidCatch(error) {
        try {
          console.error('[hok-wallpapers] wallpaper UI crashed', error)
        } catch {
          // Logging is best-effort only.
        }
      }

      render() {
        if (!this.state.error) return this.props.children
        const t = this.props.t
        return h(
          'div',
          { className: 'hokwp-root hokwp-state' },
          h('style', null, CSS),
          h('strong', null, t('crashed')),
          h('p', null, t('crashHint')),
          h(
            'button',
            {
              type: 'button',
              className: 'hokwp-btn hokwp-btn-primary',
              onClick: () => this.setState({ error: null }),
            },
            t('retry'),
          ),
        )
      }
    }

    function WallpaperPage(props) {
      const { t } = props
      const portalHook = typeof props.useDocumentPortal === 'function' ? props.useDocumentPortal : () => null
      const Portal = portalHook()
      const dshWallpaperStore = props.dshWallpaperStore ?? fallbackDshWallpaperStore
      const appliedDshWallpaper = useDshWallpaper(dshWallpaperStore)

      const [catalog, setCatalog] = useState(null)
      const [phase, setPhase] = useState('loading')
      const [loadError, setLoadError] = useState('')
      const [reloadToken, setReloadToken] = useState(0)
      const [preferences, setPreferences] = useState(readPreferences)
      const preferencesRef = useRef(preferences)
      preferencesRef.current = preferences
      const [selection, setSelection] = useState({ heroId: null, skinKey: null })
      const [query, setQuery] = useState('')
      const [classFilter, setClassFilter] = useState('all')
      const [lightboxOpen, setLightboxOpen] = useState(false)
      const [syncingNow, setSyncingNow] = useState(false)
      const [syncStuck, setSyncStuck] = useState(false)
      const [toast, setToast] = useState(null)
      const [imageRetry, setImageRetry] = useState(0)
      const [loadedImageKey, setLoadedImageKey] = useState('')
      const [failedImageKey, setFailedImageKey] = useState('')
      const stripRef = useRef(null)
      const skinRefs = useRef(new Map())
      const lightboxRef = useRef(null)
      const mainRef = useRef(null)
      const closeButtonRef = useRef(null)
      const fullscreenButtonRef = useRef(null)

      const fetchCatalog = useCallback(async () => {
        const response = await fetch(api('/hok-wallpapers/catalog'), {
          cache: 'no-store',
          headers: { accept: 'application/json' },
        })
        let body = null
        try {
          body = await response.json()
        } catch {
          // The message below carries the HTTP status when the body is not JSON.
        }
        if (!response.ok) {
          throw new Error(body?.error || body?.lastError || `HTTP ${response.status}`)
        }
        if (!body || !Array.isArray(body.heroes) || body.heroes.length === 0) {
          throw new Error('invalid catalog response')
        }
        return body
      }, [])

      const applyCatalog = useCallback((next) => {
        if (!next?.meta?.syncing) setSyncStuck(false)
        setCatalog(next)
        setSelection((current) => {
          const hero = next.heroes.find((item) => item.id === current.heroId)
          if (hero && hero.skins.some((skin) => skin.key === current.skinKey)) return current
          return resolveSelection(next, preferencesRef.current)
        })
      }, [])

      useEffect(() => {
        let cancelled = false
        setPhase('loading')
        setLoadError('')
        fetchCatalog()
          .then((data) => {
            if (cancelled) return
            applyCatalog(data)
            setPhase('ready')
          })
          .catch((error) => {
            if (cancelled) return
            setLoadError(error?.message || String(error))
            setPhase('error')
          })
        return () => {
          cancelled = true
        }
      }, [fetchCatalog, applyCatalog, reloadToken])

      const syncing = Boolean(catalog?.meta?.syncing)
      useEffect(() => {
        if (!syncing || syncStuck || syncingNow) return undefined
        let cancelled = false
        let attempts = 0
        let timer
        const check = async () => {
          attempts += 1
          try {
            const next = await fetchCatalog()
            if (cancelled) return
            if (next.meta?.syncing && attempts >= 40) {
              // Stop polling so the Sync button cannot remain disabled forever,
              // and surface a retryable timeout in the header.
              setSyncStuck(true)
              return
            }
            applyCatalog(next)
            if (next.meta?.syncing) timer = setTimeout(check, 2500)
          } catch {
            if (cancelled) return
            if (attempts >= 40) {
              setSyncStuck(true)
              return
            }
            timer = setTimeout(check, 3500)
          }
        }
        timer = setTimeout(check, 2200)
        return () => {
          cancelled = true
          clearTimeout(timer)
        }
      }, [syncing, syncStuck, syncingNow, fetchCatalog, applyCatalog])

      // The Host refreshes a stale catalog on its own, including while this
      // page stays open. Poll its tiny status document so a long-lived page
      // notices a completed background sync and shows newly released heroes
      // without needing a reload.
      useEffect(() => {
        if (phase !== 'ready' || !catalog) return undefined
        let cancelled = false
        const currentBuiltAt = catalog.meta?.builtAt ?? ''
        const currentError = catalog.meta?.lastError ?? null
        const check = async () => {
          try {
            const response = await fetch(api('/hok-wallpapers/status'), {
              cache: 'no-store',
              headers: { accept: 'application/json' },
            })
            if (!response.ok) return
            const status = await response.json()
            if (cancelled) return
            if (status.syncing) {
              // A fresh background run deserves a fresh polling budget.
              setSyncStuck(false)
              const next = await fetchCatalog()
              if (!cancelled) applyCatalog(next)
              return
            }
            if (status.builtAt !== currentBuiltAt || (status.lastError ?? null) !== currentError) {
              const next = await fetchCatalog()
              if (!cancelled) applyCatalog(next)
            }
          } catch {
            // A failed status probe is silent; the next tick or a manual sync
            // retries, and the current catalog stays usable.
          }
        }
        const timer = setInterval(check, 2 * 60 * 1000)
        const wake = () => {
          if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
          check()
        }
        if (typeof window !== 'undefined') {
          window.addEventListener('focus', wake)
        }
        if (typeof document !== 'undefined') {
          document.addEventListener('visibilitychange', wake)
        }
        return () => {
          cancelled = true
          clearInterval(timer)
          if (typeof window !== 'undefined') window.removeEventListener('focus', wake)
          if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', wake)
        }
      }, [phase, catalog, fetchCatalog, applyCatalog])

      useEffect(() => {
        if (!selection.heroId || !selection.skinKey) return
        setPreferences((current) => {
          if (
            current.heroId === selection.heroId &&
            current.skinByHero[selection.heroId] === selection.skinKey
          ) {
            return current
          }
          const next = {
            heroId: selection.heroId,
            skinByHero: { ...current.skinByHero, [selection.heroId]: selection.skinKey },
          }
          writePreferences(next)
          return next
        })
      }, [selection])

      useEffect(() => {
        if (!toast) return undefined
        const timer = setTimeout(() => setToast(null), 5200)
        return () => clearTimeout(timer)
      }, [toast])

      const heroes = catalog?.heroes ?? []
      const allSkins = useMemo(() => heroes.flatMap((hero) => hero.skins), [heroes])
      const newestMs = useMemo(
        () =>
          allSkins.reduce((latest, skin) => {
            const value = dateMs(skin.releaseDate)
            return value > latest ? value : latest
          }, 0),
        [allSkins],
      )
      // "New" means released within the last 45 days, using whichever is later:
      // the browser clock or the newest release in the catalog. A stale catalog
      // therefore stops advertising months-old skins as new.
      const isRecent = (value) => {
        const parsed = dateMs(value)
        return parsed > 0 && parsed >= Math.max(newestMs, Date.now()) - RECENT_WINDOW_MS
      }
      const classesPresent = useMemo(
        () => CLASS_ORDER.filter((classKey) => heroes.some((hero) => hero.classKey === classKey)),
        [heroes],
      )
      const activeClass = classFilter !== 'all' && classesPresent.includes(classFilter) ? classFilter : 'all'
      const normalizedQuery = query.trim().toLowerCase()
      const filteredHeroes = useMemo(() => {
        return heroes.filter((hero) => {
          if (activeClass !== 'all' && hero.classKey !== activeClass) return false
          if (!normalizedQuery) return true
          if (hero.name.toLowerCase().includes(normalizedQuery)) return true
          if (hero.pinyin && hero.pinyin.toLowerCase().includes(normalizedQuery)) return true
          if (hero.lane && hero.lane.toLowerCase().includes(normalizedQuery)) return true
          return hero.skins.some((skin) => skin.name.toLowerCase().includes(normalizedQuery))
        })
      }, [heroes, normalizedQuery, activeClass])

      const selectedHero = heroes.find((hero) => hero.id === selection.heroId) ?? null
      const selectedSkin =
        selectedHero?.skins.find((skin) => skin.key === selection.skinKey) ??
        (selectedHero ? pickDefaultSkin(selectedHero) : null)
      const selectableSkins = selectedHero?.skins ?? []
      const selectedIndex = selectedSkin ? selectableSkins.findIndex((skin) => skin.key === selectedSkin.key) : -1
      const busy = syncingNow || (syncing && !syncStuck)
      const activeImageKey = selectedSkin ? `${selectedSkin.key}:${imageRetry}` : ''
      const activeImageLoaded = activeImageKey !== '' && loadedImageKey === activeImageKey
      const activeImageFailed = activeImageKey !== '' && failedImageKey === activeImageKey
      const activeImageSrc = selectedSkin ? wallUrl(selectedSkin.key, 'a', imageRetry) : ''
      const isCurrentDshApplied = Boolean(
        appliedDshWallpaper?.skinKey && selectedSkin && appliedDshWallpaper.skinKey === selectedSkin.key,
      )

      useEffect(() => {
        if (mainRef.current) mainRef.current.scrollTop = 0
      }, [selectedHero?.id])

      // If a catalog refresh removes the skin that is currently used as the DSH
      // background, clear the stale choice instead of leaving a broken image URL
      // behind. This only runs after a catalog has actually loaded, so an offline
      // load failure never removes a working (cached) choice.
      useEffect(() => {
        if (!catalog || !appliedDshWallpaper?.skinKey) return
        let exists = false
        for (const hero of catalog.heroes) {
          if (hero.skins.some((skin) => skin.key === appliedDshWallpaper.skinKey)) {
            exists = true
            break
          }
        }
        if (!exists) {
          dshWallpaperStore.clear()
          setToast({ kind: 'error', text: t('dshWallpaperStaleRemoved'), id: Date.now() })
        }
      }, [catalog, appliedDshWallpaper?.skinKey, dshWallpaperStore])

      const chooseHero = useCallback((hero, preferredSkinKey = null) => {
        const candidate = preferredSkinKey ?? preferencesRef.current.skinByHero[hero.id]
        const skin = hero.skins.find((item) => item.key === candidate) ?? pickDefaultSkin(hero)
        if (!skin) return
        setSelection({ heroId: hero.id, skinKey: skin.key })
        setImageRetry(0)
      }, [])

      const chooseSkin = useCallback((heroId, skinKey) => {
        setSelection({ heroId, skinKey })
        setImageRetry(0)
      }, [])

      const stepSkin = useCallback(
        (delta) => {
          if (!selectedHero || selectableSkins.length < 2 || selectedIndex < 0) return
          const nextIndex = (selectedIndex + delta + selectableSkins.length) % selectableSkins.length
          chooseSkin(selectedHero.id, selectableSkins[nextIndex].key)
        },
        [selectedHero, selectableSkins, selectedIndex, chooseSkin],
      )

      const closeLightbox = useCallback(() => {
        setLightboxOpen(false)
        try {
          fullscreenButtonRef.current?.focus()
        } catch {
          // Focus restoration is a progressive enhancement.
        }
      }, [])

      useEffect(() => {
        if (lightboxOpen) closeButtonRef.current?.focus()
      }, [lightboxOpen])

      useEffect(() => {
        if (!lightboxOpen) return undefined
        const handleKey = (event) => {
          if (event.key === 'Tab') {
            const container = lightboxRef.current
            if (container) {
              const focusables = Array.from(container.querySelectorAll('button:not([disabled]), a[href]'))
              if (focusables.length > 0) {
                const first = focusables[0]
                const last = focusables[focusables.length - 1]
                const active = document.activeElement
                const inside = container.contains(active)
                if (event.shiftKey && (!inside || active === first)) {
                  event.preventDefault()
                  last.focus()
                } else if (!event.shiftKey && (!inside || active === last)) {
                  event.preventDefault()
                  first.focus()
                }
              }
            }
          } else if (event.key === 'Escape') {
            event.preventDefault()
            closeLightbox()
          } else if (event.key === 'ArrowLeft') {
            event.preventDefault()
            stepSkin(-1)
          } else if (event.key === 'ArrowRight') {
            event.preventDefault()
            stepSkin(1)
          }
        }
        window.addEventListener('keydown', handleKey)
        return () => window.removeEventListener('keydown', handleKey)
      }, [lightboxOpen, closeLightbox, stepSkin])

      useEffect(() => {
        if (!selectedSkin) return
        const strip = stripRef.current
        const item = skinRefs.current.get(selectedSkin.key)
        if (!strip || !item) return
        const stripRect = strip.getBoundingClientRect()
        const itemRect = item.getBoundingClientRect()
        const rawTarget = strip.scrollLeft + (itemRect.left - stripRect.left) - (stripRect.width - itemRect.width) / 2
        const maxScroll = Math.max(0, strip.scrollWidth - strip.clientWidth)
        const target = Math.min(maxScroll, Math.max(0, rawTarget))
        let reduce = false
        try {
          reduce =
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        } catch {
          reduce = false
        }
        try {
          strip.scrollTo({ left: target, behavior: reduce ? 'auto' : 'smooth' })
        } catch {
          strip.scrollLeft = target
        }
      }, [selectedHero?.id, selectedSkin?.key])

      function clearFilters() {
        setQuery('')
        setClassFilter('all')
      }

      function clearDshWallpaper() {
        const persisted = dshWallpaperStore.clear()
        setToast({
          kind: 'success',
          text: persisted ? t('dshWallpaperRemoved') : t('dshWallpaperRemovedUnpersisted'),
          id: Date.now(),
        })
      }

      function toggleDshWallpaper() {
        if (!selectedHero || !selectedSkin) return
        if (isCurrentDshApplied) {
          clearDshWallpaper()
          return
        }
        const persisted = dshWallpaperStore.set({
          heroId: selectedHero.id,
          heroName: selectedHero.name,
          skinKey: selectedSkin.key,
          skinName: selectedSkin.name,
        })
        setToast({
          kind: 'success',
          text: fmt(persisted ? t('dshWallpaperApplied') : t('dshWallpaperAppliedUnpersisted'), {
            hero: selectedHero.name,
            skin: selectedSkin.name,
          }),
          id: Date.now(),
        })
      }

      async function syncNow() {
        if (busy) return
        setSyncingNow(true)
        setSyncStuck(false)
        try {
          const response = await fetch(api('/hok-wallpapers/update'), {
            method: 'POST',
            headers: { accept: 'application/json', 'content-type': 'application/json' },
            body: '{}',
          })
          let body = null
          try {
            body = await response.json()
          } catch {
            // Reported with the HTTP status below.
          }
          if (!response.ok || !body || body.ok !== true) {
            if (body?.catalog) applyCatalog(body.catalog)
            throw new Error(body?.error || `HTTP ${response.status}`)
          }
          applyCatalog(body.catalog ?? (await fetchCatalog()))
          const summary = body.summary ?? {}
          const newHeroes = Array.isArray(summary.addedHeroes) ? summary.addedHeroes.length : 0
          const newSkins = Array.isArray(summary.addedSkins) ? summary.addedSkins.length : 0
          let text = t('syncDone')
          if (newHeroes > 0 && newSkins > 0) {
            text = fmt(t('syncAddedBoth'), { heroes: newHeroes, skins: newSkins })
          } else if (newHeroes > 0) {
            text = fmt(t('syncAddedHeroes'), { heroes: newHeroes })
          } else if (newSkins > 0) {
            text = fmt(t('syncAddedSkins'), { skins: newSkins })
          }
          setToast({ kind: 'success', text, id: Date.now() })
        } catch (error) {
          setToast({
            kind: 'error',
            text: fmt(t('syncFailed'), { error: error?.message || String(error) }),
            id: Date.now(),
          })
        } finally {
          setSyncingNow(false)
        }
      }

      const lastSync = formatDateTime(catalog?.meta?.lastSyncedAt || '')
      const syncError = !busy && (syncStuck || Boolean(catalog?.meta?.lastError))
      const syncErrorText = syncStuck ? t('syncTimeout') : t('syncErrorShort')

      const header = h(
        'header',
        { className: 'hokwp-header' },
        h(
          'div',
          { className: 'hokwp-brand' },
          h('span', { className: 'hokwp-mark', 'aria-hidden': true }, h(BrandMark, { size: 24 })),
          h(
            'div',
            { className: 'hokwp-brand-text' },
            h('h1', { className: 'hokwp-title' }, t('title')),
            catalog
              ? h(
                  'p',
                  { className: 'hokwp-subtitle' },
                  fmt(t('subtitle'), { heroes: catalog.meta?.heroCount ?? heroes.length, skins: catalog.meta?.skinCount ?? allSkins.length }),
                )
              : null,
          ),
        ),
        h(
          'div',
          { className: 'hokwp-head-right' },
          appliedDshWallpaper
            ? h(
                'div',
                { className: 'hokwp-applied-dsh' },
                h(
                  'span',
                  null,
                  fmt(t('activeDshHeader'), {
                    hero: appliedDshWallpaper.heroName || appliedDshWallpaper.heroId || 'DSH',
                    skin: appliedDshWallpaper.skinName || appliedDshWallpaper.skinKey,
                  }),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'hokwp-applied-clear',
                    'aria-label': t('removeDsh'),
                    title: t('removeDsh'),
                    onClick: clearDshWallpaper,
                  },
                  h(IconClose, { size: 12 }),
                ),
              )
            : null,
          catalog
            ? h(
                'div',
                { className: 'hokwp-sync-meta', 'aria-live': 'polite' },
                h('span', null, lastSync ? fmt(t('lastSync'), { time: lastSync }) : t('neverSynced')),
                h(
                  'span',
                  { className: syncError ? 'hokwp-sync-error' : undefined },
                  syncError ? syncErrorText : t('autoInfo'),
                ),
              )
            : null,
          h(
            'button',
            {
              type: 'button',
              className: 'hokwp-btn hokwp-btn-primary',
              disabled: busy || phase !== 'ready',
              'aria-busy': busy ? 'true' : undefined,
              onClick: syncNow,
            },
            busy
              ? h('span', { className: 'hokwp-spinner hokwp-spinner-sm', 'aria-hidden': true })
              : h(IconSync, { size: 14 }),
            busy ? t('syncing') : t('sync'),
          ),
        ),
      )

      let body = null
      if (phase === 'loading' && !catalog) {
        body = h(
          'div',
          { className: 'hokwp-state' },
          h('span', { className: 'hokwp-spinner', 'aria-hidden': true }),
          h('strong', null, t('loading')),
        )
      } else if (phase === 'error' && !catalog) {
        body = h(
          'div',
          { className: 'hokwp-state' },
          h('strong', null, fmt(t('loadFailed'), { error: loadError || 'unknown error' })),
          h(
            'button',
            {
              type: 'button',
              className: 'hokwp-btn hokwp-btn-primary',
              onClick: () => setReloadToken((value) => value + 1),
            },
            t('retry'),
          ),
        )
      } else if (catalog && selectedHero && selectedSkin) {
        const hero = selectedHero
        const skin = selectedSkin
        const skinCount = hero.skins.length
        const downloadHref = wallUrl(skin.key, 'a', 0, true)
        const downloadName = `${hero.name}-${skin.name}.jpg`
        const qualityLabel = skin.isBase ? t('baseSkin') : skin.quality || t('skinFallback')
        const stageMeta = [
          hero.name,
          qualityLabel,
          skin.releaseDate ? fmt(t('skinDate'), { date: skin.releaseDate }) : '',
          isCurrentDshApplied ? t('dshBackgroundBadge') : '',
        ].filter(Boolean)

        const rail = h(
          'aside',
          { className: 'hokwp-rail' },
          h(
            'div',
            { className: 'hokwp-rail-head' },
            h(
              'div',
              { className: 'hokwp-search', role: 'search' },
              h('span', { className: 'hokwp-search-icon', 'aria-hidden': true }, h(IconSearch, { size: 14 })),
              h('input', {
                type: 'text',
                value: query,
                placeholder: t('searchPlaceholder'),
                'aria-label': t('searchLabel'),
                spellCheck: false,
                autoComplete: 'off',
                onChange: (event) => setQuery(event.target.value),
              }),
              query
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: 'hokwp-search-clear',
                      'aria-label': t('clearSearch'),
                      onClick: () => setQuery(''),
                    },
                    h(IconClose, { size: 13 }),
                  )
                : null,
            ),
            h(
              'div',
              { className: 'hokwp-rail-title' },
              h('h2', null, t('heroesTitle')),
              h('span', { className: 'hokwp-count' }, fmt(t('heroesCount'), { shown: filteredHeroes.length, total: heroes.length })),
            ),
            h(
              'div',
              { className: 'hokwp-filters', role: 'group', 'aria-label': t('filterLabel') },
              [{ key: 'all', label: t('all') }, ...classesPresent.map((key) => ({ key, label: classLabel(t, key) }))].map(
                (chip) =>
                  h(
                    'button',
                    {
                      key: chip.key,
                      type: 'button',
                      className: 'hokwp-chip',
                      'aria-pressed': activeClass === chip.key,
                      onClick: () => setClassFilter(chip.key),
                    },
                    chip.label,
                  ),
              ),
            ),
          ),
          h(
            'nav',
            { className: 'hokwp-rail-list', 'aria-label': t('heroListLabel') },
            filteredHeroes.length === 0
              ? h(
                  'div',
                  { className: 'hokwp-empty' },
                  h('strong', null, t('noHeroes')),
                  h('p', null, t('noHeroesHint')),
                  h('button', { type: 'button', className: 'hokwp-btn', onClick: clearFilters }, t('clearFilters')),
                )
              : filteredHeroes.map((item) => {
                  const selected = item.id === hero.id
                  const avatar = heroAvatar(item)
                  const recent = isRecent(item.latestDate)
                  const matchedSkinKey = normalizedQuery
                    ? item.skins.find((skin) => skin.name.toLowerCase().includes(normalizedQuery))?.key ?? null
                    : null
                  return h(
                    'button',
                    {
                      key: item.id,
                      type: 'button',
                      className: 'hokwp-hero',
                      'aria-pressed': selected,
                      title: `${item.name} · ${fmt(t('heroSkinsCount'), { count: item.skins.length })}`,
                      onClick: () => chooseHero(item, matchedSkinKey),
                    },
                    avatar
                      ? h('img', {
                          className: 'hokwp-hero-avatar',
                          src: avatar,
                          alt: '',
                          loading: 'lazy',
                          decoding: 'async',
                          draggable: false,
                        })
                      : h('span', { className: 'hokwp-hero-avatar-fallback', 'aria-hidden': true }, item.name.slice(0, 1)),
                    h(
                      'span',
                      { className: 'hokwp-hero-text' },
                      h(
                        'span',
                        { className: 'hokwp-hero-name' },
                        h('span', null, item.name),
                        recent ? h('span', { className: 'hokwp-new' }, t('newBadge')) : null,
                      ),
                      h(
                        'span',
                        { className: 'hokwp-hero-meta' },
                        h('span', null, classLabel(t, item.classKey)),
                        h('span', { className: 'hokwp-dot', 'aria-hidden': true }),
                        h('span', null, fmt(t('heroSkinsCount'), { count: item.skins.length })),
                      ),
                    ),
                  )
                }),
          ),
        )

        const failedNode = activeImageFailed
          ? h(
              'div',
              { className: 'hokwp-stage-failed' },
              h('p', null, t('imageFailed')),
              h(
                'div',
                { className: 'hokwp-actions' },
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'hokwp-btn hokwp-btn-primary',
                    onClick: () => setImageRetry((value) => value + 1),
                  },
                  t('imageRetry'),
                ),
                skin.a
                  ? h(
                      'a',
                      { className: 'hokwp-btn', href: skin.a, target: '_blank', rel: 'noreferrer' },
                      h(IconExternal, { size: 14 }),
                      t('viewOriginal'),
                    )
                  : null,
              ),
            )
          : null

        const stage = h(
          'div',
          { className: 'hokwp-stage' },
          h('img', {
            key: activeImageKey,
            src: activeImageSrc,
            alt: `${hero.name} · ${skin.name}`,
            draggable: false,
            decoding: 'async',
            'data-loaded': activeImageLoaded ? 'true' : 'false',
            onLoad: () => setLoadedImageKey(activeImageKey),
            onError: () => setFailedImageKey(activeImageKey),
          }),
          !activeImageLoaded && !activeImageFailed
            ? h(
                'div',
                { className: 'hokwp-stage-loading' },
                h('span', { className: 'hokwp-spinner', 'aria-hidden': true }),
                h('span', null, t('imageLoading')),
              )
            : null,
          failedNode,
          !activeImageFailed
            ? h(
                'div',
                { className: 'hokwp-stage-shade' },
                h(
                  'div',
                  null,
                  h('h3', { className: 'hokwp-stage-name' }, skin.name),
                  h(
                    'div',
                    { className: 'hokwp-stage-meta' },
                    stageMeta.map((part, index) =>
                      h(
                        React.Fragment,
                        { key: `${index}-${part}` },
                        index > 0 ? h('span', { className: 'hokwp-dot', 'aria-hidden': true }) : null,
                        h('span', null, part),
                      ),
                    ),
                  ),
                ),
                h('span', { className: 'hokwp-stage-res' }, t('resolution')),
              )
            : null,
        )

        const viewerHead = h(
          'div',
          { className: 'hokwp-viewer-head' },
          h(
            'div',
            { className: 'hokwp-viewer-title' },
            h('h2', null, hero.name),
            h(
              'div',
              { className: 'hokwp-viewer-sub' },
              h('span', { className: 'hokwp-tag' }, classLabel(t, hero.classKey)),
              h('span', null, fmt(t('heroSkinsCount'), { count: skinCount })),
            ),
          ),
          h(
            'div',
            { className: 'hokwp-actions', role: 'group', 'aria-label': t('viewerActions') },
            h(
              'button',
              {
                type: 'button',
                className: 'hokwp-btn hokwp-btn-primary',
                'aria-pressed': isCurrentDshApplied,
                title: isCurrentDshApplied ? t('removeDsh') : t('applyDsh'),
                onClick: toggleDshWallpaper,
              },
              h(isCurrentDshApplied ? IconClose : IconWallpaper, { size: 14 }),
              isCurrentDshApplied ? t('removeDsh') : t('applyDsh'),
            ),
            h(
              'button',
              {
                ref: fullscreenButtonRef,
                type: 'button',
                className: 'hokwp-btn',
                onClick: () => setLightboxOpen(true),
              },
              h(IconFullscreen, { size: 14 }),
              t('previewFullscreen'),
            ),
            h(
              'a',
              {
                className: 'hokwp-btn',
                href: downloadHref,
                download: downloadName,
                title: downloadName,
              },
              h(IconDownload, { size: 14 }),
              t('downloadOriginal'),
            ),
            skin.a
              ? h(
                  'a',
                  { className: 'hokwp-btn', href: skin.a, target: '_blank', rel: 'noreferrer' },
                  h(IconExternal, { size: 14 }),
                  t('viewOriginal'),
                )
              : null,
          ),
        )

        const quote = skin.quote ? h('p', { className: 'hokwp-quote' }, `“${skin.quote}”`) : null

        const skinStrip = h(
          'section',
          { className: 'hokwp-skins', 'aria-label': fmt(t('skinStripLabel'), { hero: hero.name }) },
          h(
            'div',
            { className: 'hokwp-skins-head' },
            h('h3', null, t('skinsTitle')),
            h('span', { className: 'hokwp-count' }, fmt(t('skinsCount'), { count: skinCount })),
          ),
          h(
            'div',
            { className: 'hokwp-skin-list', ref: stripRef },
            hero.skins.map((item) => {
              const selected = item.key === skin.key
              const recent = isRecent(item.releaseDate)
              return h(
                'button',
                {
                  key: item.key,
                  ref: (element) => {
                    if (element) skinRefs.current.set(item.key, element)
                    else skinRefs.current.delete(item.key)
                  },
                  type: 'button',
                  className: 'hokwp-skin',
                  'aria-pressed': selected,
                  title: item.name,
                  onClick: () => chooseSkin(hero.id, item.key),
                },
                h(
                  'span',
                  { className: 'hokwp-skin-thumb' },
                  item.e
                    ? h('img', {
                        src: wallUrl(item.key, 'e'),
                        alt: '',
                        loading: 'lazy',
                        decoding: 'async',
                        draggable: false,
                      })
                    : null,
                  recent ? h('span', { className: 'hokwp-skin-badge' }, t('newBadge')) : null,
                  selected
                    ? h('span', { className: 'hokwp-skin-check', 'aria-hidden': true }, h(IconCheck, { size: 11 }))
                    : null,
                ),
                h('span', { className: 'hokwp-skin-name' }, item.name),
              )
            }),
          ),
        )

        const main = h(
          'section',
          { className: 'hokwp-main', ref: mainRef },
          h(
            'div',
            { className: 'hokwp-viewer' },
            viewerHead,
            stage,
            quote,
            skinStrip,
            h('p', { className: 'hokwp-note' }, t('skinSourceNote')),
          ),
        )

        body = h('div', { className: 'hokwp-body' }, rail, main)
      } else if (catalog) {
        body = h('div', { className: 'hokwp-state' }, h('strong', null, t('emptySelection')))
      }

      const lightboxNode =
        lightboxOpen && selectedHero && selectedSkin && selectableSkins.length > 0
          ? h(
              'div',
              {
                className: 'hokwp-lightbox',
                ref: lightboxRef,
                role: 'dialog',
                'aria-modal': 'true',
                'aria-label': fmt(t('fullscreenLabel'), { hero: selectedHero.name, skin: selectedSkin.name }),
                onClick: closeLightbox,
              },
              h(
                'button',
                {
                  ref: closeButtonRef,
                  type: 'button',
                  className: 'hokwp-lightbox-btn hokwp-lightbox-close',
                  'aria-label': t('close'),
                  onClick: (event) => {
                    event.stopPropagation()
                    closeLightbox()
                  },
                },
                h(IconClose, { size: 18 }),
              ),
              selectableSkins.length > 1
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: 'hokwp-lightbox-btn hokwp-lightbox-nav hokwp-lightbox-prev',
                      'aria-label': t('previousSkin'),
                      onClick: (event) => {
                        event.stopPropagation()
                        stepSkin(-1)
                      },
                    },
                    h(IconChevronLeft, { size: 20 }),
                  )
                : null,
              h(
                'div',
                { className: 'hokwp-lightbox-media', onClick: (event) => event.stopPropagation() },
                activeImageFailed
                  ? h(
                      'div',
                      { className: 'hokwp-lightbox-failed' },
                      h('p', null, t('imageFailed')),
                      h(
                        'div',
                        { className: 'hokwp-actions' },
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'hokwp-btn hokwp-btn-primary',
                            onClick: () => setImageRetry((value) => value + 1),
                          },
                          t('imageRetry'),
                        ),
                        selectedSkin.a
                          ? h(
                              'a',
                              { className: 'hokwp-btn', href: selectedSkin.a, target: '_blank', rel: 'noreferrer' },
                              h(IconExternal, { size: 14 }),
                              t('viewOriginal'),
                            )
                          : null,
                      ),
                    )
                  : h('img', {
                      key: activeImageKey,
                      className: 'hokwp-lightbox-img',
                      src: activeImageSrc,
                      alt: `${selectedHero.name} · ${selectedSkin.name}`,
                      draggable: false,
                      decoding: 'async',
                      'data-loaded': activeImageLoaded ? 'true' : 'false',
                      onLoad: () => setLoadedImageKey(activeImageKey),
                      onError: () => setFailedImageKey(activeImageKey),
                    }),
                !activeImageLoaded && !activeImageFailed
                  ? h(
                      'div',
                      { className: 'hokwp-lightbox-loading' },
                      h('span', { className: 'hokwp-spinner', 'aria-hidden': true }),
                      h('span', null, t('imageLoading')),
                    )
                  : null,
                h(
                  'div',
                  { className: 'hokwp-lightbox-caption' },
                  h('strong', null, `${selectedHero.name} · ${selectedSkin.name}`),
                  h('span', null, t('resolution')),
                ),
              ),
              selectableSkins.length > 1
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: 'hokwp-lightbox-btn hokwp-lightbox-nav hokwp-lightbox-next',
                      'aria-label': t('nextSkin'),
                      onClick: (event) => {
                        event.stopPropagation()
                        stepSkin(1)
                      },
                    },
                    h(IconChevronRight, { size: 20 }),
                  )
                : null,
            )
          : null

      const toastNode = toast
        ? h(
            'div',
            {
              className: toast.kind === 'error' ? 'hokwp-toast hokwp-toast-error' : 'hokwp-toast',
              role: toast.kind === 'error' ? 'alert' : 'status',
              'aria-live': toast.kind === 'error' ? 'assertive' : 'polite',
            },
            h('span', { className: 'hokwp-toast-dot', 'aria-hidden': true }),
            h('span', null, toast.text),
          )
        : null

      const overlayNodes = [toastNode, lightboxNode].filter(Boolean)
      const overlay =
        overlayNodes.length === 0
          ? null
          : Portal
            ? h(Portal, null, ...overlayNodes)
            : h(React.Fragment, null, ...overlayNodes)

      return h('div', { className: 'hokwp-root' }, h('style', null, CSS), header, body, overlay)
    }

    return {
      name: 'dsh-hero-wallpapers',
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'hok-wallpapers: dictionaries')
        const t = ctx.locale.bind(NS)
        const dshWallpaperStore = createDshWallpaperStore()
        ctx.effect(() => {
          if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
            return () => {}
          }
          const onStorage = (event) => {
            if (!event || event.key === null || event.key === DSH_WALLPAPER_STORAGE_KEY) {
              dshWallpaperStore.syncFromStorage()
            }
          }
          window.addEventListener('storage', onStorage)
          return () => window.removeEventListener('storage', onStorage)
        }, 'hok-wallpapers: sync the DSH background between windows')

        ctx.slots.inject('main', () =>
          ctx.slots.register(
            {
              name: 'main',
              key: PANEL_ID,
              locale: NS,
              inject: () => ({ t }),
            },
            (ownerProps = {}) =>
              h(
                WallpaperBoundary,
                { t },
                h(WallpaperPage, { ...ownerProps, t, dshWallpaperStore }),
              ),
          ),
        )

        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            {
              name: 'sidebar.panellist',
              id: PANEL_ID,
              order: 30,
              label: () => t('sidebarLabel'),
              locale: NS,
            },
            (owner = {}) => h(SidebarIcon, { size: owner.size ?? 16 }),
          ),
        )

        // A style-only overlay keeps the applied wallpaper alive across every
        // panel, while still belonging to this plugin's slot lifetime: disabling
        // the plugin removes the style and restores the previous theme at once.
        ctx.slots.inject('shell.overlay', () =>
          ctx.slots.register(
            {
              name: 'shell.overlay',
              id: 'hok-wallpapers-dsh-background',
            },
            () => h(AppWallpaper, { store: dshWallpaperStore }),
          ),
        )
      },
    }
  },
})
