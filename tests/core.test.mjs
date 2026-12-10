import test from "node:test";
import assert from "node:assert/strict";
import {
  DEED_LOG_PAGE_SIZE,
  DEFAULT_SETTINGS,
  SPECIES,
  UI_THEMES,
  VILLAIN_CHANTS,
  VILLAIN_TOOLS,
  computePersonStats,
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
