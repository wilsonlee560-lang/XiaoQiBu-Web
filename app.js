import {
  CAT_TOOLS,
  DEED_LOG_PAGE_SIZE,
  DEFAULT_SETTINGS,
  DEED_KINDS,
  DEED_LEVELS,
  RANK_TIERS,
  SPECIES,
  SPECIES_CHANTS,
  UI_THEMES,
  VILLAIN_CHANTS,
  VILLAIN_TOOLS,
  computePersonStats,
  computePhotoCropRect,
  createSampleData,
  formatSigned,
  getCallAction,
  getLedgerPageMeta,
  getResolvedTier,
  getTier,
  getTierProgress,
  getTierTitle,
  offsetAdvice,
  parseVCard,
  pointsFor,
  resolveAdjacentLedgerTarget,
  ratioDescriptions,
  sanitizeSettings,
  zoneChant
} from "./core.js";

import {
  AVATAR_ICON_CHOICES,
  avatarIconHtml,
  iconHtml,
  normalizeAvatarIconId
} from "./icons.js";

const STORAGE_KEY = "xiaoqibu_web_state_v1";
const RELATIONSHIP_PRESETS = ["朋友", "同事", "親戚", "伴侶", "同學", "鄰居", "上司", "其他"];

const state = loadState();

const ui = {
  tab: "ranking", // ranking | book | timeline | villain | settings
  bookPersonId: null,
  bookSubPage: 0, // 0 = 小器資料, 1+ = DEED LOG pages
  search: "",
  peopleFilter: "all", // all | good | neutral | grudge
  sortOption: "lowest", // lowest | highest | recent | name
  detailFilter: "all", // all | good | bad
  timelineKind: "all", // all | good | bad
  timelineLevel: "all", // all | high | medium | low
  showTierGuide: false,
  villainTargetId: null,
  villainCustomName: "無名小人",
  villainCustomBirthday: "",
  villainCustomSpecies: "human",
  villainCustomPhoto: "",
  villainSessionHits: 0,
  villainChant: "揀好對象，撳落去或者用工具大力打！",
  villainIsBurning: false,
  guideSpecies: "human",
  guideRelationship: ""
};

const topBarEl = document.getElementById("top-bar");
const mainEl = document.getElementById("main-content");
const tabBarEl = document.getElementById("tab-bar");
const modalBackdrop = document.getElementById("modal-backdrop");
const modalSheet = document.getElementById("modal-sheet");
const cropModalBackdrop = document.getElementById("crop-modal-backdrop");
const cropModalSheet = document.getElementById("crop-modal-sheet");
const toastEl = document.getElementById("toast");
let toastTimer = null;
let ledgerFlipTimer = null;

function applyThemeClass() {
  document.body.classList.toggle("theme-notebook", state.settings.uiTheme === "notebook");
}

function getOrderedPeopleForBook() {
  return state.people
    .map((person) => ({
      person,
      stats: computePersonStats(person, state.events, state.settings)
    }))
    .sort((a, b) => {
      if (a.stats.score !== b.stats.score) return a.stats.score - b.stats.score;
      return new Date(b.stats.lastUpdated) - new Date(a.stats.lastUpdated);
    });
}

function flipLedgerTo(nextPersonId, nextSubPage = 0, direction = "forward", resetFilter = false) {
  const wrapEl = document.getElementById("ledger-book-wrap");
  const sheetEl = document.getElementById("ledger-book-sheet");
  const targetSub = Math.max(0, Math.floor(Number(nextSubPage) || 0));
  if (!wrapEl || !sheetEl) {
    ui.bookPersonId = nextPersonId;
    ui.bookSubPage = targetSub;
    if (resetFilter) ui.detailFilter = "all";
    render();
    return;
  }

  const clone = sheetEl.cloneNode(true);
  clone.removeAttribute("id");
  clone.classList.add("ledger-flip-clone", direction === "backward" ? "flip-backward" : "flip-forward");

  ui.bookPersonId = nextPersonId;
  ui.bookSubPage = targetSub;
  if (resetFilter) ui.detailFilter = "all";
  render();

  const newWrapEl = document.getElementById("ledger-book-wrap");
  if (!newWrapEl) return;
  clearTimeout(ledgerFlipTimer);
  newWrapEl.appendChild(clone);
  ledgerFlipTimer = setTimeout(() => {
    clone.remove();
  }, 490);
}

function uid() {
  if (crypto && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return "id-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(String(raw));
      const people = Array.isArray(parsed.people) ? parsed.people : [];
      for (const p of people) {
        if (!p || typeof p !== "object") continue;
        p.avatarEmoji = normalizeAvatarIconId(p.avatarEmoji);
        if (typeof p.id === "string" && p.id.startsWith("sample-p3") && p.facePhoto === undefined) {
          p.facePhoto = "./assets/MrChing.jpg";
        }
      }
      return {
        people,
        events: Array.isArray(parsed.events) ? parsed.events : [],
        settings: sanitizeSettings(parsed.settings)
      };
    }
  } catch {
    // ignore storage corruption
  }
  return {
    people: [],
    events: [],
    settings: { ...DEFAULT_SETTINGS }
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2400);
}

function formatDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("zh-HK", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function toLocalInputValue(iso) {
  const d = iso ? new Date(iso) : new Date();
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
}

function scoreColorClass(score) {
  if (score > 0) return "good-text";
  if (score < 0) return "bad-text";
  return "muted-text";
}

function tierBadgeHtml(tier) {
  return `<span class="tier-badge" style="color:${tier.color};background:${tier.color}22;border-color:${tier.color}44">${iconHtml(tier.icon, 13)}<span>${escapeHtml(tier.title)}</span></span>`;
}

function levelBadgeHtml(kind, level) {
  const isGood = kind === "good";
  const color = isGood ? "var(--green)" : "var(--red)";
  const bg = isGood ? "rgba(34,169,86,0.14)" : "rgba(229,57,53,0.14)";
  return `<span class="level-badge" style="color:${color};background:${bg}">${DEED_LEVELS[level].title}${DEED_KINDS[kind].title}</span>`;
}

function personAvatarHtml(person, size = 24) {
  if (person && person.facePhoto) {
    return `<img src="${person.facePhoto}" alt="${escapeHtml(person.name)}" />`;
  }
  return avatarIconHtml(person?.avatarEmoji, size);
}

function personInlineBadgeHtml(person) {
  if (!person) return "";
  if (person.facePhoto) {
    return `<img src="${person.facePhoto}" alt="" style="width:15px;height:15px;border-radius:50%;object-fit:cover;vertical-align:-2px;margin-right:3px" />${escapeHtml(person.name)}`;
  }
  return `<span class="inline-icon-wrap">${avatarIconHtml(person.avatarEmoji, 15)}<span>${escapeHtml(person.name)}</span></span>`;
}

function render() {
  applyThemeClass();
  renderTopBar();
  renderMain();
  renderTabBar();
}

function renderTopBar() {
  if (ui.tab === "settings" && ui.showTierGuide) {
    topBarEl.innerHTML = `
      <button class="icon-btn" id="btn-guide-back">‹ 返回</button>
      <h1 class="top-bar-title">七大等級標準</h1>
      <div style="width:60px"></div>
    `;
    document.getElementById("btn-guide-back").onclick = () => {
      ui.showTierGuide = false;
      render();
    };
    return;
  }

  const titleMap = {
    ranking: "小器排行榜",
    book: "小器簿",
    timeline: "大事記",
    villain: "鵝頸橋打小人",
    settings: "等級與設定"
  };

  const themeSwitchBtn = `<button class="icon-btn" id="btn-toggle-theme" title="切換介面風格">${state.settings.uiTheme === "notebook" ? `${iconHtml("book", 15)} 線縫簿` : `${iconHtml("phone-modern", 15)} 現代風`}</button>`;

  let actions = "";
  if (ui.tab === "ranking") {
    actions = `
      ${themeSwitchBtn}
      ${state.people.length > 0 ? `<button class="icon-btn" id="btn-quick-event">${iconHtml("edit", 15)} 記一筆</button>` : ""}
      <button class="icon-btn primary" id="btn-add-person">＋ 新增</button>
    `;
  } else if (ui.tab === "book") {
    const ordered = getOrderedPeopleForBook();
    const activeEntry = ordered.find((x) => x.person.id === ui.bookPersonId) || ordered[0] || null;
    if (activeEntry) {
      actions = `
        <button class="icon-btn" id="btn-edit-person">編輯</button>
        <button class="icon-btn" id="btn-del-person" style="color:var(--red)">刪除</button>
        <button class="icon-btn primary" id="btn-add-person">＋ 新增</button>
      `;
    } else {
      actions = `${themeSwitchBtn}<button class="icon-btn primary" id="btn-add-person">＋ 新增</button>`;
    }
  } else if (ui.tab === "timeline" && state.people.length > 0) {
    actions = `${themeSwitchBtn}<button class="icon-btn primary" id="btn-quick-event">＋ 記一筆</button>`;
  } else {
    actions = themeSwitchBtn;
  }

  topBarEl.innerHTML = `
    <h1 class="top-bar-title">${titleMap[ui.tab]}</h1>
    <div class="top-bar-actions">${actions}</div>
  `;

  const toggleBtn = document.getElementById("btn-toggle-theme");
  if (toggleBtn) {
    toggleBtn.onclick = () => {
      const nextTheme = state.settings.uiTheme === "notebook" ? "modern" : "notebook";
      state.settings.uiTheme = nextTheme;
      saveState();
      render();
      showToast(nextTheme === "notebook" ? "已切換做「線縫小器簿」" : "已切換做「現代 iOS 風」");
    };
  }

  const editPersonBtn = document.getElementById("btn-edit-person");
  if (editPersonBtn) {
    editPersonBtn.onclick = () => {
      const ordered = getOrderedPeopleForBook();
      const activeEntry = ordered.find((x) => x.person.id === ui.bookPersonId) || ordered[0];
      if (activeEntry) openPersonModal(activeEntry.person);
    };
  }

  const delPersonBtn = document.getElementById("btn-del-person");
  if (delPersonBtn) {
    delPersonBtn.onclick = () => {
      const ordered = getOrderedPeopleForBook();
      const activeEntry = ordered.find((x) => x.person.id === ui.bookPersonId) || ordered[0];
      if (!activeEntry) return;
      const person = activeEntry.person;
      if (confirm(`確定刪除「${person.name}」及佢所有事件記錄？`)) {
        state.people = state.people.filter((p) => p.id !== person.id);
        state.events = state.events.filter((e) => e.personId !== person.id);
        saveState();
        ui.bookPersonId = null;
        ui.bookSubPage = 0;
        ui.detailFilter = "all";
        render();
        showToast("已刪除人物");
      }
    };
  }

  const addPersonBtn = document.getElementById("btn-add-person");
  if (addPersonBtn) addPersonBtn.onclick = () => openPersonModal(null);

  const quickBtn = document.getElementById("btn-quick-event");
  if (quickBtn) quickBtn.onclick = () => openEventModal({ defaultKind: "bad" });
}

function renderTabBar() {
  const tabs = [
    { id: "ranking", label: "小器排行榜", icon: "trophy" },
    { id: "book", label: "小器簿", icon: "book" },
    { id: "timeline", label: "大事記", icon: "clock" },
    { id: "villain", label: "打小人", icon: "slipper" },
    { id: "settings", label: "設定", icon: "settings" }
  ];
  tabBarEl.innerHTML = tabs
    .map(
      (t) => `
    <button class="tab-btn ${ui.tab === t.id ? "active" : ""}" data-tab="${t.id}">
      <span class="tab-icon">${iconHtml(t.icon, 21)}</span>
      <span>${t.label}</span>
    </button>
  `
    )
    .join("");

  tabBarEl.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.onclick = () => {
      const nextTab = btn.dataset.tab;
      if (nextTab === ui.tab && !ui.showTierGuide) return;
      ui.tab = nextTab;
      if (ui.tab !== "settings") ui.showTierGuide = false;
      render();
    };
  });
}

function renderMain() {
  if (ui.tab === "ranking") {
    renderPeopleList();
  } else if (ui.tab === "book") {
    renderLedgerBook();
  } else if (ui.tab === "timeline") {
    renderTimeline();
  } else if (ui.tab === "villain") {
    renderVillainHitting();
  } else if (ui.showTierGuide) {
    renderTierGuide();
  } else {
    renderSettings();
  }
}

function renderPeopleList() {
  if (state.people.length === 0) {
    mainEl.innerHTML = `
      <div class="card empty-state">
        <div class="empty-emoji">${iconHtml("book", 40)}</div>
        <div class="empty-title">小器簿暫時空白</div>
        <div class="empty-desc">記低邊個對你好、邊個蝦過你。好事升等、壞事降等，3 個低級好事才抵消 1 個中級壞事！</div>
        <button class="btn primary" id="empty-add-person">新增第一個人物</button>
        <button class="btn secondary" id="empty-sample-btn">加入示範資料睇效果</button>
      </div>
    `;
    document.getElementById("empty-add-person").onclick = () => openPersonModal(null);
    document.getElementById("empty-sample-btn").onclick = () => {
      insertSample();
    };
    return;
  }

  const enriched = state.people.map((person) => ({
    person,
    stats: computePersonStats(person, state.events, state.settings)
  }));

  const topBenefactor = enriched
    .filter((x) => x.stats.score > 0)
    .sort((a, b) => b.stats.score - a.stats.score)[0] || null;

  const topGrudge = enriched
    .filter((x) => x.stats.score < 0)
    .sort((a, b) => a.stats.score - b.stats.score)[0] || null;

  const q = ui.search.trim().toLowerCase();
  const filtered = enriched
    .filter(({ person, stats }) => {
      if (!q) return true;
      const spTitle = (SPECIES[person.species] || SPECIES.human).title;
      return (
        person.name.toLowerCase().includes(q) ||
        (person.nickname || "").toLowerCase().includes(q) ||
        person.relationship.toLowerCase().includes(q) ||
        spTitle.toLowerCase().includes(q) ||
        stats.tier.title.toLowerCase().includes(q) ||
        (person.note || "").toLowerCase().includes(q)
      );
    })
    .filter(({ stats }) => {
      if (ui.peopleFilter === "good") return stats.score > 0;
      if (ui.peopleFilter === "neutral") return stats.score === 0;
      if (ui.peopleFilter === "grudge") return stats.score < 0;
      return true;
    })
    .sort((a, b) => {
      if (ui.sortOption === "lowest") {
        if (a.stats.score !== b.stats.score) return a.stats.score - b.stats.score;
      } else if (ui.sortOption === "highest") {
        if (a.stats.score !== b.stats.score) return b.stats.score - a.stats.score;
      } else if (ui.sortOption === "name") {
        return a.person.name.localeCompare(b.person.name, "zh-HK");
      }
      return new Date(b.stats.lastUpdated) - new Date(a.stats.lastUpdated);
    });

  mainEl.innerHTML = `
    <div class="summary-grid">
      <div class="summary-tile">
        <div class="summary-label" style="color:var(--blue)">記錄人數</div>
        <div class="summary-value">${state.people.length} 人</div>
        <div class="summary-sub">共 ${state.events.length} 件事</div>
      </div>
      <div class="summary-tile">
        <div class="summary-label good-text">頭號貴人</div>
        <div class="summary-value">${topBenefactor ? personInlineBadgeHtml(topBenefactor.person) : "從缺"}</div>
        <div class="summary-sub">${topBenefactor ? `${formatSigned(topBenefactor.stats.score)} 分` : "未有正分"}</div>
      </div>
      <div class="summary-tile">
        <div class="summary-label bad-text">小器榜首</div>
        <div class="summary-value">${topGrudge ? personInlineBadgeHtml(topGrudge.person) : "從缺"}</div>
        <div class="summary-sub">${topGrudge ? `${formatSigned(topGrudge.stats.score)} 分` : "天下太平"}</div>
      </div>
    </div>

    <div class="search-box">
      <span class="inline-icon-wrap" style="color:var(--text-tertiary)">${iconHtml("search", 16)}</span>
      <input id="search-input" type="search" placeholder="搜尋人名、關係或備註" value="${escapeHtml(ui.search)}" />
    </div>

    <div class="segmented" id="people-filter-seg">
      ${[
        ["all", "全部"],
        ["good", "好人榜"],
        ["neutral", "平手"],
        ["grudge", "小器榜"]
      ]
        .map(([k, label]) => `<button class="seg-btn ${ui.peopleFilter === k ? "active" : ""}" data-filter="${k}">${label}</button>`)
        .join("")}
    </div>

    <div class="toolbar-row">
      <div class="section-title" style="margin:0">人物名單（${filtered.length}）</div>
      <select class="select-pill" id="sort-select" aria-label="排序方式">
        <option value="lowest" ${ui.sortOption === "lowest" ? "selected" : ""}>分數最低優先（最記仇）</option>
        <option value="highest" ${ui.sortOption === "highest" ? "selected" : ""}>分數最高優先（最感恩）</option>
        <option value="recent" ${ui.sortOption === "recent" ? "selected" : ""}>最近更新</option>
        <option value="name" ${ui.sortOption === "name" ? "selected" : ""}>按名字排序</option>
      </select>
    </div>

    ${
      filtered.length === 0
        ? `<div class="card empty-state"><div class="empty-title">搵唔到符合條件嘅人物</div></div>`
        : `<div class="list-card">
            ${filtered
              .map(
                ({ person, stats }, idx) => `
              <div class="person-row" data-person-id="${person.id}">
                <div class="rank-num-pill ${stats.score < 0 ? "top-grudge" : stats.score > 0 ? "top-good" : ""}">#${idx + 1}</div>
                <div class="avatar-circle" style="background:${stats.tier.color}22">${personAvatarHtml(person, 24)}</div>
                <div class="person-info">
                  <div class="person-name-line">
                    <span class="person-name">${escapeHtml(person.name)}</span>
                    ${person.nickname ? `<span class="aka-tag">aka ${escapeHtml(person.nickname)}</span>` : ""}
                    <span class="species-pill">${iconHtml(SPECIES[stats.species].icon, 12)} ${SPECIES[stats.species].title}</span>
                    <span class="rel-pill">${escapeHtml(person.relationship)}</span>
                  </div>
                  <div class="person-meta">
                    ${tierBadgeHtml(stats.tier)}
                    ${
                      (person.phoneNumbers || []).length > 0 && getCallAction(stats.score, state.settings).id !== "none"
                        ? `<span class="inline-icon-wrap" style="color:${getCallAction(stats.score, state.settings).color}" title="${getCallAction(stats.score, state.settings).title}">${iconHtml(getCallAction(stats.score, state.settings).icon, 15)}</span>`
                        : ""
                    }
                    <span class="counts-text">功 ${stats.goodCount} · 過 ${stats.badCount}</span>
                  </div>
                </div>
                <div class="score-col">
                  <div class="score-num ${scoreColorClass(stats.score)}">${formatSigned(stats.score)}</div>
                  <div class="score-unit">分</div>
                </div>
                <div class="quick-mini-actions">
                  <button class="mini-round-btn good" data-quick-good="${person.id}" title="記好事">＋</button>
                  <button class="mini-round-btn bad" data-quick-bad="${person.id}" title="記壞事">－</button>
                </div>
              </div>
            `
              )
              .join("")}
          </div>`
    }
  `;

  const searchInput = document.getElementById("search-input");
  searchInput.oninput = (e) => {
    ui.search = e.target.value;
    const pos = searchInput.selectionStart;
    renderPeopleList();
    const nextInput = document.getElementById("search-input");
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(pos, pos);
    }
  };

  document.querySelectorAll("#people-filter-seg .seg-btn").forEach((btn) => {
    btn.onclick = () => {
      ui.peopleFilter = btn.dataset.filter;
      renderPeopleList();
    };
  });

  document.getElementById("sort-select").onchange = (e) => {
    ui.sortOption = e.target.value;
    renderPeopleList();
  };

  document.querySelectorAll("[data-person-id]").forEach((row) => {
    row.onclick = (e) => {
      if (e.target.closest("button")) return;
      ui.bookPersonId = row.dataset.personId;
      ui.bookSubPage = 0;
      ui.detailFilter = "all";
      ui.tab = "book";
      render();
    };
  });

  document.querySelectorAll("[data-quick-good]").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      openEventModal({ preselectedPersonId: btn.dataset.quickGood, defaultKind: "good" });
    };
  });

  document.querySelectorAll("[data-quick-bad]").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      openEventModal({ preselectedPersonId: btn.dataset.quickBad, defaultKind: "bad" });
    };
  });
}

function renderLedgerBook() {
  const ordered = getOrderedPeopleForBook();
  if (ordered.length === 0) {
    mainEl.innerHTML = `
      <div class="card empty-state">
        <div class="empty-emoji">${iconHtml("book", 40)}</div>
        <div class="empty-title">小器簿未有任何人頁</div>
        <div class="empty-desc">每人第 1 頁小器資料，揭下一頁睇恩怨實錄！先新增第一個人物或加入示範資料。</div>
        <button class="btn primary" id="book-add-person">新增第一個人物</button>
        <button class="btn secondary" id="book-sample-btn">加入示範資料睇效果</button>
      </div>
    `;
    document.getElementById("book-add-person").onclick = () => openPersonModal(null);
    document.getElementById("book-sample-btn").onclick = () => insertSample();
    return;
  }

  let activeIdx = ordered.findIndex((x) => x.person.id === ui.bookPersonId);
  if (activeIdx === -1) {
    activeIdx = 0;
    ui.bookPersonId = ordered[0].person.id;
    ui.bookSubPage = 0;
  }

  const { person, stats } = ordered[activeIdx];
  const speciesInfo = SPECIES[stats.species] || SPECIES.human;
  const prog = getTierProgress(stats.score, stats.species, person.relationship || "");
  const advice = offsetAdvice(stats.score, state.settings);
  const callAction = getCallAction(stats.score, state.settings);
  const phones = Array.isArray(person.phoneNumbers) ? person.phoneNumbers : [];

  const visibleEvents = stats.events.filter((ev) => {
    if (ui.detailFilter === "good") return ev.kind === "good";
    if (ui.detailFilter === "bad") return ev.kind === "bad";
    return true;
  });

  const pageMeta = getLedgerPageMeta(visibleEvents.length, ui.bookSubPage, DEED_LOG_PAGE_SIZE);
  ui.bookSubPage = pageMeta.subPage;

  const prevTarget = resolveAdjacentLedgerTarget(
    ordered,
    activeIdx,
    pageMeta.subPage,
    "prev",
    visibleEvents.length,
    DEED_LOG_PAGE_SIZE
  );
  const nextTarget = resolveAdjacentLedgerTarget(
    ordered,
    activeIdx,
    pageMeta.subPage,
    "next",
    visibleEvents.length,
    DEED_LOG_PAGE_SIZE
  );

  const pageEvents = pageMeta.isProfilePage
    ? []
    : visibleEvents.slice(pageMeta.startIndex, pageMeta.endIndex);

  const dateText = new Date(stats.lastUpdated).toLocaleDateString("zh-HK", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });

  const orderedTiers = [...RANK_TIERS].sort((a, b) => a.rank - b.rank); // 0..6
  const portraitHtml = person.facePhoto
    ? `<img src="${person.facePhoto}" alt="${escapeHtml(person.name)}" />`
    : avatarIconHtml(person.avatarEmoji, 38);

  const miniPortraitHtml = person.facePhoto
    ? `<img src="${person.facePhoto}" alt="${escapeHtml(person.name)}" />`
    : avatarIconHtml(person.avatarEmoji, 20);

  const pageLabel = pageMeta.isProfilePage
    ? `第 1/${pageMeta.totalPages} 頁 · 小器資料`
    : `第 ${pageMeta.subPage + 1}/${pageMeta.totalPages} 頁 · DEED LOG${
        pageMeta.deedPageCount > 1 ? ` (${pageMeta.deedPageNumber}/${pageMeta.deedPageCount})` : ""
      }`;

  const profileBodyHtml = `
    <!-- 1. Top Meta Row: DATE + RANKING + DEEDS -->
    <div class="ledger-grid-2">
      <div class="ledger-cell">
        <div><span class="ledger-en">DATE</span><span class="ledger-zh">更新日期</span></div>
        <div class="ledger-val" style="font-size:13px">${escapeHtml(dateText)}</div>
        <div style="margin-top:7px"><span class="ledger-en">RANKING</span><span class="ledger-zh">小器度</span></div>
        <div class="rank-circles">
          ${orderedTiers
            .map((t) => {
              const isActive = t.id === stats.tier.id;
              const resolvedName = getTierTitle(t, stats.species, person.relationship || "");
              return `<span class="rank-dot ${isActive ? "active" : ""}" style="${isActive ? `background:${t.color};border-color:${t.color}` : ""}" title="${resolvedName}">${t.rank + 1}</span>`;
            })
            .join("")}
        </div>
        <div style="margin-top:6px;display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          ${tierBadgeHtml(stats.tier)}
          <strong class="${scoreColorClass(stats.score)}" style="font-size:15px">${formatSigned(stats.score)} 分</strong>
        </div>
      </div>

      <div class="ledger-cell">
        <div><span class="ledger-en">HOW MANY DEEDS</span><span class="ledger-zh">功過統計</span></div>
        <div style="margin-top:6px;display:flex;flex-direction:column;gap:6px">
          <div style="display:flex;justify-content:space-between;font-size:12px">
            <span class="good-text inline-icon-wrap" style="font-weight:700">${iconHtml("good", 13)} 好事 (${stats.goodCount})</span>
            <span>高${stats.breakdown.good.high} 中${stats.breakdown.good.medium} 低${stats.breakdown.good.low}</span>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:12px">
            <span class="bad-text inline-icon-wrap" style="font-weight:700">${iconHtml("bad", 13)} 壞事 (${stats.badCount})</span>
            <span>高${stats.breakdown.bad.high} 中${stats.breakdown.bad.medium} 低${stats.breakdown.bad.low}</span>
          </div>
        </div>
        <div class="progress-wrap" style="margin-top:10px">
          <div class="progress-track">
            <div class="progress-fill" style="width:${Math.round(prog.ratio * 100)}%;background:${stats.tier.color}"></div>
          </div>
          <div style="font-size:10px;opacity:0.75;margin-top:2px">
            ${prog.higher ? `差 ${prog.toUpgrade} 分升「${prog.higher.title}」` : "已達最高等級"}
          </div>
        </div>
      </div>
    </div>

    <!-- 2. Note & Portrait Sketch Box -->
    <div class="ledger-note-portrait">
      <div class="ledger-cell">
        <div><span class="ledger-en">WRITE / NOTE!!</span><span class="ledger-zh">記低你嘅觀察</span></div>
        <div style="font-size:13px;line-height:1.45;margin-top:4px;min-height:40px">
          ${person.note ? escapeHtml(person.note) : `<span style="opacity:0.55">${escapeHtml(stats.tier.subtitle)}</span>`}
        </div>
        ${
          advice
            ? `<div class="inline-icon-wrap" style="margin-top:6px;padding:6px 8px;border-radius:6px;background:rgba(245,124,0,0.12);font-size:11px;line-height:1.35;align-items:flex-start">${iconHtml("scale", 14)} <span>${escapeHtml(advice)}</span></div>`
            : ""
        }
      </div>
      <div class="ledger-portrait-box">
        <label class="ledger-portrait-frame" style="cursor:pointer" title="撳呢度換相片頭像">
          ${portraitHtml}
          <input id="ledger-photo-input" type="file" accept="image/*" style="display:none" />
        </label>
        <label for="ledger-photo-input" class="chip" style="font-size:10px;padding:3px 7px;cursor:pointer">
          ${iconHtml("camera", 12)} ${person.facePhoto ? "換頭像" : "加相片"}
        </label>
      </div>
    </div>

    <!-- 3. Who / Nickname / Birthday / Relationship / Call Grid -->
    <div class="ledger-grid-2">
      <div class="ledger-cell">
        <div><span class="ledger-en">WHO</span><span class="ledger-zh">是誰</span></div>
        <div class="ledger-val">${escapeHtml(person.name)}</div>
        <div style="margin-top:5px"><span class="ledger-en">NICKNAME</span><span class="ledger-zh">暱稱</span></div>
        <div class="ledger-val" style="font-size:12px">
          ${person.nickname ? `aka ${escapeHtml(person.nickname)}` : `<span style="opacity:0.45">未填（aka ...）</span>`}
        </div>
        <div style="margin-top:5px"><span class="ledger-en">SPECIES · BIRTHDAY · REL</span><span class="ledger-zh">種族 · 生日 · 關係</span></div>
        <div class="ledger-val" style="font-size:12px">
          <span class="inline-icon-wrap">${iconHtml(speciesInfo.icon, 13)} <span>${speciesInfo.title}</span></span> · ${person.birthday ? `<span class="inline-icon-wrap">${iconHtml("cake", 13)} <span>${escapeHtml(person.birthday)}</span></span> · ` : ""}${escapeHtml(person.relationship)}
        </div>
      </div>
      <div class="ledger-cell">
        <div><span class="ledger-en">CALL POLICY</span><span class="ledger-zh">來電管理</span></div>
        <div class="ledger-val inline-icon-wrap" style="font-size:13px;color:${callAction.color}">${iconHtml(callAction.icon, 14)} <span>${escapeHtml(callAction.title)}</span></div>
        <div style="font-size:11px;opacity:0.75;margin-top:2px;word-break:break-all">
          ${phones.length > 0 ? escapeHtml(phones.join("、")) : "未綁定電話"}
        </div>
        <div style="display:flex;gap:5px;margin-top:6px;flex-wrap:wrap">
          <button class="chip" id="detail-bind-phone" style="font-size:11px;padding:4px 8px">${phones.length > 0 ? "管理電話" : "＋ 綁定電話"}</button>
          ${phones.length > 0 ? `<button class="chip" id="detail-copy-phone" style="font-size:11px;padding:4px 8px">複製</button>` : ""}
        </div>
      </div>
    </div>

    <div class="ledger-grid-2">
      <div class="ledger-cell">
        <div><span class="ledger-en">DROP BUFFER</span><span class="ledger-zh">跌級警戒</span></div>
        <div class="ledger-val" style="font-size:12px">
          ${prog.lower ? `再扣 ${prog.toDowngrade} 分跌落「${prog.lower.title}」` : "已處最低等級"}
        </div>
      </div>
      <div class="ledger-cell" style="display:flex;align-items:center;justify-content:space-between;gap:6px">
        <div>
          <div><span class="ledger-en">${stats.species === "cat" ? "CAT PETS" : "VILLAIN HITS"}</span><span class="ledger-zh">${stats.species === "cat" ? "摸貓互動" : "打小人"}</span></div>
          <div class="ledger-val" style="font-size:13px">${stats.species === "cat" ? `累計摸 ${person.villainHitCount || 0} 下` : `累計 ${person.villainHitCount || 0} 下`}</div>
        </div>
        <button class="chip" id="detail-hit-villain" style="font-size:11px;padding:5px 9px">${stats.species === "cat" ? `${iconHtml("cat-hand", 13)} 去摸` : `${iconHtml("slipper", 13)} 去打`}</button>
      </div>
    </div>

    <!-- 4. Teaser to Flip to Page 2 Deed Log -->
    <button class="ledger-next-deed-teaser" id="ledger-goto-deeds-btn" type="button">
      <span class="inline-icon-wrap">${iconHtml("book", 15)} <span>揭下一頁睇 DEED LOG（共 ${stats.events.length} 筆恩怨實錄）</span></span>
      <span class="ledger-teaser-arrow">下一頁 ›</span>
    </button>
  `;

  const deedLogBodyHtml = `
    <div class="ledger-deed-person-bar">
      <div class="ledger-mini-avatar">${miniPortraitHtml}</div>
      <div style="flex:1;min-width:0">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          <strong style="font-size:14px">${escapeHtml(person.name)}</strong>
          ${person.nickname ? `<span style="font-size:11px;opacity:0.7">aka ${escapeHtml(person.nickname)}</span>` : ""}
        </div>
        <div style="display:flex;align-items:center;gap:6px;margin-top:3px;flex-wrap:wrap">
          ${tierBadgeHtml(stats.tier)}
          <strong class="${scoreColorClass(stats.score)}" style="font-size:13px">${formatSigned(stats.score)} 分</strong>
        </div>
      </div>
      <div style="display:flex;gap:5px;flex-shrink:0">
        <button class="chip good-text" id="detail-add-good" style="font-size:11px;padding:5px 8px;font-weight:700">＋ 好事</button>
        <button class="chip bad-text" id="detail-add-bad" style="font-size:11px;padding:5px 8px;font-weight:700">－ 壞事</button>
      </div>
    </div>

    <div class="ledger-dialogue-box">
      <div class="ledger-dialogue-header">
        <div>
          <div class="ledger-dialogue-title">DEED LOG</div>
          <div style="font-size:11px;opacity:0.65">
            恩怨實錄（共 ${visibleEvents.length} 筆${pageMeta.deedPageCount > 1 ? ` · 第 ${pageMeta.deedPageNumber}/${pageMeta.deedPageCount} 頁` : ""}）
          </div>
        </div>
        <div class="segmented" id="detail-filter-seg" style="width:168px">
          ${[
            ["all", "全部"],
            ["good", "好事"],
            ["bad", "壞事"]
          ]
            .map(([k, label]) => `<button class="seg-btn ${ui.detailFilter === k ? "active" : ""}" data-df="${k}" style="padding:4px;font-size:11px">${label}</button>`)
            .join("")}
        </div>
      </div>

      ${
        pageEvents.length === 0
          ? `<div style="padding:28px 10px;text-align:center;font-size:13px;opacity:0.65">呢一頁暫時未有記錄，撳右上角按鈕記低一筆！</div>`
          : `<div class="ledger-ruled-list">${pageEvents.map((ev) => eventRowHtml(ev, false)).join("")}</div>`
      }
    </div>
  `;

  const bottomDockHtml = `
    <div class="ledger-person-dock" id="ledger-person-dock">
      ${
        pageMeta.isProfilePage
          ? `<div class="ledger-dock-actions">
              <button class="big-action-btn good" id="detail-add-good" style="padding:9px 10px;font-size:13px">＋ 記一筆好事</button>
              <button class="big-action-btn bad" id="detail-add-bad" style="padding:9px 10px;font-size:13px">－ 記一筆壞事</button>
            </div>`
          : ""
      }
      <button type="button" class="ledger-quick-trigger" id="ledger-quick-pick-btn">
        <span class="inline-icon-wrap" style="font-weight:700">${iconHtml("user", 15)} <span>快速揀人</span></span>
        <span class="ledger-quick-current">
          <span class="ledger-pill-avatar">${miniPortraitHtml}</span>
          <span class="ledger-quick-name">${escapeHtml(person.name)}</span>
          <span class="ledger-pill-score ${scoreColorClass(stats.score)}">${formatSigned(stats.score)}</span>
        </span>
        <span class="ledger-quick-count">
          <span>第 ${activeIdx + 1}/${ordered.length} 位</span>
          ${iconHtml("chevron-up-down", 14)}
        </span>
      </button>
    </div>
  `;

  mainEl.innerHTML = `
    <div id="ledger-book-wrap" class="ledger-book-wrap">
      <div id="ledger-book-sheet" class="ledger-book-sheet">
        <div class="ledger-page-banner">
          <div class="ledger-page-label">${pageLabel}</div>
          <div class="ledger-page-tabs">
            <button type="button" class="ledger-page-tab ${pageMeta.isProfilePage ? "active" : ""}" id="ledger-tab-profile">小器資料</button>
            <button type="button" class="ledger-page-tab ${!pageMeta.isProfilePage ? "active" : ""}" id="ledger-tab-deeds">DEED LOG (${stats.events.length})</button>
          </div>
        </div>

        ${pageMeta.isProfilePage ? profileBodyHtml : deedLogBodyHtml}

        <!-- Pager Bar + Printed Tagline -->
        <div class="ledger-pager">
          <button class="chip" id="ledger-prev-btn" ${prevTarget ? "" : "disabled"} style="${prevTarget ? "" : "opacity:0.38"}">‹ 上一頁</button>
          <div class="ledger-pager-status">
            ${escapeHtml(person.name)} · 第 ${pageMeta.subPage + 1}/${pageMeta.totalPages} 頁
          </div>
          <button class="chip" id="ledger-next-btn" ${nextTarget ? "" : "disabled"} style="${nextTarget ? "" : "opacity:0.38"}">下一頁 ›</button>
        </div>

        <div class="ledger-tagline">小器簿 · 第 1 頁小器資料 · 揭下一頁睇 DEED LOG · 左右掃動翻頁</div>
      </div>
    </div>
    ${bottomDockHtml}
  `;

  const addGoodBtn = document.getElementById("detail-add-good");
  if (addGoodBtn) addGoodBtn.onclick = () => openEventModal({ preselectedPersonId: person.id, defaultKind: "good" });
  const addBadBtn = document.getElementById("detail-add-bad");
  if (addBadBtn) addBadBtn.onclick = () => openEventModal({ preselectedPersonId: person.id, defaultKind: "bad" });

  const hitBtn = document.getElementById("detail-hit-villain");
  if (hitBtn) {
    hitBtn.onclick = () => {
      ui.villainTargetId = person.id;
      ui.villainSessionHits = 0;
      ui.villainChant =
        stats.species === "cat"
          ? `準備好摸摸手同貓玩具！撳落「${person.name}」溫柔摸下啦！`
          : `準備好拖鞋！撳落「${person.name}」嘅小人紙就打得！`;
      ui.tab = "villain";
      render();
    };
  }

  const bindPhoneBtn = document.getElementById("detail-bind-phone");
  if (bindPhoneBtn) bindPhoneBtn.onclick = () => openPersonModal(person);

  const ledgerPhotoInput = document.getElementById("ledger-photo-input");
  if (ledgerPhotoInput) {
    ledgerPhotoInput.onchange = async (e) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      try {
        const dataUrl = await openPhotoCropper(file);
        if (!dataUrl) return;
        person.facePhoto = dataUrl;
        saveState();
        render();
        showToast("已更新相片頭像");
      } catch (err) {
        alert(err?.message || "讀取相片失敗，請試另一張。");
      }
    };
  }

  const copyPhoneBtn = document.getElementById("detail-copy-phone");
  if (copyPhoneBtn) {
    copyPhoneBtn.onclick = async () => {
      try {
        await navigator.clipboard.writeText(phones.join(", "));
        showToast("已複製電話號碼");
      } catch {
        showToast("請長按號碼手動複製");
      }
    };
  }

  const tabProfileBtn = document.getElementById("ledger-tab-profile");
  if (tabProfileBtn) {
    tabProfileBtn.onclick = () => {
      if (!pageMeta.isProfilePage) flipLedgerTo(person.id, 0, "backward", false);
    };
  }

  const tabDeedsBtn = document.getElementById("ledger-tab-deeds");
  if (tabDeedsBtn) {
    tabDeedsBtn.onclick = () => {
      if (pageMeta.isProfilePage) flipLedgerTo(person.id, 1, "forward", false);
    };
  }

  const gotoDeedsBtn = document.getElementById("ledger-goto-deeds-btn");
  if (gotoDeedsBtn) {
    gotoDeedsBtn.onclick = () => flipLedgerTo(person.id, 1, "forward", false);
  }

  document.querySelectorAll("#detail-filter-seg .seg-btn").forEach((btn) => {
    btn.onclick = () => {
      ui.detailFilter = btn.dataset.df;
      ui.bookSubPage = 1;
      renderLedgerBook();
    };
  });

  const prevBtn = document.getElementById("ledger-prev-btn");
  if (prevBtn && prevTarget) {
    prevBtn.onclick = () =>
      flipLedgerTo(prevTarget.personId, prevTarget.subPage, "backward", prevTarget.resetFilter);
  }
  const nextBtn = document.getElementById("ledger-next-btn");
  if (nextBtn && nextTarget) {
    nextBtn.onclick = () =>
      flipLedgerTo(nextTarget.personId, nextTarget.subPage, "forward", nextTarget.resetFilter);
  }

  const quickPickBtn = document.getElementById("ledger-quick-pick-btn");
  if (quickPickBtn) {
    quickPickBtn.onclick = () => openQuickPersonPickerModal(ordered, person.id, activeIdx, pageMeta.subPage);
  }

  // Horizontal swipe ONLY inside 小器簿 flips between pages & adjacent people
  const wrapEl = document.getElementById("ledger-book-wrap");
  if (wrapEl) {
    let sx = 0;
    let sy = 0;
    wrapEl.addEventListener(
      "touchstart",
      (e) => {
        sx = e.changedTouches[0].clientX;
        sy = e.changedTouches[0].clientY;
      },
      { passive: true }
    );
    wrapEl.addEventListener(
      "touchend",
      (e) => {
        const dx = e.changedTouches[0].clientX - sx;
        const dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * 0.75) return;
        if (dx < -60 && nextTarget) {
          flipLedgerTo(nextTarget.personId, nextTarget.subPage, "forward", nextTarget.resetFilter);
        } else if (dx > 60 && prevTarget) {
          flipLedgerTo(prevTarget.personId, prevTarget.subPage, "backward", prevTarget.resetFilter);
        }
      },
      { passive: true }
    );
  }

  bindEventRowClicks();
}

function eventRowHtml(ev, showPerson) {
  const isGood = ev.kind === "good";
  const pts = pointsFor(ev.kind, ev.level, state.settings);
  const person = showPerson ? state.people.find((p) => p.id === ev.personId) : null;

  return `
    <div class="event-row" data-event-id="${ev.id}">
      <div class="event-icon" style="color:${isGood ? "var(--green)" : "var(--red)"};background:${isGood ? "rgba(34,169,86,0.14)" : "rgba(229,57,53,0.14)"}">
        ${iconHtml(DEED_KINDS[ev.kind].icon, 18)}
      </div>
      <div class="event-body">
        <div class="event-top">
          <div class="event-badges">
            ${person ? `<span class="rel-pill" style="color:var(--text);font-weight:700">${personInlineBadgeHtml(person)}</span>` : ""}
            ${levelBadgeHtml(ev.kind, ev.level)}
          </div>
          <div class="event-delta ${isGood ? "good-text" : "bad-text"}">${formatSigned(pts)}</div>
        </div>
        <div class="event-title">${escapeHtml(ev.title)}</div>
        ${ev.note ? `<div class="event-note">${escapeHtml(ev.note)}</div>` : ""}
        <div class="event-date">${formatDate(ev.date)}</div>
      </div>
    </div>
  `;
}

function bindEventRowClicks() {
  document.querySelectorAll("[data-event-id]").forEach((row) => {
    row.onclick = () => {
      const ev = state.events.find((x) => x.id === row.dataset.eventId);
      if (ev) openEventModal({ editingEvent: ev });
    };
  });
}

function renderTimeline() {
  if (state.events.length === 0) {
    mainEl.innerHTML = `
      <div class="card empty-state">
        <div class="empty-emoji">${iconHtml("clock", 40)}</div>
        <div class="empty-title">暫時未有任何事件記錄</div>
        <div class="empty-desc">喺「小器簿」新增人物並記下好事或壞事，呢度就會顯示完整時間軸。</div>
      </div>
    `;
    return;
  }

  const filtered = state.events
    .filter((ev) => (ui.timelineKind === "all" ? true : ev.kind === ui.timelineKind))
    .filter((ev) => (ui.timelineLevel === "all" ? true : ev.level === ui.timelineLevel))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  mainEl.innerHTML = `
    <div class="segmented" id="tl-kind-seg">
      ${[
        ["all", "全部"],
        ["good", "好事"],
        ["bad", "壞事"]
      ]
        .map(([k, label]) => `<button class="seg-btn ${ui.timelineKind === k ? "active" : ""}" data-tlk="${k}">${label}</button>`)
        .join("")}
    </div>

    <div class="segmented" id="tl-level-seg">
      ${[
        ["all", "全部級別"],
        ["high", "高級"],
        ["medium", "中級"],
        ["low", "低級"]
      ]
        .map(([k, label]) => `<button class="seg-btn ${ui.timelineLevel === k ? "active" : ""}" data-tll="${k}">${label}</button>`)
        .join("")}
    </div>

    <div class="section-title">共 ${filtered.length} 筆記錄（點擊可編輯或刪除）</div>

    ${
      filtered.length === 0
        ? `<div class="card empty-state"><div class="empty-title">搵唔到符合條件嘅事件</div></div>`
        : `<div class="list-card">${filtered.map((ev) => eventRowHtml(ev, true)).join("")}</div>`
    }
  `;

  document.querySelectorAll("#tl-kind-seg .seg-btn").forEach((btn) => {
    btn.onclick = () => {
      ui.timelineKind = btn.dataset.tlk;
      renderTimeline();
    };
  });

  document.querySelectorAll("#tl-level-seg .seg-btn").forEach((btn) => {
    btn.onclick = () => {
      ui.timelineLevel = btn.dataset.tll;
      renderTimeline();
    };
  });

  bindEventRowClicks();
}

function toolSvgHtml(toolId = "slipper") {
  if (toolId === "petHand") {
    return `
      <svg viewBox="0 0 112 54" width="112" height="54" aria-hidden="true">
        <!-- Gentle petting forearm & hand reaching left -->
        <rect x="66" y="19" width="40" height="16" rx="8" fill="#ffe0bd" stroke="#8d5524" stroke-width="2" />
        <path d="M 70 20 C 56 16, 40 16, 22 20 C 14 22, 10 26, 14 30 C 18 33, 30 31, 42 30 L 20 34 C 13 35, 11 39, 16 42 C 22 44, 38 41, 52 38 C 60 36, 66 35, 72 34 Z"
          fill="#ffdbac" stroke="#8d5524" stroke-width="2.2" stroke-linejoin="round" />
        <path d="M 32 10 Q 38 4 44 10 M 48 9 Q 53 4 58 9" fill="none" stroke="#d83e40" stroke-width="2" stroke-linecap="round" />
      </svg>
    `;
  }
  if (toolId === "teaserWand") {
    return `
      <svg viewBox="0 0 112 54" width="112" height="54" aria-hidden="true">
        <!-- Wand stick on right -->
        <rect x="54" y="23" width="52" height="6" rx="3" fill="#8e24aa" stroke="#4a148c" stroke-width="1.8" />
        <!-- Elastic string & bell -->
        <path d="M 54 26 Q 40 18 28 28" fill="none" stroke="#555555" stroke-width="1.6" stroke-dasharray="3 2" />
        <circle cx="28" cy="28" r="4" fill="#fbc02d" stroke="#b7791f" stroke-width="1.5" />
        <!-- Colorful cat wand feathers at left -->
        <path d="M 28 28 C 20 14, 8 12, 6 22 C 14 23, 14 27, 6 30 C 13 34, 10 40, 18 42 C 25 38, 28 32, 28 28 Z"
          fill="#ec407a" stroke="#880e4f" stroke-width="1.8" stroke-linejoin="round" />
        <path d="M 24 27 C 18 20, 13 21, 10 26 C 16 28, 16 32, 13 35 C 19 36, 23 32, 24 27 Z"
          fill="#ffd54f" opacity="0.9" />
      </svg>
    `;
  }
  if (toolId === "laserPointer") {
    return `
      <svg viewBox="0 0 112 54" width="112" height="54" aria-hidden="true">
        <!-- Glowing red laser dot & beam on left -->
        <circle cx="14" cy="27" r="9" fill="#ff5252" opacity="0.32" />
        <circle cx="14" cy="27" r="4.5" fill="#ff1744" stroke="#ffffff" stroke-width="1.2" />
        <line x1="22" y1="27" x2="54" y2="27" stroke="#ff1744" stroke-width="2.5" stroke-dasharray="5 3" stroke-linecap="round" />
        <!-- Metallic laser pointer pen on right -->
        <rect x="54" y="20" width="50" height="14" rx="5" fill="#cfd8dc" stroke="#37474f" stroke-width="2" />
        <rect x="72" y="22" width="10" height="5" rx="2" fill="#d32f2f" />
        <rect x="52" y="22" width="5" height="10" rx="1.5" fill="#455a64" />
      </svg>
    `;
  }
  if (toolId === "yarnBall") {
    return `
      <svg viewBox="0 0 112 54" width="112" height="54" aria-hidden="true">
        <!-- Trailing yarn thread -->
        <path d="M 52 34 Q 72 46 88 32 Q 98 22 106 30" fill="none" stroke="#29b6f6" stroke-width="3" stroke-linecap="round" />
        <!-- Cozy yarn ball on left -->
        <circle cx="32" cy="27" r="20" fill="#4fc3f7" stroke="#0277bd" stroke-width="2.2" />
        <path d="M 16 20 Q 32 14 48 24 M 15 32 Q 30 24 46 36 M 22 10 Q 32 28 24 44 M 36 9 Q 42 26 36 45"
          fill="none" stroke="#0277bd" stroke-width="1.8" stroke-linecap="round" />
      </svg>
    `;
  }
  if (toolId === "catnipFish") {
    return `
      <svg viewBox="0 0 112 54" width="112" height="54" aria-hidden="true">
        <!-- Plush catnip fish toy facing left -->
        <path d="M 12 27 C 24 12, 54 11, 74 22 L 96 12 L 90 27 L 96 42 L 74 32 C 54 43, 24 42, 12 27 Z"
          fill="#ffab40" stroke="#bf360c" stroke-width="2.2" stroke-linejoin="round" />
        <circle cx="27" cy="24" r="3.2" fill="#212121" />
        <circle cx="26" cy="23" r="1" fill="#ffffff" />
        <path d="M 42 18 Q 48 27 42 36 M 54 17 Q 60 27 54 37 M 65 20 Q 70 27 65 34"
          fill="none" stroke="#e65100" stroke-width="2" stroke-linecap="round" />
      </svg>
    `;
  }
  if (toolId === "hammer") {
    return `
      <svg viewBox="0 0 112 54" width="112" height="54" aria-hidden="true">
        <!-- Wooden handle on right -->
        <rect x="36" y="22" width="68" height="10" rx="5" fill="#b97a45" stroke="#5d3818" stroke-width="2" />
        <!-- Heavy hammer head at left striking tip -->
        <rect x="8" y="6" width="32" height="42" rx="6" fill="#455a64" stroke="#212121" stroke-width="2.5" />
        <rect x="8" y="10" width="10" height="34" rx="3" fill="#d83e40" />
      </svg>
    `;
  }
  if (toolId === "machete") {
    return `
      <svg viewBox="0 0 112 54" width="112" height="54" aria-hidden="true">
        <!-- Dark wrapped handle on right -->
        <rect x="74" y="21" width="32" height="11" rx="4" fill="#2c2c2e" stroke="#111111" stroke-width="2" />
        <rect x="70" y="16" width="6" height="21" rx="2" fill="#8d6e63" stroke="#111111" stroke-width="1.5" />
        <!-- Curved machete blade pointing left -->
        <path d="M 70 18 L 28 16 Q 10 18 6 29 Q 18 39 48 36 L 70 33 Z"
          fill="#cfd8dc" stroke="#37474f" stroke-width="2.2" stroke-linejoin="round" />
        <path d="M 10 29 Q 22 36 52 34" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.85" />
      </svg>
    `;
  }
  if (toolId === "duster") {
    return `
      <svg viewBox="0 0 112 54" width="112" height="54" aria-hidden="true">
        <!-- Bamboo handle on right -->
        <rect x="58" y="24" width="48" height="7" rx="3.5" fill="#d4a054" stroke="#7c5220" stroke-width="1.8" />
        <!-- Fluffy red/gold feathers at left -->
        <path d="M 62 27 C 52 10, 26 8, 10 18 C 20 22, 18 26, 8 28 C 18 31, 18 35, 11 40 C 28 47, 52 44, 62 27 Z"
          fill="#d83e40" stroke="#7f1d1d" stroke-width="2" stroke-linejoin="round" />
        <path d="M 54 27 C 44 17, 28 18, 18 24 C 28 27, 26 30, 19 33 C 30 37, 45 36, 54 27 Z"
          fill="#fbc02d" opacity="0.85" />
      </svg>
    `;
  }
  if (toolId === "pan") {
    return `
      <svg viewBox="0 0 112 54" width="112" height="54" aria-hidden="true">
        <!-- Handle on right -->
        <rect x="52" y="23" width="52" height="8" rx="4" fill="#37474f" stroke="#111111" stroke-width="2" />
        <!-- Cast-iron skillet head on left -->
        <circle cx="30" cy="27" r="22" fill="#263238" stroke="#111111" stroke-width="2.5" />
        <circle cx="30" cy="27" r="16" fill="#455a64" />
        <path d="M 20 19 A 12 12 0 0 1 38 17" fill="none" stroke="#90a4ae" stroke-width="2" stroke-linecap="round" />
      </svg>
    `;
  }
  // Default: 紅黑人字拖 (Red footbed + Black V-strap)
  return `
    <svg viewBox="0 0 112 54" width="112" height="54" aria-hidden="true">
      <path d="M 18 10 C 6 12, 4 20, 4 27 C 4 36, 8 44, 22 45 C 44 47, 74 44, 96 42 C 106 41, 108 34, 108 27 C 108 19, 105 13, 95 12 C 74 10, 42 7, 18 10 Z"
        fill="#d32f2f" stroke="#1c1c1e" stroke-width="2.5" />
      <path d="M 22 15 C 12 16, 10 21, 10 27 C 10 33, 13 39, 24 40 C 44 41, 72 39, 92 37 C 99 36, 101 32, 101 27 C 101 21, 99 17, 91 16 C 72 15, 44 13, 22 15 Z"
        fill="#ef5350" opacity="0.65" />
      <!-- Black Y / V flip-flop strap -->
      <path d="M 24 27 L 54 11 L 58 17 L 34 27 L 58 37 L 54 43 Z"
        fill="#1c1c1e" stroke="#000000" stroke-width="1.5" stroke-linejoin="round" />
      <circle cx="24" cy="27" r="3.2" fill="#1c1c1e" />
    </svg>
  `;
}

function paperDollHtml(name, birthdayText, nicknameText, photo, species = "human") {
  const sp = SPECIES[species] ? species : "human";
  let dollPath =
    "M 127 86 C 154 92, 188 114, 192 146 C 194 162, 174 170, 166 154 C 160 140, 150 132, 144 138 C 144 166, 150 204, 158 236 C 162 254, 134 260, 126 240 C 120 222, 114 204, 110 196 C 106 204, 100 222, 94 240 C 86 260, 58 254, 62 236 C 70 204, 76 166, 76 138 C 70 132, 60 140, 54 154 C 46 170, 26 162, 28 146 C 32 114, 66 92, 93 86 A 38 38 0 1 1 127 86 Z";
  let extraShadowParts = "";
  let extraBodyParts = "";

  if (sp === "alien") {
    const antennae = `
      <path d="M 92 22 Q 80 6 70 10" fill="none" stroke="#d83e40" stroke-width="3.5" stroke-linecap="round" />
      <circle cx="68" cy="11" r="6" fill="#fdc948" stroke="#d83e40" stroke-width="3" />
      <path d="M 128 22 Q 140 6 150 10" fill="none" stroke="#d83e40" stroke-width="3.5" stroke-linecap="round" />
      <circle cx="152" cy="11" r="6" fill="#fdc948" stroke="#d83e40" stroke-width="3" />
    `;
    extraShadowParts = `
      <g transform="translate(6, 5)">
        <circle cx="68" cy="11" r="6" fill="#d83e40" />
        <circle cx="152" cy="11" r="6" fill="#d83e40" />
      </g>
    `;
    extraBodyParts = antennae;
  } else if (sp === "cat") {
    // Plump diagonal yellow paper cat inspired by traditional HK paper effigy (prt_1601292395.jpg)
    dollPath =
      "M 86 106 C 108 74, 140 50, 170 46 C 178 36, 188 38, 186 52 C 204 66, 210 100, 204 140 C 201 160, 196 180, 186 196 C 180 206, 166 206, 164 194 C 163 184, 166 176, 168 168 C 160 174, 154 180, 152 186 C 154 202, 156 222, 148 238 C 142 248, 124 248, 120 236 C 118 224, 120 208, 118 198 C 104 214, 82 220, 56 214 C 32 208, 16 186, 18 160 C 19 140, 28 124, 40 112 L 48 82 C 50 74, 60 74, 66 82 L 86 106 Z";
    extraShadowParts = "";
    extraBodyParts = `
      <!-- Left ear inner detail & tucked right ear -->
      <path d="M 51 102 L 56 86 L 68 101" fill="none" stroke="#d83e40" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M 106 122 L 124 116 L 118 135" fill="none" stroke="#d83e40" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M 110 124 L 118 121 L 116 129" fill="none" stroke="#d83e40" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      <!-- Traditional crimson tiger/tabby back stripes -->
      <path d="M 100 96 Q 118 100 130 116 M 116 80 Q 138 88 150 114 M 134 66 Q 158 78 166 112 M 152 58 Q 178 72 182 110 M 172 60 Q 192 76 192 108 M 186 78 Q 198 96 195 124"
        fill="none" stroke="#d83e40" stroke-width="3.2" stroke-linecap="round" />
      <!-- Shoulder crease & leg stripes -->
      <path d="M 116 156 Q 124 174 120 196 M 126 184 Q 138 184 148 192 M 124 204 Q 136 204 146 212 M 170 156 Q 182 140 194 136 M 174 166 Q 184 156 192 154"
        fill="none" stroke="#d83e40" stroke-width="2.6" stroke-linecap="round" />
      <!-- Front & hind paw toe marks -->
      <path d="M 128 232 L 126 243 M 135 234 L 134 245 M 142 231 L 142 242 M 170 189 L 168 200 M 177 190 L 176 201 M 184 186 L 184 197"
        fill="none" stroke="#d83e40" stroke-width="2.2" stroke-linecap="round" />
    `;
  } else if (sp === "dog") {
    // Floppy drooping dog ears on sides + wagging tail on right hip
    dollPath =
      "M 127 86 C 154 92, 186 114, 190 144 C 192 158, 173 166, 165 151 C 159 138, 150 132, 144 138 L 146 172 C 164 166, 176 154, 180 142 C 184 134, 194 140, 190 152 C 184 170, 166 184, 148 188 L 158 234 C 162 252, 134 258, 126 239 C 120 222, 114 204, 110 196 C 106 204, 100 222, 94 239 C 86 258, 58 252, 62 234 L 76 138 C 70 132, 60 140, 54 154 C 46 170, 26 162, 28 146 C 32 114, 66 92, 93 86 C 85 82, 79 75, 76 68 C 66 74, 58 64, 62 46 C 65 32, 76 26, 84 28 C 96 14, 124 14, 136 28 C 144 26, 155 32, 158 46 C 162 64, 154 74, 144 68 C 141 75, 135 82, 127 86 Z";
  }

  let defaultFaceSvg = `
    <path d="M 86 38 Q 95 32 104 37" fill="none" stroke="#d83e40" stroke-width="2" stroke-linecap="round" />
    <path d="M 116 37 Q 125 32 134 38" fill="none" stroke="#d83e40" stroke-width="2" stroke-linecap="round" />
    <circle cx="95" cy="49" r="7.5" fill="none" stroke="#d83e40" stroke-width="1.8" />
    <circle cx="95" cy="49" r="4.5" fill="#d83e40" />
    <circle cx="93" cy="46.5" r="1.8" fill="#fdc948" />
    <circle cx="97" cy="51.5" r="1.1" fill="#fdc948" />
    <circle cx="125" cy="49" r="7.5" fill="none" stroke="#d83e40" stroke-width="1.8" />
    <circle cx="125" cy="49" r="4.5" fill="#d83e40" />
    <circle cx="123" cy="46.5" r="1.8" fill="#fdc948" />
    <circle cx="127" cy="51.5" r="1.1" fill="#fdc948" />
    <path d="M 108 61 Q 110 63 112 61" fill="none" stroke="#d83e40" stroke-width="1.6" stroke-linecap="round" />
    <path d="M 104 69 Q 110 74 116 69" fill="none" stroke="#d83e40" stroke-width="1.8" stroke-linecap="round" />
  `;

  if (sp === "alien") {
    defaultFaceSvg = `
      <ellipse cx="94" cy="49" rx="8.5" ry="11" transform="rotate(-14 94 49)" fill="#d83e40" />
      <ellipse cx="126" cy="49" rx="8.5" ry="11" transform="rotate(14 126 49)" fill="#d83e40" />
      <circle cx="92" cy="45" r="2.5" fill="#fdc948" />
      <circle cx="124" cy="45" r="2.5" fill="#fdc948" />
      <path d="M 103 69 Q 110 73 117 69" fill="none" stroke="#d83e40" stroke-width="2" stroke-linecap="round" />
    `;
  } else if (sp === "cat") {
    defaultFaceSvg = `
      <!-- Forehead tabby markings -->
      <path d="M 63 138 Q 72 141 81 138 M 65 144 Q 72 147 79 144 M 72 136 L 72 149"
        fill="none" stroke="#d83e40" stroke-width="1.8" stroke-linecap="round" />
      <!-- Feline eyes -->
      <circle cx="57" cy="162" r="5" fill="#d83e40" />
      <circle cx="86" cy="162" r="5" fill="#d83e40" />
      <circle cx="55.5" cy="160.5" r="1.7" fill="#fdc948" />
      <circle cx="84.5" cy="160.5" r="1.7" fill="#fdc948" />
      <!-- Nose & :3 mouth -->
      <polygon points="68,170 75,170 71.5,174" fill="#d83e40" />
      <path d="M 63 177 Q 67.5 182 71.5 177 Q 75.5 182 80 177" fill="none" stroke="#d83e40" stroke-width="1.8" stroke-linecap="round" />
      <!-- Whiskers -->
      <line x1="36" y1="164" x2="49" y2="167" stroke="#d83e40" stroke-width="1.6" stroke-linecap="round" />
      <line x1="35" y1="172" x2="48" y2="172" stroke="#d83e40" stroke-width="1.6" stroke-linecap="round" />
      <line x1="106" y1="164" x2="94" y2="167" stroke="#d83e40" stroke-width="1.6" stroke-linecap="round" />
      <line x1="107" y1="172" x2="95" y2="172" stroke="#d83e40" stroke-width="1.6" stroke-linecap="round" />
    `;
  } else if (sp === "dog") {
    defaultFaceSvg = `
      <circle cx="96" cy="48" r="5" fill="#d83e40" />
      <circle cx="124" cy="48" r="5" fill="#d83e40" />
      <circle cx="94.5" cy="46.5" r="1.6" fill="#fdc948" />
      <circle cx="122.5" cy="46.5" r="1.6" fill="#fdc948" />
      <ellipse cx="110" cy="59" rx="5.5" ry="4" fill="#d83e40" />
      <path d="M 102 66 Q 110 71 118 66" fill="none" stroke="#d83e40" stroke-width="1.8" stroke-linecap="round" />
      <path d="M 107 69 Q 110 78 113 69" fill="#ef5350" stroke="#d83e40" stroke-width="1.4" />
    `;
  }

  const faceCx = sp === "cat" ? 72 : 110;
  const faceCy = sp === "cat" ? 166 : 52;
  const faceR = sp === "cat" ? 30 : 32;

  const faceSvg = photo
    ? `
      <defs>
        <clipPath id="dollFaceClip">
          <circle cx="${faceCx}" cy="${faceCy}" r="${faceR}" />
        </clipPath>
      </defs>
      <image href="${photo}" x="${faceCx - faceR}" y="${faceCy - faceR}" width="${faceR * 2}" height="${faceR * 2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#dollFaceClip)" />
      <circle cx="${faceCx}" cy="${faceCy}" r="${faceR}" fill="none" stroke="#d83e40" stroke-width="2" stroke-dasharray="4 3" />
    `
    : defaultFaceSvg;

  return `
    <div id="vh-doll-stage" class="paper-doll-stage">
      <svg class="paper-doll-svg" viewBox="0 0 220 266" aria-hidden="true">
        ${extraShadowParts}
        <path d="${dollPath}" transform="translate(6, 5)" fill="#d83e40" />
        ${sp === "cat" ? "" : extraBodyParts}
        <path d="${dollPath}" fill="#fdc948" stroke="#d83e40" stroke-width="3.5" stroke-linejoin="round" />
        ${sp === "cat" ? extraBodyParts : ""}
        ${faceSvg}
      </svg>
      <div class="paper-doll-vertical-text ${sp === "cat" ? "cat-layout" : ""}">
        <div class="paper-doll-vcol name-col" id="vh-name-col">${escapeHtml(name)}</div>
        <div class="paper-doll-vcol" id="vh-bday-col">${escapeHtml(birthdayText)}</div>
        <div class="paper-doll-vcol" id="vh-nick-col">${escapeHtml(nicknameText)}</div>
      </div>
    </div>
  `;
}

function openQuickPersonPickerModal(ordered, activePersonId, activeIdx, currentSubPage) {
  let query = "";

  function drawList() {
    const q = query.trim().toLowerCase();
    const list = ordered.filter(({ person }) => {
      if (!q) return true;
      return (
        person.name.toLowerCase().includes(q) ||
        (person.nickname || "").toLowerCase().includes(q) ||
        (person.relationship || "").toLowerCase().includes(q)
      );
    });

    const listEl = document.getElementById("qp-list");
    if (!listEl) return;
    listEl.innerHTML =
      list.length === 0
        ? `<div class="muted-text" style="text-align:center;padding:24px 8px;font-size:13px">搵唔到符合嘅人物</div>`
        : list
            .map(({ person: p, stats: s }) => {
              const isActive = p.id === activePersonId;
              const thumb = p.facePhoto
                ? `<img src="${p.facePhoto}" alt="${escapeHtml(p.name)}" />`
                : avatarIconHtml(p.avatarEmoji, 22);
              return `
                <button type="button" class="quick-picker-row ${isActive ? "active" : ""}" data-qp-id="${p.id}">
                  <span class="avatar-circle" style="width:38px;height:38px;background:${s.tier.color}22">${thumb}</span>
                  <span style="flex:1;min-width:0;text-align:left">
                    <span style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                      <strong style="font-size:14px">${escapeHtml(p.name)}</strong>
                      ${p.nickname ? `<span class="aka-tag">aka ${escapeHtml(p.nickname)}</span>` : ""}
                    </span>
                    <span style="display:flex;align-items:center;gap:6px;margin-top:3px;flex-wrap:wrap">
                      ${tierBadgeHtml(s.tier)}
                      <span class="counts-text">${escapeHtml(p.relationship)}</span>
                    </span>
                  </span>
                  <strong class="${scoreColorClass(s.score)}" style="font-size:15px">${formatSigned(s.score)}</strong>
                  <span style="width:18px;display:inline-flex;justify-content:center;color:var(--accent)">${isActive ? iconHtml("check", 16) : ""}</span>
                </button>
              `;
            })
            .join("");

    listEl.querySelectorAll("[data-qp-id]").forEach((btn) => {
      btn.onclick = () => {
        const targetId = btn.dataset.qpId;
        const targetIdx = ordered.findIndex((x) => x.person.id === targetId);
        closeModal();
        if (targetIdx === -1) return;
        if (targetId !== activePersonId) {
          flipLedgerTo(targetId, 0, targetIdx > activeIdx ? "forward" : "backward", true);
        } else if (currentSubPage > 0) {
          flipLedgerTo(activePersonId, 0, "backward", false);
        }
      };
    });
  }

  openModal(
    `
    <div class="sheet-header">
      <button class="text-btn" id="qp-close">關閉</button>
      <div class="sheet-title">快速揀人（共 ${ordered.length} 位）</div>
      <div style="width:44px"></div>
    </div>
    ${
      ordered.length > 5
        ? `<div class="search-box">
            <span class="inline-icon-wrap" style="color:var(--text-tertiary)">${iconHtml("search", 16)}</span>
            <input id="qp-search" type="search" placeholder="搜尋人名、暱稱或關係" value="" />
          </div>`
        : ""
    }
    <div class="quick-picker-list" id="qp-list"></div>
  `,
    () => {
      document.getElementById("qp-close").onclick = closeModal;
      const searchEl = document.getElementById("qp-search");
      if (searchEl) {
        searchEl.oninput = (e) => {
          query = e.target.value;
          drawList();
        };
      }
      drawList();
    }
  );
}

function openPhotoCropper(file, outSize = 240) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("請揀一張相片檔案。"));
      return;
    }

    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      const stageSize = 240;
      const stateCrop = { zoom: 1, offsetX: 0, offsetY: 0 };

      cropModalSheet.innerHTML = `
        <div class="sheet-handle"></div>
        <div class="sheet-header">
          <button type="button" class="text-btn" id="crop-cancel">取消</button>
          <div class="sheet-title">調整相片大小與位置</div>
          <button type="button" class="text-btn bold" id="crop-apply">套用</button>
        </div>
        <div class="crop-stage" id="crop-stage">
          <canvas id="crop-preview-canvas" width="${stageSize}" height="${stageSize}"></canvas>
        </div>
        <div class="muted-text" style="font-size:12px;text-align:center">
          拖曳移動相片位置，雙指縮放或拉動滑桿調整大小
        </div>
        <div class="crop-zoom-row">
          <button type="button" class="stepper-btn" id="crop-zoom-out" aria-label="縮小">－</button>
          <input type="range" id="crop-zoom-range" min="1" max="3" step="0.02" value="1" />
          <button type="button" class="stepper-btn" id="crop-zoom-in" aria-label="放大">＋</button>
          <span id="crop-zoom-label" style="font-size:12px;font-weight:700;min-width:42px;text-align:right">100%</span>
          <button type="button" class="chip" id="crop-reset-btn">重設</button>
        </div>
      `;

      cropModalBackdrop.classList.remove("hidden");
      cropModalBackdrop.setAttribute("aria-hidden", "false");

      const canvas = document.getElementById("crop-preview-canvas");
      const ctx = canvas.getContext("2d");
      const rangeEl = document.getElementById("crop-zoom-range");
      const zoomLabelEl = document.getElementById("crop-zoom-label");
      let settled = false;

      const drawPreview = () => {
        const rect = computePhotoCropRect(
          img.naturalWidth,
          img.naturalHeight,
          stageSize,
          stateCrop.zoom,
          stateCrop.offsetX,
          stateCrop.offsetY
        );
        stateCrop.zoom = rect.zoom;
        stateCrop.offsetX = rect.offsetX;
        stateCrop.offsetY = rect.offsetY;

        ctx.clearRect(0, 0, stageSize, stageSize);
        ctx.drawImage(img, rect.drawX, rect.drawY, rect.drawW, rect.drawH);

        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
        ctx.beginPath();
        ctx.rect(0, 0, stageSize, stageSize);
        ctx.arc(stageSize / 2, stageSize / 2, stageSize / 2 - 6, 0, Math.PI * 2, true);
        ctx.fill("evenodd");

        ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(stageSize / 2, stageSize / 2, stageSize / 2 - 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        rangeEl.value = String(stateCrop.zoom.toFixed(2));
        zoomLabelEl.textContent = `${Math.round(stateCrop.zoom * 100)}%`;
      };

      let dragging = false;
      let lastX = 0;
      let lastY = 0;
      let pinchStartDist = 0;
      let pinchStartZoom = 1;

      const onMouseMove = (e) => {
        if (!dragging) return;
        stateCrop.offsetX += e.clientX - lastX;
        stateCrop.offsetY += e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        drawPreview();
      };

      const onMouseUp = () => {
        dragging = false;
      };

      const cleanup = (result) => {
        if (settled) return;
        settled = true;
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
        URL.revokeObjectURL(url);
        cropModalBackdrop.classList.add("hidden");
        cropModalBackdrop.setAttribute("aria-hidden", "true");
        cropModalSheet.innerHTML = "";
        resolve(result);
      };

      canvas.addEventListener("mousedown", (e) => {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
      });
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);

      canvas.addEventListener(
        "touchstart",
        (e) => {
          if (e.touches.length === 1) {
            dragging = true;
            lastX = e.touches[0].clientX;
            lastY = e.touches[0].clientY;
          } else if (e.touches.length === 2) {
            dragging = false;
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            pinchStartDist = Math.hypot(dx, dy);
            pinchStartZoom = stateCrop.zoom;
          }
        },
        { passive: true }
      );

      canvas.addEventListener(
        "touchmove",
        (e) => {
          e.preventDefault();
          if (e.touches.length === 1 && dragging) {
            stateCrop.offsetX += e.touches[0].clientX - lastX;
            stateCrop.offsetY += e.touches[0].clientY - lastY;
            lastX = e.touches[0].clientX;
            lastY = e.touches[0].clientY;
            drawPreview();
          } else if (e.touches.length === 2 && pinchStartDist > 0) {
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            const dist = Math.hypot(dx, dy);
            stateCrop.zoom = pinchStartZoom * (dist / pinchStartDist);
            drawPreview();
          }
        },
        { passive: false }
      );

      canvas.addEventListener("touchend", () => {
        dragging = false;
        pinchStartDist = 0;
      });

      rangeEl.oninput = (e) => {
        stateCrop.zoom = Number(e.target.value);
        drawPreview();
      };
      document.getElementById("crop-zoom-out").onclick = () => {
        stateCrop.zoom -= 0.15;
        drawPreview();
      };
      document.getElementById("crop-zoom-in").onclick = () => {
        stateCrop.zoom += 0.15;
        drawPreview();
      };
      document.getElementById("crop-reset-btn").onclick = () => {
        stateCrop.zoom = 1;
        stateCrop.offsetX = 0;
        stateCrop.offsetY = 0;
        drawPreview();
      };

      document.getElementById("crop-cancel").onclick = () => cleanup(null);
      cropModalBackdrop.onclick = (e) => {
        if (e.target === cropModalBackdrop) cleanup(null);
      };

      document.getElementById("crop-apply").onclick = () => {
        const outCanvas = document.createElement("canvas");
        outCanvas.width = outSize;
        outCanvas.height = outSize;
        const outCtx = outCanvas.getContext("2d");
        const ratio = outSize / stageSize;
        const rect = computePhotoCropRect(
          img.naturalWidth,
          img.naturalHeight,
          outSize,
          stateCrop.zoom,
          stateCrop.offsetX * ratio,
          stateCrop.offsetY * ratio
        );
        outCtx.drawImage(img, rect.drawX, rect.drawY, rect.drawW, rect.drawH);
        cleanup(outCanvas.toDataURL("image/jpeg", 0.84));
      };

      drawPreview();
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("呢張相讀取唔到（HEIC 格式可先轉做 JPG 再試）。"));
    };

    img.src = url;
  });
}

function renderVillainHitting() {
  const sorted = state.people
    .map((p) => ({ person: p, stats: computePersonStats(p, state.events, state.settings) }))
    .sort((a, b) => a.stats.score - b.stats.score);

  let active = sorted.find((x) => x.person.id === ui.villainTargetId) || sorted[0] || null;
  if (active) ui.villainTargetId = active.person.id;

  const targetName = active ? active.person.name : (ui.villainCustomName.trim() || "無名小人");
  const targetSpecies = active ? active.stats.species : ui.villainCustomSpecies;
  const isCat = targetSpecies === "cat";
  const speciesInfo = SPECIES[targetSpecies] || SPECIES.human;
  const toolMap = isCat ? CAT_TOOLS : VILLAIN_TOOLS;
  const currentTool = isCat
    ? (CAT_TOOLS[state.settings.catTool] || CAT_TOOLS.petHand)
    : (VILLAIN_TOOLS[state.settings.villainTool] || VILLAIN_TOOLS.slipper);
  if (isCat && ui.villainChant.includes("打")) {
    ui.villainChant = "揀好小貓位置或者用貓玩具，溫柔摸下小貓陪佢玩！";
  } else if (!isCat && ui.villainChant.includes("溫柔摸下")) {
    ui.villainChant = "揀好對象，撳落去或者用工具大力打！";
  }
  const facePhoto = active ? active.person.facePhoto || "" : ui.villainCustomPhoto || "";
  const birthdayDisplay = active
    ? (active.person.birthday || "吉時生辰")
    : (ui.villainCustomBirthday.trim() || "吉時生辰");
  const nicknameDisplay = active
    ? (active.person.nickname ? `aka${active.person.nickname}` : `${speciesInfo.title}替身`)
    : `${speciesInfo.title}替身`;
  const targetSubHtml = active
    ? `<span class="inline-icon-wrap">${iconHtml(speciesInfo.icon, 13)} <span>${escapeHtml(speciesInfo.title)}</span></span>${active.person.nickname ? ` · aka ${escapeHtml(active.person.nickname)}` : ""}${active.person.birthday ? ` · <span class="inline-icon-wrap">${iconHtml("cake", 13)} <span>${escapeHtml(active.person.birthday)}</span></span>` : ""}`
    : (isCat
      ? `撳任何部位，${escapeHtml(currentTool.actionLabel)}`
      : `撳任何部位用${escapeHtml(currentTool.title)}打落去！`);

  mainEl.innerHTML = `
    <div class="card" style="display:flex;flex-direction:column;gap:8px">
      <div class="field-label">${isCat ? "摸貓互動對象" : "打小人對象"}</div>
      ${
        sorted.length > 0
          ? `<select class="select" id="vh-target-select">
              ${sorted
                .map(
                  ({ person, stats }) =>
                    `<option value="${person.id}" ${active && active.person.id === person.id ? "selected" : ""}>[${SPECIES[stats.species].title}] ${escapeHtml(person.name)}${person.nickname ? ` (aka ${escapeHtml(person.nickname)})` : ""}（${stats.tier.title}）</option>`
                )
                .join("")}
            </select>`
          : `<input class="input" id="vh-custom-name" placeholder="${isCat ? "輸入貓咪稱呼" : "輸入想打嘅對象稱呼"}" value="${escapeHtml(ui.villainCustomName)}" />
             <input class="input" id="vh-custom-bday" placeholder="對方生日（選填，例如 1995年8月15日）" value="${escapeHtml(ui.villainCustomBirthday)}" />
             <div class="tool-selector-row">
               ${Object.values(SPECIES)
                 .map(
                   (sp) => `<button type="button" class="tool-chip ${ui.villainCustomSpecies === sp.id ? "active" : ""}" data-vh-species="${sp.id}">${iconHtml(sp.icon, 14)} ${sp.title}</button>`
                 )
                 .join("")}
             </div>`
      }
    </div>

    <div class="chant-banner">
      <span class="inline-icon-wrap" style="color:var(--accent);flex-shrink:0">${iconHtml("megaphone", 20)}</span>
      <span id="vh-chant-text">${escapeHtml(ui.villainChant)}</span>
    </div>

    <div id="vh-paper" class="villain-paper ${isCat ? "cat-mode" : ""} ${ui.villainIsBurning ? "burning" : ""}" role="button" tabindex="0">
      <div id="vh-slipper" class="slipper-striker ${isCat ? "cat-pet" : ""}">${toolSvgHtml(currentTool.id)}</div>
      <div id="vh-slap-ring" class="slap-ring" style="display:none"></div>
      <div id="vh-burst" class="impact-burst" style="display:none"><span class="inline-icon-wrap">${iconHtml(currentTool.burstIcon, 16)} <span>${currentTool.burstText}</span></span></div>
      ${ui.villainIsBurning ? `<div class="villain-paper-label"><span class="inline-icon-wrap">${iconHtml(isCat ? "sparkle" : "flame", 14)} <span>${isCat ? "送出罐罐獎勵中" : "化寶送走中"}</span> ${iconHtml(isCat ? "sparkle" : "flame", 14)}</span></div>` : ""}
      ${paperDollHtml(targetName, birthdayDisplay, nicknameDisplay, facePhoto, targetSpecies)}
      <div style="font-size:12px;font-weight:700;opacity:0.85;display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap">${targetSubHtml}</div>
      <div class="villain-hit-pill" id="vh-session-pill">${isCat ? `本次已摸 ${ui.villainSessionHits} 下` : `本次已打 ${ui.villainSessionHits} 下`}</div>
    </div>

    <div class="photo-action-row">
      <label class="chip" style="cursor:pointer">
        ${iconHtml("camera", 14)} ${facePhoto ? "換相片" : "加入相片做個面"}
        <input id="vh-photo-input" type="file" accept="image/*" style="display:none" />
      </label>
      ${facePhoto ? `<button type="button" class="chip" id="vh-photo-remove" style="color:var(--red)">移除相片</button>` : ""}
    </div>

    <div class="card" style="padding:10px 12px;display:flex;flex-direction:column;gap:6px">
      <div class="field-label">${isCat ? "摸貓與逗貓玩具" : "打小人武器工具"}</div>
      <div class="tool-selector-row">
        ${Object.values(toolMap)
          .map(
            (tl) => `<button type="button" class="tool-chip ${currentTool.id === tl.id ? "active" : ""}" data-tool="${tl.id}">${iconHtml(tl.icon, 14)} ${tl.title}</button>`
          )
          .join("")}
      </div>
    </div>

    <div class="action-pair">
      <button type="button" class="big-action-btn ${isCat ? "good" : "bad"}" id="vh-hit-btn" ${ui.villainIsBurning ? "disabled" : ""}>${iconHtml(currentTool.icon, 16)} ${currentTool.actionLabel}</button>
      <button type="button" class="big-action-btn" id="vh-burn-btn" style="background:var(--orange)" ${ui.villainSessionHits === 0 || ui.villainIsBurning ? "disabled" : ""}>${iconHtml(isCat ? "sparkle" : "flame", 16)} ${isCat ? "送罐罐獎勵" : "化寶送走"}</button>
    </div>

    ${
      active
        ? `<div class="card" style="display:flex;justify-content:space-between;align-items:center">
            <span class="muted-text inline-icon-wrap" style="font-size:14px">${iconHtml(isCat ? "good" : "flame", 15)} <span>${isCat ? `累計已摸「${escapeHtml(active.person.name)}」` : `累計已打「${escapeHtml(active.person.name)}」`}</span></span>
            <strong id="vh-total-count" style="font-size:16px">${active.person.villainHitCount || 0} 下</strong>
          </div>`
        : ""
    }

    ${isCat ? `<div class="cat-training-note">備註：請勿打小貓，支持正向訓練。</div>` : ""}
  `;

  const sel = document.getElementById("vh-target-select");
  if (sel) {
    sel.onchange = (e) => {
      ui.villainTargetId = e.target.value;
      ui.villainSessionHits = 0;
      const nextEntry = sorted.find((x) => x.person.id === ui.villainTargetId);
      const nextIsCat = nextEntry?.stats?.species === "cat";
      ui.villainChant = nextIsCat
        ? "換好對象啦，撳落去溫柔摸下陪佢玩！"
        : "換好對象啦，撳落去就可以開打！";
      renderVillainHitting();
    };
  }

  const customInput = document.getElementById("vh-custom-name");
  if (customInput) {
    customInput.oninput = (e) => {
      ui.villainCustomName = e.target.value;
      const nameCol = document.getElementById("vh-name-col");
      if (nameCol) nameCol.textContent = ui.villainCustomName.trim() || "無名小人";
    };
  }

  const customBdayInput = document.getElementById("vh-custom-bday");
  if (customBdayInput) {
    customBdayInput.oninput = (e) => {
      ui.villainCustomBirthday = e.target.value;
      const bdayCol = document.getElementById("vh-bday-col");
      if (bdayCol) bdayCol.textContent = ui.villainCustomBirthday.trim() || "吉時生辰";
    };
  }

  document.querySelectorAll("[data-vh-species]").forEach((btn) => {
    btn.onclick = () => {
      ui.villainCustomSpecies = btn.dataset.vhSpecies;
      renderVillainHitting();
    };
  });

  document.querySelectorAll("[data-tool]").forEach((btn) => {
    btn.onclick = () => {
      if (isCat) {
        state.settings.catTool = btn.dataset.tool;
      } else {
        state.settings.villainTool = btn.dataset.tool;
      }
      saveState();
      renderVillainHitting();
    };
  });

  document.getElementById("vh-photo-input").onchange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await openPhotoCropper(file);
      if (!dataUrl) return;
      if (active) {
        active.person.facePhoto = dataUrl;
        saveState();
      } else {
        ui.villainCustomPhoto = dataUrl;
      }
      renderVillainHitting();
      showToast("已將相片貼上個面");
    } catch (err) {
      alert(err?.message || "讀取相片失敗，請試另一張。");
    }
  };

  const removePhotoBtn = document.getElementById("vh-photo-remove");
  if (removePhotoBtn) {
    removePhotoBtn.onclick = () => {
      if (active) {
        delete active.person.facePhoto;
        saveState();
      } else {
        ui.villainCustomPhoto = "";
      }
      renderVillainHitting();
    };
  }

  const paperEl = document.getElementById("vh-paper");
  const slipperEl = document.getElementById("vh-slipper");
  const slapRingEl = document.getElementById("vh-slap-ring");
  const dollStageEl = document.getElementById("vh-doll-stage");
  const burstEl = document.getElementById("vh-burst");
  const chantEl = document.getElementById("vh-chant-text");
  const sessionPillEl = document.getElementById("vh-session-pill");
  const totalCountEl = document.getElementById("vh-total-count");
  const burnBtnEl = document.getElementById("vh-burn-btn");

  let hitTimer = null;
  let burstTimer = null;

  const fallbackSpots = [
    [0.5, 0.2],
    [0.5, 0.48],
    [0.2, 0.52],
    [0.8, 0.52],
    [0.42, 0.84]
  ];

  const doHit = (clientX = null, clientY = null) => {
    if (ui.villainIsBurning) return;
    if (navigator.vibrate) navigator.vibrate(35);

    ui.villainSessionHits += 1;
    if (active) {
      active.person.villainHitCount = (active.person.villainHitCount || 0) + 1;
      saveState();
      if (totalCountEl) totalCountEl.textContent = `${active.person.villainHitCount} 下`;
    }

    const paperRect = paperEl.getBoundingClientRect();
    let tapX;
    let tapY;
    let relX = 0.5;
    let relY = 0.5;

    if (clientX !== null && clientY !== null) {
      tapX = Math.min(Math.max(clientX - paperRect.left, 18), paperRect.width - 18);
      tapY = Math.min(Math.max(clientY - paperRect.top, 24), paperRect.height - 18);
      if (dollStageEl) {
        const dollRect = dollStageEl.getBoundingClientRect();
        relX = Math.min(Math.max((clientX - dollRect.left) / Math.max(dollRect.width, 1), 0), 1);
        relY = Math.min(Math.max((clientY - dollRect.top) / Math.max(dollRect.height, 1), 0), 1);
      }
    } else if (dollStageEl) {
      const dollRect = dollStageEl.getBoundingClientRect();
      const spot = fallbackSpots[(ui.villainSessionHits - 1) % fallbackSpots.length];
      relX = spot[0];
      relY = spot[1];
      tapX = dollRect.left - paperRect.left + dollRect.width * relX;
      tapY = dollRect.top - paperRect.top + dollRect.height * relY;
    } else {
      tapX = paperRect.width * 0.5;
      tapY = paperRect.height * 0.45;
    }

    ui.villainChant = zoneChant(relX, relY, ui.villainSessionHits - 1, targetSpecies);
    if (chantEl) chantEl.textContent = ui.villainChant;
    if (sessionPillEl) {
      sessionPillEl.textContent = isCat ? `本次已摸 ${ui.villainSessionHits} 下` : `本次已打 ${ui.villainSessionHits} 下`;
    }
    if (burnBtnEl) burnBtnEl.disabled = false;

    // Position slipper so its front toe (x=14, y=27) lands directly on (tapX, tapY)
    if (slipperEl) {
      slipperEl.style.left = `${tapX - 14}px`;
      slipperEl.style.top = `${tapY - 27}px`;
      slipperEl.classList.remove("smack");
    }
    if (slapRingEl) {
      slapRingEl.style.left = `${tapX}px`;
      slapRingEl.style.top = `${tapY}px`;
      slapRingEl.style.display = "none";
    }
    if (burstEl) {
      burstEl.style.left = `${tapX}px`;
      burstEl.style.top = `${tapY}px`;
      burstEl.style.display = "block";
    }

    clearTimeout(hitTimer);
    clearTimeout(burstTimer);
    paperEl.classList.remove("hit");
    requestAnimationFrame(() => {
      paperEl.classList.add("hit");
      if (slipperEl) slipperEl.classList.add("smack");
      if (slapRingEl) slapRingEl.style.display = "block";
    });

    hitTimer = setTimeout(() => {
      paperEl.classList.remove("hit");
    }, 120);
    burstTimer = setTimeout(() => {
      if (burstEl) burstEl.style.display = "none";
      if (slapRingEl) slapRingEl.style.display = "none";
      if (slipperEl) slipperEl.classList.remove("smack");
    }, 280);
  };

  paperEl.onclick = (e) => {
    if (e.detail === 0) {
      doHit(null, null);
    } else {
      doHit(e.clientX, e.clientY);
    }
  };
  document.getElementById("vh-hit-btn").onclick = () => doHit(null, null);

  burnBtnEl.onclick = () => {
    if (ui.villainSessionHits === 0 || ui.villainIsBurning) return;
    openModal(
      `
      <div class="sheet-header">
        <button class="text-btn" id="vb-cancel">取消</button>
        <div class="sheet-title">${isCat ? "送罐罐獎勵小貓" : "化寶送走小人"}</div>
        <div style="width:44px"></div>
      </div>
      <div class="card" style="font-size:14px;line-height:1.55">
        ${isCat ? `溫柔摸咗同陪玩咗 <strong>${ui.villainSessionHits} 下</strong>，揀一個正向互動方式完成：` : `打咗 <strong>${ui.villainSessionHits} 下</strong>，消咗氣未？揀一個方式完成儀式：`}
      </div>
      <button class="btn primary" id="vb-only">${iconHtml(isCat ? "sparkle" : "flame", 16)} ${isCat ? "純粹陪玩減壓（保持原分數）" : "純粹減壓（保持原分數）"}</button>
      ${
        active
          ? `<button class="btn secondary" id="vb-forgive">${iconHtml("good", 16)} ${isCat ? `獎勵小貓乖乖（幫「${escapeHtml(active.person.name)}」加 1 個低級好事 +${state.settings.lowWeight} 分）` : `消氣大方啲（幫「${escapeHtml(active.person.name)}」加 1 個低級好事 +${state.settings.lowWeight} 分）`}</button>`
          : ""
      }
    `,
      () => {
        document.getElementById("vb-cancel").onclick = closeModal;
        const finishBurn = (msg) => {
          closeModal();
          ui.villainIsBurning = true;
          renderVillainHitting();
          setTimeout(() => {
            ui.villainIsBurning = false;
            ui.villainSessionHits = 0;
            ui.villainChant = msg;
            renderVillainHitting();
          }, 850);
        };

        document.getElementById("vb-only").onclick = () => {
          finishBurn(
            isCat
              ? `已送出罐罐畀「${targetName}」，小貓滿足咁呼嚕呼嚕！`
              : `已化寶送走「${targetName}」嘅衰運，心情即刻靚返晒！`
          );
        };

        const forgiveBtn = document.getElementById("vb-forgive");
        if (forgiveBtn && active) {
          forgiveBtn.onclick = () => {
            state.events.push({
              id: uid(),
              personId: active.person.id,
              kind: "good",
              level: "low",
              title: isCat ? "摸貓陪玩正向鼓勵一次" : "打完小人消消氣，寬恕一次",
              note: isCat ? `溫柔摸咗 ${ui.villainSessionHits} 下，用罐罐獎勵好表現` : `打咗 ${ui.villainSessionHits} 下之後決定大方少少`,
              date: new Date().toISOString()
            });
            saveState();
            finishBurn(
              isCat
                ? `已送出罐罐並幫「${active.person.name}」加返 ${state.settings.lowWeight} 分，正向訓練大成功！`
                : `已送走小人並幫「${active.person.name}」加返 ${state.settings.lowWeight} 分，大人有大量！`
            );
          };
        }
      }
    );
  };
}

function renderTierGuide() {
  const relOptions = [
    ["", "一般預設"],
    ["同事", "同事"],
    ["上司", "上司 / 老細"],
    ["伴侶", "伴侶"],
    ["朋友", "朋友 / 死黨"],
    ["親戚", "親戚"],
    ["鄰居", "鄰居"]
  ];

  mainEl.innerHTML = `
    <div class="card" style="display:flex;flex-direction:column;gap:10px">
      <div style="font-size:13px;color:var(--text-secondary);line-height:1.5">
        不同種族同人類關係會有專屬排行榜稱號！揀下面選項預覽各等級稱號：
      </div>
      <div class="tool-selector-row">
        ${Object.values(SPECIES)
          .map(
            (sp) => `<button type="button" class="tool-chip ${ui.guideSpecies === sp.id ? "active" : ""}" data-guide-sp="${sp.id}">${iconHtml(sp.icon, 14)} ${sp.title}</button>`
          )
          .join("")}
      </div>
      ${
        ui.guideSpecies === "human"
          ? `<div class="tool-selector-row">
              ${relOptions
                .map(
                  ([val, label]) => `<button type="button" class="chip ${ui.guideRelationship === val ? "active" : ""}" data-guide-rel="${val}">${label}</button>`
                )
                .join("")}
            </div>`
          : ""
      }
    </div>
    <div class="card">
      ${RANK_TIERS.map(
        (t) => {
          const customTitle = getTierTitle(t, ui.guideSpecies, ui.guideRelationship);
          return `
        <div class="tier-ladder-row">
          <div class="avatar-circle" style="width:40px;height:40px;color:${t.color};background:${t.color}22">${iconHtml(t.icon, 20)}</div>
          <div style="flex:1">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong style="color:${t.color}">${escapeHtml(customTitle)}</strong>
              <span class="muted-text" style="font-size:12px;font-weight:700">${escapeHtml(t.rangeText)}</span>
            </div>
            <div class="muted-text" style="font-size:12px;margin-top:2px">${escapeHtml(t.subtitle)}</div>
          </div>
        </div>
      `;
        }
      ).join("")}
    </div>
  `;

  document.querySelectorAll("[data-guide-sp]").forEach((btn) => {
    btn.onclick = () => {
      ui.guideSpecies = btn.dataset.guideSp;
      renderTierGuide();
    };
  });
  document.querySelectorAll("[data-guide-rel]").forEach((btn) => {
    btn.onclick = () => {
      ui.guideRelationship = btn.dataset.guideRel;
      renderTierGuide();
    };
  });
}

function renderSettings() {
  const ratios = ratioDescriptions(state.settings);
  const badTiers = RANK_TIERS.filter((t) => t.rank <= 2); // petty, blacklist, archEnemy
  const callListPeople = state.people
    .map((p) => ({ person: p, stats: computePersonStats(p, state.events, state.settings) }))
    .filter(({ stats }) => getCallAction(stats.score, state.settings).id !== "none");

  mainEl.innerHTML = `
    <div class="section-title">介面外觀主題（可變更 UI）</div>
    <div class="card" style="display:flex;flex-direction:column;gap:10px">
      <div class="segmented" id="theme-seg">
        ${Object.values(UI_THEMES)
          .map(
            (th) => `<button class="seg-btn ${state.settings.uiTheme === th.id ? "active" : ""}" data-theme="${th.id}">${iconHtml(th.id === "notebook" ? "book" : "phone-modern", 14)} ${th.title}</button>`
          )
          .join("")}
      </div>
      <div class="muted-text" style="font-size:12px">${escapeHtml(UI_THEMES[state.settings.uiTheme].desc)}（喺「小器簿」分頁一頁一個人，左右掃動或撳上下頁會有 3D 揭頁特效！）</div>
    </div>

    <div class="card" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" id="open-tier-guide">
      <div>
        <div class="inline-icon-wrap" style="font-weight:700">${iconHtml("trophy", 16)} <span>查看七大等級標準與分數範圍</span></div>
        <div class="muted-text" style="font-size:12px;margin-top:2px">睇晒由「世仇冤家」到「生死之交」嘅升級線</div>
      </div>
      <span class="muted-text" style="font-size:18px">›</span>
    </div>

    <div class="section-title">通訊錄與來電門檻</div>
    <div class="card" style="display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <span class="inline-icon-wrap" style="font-size:14px;font-weight:600">${iconHtml("phone-mute", 15)} <span>靜音提醒門檻</span></span>
        <select class="select-pill" id="sel-mute-tier">
          ${badTiers
            .map((t) => `<option value="${t.rank}" ${state.settings.muteTierRank === t.rank ? "selected" : ""}>${t.title}（${t.rangeText}）</option>`)
            .join("")}
        </select>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <span class="inline-icon-wrap" style="font-size:14px;font-weight:600">${iconHtml("block", 15)} <span>封鎖來電門檻</span></span>
        <select class="select-pill" id="sel-block-tier">
          ${badTiers
            .map((t) => `<option value="${t.rank}" ${state.settings.blockTierRank === t.rank ? "selected" : ""}>${t.title}（${t.rangeText}）</option>`)
            .join("")}
        </select>
      </div>

      <label class="btn secondary" style="text-align:center;display:flex;align-items:center;justify-content:center;gap:6px">
        ${iconHtml("contact-card", 16)} <span>批量匯入 iPhone 聯絡人 (.vcf)</span>
        <input id="input-import-vcf" type="file" accept=".vcf,text/vcard" style="display:none" />
      </label>

      <button class="btn secondary" id="btn-copy-calllist">
        ${iconHtml("clipboard", 16)} <span>複製目前靜音／封鎖名單號碼（${callListPeople.length} 人）</span>
      </button>

      <div class="muted-text" style="font-size:12px;line-height:1.5">
        <span class="inline-icon-wrap" style="color:var(--orange);font-weight:700">${iconHtml("warning", 14)} <strong>iOS 網頁版限制說明</strong></span>：iPhone Safari 唔容許網頁直接讀取系統通訊錄或自動靜音／封鎖來電；你可以喺 iPhone「聯絡人」分享聯絡人為 <code>.vcf</code> 匯入電話，當對方跌到門檻時 App 會標示靜音／封鎖狀態。若要全自動系統封鎖（CallKit），需編譯原生 iOS App（見專案資料夾 <code>XiaoQiBu</code>）。
      </div>
    </div>

    <div class="section-title">高中低分數權重</div>
    <div class="card">
      ${[
        ["lowWeight", "低級事件分數"],
        ["mediumWeight", "中級事件分數"],
        ["highWeight", "高級事件分數"]
      ]
        .map(
          ([key, label]) => `
        <div class="stepper-row">
          <div>
            <div style="font-weight:600">${label}</div>
            <div class="muted-text" style="font-size:12px">好事 +${state.settings[key]} / 壞事 -${state.settings[key]}</div>
          </div>
          <div class="stepper-ctrl">
            <button class="stepper-btn" data-step="${key}:-1">－</button>
            <strong style="min-width:44px;text-align:center">±${state.settings[key]}</strong>
            <button class="stepper-btn" data-step="${key}:1">＋</button>
          </div>
        </div>
      `
        )
        .join("")}
      <div style="padding-top:10px;display:flex;flex-direction:column;gap:6px">
        <div class="muted-text" style="font-size:12px">• ${escapeHtml(ratios.lowPerMedium)}</div>
        <div class="muted-text" style="font-size:12px">• ${escapeHtml(ratios.mediumPerHigh)}</div>
        <button class="btn secondary" id="btn-reset-weights" style="margin-top:6px">還原預設比例（低 1 / 中 3 / 高 9）</button>
      </div>
    </div>

    <div class="section-title">資料與備份</div>
    <div class="card" style="display:flex;flex-direction:column;gap:10px">
      <button class="btn secondary" id="btn-add-sample">${iconHtml("sparkle", 16)} <span>加入示範人物與事件</span></button>
      <button class="btn secondary" id="btn-export-json">${iconHtml("export", 16)} <span>匯出 JSON 備份</span></button>
      <label class="btn secondary" style="text-align:center;display:flex;align-items:center;justify-content:center;gap:6px">
        ${iconHtml("import", 16)} <span>匯入 JSON 備份</span>
        <input id="input-import-json" type="file" accept="application/json" style="display:none" />
      </label>
      <button class="btn danger" id="btn-clear-all" ${state.people.length === 0 && state.events.length === 0 ? "disabled" : ""}>
        ${iconHtml("trash", 16)} <span>清空所有記錄（${state.people.length} 人 / ${state.events.length} 件事）</span>
      </button>
    </div>

    <div class="card">
      <div class="inline-icon-wrap" style="font-weight:700;margin-bottom:4px">${iconHtml("phone-modern", 16)} <span>點樣放上 iPhone 主畫面當 App 用？</span></div>
      <div class="muted-text" style="font-size:13px;line-height:1.55">
        用 iPhone Safari 打開呢個網頁後，撳底部中間嘅 <strong>「分享」</strong> 按鈕，再揀 <strong>「加至主畫面」</strong>，就會有「小器簿」App 圖示，可以全螢幕離線使用，所有資料只會儲存在你部 iPhone 入面。
      </div>
    </div>
  `;

  document.querySelectorAll("#theme-seg .seg-btn").forEach((btn) => {
    btn.onclick = () => {
      const next = btn.dataset.theme;
      if (next === state.settings.uiTheme) return;
      state.settings.uiTheme = next;
      saveState();
      render();
      showToast(next === "notebook" ? "已切換做「線縫小器簿」" : "已切換做「現代 iOS 風」");
    };
  });

  document.getElementById("open-tier-guide").onclick = () => {
    ui.showTierGuide = true;
    render();
  };

  document.getElementById("sel-mute-tier").onchange = (e) => {
    const val = Number(e.target.value);
    state.settings.muteTierRank = val;
    if (state.settings.blockTierRank > val) {
      state.settings.blockTierRank = val;
    }
    saveState();
    renderSettings();
  };

  document.getElementById("sel-block-tier").onchange = (e) => {
    const val = Number(e.target.value);
    state.settings.blockTierRank = val;
    if (state.settings.muteTierRank < val) {
      state.settings.muteTierRank = val;
    }
    saveState();
    renderSettings();
  };

  document.getElementById("input-import-vcf").onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const cards = parseVCard(String(reader.result));
      if (cards.length === 0) {
        alert("呢個 .vcf 檔入面搵唔到聯絡人資料。");
        return;
      }
      let added = 0;
      let merged = 0;
      for (const card of cards) {
        const existing = state.people.find((p) => p.name === card.name);
        if (existing) {
          const prev = Array.isArray(existing.phoneNumbers) ? existing.phoneNumbers : [];
          existing.phoneNumbers = [...new Set([...prev, ...card.phoneNumbers])];
          if (!existing.nickname && card.nickname) existing.nickname = card.nickname;
          if (!existing.birthday && card.birthday) existing.birthday = card.birthday;
          merged += 1;
        } else {
          state.people.push({
            id: uid(),
            name: card.name,
            nickname: card.nickname || "",
            birthday: card.birthday || "",
            species: "human",
            relationship: "朋友",
            avatarEmoji: "avatar-smile",
            note: "",
            phoneNumbers: card.phoneNumbers,
            createdAt: new Date().toISOString()
          });
          added += 1;
        }
      }
      saveState();
      renderSettings();
      showToast(`已匯入：新增 ${added} 人、更新 ${merged} 人`);
    };
    reader.readAsText(file);
  };

  document.getElementById("btn-copy-calllist").onclick = async () => {
    const lines = callListPeople.map(({ person, stats }) => {
      const act = getCallAction(stats.score, state.settings);
      const phones = (person.phoneNumbers || []).join(", ") || "未填電話";
      return `${act.badge} | ${person.name} (${formatSigned(stats.score)}分): ${phones}`;
    });
    if (lines.length === 0) {
      showToast("目前未有人達到靜音或封鎖門檻");
      return;
    }
    const text = lines.join("\n");
    try {
      await navigator.clipboard.writeText(text);
      showToast("已複製靜音／封鎖名單");
    } catch {
      alert(text);
    }
  };

  document.querySelectorAll("[data-step]").forEach((btn) => {
    btn.onclick = () => {
      const [key, deltaStr] = btn.dataset.step.split(":");
      const next = Math.max(1, state.settings[key] + Number(deltaStr));
      state.settings[key] = next;
      saveState();
      renderSettings();
    };
  });

  document.getElementById("btn-reset-weights").onclick = () => {
    state.settings = { ...DEFAULT_SETTINGS };
    saveState();
    renderSettings();
    showToast("已還原預設權重 1 / 3 / 9");
  };

  document.getElementById("btn-add-sample").onclick = insertSample;
  document.getElementById("btn-export-json").onclick = exportBackup;
  document.getElementById("input-import-json").onchange = importBackup;
  document.getElementById("btn-clear-all").onclick = () => {
    if (confirm("確定刪除所有人物同事件記錄？此動作無法還原。")) {
      state.people = [];
      state.events = [];
      saveState();
      render();
      showToast("已清空所有記錄");
    }
  };
}

function insertSample() {
  const sample = createSampleData();
  const existingIds = new Set(state.people.map((p) => p.id));
  if (sample.people.some((p) => existingIds.has(p.id))) {
    // Give unique IDs so user can insert multiple times if desired
    const suffix = "-" + Date.now().toString(36);
    const idMap = new Map();
    for (const p of sample.people) {
      const newId = p.id + suffix;
      idMap.set(p.id, newId);
      state.people.push({ ...p, id: newId });
    }
    for (const e of sample.events) {
      state.events.push({ ...e, id: e.id + suffix, personId: idMap.get(e.personId) });
    }
  } else {
    state.people.push(...sample.people);
    state.events.push(...sample.events);
  }
  saveState();
  ui.tab = "ranking";
  ui.bookPersonId = state.people[0]?.id || null;
  ui.bookSubPage = 0;
  render();
  showToast("已加入 3 位示範人物");
}

function exportBackup() {
  const payload = JSON.stringify({ exportedAt: new Date().toISOString(), ...state }, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `xiaoqibu-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("已匯出備份檔案");
}

function importBackup(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!Array.isArray(parsed.people) || !Array.isArray(parsed.events)) {
        throw new Error("格式不正確");
      }
      state.people = parsed.people.map((p) =>
        p && typeof p === "object" ? { ...p, avatarEmoji: normalizeAvatarIconId(p.avatarEmoji) } : p
      );
      state.events = parsed.events;
      if (parsed.settings) state.settings = sanitizeSettings(parsed.settings);
      saveState();
      render();
      showToast("已成功匯入備份");
    } catch {
      alert("匯入失敗：請確認係有效嘅小器簿 JSON 備份檔。");
    }
  };
  reader.readAsText(file);
}

function openModal(html, onBind) {
  modalSheet.innerHTML = `<div class="sheet-handle"></div>${html}`;
  modalBackdrop.classList.remove("hidden");
  modalBackdrop.setAttribute("aria-hidden", "false");
  onBind();
}

function closeModal() {
  modalBackdrop.classList.add("hidden");
  modalBackdrop.setAttribute("aria-hidden", "true");
  modalSheet.innerHTML = "";
}

modalBackdrop.onclick = (e) => {
  if (e.target === modalBackdrop) closeModal();
};

function openPersonModal(editingPerson) {
  const draft = {
    name: editingPerson?.name || "",
    nickname: editingPerson?.nickname || "",
    birthday: editingPerson?.birthday || "",
    species: editingPerson?.species && SPECIES[editingPerson.species] ? editingPerson.species : "human",
    relationship: editingPerson?.relationship || "朋友",
    avatarEmoji: normalizeAvatarIconId(editingPerson?.avatarEmoji || "avatar-smile"),
    facePhoto: editingPerson?.facePhoto || "",
    note: editingPerson?.note || "",
    phoneNumbers: Array.isArray(editingPerson?.phoneNumbers) ? [...editingPerson.phoneNumbers] : [],
    newPhone: ""
  };

  function draw() {
    openModal(
      `
      <div class="sheet-header">
        <button class="text-btn" id="pm-cancel">取消</button>
        <div class="sheet-title">${editingPerson ? "編輯對象資料" : "新增記錄對象"}</div>
        <button class="text-btn bold" id="pm-save" ${draft.name.trim() ? "" : "disabled"}>儲存</button>
      </div>

      <div class="field-group">
        <div class="field-label">從 iPhone 通訊錄匯入</div>
        <label class="btn secondary" style="text-align:center;display:flex;align-items:center;justify-content:center;gap:6px">
          ${iconHtml("contact-card", 16)} <span>揀選聯絡人卡片 (.vcf)</span>
          <input id="pm-vcf" type="file" accept=".vcf,text/vcard" style="display:none" />
        </label>
        <div class="muted-text" style="font-size:11px">喺 iPhone「聯絡人」按「分享聯絡人」儲存 .vcf 再匯入，即可自動填入名字、生日同電話。</div>
      </div>

      <div class="field-group">
        <div class="field-label">相片頭像</div>
        <div class="avatar-upload-row">
          <div class="avatar-preview-circle">
            ${draft.facePhoto ? `<img src="${draft.facePhoto}" alt="頭像預覽" />` : avatarIconHtml(draft.avatarEmoji, 32)}
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;flex:1">
            <label class="btn secondary" style="text-align:center;padding:8px 12px;font-size:13px;display:flex;align-items:center;justify-content:center;gap:6px">
              ${iconHtml("camera", 15)} <span>${draft.facePhoto ? "更換相片頭像" : "加入相片做頭像"}</span>
              <input id="pm-face-photo" type="file" accept="image/*" style="display:none" />
            </label>
            ${draft.facePhoto ? `<button type="button" class="chip" id="pm-remove-photo" style="color:var(--red);align-self:flex-start">移除相片頭像</button>` : ""}
          </div>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">種族（影響稱號與打小人黃紙公仔）</div>
        <div class="tool-selector-row">
          ${Object.values(SPECIES)
            .map(
              (sp) => `<button type="button" class="tool-chip ${draft.species === sp.id ? "active" : ""}" data-sp="${sp.id}">${iconHtml(sp.icon, 14)} ${sp.title}</button>`
            )
            .join("")}
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">基本資料</div>
        <input class="input" id="pm-name" placeholder="對方稱呼 / 名字（必填）" value="${escapeHtml(draft.name)}" />
        <input class="input" id="pm-nickname" placeholder="暱稱（例如：白痴仔、老細，會顯示為 aka ...）" value="${escapeHtml(draft.nickname)}" />
        <input class="input" id="pm-birthday" placeholder="生日（例如：1995年8月15日，會寫喺黃紙人身上）" value="${escapeHtml(draft.birthday)}" />
        <input class="input" id="pm-rel" placeholder="關係（例如：同事、死黨）" value="${escapeHtml(draft.relationship)}" />
        <div class="chip-scroll">
          ${RELATIONSHIP_PRESETS.map(
            (r) => `<button type="button" class="chip ${draft.relationship === r ? "active" : ""}" data-rel="${r}">${r}</button>`
          ).join("")}
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">電話號碼（用於標示靜音 / 封鎖）</div>
        ${draft.phoneNumbers
          .map(
            (ph, idx) => `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <span class="inline-icon-wrap" style="font-size:14px">${iconHtml("phone", 14)} <span>${escapeHtml(ph)}</span></span>
            <button type="button" class="chip" data-del-phone="${idx}" style="color:var(--red)">移除</button>
          </div>
        `
          )
          .join("")}
        <div style="display:flex;gap:8px">
          <input class="input" id="pm-new-phone" type="tel" placeholder="輸入電話（例如 +852 9123 4567）" value="${escapeHtml(draft.newPhone)}" />
          <button type="button" class="btn secondary" id="pm-add-phone" style="flex-shrink:0">加入</button>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">簡約頭像圖示</div>
        <div class="emoji-grid">
          ${AVATAR_ICON_CHOICES.map(
            (opt) => `<button type="button" class="emoji-opt ${draft.avatarEmoji === opt.id ? "active" : ""}" data-em="${opt.id}" title="${opt.label}">${avatarIconHtml(opt.id, 24)}</button>`
          ).join("")}
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">備註</div>
        <textarea class="textarea" id="pm-note" placeholder="備註（選填，例如性格特徵、底線）">${escapeHtml(draft.note)}</textarea>
      </div>
    `,
      () => {
        document.getElementById("pm-cancel").onclick = closeModal;
        const nameEl = document.getElementById("pm-name");
        const nickEl = document.getElementById("pm-nickname");
        const bdayEl = document.getElementById("pm-birthday");
        const relEl = document.getElementById("pm-rel");
        const noteEl = document.getElementById("pm-note");
        const newPhoneEl = document.getElementById("pm-new-phone");
        const saveBtn = document.getElementById("pm-save");

        document.getElementById("pm-face-photo").onchange = async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          try {
            const dataUrl = await openPhotoCropper(file);
            if (!dataUrl) return;
            draft.facePhoto = dataUrl;
            draw();
          } catch (err) {
            alert(err?.message || "讀取相片失敗，請試另一張。");
          }
        };

        const rmPhotoBtn = document.getElementById("pm-remove-photo");
        if (rmPhotoBtn) {
          rmPhotoBtn.onclick = () => {
            draft.facePhoto = "";
            draw();
          };
        }

        document.getElementById("pm-vcf").onchange = (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            const cards = parseVCard(String(reader.result));
            if (cards.length > 0) {
              const first = cards[0];
              if (!draft.name.trim()) draft.name = first.name;
              if (!draft.nickname.trim() && first.nickname) draft.nickname = first.nickname;
              if (!draft.birthday.trim() && first.birthday) draft.birthday = first.birthday;
              draft.phoneNumbers = [...new Set([...draft.phoneNumbers, ...first.phoneNumbers])];
              draw();
              showToast(`已讀取「${first.name}」資料`);
            } else {
              alert("搵唔到聯絡人資料。");
            }
          };
          reader.readAsText(file);
        };

        nameEl.oninput = (e) => {
          draft.name = e.target.value;
          saveBtn.disabled = !draft.name.trim();
        };
        nickEl.oninput = (e) => {
          draft.nickname = e.target.value;
        };
        bdayEl.oninput = (e) => {
          draft.birthday = e.target.value;
        };
        relEl.oninput = (e) => {
          draft.relationship = e.target.value;
        };
        noteEl.oninput = (e) => {
          draft.note = e.target.value;
        };
        newPhoneEl.oninput = (e) => {
          draft.newPhone = e.target.value;
        };

        document.getElementById("pm-add-phone").onclick = () => {
          const cleaned = draft.newPhone.trim();
          if (cleaned && !draft.phoneNumbers.includes(cleaned)) {
            draft.phoneNumbers.push(cleaned);
          }
          draft.newPhone = "";
          draw();
        };

        modalSheet.querySelectorAll("[data-del-phone]").forEach((btn) => {
          btn.onclick = () => {
            draft.phoneNumbers.splice(Number(btn.dataset.delPhone), 1);
            draw();
          };
        });

        modalSheet.querySelectorAll("[data-sp]").forEach((btn) => {
          btn.onclick = () => {
            const nextSp = btn.dataset.sp;
            const prevDefault = SPECIES[draft.species]?.defaultEmoji;
            if (!draft.facePhoto && (!draft.avatarEmoji || draft.avatarEmoji === prevDefault)) {
              draft.avatarEmoji = SPECIES[nextSp]?.defaultEmoji || "avatar-smile";
            }
            draft.species = nextSp;
            draw();
          };
        });

        modalSheet.querySelectorAll("[data-rel]").forEach((btn) => {
          btn.onclick = () => {
            draft.relationship = btn.dataset.rel;
            draw();
          };
        });

        modalSheet.querySelectorAll("[data-em]").forEach((btn) => {
          btn.onclick = () => {
            draft.avatarEmoji = btn.dataset.em;
            draw();
          };
        });

        saveBtn.onclick = () => {
          const cleanName = draft.name.trim();
          if (!cleanName) return;
          const pendingPhone = draft.newPhone.trim();
          if (pendingPhone && !draft.phoneNumbers.includes(pendingPhone)) {
            draft.phoneNumbers.push(pendingPhone);
          }
          const cleanRel = draft.relationship.trim() || "其他";
          if (editingPerson) {
            editingPerson.name = cleanName;
            editingPerson.nickname = draft.nickname.trim();
            editingPerson.birthday = draft.birthday.trim();
            editingPerson.species = draft.species;
            editingPerson.relationship = cleanRel;
            editingPerson.avatarEmoji = draft.avatarEmoji;
            editingPerson.facePhoto = draft.facePhoto || "";
            editingPerson.note = draft.note.trim();
            editingPerson.phoneNumbers = draft.phoneNumbers;
            showToast("已更新對象資料");
          } else {
            state.people.push({
              id: uid(),
              name: cleanName,
              nickname: draft.nickname.trim(),
              birthday: draft.birthday.trim(),
              species: draft.species,
              relationship: cleanRel,
              avatarEmoji: draft.avatarEmoji,
              facePhoto: draft.facePhoto || "",
              note: draft.note.trim(),
              phoneNumbers: draft.phoneNumbers,
              createdAt: new Date().toISOString()
            });
            showToast(`已新增「${cleanName}」`);
          }
          saveState();
          closeModal();
          render();
        };
      }
    );
  }

  draw();
}

function openEventModal({ preselectedPersonId = null, defaultKind = "bad", editingEvent = null } = {}) {
  const lockedPersonId = preselectedPersonId || null;
  const draft = {
    personId: editingEvent?.personId || lockedPersonId || state.people[0]?.id || "",
    kind: editingEvent?.kind || defaultKind,
    level: editingEvent?.level || "low",
    title: editingEvent?.title || "",
    note: editingEvent?.note || "",
    dateInput: toLocalInputValue(editingEvent?.date)
  };

  function draw() {
    const targetPerson = state.people.find((p) => p.id === draft.personId);
    const ratios = ratioDescriptions(state.settings);

    let previewHtml = "";
    if (targetPerson) {
      const current = computePersonStats(targetPerson, state.events, state.settings).score;
      const oldDelta = editingEvent ? pointsFor(editingEvent.kind, editingEvent.level, state.settings) : 0;
      const newDelta = pointsFor(draft.kind, draft.level, state.settings);
      const after = current - oldDelta + newDelta;
      const beforeTier = getResolvedTier(current, targetPerson.species || "human", targetPerson.relationship || "");
      const afterTier = getResolvedTier(after, targetPerson.species || "human", targetPerson.relationship || "");
      const afterCall = getCallAction(after, state.settings);

      previewHtml = `
        <div class="preview-box">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="muted-text" style="font-size:13px">${escapeHtml(targetPerson.name)} 分數變化</span>
            <strong style="font-size:16px">
              ${formatSigned(current)} → <span class="${draft.kind === "good" ? "good-text" : "bad-text"}">${formatSigned(after)}</span>
            </strong>
          </div>
          <div style="font-size:12px;font-weight:700;color:${afterTier.color}">
            ${
              beforeTier.id !== afterTier.id
                ? `等級將會由「${beforeTier.title}」變成「${afterTier.title}」`
                : `等級維持喺「${afterTier.title}」`
            }
          </div>
          ${
            afterCall.id !== "none"
              ? `<div class="inline-icon-wrap" style="font-size:12px;font-weight:700;color:${afterCall.color}">${iconHtml(afterCall.icon, 14)} <span>達到「${afterCall.title}」水平</span></div>`
              : ""
          }
        </div>
      `;
    }

    const isGood = draft.kind === "good";
    const tint = isGood ? "var(--green)" : "var(--red)";
    const tintBg = isGood ? "rgba(34,169,86,0.12)" : "rgba(229,57,53,0.12)";

    openModal(
      `
      <div class="sheet-header">
        <button class="text-btn" id="em-cancel">取消</button>
        <div class="sheet-title">${editingEvent ? "編輯事件" : "記低一筆"}</div>
        <button class="text-btn bold" id="em-save" ${draft.title.trim() && targetPerson ? "" : "disabled"}>儲存</button>
      </div>

      <div class="field-group">
        <div class="field-label">對象</div>
        ${
          lockedPersonId && targetPerson
            ? `<div style="display:flex;justify-content:space-between;align-items:center">
                <strong>${personInlineBadgeHtml(targetPerson)}（${escapeHtml(targetPerson.relationship)}）</strong>
                ${tierBadgeHtml(computePersonStats(targetPerson, state.events, state.settings).tier)}
              </div>`
            : `<select class="select" id="em-person">
                ${state.people
                  .map(
                    (p) =>
                      `<option value="${p.id}" ${p.id === draft.personId ? "selected" : ""}>${escapeHtml(p.name)}（${escapeHtml(p.relationship)}）</option>`
                  )
                  .join("")}
              </select>`
        }
      </div>

      <div class="field-group">
        <div class="field-label">事件性質</div>
        <div class="segmented">
          <button type="button" class="seg-btn ${draft.kind === "good" ? "active" : ""}" data-kind="good">${iconHtml("good", 14)} 加分（好事）</button>
          <button type="button" class="seg-btn ${draft.kind === "bad" ? "active" : ""}" data-kind="bad">${iconHtml("bad", 14)} 扣分（壞事）</button>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label">嚴重 / 重要程度</div>
        <div class="level-cards">
          ${["low", "medium", "high"]
            .map((lv) => {
              const info = DEED_LEVELS[lv];
              const pts = pointsFor(draft.kind, lv, state.settings);
              const selected = draft.level === lv;
              const hint = isGood ? info.goodHint : info.badHint;
              return `
                <button type="button" class="level-card" data-level="${lv}" style="${selected ? `border-color:${tint};background:${tintBg}` : ""}">
                  <div>
                    <div class="level-card-title inline-icon-wrap">${selected ? iconHtml("check", 14) : ""}<span>${info.title}${DEED_KINDS[draft.kind].title}</span></div>
                    <div class="level-card-hint">${hint}</div>
                  </div>
                  <div class="level-card-pts" style="color:${tint};background:${tintBg}">${formatSigned(pts)}</div>
                </button>
              `;
            })
            .join("")}
        </div>
        <div class="muted-text" style="font-size:12px">換算提示：${escapeHtml(ratios.lowPerMedium)}</div>
      </div>

      <div class="field-group">
        <div class="field-label">事件詳情</div>
        <input class="input" id="em-title" placeholder="${isGood ? "做咗咩好事？（必填）" : "做咗咩壞事？（必填）"}" value="${escapeHtml(draft.title)}" />
        <textarea class="textarea" id="em-note" placeholder="詳細經過或心情（選填）">${escapeHtml(draft.note)}</textarea>
        <input class="input" id="em-date" type="datetime-local" value="${draft.dateInput}" />
      </div>

      ${previewHtml}

      ${editingEvent ? `<button type="button" class="btn danger" id="em-delete">刪除此筆事件</button>` : ""}
    `,
      () => {
        document.getElementById("em-cancel").onclick = closeModal;
        const personSel = document.getElementById("em-person");
        if (personSel) {
          personSel.onchange = (e) => {
            draft.personId = e.target.value;
            draw();
          };
        }

        modalSheet.querySelectorAll("[data-kind]").forEach((btn) => {
          btn.onclick = () => {
            draft.kind = btn.dataset.kind;
            draw();
          };
        });

        modalSheet.querySelectorAll("[data-level]").forEach((btn) => {
          btn.onclick = () => {
            draft.level = btn.dataset.level;
            draw();
          };
        });

        const titleEl = document.getElementById("em-title");
        const noteEl = document.getElementById("em-note");
        const dateEl = document.getElementById("em-date");
        const saveBtn = document.getElementById("em-save");

        titleEl.oninput = (e) => {
          draft.title = e.target.value;
          saveBtn.disabled = !draft.title.trim() || !draft.personId;
        };
        noteEl.oninput = (e) => {
          draft.note = e.target.value;
        };
        dateEl.onchange = (e) => {
          draft.dateInput = e.target.value;
        };

        const delBtn = document.getElementById("em-delete");
        if (delBtn) {
          delBtn.onclick = () => {
            state.events = state.events.filter((x) => x.id !== editingEvent.id);
            saveState();
            closeModal();
            render();
            showToast("已刪除事件");
          };
        }

        saveBtn.onclick = () => {
          const cleanTitle = draft.title.trim();
          if (!cleanTitle || !draft.personId) return;
          const isoDate = draft.dateInput ? new Date(draft.dateInput).toISOString() : new Date().toISOString();

          if (editingEvent) {
            editingEvent.personId = draft.personId;
            editingEvent.kind = draft.kind;
            editingEvent.level = draft.level;
            editingEvent.title = cleanTitle;
            editingEvent.note = draft.note.trim();
            editingEvent.date = isoDate;
            showToast("已更新事件");
          } else {
            state.events.push({
              id: uid(),
              personId: draft.personId,
              kind: draft.kind,
              level: draft.level,
              title: cleanTitle,
              note: draft.note.trim(),
              date: isoDate
            });
            showToast(draft.kind === "good" ? "已記下好事" : "已記落小器簿");
          }
          saveState();
          closeModal();
          render();
        };
      }
    );
  }

  draw();
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

render();
