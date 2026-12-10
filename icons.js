export const AVATAR_ICON_CHOICES = Object.freeze([
  { id: "avatar-smile", label: "微笑" },
  { id: "avatar-cool", label: "墨鏡" },
  { id: "avatar-heart", label: "暖心" },
  { id: "avatar-angel", label: "天使" },
  { id: "avatar-skeptic", label: "懷疑" },
  { id: "avatar-annoyed", label: "無奈" },
  { id: "avatar-angry", label: "嬲怒" },
  { id: "avatar-devil", label: "惡魔" },
  { id: "avatar-clown", label: "小丑" },
  { id: "avatar-fox", label: "狐狸" },
  { id: "avatar-cat", label: "貓咪" },
  { id: "avatar-dog", label: "狗狗" },
  { id: "avatar-alien", label: "外星" },
  { id: "avatar-ghost", label: "幽靈" },
  { id: "avatar-star", label: "星星" }
]);

export const LEGACY_EMOJI_TO_AVATAR_ID = Object.freeze({
  "\u{1F642}": "avatar-smile",
  "\u{1F60E}": "avatar-cool",
  "\u{1F970}": "avatar-heart",
  "\u{1F607}": "avatar-angel",
  "\u{1F928}": "avatar-skeptic",
  "\u{1F612}": "avatar-annoyed",
  "\u{1F624}": "avatar-angry",
  "\u{1F608}": "avatar-devil",
  "\u{1F921}": "avatar-clown",
  "\u{1F98A}": "avatar-fox",
  "\u{1F431}": "avatar-cat",
  "\u{1F436}": "avatar-dog",
  "\u{1F47D}": "avatar-alien",
  "\u{1F47A}": "avatar-devil"
});

export const ICONS = Object.freeze({
  // Navigation & UI
  trophy:
    '<path d="M8 4h8v5a4 4 0 0 1-8 0V4z" fill="currentColor" fill-opacity="0.12"/><path d="M8 5H5a2 2 0 0 0-2 2v1a3 3 0 0 0 3 3h2"/><path d="M16 5h3a2 2 0 0 1 2 2v1a3 3 0 0 1-3 3h-2"/><path d="M12 13v4"/><path d="M8 20h8"/><path d="M10 17h4"/>',
  book:
    '<path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v18H7.5A2.5 2.5 0 0 0 5 22z" fill="currentColor" fill-opacity="0.10"/><path d="M5 4.5V22"/><path d="M19 20H7.5A2.5 2.5 0 0 0 5 22"/><path d="M9 7h6"/><path d="M9 11h5"/>',
  clock:
    '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.10"/><path d="M12 7v5l3.2 2"/>',
  slipper:
    '<path d="M12 3c3.4 0 5.5 2.5 5.5 6.4 0 2.5-.9 4.5-1.4 6.6-.4 1.9-1.2 4.5-4.1 4.5s-3.7-2.6-4.1-4.5C7.4 13.9 6.5 11.9 6.5 9.4 6.5 5.5 8.6 3 12 3z" fill="currentColor" fill-opacity="0.12"/><path d="M8.5 10.2C9.6 8.2 10.9 7.2 12 6.8c1.1.4 2.4 1.4 3.5 3.4"/><path d="M12 6.8V5"/>',
  settings:
    '<circle cx="12" cy="12" r="3" fill="currentColor" fill-opacity="0.12"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>',
  "phone-modern":
    '<rect x="7" y="2.5" width="10" height="19" rx="2.5" fill="currentColor" fill-opacity="0.10"/><path d="M10.5 5.5h3"/><circle cx="12" cy="18" r="0.8" fill="currentColor" stroke="none"/>',
  edit:
    '<path d="M14.5 4.5l5 5L8 21H3v-5L14.5 4.5z" fill="currentColor" fill-opacity="0.12"/><path d="M12.5 6.5l5 5"/>',
  search:
    '<circle cx="11" cy="11" r="6.5" fill="currentColor" fill-opacity="0.08"/><path d="M16 16l4.5 4.5"/>',
  good:
    '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" fill="currentColor" fill-opacity="0.14"/>',
  bad:
    '<path d="M13 2L5.5 13H12l-1 9 7.5-11H12l1-9z" fill="currentColor" fill-opacity="0.14"/>',
  scale:
    '<path d="M12 4v16"/><path d="M5 7h14"/><path d="M8 20h8"/><path d="M5 7l-2.5 6h5L5 7z" fill="currentColor" fill-opacity="0.12"/><path d="M19 7l-2.5 6h5L19 7z" fill="currentColor" fill-opacity="0.12"/>',
  camera:
    '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2l1.5-2h4l1.5 2h2A2.5 2.5 0 0 1 20 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-9z" fill="currentColor" fill-opacity="0.10"/><circle cx="12" cy="13" r="3.5"/>',
  cake:
    '<path d="M4 13h16v6a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-6z" fill="currentColor" fill-opacity="0.12"/><path d="M6 13v-2.5A1.5 1.5 0 0 1 7.5 9h9A1.5 1.5 0 0 1 18 10.5V13"/><path d="M12 9V6.5"/><path d="M12 4c.8.8.8 1.8 0 2.5-.8-.7-.8-1.7 0-2.5z" fill="currentColor" fill-opacity="0.25"/>',
  user:
    '<circle cx="12" cy="8" r="3.5" fill="currentColor" fill-opacity="0.12"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  megaphone:
    '<path d="M4 10v4l12 4V6L4 10z" fill="currentColor" fill-opacity="0.12"/><path d="M7 14l1.5 5"/><path d="M19 9.5a3.5 3.5 0 0 1 0 5"/>',
  flame:
    '<path d="M12.5 3c.5 3.5-2.5 4.8-2.5 7.5 0 1.4.9 2.5 2 2.5 1.4 0 2-1.3 2-2.8 2.4 1.4 4 3.8 4 6.3a6 6 0 1 1-12 0c0-4.2 3-7.8 6.5-13.5z" fill="currentColor" fill-opacity="0.14"/>',
  phone:
    '<path d="M5.5 4.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3A2 2 0 0 1 17.5 20 13.5 13.5 0 0 1 4 6.5a2 2 0 0 1 1.5-2z" fill="currentColor" fill-opacity="0.12"/>',
  "phone-mute":
    '<path d="M5.5 4.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3A2 2 0 0 1 17.5 20 13.5 13.5 0 0 1 4 6.5a2 2 0 0 1 1.5-2z" fill="currentColor" fill-opacity="0.10"/><path d="M15 4l5 5M20 4l-5 5"/>',
  block:
    '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.10"/><path d="M6.5 6.5l11 11"/>',
  "contact-card":
    '<rect x="3" y="4.5" width="18" height="15" rx="2.5" fill="currentColor" fill-opacity="0.10"/><circle cx="9.5" cy="10.5" r="2"/><path d="M6.5 15.5a3 3 0 0 1 6 0"/><path d="M15 10h3M15 13.5h3"/>',
  clipboard:
    '<rect x="5" y="4.5" width="14" height="16.5" rx="2" fill="currentColor" fill-opacity="0.10"/><path d="M9 3h6v3H9z"/><path d="M9 11h6M9 15h4"/>',
  warning:
    '<path d="M12 3.5L2.8 19.5h18.4L12 3.5z" fill="currentColor" fill-opacity="0.12"/><path d="M12 10v4.5"/><circle cx="12" cy="17" r="0.8" fill="currentColor" stroke="none"/>',
  sparkle:
    '<path d="M12 3l2.1 6.4L20.5 11.5l-6.4 2.1L12 20l-2.1-6.4L3.5 11.5l6.4-2.1L12 3z" fill="currentColor" fill-opacity="0.14"/>',
  export:
    '<path d="M12 15V4"/><path d="M8 8l4-4 4 4"/><path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15"/>',
  import:
    '<path d="M12 4v11"/><path d="M8 11l4 4 4-4"/><path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15"/>',
  trash:
    '<path d="M4 7h16"/><path d="M9 4h6"/><path d="M6.5 7l1 13h9l1-13" fill="currentColor" fill-opacity="0.10"/><path d="M10 11v5M14 11v5"/>',
  check:
    '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  "chevron-up-down":
    '<path d="M8 9l4-4 4 4"/><path d="M8 15l4 4 4-4"/>',
  crown:
    '<path d="M3.5 18.5h17l-1.5-10-4.5 4-2.5-6-2.5 6-4.5-4-1.5 10z" fill="currentColor" fill-opacity="0.14"/>',
  "thumb-up":
    '<path d="M7 11v9H4v-9h3zm0 9h9.5a2 2 0 0 0 2-1.6l1.2-6A2 2 0 0 0 17.7 10H13V5.5A2.5 2.5 0 0 0 10.5 3L7 11z" fill="currentColor" fill-opacity="0.12"/>',
  neutral:
    '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.10"/><circle cx="9" cy="10" r="0.9" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r="0.9" fill="currentColor" stroke="none"/><path d="M9 15h6"/>',

  // Species
  "species-human":
    '<circle cx="12" cy="7.5" r="3.5" fill="currentColor" fill-opacity="0.12"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/>',
  "species-alien":
    '<path d="M12 3.5c4.8 0 7.5 3.6 7.5 7.5 0 4.5-3.8 9.5-7.5 9.5S4.5 15.5 4.5 11c0-3.9 2.7-7.5 7.5-7.5z" fill="currentColor" fill-opacity="0.12"/><ellipse cx="9" cy="11.2" rx="1.6" ry="2.2" transform="rotate(-18 9 11.2)" fill="currentColor" stroke="none"/><ellipse cx="15" cy="11.2" rx="1.6" ry="2.2" transform="rotate(18 15 11.2)" fill="currentColor" stroke="none"/><path d="M10 16h4"/>',
  "species-cat":
    '<path d="M5 9L6.5 4l3.5 2.5h4L17.5 4 19 9a7 7 0 1 1-14 0z" fill="currentColor" fill-opacity="0.12"/><circle cx="9.5" cy="12" r="0.9" fill="currentColor" stroke="none"/><circle cx="14.5" cy="12" r="0.9" fill="currentColor" stroke="none"/><path d="M11 15l1 1 1-1"/>',
  "species-dog":
    '<path d="M7 7.5L4 10l1.5 4.5L7 12.5v5.5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-5.5l1.5 2L20 10l-3-2.5a5.5 5.5 0 0 0-10 0z" fill="currentColor" fill-opacity="0.12"/><circle cx="9.5" cy="12" r="0.9" fill="currentColor" stroke="none"/><circle cx="14.5" cy="12" r="0.9" fill="currentColor" stroke="none"/><path d="M11 15.5h2l-1 1.3-1-1.3z" fill="currentColor"/>',

  // Villain weapons
  hammer:
    '<rect x="4" y="4" width="12" height="6" rx="1.5" fill="currentColor" fill-opacity="0.14"/><path d="M10 10v10.5"/>',
  machete:
    '<path d="M4 19.5l4-4 11-11c1.5 1.5 1.5 4.5-.5 6.5l-8.5 8.5-6 0z" fill="currentColor" fill-opacity="0.14"/><path d="M4 19.5l3-3"/>',
  duster:
    '<path d="M4 20l7-7"/><path d="M11 13c2.5-4.5 6.5-7 9-8.5-1 3.5-3 7.5-7.5 9.5" fill="currentColor" fill-opacity="0.14"/><path d="M13 10l5-3M14 13l4-1"/>',
  pan:
    '<circle cx="14" cy="10" r="6" fill="currentColor" fill-opacity="0.12"/><path d="M9.7 14.3L4 20"/>',

  // Cat petting & toys
  "cat-hand":
    '<path d="M4.5 14.5c2.2-3 4.8-4.5 7.5-4.5h5a1.5 1.5 0 0 1 0 3h-3.5l5.5.8a1.4 1.4 0 0 1 0 2.8l-5.5.4H9.5c-1.8 0-3.4-.9-5-2.5z" fill="currentColor" fill-opacity="0.12"/><path d="M8.5 6.5c1-1.2 2.2-1.2 3.2 0M14 5.8c.8-1 1.8-1 2.6 0"/>',
  "cat-wand":
    '<path d="M4 20L15 9"/><path d="M15 9c2.5-1.5 4.2.5 3.5 3-.6 2.2-2.2 3.5-1.5 5.5" /><path d="M17 17.5l-1.8 2.8 3.2-.5 1.1 2.2.8-3.2z" fill="currentColor" fill-opacity="0.14"/>',
  "cat-laser":
    '<path d="M4 17l7-7 3 3-7 7H4v-3z" fill="currentColor" fill-opacity="0.14"/><path d="M13.5 10.5l4-4" stroke-dasharray="2 2"/><circle cx="19.5" cy="4.5" r="1.6" fill="currentColor"/>',
  "cat-yarn":
    '<circle cx="11" cy="12.5" r="6.5" fill="currentColor" fill-opacity="0.12"/><path d="M6.2 9.5c3.5-.8 7 1.2 9.6 4.6M7.5 16c2.5-2.5 5.2-5 8-6.5"/><path d="M16.5 16.5c2.5 1.5 4-.5 4.5-2.5"/>',
  "cat-fish":
    '<path d="M4.5 12c2.8-4 7.2-5.5 11.5-2.5l3.5-2.5v10L16 14.5C11.7 17.5 7.3 16 4.5 12z" fill="currentColor" fill-opacity="0.14"/><circle cx="9.2" cy="11.5" r="0.9" fill="currentColor" stroke="none"/><path d="M12.5 9.8v4.4"/>',

  // Impact bursts
  "impact-burst":
    '<path d="M12 2.5l2.3 4.8 5.2-.8-2.3 4.7 4.3 2.8-4.8 2 1.1 5.2-4.8-2.4-4 3.4-.2-5.2-5-1.5 4-3.3-1.4-5 4.9 1.6L12 2.5z" fill="currentColor" fill-opacity="0.16"/>',
  "impact-zap":
    '<path d="M13 2.5L5.5 13H12l-1 8.5 7.5-10.5H12l1-8.5z" fill="currentColor" fill-opacity="0.16"/>',
  "impact-wind":
    '<path d="M3 9h12a2.5 2.5 0 1 0-2.5-2.5"/><path d="M4 13h14a2.5 2.5 0 1 1-2.5 2.5"/><path d="M3 17h7"/>',
  "impact-bell":
    '<path d="M12 4a5 5 0 0 0-5 5v4l-2 2.5h14L17 13V9a5 5 0 0 0-5-5z" fill="currentColor" fill-opacity="0.14"/><path d="M10 18.5a2 2 0 0 0 4 0"/>',

  // Minimalist Avatars (15)
  "avatar-smile":
    '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.10"/><circle cx="9" cy="10" r="0.9" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r="0.9" fill="currentColor" stroke="none"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0"/>',
  "avatar-cool":
    '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.10"/><rect x="6.5" y="8.5" width="4.5" height="3" rx="0.8" fill="currentColor" fill-opacity="0.25"/><rect x="13" y="8.5" width="4.5" height="3" rx="0.8" fill="currentColor" fill-opacity="0.25"/><path d="M11 9.8h2"/><path d="M9 15.2a4 4 0 0 0 6 0"/>',
  "avatar-heart":
    '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.10"/><path d="M9 10.5c-.6-.8-1.8-.3-1.4.7L9 12.6l1.4-1.4c.4-1-.8-1.5-1.4-.7z" fill="currentColor"/><path d="M15 10.5c-.6-.8-1.8-.3-1.4.7L15 12.6l1.4-1.4c.4-1-.8-1.5-1.4-.7z" fill="currentColor"/><path d="M9 15.5a4 4 0 0 0 6 0"/>',
  "avatar-angel":
    '<ellipse cx="12" cy="4.2" rx="5.5" ry="1.4"/><circle cx="12" cy="13.2" r="7.8" fill="currentColor" fill-opacity="0.10"/><circle cx="9.5" cy="12" r="0.85" fill="currentColor" stroke="none"/><circle cx="14.5" cy="12" r="0.85" fill="currentColor" stroke="none"/><path d="M9.5 15.5a3.5 3.5 0 0 0 5 0"/>',
  "avatar-skeptic":
    '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.10"/><path d="M7.5 8.5l3 .6M13.5 9.4l3-1"/><circle cx="9" cy="11" r="0.9" fill="currentColor" stroke="none"/><circle cx="15" cy="11" r="0.9" fill="currentColor" stroke="none"/><path d="M9 15.5h6"/>',
  "avatar-annoyed":
    '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.10"/><path d="M7.5 10h3M13.5 10h3"/><path d="M8.5 15.5c1.5-1 5.5-1 7 0"/>',
  "avatar-angry":
    '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.12"/><path d="M7.5 8.5l3 1.5M16.5 8.5l-3 1.5"/><circle cx="9" cy="11.5" r="0.9" fill="currentColor" stroke="none"/><circle cx="15" cy="11.5" r="0.9" fill="currentColor" stroke="none"/><path d="M8.5 16a4.5 4.5 0 0 1 7 0"/>',
  "avatar-devil":
    '<circle cx="12" cy="13" r="8" fill="currentColor" fill-opacity="0.12"/><path d="M6.5 7.5L5 3.5l4 2.2M17.5 7.5L19 3.5l-4 2.2"/><circle cx="9.5" cy="12" r="0.85" fill="currentColor" stroke="none"/><circle cx="14.5" cy="12" r="0.85" fill="currentColor" stroke="none"/><path d="M9 15.5a4 4 0 0 0 6 0"/>',
  "avatar-clown":
    '<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.10"/><circle cx="9" cy="10" r="0.85" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r="0.85" fill="currentColor" stroke="none"/><circle cx="12" cy="12.5" r="1.6" fill="currentColor" fill-opacity="0.25"/><path d="M8.5 16a4.5 4.5 0 0 0 7 0"/>',
  "avatar-fox":
    '<path d="M5 6.5l3.5 2h7l3.5-2V13l-7 7.5L5 13V6.5z" fill="currentColor" fill-opacity="0.12"/><circle cx="9.5" cy="12" r="0.85" fill="currentColor" stroke="none"/><circle cx="14.5" cy="12" r="0.85" fill="currentColor" stroke="none"/><circle cx="12" cy="16.5" r="1" fill="currentColor" stroke="none"/>',
  "avatar-cat":
    '<path d="M5 9L6.5 4l3.5 2.5h4L17.5 4 19 9a7 7 0 1 1-14 0z" fill="currentColor" fill-opacity="0.12"/><circle cx="9.5" cy="12" r="0.9" fill="currentColor" stroke="none"/><circle cx="14.5" cy="12" r="0.9" fill="currentColor" stroke="none"/><path d="M11 15l1 1 1-1"/>',
  "avatar-dog":
    '<path d="M7 7.5L4 10l1.5 4.5L7 12.5v5.5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-5.5l1.5 2L20 10l-3-2.5a5.5 5.5 0 0 0-10 0z" fill="currentColor" fill-opacity="0.12"/><circle cx="9.5" cy="12" r="0.9" fill="currentColor" stroke="none"/><circle cx="14.5" cy="12" r="0.9" fill="currentColor" stroke="none"/><path d="M11 15.5h2l-1 1.3-1-1.3z" fill="currentColor"/>',
  "avatar-alien":
    '<path d="M12 3.5c4.8 0 7.5 3.6 7.5 7.5 0 4.5-3.8 9.5-7.5 9.5S4.5 15.5 4.5 11c0-3.9 2.7-7.5 7.5-7.5z" fill="currentColor" fill-opacity="0.12"/><ellipse cx="9" cy="11.2" rx="1.6" ry="2.2" transform="rotate(-18 9 11.2)" fill="currentColor" stroke="none"/><ellipse cx="15" cy="11.2" rx="1.6" ry="2.2" transform="rotate(18 15 11.2)" fill="currentColor" stroke="none"/><path d="M10 16h4"/>',
  "avatar-ghost":
    '<path d="M6 19.5V11a6 6 0 1 1 12 0v8.5l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5z" fill="currentColor" fill-opacity="0.12"/><circle cx="10" cy="11" r="0.9" fill="currentColor" stroke="none"/><circle cx="14" cy="11" r="0.9" fill="currentColor" stroke="none"/>',
  "avatar-star":
    '<path d="M12 3l2.6 5.4 6 .9-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6L3.4 9.3l6-.9L12 3z" fill="currentColor" fill-opacity="0.14"/>'
});

export function normalizeAvatarIconId(raw) {
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (trimmed.startsWith("avatar-") && Object.hasOwn(ICONS, trimmed)) {
      return trimmed;
    }
    if (Object.hasOwn(LEGACY_EMOJI_TO_AVATAR_ID, trimmed)) {
      return LEGACY_EMOJI_TO_AVATAR_ID[trimmed];
    }
  }
  return "avatar-smile";
}

export function iconHtml(name, size = 18, extraClass = "") {
  const body = ICONS[name] || ICONS.neutral;
  const cls = extraClass ? `ui-icon ${extraClass}` : "ui-icon";
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

export function avatarIconHtml(rawId, size = 24, extraClass = "") {
  return iconHtml(normalizeAvatarIconId(rawId), size, extraClass);
}
