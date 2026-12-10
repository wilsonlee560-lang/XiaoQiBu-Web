export const UI_THEMES = Object.freeze({
  modern: { id: "modern", title: "現代 iOS 風", desc: "簡潔卡片與毛玻璃分頁" },
  notebook: { id: "notebook", title: "線縫小器簿", desc: "傳統線裝簿＋格仔紙＋3D 揭頁特效" }
});

export const SPECIES = Object.freeze({
  human: { id: "human", title: "人類", icon: "species-human", paperLabel: "黃 紙 小 人", defaultEmoji: "avatar-smile" },
  alien: { id: "alien", title: "外星人", icon: "species-alien", paperLabel: "黃 紙 外 星 人", defaultEmoji: "avatar-alien" },
  cat: { id: "cat", title: "貓", icon: "species-cat", paperLabel: "黃 紙 貓", defaultEmoji: "avatar-cat" },
  dog: { id: "dog", title: "狗", icon: "species-dog", paperLabel: "黃 紙 狗", defaultEmoji: "avatar-dog" }
});

export const VILLAIN_TOOLS = Object.freeze({
  slipper: { id: "slipper", title: "紅黑人字拖", icon: "slipper", actionLabel: "用紅黑人字拖大力打！", burstIcon: "impact-burst", burstText: "啪！" },
  hammer: { id: "hammer", title: "大錘仔", icon: "hammer", actionLabel: "用大錘仔大力扑！", burstIcon: "impact-burst", burstText: "咚！" },
  machete: { id: "machete", title: "開山刀", icon: "machete", actionLabel: "用開山刀劈落去！", burstIcon: "impact-zap", burstText: "斬！" },
  duster: { id: "duster", title: "雞毛掃", icon: "duster", actionLabel: "用雞毛掃大力抽！", burstIcon: "impact-wind", burstText: "唰！" },
  pan: { id: "pan", title: "平底鑊", icon: "pan", actionLabel: "用平底鑊大力拍！", burstIcon: "impact-bell", burstText: "噹！" }
});

export const CAT_TOOLS = Object.freeze({
  petHand: { id: "petHand", title: "溫柔摸摸手", icon: "cat-hand", actionLabel: "伸手溫柔摸下小貓！", burstIcon: "good", burstText: "呼嚕！" },
  teaserWand: { id: "teaserWand", title: "逗貓棒", icon: "cat-wand", actionLabel: "揮動逗貓棒陪小貓玩！", burstIcon: "sparkle", burstText: "撲呀！" },
  laserPointer: { id: "laserPointer", title: "雷射筆", icon: "cat-laser", actionLabel: "開雷射筆引小貓追光點！", burstIcon: "sparkle", burstText: "追呀！" },
  yarnBall: { id: "yarnBall", title: "毛線波", icon: "cat-yarn", actionLabel: "碌個毛線波畀小貓撲！", burstIcon: "good", burstText: "喵嗚！" },
  catnipFish: { id: "catnipFish", title: "貓草魚", icon: "cat-fish", actionLabel: "遞條貓草魚畀小貓抱抱！", burstIcon: "good", burstText: "蹭蹭！" }
});

// Rank order: [6: soulmate, 5: benefactor, 4: kind, 3: neutral, 2: petty, 1: blacklist, 0: archEnemy]
export const SPECIES_TIER_TITLES = Object.freeze({
  alien: ["星際救世主", "銀河好盟友", "友善星際旅人", "路過飛碟", "曳曳外星仔", "星球破壞者", "邪惡宇宙大魔王"],
  cat: ["至高無上貓皇", "痴身天使貓", "乖巧主子", "高冷貓星人", "曳曳推杯貓", "半夜跑酷惡霸", "毀滅家具貓魔王"],
  dog: ["終極忠犬天使", "貼心小暖狗", "乖乖搖尾仔", "路過汪星人", "偷食曳曳狗", "拆家破壞王", "地獄級拆家惡犬"]
});

export const HUMAN_RELATIONSHIP_TITLES = Object.freeze({
  同事: ["神級拍檔", "職場貴人", "好幫手同事", "點頭同事", "卸膊同事", "豬隊友", "職場毒瘤"],
  上司: ["絕世好老細", "識貨伯樂", "開明上司", "打工老細", "微管理上司", "無良腦細", "地獄慣老闆"],
  伴侶: ["靈魂伴侶", "絕世好伴侶", "甜甜蜜蜜", "老夫老妻", "激氣另一半", "跪玻璃預備", "即刻分手對象"],
  朋友: ["生死之交", "義氣死黨", "好傾朋友", "酒肉朋友", "放飛機慣犯", "損友", "絕交世仇"],
  親戚: ["至親恩人", "好錫我嘅親人", "暖心親戚", "拜年親戚", "八卦親戚", "情勒大師", "斷絕來往親戚"],
  鄰居: ["神仙好鄰居", "熱心街坊", "有禮鄰居", "點頭街坊", "嘈吵鄰居", "惡鄰居", "樓上鑽牆魔王"]
});

export const DEFAULT_SETTINGS = Object.freeze({
  lowWeight: 1,
  mediumWeight: 3,
  highWeight: 9,
  muteTierRank: 1, // 黑名單預備 (-10 ~ -19)
  blockTierRank: 0, // 世仇冤家 (-20 以下)
  uiTheme: "modern",
  villainTool: "slipper",
  catTool: "petHand"
});

export const CALL_ACTIONS = Object.freeze({
  none: { id: "none", title: "正常接聽", badge: "正常", icon: "phone", color: "#22a956" },
  mute: { id: "mute", title: "來電建議靜音", badge: "靜音", icon: "phone-mute", color: "#f57c00" },
  block: { id: "block", title: "應封鎖來電", badge: "封鎖", icon: "block", color: "#e53935" }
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

export const SPECIES_CHANTS = Object.freeze({
  human: VILLAIN_CHANTS,
  alien: [
    "打你對外星天線，訊號即刻斷晒線！",
    "打你隻小飛碟，兜唔到返母星！",
    "打走外星衰運氣，地球回復和平！",
    "死光射極都射唔中，地球人企硬！"
  ],
  dog: [
    "打你個拆家小手，唔准再咬爛梳化！",
    "打你個小狗肚腩，以後乖乖去廁所！",
    "教訓完畢記住乖，下個月先有零食食！",
    "汪汪叫都冇情講，唔准再亂吠鄰居！"
  ],
  cat: [
    "摸下你個小貓頭，今日乖乖唔推水杯！",
    "摸下你個小貓背，舒舒服服發出呼嚕聲！",
    "摸下你條小貓尾，開心搖下唔好發脾氣！",
    "輕輕摸下軟綿綿，唔好再抓爛張梳化！",
    "陪你玩多陣逗貓棒，夜晚乖乖瞓覺唔跑酷！",
    "摸摸貓仔消消氣，主子心情好我哋就安樂！"
  ]
});

export const DEED_KINDS = Object.freeze({
  good: { id: "good", title: "好事", actionLabel: "加分（記功）", icon: "good" },
  bad: { id: "bad", title: "壞事", actionLabel: "扣分（記過）", icon: "bad" }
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
    icon: "crown",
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
    icon: "sparkle",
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
    icon: "thumb-up",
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
    icon: "neutral",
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
    icon: "warning",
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
    icon: "flame",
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
    icon: "block",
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
  const villainTool = VILLAIN_TOOLS[raw.villainTool] ? raw.villainTool : DEFAULT_SETTINGS.villainTool;
  const catTool = CAT_TOOLS[raw.catTool] ? raw.catTool : DEFAULT_SETTINGS.catTool;

  return {
    lowWeight: toPositiveInt(raw.lowWeight, DEFAULT_SETTINGS.lowWeight),
    mediumWeight: toPositiveInt(raw.mediumWeight, DEFAULT_SETTINGS.mediumWeight),
    highWeight: toPositiveInt(raw.highWeight, DEFAULT_SETTINGS.highWeight),
    muteTierRank,
    blockTierRank,
    uiTheme,
    villainTool,
    catTool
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

function resolveRelationshipGroup(relationship = "") {
  const r = String(relationship).trim();
  if (!r) return "";
  if (r.includes("同事") || r.includes("拍檔")) return "同事";
  if (r.includes("上司") || r.includes("老細") || r.includes("老闆")) return "上司";
  if (r.includes("伴侶") || r.includes("另一半") || r.includes("男友") || r.includes("女友") || r.includes("老公") || r.includes("老婆")) return "伴侶";
  if (r.includes("朋友") || r.includes("死黨") || r.includes("同學")) return "朋友";
  if (r.includes("親戚") || r.includes("家人")) return "親戚";
  if (r.includes("鄰居") || r.includes("街坊")) return "鄰居";
  return "";
}

export function getTierTitle(tierOrScore, species = "human", relationship = "") {
  const tier = typeof tierOrScore === "number" ? getTier(tierOrScore) : tierOrScore;
  const idx = 6 - tier.rank; // 0 (soulmate) .. 6 (archEnemy)
  const sp = SPECIES[species] ? species : "human";

  if (sp !== "human" && SPECIES_TIER_TITLES[sp]) {
    return SPECIES_TIER_TITLES[sp][idx] || tier.title;
  }

  const relKey = resolveRelationshipGroup(relationship);
  if (relKey && HUMAN_RELATIONSHIP_TITLES[relKey]) {
    return HUMAN_RELATIONSHIP_TITLES[relKey][idx] || tier.title;
  }

  return tier.title;
}

export function getResolvedTier(score, species = "human", relationship = "") {
  const base = getTier(score);
  return {
    ...base,
    title: getTierTitle(base, species, relationship)
  };
}

export function getTierProgress(score, species = "human", relationship = "") {
  const current = getResolvedTier(score, species, relationship);
  const higherBase = RANK_TIERS.find((t) => t.rank === current.rank + 1) || null;
  const lowerBase = RANK_TIERS.find((t) => t.rank === current.rank - 1) || null;

  const higher = higherBase ? { ...higherBase, title: getTierTitle(higherBase, species, relationship) } : null;
  const lower = lowerBase ? { ...lowerBase, title: getTierTitle(lowerBase, species, relationship) } : null;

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

  const species = SPECIES[person.species] ? person.species : "human";
  const lastUpdated = personEvents.length > 0 ? personEvents[0].date : person.createdAt;
  return {
    score,
    species,
    tier: getResolvedTier(score, species, person.relationship || ""),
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
    species: "human",
    relationship: "同事",
    avatarEmoji: "avatar-cool",
    note: "同組做 Project，功過有時參半",
    createdAt: new Date(now - 14 * day).toISOString()
  };
  const p2 = {
    id: "sample-p2",
    name: "嘉欣",
    nickname: "救命恩人",
    birthday: "1996年11月4日",
    species: "human",
    relationship: "死黨",
    avatarEmoji: "avatar-heart",
    note: "由細玩到大，次次有事都第一時間撐",
    createdAt: new Date(now - 30 * day).toISOString()
  };
  const p3 = {
    id: "sample-p3",
    name: "陳先生",
    nickname: "半夜DJ",
    birthday: "1988年7月22日",
    species: "human",
    relationship: "鄰居",
    avatarEmoji: "avatar-angry",
    facePhoto: "./assets/MrChing.jpg",
    note: "成日半夜嘈醒人，記住佢先",
    createdAt: new Date(now - 10 * day).toISOString()
  };
  const p4 = {
    id: "sample-p4",
    name: "阿星",
    nickname: "飛碟鄰座",
    birthday: "3020年9月9日",
    species: "alien",
    relationship: "其他",
    avatarEmoji: "avatar-alien",
    note: "成日用死光射人盆栽，已經去到宇宙級黑名單",
    createdAt: new Date(now - 8 * day).toISOString()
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
    },
    {
      id: "sample-e9",
      personId: p4.id,
      title: "半夜開飛碟低飛吵醒成條街",
      note: "",
      date: new Date(now - 5 * day).toISOString(),
      kind: "bad",
      level: "high"
    },
    {
      id: "sample-e10",
      personId: p4.id,
      title: "偷走地球人嘅凍檸茶配方",
      note: "",
      date: new Date(now - 3 * day).toISOString(),
      kind: "bad",
      level: "high"
    },
    {
      id: "sample-e11",
      personId: p4.id,
      title: "臨走仲放低隻外星曱甴",
      note: "",
      date: new Date(now - 1 * day).toISOString(),
      kind: "bad",
      level: "medium"
    }
  ];

  return { people: [p1, p2, p3, p4], events };
}

export function zoneChant(relX, relY, hitIndex = 0, species = "human") {
  const sp = SPECIES[species] ? species : "human";
  if (sp === "cat") {
    if (relX < 0.55 && relY >= 0.52) return "摸下你個小貓頭同下巴，舒舒服服呼嚕呼嚕！";
    if (relX >= 0.55 && relY < 0.36) return "摸下你條小貓尾，尾尖輕輕擺動好開心！";
    if (relX >= 0.55 && relY >= 0.52) return "摸下你隻肉球小貓爪，唔准再抓爛張梳化！";
    const pool = SPECIES_CHANTS.cat;
    return pool[Math.abs(Math.floor(hitIndex)) % pool.length];
  }
  if (sp === "alien") {
    if (relY < 0.24) return "打你對外星天線，訊號即刻斷晒線！";
    if (relY < 0.34) return "打你個外星大眼仔，死光以後射唔中！";
    if (relY < 0.62 && (relX < 0.30 || relX > 0.70)) return "打你雙外星爪，唔准再偷地球嘢！";
    if (relY >= 0.72) return "打你對外星腳，飛碟以後唔准亂泊！";
    const pool = SPECIES_CHANTS.alien;
    return pool[Math.abs(Math.floor(hitIndex)) % pool.length];
  }
  if (sp === "dog") {
    if (relY < 0.24) return "打你個曳曳小狗頭，唔准再半夜亂吠！";
    if (relY < 0.34) return "打你個小狗嘴，以後唔准再咬爛拖鞋！";
    if (relY < 0.62 && (relX < 0.30 || relX > 0.70)) return "打你隻拆家手，唔准再抓爛張梳化！";
    if (relY >= 0.72) return "打你對小狗腳，出街唔准再亂衝亂撞！";
    const pool = SPECIES_CHANTS.dog;
    return pool[Math.abs(Math.floor(hitIndex)) % pool.length];
  }

  if (relY < 0.24) return "打你個小人頭，等你成日冇覺好瞓！";
  if (relY < 0.34) return "打你個小人嘴，講完壞話即時生痱滋！";
  if (relY < 0.62 && (relX < 0.30 || relX > 0.70)) {
    return "打你個小人手，做乜嘢都甩甩漏漏！";
  }
  if (relY >= 0.72) return "打你個小人腳，行路次次踩中水氹！";
  const idx = Math.abs(Math.floor(hitIndex)) % VILLAIN_CHANTS.length;
  return VILLAIN_CHANTS[idx];
}

export const DEED_LOG_PAGE_SIZE = 6;

export function getLedgerPageMeta(totalEvents, requestedSubPage = 0, pageSize = DEED_LOG_PAGE_SIZE) {
  const safeCount = Math.max(0, Number(totalEvents) || 0);
  const safeSize = Math.max(1, Number(pageSize) || DEED_LOG_PAGE_SIZE);
  const deedPageCount = Math.max(1, Math.ceil(safeCount / safeSize));
  const totalPages = 1 + deedPageCount;
  const subPage = Math.min(Math.max(0, Math.floor(Number(requestedSubPage) || 0)), totalPages - 1);
  const isProfilePage = subPage === 0;
  const deedPageNumber = isProfilePage ? 0 : subPage; // 1-based when on deed log
  const startIndex = isProfilePage ? 0 : (subPage - 1) * safeSize;
  const endIndex = isProfilePage ? 0 : Math.min(safeCount, startIndex + safeSize);
  return {
    subPage,
    totalPages,
    deedPageCount,
    isProfilePage,
    deedPageNumber,
    startIndex,
    endIndex
  };
}

export function resolveAdjacentLedgerTarget(
  orderedEntries,
  activeIdx,
  currentSubPage,
  direction,
  activeFilteredEventCount,
  pageSize = DEED_LOG_PAGE_SIZE
) {
  if (!Array.isArray(orderedEntries) || orderedEntries.length === 0) return null;
  if (activeIdx < 0 || activeIdx >= orderedEntries.length) return null;

  const currentMeta = getLedgerPageMeta(activeFilteredEventCount, currentSubPage, pageSize);

  if (direction === "next") {
    if (currentMeta.subPage < currentMeta.totalPages - 1) {
      return {
        personId: orderedEntries[activeIdx].person.id,
        subPage: currentMeta.subPage + 1,
        resetFilter: false
      };
    }
    if (activeIdx < orderedEntries.length - 1) {
      return {
        personId: orderedEntries[activeIdx + 1].person.id,
        subPage: 0,
        resetFilter: true
      };
    }
    return null;
  }

  if (direction === "prev") {
    if (currentMeta.subPage > 0) {
      return {
        personId: orderedEntries[activeIdx].person.id,
        subPage: currentMeta.subPage - 1,
        resetFilter: false
      };
    }
    if (activeIdx > 0) {
      const prevEntry = orderedEntries[activeIdx - 1];
      const prevTotalEvents = Array.isArray(prevEntry.stats?.events) ? prevEntry.stats.events.length : 0;
      const prevMeta = getLedgerPageMeta(prevTotalEvents, 999999, pageSize);
      return {
        personId: prevEntry.person.id,
        subPage: prevMeta.totalPages - 1,
        resetFilter: true
      };
    }
    return null;
  }

  return null;
}

export function computePhotoCropRect(
  imgW,
  imgH,
  viewportSize = 240,
  zoom = 1,
  offsetX = 0,
  offsetY = 0
) {
  const safeImgW = Math.max(1, Number(imgW) || 1);
  const safeImgH = Math.max(1, Number(imgH) || 1);
  const safeViewport = Math.max(1, Number(viewportSize) || 240);
  const rawZoom = Number(zoom);
  const safeZoom = Math.min(3, Math.max(1, Number.isFinite(rawZoom) ? rawZoom : 1));

  const baseScale = safeViewport / Math.min(safeImgW, safeImgH);
  const drawW = safeImgW * baseScale * safeZoom;
  const drawH = safeImgH * baseScale * safeZoom;
  const maxOffsetX = Math.max(0, (drawW - safeViewport) / 2);
  const maxOffsetY = Math.max(0, (drawH - safeViewport) / 2);

  const rawX = Number(offsetX);
  const rawY = Number(offsetY);
  const clampedX = Math.min(maxOffsetX, Math.max(-maxOffsetX, Number.isFinite(rawX) ? rawX : 0));
  const clampedY = Math.min(maxOffsetY, Math.max(-maxOffsetY, Number.isFinite(rawY) ? rawY : 0));

  return {
    zoom: safeZoom,
    offsetX: clampedX,
    offsetY: clampedY,
    maxOffsetX,
    maxOffsetY,
    drawX: (safeViewport - drawW) / 2 + clampedX,
    drawY: (safeViewport - drawH) / 2 + clampedY,
    drawW,
    drawH
  };
}
