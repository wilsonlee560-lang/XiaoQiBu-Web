import {
  DEFAULT_SETTINGS,
  DEED_KINDS,
  DEED_LEVELS,
  RANK_TIERS,
  UI_THEMES,
  VILLAIN_CHANTS,
  computePersonStats,
  createSampleData,
  formatSigned,
  getCallAction,
  getTier,
  getTierProgress,
  offsetAdvice,
  parseVCard,
  pointsFor,
  ratioDescriptions,
  sanitizeSettings
} from "./core.js";

const STORAGE_KEY = "xiaoqibu_web_state_v1";
const RELATIONSHIP_PRESETS = ["朋友", "同事", "親戚", "伴侶", "同學", "鄰居", "上司", "其他"];
const EMOJI_CHOICES = ["🙂", "😎", "🥰", "😇", "🤨", "😒", "😤", "😈", "🤡", "🦊", "🐱", "🐶"];

const state = loadState();

const ui = {
  tab: "people", // people | timeline | villain | settings
  selectedPersonId: null,
  search: "",
  peopleFilter: "all", // all | good | neutral | grudge
  sortOption: "lowest", // lowest | highest | recent | name
  detailFilter: "all", // all | good | bad
  timelineKind: "all", // all | good | bad
  timelineLevel: "all", // all | high | medium | low
  showTierGuide: false,
  villainTargetId: null,
  villainCustomName: "無名小人",
  villainCustomPhoto: "",
  villainSessionHits: 0,
  villainChant: "揀好對象，撳落去或者用拖鞋大力拍落小人紙公仔！",
  villainIsBurning: false
};

const topBarEl = document.getElementById("top-bar");
const mainEl = document.getElementById("main-content");
const tabBarEl = document.getElementById("tab-bar");
const modalBackdrop = document.getElementById("modal-backdrop");
const modalSheet = document.getElementById("modal-sheet");
const pageFlipOverlay = document.getElementById("page-flip-overlay");
const toastEl = document.getElementById("toast");
let toastTimer = null;
let flipTimer = null;

const TAB_ORDER = ["people", "timeline", "villain", "settings"];

function applyThemeClass() {
  document.body.classList.toggle("theme-notebook", state.settings.uiTheme === "notebook");
}

function flipPageAndRender(direction, mutateFn) {
  const isNotebook = state.settings.uiTheme === "notebook";
  if (!isNotebook || !pageFlipOverlay) {
    mutateFn();
    render();
    return;
  }

  const snapshotHtml = mainEl.innerHTML;
  const scrollTop = window.scrollY || 0;
  mutateFn();
  render();
  window.scrollTo({ top: 0 });

  clearTimeout(flipTimer);
  pageFlipOverlay.innerHTML = "";
  const sheet = document.createElement("div");
  sheet.className = `page-flip-sheet ${direction === "backward" ? "flip-backward" : "flip-forward"}`;
  sheet.innerHTML = `<div class="main-content" style="margin-top:-${scrollTop}px;padding-top:58px">${snapshotHtml}</div>`;
  pageFlipOverlay.appendChild(sheet);
  pageFlipOverlay.classList.remove("hidden");

  mainEl.classList.remove("page-enter");
  void mainEl.offsetWidth;
  mainEl.classList.add("page-enter");

  flipTimer = setTimeout(() => {
    pageFlipOverlay.classList.add("hidden");
    pageFlipOverlay.innerHTML = "";
    mainEl.classList.remove("page-enter");
  }, 530);
}

function uid() {
  if (crypto && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return "id-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        people: Array.isArray(parsed.people) ? parsed.people : [],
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
  return `<span class="tier-badge" style="color:${tier.color};background:${tier.color}22;border-color:${tier.color}44">${tier.icon} ${escapeHtml(tier.title)}</span>`;
}

function levelBadgeHtml(kind, level) {
  const isGood = kind === "good";
  const color = isGood ? "var(--green)" : "var(--red)";
  const bg = isGood ? "rgba(34,169,86,0.14)" : "rgba(229,57,53,0.14)";
  return `<span class="level-badge" style="color:${color};background:${bg}">${DEED_LEVELS[level].title}${DEED_KINDS[kind].title}</span>`;
}

function render() {
  applyThemeClass();
  renderTopBar();
  renderMain();
  renderTabBar();
}

function renderTopBar() {
  if (ui.tab === "people" && ui.selectedPersonId) {
    const person = state.people.find((p) => p.id === ui.selectedPersonId);
    if (!person) {
      ui.selectedPersonId = null;
    } else {
      topBarEl.innerHTML = `
        <button class="icon-btn" id="btn-back">‹ 返回</button>
        <h1 class="top-bar-title">${escapeHtml(person.name)}</h1>
        <div class="top-bar-actions">
          <button class="icon-btn" id="btn-edit-person">編輯</button>
          <button class="icon-btn" id="btn-del-person" style="color:var(--red)">刪除</button>
        </div>
      `;
      document.getElementById("btn-back").onclick = () => {
        flipPageAndRender("backward", () => {
          ui.selectedPersonId = null;
          ui.detailFilter = "all";
        });
      };
      document.getElementById("btn-edit-person").onclick = () => openPersonModal(person);
      document.getElementById("btn-del-person").onclick = () => {
        if (confirm(`確定刪除「${person.name}」及佢所有事件記錄？`)) {
          state.people = state.people.filter((p) => p.id !== person.id);
          state.events = state.events.filter((e) => e.personId !== person.id);
          saveState();
          ui.selectedPersonId = null;
          render();
          showToast("已刪除人物");
        }
      };
      return;
    }
  }

  if (ui.tab === "settings" && ui.showTierGuide) {
    topBarEl.innerHTML = `
      <button class="icon-btn" id="btn-guide-back">‹ 返回</button>
      <h1 class="top-bar-title">七大等級標準</h1>
      <div style="width:60px"></div>
    `;
    document.getElementById("btn-guide-back").onclick = () => {
      flipPageAndRender("backward", () => {
        ui.showTierGuide = false;
      });
    };
    return;
  }

  const titleMap = {
    people: "小器簿",
    timeline: "大事記",
    villain: "鵝頸橋打小人",
    settings: "等級與設定"
  };

  const themeSwitchBtn = `<button class="icon-btn" id="btn-toggle-theme" title="切換介面風格">${state.settings.uiTheme === "notebook" ? "📖 線縫簿" : "📱 現代風"}</button>`;

  let actions = "";
  if (ui.tab === "people") {
    actions = `
      ${themeSwitchBtn}
      ${state.people.length > 0 ? `<button class="icon-btn" id="btn-quick-event">✏️ 記一筆</button>` : ""}
      <button class="icon-btn primary" id="btn-add-person">＋ 新增</button>
    `;
  } else if (ui.tab === "timeline" && state.people.length > 0) {
    actions = `${themeSwitchBtn}<button class="icon-btn primary" id="btn-quick-event">＋ 記一筆</button>`;
  } else {
    actions = themeSwitchBtn;
  }

  topBarEl.innerHTML = `
    <h1 class="top-bar-title">${titleMap[ui.tab]}</h1>
    <div class="top-bar-actions">${actions}</div>
  `;

  document.getElementById("btn-toggle-theme").onclick = () => {
    const nextTheme = state.settings.uiTheme === "notebook" ? "modern" : "notebook";
    state.settings.uiTheme = nextTheme;
    saveState();
    if (nextTheme === "notebook") {
      flipPageAndRender("forward", () => {});
      showToast("已切換做「線縫小器簿」📖");
    } else {
      render();
      showToast("已切換做「現代 iOS 風」📱");
    }
  };

  const addPersonBtn = document.getElementById("btn-add-person");
  if (addPersonBtn) addPersonBtn.onclick = () => openPersonModal(null);

  const quickBtn = document.getElementById("btn-quick-event");
  if (quickBtn) quickBtn.onclick = () => openEventModal({ defaultKind: "bad" });
}

function renderTabBar() {
  const tabs = [
    { id: "people", label: "小器簿", icon: "📒" },
    { id: "timeline", label: "大事記", icon: "🕒" },
    { id: "villain", label: "打小人", icon: "🩴" },
    { id: "settings", label: "等級與設定", icon: "⚙️" }
  ];
  tabBarEl.innerHTML = tabs
    .map(
      (t) => `
    <button class="tab-btn ${ui.tab === t.id ? "active" : ""}" data-tab="${t.id}">
      <span class="tab-icon">${t.icon}</span>
      <span>${t.label}</span>
    </button>
  `
    )
    .join("");

  tabBarEl.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.onclick = () => {
      const nextTab = btn.dataset.tab;
      if (nextTab === ui.tab && !ui.selectedPersonId && !ui.showTierGuide) return;
      const oldIdx = TAB_ORDER.indexOf(ui.tab);
      const newIdx = TAB_ORDER.indexOf(nextTab);
      const dir = newIdx >= oldIdx ? "forward" : "backward";
      flipPageAndRender(dir, () => {
        ui.tab = nextTab;
        if (ui.tab !== "people") ui.selectedPersonId = null;
        if (ui.tab !== "settings") ui.showTierGuide = false;
      });
    };
  });
}

function renderMain() {
  if (ui.tab === "people") {
    if (ui.selectedPersonId) {
      const person = state.people.find((p) => p.id === ui.selectedPersonId);
      if (person) {
        renderPersonDetail(person);
        return;
      }
    }
    renderPeopleList();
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
        <div class="empty-emoji">📒</div>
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
    .filter(({ person }) => {
      if (!q) return true;
      return (
        person.name.toLowerCase().includes(q) ||
        person.relationship.toLowerCase().includes(q) ||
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
        <div class="summary-value">${topBenefactor ? `${topBenefactor.person.avatarEmoji} ${escapeHtml(topBenefactor.person.name)}` : "從缺"}</div>
        <div class="summary-sub">${topBenefactor ? `${formatSigned(topBenefactor.stats.score)} 分` : "未有正分"}</div>
      </div>
      <div class="summary-tile">
        <div class="summary-label bad-text">小器榜首</div>
        <div class="summary-value">${topGrudge ? `${topGrudge.person.avatarEmoji} ${escapeHtml(topGrudge.person.name)}` : "從缺"}</div>
        <div class="summary-sub">${topGrudge ? `${formatSigned(topGrudge.stats.score)} 分` : "天下太平"}</div>
      </div>
    </div>

    <div class="search-box">
      <span>🔍</span>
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
                ({ person, stats }) => `
              <div class="person-row" data-person-id="${person.id}">
                <div class="avatar-circle" style="background:${stats.tier.color}22">${person.avatarEmoji}</div>
                <div class="person-info">
                  <div class="person-name-line">
                    <span class="person-name">${escapeHtml(person.name)}</span>
                    <span class="rel-pill">${escapeHtml(person.relationship)}</span>
                  </div>
                  <div class="person-meta">
                    ${tierBadgeHtml(stats.tier)}
                    ${
                      (person.phoneNumbers || []).length > 0 && getCallAction(stats.score, state.settings).id !== "none"
                        ? `<span title="${getCallAction(stats.score, state.settings).title}">${getCallAction(stats.score, state.settings).icon}</span>`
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
      flipPageAndRender("forward", () => {
        ui.selectedPersonId = row.dataset.personId;
      });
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

function renderPersonDetail(person) {
  const stats = computePersonStats(person, state.events, state.settings);
  const prog = getTierProgress(stats.score);
  const advice = offsetAdvice(stats.score, state.settings);
  const callAction = getCallAction(stats.score, state.settings);
  const phones = Array.isArray(person.phoneNumbers) ? person.phoneNumbers : [];

  const visibleEvents = stats.events.filter((ev) => {
    if (ui.detailFilter === "good") return ev.kind === "good";
    if (ui.detailFilter === "bad") return ev.kind === "bad";
    return true;
  });

  mainEl.innerHTML = `
    <div class="hero-card" style="border: 1px solid ${stats.tier.color}44">
      <div class="hero-top">
        <div class="hero-avatar" style="background:${stats.tier.color}22">${person.avatarEmoji}</div>
        <div style="flex:1;min-width:0">
          <div class="person-name-line">
            <span class="person-name" style="font-size:20px">${escapeHtml(person.name)}</span>
            <span class="rel-pill">${escapeHtml(person.relationship)}</span>
          </div>
          <div style="margin-top:5px">${tierBadgeHtml(stats.tier)}</div>
          <div class="muted-text" style="font-size:12px;margin-top:4px">${escapeHtml(stats.tier.subtitle)}</div>
        </div>
        <div style="text-align:right">
          <div class="hero-score ${scoreColorClass(stats.score)}">${formatSigned(stats.score)}</div>
          <div class="muted-text" style="font-size:11px">總分</div>
        </div>
      </div>

      ${person.note ? `<div style="background:var(--fill);padding:9px 11px;border-radius:10px;font-size:13px;color:var(--text-secondary)">${escapeHtml(person.note)}</div>` : ""}

      <div class="progress-wrap">
        <div class="progress-labels">
          <span>${prog.lower ? `距離跌落「${prog.lower.title}」尚餘 ${prog.toDowngrade} 分` : "已達最低等級"}</span>
          <span style="color:${prog.higher ? prog.higher.color : stats.tier.color};font-weight:700">${prog.higher ? `差 ${prog.toUpgrade} 分升上「${prog.higher.title}」` : "已達最高等級！"}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${Math.round(prog.ratio * 100)}%;background:${stats.tier.color}"></div>
        </div>
      </div>
    </div>

    ${
      advice
        ? `<div class="advice-card">
            <div style="font-size:20px">⚖️</div>
            <div>
              <div class="advice-title">抵消計算提示</div>
              <div class="advice-text">${escapeHtml(advice)}</div>
            </div>
          </div>`
        : ""
    }

    <div class="action-pair">
      <button class="big-action-btn good" id="detail-add-good">＋ 記一筆好事</button>
      <button class="big-action-btn bad" id="detail-add-bad">－ 記一筆壞事</button>
    </div>

    <button class="btn secondary" id="detail-hit-villain" style="display:flex;justify-content:space-between;align-items:center;width:100%">
      <span>🩴 去打「${escapeHtml(person.name)}」小人消消氣</span>
      <span class="muted-text" style="font-size:12px">累計 ${person.villainHitCount || 0} 下 ›</span>
    </button>

    <div class="card" style="display:flex;flex-direction:column;gap:8px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div style="font-weight:700;color:${callAction.color}">${callAction.icon} ${escapeHtml(callAction.title)}</div>
        <button class="chip" id="detail-bind-phone">${phones.length > 0 ? "管理電話" : "＋ 綁定聯絡人電話"}</button>
      </div>
      ${
        phones.length > 0
          ? `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <div class="muted-text" style="font-size:13px">${escapeHtml(phones.join("、"))}</div>
              <button class="chip" id="detail-copy-phone">複製號碼</button>
            </div>`
          : `<div class="muted-text" style="font-size:12px">未綁定電話號碼。可點擊右上角「管理／綁定電話」或從 iPhone 聯絡人匯入 .vcf。</div>`
      }
    </div>

    <div class="card">
      <div class="stats-pair">
        <div>
          <div class="stat-box-title good-text">好事（${stats.goodCount}）</div>
          <div class="stat-pills">
            <div class="stat-pill" style="background:rgba(34,169,86,0.1)"><strong>${stats.breakdown.good.high}</strong><span>高</span></div>
            <div class="stat-pill" style="background:rgba(34,169,86,0.1)"><strong>${stats.breakdown.good.medium}</strong><span>中</span></div>
            <div class="stat-pill" style="background:rgba(34,169,86,0.1)"><strong>${stats.breakdown.good.low}</strong><span>低</span></div>
          </div>
        </div>
        <div>
          <div class="stat-box-title bad-text">壞事（${stats.badCount}）</div>
          <div class="stat-pills">
            <div class="stat-pill" style="background:rgba(229,57,53,0.1)"><strong>${stats.breakdown.bad.high}</strong><span>高</span></div>
            <div class="stat-pill" style="background:rgba(229,57,53,0.1)"><strong>${stats.breakdown.bad.medium}</strong><span>中</span></div>
            <div class="stat-pill" style="background:rgba(229,57,53,0.1)"><strong>${stats.breakdown.bad.low}</strong><span>低</span></div>
          </div>
        </div>
      </div>
    </div>

    <div class="segmented" id="detail-filter-seg">
      ${[
        ["all", "全部"],
        ["good", "好事"],
        ["bad", "壞事"]
      ]
        .map(([k, label]) => `<button class="seg-btn ${ui.detailFilter === k ? "active" : ""}" data-df="${k}">${label}</button>`)
        .join("")}
    </div>

    <div class="section-title">事件記錄（${visibleEvents.length}）</div>

    ${
      visibleEvents.length === 0
        ? `<div class="card empty-state"><div class="empty-title">未有相關記錄</div><div class="empty-desc">撳上面嘅按鈕記低對方做過嘅好事或者壞事。</div></div>`
        : `<div class="list-card">${visibleEvents.map((ev) => eventRowHtml(ev, false)).join("")}</div>`
    }
  `;

  document.getElementById("detail-add-good").onclick = () => openEventModal({ preselectedPersonId: person.id, defaultKind: "good" });
  document.getElementById("detail-add-bad").onclick = () => openEventModal({ preselectedPersonId: person.id, defaultKind: "bad" });
  document.getElementById("detail-hit-villain").onclick = () => {
    flipPageAndRender("forward", () => {
      ui.villainTargetId = person.id;
      ui.villainSessionHits = 0;
      ui.villainChant = `準備好拖鞋！撳落「${person.name}」嘅小人紙就打得！`;
      ui.selectedPersonId = null;
      ui.tab = "villain";
    });
  };
  document.getElementById("detail-bind-phone").onclick = () => openPersonModal(person);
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

  document.querySelectorAll("#detail-filter-seg .seg-btn").forEach((btn) => {
    btn.onclick = () => {
      ui.detailFilter = btn.dataset.df;
      renderPersonDetail(person);
    };
  });

  bindEventRowClicks();
}

function eventRowHtml(ev, showPerson) {
  const isGood = ev.kind === "good";
  const pts = pointsFor(ev.kind, ev.level, state.settings);
  const person = showPerson ? state.people.find((p) => p.id === ev.personId) : null;

  return `
    <div class="event-row" data-event-id="${ev.id}">
      <div class="event-icon" style="background:${isGood ? "rgba(34,169,86,0.14)" : "rgba(229,57,53,0.14)"}">
        ${DEED_KINDS[ev.kind].icon}
      </div>
      <div class="event-body">
        <div class="event-top">
          <div class="event-badges">
            ${person ? `<span class="rel-pill" style="color:var(--text);font-weight:700">${person.avatarEmoji} ${escapeHtml(person.name)}</span>` : ""}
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
        <div class="empty-emoji">🕒</div>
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

function paperDollHtml(name, emoji, photo) {
  const face = photo
    ? `<img src="${photo}" alt="小人個面" />`
    : `<span style="font-size:40px">${emoji}</span>`;
  return `
    <div class="paper-doll-stage">
      <svg class="paper-doll-svg" viewBox="0 0 210 245" aria-hidden="true">
        <defs>
          <linearGradient id="dollPaper" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fff3a0" />
            <stop offset="100%" stop-color="#f2cf4a" />
          </linearGradient>
        </defs>
        <path d="M105 8 a46 46 0 1 1 -0.1 0 Z M88 96 L122 96 L124 108 L178 112 Q196 114 194 128 L192 138 Q190 150 176 148 L132 142 L136 176 L156 230 Q160 242 146 242 L128 242 Q118 242 116 232 L105 192 L94 232 Q92 242 82 242 L64 242 Q50 242 54 230 L74 176 L78 142 L34 148 Q20 150 18 138 L16 128 Q14 114 32 112 L86 108 Z"
          fill="url(#dollPaper)" stroke="#b71c1c" stroke-width="2.5" stroke-linejoin="round" />
        <line x1="105" y1="112" x2="105" y2="186" stroke="#b71c1c" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.6" />
        <text x="40" y="133" font-size="13" font-weight="900" fill="#b71c1c" opacity="0.75">敕</text>
        <text x="160" y="133" font-size="13" font-weight="900" fill="#b71c1c" opacity="0.75">令</text>
      </svg>
      <div class="paper-doll-face">${face}</div>
      <div class="paper-doll-name-tag">${escapeHtml(name)}</div>
    </div>
  `;
}

function fileToFaceDataUrl(file, size = 240) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("請揀一張相片檔案。"));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const sx = (img.naturalWidth - side) / 2;
      const sy = (img.naturalHeight - side) / 2;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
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
  const targetEmoji = active ? active.person.avatarEmoji : "👺";
  const facePhoto = active ? active.person.facePhoto || "" : ui.villainCustomPhoto || "";
  const targetScoreText = active ? `目前：${formatSigned(active.stats.score)} 分（${active.stats.tier.title}）` : "自由減壓模式";

  mainEl.innerHTML = `
    <div class="card" style="display:flex;flex-direction:column;gap:8px">
      <div class="field-label">打小人對象</div>
      ${
        sorted.length > 0
          ? `<select class="select" id="vh-target-select">
              ${sorted
                .map(
                  ({ person, stats }) =>
                    `<option value="${person.id}" ${active && active.person.id === person.id ? "selected" : ""}>${person.avatarEmoji} ${escapeHtml(person.name)}（${formatSigned(stats.score)} 分・${stats.tier.title}）</option>`
                )
                .join("")}
            </select>`
          : `<input class="input" id="vh-custom-name" placeholder="輸入想打嘅對象稱呼" value="${escapeHtml(ui.villainCustomName)}" />`
      }
    </div>

    <div class="chant-banner">
      <span style="font-size:20px">📣</span>
      <span id="vh-chant-text">${escapeHtml(ui.villainChant)}</span>
    </div>

    <button type="button" id="vh-paper" class="villain-paper ${ui.villainIsBurning ? "burning" : ""}">
      <div class="slipper-overlay">🩴</div>
      <div id="vh-burst" class="impact-burst" style="display:none">💥 啪！</div>
      <div class="villain-paper-label">${ui.villainIsBurning ? "🔥 化寶送走中 🔥" : "黃 紙 小 人"}</div>
      ${paperDollHtml(targetName, targetEmoji, facePhoto)}
      <div style="font-size:12px;font-weight:600;opacity:0.78">${escapeHtml(targetScoreText)}</div>
      <div class="villain-hit-pill" id="vh-session-pill">本次已打 ${ui.villainSessionHits} 下</div>
    </button>

    <div class="photo-action-row">
      <label class="chip" style="cursor:pointer">
        📷 ${facePhoto ? "換相片" : "加入相片做個面"}
        <input id="vh-photo-input" type="file" accept="image/*" style="display:none" />
      </label>
      ${facePhoto ? `<button type="button" class="chip" id="vh-photo-remove" style="color:var(--red)">移除相片</button>` : ""}
    </div>

    <div class="action-pair">
      <button type="button" class="big-action-btn bad" id="vh-hit-btn" ${ui.villainIsBurning ? "disabled" : ""}>🩴 用拖鞋大力打！</button>
      <button type="button" class="big-action-btn" id="vh-burn-btn" style="background:var(--orange)" ${ui.villainSessionHits === 0 || ui.villainIsBurning ? "disabled" : ""}>🔥 化寶送走</button>
    </div>

    ${
      active
        ? `<div class="card" style="display:flex;justify-content:space-between;align-items:center">
            <span class="muted-text" style="font-size:14px">🔥 累計已打「${escapeHtml(active.person.name)}」</span>
            <strong id="vh-total-count" style="font-size:16px">${active.person.villainHitCount || 0} 下</strong>
          </div>`
        : ""
    }
  `;

  const sel = document.getElementById("vh-target-select");
  if (sel) {
    sel.onchange = (e) => {
      ui.villainTargetId = e.target.value;
      ui.villainSessionHits = 0;
      ui.villainChant = "換好小人紙啦，撳落去就可以開打！";
      renderVillainHitting();
    };
  }

  const customInput = document.getElementById("vh-custom-name");
  if (customInput) {
    customInput.oninput = (e) => {
      ui.villainCustomName = e.target.value;
    };
  }

  document.getElementById("vh-photo-input").onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToFaceDataUrl(file);
      if (active) {
        active.person.facePhoto = dataUrl;
        saveState();
      } else {
        ui.villainCustomPhoto = dataUrl;
      }
      renderVillainHitting();
      showToast("已將相片貼上黃紙人個面 📷");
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
  const burstEl = document.getElementById("vh-burst");
  const chantEl = document.getElementById("vh-chant-text");
  const sessionPillEl = document.getElementById("vh-session-pill");
  const totalCountEl = document.getElementById("vh-total-count");
  const burnBtnEl = document.getElementById("vh-burn-btn");

  const doHit = () => {
    if (ui.villainIsBurning) return;
    if (navigator.vibrate) navigator.vibrate(35);

    ui.villainSessionHits += 1;
    if (active) {
      active.person.villainHitCount = (active.person.villainHitCount || 0) + 1;
      saveState();
      if (totalCountEl) totalCountEl.textContent = `${active.person.villainHitCount} 下`;
    }

    ui.villainChant = VILLAIN_CHANTS[(ui.villainSessionHits - 1) % VILLAIN_CHANTS.length];
    if (chantEl) chantEl.textContent = ui.villainChant;
    if (sessionPillEl) sessionPillEl.textContent = `本次已打 ${ui.villainSessionHits} 下`;
    if (burnBtnEl) burnBtnEl.disabled = false;

    paperEl.classList.remove("hit");
    void paperEl.offsetWidth;
    paperEl.classList.add("hit");
    if (burstEl) burstEl.style.display = "block";

    setTimeout(() => {
      paperEl.classList.remove("hit");
    }, 130);
    setTimeout(() => {
      if (burstEl) burstEl.style.display = "none";
    }, 320);
  };

  paperEl.onclick = doHit;
  document.getElementById("vh-hit-btn").onclick = doHit;

  burnBtnEl.onclick = () => {
    if (ui.villainSessionHits === 0 || ui.villainIsBurning) return;
    openModal(
      `
      <div class="sheet-header">
        <button class="text-btn" id="vb-cancel">取消</button>
        <div class="sheet-title">化寶送走小人</div>
        <div style="width:44px"></div>
      </div>
      <div class="card" style="font-size:14px;line-height:1.55">
        打咗 <strong>${ui.villainSessionHits} 下</strong>，消咗氣未？揀一個方式完成儀式：
      </div>
      <button class="btn primary" id="vb-only">🔥 純粹減壓（保持原分數）</button>
      ${
        active
          ? `<button class="btn secondary" id="vb-forgive">💚 消氣大方啲（幫「${escapeHtml(active.person.name)}」加 1 個低級好事 +${state.settings.lowWeight} 分）</button>`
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
          finishBurn(`已化寶送走「${targetName}」嘅衰運，心情即刻靚返晒！`);
        };

        const forgiveBtn = document.getElementById("vb-forgive");
        if (forgiveBtn && active) {
          forgiveBtn.onclick = () => {
            state.events.push({
              id: uid(),
              personId: active.person.id,
              kind: "good",
              level: "low",
              title: "打完小人消消氣，寬恕一次",
              note: `打咗 ${ui.villainSessionHits} 下之後決定大方少少`,
              date: new Date().toISOString()
            });
            saveState();
            finishBurn(`已送走小人並幫「${active.person.name}」加返 ${state.settings.lowWeight} 分，大人有大量！`);
          };
        }
      }
    );
  };
}

function renderTierGuide() {
  mainEl.innerHTML = `
    <div class="card">
      <div style="font-size:14px;color:var(--text-secondary);line-height:1.5">
        每個對象最初由 <strong>0 分（普通路人）</strong> 開始。每次記低好事會加分並向高等級提升；記低壞事就會扣分並向下跌級。
      </div>
    </div>
    <div class="card">
      ${RANK_TIERS.map(
        (t) => `
        <div class="tier-ladder-row">
          <div class="avatar-circle" style="width:40px;height:40px;font-size:20px;background:${t.color}22">${t.icon}</div>
          <div style="flex:1">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong style="color:${t.color}">${escapeHtml(t.title)}</strong>
              <span class="muted-text" style="font-size:12px;font-weight:700">${escapeHtml(t.rangeText)}</span>
            </div>
            <div class="muted-text" style="font-size:12px;margin-top:2px">${escapeHtml(t.subtitle)}</div>
          </div>
        </div>
      `
      ).join("")}
    </div>
  `;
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
            (th) => `<button class="seg-btn ${state.settings.uiTheme === th.id ? "active" : ""}" data-theme="${th.id}">${th.id === "notebook" ? "📖 " : "📱 "}${th.title}</button>`
          )
          .join("")}
      </div>
      <div class="muted-text" style="font-size:12px">${escapeHtml(UI_THEMES[state.settings.uiTheme].desc)}（喺線縫小器簿模式下，左右掃動頁面或切換分頁都會有 3D 揭頁特效！）</div>
    </div>

    <div class="card" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" id="open-tier-guide">
      <div>
        <div style="font-weight:700">🏆 查看七大等級標準與分數範圍</div>
        <div class="muted-text" style="font-size:12px;margin-top:2px">睇晒由「世仇冤家」到「生死之交」嘅升級線</div>
      </div>
      <span class="muted-text" style="font-size:18px">›</span>
    </div>

    <div class="section-title">通訊錄與來電門檻</div>
    <div class="card" style="display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <span style="font-size:14px;font-weight:600">🔇 靜音提醒門檻</span>
        <select class="select-pill" id="sel-mute-tier">
          ${badTiers
            .map((t) => `<option value="${t.rank}" ${state.settings.muteTierRank === t.rank ? "selected" : ""}>${t.title}（${t.rangeText}）</option>`)
            .join("")}
        </select>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <span style="font-size:14px;font-weight:600">🚫 封鎖來電門檻</span>
        <select class="select-pill" id="sel-block-tier">
          ${badTiers
            .map((t) => `<option value="${t.rank}" ${state.settings.blockTierRank === t.rank ? "selected" : ""}>${t.title}（${t.rangeText}）</option>`)
            .join("")}
        </select>
      </div>

      <label class="btn secondary" style="text-align:center;display:block">
        📇 批量匯入 iPhone 聯絡人 (.vcf)
        <input id="input-import-vcf" type="file" accept=".vcf,text/vcard" style="display:none" />
      </label>

      <button class="btn secondary" id="btn-copy-calllist">
        📋 複製目前靜音／封鎖名單號碼（${callListPeople.length} 人）
      </button>

      <div class="muted-text" style="font-size:12px;line-height:1.5">
        ⚠️ <strong>iOS 網頁版限制說明</strong>：iPhone Safari 唔容許網頁直接讀取系統通訊錄或自動靜音／封鎖來電；你可以喺 iPhone「聯絡人」分享聯絡人為 <code>.vcf</code> 匯入電話，當對方跌到門檻時 App 會標示靜音／封鎖狀態。若要全自動系統封鎖（CallKit），需編譯原生 iOS App（見專案資料夾 <code>XiaoQiBu</code>）。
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
      <button class="btn secondary" id="btn-add-sample">✨ 加入示範人物與事件</button>
      <button class="btn secondary" id="btn-export-json">📤 匯出 JSON 備份</button>
      <label class="btn secondary" style="text-align:center;display:block">
        📥 匯入 JSON 備份
        <input id="input-import-json" type="file" accept="application/json" style="display:none" />
      </label>
      <button class="btn danger" id="btn-clear-all" ${state.people.length === 0 && state.events.length === 0 ? "disabled" : ""}>
        🗑️ 清空所有記錄（${state.people.length} 人 / ${state.events.length} 件事）
      </button>
    </div>

    <div class="card">
      <div style="font-weight:700;margin-bottom:4px">📱 點樣放上 iPhone 主畫面當 App 用？</div>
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
      if (next === "notebook") {
        flipPageAndRender("forward", () => {});
        showToast("已切換做「線縫小器簿」📖");
      } else {
        render();
        showToast("已切換做「現代 iOS 風」📱");
      }
    };
  });

  document.getElementById("open-tier-guide").onclick = () => {
    flipPageAndRender("forward", () => {
      ui.showTierGuide = true;
    });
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
          merged += 1;
        } else {
          state.people.push({
            id: uid(),
            name: card.name,
            relationship: "朋友",
            avatarEmoji: "🙂",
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
  ui.tab = "people";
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
      state.people = parsed.people;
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
    relationship: editingPerson?.relationship || "朋友",
    avatarEmoji: editingPerson?.avatarEmoji || "🙂",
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
        <label class="btn secondary" style="text-align:center;display:block">
          📇 揀選聯絡人卡片 (.vcf)
          <input id="pm-vcf" type="file" accept=".vcf,text/vcard" style="display:none" />
        </label>
        <div class="muted-text" style="font-size:11px">喺 iPhone「聯絡人」按「分享聯絡人」儲存 .vcf 再匯入，即可自動填入名字同電話。</div>
      </div>

      <div class="field-group">
        <div class="field-label">基本資料</div>
        <input class="input" id="pm-name" placeholder="對方稱呼 / 名字（必填）" value="${escapeHtml(draft.name)}" />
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
            <span style="font-size:14px">📞 ${escapeHtml(ph)}</span>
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
        <div class="field-label">頭像 Emoji</div>
        <div class="emoji-grid">
          ${EMOJI_CHOICES.map(
            (em) => `<button type="button" class="emoji-opt ${draft.avatarEmoji === em ? "active" : ""}" data-em="${em}">${em}</button>`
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
        const relEl = document.getElementById("pm-rel");
        const noteEl = document.getElementById("pm-note");
        const newPhoneEl = document.getElementById("pm-new-phone");
        const saveBtn = document.getElementById("pm-save");

        document.getElementById("pm-vcf").onchange = (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            const cards = parseVCard(String(reader.result));
            if (cards.length > 0) {
              const first = cards[0];
              if (!draft.name.trim()) draft.name = first.name;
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
            editingPerson.relationship = cleanRel;
            editingPerson.avatarEmoji = draft.avatarEmoji;
            editingPerson.note = draft.note.trim();
            editingPerson.phoneNumbers = draft.phoneNumbers;
            showToast("已更新對象資料");
          } else {
            state.people.push({
              id: uid(),
              name: cleanName,
              relationship: cleanRel,
              avatarEmoji: draft.avatarEmoji,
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
      const beforeTier = getTier(current);
      const afterTier = getTier(after);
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
              ? `<div style="font-size:12px;font-weight:700;color:${afterCall.color}">${afterCall.icon} 達到「${afterCall.title}」水平</div>`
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
                <strong>${targetPerson.avatarEmoji} ${escapeHtml(targetPerson.name)}（${escapeHtml(targetPerson.relationship)}）</strong>
                ${tierBadgeHtml(computePersonStats(targetPerson, state.events, state.settings).tier)}
              </div>`
            : `<select class="select" id="em-person">
                ${state.people
                  .map(
                    (p) =>
                      `<option value="${p.id}" ${p.id === draft.personId ? "selected" : ""}>${p.avatarEmoji} ${escapeHtml(p.name)}（${escapeHtml(p.relationship)}）</option>`
                  )
                  .join("")}
              </select>`
        }
      </div>

      <div class="field-group">
        <div class="field-label">事件性質</div>
        <div class="segmented">
          <button type="button" class="seg-btn ${draft.kind === "good" ? "active" : ""}" data-kind="good">💚 加分（好事）</button>
          <button type="button" class="seg-btn ${draft.kind === "bad" ? "active" : ""}" data-kind="bad">💢 扣分（壞事）</button>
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
                    <div class="level-card-title">${selected ? "✓ " : ""}${info.title}${DEED_KINDS[draft.kind].title}</div>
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
            showToast(draft.kind === "good" ? "已記下好事 💚" : "已記落小器簿 💢");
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

// Swipe left / right to flip pages in 線縫小器簿 mode
let touchStartX = 0;
let touchStartY = 0;
mainEl.addEventListener(
  "touchstart",
  (e) => {
    if (state.settings.uiTheme !== "notebook") return;
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  },
  { passive: true }
);

mainEl.addEventListener(
  "touchend",
  (e) => {
    if (state.settings.uiTheme !== "notebook") return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.7) return;

    if (ui.tab === "people" && ui.selectedPersonId && dx > 70) {
      flipPageAndRender("backward", () => {
        ui.selectedPersonId = null;
        ui.detailFilter = "all";
      });
      return;
    }

    if (ui.tab === "settings" && ui.showTierGuide && dx > 70) {
      flipPageAndRender("backward", () => {
        ui.showTierGuide = false;
      });
      return;
    }

    const idx = TAB_ORDER.indexOf(ui.tab);
    if (dx < -70 && idx < TAB_ORDER.length - 1) {
      flipPageAndRender("forward", () => {
        ui.tab = TAB_ORDER[idx + 1];
        ui.selectedPersonId = null;
        ui.showTierGuide = false;
      });
    } else if (dx > 70 && idx > 0) {
      flipPageAndRender("backward", () => {
        ui.tab = TAB_ORDER[idx - 1];
        ui.selectedPersonId = null;
        ui.showTierGuide = false;
      });
    }
  },
  { passive: true }
);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

render();
