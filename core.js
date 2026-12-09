export const UI_THEMES = Object.freeze({
  modern: { id: "modern", title: "現代 iOS 風", desc: "簡潔卡片與毛玻璃分頁" },
  notebook: { id: "notebook", title: "線縫小器簿", desc: "傳統線裝簿＋格仔紙＋3D 揭頁特效" }
});

export const DEFAULT_SETTINGS = Object.freeze({
  lowWeight: 1,
  mediumWeight: 3,
  highWeight: 9,
  muteTierRank: 1, // 黑名單預備 (-10 ~ -19)
  blockTierRank: 0, // 世仇冤家 (-20 以下)
  uiTheme: "modern"
});

export const CALL_ACTIONS = Object.freeze({
  none: { id: "none", title: "正常接聽", badge: "正常", icon: "📞", color: "#22a956" },
  mute: { id: "mute", title: "來電建議靜音", badge: "靜音", icon: "🔇", color: "#f57c00" },
  block: { id: "block", title: "應封鎖來電", badge: "封鎖", icon: "🚫", color: "#e53935" }
});

export const VILLAIN_CHANTS = Object.freeze([
  "打你個小人頭，等你成日冇覺好瞓！",
  "打你個小人嘴，講完壞話即時生痱滋！",
  "打你個小人手，做乜嘢都甩甩漏漏！",
  "打你個小人腳，行路次次踩中水氹！",
  "打你個小人眼，有好嘢都睇唔到！",
  "打走小人消消氣，貴人即刻嚟幫手！",
  "啪啪啪！所有唔開心全部散晒！"
]);

export const DEED_KINDS = Object.freeze({
  good: { id: "good", title: "好事", actionLabel: "加分（記功）", icon: "💚" },
  bad: { id: "bad", title: "壞事", actionLabel: "扣分（記過）", icon: "💢" }
});

export const DEED_LEVELS = Object.freeze({
  low: {
    id: "low",
    title: "低級",
    shortTitle: "低",
    goodHint: "例如：順手幫買飲品、提醒帶遮、講句鼓勵說話",
    badHint: "例如：遲到少少、已讀不回、講咗句唔中聽嘅說話"
  },
  medium: {
    id: "medium",
    title: "中級",
    shortTitle: "中",
    goodHint: "例如：專登幫手頂更、請食飯、主動幫手搬嘢",
    badHint: "例如：臨時放飛機、背後講壞話、推卸責任"
  },
  high: {
    id: "high",
    title: "高級",
    shortTitle: "高",
    goodHint: "例如：借錢救急、關鍵時刻力撐、雪中送炭",
    badHint: "例如：嚴重背叛、當眾落面、借錢唔還"
  }
});

export const RANK_TIERS = Object.freeze([
  {
    rank: 6,
    id: "soulmate",
    title: "生死之交",
    subtitle: "無條件力撐，功德無量！",
    rangeText: "+20 分或以上",
    min: 20,
    max: null,
    icon: "👑",
    color: "#d99e14"
  },
  {
    rank: 5,
    id: "benefactor",
    title: "超級貴人",
    subtitle: "成日幫到手，值得請食飯。",
    rangeText: "+10 至 +19 分",
    min: 10,
    max: 19,
    icon: "✨",
    color: "#12a685"
  },
  {
    rank: 4,
    id: "kind",
    title: "好人好事",
    subtitle: "相處舒服，好感度上升中。",
    rangeText: "+3 至 +9 分",
    min: 3,
    max: 9,
    icon: "👍",
    color: "#28ad57"
  },
  {
    rank: 3,
    id: "neutral",
    title: "普通路人",
    subtitle: "功過相抵，暫時平手。",
    rangeText: "-2 至 +2 分",
    min: -2,
    max: 2,
    icon: "🙂",
    color: "#7c7c80"
  },
  {
    rank: 2,
    id: "petty",
    title: "有啲嬲",
    subtitle: "開始扣分，記落小器簿！",
    rangeText: "-3 至 -9 分",
    min: -9,
    max: -3,
    icon: "⚠️",
    color: "#f57c00"
  },
  {
    rank: 1,
    id: "blacklist",
    title: "黑名單預備",
    subtitle: "劣跡斑斑，需要好多好事補鑊。",
    rangeText: "-10 至 -19 分",
    min: -19,
    max: -10,
    icon: "🔥",
    color: "#e6402e"
  },
  {
    rank: 0,
    id: "archEnemy",
    title: "世仇冤家",
    subtitle: "頭號黑名單，記足一世！",
    rangeText: "-20 分或以下",
    min: null,
    max: -20,
    icon: "🚫",
    color: "#941c38"
  }
]);

export function sanitizeSettings(raw = {}) {
  const toPositiveInt = (val, fallback) => {
    const num = Number(val);
    return Number.isFinite(num) && num >= 1 ? Math.round(num) : fallback;
  };
  const clampRank = (val, fallback, min = 0, max = 2) => {
    const num = Number(val);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, Math.round(num)));
  };

  const muteTierRank = clampRank(raw.muteTierRank, DEFAULT_SETTINGS.muteTierRank, 0, 2);
  const blockTierRank = clampRank(raw.blockTierRank, DEFAULT_SETTINGS.blockTierRank, 0, muteTierRank);
  const uiTheme = raw.uiTheme === "notebook" ? "notebook" : "modern";

  return {
    lowWeight: toPositiveInt(raw.lowWeight, DEFAULT_SETTINGS.lowWeight),
    mediumWeight: toPositiveInt(raw.mediumWeight, DEFAULT_SETTINGS.mediumWeight),
    highWeight: toPositiveInt(raw.highWeight, DEFAULT_SETTINGS.highWeight),
    muteTierRank,
    blockTierRank,
    uiTheme
  };
}

export function getCallAction(score, settings = DEFAULT_SETTINGS) {
  const s = sanitizeSettings(settings);
  const tier = getTier(score);
  if (tier.rank <= s.blockTierRank) return CALL_ACTIONS.block;
  if (tier.rank <= s.muteTierRank) return CALL_ACTIONS.mute;
  return CALL_ACTIONS.none;
}

function decodeQuotedPrintableUtf8(str) {
  const bytes = [];
  for (let i = 0; i < str.length; i++) {
    if (str[i] === "=" && /^[0-9A-Fa-f]{2}$/.test(str.slice(i + 1, i + 3))) {
      bytes.push(parseInt(str.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      const code = str.charCodeAt(i);
      bytes.push(code & 0xff);
    }
  }
  try {
    return new TextDecoder("utf-8").decode(new Uint8Array(bytes));
  } catch {
    return str;
  }
}

export function parseVCard(vcfText) {
  const normalized = String(vcfText || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  // Handle soft line breaks for quoted-printable and standard folded lines
  const unfolded = normalized.replace(/=\n/g, "").replace(/\n[ \t]/g, "");
  const cards = [];
  let current = null;

  for (const rawLine of unfolded.split("\n")) {
    const line = rawLine.trim();
    if (!line) continue;
    if (/^BEGIN:VCARD$/i.test(line)) {
      current = { name: "", nickname: "", birthday: "", phoneNumbers: [] };
      continue;
    }
    if (/^END:VCARD$/i.test(line)) {
      if (current && (current.name || current.phoneNumbers.length > 0)) {
        cards.push({
          name: current.name || "未命名聯絡人",
          nickname: current.nickname || "",
          birthday: current.birthday || "",
          phoneNumbers: [...new Set(current.phoneNumbers)]
        });
      }
      current = null;
      continue;
    }
    if (!current) continue;

    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const keyPart = line.slice(0, colonIdx);
    let valPart = line.slice(colonIdx + 1).trim();
    const upperKey = keyPart.toUpperCase();
    const fieldName = upperKey.split(";")[0].replace(/^ITEM\d+\./, "");

    if (upperKey.includes("ENCODING=QUOTED-PRINTABLE")) {
      valPart = decodeQuotedPrintableUtf8(valPart);
    }

    if (fieldName === "FN" && valPart) {
      current.name = valPart;
    } else if (fieldName === "N" && !current.name && valPart) {
      const parts = valPart.split(";").map((p) => p.trim()).filter(Boolean);
      if (parts.length > 0) {
        current.name = parts.slice(0, 2).join("");
      }
    } else if (fieldName === "NICKNAME" && valPart) {
      current.nickname = valPart;
    } else if (fieldName === "BDAY" && valPart) {
      const cleanDate = valPart.split("T")[0].trim();
      if (/^\d{8}$/.test(cleanDate)) {
        current.birthday = `${cleanDate.slice(0, 4)}-${cleanDate.slice(4, 6)}-${cleanDate.slice(6, 8)}`;
      } else {
        current.birthday = cleanDate;
      }
    } else if (fieldName === "TEL" && valPart) {
      const cleanedTel = valPart.replace(/[^\d+\-() ]/g, "").trim();
      if (cleanedTel) current.phoneNumbers.push(cleanedTel);
    }
  }

  return cards;
}

export function weightForLevel(level, settings = DEFAULT_SETTINGS) {
  const s = sanitizeSettings(settings);
  if (level === "high") return s.highWeight;
  if (level === "medium") return s.mediumWeight;
  return s.lowWeight;
}

export function pointsFor(kind, level, settings = DEFAULT_SETTINGS) {
  const mag = weightForLevel(level, settings);
  return kind === "good" ? mag : -mag;
}

export function formatSigned(num) {
  return num > 0 ? `+${num}` : `${num}`;
}

export function getTier(score) {
  for (const tier of RANK_TIERS) {
    const aboveMin = tier.min === null || score >= tier.min;
    const belowMax = tier.max === null || score <= tier.max;
    if (aboveMin && belowMax) return tier;
  }
  return RANK_TIERS[RANK_TIERS.length - 1];
}

export function getTierProgress(score) {
  const current = getTier(score);
  const higher = RANK_TIERS.find((t) => t.rank === current.rank + 1) || null;
  const lower = RANK_TIERS.find((t) => t.rank === current.rank - 1) || null;

  const toUpgrade = higher && higher.min !== null ? Math.max(0, higher.min - score) : null;
  const toDowngrade = lower && lower.max !== null ? Math.max(0, score - lower.max) : null;

  let ratio = 0.08;
  if (current.min !== null && current.max !== null) {
    const span = current.max - current.min + 1;
    const pos = score - current.min + 1;
    ratio = Math.min(Math.max(pos / span, 0.08), 1);
  } else if (current.id === "soulmate") {
    ratio = 1;
  } else {
    ratio = 0.06;
  }

  return { current, higher, lower, toUpgrade, toDowngrade, ratio };
}

export function offsetAdvice(score, settings = DEFAULT_SETTINGS) {
  if (score >= 0) return null;
  const s = sanitizeSettings(settings);
  const debt = Math.abs(score);
  const lowNeeded = Math.ceil(debt / s.lowWeight);

  let remaining = debt;
  const highCount = Math.floor(remaining / s.highWeight);
  remaining %= s.highWeight;
  const medCount = Math.floor(remaining / s.mediumWeight);
  remaining %= s.mediumWeight;
  const lowCount = Math.ceil(remaining / s.lowWeight);

  const parts = [];
  if (highCount > 0) parts.push(`${highCount} 個高級`);
  if (medCount > 0) parts.push(`${medCount} 個中級`);
  if (lowCount > 0) parts.push(`${lowCount} 個低級`);

  if (parts.length === 1 && highCount === 0 && medCount === 0) {
    return `目前負 ${debt} 分：需要 ${lowNeeded} 個低級好事才可抵消歸零。`;
  }
  return `目前負 ${debt} 分：需要 ${lowNeeded} 個低級好事（或 ${parts.join(" + ")}好事）才可抵消歸零。`;
}

export function ratioDescriptions(settings = DEFAULT_SETTINGS) {
  const s = sanitizeSettings(settings);
  const lowPerMed = Math.ceil(s.mediumWeight / s.lowWeight);
  const medPerHigh = Math.ceil(s.highWeight / s.mediumWeight);
  return {
    lowPerMedium: `${lowPerMed} 個低級好事才能抵消 1 個中級壞事`,
    mediumPerHigh: `${medPerHigh} 個中級好事才能抵消 1 個高級壞事`
  };
}

export function computePersonStats(person, events, settings = DEFAULT_SETTINGS) {
  const personEvents = events
    .filter((e) => e.personId === person.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  let score = 0;
  let goodCount = 0;
  let badCount = 0;
  const breakdown = {
    good: { low: 0, medium: 0, high: 0 },
    bad: { low: 0, medium: 0, high: 0 }
  };

  for (const ev of personEvents) {
    score += pointsFor(ev.kind, ev.level, settings);
    if (ev.kind === "good") {
      goodCount += 1;
      if (breakdown.good[ev.level] !== undefined) breakdown.good[ev.level] += 1;
    } else {
      badCount += 1;
      if (breakdown.bad[ev.level] !== undefined) breakdown.bad[ev.level] += 1;
    }
  }

  const lastUpdated = personEvents.length > 0 ? personEvents[0].date : person.createdAt;
  return {
    score,
    tier: getTier(score),
    events: personEvents,
    goodCount,
    badCount,
    breakdown,
    lastUpdated
  };
}

export function createSampleData() {
  const now = Date.now();
  const day = 86400000;
  const p1 = {
    id: "sample-p1",
    name: "阿明",
    nickname: "遲到王",
    birthday: "1995年3月18日",
    relationship: "同事",
    avatarEmoji: "😎",
    note: "同組做 Project，功過有時參半",
    createdAt: new Date(now - 14 * day).toISOString()
  };
  const p2 = {
    id: "sample-p2",
    name: "嘉欣",
    nickname: "救命恩人",
    birthday: "1996年11月4日",
    relationship: "死黨",
    avatarEmoji: "🥰",
    note: "由細玩到大，次次有事都第一時間撐",
    createdAt: new Date(now - 30 * day).toISOString()
  };
  const p3 = {
    id: "sample-p3",
    name: "陳先生",
    nickname: "半夜DJ",
    birthday: "1988年7月22日",
    relationship: "鄰居",
    avatarEmoji: "😤",
    note: "成日半夜嘈醒人，記住佢先",
    createdAt: new Date(now - 10 * day).toISOString()
  };

  const events = [
    {
      id: "sample-e1",
      personId: p1.id,
      title: "臨開會前先話份簡報未做完",
      note: "搞到要臨時幫佢執手尾",
      date: new Date(now - 7 * day).toISOString(),
      kind: "bad",
      level: "medium"
    },
    {
      id: "sample-e2",
      personId: p1.id,
      title: "順手幫買凍檸茶",
      note: "",
      date: new Date(now - 5 * day).toISOString(),
      kind: "good",
      level: "low"
    },
    {
      id: "sample-e3",
      personId: p1.id,
      title: "幫手拎外賣上嚟",
      note: "",
      date: new Date(now - 3 * day).toISOString(),
      kind: "good",
      level: "low"
    },
    {
      id: "sample-e4",
      personId: p1.id,
      title: "主動分享好用的 Excel 捷徑",
      note: "",
      date: new Date(now - 1 * day).toISOString(),
      kind: "good",
      level: "low"
    },
    {
      id: "sample-e5",
      personId: p2.id,
      title: "病到七彩嗰陣專登送藥同買粥",
      note: "",
      date: new Date(now - 12 * day).toISOString(),
      kind: "good",
      level: "high"
    },
    {
      id: "sample-e6",
      personId: p2.id,
      title: "生日請食大餐兼準備手寫卡",
      note: "",
      date: new Date(now - 4 * day).toISOString(),
      kind: "good",
      level: "medium"
    },
    {
      id: "sample-e7",
      personId: p3.id,
      title: "講好唔好霸住走廊放雜物，轉頭又放返出來",
      note: "",
      date: new Date(now - 6 * day).toISOString(),
      kind: "bad",
      level: "medium"
    },
    {
      id: "sample-e8",
      personId: p3.id,
      title: "凌晨兩點開大音響仲發脾氣",
      note: "",
      date: new Date(now - 2 * day).toISOString(),
      kind: "bad",
      level: "high"
    }
  ];

  return { people: [p1, p2, p3], events };
}

export function zoneChant(relX, relY, hitIndex = 0) {
  if (relY < 0.24) return "打你個小人頭，等你成日冇覺好瞓！";
  if (relY < 0.34) return "打你個小人嘴，講完壞話即時生痱滋！";
  if (relY < 0.62 && (relX < 0.30 || relX > 0.70)) {
    return "打你個小人手，做乜嘢都甩甩漏漏！";
  }
  if (relY >= 0.72) return "打你個小人腳，行路次次踩中水氹！";
  const idx = Math.abs(Math.floor(hitIndex)) % VILLAIN_CHANTS.length;
  return VILLAIN_CHANTS[idx];
}
