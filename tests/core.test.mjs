import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  CALL_ACTIONS,
  CAT_TOOLS,
  DEED_KINDS,
  DEED_LOG_PAGE_SIZE,
  DEFAULT_SETTINGS,
  RANK_TIERS,
  SPECIES,
  SPECIES_CHANTS,
  UI_THEMES,
  VILLAIN_CHANTS,
  VILLAIN_TOOLS,
  computePersonStats,
  computePhotoCropRect,
  createSampleData,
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
  sanitizeSettings,
  zoneChant
} from "../core.js";
import {
  AVATAR_ICON_CHOICES,
  ICONS,
  LEGACY_EMOJI_TO_AVATAR_ID,
  avatarIconHtml,
  iconHtml,
  normalizeAvatarIconId
} from "../icons.js";

test("3 low-level good deeds exactly offset 1 medium-level bad deed", () => {
  const medBad = pointsFor("bad", "medium", DEFAULT_SETTINGS);
  const lowGood = pointsFor("good", "low", DEFAULT_SETTINGS);

  assert.equal(medBad, -3);
  assert.equal(lowGood, 1);
  assert.equal(medBad + lowGood * 3, 0);
});

test("3 medium-level good deeds exactly offset 1 high-level bad deed", () => {
  const highBad = pointsFor("bad", "high", DEFAULT_SETTINGS);
  const medGood = pointsFor("good", "medium", DEFAULT_SETTINGS);

  assert.equal(highBad, -9);
  assert.equal(medGood, 3);
  assert.equal(highBad + medGood * 3, 0);
});

test("rank tiers shift up on good deeds and drop down on bad deeds", () => {
  assert.equal(getTier(0).id, "neutral");
  assert.equal(getTier(-3).id, "petty");
  assert.equal(getTier(-3).title, "有啲嬲");
  assert.equal(getTier(-10).id, "blacklist");
  assert.equal(getTier(-20).id, "archEnemy");
  assert.equal(getTier(3).id, "kind");
  assert.equal(getTier(10).id, "benefactor");
  assert.equal(getTier(20).id, "soulmate");
  assert.ok(VILLAIN_CHANTS.length >= 5);
});

test("offsetAdvice produces clear breakdown for negative scores", () => {
  assert.equal(offsetAdvice(0), null);
  assert.equal(offsetAdvice(5), null);
  assert.match(offsetAdvice(-3), /3 個低級好事/);
  assert.match(offsetAdvice(-4), /4 個低級好事/);
});

test("sample data calculates expected scores and tiers", () => {
  const { people, events } = createSampleData();
  const s1 = computePersonStats(people[0], events, DEFAULT_SETTINGS);
  const s2 = computePersonStats(people[1], events, DEFAULT_SETTINGS);
  const s3 = computePersonStats(people[2], events, DEFAULT_SETTINGS);

  assert.equal(s1.score, 0);
  assert.equal(s1.tier.id, "neutral");

  assert.equal(s2.score, 12);
  assert.equal(s2.tier.id, "benefactor");

  assert.equal(s3.score, -12);
  assert.equal(s3.tier.id, "blacklist");
  assert.equal(people[2].facePhoto, "./assets/MrChing.jpg");

  const prog = getTierProgress(s1.score);
  assert.equal(prog.toUpgrade, 3);
});

test("getCallAction triggers mute at blacklist and block at archEnemy by default", () => {
  assert.equal(getCallAction(0, DEFAULT_SETTINGS).id, "none");
  assert.equal(getCallAction(-5, DEFAULT_SETTINGS).id, "none");
  assert.equal(getCallAction(-10, DEFAULT_SETTINGS).id, "mute");
  assert.equal(getCallAction(-19, DEFAULT_SETTINGS).id, "mute");
  assert.equal(getCallAction(-20, DEFAULT_SETTINGS).id, "block");
  assert.equal(getCallAction(-35, DEFAULT_SETTINGS).id, "block");
});

test("parseVCard extracts iOS UTF-8 quoted-printable names and phone numbers", () => {
  const sampleVcf = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "FN;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=E9=99=B3=E5=A4=A7=E6=96=87",
    "TEL;TYPE=CELL:+852 9123 4567",
    "TEL;TYPE=HOME:2345 6789",
    "END:VCARD"
  ].join("\r\n");

  const cards = parseVCard(sampleVcf);
  assert.equal(cards.length, 1);
  assert.equal(cards[0].name, "陳大文");
  assert.deepEqual(cards[0].phoneNumbers, ["+852 9123 4567", "2345 6789"]);
});

test("uiTheme supports modern and notebook themes safely", () => {
  assert.ok(UI_THEMES.modern);
  assert.ok(UI_THEMES.notebook);
  assert.equal(sanitizeSettings({ uiTheme: "notebook" }).uiTheme, "notebook");
  assert.equal(sanitizeSettings({ uiTheme: "invalid" }).uiTheme, "modern");
});

test("parseVCard extracts NICKNAME and BDAY when present", () => {
  const sampleVcf = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "FN:阿明",
    "NICKNAME:遲到王",
    "BDAY:19950318",
    "TEL:+852 9876 5432",
    "END:VCARD"
  ].join("\r\n");

  const cards = parseVCard(sampleVcf);
  assert.equal(cards.length, 1);
  assert.equal(cards[0].nickname, "遲到王");
  assert.equal(cards[0].birthday, "1995-03-18");
});

test("zoneChant returns body-part-matched chants", () => {
  assert.match(zoneChant(0.5, 0.15), /小人頭/);
  assert.match(zoneChant(0.5, 0.28), /小人嘴/);
  assert.match(zoneChant(0.15, 0.48), /小人手/);
  assert.match(zoneChant(0.5, 0.85), /小人腳/);
});

test("species and human relationship produce custom rank titles", () => {
  assert.ok(SPECIES.human && SPECIES.alien && SPECIES.cat && SPECIES.dog);
  assert.equal(getTierTitle(-20, "alien"), "邪惡宇宙大魔王");
  assert.equal(getTierTitle(25, "alien"), "星際救世主");
  assert.equal(getTierTitle(-12, "human", "同事"), "豬隊友");
  assert.equal(getTierTitle(22, "human", "同事"), "神級拍檔");
  assert.equal(getTierTitle(20, "cat"), "至高無上貓皇");
  assert.equal(getTierTitle(-20, "dog"), "地獄級拆家惡犬");

  const resolved = getResolvedTier(-12, "human", "同事");
  assert.equal(resolved.title, "豬隊友");
});

test("villainTool supports slipper, hammer, machete, duster, pan safely", () => {
  assert.equal(VILLAIN_TOOLS.slipper.title, "紅黑人字拖");
  assert.equal(VILLAIN_TOOLS.hammer.title, "大錘仔");
  assert.equal(VILLAIN_TOOLS.machete.title, "開山刀");
  assert.equal(sanitizeSettings({ villainTool: "machete" }).villainTool, "machete");
  assert.equal(sanitizeSettings({ villainTool: "unknown" }).villainTool, "slipper");
});

test("getLedgerPageMeta splits profile page 1 and paginated deed log pages", () => {
  const emptyMeta = getLedgerPageMeta(0, 0);
  assert.equal(emptyMeta.totalPages, 2);
  assert.equal(emptyMeta.isProfilePage, true);
  assert.equal(emptyMeta.subPage, 0);

  const emptyDeed = getLedgerPageMeta(0, 1);
  assert.equal(emptyDeed.isProfilePage, false);
  assert.equal(emptyDeed.deedPageNumber, 1);
  assert.equal(emptyDeed.deedPageCount, 1);
  assert.equal(emptyDeed.startIndex, 0);
  assert.equal(emptyDeed.endIndex, 0);

  const twoDeedPages = getLedgerPageMeta(8, 2);
  assert.equal(DEED_LOG_PAGE_SIZE, 6);
  assert.equal(twoDeedPages.totalPages, 3);
  assert.equal(twoDeedPages.deedPageCount, 2);
  assert.equal(twoDeedPages.subPage, 2);
  assert.equal(twoDeedPages.deedPageNumber, 2);
  assert.equal(twoDeedPages.startIndex, 6);
  assert.equal(twoDeedPages.endIndex, 8);

  assert.equal(getLedgerPageMeta(8, -3).subPage, 0);
  assert.equal(getLedgerPageMeta(8, 99).subPage, 2);
});

test("resolveAdjacentLedgerTarget flows across person sub-pages and adjacent people", () => {
  const entries = [
    { person: { id: "p1" }, stats: { events: new Array(8).fill({}) } },
    { person: { id: "p2" }, stats: { events: new Array(2).fill({}) } }
  ];

  // p1 has 3 pages: 0 (profile), 1 (deeds 1/2), 2 (deeds 2/2)
  assert.equal(resolveAdjacentLedgerTarget(entries, 0, 0, "prev", 8), null);
  assert.deepEqual(resolveAdjacentLedgerTarget(entries, 0, 0, "next", 8), {
    personId: "p1",
    subPage: 1,
    resetFilter: false
  });
  assert.deepEqual(resolveAdjacentLedgerTarget(entries, 0, 1, "next", 8), {
    personId: "p1",
    subPage: 2,
    resetFilter: false
  });
  assert.deepEqual(resolveAdjacentLedgerTarget(entries, 0, 2, "next", 8), {
    personId: "p2",
    subPage: 0,
    resetFilter: true
  });

  // p2 Page 0 going prev jumps to p1's last Deed Log page (subPage 2)
  assert.deepEqual(resolveAdjacentLedgerTarget(entries, 1, 0, "prev", 2), {
    personId: "p1",
    subPage: 2,
    resetFilter: true
  });
  assert.deepEqual(resolveAdjacentLedgerTarget(entries, 1, 0, "next", 2), {
    personId: "p2",
    subPage: 1,
    resetFilter: false
  });
  assert.equal(resolveAdjacentLedgerTarget(entries, 1, 1, "next", 2), null);
});

test("all referenced icons exist in icons.js and render minimalist SVG markup", () => {
  const { people } = createSampleData();
  const referenced = [
    ...Object.values(SPECIES).map((s) => s.icon),
    ...Object.values(SPECIES).map((s) => s.defaultEmoji),
    ...Object.values(VILLAIN_TOOLS).map((t) => t.icon),
    ...Object.values(VILLAIN_TOOLS).map((t) => t.burstIcon),
    ...Object.values(CAT_TOOLS).map((t) => t.icon),
    ...Object.values(CAT_TOOLS).map((t) => t.burstIcon),
    ...Object.values(CALL_ACTIONS).map((c) => c.icon),
    ...Object.values(DEED_KINDS).map((d) => d.icon),
    ...RANK_TIERS.map((r) => r.icon),
    ...AVATAR_ICON_CHOICES.map((a) => a.id),
    ...people.map((p) => p.avatarEmoji)
  ];

  for (const id of referenced) {
    assert.ok(Object.hasOwn(ICONS, id), `Missing icon "${id}" in ICONS`);
    const html = iconHtml(id, 18);
    assert.match(html, /^<svg\b[^>]*viewBox="0 0 24 24"[^>]*>.*<\/svg>$/);
  }
});

test("normalizeAvatarIconId migrates legacy emojis and falls back to avatar-smile", () => {
  for (const [legacyEmoji, expectedId] of Object.entries(LEGACY_EMOJI_TO_AVATAR_ID)) {
    assert.equal(normalizeAvatarIconId(legacyEmoji), expectedId);
    assert.match(avatarIconHtml(legacyEmoji, 24), /^<svg\b/);
  }
  assert.equal(normalizeAvatarIconId("\u{1F642}"), "avatar-smile");
  assert.equal(normalizeAvatarIconId("\u{1F60E}"), "avatar-cool");
  assert.equal(normalizeAvatarIconId("\u{1F970}"), "avatar-heart");
  assert.equal(normalizeAvatarIconId("\u{1F624}"), "avatar-angry");
  assert.equal(normalizeAvatarIconId("\u{1F47D}"), "avatar-alien");
  assert.equal(normalizeAvatarIconId("avatar-fox"), "avatar-fox");
  assert.equal(normalizeAvatarIconId("unknown-icon"), "avatar-smile");
  assert.equal(normalizeAvatarIconId(""), "avatar-smile");
});

test("zero emoji pictographs remain in XiaoQiBu-Web source files", () => {
  const emojiRe = /(?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*|[0-9#*]\uFE0F?\u20E3|[\u2600-\u27BF]\uFE0F?)/gu;
  const webFiles = [
    new URL("../core.js", import.meta.url),
    new URL("../icons.js", import.meta.url),
    new URL("../app.js", import.meta.url),
    new URL("../index.html", import.meta.url),
    new URL("../styles.css", import.meta.url),
    new URL("../sw.js", import.meta.url)
  ];

  for (const fileUrl of webFiles) {
    const content = fs.readFileSync(fileUrl, "utf8");
    const matches = content.match(emojiRe) || [];
    assert.deepEqual(matches, [], `Found unexpected emoji in ${fileUrl.pathname}: ${matches.join(", ")}`);
  }
});

test("species chants differ by species and cat chants use gentle petting without hitting", () => {
  const humanHead = zoneChant(0.5, 0.15, 0, "human");
  const alienHead = zoneChant(0.5, 0.15, 0, "alien");
  const dogHead = zoneChant(0.5, 0.15, 0, "dog");
  const catHead = zoneChant(0.35, 0.65, 0, "cat");
  const catTail = zoneChant(0.75, 0.15, 0, "cat");
  const catPaws = zoneChant(0.75, 0.65, 0, "cat");
  const catBack = zoneChant(0.5, 0.4, 0, "cat");

  assert.notEqual(humanHead, alienHead);
  assert.notEqual(humanHead, dogHead);
  assert.notEqual(humanHead, catHead);

  const allCatChants = [
    catHead,
    catTail,
    catPaws,
    catBack,
    ...SPECIES_CHANTS.cat
  ];
  for (const chant of allCatChants) {
    assert.equal(chant.includes("打"), false, `Cat chant should never contain 打: ${chant}`);
  }
  assert.match(catHead, /摸/);
  assert.match(catTail, /摸/);
  assert.match(catPaws, /摸/);
});

test("CAT_TOOLS provide petting hand and cat toys with valid icons and zero hitting copy", () => {
  const expectedIds = ["petHand", "teaserWand", "laserPointer", "yarnBall", "catnipFish"];
  assert.deepEqual(Object.keys(CAT_TOOLS), expectedIds);

  for (const tool of Object.values(CAT_TOOLS)) {
    assert.ok(Object.hasOwn(ICONS, tool.icon), `Missing CAT_TOOLS icon ${tool.icon}`);
    assert.ok(Object.hasOwn(ICONS, tool.burstIcon), `Missing CAT_TOOLS burstIcon ${tool.burstIcon}`);
    assert.equal(tool.title.includes("打"), false);
    assert.equal(tool.actionLabel.includes("打"), false);
    assert.equal(tool.burstText.includes("打"), false);
  }

  assert.equal(sanitizeSettings({ catTool: "teaserWand" }).catTool, "teaserWand");
  assert.equal(sanitizeSettings({ catTool: "invalid" }).catTool, "petHand");
});

test("chevron-up-down icon is defined as SVG", () => {
  assert.ok(Object.hasOwn(ICONS, "chevron-up-down"));
  assert.match(ICONS["chevron-up-down"], /<path\b/);
  assert.match(iconHtml("chevron-up-down"), /^<svg\b/);
});

test("computePhotoCropRect centers cover image at zoom=1 and clamps pan/zoom bounds", () => {
  // 400x200 landscape into 240x240 viewport at zoom=1 => baseScale = 240/200 = 1.2 => 480x240
  const centered = computePhotoCropRect(400, 200, 240, 1, 0, 0);
  assert.equal(centered.zoom, 1);
  assert.equal(centered.drawW, 480);
  assert.equal(centered.drawH, 240);
  assert.equal(centered.maxOffsetX, 120);
  assert.equal(centered.maxOffsetY, 0);
  assert.equal(centered.drawX, -120);
  assert.equal(centered.drawY, 0);

  // Zoom=2 with out-of-range offsets should clamp to [-maxOffset, maxOffset]
  const zoomed = computePhotoCropRect(400, 200, 240, 2, 999, -999);
  assert.equal(zoomed.zoom, 2);
  assert.equal(zoomed.drawW, 960);
  assert.equal(zoomed.drawH, 480);
  assert.equal(zoomed.maxOffsetX, 360);
  assert.equal(zoomed.maxOffsetY, 120);
  assert.equal(zoomed.offsetX, 360);
  assert.equal(zoomed.offsetY, -120);

  // Zoom clamping (< 1 and > 3)
  assert.equal(computePhotoCropRect(300, 300, 240, 0.2, 50, -50).zoom, 1);
  assert.equal(computePhotoCropRect(300, 300, 240, 9.5, 0, 0).zoom, 3);
});

test("Web app renames 詳細資料 to 小器資料 and 恩怨等級 to 小器度", () => {
  const appContent = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");
  assert.equal(appContent.includes("詳細資料"), false);
  assert.equal(appContent.includes("恩怨等級"), false);
  assert.equal(appContent.includes("小器資料"), true);
  assert.equal(appContent.includes("小器度"), true);
});

test("cat paper doll uses updated silhouette without white talisman strip or paper doll header labels", () => {
  for (const sp of Object.values(SPECIES)) {
    assert.equal(Object.hasOwn(sp, "paperLabel"), false);
  }
  const coreContent = fs.readFileSync(new URL("../core.js", import.meta.url), "utf8");
  assert.equal(coreContent.includes("黃 紙"), false);

  const appContent = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const vhStart = appContent.indexOf("function renderVillainHitting()");
  const vhEnd = appContent.indexOf("function renderTierGuide(");
  assert.ok(vhStart !== -1 && vhEnd > vhStart);
  const villainHittingSlice = appContent.slice(vhStart, vhEnd);
  assert.equal(appContent.includes("speciesInfo.paperLabel"), false);
  assert.equal(appContent.includes("黃紙貓"), false);
  assert.equal(appContent.includes("黃紙小人"), false);
  assert.equal(appContent.includes("黃紙人個面"), false);
  assert.equal(villainHittingSlice.includes("黃紙"), false);
  assert.equal(appContent.includes("M 86 106 C 108 74, 140 50, 170 46"), true);
  assert.equal(appContent.includes("#eef3ea"), false);
  assert.equal(appContent.includes('<circle cx="57" cy="162" r="5" fill="#d83e40" />'), true);
  assert.equal(appContent.includes('<circle cx="86" cy="162" r="5" fill="#d83e40" />'), true);
});
