// 문틈에 남은 불빛 · H-Engine 모드
// 수정할 때는 원본 파일을 고친 뒤 build.mjs로 다시 묶으세요.
//
// 발생 조건과 선택지    events/evening.yaml
// 기질별 대사와 서술    lines/evening.yaml
// 자유 시간 일정        extensions/evening.ts
// 하루 한 번 발생 기록  stats.yaml

// extensions/evening.ts · 읽기용
// const BGM_MUTE_KEY = "maehwa:bgm_mute";
// const CHANGHOJI_KEY = "maehwa:changhoji_scene";
// const REPLAY_EVENT = "quiet_evening:replay";
// const REPLAY_COUNTS = [1, 2, 3, 4];
// const muteCmd = (mute) => ({ op: "data", key: BGM_MUTE_KEY, value: mute });
// const changhojiCmd = (on) => ({ op: "data", key: CHANGHOJI_KEY, value: on });
// const devVisibleCmd = (mode) => ({ op: "gamestat", stat: "dev_visible", mode: "set", value: mode });
// const readDevLevel = (v, part) => Number(v.call?.("maehwa:dev_level", part) ?? 0) || 0;
// const maxSoloDevLevel = (v) => Math.max(readDevLevel(v, "clit"), readDevLevel(v, "chest"), readDevLevel(v, "vagina"));
// const isAdultForDev = (v) => Boolean(v.call?.("maehwa:is_adult_heroine"));
// export default (api) => {
//   api.stages.use("maehwa:free_time.register", {
//     id: "evening_time",
//     at: "after",
//     run({ view, add }) {
//       if (view.gameStat("quiet_evening_day") === view.time.day)
//         return;
//       const free = view.gameStat("free");
//       if (free !== "past" && free !== "present" || view.gameStat("sex_who") !== "none")
//         return;
//       if (!view.call("quiet_evening:adult"))
//         return;
//       const affection = Number(view.entity("heroine")?.stat("affection") ?? 0);
//       const count = Number(view.gameStat("quiet_evening_count_" + free) ?? 0);
//       const devBonus = (readDevLevel(view, "clit") + readDevLevel(view, "chest") + readDevLevel(view, "vagina")) * 3;
//       if (affection >= 50)
//         add({
//           id: "quiet_evening:rest",
//           at: "20:00",
//           until: "23:00",
//           event: "quiet_evening:quiet_evening.rest",
//           chance: Math.min(100, 10 + affection / 2 + count * 5 + devBonus)
//         });
//     }
//   });
//   api.functions.register({
//     id: "adult",
//     params: [],
//     ret: "boolean",
//     doc: "현재 히로인이 본편 기준 성인(허용) 상태인가",
//     run: (ctx) => Boolean(ctx.call?.("maehwa:is_adult_heroine"))
//   });
//   api.functions.register({
//     id: "dev_lv",
//     params: [],
//     ret: "number",
//     doc: "자위 관련 부위(클리·가슴·질) 중 최고 개발 레벨 (0~4)",
//     run: (ctx) => maxSoloDevLevel(ctx)
//   });
//   const canInsertConsent = (v) => {
//     const girl = v.entity("heroine");
//     if (!girl)
//       return false;
//     const aff = Number(girl.stat("affection") ?? 0) || 0;
//     if (aff >= 75)
//       return true;
//     const phase = v.sexOf?.("heroine");
//     const me = phase?.members.find((m) => m.id === "heroine");
//     const pleasure = Number(me?.pleasure ?? girl.stat("pleasure") ?? 0) || 0;
//     const climaxes = Number(me?.climaxes ?? 0) || 0;
//     return pleasure >= 35 || climaxes >= 1;
//   };
//   api.functions.register({
//     id: "can_insert",
//     params: [],
//     ret: "boolean",
//     doc: "과거편 별채 첫경험에서 아씨가 삽입을 허락할 만큼 풀렸는지 여부",
//     run: (ctx) => canInsertConsent(ctx)
//   });
//   api.functions.register({
//     id: "nv_state",
//     params: [],
//     ret: "string",
//     doc: "수면간 연동 상태 ('awake' 깨어난 적 있음 · 'unaware' 모른 채 민감해짐 · 'none')",
//     run: (ctx) => {
//       const era = String(ctx.gameStat?.("era") ?? ctx.gameStat?.("free") ?? "");
//       const nvTotal = Number(ctx.gameStat?.("night_visit_total") ?? 0) || 0;
//       const nvAwake = ctx.gameStat?.("night_visit_ever_awake") === true;
//       if (era === "present" && nvAwake)
//         return "awake";
//       if (nvTotal > 0 && !nvAwake)
//         return "unaware";
//       const countKey = era === "past" ? "quiet_evening_count_past" : "quiet_evening_count_present";
//       const count = Number(ctx.gameStat?.(countKey) ?? 0) || 0;
//       if (nvTotal === 0 && count <= 2 && maxSoloDevLevel(ctx) >= 2)
//         return "unaware";
//       return "none";
//     }
//   });
//   api.effects.register({
//     id: "solo_dev",
//     params: [],
//     doc: "지켜보지 않아도 혼자 자위하며 자극 부위 개발도가 자동으로 오른다",
//     run: (ctx) => {
//       if (ctx.data?.("maehwa:replay_run"))
//         return [];
//       if (!isAdultForDev(ctx))
//         return [];
//       const tier = peekTier(ctx, false);
//       const out = [
//         { op: "stat", entity: "heroine", stat: "dev_clit", mode: "add", value: 2 }
//       ];
//       if (tier >= 2)
//         out.push({ op: "stat", entity: "heroine", stat: "dev_chest", mode: "add", value: tier >= 4 ? 2 : 1 });
//       if (tier >= 3)
//         out.push({ op: "stat", entity: "heroine", stat: "dev_vagina", mode: "add", value: tier >= 4 ? 2 : 1 });
//       return out;
//     }
//   });
//   const peekTier = (ctx, preIncrement = false) => {
//     const isPast = String(ctx.gameStat?.("era") ?? ctx.gameStat?.("free") ?? "") === "past";
//     const key = isPast ? "quiet_evening_count_past" : "quiet_evening_count_present";
//     const raw = Number(ctx.gameStat?.(key) ?? 0);
//     const n = preIncrement ? raw + 1 : raw;
//     return Math.max(1, Math.min(4, n));
//   };
//   const stopRoomSounds = () => [
//     { op: "sound", action: "stop", id: "quiet_evening_room" },
//     { op: "sound", action: "stop", id: "quiet_evening_climax" },
//     { op: "sound", action: "stop", group: "quiet_evening" }
//   ];
//   api.effects.register({
//     id: "room_sound",
//     params: ["number"],
//     doc: "문밖/시작 단계의 자위 효과음을 누적 횟수에 맞춰 재생한다",
//     run: (ctx, [volume]) => {
//       const baseVol = Number(volume);
//       const outside = baseVol < 0.5;
//       const tier = peekTier(ctx, false);
//       const cue = outside ? ["ambient.peek_solo_slow", "ambient.peek_solo_slow", "sex.act.masturbate_female.slow", "sex.act.masturbate_female.normal"][tier - 1] : ["ambient.peek_solo_slow", "sex.act.masturbate_female.slow", "sex.act.masturbate_female.normal", "ambient.peek_solo_normal"][tier - 1];
//       const vol = outside ? [0.35, 0.38, 0.42, 0.46][tier - 1] : [0.52, 0.6, 0.68, 0.74][tier - 1];
//       const out = [
//         ...stopRoomSounds(),
//         {
//           op: "sound",
//           action: "start",
//           id: "quiet_evening_room",
//           group: "quiet_evening",
//           entity: "heroine",
//           cue,
//           volume: vol
//         }
//       ];
//       if (!outside) {
//         out.push(muteCmd(true));
//         if (isAdultForDev(ctx))
//           out.push(devVisibleCmd("on"));
//       }
//       return out;
//     }
//   });
//   api.effects.register({
//     id: "room_sound_fast",
//     params: ["number"],
//     doc: "전개(고조) 단계의 자위 효과음을 누적 횟수에 맞춰 재생한다",
//     run: (ctx) => {
//       const tier = peekTier(ctx, false);
//       const cue = ["sex.act.masturbate_female.normal", "ambient.peek_solo_normal", "sex.act.masturbate_female.fast", "sex.act.masturbate_female.fast"][tier - 1];
//       const vol = [0.68, 0.76, 0.84, 0.92][tier - 1];
//       return [
//         muteCmd(true),
//         ...stopRoomSounds(),
//         {
//           op: "sound",
//           action: "start",
//           id: "quiet_evening_room",
//           group: "quiet_evening",
//           entity: "heroine",
//           cue,
//           volume: vol
//         }
//       ];
//     }
//   });
//   api.effects.register({
//     id: "room_climax",
//     params: ["number"],
//     doc: "절정 순간의 효과음을 누적 횟수에 맞춰 재생한다",
//     run: (ctx) => {
//       const tier = peekTier(ctx, false);
//       const vol = [0.8, 0.86, 0.92, 1][tier - 1];
//       return [
//         muteCmd(true),
//         ...stopRoomSounds(),
//         {
//           op: "sound",
//           action: "play",
//           id: "quiet_evening_climax",
//           group: "quiet_evening",
//           entity: "heroine",
//           cue: "fx.peek_climax",
//           volume: vol
//         }
//       ];
//     }
//   });
//   api.effects.register({
//     id: "room_afterglow",
//     params: [],
//     doc: "절정 뒤 여운 단계의 잔숨 효과음을 누적 횟수에 맞춰 재생한다",
//     run: (ctx) => {
//       const tier = peekTier(ctx, false);
//       const vol = [0.28, 0.32, 0.36, 0.4][tier - 1];
//       const out = [
//         muteCmd(true),
//         ...stopRoomSounds(),
//         {
//           op: "sound",
//           action: "start",
//           id: "quiet_evening_room",
//           group: "quiet_evening",
//           entity: "heroine",
//           cue: "ambient.peek_solo_slow",
//           volume: vol
//         }
//       ];
//       if (!ctx.data?.("maehwa:replay_run")) {
//         const nv = String(ctx.call?.("quiet_evening:nv_state") ?? "none");
//         if (nv === "awake")
//           out.push({ op: "gamestat", stat: "quiet_evening_nv_awake_seen", mode: "set", value: true });
//         else if (nv === "unaware")
//           out.push({ op: "gamestat", stat: "quiet_evening_nv_unaware_seen", mode: "set", value: true });
//       }
//       return out;
//     }
//   });
//   api.effects.register({
//     id: "bgm_resume",
//     params: [],
//     doc: "엿보기가 끝나면 BGM 음소거를 해제한다",
//     run: () => [...stopRoomSounds(), muteCmd(false), devVisibleCmd("auto")]
//   });
//   api.effects.register({
//     id: "changhoji_on",
//     params: [],
//     doc: "과거 별채 창호지 구멍 엿보기 연출을 켠다",
//     run: () => [changhojiCmd(true)]
//   });
//   api.effects.register({
//     id: "changhoji_off",
//     params: [],
//     doc: "과거 별채 창호지 구멍 엿보기 연출을 끈다",
//     run: () => [changhojiCmd(false)]
//   });
//   api.stages.use("maehwa:replay.register", {
//     id: "quiet_evening_replays",
//     at: "after",
//     run(ctx) {
//       const presentVars = REPLAY_COUNTS.map((n) => ({
//         id: String(n),
//         label: `${n}회차`,
//         game: { quiet_evening_count_present: n }
//       }));
//       const pastVars = REPLAY_COUNTS.map((n) => ({
//         id: String(n),
//         label: `${n}회차`,
//         game: { quiet_evening_count_past: n }
//       }));
//       ctx.add({
//         id: "mod.quiet_evening.normal_present",
//         tab: "h",
//         era: "present",
//         chapter: "히로인 · 모드",
//         title: "일반 자위",
//         subtitle: "방문 틈 너머, 홀로 남은 밤의 열기",
//         event: REPLAY_EVENT,
//         day: 97,
//         hour: 21,
//         baseGame: { era: "present", free: "none" },
//         basePlaces: { hero: "living", heroine: "her_room" },
//         variantLabel: "자위 회차",
//         thumbNodes: ["glimpse_t1", "glimpse_t2", "glimpse_t3", "glimpse_t4", "n_glimpse_t1", "n_glimpse_t2", "n_glimpse_t3", "n_glimpse_t4"],
//         variants: presentVars
//       });
//       ctx.add({
//         id: "mod.quiet_evening.jealous_present",
//         tab: "h",
//         era: "present",
//         chapter: "히로인 · 모드",
//         title: "질투 자위",
//         subtitle: "늦은 귀가 뒤, 문틈 너머의 눈물과 열기",
//         event: REPLAY_EVENT,
//         day: 97,
//         hour: 22,
//         baseGame: { era: "present", free: "none" },
//         basePlaces: { hero: "living", heroine: "her_room" },
//         variantLabel: "자위 회차",
//         thumbNodes: ["glimpse_t1", "glimpse_t2", "glimpse_t3", "glimpse_t4", "j_glimpse_t1", "j_glimpse_t2", "j_glimpse_t3", "j_glimpse_t4"],
//         variants: presentVars
//       });
//       ctx.add({
//         id: "mod.quiet_evening.normal_past",
//         tab: "h",
//         era: "past",
//         chapter: "히로인 · 모드",
//         title: "일반 자위",
//         subtitle: "별채 창호지 구멍 너머, 호롱불 아래의 밤",
//         event: REPLAY_EVENT,
//         day: 95,
//         hour: 21,
//         baseGame: { era: "past", free: "none" },
//         basePlaces: { hero: "courtyard", heroine: "annex" },
//         variantLabel: "자위 회차",
//         thumbNodes: ["past_glimpse_t1", "past_glimpse_t2", "past_glimpse_t3", "past_glimpse_t4", "pn_glimpse_t1", "pn_glimpse_t2", "pn_glimpse_t3", "pn_glimpse_t4"],
//         variants: pastVars
//       });
//       ctx.add({
//         id: "mod.quiet_evening.jealous_past",
//         tab: "h",
//         era: "past",
//         chapter: "히로인 · 모드",
//         title: "질투 자위",
//         subtitle: "안채의 여운 뒤, 별채 창호지 너머의 눈물",
//         event: REPLAY_EVENT,
//         day: 95,
//         hour: 22,
//         baseGame: { era: "past", free: "none" },
//         basePlaces: { hero: "courtyard", heroine: "annex" },
//         variantLabel: "자위 회차",
//         thumbNodes: ["past_glimpse_t1", "past_glimpse_t2", "past_glimpse_t3", "past_glimpse_t4", "pj_glimpse_t1", "pj_glimpse_t2", "pj_glimpse_t3", "pj_glimpse_t4"],
//         variants: pastVars
//       });
//     }
//   });
//   api.images.request({
//     id: "quiet_evening_dev_face",
//     layer: "scene",
//     last: true,
//     order: 520,
//     run(req, v) {
//       if (req.pack || req.kind === "portrait")
//         return;
//       if (!req.cast?.includes("heroine"))
//         return;
//       const cur = v.event?.();
//       const ev = String(cur?.event ?? "");
//       if (!ev.startsWith("quiet_evening:"))
//         return;
//       const node = String(cur?.node ?? "");
//       if (!/(glimpse|build|climax|afterglow)/.test(node))
//         return;
//       const isAnima = req.model === "anima";
//       const isAfterglow = node.includes("afterglow");
//       const extraPos = [];
//       const extraNeg = [
//         "(looking at viewer:1.4)",
//         "(eye contact:1.4)",
//         "facing viewer",
//         "looking at camera",
//         "staring at viewer",
//         "pov",
//         "doorway",
//         "door frame",
//         "peephole",
//         "keyhole",
//         "vignette",
//         "(extra hands:1.35)",
//         "(extra arms:1.35)",
//         "three hands",
//         "mutated hands",
//         "deformed hands",
//         "extra fingers",
//         "fused fingers",
//         "broken spine",
//         "contorted back",
//         "unnatural arch",
//         "(2girls:1.5)",
//         "(multiple girls:1.5)",
//         "(duplicate:1.4)",
//         "twin",
//         "clone",
//         "1boy",
//         "male",
//         "couple",
//         "split view"
//       ];
//       if (node.startsWith("past_")) {
//         extraNeg.push("modern underwear", "panties", "bra", "lace panties", "lingerie", "modern bed", "mattress", "bed frame", "headboard", "bed edge", "raised bed", "legs hanging off bed", "western bedroom");
//       }
//       if (/_t1$/.test(node)) {
//         extraNeg.push("nude", "topless", "breasts out", "nipples", "exposed pussy", "panties", "underwear", "bottomless");
//       } else if (/_t2$/.test(node)) {
//         extraNeg.push("completely nude", "bottomless", "no panties", "exposed pussy", "clothing cutout", "nipples through clothes", "breasts through clothes");
//       } else if (/_t3$/.test(node)) {
//         extraNeg.push("completely nude");
//       } else if (/_t4$/.test(node) && !isAfterglow) {
//         extraNeg.push("clothed", "pajamas", "shirt", "pants", "hanbok", "bra", "panties", "underwear");
//       }
//       const lv = maxSoloDevLevel(v);
//       if (lv > 0) {
//         if (isAfterglow) {
//           if (lv <= 2) {
//             extraPos.push(isAnima ? "lingering deep flush across her cheeks and collarbone" : "blush, sweat");
//           } else {
//             extraPos.push(isAnima ? "deep crimson afterglow flush, glistening sweat on her skin, eyes soft and hazy with lingering heat" : "(full-face blush:1.15), sweat, teary eyes");
//           }
//         } else if (lv === 1) {
//           extraPos.push(isAnima ? "flushed skin with heightened sensitivity" : "blush");
//         } else if (lv === 2) {
//           extraPos.push(isAnima ? "heavily flushed cheeks, trembling lightly with intense arousal" : "(blush:1.15), trembling");
//         } else if (lv === 3) {
//           extraPos.push(isAnima ? "deeply flushed face, glistening tears at the corners of her eyes, body trembling with intense pleasure" : "(full-face blush:1.15), trembling, teary eyes, wet skin");
//         } else {
//           extraPos.push(isAnima ? "deeply flushed crimson face, tears glistening, lips parted with a thread of saliva, body trembling uncontrollably in overwhelming pleasure" : "(full-face blush:1.25), red face, trembling, teary eyes, saliva, pussy juice");
//         }
//       }
//       return {
//         positive: [req.positive, ...extraPos].filter(Boolean).join(", "),
//         negative: [req.negative, ...extraNeg].filter(Boolean).join(", ")
//       };
//     }
//   });
//   api.on("action.done", (e, view) => {
//     if (e.action !== "engine:sex_switch" && e.action !== "engine:sex_continue")
//       return [];
//     if (String(view.gameStat?.("sex_who") ?? "") !== "quiet_evening")
//       return [];
//     if (Number(view.gameStat?.("heroine_sex_past") ?? 0) >= 1)
//       return [];
//     const phase = view.sexOf?.("heroine");
//     if (!phase || phase.act !== "quiet_evening_ask_insert")
//       return [];
//     if (!canInsertConsent(view))
//       return [];
//     return [{ op: "gamestat", stat: "heroine_sex_past", mode: "add", value: 1 }];
//   });
//   api.stages.use("maehwa:day_end_morning.register", {
//     id: "quiet_evening_annex_morning",
//     at: "after",
//     run({ view, add }) {
//       if (view.gameStat?.("era") !== "past" || !isAdultForDev(view))
//         return;
//       const m = String(view.gameStat?.("quiet_evening_annex_morning") ?? "none");
//       if (m === "none" || !m)
//         return;
//       add({ id: "quiet_evening:annex_morning", event: "quiet_evening:quiet_evening.annex_morning" });
//     }
//   });
//   const ANNEX_START_KEY = "quiet_evening:sex_start_min";
//   const ANNEX_MAX_MIN = 120;
//   api.on("sex.started", (_e, view) => {
//     if (view.gameStat?.("sex_who") !== "quiet_evening")
//       return [];
//     return [{ op: "data", key: ANNEX_START_KEY, value: Number(view.now ?? 0) }];
//   });
//   api.on("sex.ended", (_e, view) => {
//     if (view.data?.(ANNEX_START_KEY) === undefined)
//       return [];
//     return [{ op: "data", key: ANNEX_START_KEY, value: null }];
//   });
//   const checkAnnexCutoff = (view) => {
//     if (view.gameStat?.("sex_who") !== "quiet_evening")
//       return [];
//     if (view.data?.("maehwa:replay_run"))
//       return [];
//     const me = String(view.player || "hero");
//     if (!view.sexOf?.(me))
//       return [];
//     const startRaw = view.data?.(ANNEX_START_KEY);
//     const startMin = typeof startRaw === "number" ? startRaw : null;
//     const elapsed = startMin !== null ? Number(view.now ?? 0) - startMin : 0;
//     const hour = Number(view.time?.hour ?? 0);
//     const hitDuration = startMin !== null && elapsed >= ANNEX_MAX_MIN;
//     const hitTwoAm = hour >= 2 && hour < 6;
//     if (!hitDuration && !hitTwoAm)
//       return [];
//     const msg = hitDuration ? "어느새 한 시진(두 시간) 가까이 흘렀다. 더 지체하면 집안사람들의 눈에 띌 터라 아쉬움을 접고 몸을 일으켰다." : "어느새 새벽 두 시가 되었다. 더 지체하면 집안사람들의 눈에 띌 터라 아쉬움을 접고 몸을 일으켰다.";
//     return [
//       { op: "log", text: msg },
//       { op: "data", key: ANNEX_START_KEY, value: null },
//       { op: "sexphase", action: "end", entity: me }
//     ];
//   };
//   api.on("time.passed", (_e, view) => checkAnnexCutoff(view));
//   api.on("action.done", (_e, view) => checkAnnexCutoff(view));
//   api.on("event.ended", (e) => {
//     const id = String(e.id ?? e.event ?? "");
//     return id.includes("quiet_evening.rest") || id.includes("quiet_evening.jealous_") || id === REPLAY_EVENT || id.endsWith(":replay") ? [muteCmd(false), changhojiCmd(false), devVisibleCmd("auto")] : [];
//   });
//   api.on("game.loaded", () => [muteCmd(false), changhojiCmd(false), devVisibleCmd("auto")]);
//   api.on("game.started", () => [muteCmd(false), changhojiCmd(false), devVisibleCmd("auto")]);
// };

// 게임에서 불러오는 자료
HEngineMod({
  "format": 1,
  "manifest": {
    "id": "quiet_evening",
    "name": "자위 엿보기",
    "version": "1.1.0",
    "description": "현대·과거편 저녁 자유 시간에 열리는 작은 사건. 히로인의 애정 50 이상일 때 발생합니다.",
    "engine": "^2.1",
    "game": {
      "id": "maehwa",
      "version": "^1.0"
    }
  },
  "items": {
    "stats": {
      "quiet_evening_day": {
        "label": "문틈에 남은 불빛이 발생한 날",
        "world": true,
        "kind": "quantity",
        "min": 0,
        "max": 9999999,
        "initial": 0,
        "visible": "hidden"
      },
      "quiet_evening_count_present": {
        "label": "문틈에 남은 불빛 엿보기 누적 횟수 (현대)",
        "world": true,
        "kind": "quantity",
        "min": 0,
        "max": 999,
        "initial": 0,
        "visible": "hidden"
      },
      "quiet_evening_count_past": {
        "label": "문틈에 남은 불빛 엿보기 누적 횟수 (과거)",
        "world": true,
        "kind": "quantity",
        "min": 0,
        "max": 999,
        "initial": 0,
        "visible": "hidden"
      },
      "quiet_evening_nv_awake_seen": {
        "label": "수면간 각성 연동 대사를 이미 보았다",
        "world": true,
        "kind": "flag",
        "initial": false,
        "visible": "hidden"
      },
      "quiet_evening_nv_unaware_seen": {
        "label": "수면간 미인지 민감 연동 대사를 이미 보았다",
        "world": true,
        "kind": "flag",
        "initial": false,
        "visible": "hidden"
      },
      "quiet_evening_annex_morning": {
        "label": "어젯밤 과거 별채 성관계 여부 (다음 날 아침 묘사용)",
        "world": true,
        "kind": "flag",
        "values": [
          "none",
          "first",
          "again"
        ],
        "initial": "none",
        "visible": "hidden"
      }
    },
    "sex": {
      "quiet_evening_ask_insert": {
        "label": "더 깊이 안아도 될지 묻는다",
        "group": "fore",
        "visible": "game.sex_who == 'quiet_evening' and game.heroine_sex_past == 0",
        "random_start": false,
        "roles": {
          "him": 0,
          "her": 1
        },
        "next": [
          "kiss",
          "breast_massage",
          "fingering",
          "nipple_licking",
          "cunnilingus",
          "blowjob",
          "deepthroat",
          "sixty_nine",
          "titfuck",
          "breast_worship",
          "handjob",
          "clit_rub",
          "anal_fingering",
          "lap_dance",
          "thigh_job",
          "footjob",
          "missionary",
          "missionary_breasts",
          "legs_missionary",
          "arms_missionary",
          "anal_legs_up",
          "doggy",
          "prone_bone",
          "arms_doggy",
          "anal_doggy",
          "anal_prone",
          "side_leg_up",
          "side_legs_closed",
          "side_by_side",
          "anal_spoon",
          "cowgirl",
          "cowgirl_breasts",
          "reverse_cowgirl",
          "seated_face_to_face",
          "anal_reverse_cowgirl",
          "against_wall",
          "standing_one_leg",
          "standing_lifted",
          "standing_lifted_reverse"
        ],
        "text": "quiet_evening.annex.ask_insert",
        "texts": {
          "continue": "quiet_evening.annex.ask_insert",
          "slow": "quiet_evening.annex.ask_insert",
          "normal": "quiet_evening.annex.ask_insert",
          "fast": "quiet_evening.annex.ask_insert",
          "undress": "sex.undress"
        },
        "image": {
          "first": {
            "tags": "blush, looking at viewer, lying, on back",
            "negative": ""
          },
          "third": {
            "tags": "blush, looking at viewer, lying, on back",
            "negative": ""
          }
        }
      }
    },
    "sounds": {
      "sex.act.quiet_evening_ask_insert": {
        "tracks": []
      }
    },
    "events": {
      "quiet_evening.annex_visit": {
        "title": "열린 문고리, 호롱불 아래",
        "once": false,
        "h": true,
        "roles": {
          "girl": {
            "character": "heroine"
          }
        },
        "start": "knock",
        "nodes": {
          "knock": {
            "cast": "none",
            "text": "quiet_evening.annex.knock",
            "effects": [
              "sound_stop('quiet_evening_room')",
              "quiet_evening:changhoji_off()"
            ],
            "branch": [
              {
                "when": "girl.affection >= 65 or game.heroine_sex_past >= 1",
                "next": "check_night"
              },
              {
                "next": "refuse"
              }
            ]
          },
          "check_night": {
            "branch": [
              {
                "when": "time.day == game.free_day and time.hour < 21",
                "next": "wait_night"
              },
              {
                "next": "allow"
              }
            ]
          },
          "wait_night": {
            "minutes": "((21 - time.hour) * 60) - time.minute",
            "next": "allow"
          },
          "refuse": {
            "cast": "none",
            "speaker": "girl",
            "text": "quiet_evening.annex.refuse",
            "effects": [
              "quiet_evening:bgm_resume()",
              "move(actor, courtyard)"
            ],
            "end": true
          },
          "allow": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_annex_enter",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, disheveled, open clothes, sitting, futon, quilt, blush, sweat, looking at viewer, east asian architecture, indoors, oil lamp, dim lighting, night",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by a warm flickering oil lamp at night. {fn.heroine_past_girl()} sits on a traditional futon wearing her slightly disheveled {fn.heroine_past_outfit()}, cheeks flushed and faintly glistening with sweat, looking up quietly toward the doorway after unlatching the sliding door to let him in."
              }
            },
            "text": "quiet_evening.annex.enter",
            "effects": [
              "move(actor, annex)"
            ],
            "choices": [
              {
                "id": "embrace",
                "label": "quiet_evening.annex.c.embrace",
                "next": "start_sex"
              },
              {
                "id": "step_out",
                "label": "quiet_evening.annex.c.step_out",
                "next": "retreat"
              }
            ]
          },
          "start_sex": {
            "cast": "girl",
            "speaker": "girl",
            "text": "quiet_evening.annex.begin",
            "effects": [
              {
                "when": "game.heroine_sex_past >= 1",
                "do": [
                  "maehwa:heroine_sex_add(1)",
                  "game.quiet_evening_annex_morning = 'again'"
                ],
                "else": [
                  "game.quiet_evening_annex_morning = 'first'"
                ]
              },
              "girl.affection += 2",
              "girl.bond += 2",
              "game.sex_who = 'quiet_evening'",
              "sex_start('kiss', actor, girl)"
            ],
            "end": true
          },
          "retreat": {
            "cast": "none",
            "text": "quiet_evening.annex.retreat",
            "effects": [
              "quiet_evening:bgm_resume()",
              "move(actor, courtyard)"
            ],
            "end": true
          }
        }
      },
      "quiet_evening.annex_after": {
        "title": "호롱불이 사그라들기 전에",
        "once": false,
        "h": true,
        "roles": {
          "girl": {
            "character": "heroine"
          }
        },
        "start": "rest",
        "nodes": {
          "rest": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_annex_after",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, open clothes, disheveled, lying, futon, quilt, blush, sweat, half-closed eyes, looking at viewer, east asian architecture, indoors, oil lamp, dim lighting, night",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by a low flickering oil lamp late at night. {fn.heroine_past_girl()} lies on the futon with her {fn.heroine_past_outfit()} loosely draped over her flushed, sweat-dampened shoulders, catching her breath with soft half-closed eyes as she looks quietly toward him in the warm afterglow."
              }
            },
            "text": "quiet_evening.annex.after",
            "effects": [
              "game.sex_who = 'none'",
              "move(actor, courtyard)",
              "quiet_evening:bgm_resume()"
            ],
            "end": true
          }
        }
      },
      "quiet_evening.annex_morning": {
        "title": "이튿날 아침, 별채 마당",
        "once": false,
        "trigger": {
          "code": "maehwa:day_end_morning.register"
        },
        "roles": {
          "girl": {
            "character": "heroine"
          }
        },
        "start": "dawn",
        "nodes": {
          "dawn": {
            "effects": [
              "dress(girl, 'top')",
              "dress(girl, 'bottom')",
              "move(actor, courtyard)",
              "move(heroine, courtyard)"
            ],
            "minutes": "(((game.free_day + 1 - time.day) * 24 + (7 - time.hour)) * 60) + (30 - time.minute)",
            "branch": [
              {
                "when": "game.quiet_evening_annex_morning == 'first'",
                "next": "m_first"
              },
              {
                "next": "m_again"
              }
            ]
          },
          "m_first": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_annex_morning_first",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, standing, blush, shy, looking down, east asian architecture, courtyard, engawa, morning, sunlight, outdoors",
                "anima": "solo, 1girl, A serene Joseon-era traditional courtyard bathed in soft early morning sunlight. {fn.heroine_past_girl()}, wearing {fn.heroine_past_outfit()}, stands by the wooden veranda of the annex, her cheeks flushed rosy pink as she shyly glances over and lowers her gaze while holding her sleeve."
              }
            },
            "text": "quiet_evening.annex.morning.first",
            "effects": [
              "game.quiet_evening_annex_morning = 'none'"
            ],
            "end": true
          },
          "m_again": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_annex_morning_again",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, standing, light blush, light smile, looking at viewer, east asian architecture, courtyard, morning, sunlight, outdoors",
                "anima": "solo, 1girl, A peaceful Joseon-era traditional courtyard in crisp morning sunlight. {fn.heroine_past_girl()}, wearing {fn.heroine_past_outfit()}, pauses briefly along the stone path, casting a quiet warm glance with a faint blush and a subtle secret smile on her lips."
              }
            },
            "text": "quiet_evening.annex.morning.again",
            "effects": [
              "game.quiet_evening_annex_morning = 'none'"
            ],
            "end": true
          }
        }
      },
      "quiet_evening.rest": {
        "title": "문틈에 남은 불빛",
        "once": false,
        "trigger": {
          "code": "maehwa:free_time.register"
        },
        "roles": {
          "girl": {
            "character": "heroine"
          }
        },
        "start": "check",
        "nodes": {
          "check": {
            "branch": [
              {
                "when": "game.free == 'present' and game.sex_who == 'none' and time.hour >= 20 and time.hour < 23 and quiet_evening:adult() and girl.affection >= 50 and game.quiet_evening_day != time.day",
                "next": "draw"
              },
              {
                "when": "game.free == 'past' and game.sex_who == 'none' and time.hour >= 20 and time.hour < 23 and quiet_evening:adult() and girl.affection >= 50 and game.quiet_evening_day != time.day",
                "next": "draw_past"
              },
              {
                "next": "done"
              }
            ]
          },
          "draw": {
            "effects": [
              "game.quiet_evening_day = time.day"
            ],
            "next": "sound"
          },
          "draw_past": {
            "effects": [
              "game.quiet_evening_day = time.day"
            ],
            "next": "past_sound"
          },
          "sound": {
            "cast": "none",
            "text": "quiet_evening.sound",
            "effects": [
              "game.quiet_evening_count_present += 1",
              "quiet_evening:solo_dev()",
              "move(actor, living)",
              "move(heroine, her_room)",
              "quiet_evening:room_sound(0.25)"
            ],
            "choices": [
              {
                "id": "peek_room",
                "label": "quiet_evening.c.peek",
                "next": "glimpse"
              },
              {
                "id": "stay",
                "label": "quiet_evening.c.stay",
                "next": "leave"
              }
            ]
          },
          "glimpse": {
            "branch": [
              {
                "when": "game.quiet_evening_count_present <= 1",
                "next": "glimpse_t1"
              },
              {
                "when": "game.quiet_evening_count_present == 2",
                "next": "glimpse_t2"
              },
              {
                "when": "game.quiet_evening_count_present == 3",
                "next": "glimpse_t3"
              },
              {
                "next": "glimpse_t4"
              }
            ]
          },
          "glimpse_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_1_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, lying, on bed, pillow, blanket, masturbation, female masturbation, blush, sweat, closed eyes, parted lips, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, hand between legs, hand in pants, lying on side, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies on her side on her bed with soft sheets and pillow, still fully dressed in her {fn.heroine_outfit('home', 'auto')}, her left hand resting on her pillow while her right arm reaches down and her right hand slips deep inside the waistband of her pants directly between her thighs, deeply flushed cheeks, light beads of sweat on her neck and collarbone, softly parted lips, closed eyes, looking away, her head turned sideways toward her pillow with both eyes firmly closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.glimpse",
            "effects": [
              "maehwa:replay_unlock('mod.quiet_evening.normal_present', '1')",
              "go_to_door(actor, her_room)",
              "peek(actor, her_room)",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "watch_more",
                "label": "quiet_evening.c.watch_more",
                "next": "build"
              },
              {
                "id": "step_back",
                "label": "quiet_evening.c.step_back",
                "next": "away"
              }
            ]
          },
          "glimpse_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_1_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, shirt lift, clothes lift, breasts out, nipples, panties, hand in panties, lying, on bed, pillow, blanket, masturbation, female masturbation, blush, sweat, closed eyes, parted lips, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, breasts out, hand in panties, hand between legs, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies back on her bed with soft sheets and pillow wearing her {fn.heroine_outfit('home', 'auto')} shirt lift, clothes lift, with the front hem of her shirt pulled completely up above her chest exposing both bare breasts cleanly underneath and her pants lowered slightly showing her panties, her left hand gently cupping her bare breast while her right hand slips inside her panties between her thighs, deeply flushed cheeks, light beads of sweat on her neck and collarbone, softly parted lips, closed eyes, looking away, her head turned sideways toward her pillow with both eyes firmly closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.glimpse",
            "effects": [
              "maehwa:replay_unlock('mod.quiet_evening.normal_present', '2')",
              "go_to_door(actor, her_room)",
              "peek(actor, her_room)",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "watch_more",
                "label": "quiet_evening.c.watch_more",
                "next": "build"
              },
              {
                "id": "step_back",
                "label": "quiet_evening.c.step_back",
                "next": "away"
              }
            ]
          },
          "glimpse_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_1_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('inner')}, bra lift, panties aside, lying, on bed, pillow, blanket, masturbation, female masturbation, blush, sweat, closed eyes, parted lips, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, panties aside, hand between legs, fingering self, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies on her bed with soft sheets and pillow, wearing only {fn.heroine_outfit('inner')} with one strap slipped off her shoulder and the crotch fabric pulled aside to one side exposing her wet pussy, her left hand resting on her pillow while her right hand reaches down between her parted thighs, fingers touching her glistening pussy, deeply flushed cheeks, light beads of sweat on her neck and collarbone, softly parted lips, closed eyes, looking away, her head turned sideways toward her pillow with both eyes firmly closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.glimpse",
            "effects": [
              "maehwa:replay_unlock('mod.quiet_evening.normal_present', '3')",
              "go_to_door(actor, her_room)",
              "peek(actor, her_room)",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "watch_more",
                "label": "quiet_evening.c.watch_more",
                "next": "build"
              },
              {
                "id": "step_back",
                "label": "quiet_evening.c.step_back",
                "next": "away"
              }
            ]
          },
          "glimpse_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_1_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on bed, pillow, blanket, masturbation, female masturbation, blush, sweat, closed eyes, parted lips, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, completely nude, spread legs, hand between legs, fingering self, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies completely nude on her bed with soft sheets and pillow with the blanket kicked down to her feet and her legs parted, her left hand softly cupping her bare breast while her right hand rests directly between her thighs with slender fingers rubbing her glistening wet pussy, deeply flushed cheeks, light beads of sweat on her neck and collarbone, softly parted lips, closed eyes, looking away, her head turned sideways toward her pillow with both eyes firmly closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.glimpse",
            "effects": [
              "maehwa:replay_unlock('mod.quiet_evening.normal_present', '4')",
              "go_to_door(actor, her_room)",
              "peek(actor, her_room)",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "watch_more",
                "label": "quiet_evening.c.watch_more",
                "next": "build"
              },
              {
                "id": "step_back",
                "label": "quiet_evening.c.step_back",
                "next": "away"
              }
            ]
          },
          "build": {
            "branch": [
              {
                "when": "game.quiet_evening_count_present <= 1",
                "next": "build_t1"
              },
              {
                "when": "game.quiet_evening_count_present == 2",
                "next": "build_t2"
              },
              {
                "when": "game.quiet_evening_count_present == 3",
                "next": "build_t3"
              },
              {
                "next": "build_t4"
              }
            ]
          },
          "build_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_2_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, lying, on back, on bed, pillow, blanket, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, hand between legs, hand in pants, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies on her back on her bed with soft sheets and pillow, still wearing her {fn.heroine_outfit('home', 'auto')}, her left hand pressed over her mouth to muffle her voice while her right arm stretches down between her slightly parted thighs, right hand slipped deep inside her pajama pants moving urgently, heavily flushed cheeks, glistening sweat droplets on her neck and chest, trembling with heavy breathing and open mouth in stifled gasps, closed eyes, looking away, her face turned fully sideways against her pillow with both eyes tightly shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "watch_climax",
                "label": "quiet_evening.c.watch_climax",
                "next": "climax"
              },
              {
                "id": "step_back_late",
                "label": "quiet_evening.c.step_back_late",
                "next": "away"
              }
            ]
          },
          "build_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_2_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, shirt lift, clothes lift, breasts out, nipples, panties, hand in panties, lying, on back, on bed, pillow, blanket, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, breasts out, hand in panties, hand between legs, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies on her back on her bed with soft sheets and pillow wearing her {fn.heroine_outfit('home', 'auto')} shirt lift, clothes lift, (breasts out:1.3), (nipples:1.25), with her pajama shirt pulled all the way up above her collarbone leaving both bare breasts and erect pink nipples completely exposed and pants lowered to show her panties, her left hand pinching her flushed bare breast while her right hand slips deep inside her panties between her parted thighs, heavily flushed cheeks, glistening sweat droplets on her neck and chest, trembling with heavy breathing and open mouth in stifled gasps, closed eyes, looking away, her face turned fully sideways against her pillow with both eyes tightly shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "watch_climax",
                "label": "quiet_evening.c.watch_climax",
                "next": "climax"
              },
              {
                "id": "step_back_late",
                "label": "quiet_evening.c.step_back_late",
                "next": "away"
              }
            ]
          },
          "build_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_2_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('inner')}, bra lift, panties aside, lying, on back, on bed, pillow, blanket, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, bra lift, breasts out, panties aside, hand between legs, fingering self, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies on her back on her bed with soft sheets and pillow with knees bent and parted, wearing only {fn.heroine_outfit('inner')} with the bra lifted up high above her bare breasts exposing both breasts underneath and the damp panties pulled aside to one side exposing her glistening pussy, her left hand gripping the bedsheet beside her while her right hand moves urgently between her parted thighs, fingers glistening with moisture, heavily flushed cheeks, glistening sweat droplets on her neck and chest, trembling with heavy breathing and open mouth in stifled gasps, closed eyes, looking away, her face turned fully sideways against her pillow with both eyes tightly shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "watch_climax",
                "label": "quiet_evening.c.watch_climax",
                "next": "climax"
              },
              {
                "id": "step_back_late",
                "label": "quiet_evening.c.step_back_late",
                "next": "away"
              }
            ]
          },
          "build_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_2_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on back, on bed, pillow, blanket, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, {fn.heroine_girl()}, completely nude, female masturbation, spread legs, hand between legs, fingering self, pussy juice, lying on back. Close side-angle view inside a dimly lit modern night bedroom lit by a warm desk lamp, lying alone on her back on her bed with soft sheets and pillow with knees bent and legs spread wide, her left hand clutching the bedsheet beside her while her right hand presses directly between her thighs with fingers glistening with clear pussy juice, heavily flushed cheeks, glistening sweat droplets on her neck and chest, trembling with heavy breathing and open mouth in stifled gasps, closed eyes, looking away, her face turned fully sideways against her pillow with both eyes tightly shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "watch_climax",
                "label": "quiet_evening.c.watch_climax",
                "next": "climax"
              },
              {
                "id": "step_back_late",
                "label": "quiet_evening.c.step_back_late",
                "next": "away"
              }
            ]
          },
          "climax": {
            "branch": [
              {
                "when": "game.quiet_evening_count_present <= 1",
                "next": "climax_t1"
              },
              {
                "when": "game.quiet_evening_count_present == 2",
                "next": "climax_t2"
              },
              {
                "when": "game.quiet_evening_count_present == 3",
                "next": "climax_t3"
              },
              {
                "next": "climax_t4"
              }
            ]
          },
          "climax_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_3_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, lying, on back, on bed, pillow, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, orgasm, wet crotch, wet clothes, subtle arched back, hand between legs, hand in pants, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies on her back on her bed with soft sheets and pillow in a trembling silent climax with her shoulders pressed into her pillow, lower back softly arched and hips lifting slightly off the mattress, still dressed in her rumpled {fn.heroine_outfit('home', 'auto')} with a noticeable dark wet crotch stain soaking through her pajama pants between her thighs, her left hand clutching the bedsheet tightly while her right hand remains slipped deep inside her soaked pajama pants directly between her trembling thighs, crimson flushed cheeks, glistening tears at the corners of her eyes, mouth open in a silent breathless moan, skin shining with sweat droplets, closed eyes, looking away, her head tilted back and turned sideways into her pillow with both eyes squeezed shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "afterglow"
          },
          "climax_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_3_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, shirt lift, clothes lift, breasts out, nipples, panties, hand in panties, lying, on back, on bed, pillow, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, orgasm, breasts out, (wet panties:1.3), pussy juice, subtle arched back, hand in panties, hand between legs, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies on her back on her bed with soft sheets and pillow in a trembling silent climax with her shoulders pressed into her pillow, lower back softly arched and hips lifting slightly off the mattress, wearing her {fn.heroine_outfit('home', 'auto')} shirt lift, clothes lift, (breasts out:1.3), (nipples:1.25), with her pajama shirt pulled all the way up above her collarbone leaving both bare breasts and erect pink nipples completely exposed and her panties thoroughly soaked through with clear love juice leaking onto her inner thighs, her left hand clutching the bedsheet tightly while her right hand stays pressed deep inside her soaked panties between her trembling thighs, crimson flushed cheeks, glistening tears at the corners of her eyes, mouth open in a silent breathless moan, skin shining with sweat droplets, closed eyes, looking away, her head tilted back and turned sideways into her pillow with both eyes squeezed shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "afterglow"
          },
          "climax_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_3_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('inner')}, bra lift, panties aside, lying, on back, on bed, pillow, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, orgasm, (pussy juice:1.25), pussy juice trail, wet sheet, subtle arched back, bra lift, breasts out, panties aside, hand between legs, fingering self, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies on her back on her bed with soft sheets and pillow in a trembling silent climax with her shoulders pressed into her pillow, lower back softly arched and hips lifting gently off the mattress, wearing only {fn.heroine_outfit('inner')} with the bra lifted up high above her heaving bare breasts and the damp panties pulled aside exposing her glistening pussy, her left hand gripping the bedsheet tightly while her right hand stays pressed directly between her trembling parted thighs with glistening clear love juice trickling down her trembling inner thighs onto the damp the bedsheet beneath her, crimson flushed cheeks, glistening tears at the corners of her eyes, mouth open in a silent breathless moan, skin shining with sweat droplets, closed eyes, looking away, her head tilted back and turned sideways into her pillow with both eyes squeezed shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "afterglow"
          },
          "climax_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_3_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on back, on bed, pillow, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, orgasm, (pussy juice:1.25), pussy juice trail, wet sheet, subtle arched back, completely nude, spread legs, hand between legs, fingering self, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies completely nude on her back on her bed with soft sheets and pillow in an intense trembling climax with her shoulders pressed into her pillow, lower back softly arched and hips lifting gently off the mattress, knees bent and thighs trembling wide apart, her left hand clutching the bedsheet tightly while her right hand stays pressed directly between her thighs with glistening clear love juice trickling down her trembling inner thighs onto the damp the bedsheet beneath her, crimson flushed cheeks, glistening tears at the corners of her eyes, mouth open in a silent breathless moan, skin shining with sweat droplets, closed eyes, looking away, her head tilted back and turned sideways into her pillow with both eyes squeezed shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "afterglow"
          },
          "afterglow": {
            "branch": [
              {
                "when": "game.quiet_evening_count_present <= 1",
                "next": "afterglow_t1"
              },
              {
                "when": "game.quiet_evening_count_present == 2",
                "next": "afterglow_t2"
              },
              {
                "when": "game.quiet_evening_count_present == 3",
                "next": "afterglow_t3"
              },
              {
                "next": "afterglow_t4"
              }
            ]
          },
          "afterglow_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_4_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, lying, on side, on bed, pillow, blanket, disheveled, sweat, blush, half-closed eyes, parted lips, exhausted, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "lying on side, sweat, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies curled on her side on her bed with soft sheets and pillow after climax, still wearing her slightly rumpled {fn.heroine_outfit('home', 'auto')}, both hands withdrawn from her clothes to hug her pillow and pull the blanket up to her chin, lingering rosy flush and glistening sweat droplets across her cheeks, neck, and collarbone, damp strands of hair sticking to her brow, lips softly parted as she catches her breath, closed eyes, looking away, her face buried sideways against her pillow with eyes gently closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "away"
          },
          "afterglow_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_4_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, shirt lift, clothes lift, breasts out, nipples, panties, hand in panties, lying, on side, on bed, pillow, blanket, disheveled, sweat, blush, half-closed eyes, parted lips, exhausted, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "lying on side, sweat, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies curled on her side on her bed with soft sheets and pillow after climax, having pulled the top of her {fn.heroine_outfit('home', 'auto')} back down over her chest, pulling the blanket up around her shoulders and resting her flushed cheek against her pillow, lingering rosy flush and glistening sweat droplets across her cheeks, neck, and collarbone, damp strands of hair sticking to her brow, lips softly parted as she catches her breath, closed eyes, looking away, her face buried sideways against her pillow with eyes gently closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "away"
          },
          "afterglow_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_4_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('inner')}, bra lift, panties aside, lying, on side, on bed, pillow, blanket, disheveled, sweat, blush, half-closed eyes, parted lips, exhausted, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "lying on side, sweat, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies exhausted on her side on her bed with soft sheets and pillow after climax, wearing only her damp {fn.heroine_outfit('inner')}, with the blanket pulled up to her chest covering her lower body and her arms resting limp against her pillow, lingering rosy flush and glistening sweat droplets across her cheeks, neck, and collarbone, damp strands of hair sticking to her brow, lips softly parted as she catches her breath, closed eyes, looking away, her face buried sideways against her pillow with eyes gently closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "away"
          },
          "afterglow_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_4_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on side, on bed, pillow, blanket, disheveled, sweat, blush, half-closed eyes, parted lips, exhausted, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "lying on side, sweat, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies completely nude and exhausted on her side on her bed with soft sheets and pillow after climax, pulling the blanket up over her bare breasts and body while hugging her pillow with bare sweat-dampened shoulders exposed, lingering rosy flush and glistening sweat droplets across her cheeks, neck, and collarbone, damp strands of hair sticking to her brow, lips softly parted as she catches her breath, closed eyes, looking away, her face buried sideways against her pillow with eyes gently closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "away"
          },
          "away": {
            "cast": "none",
            "text": "quiet_evening.away",
            "effects": [
              "sound_stop('quiet_evening_room')",
              "quiet_evening:bgm_resume()",
              "peek_stop(actor)",
              "move(actor, living)"
            ],
            "next": "done"
          },
          "leave": {
            "cast": "none",
            "text": "quiet_evening.leave",
            "effects": [
              "sound_stop('quiet_evening_room')",
              "quiet_evening:bgm_resume()"
            ],
            "next": "done"
          },
          "past_sound": {
            "cast": "none",
            "text": "quiet_evening.past.sound",
            "effects": [
              "game.quiet_evening_count_past += 1",
              "quiet_evening:solo_dev()",
              "move(actor, courtyard)",
              "move(heroine, annex)",
              "quiet_evening:room_sound(0.25)"
            ],
            "choices": [
              {
                "id": "peek_annex",
                "label": "quiet_evening.past.c.peek",
                "next": "past_glimpse"
              },
              {
                "id": "stay_past",
                "label": "quiet_evening.past.c.stay",
                "next": "past_leave"
              }
            ]
          },
          "past_glimpse": {
            "branch": [
              {
                "when": "game.quiet_evening_count_past <= 1",
                "next": "past_glimpse_t1"
              },
              {
                "when": "game.quiet_evening_count_past == 2",
                "next": "past_glimpse_t2"
              },
              {
                "when": "game.quiet_evening_count_past == 3",
                "next": "past_glimpse_t3"
              },
              {
                "next": "past_glimpse_t4"
              }
            ]
          },
          "past_glimpse_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_1_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, lying, futon, quilt, masturbation, female masturbation, blush, sweat, closed eyes, parted lips, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, hand between legs, skirt lift, lying on side, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies on her side on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow, still fully dressed in her {fn.heroine_past_outfit()}, her left hand resting on the edge of the traditional silk quilt while her right arm reaches down and her right hand slips underneath her full white hanbok skirt between her thighs, deeply flushed cheeks, light beads of sweat on her neck and collarbone, softly parted lips, closed eyes, looking away, her head turned sideways toward the wooden pillow with both eyes firmly closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.glimpse",
            "effects": [
              "maehwa:replay_unlock('mod.quiet_evening.normal_past', '1')",
              "quiet_evening:changhoji_on()",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "past_watch_more",
                "label": "quiet_evening.past.c.watch_more",
                "next": "past_build"
              },
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back",
                "label": "quiet_evening.past.c.step_back",
                "next": "past_away"
              }
            ]
          },
          "past_glimpse_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_1_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, open clothes, breasts out, nipples, skirt lift, lying, futon, quilt, masturbation, female masturbation, blush, sweat, closed eyes, parted lips, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, hanbok, open clothes, breasts out, hand between legs, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow wearing her {fn.heroine_past_outfit()} with the white jeogori already bunched up high above her bare breasts and her long full white chima skirt covering her legs, her left hand gently cupping her bare breast while her right arm reaches underneath the white skirt directly between her thighs, deeply flushed cheeks, light beads of sweat on her neck and collarbone, softly parted lips, closed eyes, looking away, her head turned sideways toward the wooden pillow with both eyes firmly closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.glimpse",
            "effects": [
              "maehwa:replay_unlock('mod.quiet_evening.normal_past', '2')",
              "quiet_evening:changhoji_on()",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "past_watch_more",
                "label": "quiet_evening.past.c.watch_more",
                "next": "past_build"
              },
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back",
                "label": "quiet_evening.past.c.step_back",
                "next": "past_away"
              }
            ]
          },
          "past_glimpse_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_1_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit('inner')}, clothing aside, bare shoulders, lying, futon, quilt, masturbation, female masturbation, blush, sweat, closed eyes, parted lips, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, clothing aside, hand between legs, fingering self, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow, wearing only {fn.heroine_past_outfit('inner')} pulled aside between her thighs exposing her wet pussy, her left hand resting on the wooden pillow while her right hand reaches down between her parted thighs, fingers touching her glistening pussy, deeply flushed cheeks, light beads of sweat on her neck and collarbone, softly parted lips, closed eyes, looking away, her head turned sideways toward the wooden pillow with both eyes firmly closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.glimpse",
            "effects": [
              "maehwa:replay_unlock('mod.quiet_evening.normal_past', '3')",
              "quiet_evening:changhoji_on()",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "past_watch_more",
                "label": "quiet_evening.past.c.watch_more",
                "next": "past_build"
              },
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back",
                "label": "quiet_evening.past.c.step_back",
                "next": "past_away"
              }
            ]
          },
          "past_glimpse_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_1_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, futon, quilt, masturbation, female masturbation, blush, sweat, closed eyes, parted lips, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, completely nude, spread legs, hand between legs, fingering self, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies completely nude on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow with the traditional silk quilt kicked down to her feet and her legs parted, her left hand softly cupping her bare breast while her right hand rests directly between her thighs with slender fingers rubbing her glistening wet pussy, deeply flushed cheeks, light beads of sweat on her neck and collarbone, softly parted lips, closed eyes, looking away, her head turned sideways toward the wooden pillow with both eyes firmly closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.glimpse",
            "effects": [
              "maehwa:replay_unlock('mod.quiet_evening.normal_past', '4')",
              "quiet_evening:changhoji_on()",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "past_watch_more",
                "label": "quiet_evening.past.c.watch_more",
                "next": "past_build"
              },
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back",
                "label": "quiet_evening.past.c.step_back",
                "next": "past_away"
              }
            ]
          },
          "past_build": {
            "branch": [
              {
                "when": "game.quiet_evening_count_past <= 1",
                "next": "past_build_t1"
              },
              {
                "when": "game.quiet_evening_count_past == 2",
                "next": "past_build_t2"
              },
              {
                "when": "game.quiet_evening_count_past == 3",
                "next": "past_build_t3"
              },
              {
                "next": "past_build_t4"
              }
            ]
          },
          "past_build_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_2_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, lying, on back, futon, quilt, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, hand between legs, skirt lift, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies on her back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow, still wearing her {fn.heroine_past_outfit()}, her left hand pressed over her mouth to muffle her voice while her right arm stretches down between her slightly parted knees, right hand moving urgently underneath her white hanbok skirt, heavily flushed cheeks, glistening sweat droplets on her neck and chest, trembling with heavy breathing and open mouth in stifled gasps, closed eyes, looking away, her face turned fully sideways against the wooden pillow with both eyes tightly shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "past_watch_climax",
                "label": "quiet_evening.past.c.watch_climax",
                "next": "past_climax"
              },
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back_late",
                "label": "quiet_evening.past.c.step_back_late",
                "next": "past_away"
              }
            ]
          },
          "past_build_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_2_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, open clothes, breasts out, nipples, skirt lift, lying, on back, futon, quilt, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, hanbok, open clothes, breasts out, hand between legs, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies on her back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow wearing her {fn.heroine_past_outfit()} with the white jeogori bunched up high above her heaving bare breasts and her long full white chima skirt draped over her thighs, her left hand pinching her flushed bare breast while her right hand reaches deep underneath the white skirt moving urgently between her parted thighs, heavily flushed cheeks, glistening sweat droplets on her neck and chest, trembling with heavy breathing and open mouth in stifled gasps, closed eyes, looking away, her face turned fully sideways against the wooden pillow with both eyes tightly shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "past_watch_climax",
                "label": "quiet_evening.past.c.watch_climax",
                "next": "past_climax"
              },
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back_late",
                "label": "quiet_evening.past.c.step_back_late",
                "next": "past_away"
              }
            ]
          },
          "past_build_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_2_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit('inner')}, breasts out, clothing aside, bare shoulders, lying, on back, futon, quilt, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, breasts out, clothing aside, hand between legs, fingering self, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies on her back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow with knees bent and parted, wearing only her disheveled {fn.heroine_past_outfit('inner')} pulled down over her bare breasts and pulled aside between her thighs exposing her glistening pussy, her left hand gripping the silk futon sheet beside her while her right hand moves urgently between her parted thighs, fingers glistening with moisture, heavily flushed cheeks, glistening sweat droplets on her neck and chest, trembling with heavy breathing and open mouth in stifled gasps, closed eyes, looking away, her face turned fully sideways against the wooden pillow with both eyes tightly shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "past_watch_climax",
                "label": "quiet_evening.past.c.watch_climax",
                "next": "past_climax"
              },
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back_late",
                "label": "quiet_evening.past.c.step_back_late",
                "next": "past_away"
              }
            ]
          },
          "past_build_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_2_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on back, futon, quilt, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, {fn.heroine_past_girl()}, completely nude, female masturbation, spread legs, hand between legs, fingering self, pussy juice, lying on back. Close side-angle view inside a dimly lit Joseon-era wooden annex bedroom lit by a warm flickering oil lamp at night, lying alone on her back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow with knees bent and legs spread wide, her left hand clutching the silk futon sheet beside her while her right hand presses directly between her thighs with fingers glistening with clear pussy juice, heavily flushed cheeks, glistening sweat droplets on her neck and chest, trembling with heavy breathing and open mouth in stifled gasps, closed eyes, looking away, her face turned fully sideways against the wooden pillow with both eyes tightly shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "past_watch_climax",
                "label": "quiet_evening.past.c.watch_climax",
                "next": "past_climax"
              },
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back_late",
                "label": "quiet_evening.past.c.step_back_late",
                "next": "past_away"
              }
            ]
          },
          "past_climax": {
            "branch": [
              {
                "when": "game.quiet_evening_count_past <= 1",
                "next": "past_climax_t1"
              },
              {
                "when": "game.quiet_evening_count_past == 2",
                "next": "past_climax_t2"
              },
              {
                "when": "game.quiet_evening_count_past == 3",
                "next": "past_climax_t3"
              },
              {
                "next": "past_climax_t4"
              }
            ]
          },
          "past_climax_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_3_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, lying, on back, futon, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, orgasm, wet crotch, wet clothes, subtle arched back, hand between legs, skirt lift, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies on her back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow in a trembling silent climax with her shoulders pressed into the wooden pillow, lower back softly arched and hips lifting slightly off the floor futon, still dressed in her rumpled {fn.heroine_past_outfit()} with a noticeable dark wet spot soaking through the white skirt fabric between her thighs, her left hand clutching the silk futon sheet tightly while her right hand remains buried deep underneath her wet white skirt directly between her trembling thighs, crimson flushed cheeks, glistening tears at the corners of her eyes, mouth open in a silent breathless moan, skin shining with sweat droplets, closed eyes, looking away, her head tilted back and turned sideways into the wooden pillow with both eyes squeezed shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "past_afterglow"
          },
          "past_climax_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_3_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, open clothes, breasts out, nipples, skirt lift, lying, on back, futon, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, orgasm, hanbok, open clothes, breasts out, wet clothes, subtle arched back, hand between legs, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies on her back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow in a trembling silent climax with her shoulders pressed into the wooden pillow, lower back softly arched and hips lifting slightly off the futon, wearing her {fn.heroine_past_outfit()} with the jeogori bunched up above her heaving bare breasts and clear moisture soaking through her white skirt between her thighs, her left hand clutching the silk futon sheet tightly while her right hand stays buried underneath her skirt between her trembling thighs, crimson flushed cheeks, glistening tears at the corners of her eyes, mouth open in a silent breathless moan, skin shining with sweat droplets, closed eyes, looking away, her head tilted back and turned sideways into the wooden pillow with both eyes squeezed shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "past_afterglow"
          },
          "past_climax_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_3_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit('inner')}, breasts out, clothing aside, bare shoulders, lying, on back, futon, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, orgasm, (pussy juice:1.25), pussy juice trail, wet sheet, subtle arched back, breasts out, clothing aside, hand between legs, fingering self, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies on her back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow in a trembling silent climax with her shoulders pressed into the wooden pillow, lower back softly arched and hips lifting gently off the floor futon, wearing only her disheveled {fn.heroine_past_outfit('inner')} pulled down over her heaving bare breasts and pulled aside exposing her glistening pussy, her left hand gripping the silk futon sheet tightly while her right hand stays pressed directly between her trembling parted thighs with glistening clear love juice trickling down her trembling inner thighs onto the damp the silk futon sheet beneath her, crimson flushed cheeks, glistening tears at the corners of her eyes, mouth open in a silent breathless moan, skin shining with sweat droplets, closed eyes, looking away, her head tilted back and turned sideways into the wooden pillow with both eyes squeezed shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "past_afterglow"
          },
          "past_climax_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_3_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on back, futon, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, orgasm, (pussy juice:1.25), pussy juice trail, wet sheet, subtle arched back, completely nude, spread legs, hand between legs, fingering self, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies completely nude on her back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow in an intense trembling climax with her shoulders pressed into the wooden pillow, lower back softly arched and hips lifting gently off the floor futon, knees bent and thighs trembling wide apart, her left hand clutching the silk futon sheet tightly while her right hand stays pressed directly between her thighs with glistening clear love juice trickling down her trembling inner thighs onto the damp the silk futon sheet beneath her, crimson flushed cheeks, glistening tears at the corners of her eyes, mouth open in a silent breathless moan, skin shining with sweat droplets, closed eyes, looking away, her head tilted back and turned sideways into the wooden pillow with both eyes squeezed shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "past_afterglow"
          },
          "past_afterglow": {
            "branch": [
              {
                "when": "game.quiet_evening_count_past <= 1",
                "next": "past_afterglow_t1"
              },
              {
                "when": "game.quiet_evening_count_past == 2",
                "next": "past_afterglow_t2"
              },
              {
                "when": "game.quiet_evening_count_past == 3",
                "next": "past_afterglow_t3"
              },
              {
                "next": "past_afterglow_t4"
              }
            ]
          },
          "past_afterglow_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_4_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, lying, on side, futon, quilt, disheveled, sweat, blush, half-closed eyes, parted lips, exhausted, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "lying on side, sweat, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies curled on her side on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow after climax, still wearing her slightly rumpled {fn.heroine_past_outfit()}, both hands withdrawn from her clothes to hug the wooden pillow and pull the traditional silk quilt up to her chin, lingering rosy flush and glistening sweat droplets across her cheeks, neck, and collarbone, damp strands of hair sticking to her brow, lips softly parted as she catches her breath, closed eyes, looking away, her face buried sideways against the wooden pillow with eyes gently closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "choices": [
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back_after",
                "label": "quiet_evening.past.c.step_back_after",
                "next": "past_away"
              }
            ]
          },
          "past_afterglow_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_4_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, open clothes, breasts out, nipples, skirt lift, lying, on side, futon, quilt, disheveled, sweat, blush, half-closed eyes, parted lips, exhausted, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "lying on side, sweat, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies curled on her side on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow after climax, wearing {fn.heroine_past_outfit()} with the jeogori pulled back down over her chest, pulling the traditional silk quilt up around her shoulders and resting her flushed cheek against the wooden pillow, lingering rosy flush and glistening sweat droplets across her cheeks, neck, and collarbone, damp strands of hair sticking to her brow, lips softly parted as she catches her breath, closed eyes, looking away, her face buried sideways against the wooden pillow with eyes gently closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "choices": [
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back_after",
                "label": "quiet_evening.past.c.step_back_after",
                "next": "past_away"
              }
            ]
          },
          "past_afterglow_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_4_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit('inner')}, bare shoulders, lying, on side, futon, quilt, disheveled, sweat, blush, half-closed eyes, parted lips, exhausted, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "lying on side, sweat, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies exhausted on her side on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow after climax, wearing only her damp {fn.heroine_past_outfit('inner')}, with the traditional silk quilt pulled up to her chest covering her lower body and her arms resting limp against the wooden pillow, lingering rosy flush and glistening sweat droplets across her cheeks, neck, and collarbone, damp strands of hair sticking to her brow, lips softly parted as she catches her breath, closed eyes, looking away, her face buried sideways against the wooden pillow with eyes gently closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "choices": [
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back_after",
                "label": "quiet_evening.past.c.step_back_after",
                "next": "past_away"
              }
            ]
          },
          "past_afterglow_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_4_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on side, futon, quilt, disheveled, sweat, blush, half-closed eyes, parted lips, exhausted, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "lying on side, sweat, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies completely nude and exhausted on her side on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow after climax, pulling the traditional silk quilt up over her bare breasts and body while hugging the wooden pillow with bare sweat-dampened shoulders exposed, lingering rosy flush and glistening sweat droplets across her cheeks, neck, and collarbone, damp strands of hair sticking to her brow, lips softly parted as she catches her breath, closed eyes, looking away, her face buried sideways against the wooden pillow with eyes gently closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "choices": [
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back_after",
                "label": "quiet_evening.past.c.step_back_after",
                "next": "past_away"
              }
            ]
          },
          "past_away": {
            "cast": "none",
            "text": "quiet_evening.past.away",
            "effects": [
              "sound_stop('quiet_evening_room')",
              "quiet_evening:bgm_resume()",
              "quiet_evening:changhoji_off()",
              "move(actor, courtyard)"
            ],
            "next": "done"
          },
          "past_leave": {
            "cast": "none",
            "text": "quiet_evening.past.leave",
            "effects": [
              "sound_stop('quiet_evening_room')",
              "quiet_evening:bgm_resume()",
              "quiet_evening:changhoji_off()"
            ],
            "next": "done"
          },
          "past_enter_visit": {
            "call": {
              "event": "quiet_evening.annex_visit"
            },
            "next": "done"
          },
          "done": {
            "end": true
          }
        }
      },
      "quiet_evening.jealous_present": {
        "title": "늦은 귀가, 문틈 너머의 열기",
        "once": false,
        "roles": {
          "girl": {
            "character": "heroine"
          }
        },
        "start": "check",
        "nodes": {
          "check": {
            "branch": [
              {
                "when": "game.free == 'present' and game.sex_who == 'none' and quiet_evening:adult() and girl.affection >= 50",
                "next": "sound"
              },
              {
                "next": "done"
              }
            ]
          },
          "sound": {
            "cast": "none",
            "text": "quiet_evening.jp.sound",
            "effects": [
              "game.quiet_evening_count_present += 1",
              "quiet_evening:solo_dev()",
              "move(actor, living)",
              "move(heroine, her_room)",
              "quiet_evening:room_sound(0.25)"
            ],
            "choices": [
              {
                "id": "peek_jealous_room",
                "label": "quiet_evening.jp.c.peek",
                "next": "glimpse"
              },
              {
                "id": "stay_jealous_present",
                "label": "quiet_evening.jp.c.stay",
                "next": "leave"
              }
            ]
          },
          "glimpse": {
            "branch": [
              {
                "when": "game.quiet_evening_count_present <= 1",
                "next": "glimpse_t1"
              },
              {
                "when": "game.quiet_evening_count_present == 2",
                "next": "glimpse_t2"
              },
              {
                "when": "game.quiet_evening_count_present == 3",
                "next": "glimpse_t3"
              },
              {
                "next": "glimpse_t4"
              }
            ]
          },
          "glimpse_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_1_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, lying, on bed, pillow, blanket, masturbation, female masturbation, blush, sweat, tears, biting own lip, closed eyes, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, hand between legs, hand in pants, lying on side, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies on her side on her bed with soft sheets and pillow, still fully dressed in her {fn.heroine_outfit('home', 'auto')}, her left hand resting on her pillow while her right arm reaches down and her right hand slips deep inside the waistband of her pants directly between her thighs, tears welling in her reddened eyes, biting her lower lip in jealous sorrow, deeply flushed cheeks and beads of sweat on her neck, closed eyes, looking away, her head turned sideways toward her pillow with both eyes firmly closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.glimpse",
            "effects": [
              "maehwa:replay_unlock('mod.quiet_evening.jealous_present', '1')",
              "go_to_door(actor, her_room)",
              "peek(actor, her_room)",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "watch_more",
                "label": "quiet_evening.jp.c.watch_more",
                "next": "build"
              },
              {
                "id": "step_back",
                "label": "quiet_evening.jp.c.step_back",
                "next": "away"
              }
            ]
          },
          "glimpse_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_1_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, shirt lift, clothes lift, breasts out, nipples, panties, hand in panties, lying, on bed, pillow, blanket, masturbation, female masturbation, blush, sweat, tears, biting own lip, closed eyes, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, breasts out, hand in panties, hand between legs, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies back on her bed with soft sheets and pillow wearing her {fn.heroine_outfit('home', 'auto')} shirt lift, clothes lift, with the front hem of her shirt pulled completely up above her chest exposing both bare breasts cleanly underneath and her pants lowered slightly showing her panties, her left hand gently cupping her bare breast while her right hand slips inside her panties between her thighs, tears welling in her reddened eyes, biting her lower lip in jealous sorrow, deeply flushed cheeks and beads of sweat on her neck, closed eyes, looking away, her head turned sideways toward her pillow with both eyes firmly closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.glimpse",
            "effects": [
              "maehwa:replay_unlock('mod.quiet_evening.jealous_present', '2')",
              "go_to_door(actor, her_room)",
              "peek(actor, her_room)",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "watch_more",
                "label": "quiet_evening.jp.c.watch_more",
                "next": "build"
              },
              {
                "id": "step_back",
                "label": "quiet_evening.jp.c.step_back",
                "next": "away"
              }
            ]
          },
          "glimpse_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_1_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('inner')}, bra lift, panties aside, lying, on bed, pillow, blanket, masturbation, female masturbation, blush, sweat, tears, biting own lip, closed eyes, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, panties aside, hand between legs, fingering self, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies on her bed with soft sheets and pillow, wearing only {fn.heroine_outfit('inner')} with one strap slipped off her shoulder and the crotch fabric pulled aside to one side exposing her wet pussy, her left hand resting on her pillow while her right hand reaches down between her parted thighs, fingers touching her glistening pussy, tears welling in her reddened eyes, biting her lower lip in jealous sorrow, deeply flushed cheeks and beads of sweat on her neck, closed eyes, looking away, her head turned sideways toward her pillow with both eyes firmly closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.glimpse",
            "effects": [
              "maehwa:replay_unlock('mod.quiet_evening.jealous_present', '3')",
              "go_to_door(actor, her_room)",
              "peek(actor, her_room)",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "watch_more",
                "label": "quiet_evening.jp.c.watch_more",
                "next": "build"
              },
              {
                "id": "step_back",
                "label": "quiet_evening.jp.c.step_back",
                "next": "away"
              }
            ]
          },
          "glimpse_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_1_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on bed, pillow, blanket, masturbation, female masturbation, blush, sweat, tears, biting own lip, closed eyes, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, completely nude, spread legs, hand between legs, fingering self, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies completely nude on her bed with soft sheets and pillow with the blanket kicked down to her feet and her legs parted, her left hand softly cupping her bare breast while her right hand rests directly between her thighs with slender fingers rubbing her glistening wet pussy, tears welling in her reddened eyes, biting her lower lip in jealous sorrow, deeply flushed cheeks and beads of sweat on her neck, closed eyes, looking away, her head turned sideways toward her pillow with both eyes firmly closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.glimpse",
            "effects": [
              "maehwa:replay_unlock('mod.quiet_evening.jealous_present', '4')",
              "go_to_door(actor, her_room)",
              "peek(actor, her_room)",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "watch_more",
                "label": "quiet_evening.jp.c.watch_more",
                "next": "build"
              },
              {
                "id": "step_back",
                "label": "quiet_evening.jp.c.step_back",
                "next": "away"
              }
            ]
          },
          "build": {
            "branch": [
              {
                "when": "game.quiet_evening_count_present <= 1",
                "next": "build_t1"
              },
              {
                "when": "game.quiet_evening_count_present == 2",
                "next": "build_t2"
              },
              {
                "when": "game.quiet_evening_count_present == 3",
                "next": "build_t3"
              },
              {
                "next": "build_t4"
              }
            ]
          },
          "build_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_2_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, lying, on back, on bed, pillow, blanket, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, hand between legs, hand in pants, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies on her back on her bed with soft sheets and pillow, still wearing her {fn.heroine_outfit('home', 'auto')}, her left hand pressed over her mouth to muffle her voice while her right arm stretches down between her slightly parted thighs, right hand slipped deep inside her pajama pants moving urgently, tears streaming down her deeply flushed cheeks, furrowed brows, gasping and sobbing silently with open mouth, glistening sweat on her neck and collarbone, closed eyes, looking away, her face turned fully sideways against her pillow with both eyes tightly shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "watch_climax",
                "label": "quiet_evening.jp.c.watch_climax",
                "next": "climax"
              },
              {
                "id": "step_back_late",
                "label": "quiet_evening.jp.c.step_back_late",
                "next": "away"
              }
            ]
          },
          "build_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_2_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, shirt lift, clothes lift, breasts out, nipples, panties, hand in panties, lying, on back, on bed, pillow, blanket, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, breasts out, hand in panties, hand between legs, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies on her back on her bed with soft sheets and pillow wearing her {fn.heroine_outfit('home', 'auto')} shirt lift, clothes lift, (breasts out:1.3), (nipples:1.25), with her pajama shirt pulled all the way up above her collarbone leaving both bare breasts and erect pink nipples completely exposed and pants lowered to show her panties, her left hand pinching her flushed bare breast while her right hand slips deep inside her panties between her parted thighs, tears streaming down her deeply flushed cheeks, furrowed brows, gasping and sobbing silently with open mouth, glistening sweat on her neck and collarbone, closed eyes, looking away, her face turned fully sideways against her pillow with both eyes tightly shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "watch_climax",
                "label": "quiet_evening.jp.c.watch_climax",
                "next": "climax"
              },
              {
                "id": "step_back_late",
                "label": "quiet_evening.jp.c.step_back_late",
                "next": "away"
              }
            ]
          },
          "build_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_2_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('inner')}, bra lift, panties aside, lying, on back, on bed, pillow, blanket, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, bra lift, breasts out, panties aside, hand between legs, fingering self, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies on her back on her bed with soft sheets and pillow with knees bent and parted, wearing only {fn.heroine_outfit('inner')} with the bra lifted up high above her bare breasts exposing both breasts underneath and the damp panties pulled aside to one side exposing her glistening pussy, her left hand gripping the bedsheet beside her while her right hand moves urgently between her parted thighs, fingers glistening with moisture, tears streaming down her deeply flushed cheeks, furrowed brows, gasping and sobbing silently with open mouth, glistening sweat on her neck and collarbone, closed eyes, looking away, her face turned fully sideways against her pillow with both eyes tightly shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "watch_climax",
                "label": "quiet_evening.jp.c.watch_climax",
                "next": "climax"
              },
              {
                "id": "step_back_late",
                "label": "quiet_evening.jp.c.step_back_late",
                "next": "away"
              }
            ]
          },
          "build_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_2_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on back, on bed, pillow, blanket, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, {fn.heroine_girl()}, completely nude, female masturbation, spread legs, hand between legs, fingering self, pussy juice, lying on back. Close side-angle view inside a dimly lit modern night bedroom lit by a warm desk lamp, lying alone on her back on her bed with soft sheets and pillow with knees bent and legs spread wide, her left hand clutching the bedsheet beside her while her right hand presses directly between her thighs with fingers glistening with clear pussy juice, tears streaming down her deeply flushed cheeks, furrowed brows, gasping and sobbing silently with open mouth, glistening sweat on her neck and collarbone, closed eyes, looking away, her face turned fully sideways against her pillow with both eyes tightly shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "watch_climax",
                "label": "quiet_evening.jp.c.watch_climax",
                "next": "climax"
              },
              {
                "id": "step_back_late",
                "label": "quiet_evening.jp.c.step_back_late",
                "next": "away"
              }
            ]
          },
          "climax": {
            "branch": [
              {
                "when": "game.quiet_evening_count_present <= 1",
                "next": "climax_t1"
              },
              {
                "when": "game.quiet_evening_count_present == 2",
                "next": "climax_t2"
              },
              {
                "when": "game.quiet_evening_count_present == 3",
                "next": "climax_t3"
              },
              {
                "next": "climax_t4"
              }
            ]
          },
          "climax_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_3_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, lying, on back, on bed, pillow, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, crying, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, orgasm, wet crotch, wet clothes, subtle arched back, hand between legs, hand in pants, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies on her back on her bed with soft sheets and pillow in a trembling silent climax with her shoulders pressed into her pillow, lower back softly arched and hips lifting slightly off the mattress, still dressed in her rumpled {fn.heroine_outfit('home', 'auto')} with a noticeable dark wet crotch stain soaking through her pajama pants between her thighs, her left hand clutching the bedsheet tightly while her right hand remains slipped deep inside her soaked pajama pants directly between her trembling thighs, tears spilling down her crimson flushed face, mouth open in a stifled tearful moan, skin shining with sweat droplets, closed eyes, looking away, her head tilted back and turned sideways into her pillow with both eyes squeezed shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "afterglow"
          },
          "climax_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_3_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, shirt lift, clothes lift, breasts out, nipples, panties, hand in panties, lying, on back, on bed, pillow, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, crying, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, orgasm, breasts out, (wet panties:1.3), pussy juice, subtle arched back, hand in panties, hand between legs, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies on her back on her bed with soft sheets and pillow in a trembling silent climax with her shoulders pressed into her pillow, lower back softly arched and hips lifting slightly off the mattress, wearing her {fn.heroine_outfit('home', 'auto')} shirt lift, clothes lift, (breasts out:1.3), (nipples:1.25), with her pajama shirt pulled all the way up above her collarbone leaving both bare breasts and erect pink nipples completely exposed and her panties thoroughly soaked through with clear love juice leaking onto her inner thighs, her left hand clutching the bedsheet tightly while her right hand stays pressed deep inside her soaked panties between her trembling thighs, tears spilling down her crimson flushed face, mouth open in a stifled tearful moan, skin shining with sweat droplets, closed eyes, looking away, her head tilted back and turned sideways into her pillow with both eyes squeezed shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "afterglow"
          },
          "climax_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_3_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('inner')}, bra lift, panties aside, lying, on back, on bed, pillow, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, crying, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, orgasm, (pussy juice:1.25), pussy juice trail, wet sheet, subtle arched back, bra lift, breasts out, panties aside, hand between legs, fingering self, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies on her back on her bed with soft sheets and pillow in a trembling silent climax with her shoulders pressed into her pillow, lower back softly arched and hips lifting gently off the mattress, wearing only {fn.heroine_outfit('inner')} with the bra lifted up high above her heaving bare breasts and the damp panties pulled aside exposing her glistening pussy, her left hand gripping the bedsheet tightly while her right hand stays pressed directly between her trembling parted thighs with glistening clear love juice trickling down her trembling inner thighs onto the damp the bedsheet beneath her, tears spilling down her crimson flushed face, mouth open in a stifled tearful moan, skin shining with sweat droplets, closed eyes, looking away, her head tilted back and turned sideways into her pillow with both eyes squeezed shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "afterglow"
          },
          "climax_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_3_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on back, on bed, pillow, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, crying, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, orgasm, (pussy juice:1.25), pussy juice trail, wet sheet, subtle arched back, completely nude, spread legs, hand between legs, fingering self, lying on back, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies completely nude on her back on her bed with soft sheets and pillow in an intense trembling climax with her shoulders pressed into her pillow, lower back softly arched and hips lifting gently off the mattress, knees bent and thighs trembling wide apart, her left hand clutching the bedsheet tightly while her right hand stays pressed directly between her thighs with glistening clear love juice trickling down her trembling inner thighs onto the damp the bedsheet beneath her, tears spilling down her crimson flushed face, mouth open in a stifled tearful moan, skin shining with sweat droplets, closed eyes, looking away, her head tilted back and turned sideways into her pillow with both eyes squeezed shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "afterglow"
          },
          "afterglow": {
            "branch": [
              {
                "when": "game.quiet_evening_count_present <= 1",
                "next": "afterglow_t1"
              },
              {
                "when": "game.quiet_evening_count_present == 2",
                "next": "afterglow_t2"
              },
              {
                "when": "game.quiet_evening_count_present == 3",
                "next": "afterglow_t3"
              },
              {
                "next": "afterglow_t4"
              }
            ]
          },
          "afterglow_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_4_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, lying, on side, on bed, pillow, blanket, disheveled, sweat, blush, tears, half-closed eyes, parted lips, exhausted, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "lying on side, sweat, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies curled on her side on her bed with soft sheets and pillow after climax, still wearing her slightly rumpled {fn.heroine_outfit('home', 'auto')}, both hands withdrawn from her clothes to hug her pillow and pull the blanket up to her chin, tears, crying, glistening teardrops welling at the corners of her closed eyes and rolling down her deeply flushed cheeks onto the pillow, sweat droplets on her neck and collarbone, damp hair clinging to her brow, lips softly parted in exhausted melancholy, closed eyes, looking away, her face buried sideways against her pillow with eyes gently closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "away"
          },
          "afterglow_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_4_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, shirt lift, clothes lift, breasts out, nipples, panties, hand in panties, lying, on side, on bed, pillow, blanket, disheveled, sweat, blush, tears, half-closed eyes, parted lips, exhausted, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "lying on side, sweat, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies curled on her side on her bed with soft sheets and pillow after climax, having pulled the top of her {fn.heroine_outfit('home', 'auto')} back down over her chest, pulling the blanket up around her shoulders and resting her flushed cheek against her pillow, tears, crying, glistening teardrops welling at the corners of her closed eyes and rolling down her deeply flushed cheeks onto the pillow, sweat droplets on her neck and collarbone, damp hair clinging to her brow, lips softly parted in exhausted melancholy, closed eyes, looking away, her face buried sideways against her pillow with eyes gently closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "away"
          },
          "afterglow_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_4_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('inner')}, bra lift, panties aside, lying, on side, on bed, pillow, blanket, disheveled, sweat, blush, tears, half-closed eyes, parted lips, exhausted, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "lying on side, sweat, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies exhausted on her side on her bed with soft sheets and pillow after climax, wearing only her damp {fn.heroine_outfit('inner')}, with the blanket pulled up to her chest covering her lower body and her arms resting limp against her pillow, tears, crying, glistening teardrops welling at the corners of her closed eyes and rolling down her deeply flushed cheeks onto the pillow, sweat droplets on her neck and collarbone, damp hair clinging to her brow, lips softly parted in exhausted melancholy, closed eyes, looking away, her face buried sideways against her pillow with eyes gently closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "away"
          },
          "afterglow_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_4_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on side, on bed, pillow, blanket, disheveled, sweat, blush, tears, half-closed eyes, parted lips, exhausted, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "lying on side, sweat, Side-angle view inside a dimly lit modern night bedroom illuminated by a warm desk lamp. Only one girl, {fn.heroine_girl()}, lies completely nude and exhausted on her side on her bed with soft sheets and pillow after climax, pulling the blanket up over her bare breasts and body while hugging her pillow with bare sweat-dampened shoulders exposed, tears, crying, glistening teardrops welling at the corners of her closed eyes and rolling down her deeply flushed cheeks onto the pillow, sweat droplets on her neck and collarbone, damp hair clinging to her brow, lips softly parted in exhausted melancholy, closed eyes, looking away, her face buried sideways against her pillow with eyes gently closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "away"
          },
          "away": {
            "cast": "none",
            "text": "quiet_evening.jp.away",
            "effects": [
              "sound_stop('quiet_evening_room')",
              "quiet_evening:bgm_resume()",
              "peek_stop(actor)",
              "move(actor, living)"
            ],
            "next": "done"
          },
          "leave": {
            "cast": "none",
            "text": "quiet_evening.jp.leave",
            "effects": [
              "sound_stop('quiet_evening_room')",
              "quiet_evening:bgm_resume()"
            ],
            "next": "done"
          },
          "done": {
            "end": true
          }
        }
      },
      "quiet_evening.jealous_past": {
        "title": "안채의 여운, 별채의 눈물",
        "once": false,
        "roles": {
          "girl": {
            "character": "heroine"
          }
        },
        "start": "check",
        "nodes": {
          "check": {
            "branch": [
              {
                "when": "game.free == 'past' and game.sex_who == 'none' and quiet_evening:adult() and girl.affection >= 50",
                "next": "past_sound"
              },
              {
                "next": "done"
              }
            ]
          },
          "past_sound": {
            "cast": "none",
            "text": "quiet_evening.jkp.sound",
            "effects": [
              "game.quiet_evening_count_past += 1",
              "quiet_evening:solo_dev()",
              "move(actor, courtyard)",
              "move(heroine, annex)",
              "quiet_evening:room_sound(0.25)"
            ],
            "choices": [
              {
                "id": "peek_jealous_annex",
                "label": "quiet_evening.jkp.c.peek",
                "next": "past_glimpse"
              },
              {
                "id": "stay_jealous_past",
                "label": "quiet_evening.jkp.c.stay",
                "next": "past_leave"
              }
            ]
          },
          "past_glimpse": {
            "branch": [
              {
                "when": "game.quiet_evening_count_past <= 1",
                "next": "past_glimpse_t1"
              },
              {
                "when": "game.quiet_evening_count_past == 2",
                "next": "past_glimpse_t2"
              },
              {
                "when": "game.quiet_evening_count_past == 3",
                "next": "past_glimpse_t3"
              },
              {
                "next": "past_glimpse_t4"
              }
            ]
          },
          "past_glimpse_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_1_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, lying, futon, quilt, masturbation, female masturbation, blush, sweat, tears, biting own lip, closed eyes, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, hand between legs, skirt lift, lying on side, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies on her side on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow, still fully dressed in her {fn.heroine_past_outfit()}, her left hand resting on the edge of the traditional silk quilt while her right arm reaches down and her right hand slips underneath her full white hanbok skirt between her thighs, tears welling in her reddened eyes, biting her lower lip in jealous sorrow, deeply flushed cheeks and beads of sweat on her neck, closed eyes, looking away, her head turned sideways toward the wooden pillow with both eyes firmly closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.glimpse",
            "effects": [
              "maehwa:replay_unlock('mod.quiet_evening.jealous_past', '1')",
              "quiet_evening:changhoji_on()",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "past_watch_more",
                "label": "quiet_evening.jkp.c.watch_more",
                "next": "past_build"
              },
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back",
                "label": "quiet_evening.jkp.c.step_back",
                "next": "past_away"
              }
            ]
          },
          "past_glimpse_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_1_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, open clothes, breasts out, nipples, skirt lift, lying, futon, quilt, masturbation, female masturbation, blush, sweat, tears, biting own lip, closed eyes, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, hanbok, open clothes, breasts out, hand between legs, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow wearing her {fn.heroine_past_outfit()} with the white jeogori already bunched up high above her bare breasts and her long full white chima skirt covering her legs, her left hand gently cupping her bare breast while her right arm reaches underneath the white skirt directly between her thighs, tears welling in her reddened eyes, biting her lower lip in jealous sorrow, deeply flushed cheeks and beads of sweat on her neck, closed eyes, looking away, her head turned sideways toward the wooden pillow with both eyes firmly closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.glimpse",
            "effects": [
              "maehwa:replay_unlock('mod.quiet_evening.jealous_past', '2')",
              "quiet_evening:changhoji_on()",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "past_watch_more",
                "label": "quiet_evening.jkp.c.watch_more",
                "next": "past_build"
              },
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back",
                "label": "quiet_evening.jkp.c.step_back",
                "next": "past_away"
              }
            ]
          },
          "past_glimpse_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_1_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit('inner')}, clothing aside, bare shoulders, lying, futon, quilt, masturbation, female masturbation, blush, sweat, tears, biting own lip, closed eyes, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, clothing aside, hand between legs, fingering self, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow, wearing only {fn.heroine_past_outfit('inner')} pulled aside between her thighs exposing her wet pussy, her left hand resting on the wooden pillow while her right hand reaches down between her parted thighs, fingers touching her glistening pussy, tears welling in her reddened eyes, biting her lower lip in jealous sorrow, deeply flushed cheeks and beads of sweat on her neck, closed eyes, looking away, her head turned sideways toward the wooden pillow with both eyes firmly closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.glimpse",
            "effects": [
              "maehwa:replay_unlock('mod.quiet_evening.jealous_past', '3')",
              "quiet_evening:changhoji_on()",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "past_watch_more",
                "label": "quiet_evening.jkp.c.watch_more",
                "next": "past_build"
              },
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back",
                "label": "quiet_evening.jkp.c.step_back",
                "next": "past_away"
              }
            ]
          },
          "past_glimpse_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_1_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, futon, quilt, masturbation, female masturbation, blush, sweat, tears, biting own lip, closed eyes, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, completely nude, spread legs, hand between legs, fingering self, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies completely nude on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow with the traditional silk quilt kicked down to her feet and her legs parted, her left hand softly cupping her bare breast while her right hand rests directly between her thighs with slender fingers rubbing her glistening wet pussy, tears welling in her reddened eyes, biting her lower lip in jealous sorrow, deeply flushed cheeks and beads of sweat on her neck, closed eyes, looking away, her head turned sideways toward the wooden pillow with both eyes firmly closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.glimpse",
            "effects": [
              "maehwa:replay_unlock('mod.quiet_evening.jealous_past', '4')",
              "quiet_evening:changhoji_on()",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "past_watch_more",
                "label": "quiet_evening.jkp.c.watch_more",
                "next": "past_build"
              },
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back",
                "label": "quiet_evening.jkp.c.step_back",
                "next": "past_away"
              }
            ]
          },
          "past_build": {
            "branch": [
              {
                "when": "game.quiet_evening_count_past <= 1",
                "next": "past_build_t1"
              },
              {
                "when": "game.quiet_evening_count_past == 2",
                "next": "past_build_t2"
              },
              {
                "when": "game.quiet_evening_count_past == 3",
                "next": "past_build_t3"
              },
              {
                "next": "past_build_t4"
              }
            ]
          },
          "past_build_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_2_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, lying, on back, futon, quilt, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, hand between legs, skirt lift, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies on her back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow, still wearing her {fn.heroine_past_outfit()}, her left hand pressed over her mouth to muffle her voice while her right arm stretches down between her slightly parted knees, right hand moving urgently underneath her white hanbok skirt, tears streaming down her deeply flushed cheeks, furrowed brows, gasping and sobbing silently with open mouth, glistening sweat on her neck and collarbone, closed eyes, looking away, her face turned fully sideways against the wooden pillow with both eyes tightly shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "past_watch_climax",
                "label": "quiet_evening.jkp.c.watch_climax",
                "next": "past_climax"
              },
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back_late",
                "label": "quiet_evening.jkp.c.step_back_late",
                "next": "past_away"
              }
            ]
          },
          "past_build_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_2_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, open clothes, breasts out, nipples, skirt lift, lying, on back, futon, quilt, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, hanbok, open clothes, breasts out, hand between legs, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies on her back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow wearing her {fn.heroine_past_outfit()} with the white jeogori bunched up high above her heaving bare breasts and her long full white chima skirt draped over her thighs, her left hand pinching her flushed bare breast while her right hand reaches deep underneath the white skirt moving urgently between her parted thighs, tears streaming down her deeply flushed cheeks, furrowed brows, gasping and sobbing silently with open mouth, glistening sweat on her neck and collarbone, closed eyes, looking away, her face turned fully sideways against the wooden pillow with both eyes tightly shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "past_watch_climax",
                "label": "quiet_evening.jkp.c.watch_climax",
                "next": "past_climax"
              },
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back_late",
                "label": "quiet_evening.jkp.c.step_back_late",
                "next": "past_away"
              }
            ]
          },
          "past_build_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_2_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit('inner')}, breasts out, clothing aside, bare shoulders, lying, on back, futon, quilt, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, breasts out, clothing aside, hand between legs, fingering self, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies on her back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow with knees bent and parted, wearing only her disheveled {fn.heroine_past_outfit('inner')} pulled down over her bare breasts and pulled aside between her thighs exposing her glistening pussy, her left hand gripping the silk futon sheet beside her while her right hand moves urgently between her parted thighs, fingers glistening with moisture, tears streaming down her deeply flushed cheeks, furrowed brows, gasping and sobbing silently with open mouth, glistening sweat on her neck and collarbone, closed eyes, looking away, her face turned fully sideways against the wooden pillow with both eyes tightly shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "past_watch_climax",
                "label": "quiet_evening.jkp.c.watch_climax",
                "next": "past_climax"
              },
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back_late",
                "label": "quiet_evening.jkp.c.step_back_late",
                "next": "past_away"
              }
            ]
          },
          "past_build_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_2_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on back, futon, quilt, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, {fn.heroine_past_girl()}, completely nude, female masturbation, spread legs, hand between legs, fingering self, pussy juice, lying on back. Close side-angle view inside a dimly lit Joseon-era wooden annex bedroom lit by a warm flickering oil lamp at night, lying alone on her back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow with knees bent and legs spread wide, her left hand clutching the silk futon sheet beside her while her right hand presses directly between her thighs with fingers glistening with clear pussy juice, tears streaming down her deeply flushed cheeks, furrowed brows, gasping and sobbing silently with open mouth, glistening sweat on her neck and collarbone, closed eyes, looking away, her face turned fully sideways against the wooden pillow with both eyes tightly shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "past_watch_climax",
                "label": "quiet_evening.jkp.c.watch_climax",
                "next": "past_climax"
              },
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back_late",
                "label": "quiet_evening.jkp.c.step_back_late",
                "next": "past_away"
              }
            ]
          },
          "past_climax": {
            "branch": [
              {
                "when": "game.quiet_evening_count_past <= 1",
                "next": "past_climax_t1"
              },
              {
                "when": "game.quiet_evening_count_past == 2",
                "next": "past_climax_t2"
              },
              {
                "when": "game.quiet_evening_count_past == 3",
                "next": "past_climax_t3"
              },
              {
                "next": "past_climax_t4"
              }
            ]
          },
          "past_climax_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_3_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, lying, on back, futon, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, crying, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, orgasm, wet crotch, wet clothes, subtle arched back, hand between legs, skirt lift, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies on her back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow in a trembling silent climax with her shoulders pressed into the wooden pillow, lower back softly arched and hips lifting slightly off the floor futon, still dressed in her rumpled {fn.heroine_past_outfit()} with a noticeable dark wet spot soaking through the white skirt fabric between her thighs, her left hand clutching the silk futon sheet tightly while her right hand remains buried deep underneath her wet white skirt directly between her trembling thighs, tears spilling down her crimson flushed face, mouth open in a stifled tearful moan, skin shining with sweat droplets, closed eyes, looking away, her head tilted back and turned sideways into the wooden pillow with both eyes squeezed shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "past_afterglow"
          },
          "past_climax_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_3_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, open clothes, breasts out, nipples, skirt lift, lying, on back, futon, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, crying, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, orgasm, hanbok, open clothes, breasts out, wet clothes, subtle arched back, hand between legs, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies on her back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow in a trembling silent climax with her shoulders pressed into the wooden pillow, lower back softly arched and hips lifting slightly off the futon, wearing her {fn.heroine_past_outfit()} with the jeogori bunched up above her heaving bare breasts and clear moisture soaking through her white skirt between her thighs, her left hand clutching the silk futon sheet tightly while her right hand stays buried underneath her skirt between her trembling thighs, tears spilling down her crimson flushed face, mouth open in a stifled tearful moan, skin shining with sweat droplets, closed eyes, looking away, her head tilted back and turned sideways into the wooden pillow with both eyes squeezed shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "past_afterglow"
          },
          "past_climax_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_3_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit('inner')}, breasts out, clothing aside, bare shoulders, lying, on back, futon, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, crying, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, orgasm, (pussy juice:1.25), pussy juice trail, wet sheet, subtle arched back, breasts out, clothing aside, hand between legs, fingering self, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies on her back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow in a trembling silent climax with her shoulders pressed into the wooden pillow, lower back softly arched and hips lifting gently off the floor futon, wearing only her disheveled {fn.heroine_past_outfit('inner')} pulled down over her heaving bare breasts and pulled aside exposing her glistening pussy, her left hand gripping the silk futon sheet tightly while her right hand stays pressed directly between her trembling parted thighs with glistening clear love juice trickling down her trembling inner thighs onto the damp the silk futon sheet beneath her, tears spilling down her crimson flushed face, mouth open in a stifled tearful moan, skin shining with sweat droplets, closed eyes, looking away, her head tilted back and turned sideways into the wooden pillow with both eyes squeezed shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "past_afterglow"
          },
          "past_climax_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_3_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on back, futon, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, crying, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "female masturbation, orgasm, (pussy juice:1.25), pussy juice trail, wet sheet, subtle arched back, completely nude, spread legs, hand between legs, fingering self, lying on back, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies completely nude on her back on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow in an intense trembling climax with her shoulders pressed into the wooden pillow, lower back softly arched and hips lifting gently off the floor futon, knees bent and thighs trembling wide apart, her left hand clutching the silk futon sheet tightly while her right hand stays pressed directly between her thighs with glistening clear love juice trickling down her trembling inner thighs onto the damp the silk futon sheet beneath her, tears spilling down her crimson flushed face, mouth open in a stifled tearful moan, skin shining with sweat droplets, closed eyes, looking away, her head tilted back and turned sideways into the wooden pillow with both eyes squeezed shut, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "past_afterglow"
          },
          "past_afterglow": {
            "branch": [
              {
                "when": "game.quiet_evening_count_past <= 1",
                "next": "past_afterglow_t1"
              },
              {
                "when": "game.quiet_evening_count_past == 2",
                "next": "past_afterglow_t2"
              },
              {
                "when": "game.quiet_evening_count_past == 3",
                "next": "past_afterglow_t3"
              },
              {
                "next": "past_afterglow_t4"
              }
            ]
          },
          "past_afterglow_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_4_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, lying, on side, futon, quilt, disheveled, sweat, blush, tears, half-closed eyes, parted lips, exhausted, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "lying on side, sweat, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies curled on her side on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow after climax, still wearing her slightly rumpled {fn.heroine_past_outfit()}, both hands withdrawn from her clothes to hug the wooden pillow and pull the traditional silk quilt up to her chin, tears, crying, glistening teardrops welling at the corners of her closed eyes and rolling down her deeply flushed cheeks onto the pillow, sweat droplets on her neck and collarbone, damp hair clinging to her brow, lips softly parted in exhausted melancholy, closed eyes, looking away, her face buried sideways against the wooden pillow with eyes gently closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "choices": [
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back_after",
                "label": "quiet_evening.past.c.step_back_after",
                "next": "past_away"
              }
            ]
          },
          "past_afterglow_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_4_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, open clothes, breasts out, nipples, skirt lift, lying, on side, futon, quilt, disheveled, sweat, blush, tears, half-closed eyes, parted lips, exhausted, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "lying on side, sweat, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies curled on her side on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow after climax, wearing {fn.heroine_past_outfit()} with the jeogori pulled back down over her chest, pulling the traditional silk quilt up around her shoulders and resting her flushed cheek against the wooden pillow, tears, crying, glistening teardrops welling at the corners of her closed eyes and rolling down her deeply flushed cheeks onto the pillow, sweat droplets on her neck and collarbone, damp hair clinging to her brow, lips softly parted in exhausted melancholy, closed eyes, looking away, her face buried sideways against the wooden pillow with eyes gently closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "choices": [
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back_after",
                "label": "quiet_evening.past.c.step_back_after",
                "next": "past_away"
              }
            ]
          },
          "past_afterglow_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_4_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit('inner')}, bare shoulders, lying, on side, futon, quilt, disheveled, sweat, blush, tears, half-closed eyes, parted lips, exhausted, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "lying on side, sweat, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies exhausted on her side on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow after climax, wearing only her damp {fn.heroine_past_outfit('inner')}, with the traditional silk quilt pulled up to her chest covering her lower body and her arms resting limp against the wooden pillow, tears, crying, glistening teardrops welling at the corners of her closed eyes and rolling down her deeply flushed cheeks onto the pillow, sweat droplets on her neck and collarbone, damp hair clinging to her brow, lips softly parted in exhausted melancholy, closed eyes, looking away, her face buried sideways against the wooden pillow with eyes gently closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "choices": [
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back_after",
                "label": "quiet_evening.past.c.step_back_after",
                "next": "past_away"
              }
            ]
          },
          "past_afterglow_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_4_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on side, futon, quilt, disheveled, sweat, blush, tears, half-closed eyes, parted lips, exhausted, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "lying on side, sweat, Medium shot side-angle view inside a dimly lit Joseon-era wooden annex bedroom illuminated by a warm flickering oil lamp at night. Only one girl, {fn.heroine_past_girl()}, lies completely nude and exhausted on her side on a thin flat traditional Korean futon laid directly on the wooden hanok floor with a silk quilt and wooden pillow after climax, pulling the traditional silk quilt up over her bare breasts and body while hugging the wooden pillow with bare sweat-dampened shoulders exposed, tears, crying, glistening teardrops welling at the corners of her closed eyes and rolling down her deeply flushed cheeks onto the pillow, sweat droplets on her neck and collarbone, damp hair clinging to her brow, lips softly parted in exhausted melancholy, closed eyes, looking away, her face buried sideways against the wooden pillow with eyes gently closed, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "choices": [
              {
                "id": "past_knock",
                "label": "quiet_evening.past.c.knock",
                "visible": "game.free == 'past'",
                "next": "past_enter_visit"
              },
              {
                "id": "past_step_back_after",
                "label": "quiet_evening.past.c.step_back_after",
                "next": "past_away"
              }
            ]
          },
          "past_away": {
            "cast": "none",
            "text": "quiet_evening.jkp.away",
            "effects": [
              "sound_stop('quiet_evening_room')",
              "quiet_evening:bgm_resume()",
              "quiet_evening:changhoji_off()",
              "move(actor, courtyard)"
            ],
            "next": "done"
          },
          "past_leave": {
            "cast": "none",
            "text": "quiet_evening.jkp.leave",
            "effects": [
              "sound_stop('quiet_evening_room')",
              "quiet_evening:bgm_resume()",
              "quiet_evening:changhoji_off()"
            ],
            "next": "done"
          },
          "past_enter_visit": {
            "call": {
              "event": "quiet_evening.annex_visit"
            },
            "next": "done"
          },
          "done": {
            "end": true
          }
        }
      },
      "replay": {
        "title": "문틈에 남은 불빛 (회상)",
        "once": false,
        "trigger": {
          "code": "maehwa:replay_solo"
        },
        "roles": {
          "girl": {
            "character": "heroine"
          }
        },
        "start": "init",
        "nodes": {
          "init": {
            "branch": [
              {
                "when": "not quiet_evening:adult()",
                "next": "done"
              },
              {
                "when": "maehwa:replay_scene() == 'mod.quiet_evening.normal_present'",
                "next": "n_sound"
              },
              {
                "when": "maehwa:replay_scene() == 'mod.quiet_evening.jealous_present'",
                "next": "j_sound"
              },
              {
                "when": "maehwa:replay_scene() == 'mod.quiet_evening.normal_past'",
                "next": "pn_sound"
              },
              {
                "when": "maehwa:replay_scene() == 'mod.quiet_evening.jealous_past'",
                "next": "pj_sound"
              },
              {
                "next": "done"
              }
            ]
          },
          "n_sound": {
            "cast": "none",
            "text": "quiet_evening.sound",
            "effects": [
              "move(actor, living)",
              "move(heroine, her_room)",
              "quiet_evening:room_sound(0.25)"
            ],
            "choices": [
              {
                "id": "peek_room",
                "label": "quiet_evening.c.peek",
                "next": "n_glimpse"
              }
            ]
          },
          "n_glimpse": {
            "branch": [
              {
                "when": "game.quiet_evening_count_present <= 1",
                "next": "n_glimpse_t1"
              },
              {
                "when": "game.quiet_evening_count_present == 2",
                "next": "n_glimpse_t2"
              },
              {
                "when": "game.quiet_evening_count_present == 3",
                "next": "n_glimpse_t3"
              },
              {
                "next": "n_glimpse_t4"
              }
            ]
          },
          "n_glimpse_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_1_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, lying, on bed, pillow, blanket, masturbation, female masturbation, blush, sweat, closed eyes, parted lips, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies on her bed still wearing {fn.heroine_outfit('home', 'auto')} with one hand slipping beneath the fabric, clutching her pillow with her eyes closed, flushed cheeks, light sweat, and parted lips as she touches herself slowly in secret self-pleasure, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.glimpse",
            "effects": [
              "go_to_door(actor, her_room)",
              "peek(actor, her_room)",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "watch_more",
                "label": "quiet_evening.c.watch_more",
                "next": "n_build"
              },
              {
                "id": "step_back",
                "label": "quiet_evening.c.step_back",
                "next": "n_away"
              }
            ]
          },
          "n_glimpse_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_1_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, shirt lift, clothes lift, breasts out, nipples, panties, hand in panties, lying, on bed, pillow, blanket, masturbation, female masturbation, blush, sweat, closed eyes, parted lips, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies on her bed wearing {fn.heroine_outfit('home', 'auto')} with her top lifted up above her bare breasts and her hand inside her panties, clutching her pillow with her eyes closed, flushed cheeks, light sweat, and parted lips as she touches herself slowly in secret self-pleasure, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.glimpse",
            "effects": [
              "go_to_door(actor, her_room)",
              "peek(actor, her_room)",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "watch_more",
                "label": "quiet_evening.c.watch_more",
                "next": "n_build"
              },
              {
                "id": "step_back",
                "label": "quiet_evening.c.step_back",
                "next": "n_away"
              }
            ]
          },
          "n_glimpse_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_1_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('inner')}, bra lift, panties aside, lying, on bed, pillow, blanket, masturbation, female masturbation, blush, sweat, closed eyes, parted lips, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies on her bed wearing only {fn.heroine_outfit('inner')}, with her underwear shifted aside, clutching her pillow with her eyes closed, flushed cheeks, light sweat, and parted lips as she touches herself slowly in secret self-pleasure, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.glimpse",
            "effects": [
              "go_to_door(actor, her_room)",
              "peek(actor, her_room)",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "watch_more",
                "label": "quiet_evening.c.watch_more",
                "next": "n_build"
              },
              {
                "id": "step_back",
                "label": "quiet_evening.c.step_back",
                "next": "n_away"
              }
            ]
          },
          "n_glimpse_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_1_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on bed, pillow, blanket, masturbation, female masturbation, blush, sweat, closed eyes, parted lips, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies on her bed completely nude with her bare breasts and flushed skin exposed and her legs parted, clutching her pillow with her eyes closed, flushed cheeks, light sweat, and parted lips as she touches herself slowly in secret self-pleasure, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.glimpse",
            "effects": [
              "go_to_door(actor, her_room)",
              "peek(actor, her_room)",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "watch_more",
                "label": "quiet_evening.c.watch_more",
                "next": "n_build"
              },
              {
                "id": "step_back",
                "label": "quiet_evening.c.step_back",
                "next": "n_away"
              }
            ]
          },
          "n_build": {
            "branch": [
              {
                "when": "game.quiet_evening_count_present <= 1",
                "next": "n_build_t1"
              },
              {
                "when": "game.quiet_evening_count_present == 2",
                "next": "n_build_t2"
              },
              {
                "when": "game.quiet_evening_count_present == 3",
                "next": "n_build_t3"
              },
              {
                "next": "n_build_t4"
              }
            ]
          },
          "n_build_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_2_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, lying, on back, on bed, pillow, blanket, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies on her back on the bed still wearing {fn.heroine_outfit('home', 'auto')} with one hand slipping beneath the fabric, moving her hand faster in urgent masturbation, trembling with heavy breathing, sweat, flushed cheeks, eyes tightly shut and mouth open, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "watch_climax",
                "label": "quiet_evening.c.watch_climax",
                "next": "n_climax"
              },
              {
                "id": "step_back_late",
                "label": "quiet_evening.c.step_back_late",
                "next": "n_away"
              }
            ]
          },
          "n_build_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_2_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, shirt lift, clothes lift, breasts out, nipples, panties, hand in panties, lying, on back, on bed, pillow, blanket, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies on her back on the bed wearing {fn.heroine_outfit('home', 'auto')} with her top lifted up above her bare breasts and her hand inside her panties, moving her hand faster in urgent masturbation, trembling with heavy breathing, sweat, flushed cheeks, eyes tightly shut and mouth open, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "watch_climax",
                "label": "quiet_evening.c.watch_climax",
                "next": "n_climax"
              },
              {
                "id": "step_back_late",
                "label": "quiet_evening.c.step_back_late",
                "next": "n_away"
              }
            ]
          },
          "n_build_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_2_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('inner')}, bra lift, panties aside, lying, on back, on bed, pillow, blanket, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies on her back on the bed wearing only {fn.heroine_outfit('inner')}, with her underwear shifted aside, moving her hand faster in urgent masturbation, trembling with heavy breathing, sweat, flushed cheeks, eyes tightly shut and mouth open, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "watch_climax",
                "label": "quiet_evening.c.watch_climax",
                "next": "n_climax"
              },
              {
                "id": "step_back_late",
                "label": "quiet_evening.c.step_back_late",
                "next": "n_away"
              }
            ]
          },
          "n_build_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_2_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on back, on bed, pillow, blanket, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies on her back on the bed completely nude with her bare breasts and flushed skin exposed and her legs parted, moving her hand faster in urgent masturbation, trembling with heavy breathing, sweat, flushed cheeks, eyes tightly shut and mouth open, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "watch_climax",
                "label": "quiet_evening.c.watch_climax",
                "next": "n_climax"
              },
              {
                "id": "step_back_late",
                "label": "quiet_evening.c.step_back_late",
                "next": "n_away"
              }
            ]
          },
          "n_climax": {
            "branch": [
              {
                "when": "game.quiet_evening_count_present <= 1",
                "next": "n_climax_t1"
              },
              {
                "when": "game.quiet_evening_count_present == 2",
                "next": "n_climax_t2"
              },
              {
                "when": "game.quiet_evening_count_present == 3",
                "next": "n_climax_t3"
              },
              {
                "next": "n_climax_t4"
              }
            ]
          },
          "n_climax_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_3_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, lying, on back, on bed, pillow, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} arches her back on the bed still wearing {fn.heroine_outfit('home', 'auto')} with one hand slipping beneath the fabric in a trembling silent climax, gripping the sheets with one hand while finishing herself with the other, glistening with sweat and moisture, flushed cheeks, tears at the corners of her tightly shut eyes, mouth open in a stifled moan, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "n_afterglow"
          },
          "n_climax_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_3_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, shirt lift, clothes lift, breasts out, nipples, panties, hand in panties, lying, on back, on bed, pillow, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} arches her back on the bed wearing {fn.heroine_outfit('home', 'auto')} with her top lifted up above her bare breasts and her hand inside her panties in a trembling silent climax, gripping the sheets with one hand while finishing herself with the other, glistening with sweat and moisture, flushed cheeks, tears at the corners of her tightly shut eyes, mouth open in a stifled moan, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "n_afterglow"
          },
          "n_climax_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_3_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('inner')}, bra lift, panties aside, lying, on back, on bed, pillow, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} arches her back on the bed wearing only {fn.heroine_outfit('inner')}, with her underwear shifted aside in a trembling silent climax, gripping the sheets with one hand while finishing herself with the other, glistening with sweat and moisture, flushed cheeks, tears at the corners of her tightly shut eyes, mouth open in a stifled moan, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "n_afterglow"
          },
          "n_climax_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_3_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on back, on bed, pillow, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} arches her back on the bed completely nude with her bare breasts and flushed skin exposed and her legs parted in a trembling silent climax, gripping the sheets with one hand while finishing herself with the other, glistening with sweat and moisture, flushed cheeks, tears at the corners of her tightly shut eyes, mouth open in a stifled moan, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "n_afterglow"
          },
          "n_afterglow": {
            "branch": [
              {
                "when": "game.quiet_evening_count_present <= 1",
                "next": "n_afterglow_t1"
              },
              {
                "when": "game.quiet_evening_count_present == 2",
                "next": "n_afterglow_t2"
              },
              {
                "when": "game.quiet_evening_count_present == 3",
                "next": "n_afterglow_t3"
              },
              {
                "next": "n_afterglow_t4"
              }
            ]
          },
          "n_afterglow_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_4_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, lying, on side, on bed, pillow, blanket, disheveled, sweat, blush, half-closed eyes, parted lips, exhausted, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies curled on her side on the bed still wearing {fn.heroine_outfit('home', 'auto')} with one hand slipping beneath the fabric after climax, exhausted and catching her breath with half-closed eyes, flushed cheeks, sweat, and softly parted lips pressed against her pillow, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "n_away"
          },
          "n_afterglow_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_4_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, shirt lift, clothes lift, breasts out, nipples, panties, hand in panties, lying, on side, on bed, pillow, blanket, disheveled, sweat, blush, half-closed eyes, parted lips, exhausted, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies curled on her side on the bed wearing {fn.heroine_outfit('home', 'auto')} with her top lifted up above her bare breasts and her hand inside her panties after climax, exhausted and catching her breath with half-closed eyes, flushed cheeks, sweat, and softly parted lips pressed against her pillow, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "n_away"
          },
          "n_afterglow_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_4_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('inner')}, bra lift, panties aside, lying, on side, on bed, pillow, blanket, disheveled, sweat, blush, half-closed eyes, parted lips, exhausted, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies curled on her side on the bed wearing only {fn.heroine_outfit('inner')}, with her underwear shifted aside after climax, exhausted and catching her breath with half-closed eyes, flushed cheeks, sweat, and softly parted lips pressed against her pillow, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "n_away"
          },
          "n_afterglow_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_glimpse_4_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on side, on bed, pillow, blanket, disheveled, sweat, blush, half-closed eyes, parted lips, exhausted, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies curled on her side on the bed completely nude with her bare breasts and flushed skin exposed and her legs parted after climax, exhausted and catching her breath with half-closed eyes, flushed cheeks, sweat, and softly parted lips pressed against her pillow, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "n_away"
          },
          "n_away": {
            "cast": "none",
            "text": "quiet_evening.away",
            "effects": [
              "sound_stop('quiet_evening_room')",
              "quiet_evening:bgm_resume()",
              "peek_stop(actor)",
              "move(actor, living)"
            ],
            "next": "done"
          },
          "j_sound": {
            "cast": "none",
            "text": "quiet_evening.jp.sound",
            "effects": [
              "move(actor, living)",
              "move(heroine, her_room)",
              "quiet_evening:room_sound(0.25)"
            ],
            "choices": [
              {
                "id": "peek_jealous_room",
                "label": "quiet_evening.jp.c.peek",
                "next": "j_glimpse"
              }
            ]
          },
          "j_glimpse": {
            "branch": [
              {
                "when": "game.quiet_evening_count_present <= 1",
                "next": "j_glimpse_t1"
              },
              {
                "when": "game.quiet_evening_count_present == 2",
                "next": "j_glimpse_t2"
              },
              {
                "when": "game.quiet_evening_count_present == 3",
                "next": "j_glimpse_t3"
              },
              {
                "next": "j_glimpse_t4"
              }
            ]
          },
          "j_glimpse_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_1_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, lying, on bed, pillow, blanket, masturbation, female masturbation, blush, sweat, tears, biting own lip, closed eyes, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet late-night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies on her bed still wearing {fn.heroine_outfit('home', 'auto')} with one hand slipping beneath the fabric, biting her lip with flushed cheeks, light sweat, and tears at the corners of her tightly shut eyes as she touches herself in jealous frustration, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.glimpse",
            "effects": [
              "go_to_door(actor, her_room)",
              "peek(actor, her_room)",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "watch_more",
                "label": "quiet_evening.jp.c.watch_more",
                "next": "j_build"
              },
              {
                "id": "step_back",
                "label": "quiet_evening.jp.c.step_back",
                "next": "j_away"
              }
            ]
          },
          "j_glimpse_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_1_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, shirt lift, clothes lift, breasts out, nipples, panties, hand in panties, lying, on bed, pillow, blanket, masturbation, female masturbation, blush, sweat, tears, biting own lip, closed eyes, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet late-night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies on her bed wearing {fn.heroine_outfit('home', 'auto')} with her top lifted up above her bare breasts and her hand inside her panties, biting her lip with flushed cheeks, light sweat, and tears at the corners of her tightly shut eyes as she touches herself in jealous frustration, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.glimpse",
            "effects": [
              "go_to_door(actor, her_room)",
              "peek(actor, her_room)",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "watch_more",
                "label": "quiet_evening.jp.c.watch_more",
                "next": "j_build"
              },
              {
                "id": "step_back",
                "label": "quiet_evening.jp.c.step_back",
                "next": "j_away"
              }
            ]
          },
          "j_glimpse_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_1_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('inner')}, bra lift, panties aside, lying, on bed, pillow, blanket, masturbation, female masturbation, blush, sweat, tears, biting own lip, closed eyes, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet late-night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies on her bed wearing only {fn.heroine_outfit('inner')}, with her underwear shifted aside, biting her lip with flushed cheeks, light sweat, and tears at the corners of her tightly shut eyes as she touches herself in jealous frustration, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.glimpse",
            "effects": [
              "go_to_door(actor, her_room)",
              "peek(actor, her_room)",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "watch_more",
                "label": "quiet_evening.jp.c.watch_more",
                "next": "j_build"
              },
              {
                "id": "step_back",
                "label": "quiet_evening.jp.c.step_back",
                "next": "j_away"
              }
            ]
          },
          "j_glimpse_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_1_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on bed, pillow, blanket, masturbation, female masturbation, blush, sweat, tears, biting own lip, closed eyes, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet late-night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies on her bed completely nude with her bare breasts and flushed skin exposed and her legs parted, biting her lip with flushed cheeks, light sweat, and tears at the corners of her tightly shut eyes as she touches herself in jealous frustration, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.glimpse",
            "effects": [
              "go_to_door(actor, her_room)",
              "peek(actor, her_room)",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "watch_more",
                "label": "quiet_evening.jp.c.watch_more",
                "next": "j_build"
              },
              {
                "id": "step_back",
                "label": "quiet_evening.jp.c.step_back",
                "next": "j_away"
              }
            ]
          },
          "j_build": {
            "branch": [
              {
                "when": "game.quiet_evening_count_present <= 1",
                "next": "j_build_t1"
              },
              {
                "when": "game.quiet_evening_count_present == 2",
                "next": "j_build_t2"
              },
              {
                "when": "game.quiet_evening_count_present == 3",
                "next": "j_build_t3"
              },
              {
                "next": "j_build_t4"
              }
            ]
          },
          "j_build_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_2_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, lying, on back, on bed, pillow, blanket, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet late-night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies on her back on the bed still wearing {fn.heroine_outfit('home', 'auto')} with one hand slipping beneath the fabric, moving her hand urgently in jealous self-pleasure, trembling with heavy breathing, sweat, flushed cheeks, tears streaming from tightly shut eyes, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "watch_climax",
                "label": "quiet_evening.jp.c.watch_climax",
                "next": "j_climax"
              },
              {
                "id": "step_back_late",
                "label": "quiet_evening.jp.c.step_back_late",
                "next": "j_away"
              }
            ]
          },
          "j_build_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_2_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, shirt lift, clothes lift, breasts out, nipples, panties, hand in panties, lying, on back, on bed, pillow, blanket, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet late-night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies on her back on the bed wearing {fn.heroine_outfit('home', 'auto')} with her top lifted up above her bare breasts and her hand inside her panties, moving her hand urgently in jealous self-pleasure, trembling with heavy breathing, sweat, flushed cheeks, tears streaming from tightly shut eyes, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "watch_climax",
                "label": "quiet_evening.jp.c.watch_climax",
                "next": "j_climax"
              },
              {
                "id": "step_back_late",
                "label": "quiet_evening.jp.c.step_back_late",
                "next": "j_away"
              }
            ]
          },
          "j_build_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_2_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('inner')}, bra lift, panties aside, lying, on back, on bed, pillow, blanket, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet late-night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies on her back on the bed wearing only {fn.heroine_outfit('inner')}, with her underwear shifted aside, moving her hand urgently in jealous self-pleasure, trembling with heavy breathing, sweat, flushed cheeks, tears streaming from tightly shut eyes, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "watch_climax",
                "label": "quiet_evening.jp.c.watch_climax",
                "next": "j_climax"
              },
              {
                "id": "step_back_late",
                "label": "quiet_evening.jp.c.step_back_late",
                "next": "j_away"
              }
            ]
          },
          "j_build_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_2_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on back, on bed, pillow, blanket, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet late-night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies on her back on the bed completely nude with her bare breasts and flushed skin exposed and her legs parted, moving her hand urgently in jealous self-pleasure, trembling with heavy breathing, sweat, flushed cheeks, tears streaming from tightly shut eyes, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "watch_climax",
                "label": "quiet_evening.jp.c.watch_climax",
                "next": "j_climax"
              },
              {
                "id": "step_back_late",
                "label": "quiet_evening.jp.c.step_back_late",
                "next": "j_away"
              }
            ]
          },
          "j_climax": {
            "branch": [
              {
                "when": "game.quiet_evening_count_present <= 1",
                "next": "j_climax_t1"
              },
              {
                "when": "game.quiet_evening_count_present == 2",
                "next": "j_climax_t2"
              },
              {
                "when": "game.quiet_evening_count_present == 3",
                "next": "j_climax_t3"
              },
              {
                "next": "j_climax_t4"
              }
            ]
          },
          "j_climax_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_3_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, lying, on back, on bed, pillow, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, crying, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet late-night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} arches her back on the bed still wearing {fn.heroine_outfit('home', 'auto')} with one hand slipping beneath the fabric in a trembling tearful climax, gripping the sheets tightly, glistening with sweat and moisture, crying silently with flushed cheeks, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "j_afterglow"
          },
          "j_climax_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_3_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, shirt lift, clothes lift, breasts out, nipples, panties, hand in panties, lying, on back, on bed, pillow, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, crying, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet late-night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} arches her back on the bed wearing {fn.heroine_outfit('home', 'auto')} with her top lifted up above her bare breasts and her hand inside her panties in a trembling tearful climax, gripping the sheets tightly, glistening with sweat and moisture, crying silently with flushed cheeks, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "j_afterglow"
          },
          "j_climax_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_3_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('inner')}, bra lift, panties aside, lying, on back, on bed, pillow, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, crying, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet late-night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} arches her back on the bed wearing only {fn.heroine_outfit('inner')}, with her underwear shifted aside in a trembling tearful climax, gripping the sheets tightly, glistening with sweat and moisture, crying silently with flushed cheeks, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "j_afterglow"
          },
          "j_climax_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_3_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on back, on bed, pillow, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, crying, tears, closed eyes, open mouth, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet late-night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} arches her back on the bed completely nude with her bare breasts and flushed skin exposed and her legs parted in a trembling tearful climax, gripping the sheets tightly, glistening with sweat and moisture, crying silently with flushed cheeks, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "j_afterglow"
          },
          "j_afterglow": {
            "branch": [
              {
                "when": "game.quiet_evening_count_present <= 1",
                "next": "j_afterglow_t1"
              },
              {
                "when": "game.quiet_evening_count_present == 2",
                "next": "j_afterglow_t2"
              },
              {
                "when": "game.quiet_evening_count_present == 3",
                "next": "j_afterglow_t3"
              },
              {
                "next": "j_afterglow_t4"
              }
            ]
          },
          "j_afterglow_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_4_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, lying, on side, on bed, pillow, blanket, disheveled, sweat, blush, tears, half-closed eyes, parted lips, exhausted, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet late-night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies curled on her side on the bed still wearing {fn.heroine_outfit('home', 'auto')} with one hand slipping beneath the fabric after climax, tear-streaked and exhausted with half-closed eyes, flushed cheeks, sweat, and parted lips pressed against her pillow, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "j_away"
          },
          "j_afterglow_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_4_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('home', 'auto')}, shirt lift, clothes lift, breasts out, nipples, panties, hand in panties, lying, on side, on bed, pillow, blanket, disheveled, sweat, blush, tears, half-closed eyes, parted lips, exhausted, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet late-night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies curled on her side on the bed wearing {fn.heroine_outfit('home', 'auto')} with her top lifted up above her bare breasts and her hand inside her panties after climax, tear-streaked and exhausted with half-closed eyes, flushed cheeks, sweat, and parted lips pressed against her pillow, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "j_away"
          },
          "j_afterglow_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_4_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('inner')}, bra lift, panties aside, lying, on side, on bed, pillow, blanket, disheveled, sweat, blush, tears, half-closed eyes, parted lips, exhausted, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet late-night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies curled on her side on the bed wearing only {fn.heroine_outfit('inner')}, with her underwear shifted aside after climax, tear-streaked and exhausted with half-closed eyes, flushed cheeks, sweat, and parted lips pressed against her pillow, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "j_away"
          },
          "j_afterglow_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jp_4_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on side, on bed, pillow, blanket, disheveled, sweat, blush, tears, half-closed eyes, parted lips, exhausted, bedroom, desk lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, A quiet late-night bedroom dimly lit by a warm desk lamp, {fn.heroine_girl()} lies curled on her side on the bed completely nude with her bare breasts and flushed skin exposed and her legs parted after climax, tear-streaked and exhausted with half-closed eyes, flushed cheeks, sweat, and parted lips pressed against her pillow, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jp.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "j_away"
          },
          "j_away": {
            "cast": "none",
            "text": "quiet_evening.jp.away",
            "effects": [
              "sound_stop('quiet_evening_room')",
              "quiet_evening:bgm_resume()",
              "peek_stop(actor)",
              "move(actor, living)"
            ],
            "next": "done"
          },
          "pn_sound": {
            "cast": "none",
            "text": "quiet_evening.past.sound",
            "effects": [
              "move(actor, courtyard)",
              "move(heroine, annex)",
              "quiet_evening:room_sound(0.25)"
            ],
            "choices": [
              {
                "id": "peek_annex",
                "label": "quiet_evening.past.c.peek",
                "next": "pn_glimpse"
              }
            ]
          },
          "pn_glimpse": {
            "branch": [
              {
                "when": "game.quiet_evening_count_past <= 1",
                "next": "pn_glimpse_t1"
              },
              {
                "when": "game.quiet_evening_count_past == 2",
                "next": "pn_glimpse_t2"
              },
              {
                "when": "game.quiet_evening_count_past == 3",
                "next": "pn_glimpse_t3"
              },
              {
                "next": "pn_glimpse_t4"
              }
            ]
          },
          "pn_glimpse_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_1_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, lying, futon, quilt, masturbation, female masturbation, blush, sweat, closed eyes, parted lips, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by a flickering oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies on a traditional futon still wearing her {fn.heroine_past_outfit()} with one hand slipping beneath the folds, eyes closed with flushed cheeks, light sweat, and parted lips as she touches herself slowly in secret self-pleasure, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.glimpse",
            "effects": [
              "quiet_evening:changhoji_on()",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "past_watch_more",
                "label": "quiet_evening.past.c.watch_more",
                "next": "pn_build"
              },
              {
                "id": "past_step_back",
                "label": "quiet_evening.past.c.step_back",
                "next": "pn_away"
              }
            ]
          },
          "pn_glimpse_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_1_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, open clothes, breasts out, nipples, skirt lift, lying, futon, quilt, masturbation, female masturbation, blush, sweat, closed eyes, parted lips, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by a flickering oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies on a traditional futon with her {fn.heroine_past_outfit()} top pushed up above her bare breasts and her skirt lifted, eyes closed with flushed cheeks, light sweat, and parted lips as she touches herself slowly in secret self-pleasure, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.glimpse",
            "effects": [
              "quiet_evening:changhoji_on()",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "past_watch_more",
                "label": "quiet_evening.past.c.watch_more",
                "next": "pn_build"
              },
              {
                "id": "past_step_back",
                "label": "quiet_evening.past.c.step_back",
                "next": "pn_away"
              }
            ]
          },
          "pn_glimpse_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_1_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit('inner')}, clothing aside, bare shoulders, lying, futon, quilt, masturbation, female masturbation, blush, sweat, closed eyes, parted lips, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, female masturbation, clothing aside, hand between legs, fingering self, lying on back, Inside a quiet Joseon-era wooden annex bedroom dimly lit by a flickering oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies on a traditional futon wearing only {fn.heroine_past_outfit('inner')} pulled aside between her thighs, eyes closed with flushed cheeks, light sweat, and parted lips as she touches herself slowly in secret self-pleasure, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.glimpse",
            "effects": [
              "quiet_evening:changhoji_on()",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "past_watch_more",
                "label": "quiet_evening.past.c.watch_more",
                "next": "pn_build"
              },
              {
                "id": "past_step_back",
                "label": "quiet_evening.past.c.step_back",
                "next": "pn_away"
              }
            ]
          },
          "pn_glimpse_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_1_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, futon, quilt, masturbation, female masturbation, blush, sweat, closed eyes, parted lips, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by a flickering oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies on a traditional futon completely nude with her bare breasts and flushed skin exposed and her legs parted, eyes closed with flushed cheeks, light sweat, and parted lips as she touches herself slowly in secret self-pleasure, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.glimpse",
            "effects": [
              "quiet_evening:changhoji_on()",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "past_watch_more",
                "label": "quiet_evening.past.c.watch_more",
                "next": "pn_build"
              },
              {
                "id": "past_step_back",
                "label": "quiet_evening.past.c.step_back",
                "next": "pn_away"
              }
            ]
          },
          "pn_build": {
            "branch": [
              {
                "when": "game.quiet_evening_count_past <= 1",
                "next": "pn_build_t1"
              },
              {
                "when": "game.quiet_evening_count_past == 2",
                "next": "pn_build_t2"
              },
              {
                "when": "game.quiet_evening_count_past == 3",
                "next": "pn_build_t3"
              },
              {
                "next": "pn_build_t4"
              }
            ]
          },
          "pn_build_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_2_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, lying, on back, futon, quilt, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies on her back on the futon still wearing her {fn.heroine_past_outfit()} with one hand slipping beneath the folds, trembling with heavy breathing, sweat, flushed cheeks, eyes tightly shut and mouth open as her hand moves faster in urgent self-pleasure, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "past_watch_climax",
                "label": "quiet_evening.past.c.watch_climax",
                "next": "pn_climax"
              },
              {
                "id": "past_step_back_late",
                "label": "quiet_evening.past.c.step_back_late",
                "next": "pn_away"
              }
            ]
          },
          "pn_build_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_2_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, open clothes, breasts out, nipples, skirt lift, lying, on back, futon, quilt, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies on her back on the futon with her {fn.heroine_past_outfit()} top pushed up above her bare breasts and her skirt lifted, trembling with heavy breathing, sweat, flushed cheeks, eyes tightly shut and mouth open as her hand moves faster in urgent self-pleasure, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "past_watch_climax",
                "label": "quiet_evening.past.c.watch_climax",
                "next": "pn_climax"
              },
              {
                "id": "past_step_back_late",
                "label": "quiet_evening.past.c.step_back_late",
                "next": "pn_away"
              }
            ]
          },
          "pn_build_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_2_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit('inner')}, breasts out, clothing aside, bare shoulders, lying, on back, futon, quilt, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, female masturbation, breasts out, clothing aside, hand between legs, fingering self, lying on back, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies on her back on the futon wearing only her disheveled {fn.heroine_past_outfit('inner')} pulled down over her bare breasts and pulled aside between her thighs, trembling with heavy breathing, sweat, flushed cheeks, eyes tightly shut and mouth open as her hand moves faster in urgent self-pleasure, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "past_watch_climax",
                "label": "quiet_evening.past.c.watch_climax",
                "next": "pn_climax"
              },
              {
                "id": "past_step_back_late",
                "label": "quiet_evening.past.c.step_back_late",
                "next": "pn_away"
              }
            ]
          },
          "pn_build_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_2_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on back, futon, quilt, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies on her back on the futon completely nude with her bare breasts and flushed skin exposed and her legs parted, trembling with heavy breathing, sweat, flushed cheeks, eyes tightly shut and mouth open as her hand moves faster in urgent self-pleasure, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "past_watch_climax",
                "label": "quiet_evening.past.c.watch_climax",
                "next": "pn_climax"
              },
              {
                "id": "past_step_back_late",
                "label": "quiet_evening.past.c.step_back_late",
                "next": "pn_away"
              }
            ]
          },
          "pn_climax": {
            "branch": [
              {
                "when": "game.quiet_evening_count_past <= 1",
                "next": "pn_climax_t1"
              },
              {
                "when": "game.quiet_evening_count_past == 2",
                "next": "pn_climax_t2"
              },
              {
                "when": "game.quiet_evening_count_past == 3",
                "next": "pn_climax_t3"
              },
              {
                "next": "pn_climax_t4"
              }
            ]
          },
          "pn_climax_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_3_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, lying, on back, futon, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} arches her back on the futon still wearing her {fn.heroine_past_outfit()} with one hand slipping beneath the folds in a trembling silent climax, clutching the bedding with one hand while finishing herself with the other, glistening with sweat and moisture, flushed cheeks, tears at the corners of her tightly shut eyes, mouth open in a stifled moan, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "pn_afterglow"
          },
          "pn_climax_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_3_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, open clothes, breasts out, nipples, skirt lift, lying, on back, futon, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} arches her back on the futon with her {fn.heroine_past_outfit()} top pushed up above her bare breasts and her skirt lifted in a trembling silent climax, clutching the bedding with one hand while finishing herself with the other, glistening with sweat and moisture, flushed cheeks, tears at the corners of her tightly shut eyes, mouth open in a stifled moan, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "pn_afterglow"
          },
          "pn_climax_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_3_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit('inner')}, breasts out, clothing aside, bare shoulders, lying, on back, futon, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, female masturbation, orgasm, breasts out, clothing aside, hand between legs, fingering self, lying on back, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} arches her back on the futon wearing only her disheveled {fn.heroine_past_outfit('inner')} pulled down over her bare breasts and pulled aside in a trembling silent climax, clutching the bedding with one hand while finishing herself with the other, glistening with sweat and moisture, flushed cheeks, tears at the corners of her tightly shut eyes, mouth open in a stifled moan, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "pn_afterglow"
          },
          "pn_climax_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_3_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on back, futon, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} arches her back on the futon completely nude with her bare breasts and flushed skin exposed and her legs parted in a trembling silent climax, clutching the bedding with one hand while finishing herself with the other, glistening with sweat and moisture, flushed cheeks, tears at the corners of her tightly shut eyes, mouth open in a stifled moan, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "pn_afterglow"
          },
          "pn_afterglow": {
            "branch": [
              {
                "when": "game.quiet_evening_count_past <= 1",
                "next": "pn_afterglow_t1"
              },
              {
                "when": "game.quiet_evening_count_past == 2",
                "next": "pn_afterglow_t2"
              },
              {
                "when": "game.quiet_evening_count_past == 3",
                "next": "pn_afterglow_t3"
              },
              {
                "next": "pn_afterglow_t4"
              }
            ]
          },
          "pn_afterglow_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_4_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, lying, on side, futon, quilt, disheveled, sweat, blush, half-closed eyes, parted lips, exhausted, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies curled on her side on the futon still wearing her {fn.heroine_past_outfit()} with one hand slipping beneath the folds after climax, exhausted and catching her breath with half-closed eyes, flushed cheeks, sweat, and softly parted lips, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "pn_away"
          },
          "pn_afterglow_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_4_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, open clothes, breasts out, nipples, skirt lift, lying, on side, futon, quilt, disheveled, sweat, blush, half-closed eyes, parted lips, exhausted, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies curled on her side on the futon with her {fn.heroine_past_outfit()} top pushed up above her bare breasts and her skirt lifted after climax, exhausted and catching her breath with half-closed eyes, flushed cheeks, sweat, and softly parted lips, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "pn_away"
          },
          "pn_afterglow_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_4_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit('inner')}, bare shoulders, lying, on side, futon, quilt, disheveled, sweat, blush, half-closed eyes, parted lips, exhausted, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, lying on side, sweat, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies curled on her side on the futon wearing only her damp {fn.heroine_past_outfit('inner')} after climax, with the silk quilt covering her lower body, exhausted and catching her breath with half-closed eyes, flushed cheeks, sweat, and softly parted lips, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "pn_away"
          },
          "pn_afterglow_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_past_4_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on side, futon, quilt, disheveled, sweat, blush, half-closed eyes, parted lips, exhausted, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies curled on her side on the futon completely nude with her bare breasts and flushed skin exposed and her legs parted after climax, exhausted and catching her breath with half-closed eyes, flushed cheeks, sweat, and softly parted lips, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.past.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "pn_away"
          },
          "pn_away": {
            "cast": "none",
            "text": "quiet_evening.past.away",
            "effects": [
              "sound_stop('quiet_evening_room')",
              "quiet_evening:bgm_resume()",
              "quiet_evening:changhoji_off()",
              "move(actor, courtyard)"
            ],
            "next": "done"
          },
          "pj_sound": {
            "cast": "none",
            "text": "quiet_evening.jkp.sound",
            "effects": [
              "move(actor, courtyard)",
              "move(heroine, annex)",
              "quiet_evening:room_sound(0.25)"
            ],
            "choices": [
              {
                "id": "peek_jealous_annex",
                "label": "quiet_evening.jkp.c.peek",
                "next": "pj_glimpse"
              }
            ]
          },
          "pj_glimpse": {
            "branch": [
              {
                "when": "game.quiet_evening_count_past <= 1",
                "next": "pj_glimpse_t1"
              },
              {
                "when": "game.quiet_evening_count_past == 2",
                "next": "pj_glimpse_t2"
              },
              {
                "when": "game.quiet_evening_count_past == 3",
                "next": "pj_glimpse_t3"
              },
              {
                "next": "pj_glimpse_t4"
              }
            ]
          },
          "pj_glimpse_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_1_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, lying, futon, quilt, masturbation, female masturbation, blush, sweat, tears, biting own lip, closed eyes, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by a flickering oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies on a traditional futon still wearing her {fn.heroine_past_outfit()} with one hand slipping beneath the folds, biting her lip with flushed cheeks, light sweat, and tears at the corners of her tightly shut eyes as she touches herself in jealous sorrow, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.glimpse",
            "effects": [
              "quiet_evening:changhoji_on()",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "past_watch_more",
                "label": "quiet_evening.jkp.c.watch_more",
                "next": "pj_build"
              },
              {
                "id": "past_step_back",
                "label": "quiet_evening.jkp.c.step_back",
                "next": "pj_away"
              }
            ]
          },
          "pj_glimpse_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_1_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, open clothes, breasts out, nipples, skirt lift, lying, futon, quilt, masturbation, female masturbation, blush, sweat, tears, biting own lip, closed eyes, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by a flickering oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies on a traditional futon with her {fn.heroine_past_outfit()} top pushed up above her bare breasts and her skirt lifted, biting her lip with flushed cheeks, light sweat, and tears at the corners of her tightly shut eyes as she touches herself in jealous sorrow, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.glimpse",
            "effects": [
              "quiet_evening:changhoji_on()",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "past_watch_more",
                "label": "quiet_evening.jkp.c.watch_more",
                "next": "pj_build"
              },
              {
                "id": "past_step_back",
                "label": "quiet_evening.jkp.c.step_back",
                "next": "pj_away"
              }
            ]
          },
          "pj_glimpse_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_1_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit('inner')}, clothing aside, bare shoulders, lying, futon, quilt, masturbation, female masturbation, blush, sweat, tears, biting own lip, closed eyes, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, female masturbation, clothing aside, hand between legs, fingering self, lying on back, Inside a quiet Joseon-era wooden annex bedroom dimly lit by a flickering oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies on a traditional futon wearing only {fn.heroine_past_outfit('inner')} pulled aside between her thighs, biting her lip with flushed cheeks, light sweat, and tears at the corners of her tightly shut eyes as she touches herself in jealous sorrow, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.glimpse",
            "effects": [
              "quiet_evening:changhoji_on()",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "past_watch_more",
                "label": "quiet_evening.jkp.c.watch_more",
                "next": "pj_build"
              },
              {
                "id": "past_step_back",
                "label": "quiet_evening.jkp.c.step_back",
                "next": "pj_away"
              }
            ]
          },
          "pj_glimpse_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_1_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, futon, quilt, masturbation, female masturbation, blush, sweat, tears, biting own lip, closed eyes, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by a flickering oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies on a traditional futon completely nude with her bare breasts and flushed skin exposed and her legs parted, biting her lip with flushed cheeks, light sweat, and tears at the corners of her tightly shut eyes as she touches herself in jealous sorrow, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.glimpse",
            "effects": [
              "quiet_evening:changhoji_on()",
              "quiet_evening:room_sound(0.55)"
            ],
            "choices": [
              {
                "id": "past_watch_more",
                "label": "quiet_evening.jkp.c.watch_more",
                "next": "pj_build"
              },
              {
                "id": "past_step_back",
                "label": "quiet_evening.jkp.c.step_back",
                "next": "pj_away"
              }
            ]
          },
          "pj_build": {
            "branch": [
              {
                "when": "game.quiet_evening_count_past <= 1",
                "next": "pj_build_t1"
              },
              {
                "when": "game.quiet_evening_count_past == 2",
                "next": "pj_build_t2"
              },
              {
                "when": "game.quiet_evening_count_past == 3",
                "next": "pj_build_t3"
              },
              {
                "next": "pj_build_t4"
              }
            ]
          },
          "pj_build_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_2_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, lying, on back, futon, quilt, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies on her back on the futon still wearing her {fn.heroine_past_outfit()} with one hand slipping beneath the folds, trembling with heavy breathing, sweat, flushed cheeks, and tears as her hand moves urgently in jealous self-pleasure, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "past_watch_climax",
                "label": "quiet_evening.jkp.c.watch_climax",
                "next": "pj_climax"
              },
              {
                "id": "past_step_back_late",
                "label": "quiet_evening.jkp.c.step_back_late",
                "next": "pj_away"
              }
            ]
          },
          "pj_build_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_2_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, open clothes, breasts out, nipples, skirt lift, lying, on back, futon, quilt, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies on her back on the futon with her {fn.heroine_past_outfit()} top pushed up above her bare breasts and her skirt lifted, trembling with heavy breathing, sweat, flushed cheeks, and tears as her hand moves urgently in jealous self-pleasure, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "past_watch_climax",
                "label": "quiet_evening.jkp.c.watch_climax",
                "next": "pj_climax"
              },
              {
                "id": "past_step_back_late",
                "label": "quiet_evening.jkp.c.step_back_late",
                "next": "pj_away"
              }
            ]
          },
          "pj_build_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_2_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit('inner')}, breasts out, clothing aside, bare shoulders, lying, on back, futon, quilt, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, female masturbation, breasts out, clothing aside, hand between legs, fingering self, lying on back, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies on her back on the futon wearing only her disheveled {fn.heroine_past_outfit('inner')} pulled down over her bare breasts and pulled aside between her thighs, trembling with heavy breathing, sweat, flushed cheeks, and tears as her hand moves urgently in jealous self-pleasure, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "past_watch_climax",
                "label": "quiet_evening.jkp.c.watch_climax",
                "next": "pj_climax"
              },
              {
                "id": "past_step_back_late",
                "label": "quiet_evening.jkp.c.step_back_late",
                "next": "pj_away"
              }
            ]
          },
          "pj_build_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_2_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on back, futon, quilt, masturbation, female masturbation, heavy breathing, sweat, blush, trembling, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies on her back on the futon completely nude with her bare breasts and flushed skin exposed and her legs parted, trembling with heavy breathing, sweat, flushed cheeks, and tears as her hand moves urgently in jealous self-pleasure, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.build",
            "effects": [
              "quiet_evening:room_sound_fast(0.75)"
            ],
            "choices": [
              {
                "id": "past_watch_climax",
                "label": "quiet_evening.jkp.c.watch_climax",
                "next": "pj_climax"
              },
              {
                "id": "past_step_back_late",
                "label": "quiet_evening.jkp.c.step_back_late",
                "next": "pj_away"
              }
            ]
          },
          "pj_climax": {
            "branch": [
              {
                "when": "game.quiet_evening_count_past <= 1",
                "next": "pj_climax_t1"
              },
              {
                "when": "game.quiet_evening_count_past == 2",
                "next": "pj_climax_t2"
              },
              {
                "when": "game.quiet_evening_count_past == 3",
                "next": "pj_climax_t3"
              },
              {
                "next": "pj_climax_t4"
              }
            ]
          },
          "pj_climax_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_3_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, lying, on back, futon, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, crying, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} arches her back on the futon still wearing her {fn.heroine_past_outfit()} with one hand slipping beneath the folds in a trembling tearful climax, gripping the bedding tightly, glistening with sweat and moisture, crying silently with flushed cheeks, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "pj_afterglow"
          },
          "pj_climax_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_3_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, open clothes, breasts out, nipples, skirt lift, lying, on back, futon, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, crying, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} arches her back on the futon with her {fn.heroine_past_outfit()} top pushed up above her bare breasts and her skirt lifted in a trembling tearful climax, gripping the bedding tightly, glistening with sweat and moisture, crying silently with flushed cheeks, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "pj_afterglow"
          },
          "pj_climax_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_3_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit('inner')}, breasts out, clothing aside, bare shoulders, lying, on back, futon, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, crying, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, female masturbation, orgasm, breasts out, clothing aside, hand between legs, fingering self, lying on back, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} arches her back on the futon wearing only her disheveled {fn.heroine_past_outfit('inner')} pulled down over her bare breasts and pulled aside in a trembling tearful climax, gripping the bedding tightly, glistening with sweat and moisture, crying silently with flushed cheeks, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "pj_afterglow"
          },
          "pj_climax_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_3_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on back, futon, sheet grab, arched back, orgasm, masturbation, female masturbation, pussy juice, sweat, blush, trembling, crying, tears, closed eyes, open mouth, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} arches her back on the futon completely nude with her bare breasts and flushed skin exposed and her legs parted in a trembling tearful climax, gripping the bedding tightly, glistening with sweat and moisture, crying silently with flushed cheeks, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.climax",
            "effects": [
              "quiet_evening:room_climax(0.85)"
            ],
            "next": "pj_afterglow"
          },
          "pj_afterglow": {
            "branch": [
              {
                "when": "game.quiet_evening_count_past <= 1",
                "next": "pj_afterglow_t1"
              },
              {
                "when": "game.quiet_evening_count_past == 2",
                "next": "pj_afterglow_t2"
              },
              {
                "when": "game.quiet_evening_count_past == 3",
                "next": "pj_afterglow_t3"
              },
              {
                "next": "pj_afterglow_t4"
              }
            ]
          },
          "pj_afterglow_t1": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_4_t1",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, lying, on side, futon, quilt, disheveled, sweat, blush, tears, half-closed eyes, parted lips, exhausted, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies curled on her side on the futon still wearing her {fn.heroine_past_outfit()} with one hand slipping beneath the folds after climax, tear-streaked and exhausted with half-closed eyes, flushed cheeks, sweat, and parted lips, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "pj_away"
          },
          "pj_afterglow_t2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_4_t2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit()}, open clothes, breasts out, nipples, skirt lift, lying, on side, futon, quilt, disheveled, sweat, blush, tears, half-closed eyes, parted lips, exhausted, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies curled on her side on the futon with her {fn.heroine_past_outfit()} top pushed up above her bare breasts and her skirt lifted after climax, tear-streaked and exhausted with half-closed eyes, flushed cheeks, sweat, and parted lips, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "pj_away"
          },
          "pj_afterglow_t3": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_4_t3",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, {fn.heroine_past_outfit('inner')}, bare shoulders, lying, on side, futon, quilt, disheveled, sweat, blush, tears, half-closed eyes, parted lips, exhausted, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, lying on side, sweat, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies curled on her side on the futon wearing only her damp {fn.heroine_past_outfit('inner')} after climax, with the silk quilt covering her lower body, tear-streaked and exhausted with half-closed eyes, flushed cheeks, sweat, and parted lips, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "pj_away"
          },
          "pj_afterglow_t4": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "quiet_evening_jkp_4_t4",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_past_girl()}, nude, completely nude, breasts, nipples, pussy, spread legs, lying, on side, futon, quilt, disheveled, sweat, blush, tears, half-closed eyes, parted lips, exhausted, east asian architecture, indoors, oil lamp, dim lighting, night, from side, unaware",
                "anima": "solo, 1girl, Inside a quiet Joseon-era wooden annex bedroom dimly lit by an oil lamp at night, seen from the side. {fn.heroine_past_girl()} lies curled on her side on the futon completely nude with her bare breasts and flushed skin exposed and her legs parted after climax, tear-streaked and exhausted with half-closed eyes, flushed cheeks, sweat, and parted lips, completely unaware of being watched."
              }
            },
            "text": "quiet_evening.jkp.afterglow",
            "effects": [
              "quiet_evening:room_afterglow()"
            ],
            "next": "pj_away"
          },
          "pj_away": {
            "cast": "none",
            "text": "quiet_evening.jkp.away",
            "effects": [
              "sound_stop('quiet_evening_room')",
              "quiet_evening:bgm_resume()",
              "quiet_evening:changhoji_off()",
              "move(actor, courtyard)"
            ],
            "next": "done"
          },
          "done": {
            "end": true
          }
        }
      }
    }
  },
  "lines": {
    "quiet_evening.past.c.knock": {
      "default": [
        {
          "id": "v1",
          "text": "문살을 가볍게 두드려 기척을 낸다"
        }
      ]
    },
    "quiet_evening.past.c.step_back_after": {
      "default": [
        {
          "id": "v1",
          "text": "조용히 발걸음을 돌린다"
        }
      ]
    },
    "quiet_evening.annex.c.embrace": {
      "default": [
        {
          "id": "v1",
          "text": "가까이 다가가 아씨를 품에 안는다"
        }
      ]
    },
    "quiet_evening.annex.c.step_out": {
      "default": [
        {
          "id": "v1",
          "text": "안채에 들키기 전에 조용히 물러난다"
        }
      ]
    },
    "quiet_evening.annex.reason.need_insert": {
      "default": [
        {
          "id": "v1",
          "text": "아직 아씨의 허락을 받지 못했다."
        }
      ]
    },
    "quiet_evening.annex.ask_insert": {
      "gentle": [
        {
          "id": "ok",
          "when": "quiet_evening:can_insert()",
          "priority": 2,
          "text": "귓가에 낮게 물음을 속삭이자 {her.name} 아씨의 숨결이 잠깐 멎었다. 젖은 눈가가 떨리더니, 이내 내 등을 감싼 팔에 조심스레 힘이 들어갔다.\n\"{>her}…응… 네가 하고 싶은 대로 해도 돼… 천천히, 아프지 않게 해 줘…\"\n가늘게 끄덕이는 고개 너머로 아씨가 먼저 두 다리에 힘을 풀었다."
        },
        {
          "id": "wait",
          "fallback": true,
          "text": "낮게 묻자 {her.name} 아씨가 놀란 듯 어깨를 움츠리며 내 옷깃을 꼭 쥐었다.\n\"{>her}…아직 조금 무서워… 조금만 더 안아 주면 안 될까…?\"\n붉어진 뺨이 내 가슴에 파묻혔다. 조금 더 몸이 풀릴 때까지 기다려야 할 듯하다."
        }
      ],
      "proud": [
        {
          "id": "ok",
          "when": "quiet_evening:can_insert()",
          "priority": 2,
          "text": "조심스레 허락을 구하자 {her.name} 아씨가 붉어진 눈매로 나를 빤히 올려다보았다. 입술을 살짝 깨물더니 이내 고개를 끄덕였다.\n\"{>her}…여기까지 와서 뭘 새삼스럽게 물어봐… 좋아. 대신, 정말 조심해서 해.\"\n시선을 피하면서도 아씨의 손끝이 내 어깨를 끌어당겼다."
        },
        {
          "id": "wait",
          "fallback": true,
          "text": "물음이 떨어지자 {her.name} 아씨가 귀끝까지 붉어진 채 내 가슴을 살짝 밀어냈다.\n\"{>her}…잠깐, 너무 빠르잖아! 아직 마음 준비도 안 됐는데…\"\n부끄러운 듯 고개를 돌리는 모습에, 먼저 손길로 긴장을 풀어 주기로 했다."
        }
      ],
      "aloof": [
        {
          "id": "ok",
          "when": "quiet_evening:can_insert()",
          "priority": 2,
          "text": "낮은 물음에 {her.name} 아씨가 잠시 눈을 감고 숨을 골랐다. 이윽고 눈을 뜬 아씨가 차분하지만 뜨겁게 나를 마주 보았다.\n\"{>her}…좋다. 내 처음을 너에게 주마. …이리 오너라.\"\n흔들림 없는 대답과 함께 아씨가 조용히 몸을 열어 주었다."
        },
        {
          "id": "wait",
          "fallback": true,
          "text": "낮게 묻자 {her.name} 아씨가 잠시 숨을 삼키며 내 손목을 가볍게 붙잡았다.\n\"{>her}…조금만 더 시간을 다오. 아직은… 조금 무섭구나.\"\n조용한 눈빛이 서두르지 말라 일렀다. 조금 더 다정히 어루만져야 할 듯하다."
        }
      ],
      "default": [
        {
          "id": "ok",
          "when": "quiet_evening:can_insert()",
          "priority": 2,
          "text": "낮은 물음에 아씨가 잠시 숨을 삼키더니, 붉어진 얼굴로 조용히 고개를 끄덕였다."
        },
        {
          "id": "wait",
          "fallback": true,
          "text": "아씨가 아직은 두려운 듯 조용히 고개를 저었다. 조금 더 몸이 풀릴 때까지 기다려야 할 듯하다."
        }
      ]
    },
    "quiet_evening.annex.knock": {
      "default": [
        {
          "id": "v1",
          "text": "창호지 앞에서 숨을 고른 뒤, 안채까지 울리지 않을 만큼만 손등으로 문살을 조용히 두드렸다.\n순간 방 안의 얕은 숨소리와 옷깃 스치는 소리가 뚝 멎었다."
        }
      ]
    },
    "quiet_evening.annex.refuse": {
      "gentle": [
        {
          "id": "v1",
          "text": "잠시 숨 막히는 정적이 흐르더니, 이불을 급히 끌어 올리는 소리가 들렸다.\n\"{>girl}…누, 누구냐… 이 밤중에… 어서 돌아가거라.\"\n떨리는 목소리 너머로 문고리는 끝내 열리지 않았다. 더 머물 수 없어 조용히 툇마루에서 내려섰다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "text": "방 안쪽에서 흠칫 멈추는 기척 뒤에 날 선 목소리가 낮게 날아왔다.\n\"{>girl}…너, 거기 있었어? 당장 돌아가! 문 열 생각도 마!\"\n거친 숨소리를 애써 감추는 기척에, 나는 말없이 마당 쪽으로 발걸음을 돌렸다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "text": "짧은 침묵 뒤, 평소와 다름없이 차가운 목소리가 문틈 너머로 흘러나왔다.\n\"{>girl}…밤이 깊었다. 볼일이 없다면 이만 물러가거라.\"\n굳게 닫힌 미닫이문을 등지고 조용히 처마 밑을 벗어났다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "방 안의 기척이 멎더니 낮게 물러가라는 목소리가 들려왔다. 나는 조용히 마당으로 발을 돌렸다."
        }
      ]
    },
    "quiet_evening.annex.enter": {
      "gentle": [
        {
          "id": "first",
          "when": "game.heroine_sex_past == 0",
          "priority": 2,
          "text": "잠시 망설이던 기척 끝에, 안에서 문고리가 아주 조용히 풀렸다. 미닫이문이 손바닥만큼 열리자 호롱불 아래 붉게 달아오른 {girl.name} 아씨의 얼굴이 보였다.\n\"{>girl}…바보야, 다 들었구나… 안채에서 보기 전에 어서 들어와…\"\n방 안으로 들어서 문을 닫자, 흩어진 옷매무새를 여미던 아씨가 고개를 숙인 채 내 소매 끝을 살며시 붙잡았다."
        },
        {
          "id": "again",
          "when": "game.heroine_sex_past >= 1",
          "priority": 1,
          "text": "기척을 듣자마자 안쪽에서 조용히 문고리가 풀렸다. 문틈 너머로 먼저 손을 내민 {girl.name} 아씨의 뺨이 호롱불빛보다 붉었다.\n\"{>girl}…또 왔네… 혼자서는 자꾸 네 생각만 나서…\"\n문을 닫자마자 아씨가 말없이 내 품 쪽으로 기대왔다."
        }
      ],
      "proud": [
        {
          "id": "first",
          "when": "game.heroine_sex_past == 0",
          "priority": 2,
          "text": "한참을 머뭇거리던 발소리가 문 앞으로 다가오더니, 찰칵 하고 문고리가 풀렸다. 문틈 사이로 눈을 흘기는 {girl.name} 아씨의 귀끝까지 새빨갛게 물들어 있었다.\n\"{>girl}…거기 서 있으면 큰어머니께 들켜. 빨리 들어오기나 해.\"\n방 안으로 들어서자 아씨는 시선을 피한 채 아랫입술을 깨물며 요 끝에 걸터앉았다."
        },
        {
          "id": "again",
          "when": "game.heroine_sex_past >= 1",
          "priority": 1,
          "text": "곧바로 문고리가 풀리며 {girl.name} 아씨가 고개를 살짝 내밀었다. 붉어진 눈매로 나를 훑어보더니 소매를 잡아 안으로 끌어당겼다.\n\"{>girl}…늦었잖아. 밖에서 엿보기만 할 거였어?\"\n미닫이문이 닫히기 무섭게 아씨의 뜨거운 숨결이 가까이 닿았다."
        }
      ],
      "aloof": [
        {
          "id": "first",
          "when": "game.heroine_sex_past == 0",
          "priority": 2,
          "text": "잠시 정적이 흐른 뒤, 조용한 발소리와 함께 문고리가 풀렸다. 반쯤 열린 문 너머로 붉어진 뺨을 애써 감춘 {girl.name} 아씨가 서 있었다.\n\"{>girl}…밖은 춥다. 안채에서 알기 전에 안으로 들어오너라.\"\n문을 닫고 돌아서자, 호롱불 아래 옷깃이 흐트러진 아씨가 조용히 나를 마주 보았다."
        },
        {
          "id": "again",
          "when": "game.heroine_sex_past >= 1",
          "priority": 1,
          "text": "낮은 기척 뒤에 망설임 없이 문고리가 열렸다. 호롱불 아래 흐트러진 옷매무새 그대로 서 있던 {girl.name} 아씨가 조용히 문을 닫아 걸었다.\n\"{>girl}…기다리고 있었다. 이리 오너라.\"\n평소와 달리 젖어 있는 눈빛이 나를 향해 곧장 머물렀다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "안쪽에서 조용히 문고리가 풀렸다. 호롱불 아래 붉어진 얼굴의 {girl.name} 아씨가 문을 닫고 나를 마주 보았다."
        }
      ]
    },
    "quiet_evening.annex.begin": {
      "gentle": [
        {
          "id": "v1",
          "text": "떨리는 어깨를 감싸 안자 {girl.name} 아씨가 작은 숨을 내쉬며 내 품에 이마를 기댔다.\n\"{>girl}…소리 나면 안 되니까… 천천히 해 줘…\"\n호롱불이 흔들리는 요 위로 두 사람의 그림자가 조용히 겹쳐졌다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "text": "허리를 감싸 끌어당기자 {girl.name} 아씨가 흠칫 어깨를 떨면서도 내 목에 팔을 둘렀다.\n\"{>girl}…큰어머니께 들키면 네 탓이야. …조용히 해.\"\n붉어진 뺨을 가까이 대며 아씨가 먼저 눈을 감았다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "text": "조심스레 어깨를 안아 눕히자 {girl.name} 아씨가 길게 숨을 내쉬며 내 손등 위에 제 손을 포갰다.\n\"{>girl}…오늘 밤만큼은 아무 생각도 하지 않으련다.\"\n낮은 속삭임과 함께 뜨거운 입술이 조용히 맞닿았다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "아씨를 품에 안아 요 위로 이끌었다. 호롱불 아래 조용한 숨결이 겹쳐졌다."
        }
      ]
    },
    "quiet_evening.annex.retreat": {
      "default": [
        {
          "id": "v1",
          "text": "안채 쪽 기척이 신경 쓰여, 아씨의 손을 잠시 쥐어 준 뒤 조용히 문을 열고 마당으로 나왔다."
        }
      ]
    },
    "quiet_evening.annex.after": {
      "gentle": [
        {
          "id": "foreplay",
          "when": "game.heroine_sex_past == 0",
          "priority": 3,
          "text": "가쁜 숨을 고르던 {girl.name} 아씨가 붉어진 얼굴로 내 소매를 꼭 쥐었다가 놓았다.\n\"{>girl}…오늘, 끝까지 가지 않고 참아 줘서 고마워… 다음엔 조금 더 용기 낼게.\"\n따뜻한 여운을 남긴 채, 새벽이 오기 전에 조용히 별채를 나섰다."
        },
        {
          "id": "first",
          "when": "game.heroine_sex_past == 1",
          "priority": 2,
          "text": "호롱불 심지가 낮게 타들어 가는 방 안, 땀에 젖은 {girl.name} 아씨가 내 품에 얼굴을 묻은 채 가쁜 숨을 고르고 있었다.\n\"{>girl}…이제 정말 돌이킬 수 없게 됐네… 그래도 후회 안 해.\"\n아씨의 젖은 뺨을 쓸어 준 뒤, 새벽이 밝기 전에 조용히 미닫이문을 열고 마당으로 나왔다."
        },
        {
          "id": "again",
          "when": "game.heroine_sex_past >= 2",
          "priority": 1,
          "text": "요 위에 나란히 기대어 숨을 고르던 {girl.name} 아씨가 내 손가락을 꼭 쥐었다가 천천히 놓았다.\n\"{>girl}…조심히 들어가. 내일 낮에는 아무 일 없던 것처럼…\"\n호롱불 아래 붉게 남은 여운을 뒤로하고 조용히 별채를 나섰다."
        }
      ],
      "proud": [
        {
          "id": "foreplay",
          "when": "game.heroine_sex_past == 0",
          "priority": 3,
          "text": "흐트러진 옷깃을 여미던 {girl.name} 아씨가 붉어진 뺨을 감추며 고개를 돌렸다.\n\"{>girl}…오늘은 이쯤에서 멈추는 거야. 다음엔… 몰라, 얼른 나가!\"\n투덜거리면서도 문 앞까지 배웅하는 눈빛이 한결 부드러워져 있었다."
        },
        {
          "id": "first",
          "when": "game.heroine_sex_past == 1",
          "priority": 2,
          "text": "흐트러진 소복 자락을 끌어 올린 {girl.name} 아씨가 붉어진 얼굴을 베개에 반쯤 묻은 채 투덜거렸다.\n\"{>girl}…이제 어쩔 거야, 책임져. …얼른 나가, 해 뜨기 전에.\"\n그래도 마지막까지 내 소매를 슬쩍 놓아 주는 손끝이 따뜻했다. 나는 조용히 마당으로 빠져나왔다."
        },
        {
          "id": "again",
          "when": "game.heroine_sex_past >= 2",
          "priority": 1,
          "text": "가쁜 숨을 가라앉힌 {girl.name} 아씨가 젖은 앞머리를 쓸어 넘기며 나를 흘겨보았다.\n\"{>girl}…다음엔 좀 더 일찍 와. …조심히 가.\"\n문고리를 조용히 닫아 준 뒤 어두운 마당으로 걸음을 옮겼다."
        }
      ],
      "aloof": [
        {
          "id": "foreplay",
          "when": "game.heroine_sex_past == 0",
          "priority": 3,
          "text": "호롱불 아래 숨을 가라앉힌 {girl.name} 아씨가 조용히 옷매무새를 정돈했다.\n\"{>girl}…선을 넘지 않고 멈추어 주었구나. 이제 안채가 깨기 전에 물러가거라.\"\n조용히 미닫이문을 닫고 마당 어둠 속으로 내려섰다."
        },
        {
          "id": "first",
          "when": "game.heroine_sex_past == 1",
          "priority": 2,
          "text": "고요히 가라앉은 방 안에서 {girl.name} 아씨가 흐트러진 옷깃을 천천히 여미며 나를 바라보았다.\n\"{>girl}…네가 건넨 온기는 잊지 않겠다. 이제 날이 밝기 전에 물러가거라.\"\n깊은 눈빛을 눈에 담고, 나는 기척을 죽여 별채 툇마루를 내려섰다."
        },
        {
          "id": "again",
          "when": "game.heroine_sex_past >= 2",
          "priority": 1,
          "text": "땀이 식어 가는 밤공기 속에서 {girl.name} 아씨가 내 뺨에 잠시 손을 대었다가 거두었다.\n\"{>girl}…안채에서 깨기 전에 돌아가거라. 또 오너라.\"\n조용히 미닫이문을 닫고 마당 어둠 속으로 스며들었다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "숨결이 가라앉은 뒤, 안채에 들키지 않게 조용히 별채를 나와 마당으로 돌아왔다."
        }
      ]
    },
    "quiet_evening.annex.morning.first": {
      "gentle": [
        {
          "id": "v1",
          "text": "이른 아침, 안채 마당을 쓸다 고개를 들자 별채 툇마루에 나선 {girl.name} 아씨와 눈이 마주쳤다. 햇살 아래 드러난 아씨의 두 뺨이 단박에 붉어졌다.\n\"{>girl}…간밤에, 안채에 들키지 않고 잘 들어갔느냐…\"\n주변을 살피며 낮게 건넨 물음 끝에, 아씨가 소매 끝을 꼭 쥔 채 수줍게 고개를 숙였다. 마당을 스치는 아침 바람이 유난히 따뜻했다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "text": "새벽이슬이 채 마르지 않은 마당에서 물을 긷다 별채 쪽에서 나오는 {girl.name} 아씨와 마주쳤다. 아씨는 멈칫 서더니 귀끝까지 붉어진 채 얼른 시선을 돌렸다.\n\"{>girl}…왜 그리 빤히 보느냐. 어서 할 일이나 마저 하거라.\"\n짐짓 엄하게 일러 놓고도, 스쳐 지나가는 걸음이 평소보다 느렸다. 돌아서기 직전 아주 작게 끄덕인 고개에 간밤의 온기가 남아 있었다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "text": "아침 햇살이 별채 처마에 걸릴 무렵, 마당을 건너던 {girl.name} 아씨가 내 앞에서 잠시 걸음을 멈추었다. 안채 쪽을 한 번 살핀 뒤, 나지막한 목소리가 떨어졌다.\n\"{>girl}…간밤의 일은 입 밖에 내지 말거라. 너와 나만 알면 될 일이다.\"\n평소처럼 담담한 말투였으나, 잠시 머물다 거두어 간 눈빛만은 어제와 분명히 달라져 있었다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "이튿날 아침, 마당 너머로 별채 툇마루에 나선 {girl.name} 아씨와 눈이 마주쳤다. 간밤의 비밀을 나눈 뒤라 그런지, 짧은 시선만으로도 뺨에 붉은 기가 번졌다."
        }
      ]
    },
    "quiet_evening.annex.morning.again": {
      "gentle": [
        {
          "id": "v1",
          "text": "아침 햇살이 번진 마당에서 {girl.name} 아씨와 짧게 스쳤다. 안채 시선이 닿지 않는 담장 모퉁이에서 아씨의 손끝이 내 소매를 잠깐 스치고 지나갔다.\n\"{>girl}…오늘도 몸 상하지 않게 조심하거라. 밤이 오면… 또 기다리마.\"\n속삭임처럼 남긴 말과 함께 옅은 미소가 피었다. 아침 일이 유난히 가볍게 느껴졌다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "text": "마당을 쓸고 있는데 별채에서 나온 {girl.name} 아씨가 곁을 지나며 낮게 혀를 찼다.\n\"{>girl}…티 나게 웃지 마라. 안채에서 보면 어쩌려고.\"\n말은 그렇게 하면서도 붉어진 뺨을 소매로 가린 채 잠깐 나를 흘겨보았다. 눈꼬리에 걸린 수줍은 기색은 끝내 감추지 못했다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "text": "아침 마당에서 마주친 {girl.name} 아씨는 평소처럼 단정한 차림이었다. 그러나 곁을 지나며 아주 낮게 얹힌 목소리에는 밤사이의 여운이 그대로 배어 있었다.\n\"{>girl}…안채 눈치가 있으니 낮에는 거리를 두거라. …잘 쉬었느냐.\"\n짧은 안부만 남기고 돌아서는 뒷모습을, 나는 조용히 배웅했다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "이튿날 아침 마당에서 {girl.name} 아씨와 눈이 마주쳤다. 안채 시선을 피해 주고받은 짧은 눈인사 속에 간밤의 온기가 고요히 남아 있었다."
        }
      ]
    },
    "quiet_evening.sound": {
      "default": [
        {
          "id": "v1",
          "text": "거실 불을 낮추고 잠시 숨을 돌리던 저녁, 닫혀 있는 줄 알았던 {girl.name}의 방문이 손가락 한 마디쯤 벌어져 있었다.\n틈 사이로 스탠드 불빛이 가늘게 새어 나왔고, 그 너머에서 평소와 다른 얕은 숨소리가 들렸다."
        }
      ]
    },
    "quiet_evening.c.peek": {
      "default": [
        {
          "id": "v1",
          "text": "문틈 가까이 다가가 안을 살핀다"
        }
      ]
    },
    "quiet_evening.c.stay": {
      "default": [
        {
          "id": "v1",
          "text": "시선을 거두고 거실에 남는다"
        }
      ]
    },
    "quiet_evening.c.watch_more": {
      "default": [
        {
          "id": "v1",
          "text": "숨을 죽이고 조금 더 지켜본다"
        }
      ]
    },
    "quiet_evening.c.step_back": {
      "default": [
        {
          "id": "v1",
          "text": "이쯤에서 조용히 물러난다"
        }
      ]
    },
    "quiet_evening.c.watch_climax": {
      "default": [
        {
          "id": "v1",
          "text": "끝까지 눈을 떼지 못한다"
        }
      ]
    },
    "quiet_evening.c.step_back_late": {
      "default": [
        {
          "id": "v1",
          "text": "더 보기 전에 발걸음을 돌린다"
        }
      ]
    },
    "quiet_evening.glimpse": {
      "gentle": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "좁은 틈 너머로 홈웨어 차림 그대로 침대에 옆으로 누운 {girl.name|이} 보였다.\n베개 모서리를 쥔 손가락이 한참을 망설이다가, 이내 옷자락 아래로 조심스레 미끄러져 들어갔다.\n\"{>girl}…오빠…\"\n숨을 삼키듯 낮게 부른 이름 뒤에 얇은 어깨가 작게 움찔했다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "침대에 등을 기대고 누운 {girl.name|이} 상의를 가슴 위로 걷어 올린 채 눈을 감고 있었다.\n한 손이 하얀 가슴을 천천히 감싸 쥐는 사이, 다른 손목이 속옷 안쪽에서 조용히 움직였다.\n\"{>girl}…흐응, 뜨거워…\"\n스탠드 빛이 내려앉은 쇄골 위로 가쁜 숨결이 오르내렸다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "겉옷을 침대 발치에 밀어 둔 채, 얇은 속옷만 걸친 {girl.name|이} 다리를 살짝 벌리고 누워 있었다.\n한쪽 어깨로 흘러내린 끈은 신경도 쓰지 않고, 속옷 가장자리를 옆으로 밀어낸 손끝이 천천히 안쪽을 더듬었다.\n\"{>girl}…하아, 오빠…\"\n천이 스치는 작은 소리 사이로 젖은 숨이 번져 나왔다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "실오라기 하나 걸치지 않은 {girl.name|이} 이불을 발치로 밀어 둔 채 침대에 누워 있었다.\n붉게 선 끝을 엄지로 살살 굴리며, 벌어진 허벅지 사이로 가느다란 손가락이 천천히 오갔다.\n\"{>girl}…응, 하아… 오빠…\"\n달아오른 목덜미가 숨결에 맞춰 잘게 떨렸다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "베개를 품에 안고 옆으로 누운 알몸의 {girl.name|이} 두 무릎 사이로 손을 넣어 느리게 움직이고 있었다.\n\"{>girl}…오빠, 보고 싶어요…\"\n노란 불빛 아래 하얀 등줄기가 가늘게 오르내렸다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "등을 대고 누운 {girl.name|이} 반쯤 감긴 눈으로 제 가슴과 아랫배 너머를 천천히 쓸어내렸다.\n\"{>girl}…흐응… 여기가 자꾸…\"\n손끝이 닿는 자리에서 얕은 물소리가 조용히 울렸다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "문틈 너머, {girl.name}의 손끝이 스치자마자 얇은 어깨가 파르르 떨렸다. 아직 움직이지도 않았는데 허벅지 사이가 이미 축축하게 젖어 있었다.\n\"{>girl}…흡, 살짝 닿았는데… 오빠…\"\n귀끝까지 붉어진 얼굴 위로 얕은 숨결이 금세 가빠졌다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "손을 대는 순간 {girl.name}의 허리가 시트에서 작게 들렸다. 붉게 부푼 봉우리와 흠뻑 젖은 틈새가 숨결만으로 잘게 떨렸다.\n\"{>girl}…아읏, 오빠… 닿기만 했는데…\"\n손끝을 타고 흐르는 작은 물소리가 고요한 방 안을 금세 적셨다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "베개에 뺨을 파묻은 {girl.name|이} 귀끝까지 새빨개진 채 제 가슴과 아래를 천천히 더듬고 있었다.\n\"{>girl}…오빠 손, 여기 닿았었는데… 흐응…\"\n떨리는 손끝이 조금씩 안쪽으로 파고들었다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "침대 위에 누운 {girl.name|이} 젖은 제 손끝을 내려다보며 당황한 듯 숨을 삼켰다. 살짝 스쳤을 뿐인데 아래가 이미 흠뻑 젖어 있었다.\n\"{>girl}…어, 왜 벌써 이렇게 젖지…?\"\n잠시 멈칫하던 손가락이 이내 열기를 견디지 못한 듯 다시 움직이기 시작했다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "이불을 허리께까지 끌어 올린 {girl.name|이} 아랫입술을 깨문 채 누워 있었다.\n옷자락 아래로 들어간 손목이 서툴게 움직일 때마다 미간이 좁아졌다.\n\"{>girl}…하아, 뭐 하는 거야, 나…\"\n귀끝까지 붉어진 뺨 위로 참으려던 숨이 짧게 새어 나왔다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "상의를 가슴 위로 걷어 올린 {girl.name|이} 팔등으로 눈을 가린 채 천장을 향해 누워 있었다.\n한 손이 드러난 가슴을 어색하게 주무르는 사이, 속옷 안쪽의 손가락이 천천히 움직였다.\n\"{>girl}…읏, 진짜… 오빠 바보…\"\n팔 아래로 드러난 입술이 살짝 벌어지며 뜨거운 숨이 흩어졌다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "겉옷을 벗어 둔 채 얇은 속옷만 걸친 {girl.name|이} 베개 모서리를 꽉 움켜쥐고 있었다.\n팬티를 옆으로 젖힌 사이로 손가락이 들어가자 허벅지가 순간 팽팽하게 굳었다.\n\"{>girl}…흐응, 뜨거워…\"\n억눌린 숨결 사이로 얕은 물소리가 번지기 시작했다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "아무것도 걸치지 않은 {girl.name|이} 두 다리를 벌리고 누워 제 몸을 더듬고 있었다.\n한 손으로 가슴을 움켜쥐고, 다른 손으로 이미 젖은 틈새를 천천히 문질렀다.\n\"{>girl}…하아, 오빠…\"\n스탠드 불빛 아래 붉어진 허벅지가 잘게 떨렸다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "베개를 끌어안고 옆으로 누운 {girl.name}의 어깨가 숨결에 맞춰 작게 들썩였다.\n\"{>girl}…씨, 자꾸 생각나잖아…\"\n땀이 옅게 맺힌 쇄골 아래로 거친 숨이 오르내렸다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "침대 위에 길게 누운 {girl.name|이} 눈을 질끈 감은 채 가슴 끝과 아래를 동시에 매만졌다.\n\"{>girl}…흐응, 읏…\"\n벌어진 다리 사이로 손목이 서서히 박자를 타기 시작했다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "손이 닿는 순간 {girl.name}의 허벅지가 파르르 떨리며 안쪽으로 오므라들었다.\n\"{>girl}…하아, 읏… 살짝 닿았는데 벌써…\"\n입술을 깨물어 보았지만, 젖은 틈새를 문지르는 손끝은 멈추지 않았다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "제 몸에 손을 대는 찰나 {girl.name}의 목에서 젖은 신음이 툭 터졌다. 붉게 솟은 봉우리와 흠뻑 젖은 그곳이 숨결만으로 떨렸다.\n\"{>girl}…흐읏, 아… 스치기만 해도 찌릿거려…\"\n달아오른 허리가 시트 위에서 힘없이 비틀렸다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "베개에 얼굴을 반쯤 묻은 {girl.name|이} 입술을 깨문 채 제 가슴과 아래를 더듬고 있었다.\n\"{>girl}…오빠 손, 자꾸 생각나잖아… 읏…\"\n투덜거리는 숨결 아래로 손끝이 이미 뜨겁게 젖어 있었다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "침대 위에서 {girl.name|이} 미간을 찌푸린 채 제 아랫배를 내려다보며 가쁜 숨을 뱉었다.\n\"{>girl}…뭐야, 왜 이래… 읏…\"\n영문을 몰라 멈칫하던 손가락이 이내 저릿한 열기에 이끌려 다시 움직였다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "홈웨어를 단정히 입은 채 침대에 누운 {girl.name|이} 반쯤 감긴 눈으로 천장을 바라보고 있었다.\n잠시 멈춰 있던 손가락이 천천히 옷자락 안쪽으로 스며들었다.\n\"{>girl}…오빠.\"\n어둠 속에 낮게 떨어진 이름 뒤에 가녀린 어깨가 아주 작게 떨렸다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "상의를 가슴 위로 걷어 올린 {girl.name|이} 소리 내지 않으려 입술을 다문 채 누워 있었다.\n하얀 가슴을 감싸 쥔 손끝이 미세하게 떨렸고, 속옷 안쪽의 손목이 조용히 움직였다.\n\"{>girl}…흐읍…\"\n고요하던 숨결 끝이 얕게 흔들렸다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "겉옷을 가지런히 벗어 둔 침대 위, 얇은 속옷만 입은 {girl.name|이} 눈을 감고 있었다.\n브래지어 가장자리를 내려 붉어진 끝을 어루만지며, 팬티를 옆으로 젖힌 안쪽으로 손가락을 밀어 넣었다.\n\"{>girl}…하아, 오빠…\"\n감긴 눈꼬리 위로 붉은 열기가 얇게 번졌다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "아무것도 걸치지 않은 {girl.name|이} 시트 위에 반듯하게 누워 있었다.\n하얀 살결 위로 홍조가 번진 채, 가느다란 손가락이 젖은 틈새를 천천히 오갔다.\n\"{>girl}…오빠… 만져 주세요…\"\n나직한 속삭임이 스탠드 불빛 아래 조용히 가라앉았다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "베개에 뺨을 기댄 채 두 다리를 살짝 벌린 {girl.name|이} 가슴과 아래를 조용히 어루만졌다.\n\"{>girl}…흐응…\"\n얕은 숨소리가 작은 물소리와 겹치며 방 안을 채웠다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "스탠드 불빛 아래 눈을 감고 누운 {girl.name|이} 천천히 손을 놀리고 있었다.\n\"{>girl}…하아, 오빠…\"\n고요하던 방 안에 얇고 뜨거운 숨결이 조금씩 깊어졌다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "손끝이 스치자마자 {girl.name}의 고요하던 호흡이 뚝 끊겼다. 하얀 살결이 순식간에 붉게 물들며 물기가 번졌다.\n\"{>girl}…흐응, 닿기만 해도…\"\n반쯤 감긴 눈매가 풀린 채, 가느다란 손가락이 젖은 틈새를 파고들었다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "제 몸에 손을 얹는 순간 단정하던 입술에서 젖은 신음이 툭 흘렀다. 이미 흥건하게 젖은 살결이 손끝에 감겼다.\n\"{>girl}…아읏, 오빠… 머리가 하얘져…\"\n말끝이 풀린 나직한 속삭임과 함께 가녀린 몸이 잘게 떨렸다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "눈을 감은 {girl.name|이} 붉어진 뺨으로 제 입술과 가슴을 천천히 매만지고 있었다.\n\"{>girl}…오빠 손길이 아직도… 하아…\"\n차분하던 목소리가 가늘게 떨렸다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "침대 위에서 {girl.name|이} 제 손을 멈칫했다가 다시 천천히 움직였다. 가볍게 스쳤을 뿐인데 숨결이 이미 거칠었다.\n\"{>girl}…이상하네요… 스치기만 했는데…\"\n미간을 좁히면서도 뜨겁게 달아오른 손끝은 멈추지 못했다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "좁은 문틈 너머, 스탠드 불빛 아래 침대에 누운 {girl.name}의 뺨이 붉게 달아올라 있었다.\n\"{>girl}…오빠.\"\n젖은 손길에 맞춰 억눌린 숨소리가 조용한 방 안을 채웠다."
        }
      ]
    },
    "quiet_evening.build": {
      "gentle": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "잠시 뒤 {girl.name}의 숨결이 눈에 띄게 가빠졌다.\n옷자락 안쪽의 손목이 점점 빨라지자, 당황한 듯 다른 손으로 제 입가를 가렸다.\n\"{>girl}하아, 응… 소리 나면 안 되는데…\"\n손가락 사이로 새어 나오는 젖은 숨과 작은 물소리가 방 안에 울렸다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "걷어 올린 옷자락 아래 두 가슴이 거친 호흡에 맞춰 들썩였다.\n한 손으로 붉어진 끝을 꼬집듯 만지며, 속옷 안쪽의 손가락이 점점 빠르게 움직였다.\n\"{>girl}흐아, 응… 거기, 너무 저려요…\"\n입술을 반쯤 벌린 채 허리가 작게 뒤틀렸다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "브래지어가 반쯤 밀려 올라갔고, 젖은 팬티는 한쪽으로 완전히 젖혀져 있었다.\n손가락이 깊숙이 들락거릴 때마다 찌걱이는 소리가 방 안에 선명하게 울렸다.\n\"{>girl}아앙, 흐윽… 소리 나… 오빠…\"\n허리를 살짝 띄우며 손놀림이 한층 빨라졌다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "땀방울이 맺힌 어깨가 흔들리며 {girl.name}의 손목이 다급해졌다.\n벌어진 허벅지 사이로 맑은 물기가 번들거리며 흘러내렸다.\n\"{>girl}하아, 아앙… 오빠, 거기…\"\n시트를 구겨 쥔 반대편 손과 두 다리가 잘게 떨렸다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "땀에 젖은 가슴을 한 손으로 감싸 쥔 채, 아랫부분을 문지르는 박자가 걷잡을 수 없이 빨라졌다.\n\"{>girl}흐아, 오빠… 못 참겠어요… 아앙!\"\n달아오른 배가 숨결에 맞춰 들썩이며 젖은 소리가 방 안에 번졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "발끝까지 힘이 들어간 몸이 시트 위에서 작게 뒤채였다. 젖은 틈새를 문지르는 손끝에서 찌걱이는 소리가 이어졌다.\n\"{>girl}응, 하아… 오빠… 흐응…\"\n눈가에 옅은 물기가 맺힌 채 숨이 턱 끝까지 차올랐다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "젖은 물소리가 방 안에 선명하게 울릴 때마다 {girl.name}의 허리가 시트에서 크게 들썩였다.\n\"{>girl}아앙, 흐읏… 손이 떨려요… 금방 갈 것 같아…\"\n눈꼬리에 맑은 물기가 고인 채 숨결이 가파르게 치솟았다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "흠뻑 젖은 그곳을 손끝이 스칠 때마다 {girl.name}의 등이 활처럼 휘었다. 봉우리를 잡은 다른 손마저 힘없이 떨렸다.\n\"{>girl}하아, 아앙…! 오빠… 안 돼, 너무 세게 와요…!\"\n참지 못한 신음과 찰박이는 소리가 어둑한 방을 가득 채웠다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "손목이 빨라질수록 {girl.name}의 뺨이 더욱 붉게 달아올랐다. 두 다리가 잘게 떨리며 허리가 들렸다.\n\"{>girl}흐아, 오빠… 그때도 이렇게… 아앙!\"\n입술 깨물며 삼켰던 숨결이 젖은 신음과 함께 흘러나왔다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "빠르게 젖어 드는 감촉에 {girl.name|이} 당황한 듯 베개를 꽉 움켜쥐었다. 손끝이 스칠 때마다 허리가 제멋대로 들썩였다.\n\"{>girl}하아, 읏… 왜 이렇게 저리지…? 오빠…\"\n밀려오는 열기에 가녀린 몸이 속절없이 흔들렸다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "이불을 옆으로 밀어젖힌 {girl.name|이} 똑바로 누워 허리를 작게 비틀었다.\n땀이 맺힌 이마에 앞머리가 들러붙었고, 서투르게 문지르는 손길에 맞춰 두 다리가 오므라들었다.\n\"{>girl}하아… 씨, 왜 이렇게 뜨거워… 읏…\"\n투정처럼 내뱉은 말끝이 가늘게 갈라졌다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "걷어 올린 옷 아래로 땀에 젖은 맨가슴이 크게 오르내렸다.\n한 손으로 가슴을 움켜쥐고, 속옷 안쪽의 손가락을 빠르게 비벼 대자 젖은 소리가 선명해졌다.\n\"{>girl}하아, 읏… 가슴까지 찌릿거려… 흐응…\"\n아랫입술을 깨물어 보았지만 뜨거운 신음은 막지 못했다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "브래지어를 위로 밀어 올린 채, 팬티를 젖힌 그곳으로 손가락을 깊숙이 넣으며 허리를 들썩였다.\n\"{>girl}아앙, 하아… 소리 나잖아… 오빠…\"\n땀으로 번들거리는 어깨가 거친 숨결에 맞춰 흔들렸다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "스탠드 불빛 아래 붉게 달아오른 몸이 땀으로 빛났다. 크게 벌린 허벅지 사이로 손목이 쉴 새 없이 움직였다.\n\"{>girl}하아, 아앙… 미치겠어, 거기…!\"\n가슴을 쥔 손끝이 붉어진 봉우리를 세게 비틀었다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "땀이 흐르는 것도 신경 쓰지 않고, {girl.name|은} 허리를 튕기듯 움직이며 안쪽을 거칠게 휘저었다.\n\"{>girl}읏, 하아… 너무 뜨거워… 오빠… 아앙!\"\n거친 숨결 사이로 짧은 신음이 쉴 새 없이 쏟아졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "어깨와 두 허벅지가 잘게 떨렸다. 젖어 번들거리는 그곳을 문지르는 손길이 점점 빨라졌다.\n\"{>girl}흐아, 응… 손이 안 멈춰져… 하아…\"\n달아오른 시선이 천장을 헤매며 숨이 턱 끝까지 차올랐다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "젖은 소리가 방 안에 울려 퍼지자 {girl.name}의 허벅지가 파르르 떨리며 오므라들었다.\n\"{>girl}하아, 아앙…! 왜 이렇게 금방 달아올라… 흐읏!\"\n붉게 달아오른 목덜미 위로 땀방울이 굴러 떨어졌다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "흥건하게 젖은 그곳을 손가락이 스칠 때마다 {girl.name}의 허리가 시트 위로 튀어 올랐다.\n\"{>girl}아아, 흐읏…! 안 돼, 너무 세게 와… 오빠…!\"\n거친 숨결과 함께 뜨거운 신음이 쉴 새 없이 터져 나왔다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "시트를 움켜쥔 {girl.name}의 허리가 거칠게 들썩였다. 젖은 물소리가 방 안에 한층 커졌다.\n\"{>girl}흐아, 오빠…! 숨 참느라 죽는 줄 알았는데… 아앙!\"\n분한 듯 쏟아 내는 숨결 끝이 뜨거운 신음으로 녹아내렸다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "빠르게 차오르는 열기에 {girl.name|이} 눈을 질끈 감고 허리를 비틀었다.\n\"{>girl}하아, 읏… 왜 이래, 내 몸…!\"\n당황하면서도 멈추지 못한 손끝이 절정을 향해 치달았다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "이내 {girl.name}의 고개가 베개 위로 천천히 젖혀졌다. 고르던 호흡이 얕고 거칠게 헝클어졌다.\n옷자락 안쪽을 더듬던 손끝이 빨라지자 얇은 배가 팽팽하게 떨렸다.\n\"{>girl}흐… 들리면 어쩌려고… 못 멈추겠어요…\"\n낮은 속삭임과 달리 손목의 박자는 조금씩 더 빨라졌다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "걷어 올린 상의 아래 하얀 가슴이 가쁜 숨에 맞춰 잘게 흔들렸다.\n한 손으로 붉게 선 끝을 누르며 속옷 안쪽을 파고드는 손가락이 대담하게 움직였다.\n\"{>girl}하아, 응… 가슴까지 저려 와요… 흐윽…\"\n감긴 눈가 위로 붉은 열기가 짙게 번졌다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "젖혀진 팬티 사이로 손가락이 깊숙이 드나들 때마다 축축한 소리가 방 안에 울렸다.\n\"{>girl}흐아, 오빠… 다 젖어 버렸어요…\"\n낮고 차분하던 목소리가 젖어 가늘게 떨렸다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "하얀 몸 위로 홍조와 땀이 얇게 번졌다. 손가락이 깊숙이 오갈 때마다 {girl.name}의 목덜미가 젖혀졌다.\n\"{>girl}하아, 응… 오빠… 너무 뜨거워요…\"\n벌어진 입술 사이로 얕은 신음이 끊기듯 흘렀다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "한 손으로 가슴을 감싸 쥔 채, {girl.name|은} 반대편 손목의 속도를 거칠게 끌어올렸다.\n\"{>girl}흐윽, 오빠… 아아, 거기…!\"\n억눌렸던 숨결이 뜨거운 신음과 함께 쏟아졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "스탠드 불빛에 비친 맨살이 잘게 떨렸다. 흠뻑 젖은 그곳을 문지르는 손끝에 맞춰 허리가 들썩였다.\n\"{>girl}하아, 흐응… 멈출 수가 없어요… 너무, 좋아요…\"\n눈가에 옅은 물기가 맺힌 채 숨결이 가파르게 치솟았다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "가느다란 손가락이 젖은 안쪽을 스칠 때마다 {girl.name}의 목덜미가 뒤로 젖혀졌다.\n\"{>girl}흐아, 오빠… 숨을 고를 수가 없어요… 아아…\"\n눈가에 맑은 물기가 번진 채 붉게 물든 몸이 잘게 떨렸다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "흥건하게 젖은 소리가 방 안에 울리며 {girl.name}의 허리가 활처럼 휘었다.\n\"{>girl}아아, 오빠… 너무 좋아… 못 참겠어, 오빠…!\"\n존댓말마저 풀린 애타는 목소리가 어둠 속을 뜨겁게 채웠다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "붉게 달아오른 {girl.name}의 손끝이 오빠가 어루만졌던 자리를 그대로 더듬었다.\n\"{>girl}흐으, 오빠… 그때처럼… 아아!\"\n젖은 숨결이 가쁘게 흩어지며 어깨가 떨렸다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "거세게 밀려오는 열기에 {girl.name|이} 시트를 꽉 움켜쥐었다. 차분하던 호흡이 끝내 얕게 끊어졌다.\n\"{>girl}흐읍… 몸이 제 말을 듣지 않아요… 아아!\"\n열기 속에서 가녀린 몸이 속절없이 흔들렸다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "침대 위에서 {girl.name}의 숨결이 점점 거칠어졌다.\n\"{>girl}하아… 오빠, 읏…\"\n움직이는 손길이 빨라질수록 가녀린 몸이 잘게 떨리기 시작했다."
        }
      ]
    },
    "quiet_evening.climax": {
      "gentle": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "한계에 다다른 듯 {girl.name}의 허리가 침대 위로 둥글게 들렸다.\n시트를 움켜쥔 손등에 힘줄이 서고, 꼭 감은 눈가 끝으로 눈물 한 방울이 뺨을 타고 흘렀다.\n\"{>girl}흐아, 오빠…! 갈 것 같아요… 흑, 하아아…!\"\n크게 몸을 떤 {girl.name|이} 끝내 힘을 잃고 베개 위로 축 늘어졌다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "드러난 가슴이 크게 흔들리며 {girl.name}의 등이 침대 위로 솟구쳤다.\n가슴 끝을 쥔 손가락에 힘이 꽉 들어가고, 아래를 더듬던 손끝이 빠르게 떨렸다.\n\"{>girl}아앙, 오빠…! 가요, 가 버려요… 하아아…!\"\n길게 떨리는 신음과 함께 하얀 몸이 시트 위로 내려앉았다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "속옷만 걸친 몸이 활처럼 꺾이며 시트 위로 튀어 올랐다.\n젖은 팬티 너머로 맑은 물기가 배어 나올 만큼 거센 떨림이 온몸을 휩쓸었다.\n\"{>girl}흐아앙, 오빠…! 안쪽이 꽉 조여요… 가, 가 버려요…!\"\n눈물이 맺힌 얼굴로 작게 경련한 뒤에야 겨우 숨을 내쉬었다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "허리가 활처럼 휘어지며 땀에 젖은 두 가슴이 출렁였다. 시트를 움켜쥔 손끝이 하얗게 질렸다.\n\"{>girl}아앙, 오빠…! 오빠, 오빠아…! 하아아, 가 버려요…!\"\n젖은 허벅지가 바르르 떨리며 뜨거운 열기가 시트 위로 번졌다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "발끝까지 팽팽하게 젖혀진 몸이 침대 위에서 크게 튀어 올랐다. 꼭 감은 눈가에서 눈물이 흘러내렸다.\n\"{>girl}흐아, 오빠…! 너무 좋아요… 아앙, 하아아…!\"\n길게 떨리던 몸이 베개 위로 힘없이 무너졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "허리가 공중으로 번쩍 들리며 참던 숨이 한꺼번에 터져 나왔다.\n\"{>girl}으응, 하아…! 오빠, 안아 줘요… 흐아앙, 가, 가요…!\"\n젖은 신음이 방 안을 울린 뒤 붉게 달아오른 몸이 시트 위로 가라앉았다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "한계까지 달아오른 몸이 활처럼 꺾이며 시트 위로 크게 튀어 올랐다. 젖은 허벅지가 바르르 떨렸다.\n\"{>girl}아앙, 오빠…! 머리가 하얘져요… 가, 가 버려요… 하아아…!\"\n눈물이 맺힌 얼굴로 길게 경련한 뒤에야 뜨거운 숨을 내쉬며 축 늘어졌다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "발끝까지 팽팽하게 젖혀진 몸이 크게 튀어 오르며 격렬하게 떨렸다. 뜨거운 물기가 시트 위로 흥건하게 번졌다.\n\"{>girl}흐아앙, 오빠…! 안 돼, 멈추질 않아요… 오빠아…! 하아아아…!\"\n온몸이 잘게 떨리다 베개 위로 힘없이 무너졌다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "깨물던 아랫입술이 스르르 풀리며 {girl.name}의 등이 시트 위로 젖혀졌다.\n발끝까지 팽팽하게 힘이 들어간 채 시트를 구겨 쥔 순간, 젖은 소리가 진하게 번졌다.\n\"{>girl}아, 잠깐, 진짜…! 오빠…! 아앙, 하아…!\"\n베개에 얼굴을 파묻듯 고개를 돌리며 터져 나온 신음이 어둠 속을 울렸다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "걷어 올린 옷 아래로 맨가슴이 출렁이며 {girl.name}의 허리가 번쩍 들렸다.\n\"{>girl}흐아, 안 돼, 가 버릴 것 같아…! 오빠…! 아앙, 하아아…!\"\n두 눈을 질끈 감은 채 붉게 달아오른 어깨가 한동안 멈추지 않고 들썩였다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "속옷만 입은 몸이 격렬하게 활처럼 휘었다. 젖혀진 팬티 사이로 뜨거운 물기가 시트를 적셨다.\n\"{>girl}아, 아앙…! 못 참겠어… 가 버린다고, 오빠…! 하아아…!\"\n뜨거운 신음을 쏟아 내며 몇 차례나 몸을 떨었다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "땀으로 반짝이는 몸이 시트 위로 크게 젖혀졌다. 두 손으로 시트를 움켜쥔 채 허리가 튀어 올랐다.\n\"{>girl}아앙, 오빠…! 미치겠어… 가, 가 버린다고…! 하아아…!\"\n벌어진 허벅지가 바르르 떨리며 가쁜 숨이 쏟아졌다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "붉게 달아오른 허리가 크게 솟구쳤다. 고개를 옆으로 흔들며 뜨거운 숨을 터뜨렸다.\n\"{>girl}흐아, 안 돼…! 오빠…! 아앙, 하아…!\"\n땀에 젖은 가슴이 거칠게 오르내리며 침대 위로 쓰러졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "온몸이 팽팽하게 활처럼 휘어지더니, 젖은 물소리와 함께 절정이 터져 나왔다.\n\"{>girl}으응, 앗…! 오빠, 좋아해…! 흐아앙, 하아아…!\"\n짧은 고백을 쏟아 낸 뒤 붉어진 얼굴을 베개에 파묻었다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "붉게 달아오른 허리가 시트 위로 번쩍 들리며 참던 숨이 한꺼번에 터져 나왔다.\n\"{>girl}아앙, 오빠…! 너무 좋잖아… 가, 가 버린다고…! 하아아…!\"\n눈을 질끈 감은 채 두 허벅지가 거세게 떨리다 침대 위로 쓰러졌다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "온몸이 땀과 열기로 번들거리며 활처럼 크게 휘어졌다. 손끝을 타고 흐르는 물기와 함께 거센 떨림이 덮쳤다.\n\"{>girl}흐아앙, 안 돼, 너무 세게 와…! 오빠, 좋아해…! 아아앙…!\"\n붉어진 얼굴을 베개에 파묻고 거칠게 숨을 몰아쉬었다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "숨이 턱 끝까지 차오른 순간 {girl.name}의 두 눈이 질끈 감기며 가는 허리가 시트 위로 솟아올랐다.\n한 손으로 입술을 틀어막았지만 얕은 흐느낌이 손가락 사이로 새어 나왔다.\n\"{>girl}흐읍… 오빠…! 으응, 하아…!\"\n눈가를 적신 채 길게 몸을 떨고 나서야 천천히 시트 위로 가라앉았다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "걷어 올린 옷 아래 하얀 가슴이 잘게 떨리며 {girl.name}의 목덜미가 베개 위로 젖혀졌다.\n\"{>girl}흐아, 오빠…! 한계예요… 아아, 하아…!\"\n젖은 목소리가 어둠 속에 길게 번졌다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "가녀린 몸이 활처럼 휘어지며 시트를 꽉 움켜쥐었다. 젖은 속옷 사이로 뜨거운 열기가 번졌다.\n\"{>girl}아아, 오빠…! 머리가 하얘져요… 흐으응, 하아…!\"\n눈가에 맑은 눈물이 고인 채 깊게 경련했다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "하얀 몸이 붉게 물든 채 침대 위로 활처럼 솟아올랐다. 삼키려던 신음이 끝내 입술 사이로 흘러넘쳤다.\n\"{>girl}흐아, 오빠…! 가 버려요… 아아, 하아아…!\"\n땀에 젖은 몸이 길게 떨리다가 시트 위로 풀려 내렸다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "발끝까지 힘이 들어간 몸이 크게 경련했다. 한 손으로 입가를 가렸지만 젖은 흐느낌은 감추지 못했다.\n\"{>girl}흐읍, 오빠…! 너무 뜨거워요… 가, 갈 것 같아요… 하아아…!\"\n온몸의 힘이 빠진 듯 베개 위로 고개가 떨어졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "스탠드 불빛 아래 허리가 크게 젖혀지며 억눌렸던 숨이 한꺼번에 터져 나왔다.\n\"{>girl}아아… 오빠, 좋아해요… 흐으응, 하아…!\"\n눈가를 적신 채 한참을 작게 떨고 나서야 긴 숨을 내쉬었다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "하얀 몸이 붉게 물든 채 활처럼 젖혀지며 깊은 떨림이 밀려왔다. 손가락 사이로 젖은 흐느낌이 흘러넘쳤다.\n\"{>girl}흐아, 오빠…! 더는 못 버텨요… 가 버려요… 아아, 하아아…!\"\n눈꼬리에 맑은 눈물이 맺힌 채 한참을 떨다가 힘없이 가라앉았다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "발끝까지 팽팽하게 힘이 들어간 몸이 몇 차례나 크게 경련했다.\n\"{>girl}아아, 오빠…! 너무 좋아, 미칠 것 같아… 안아 줘… 하아아…!\"\n경어마저 풀린 젖은 숨결이 방 안에 울린 뒤, 붉어진 몸이 시트 위로 천천히 풀려 내렸다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "이내 {girl.name}의 등이 활처럼 휘며 시트를 움켜쥐었다.\n\"{>girl}하아… 오빠…!\"\n억눌린 신음과 함께 온몸이 잘게 떨리더니, 긴 숨을 내쉬며 침대 위로 내려앉았다."
        }
      ]
    },
    "quiet_evening.afterglow": {
      "gentle": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "떨림이 잦아든 방 안에 거친 숨소리만 남았다. {girl.name|은} 옆으로 돌아누워 베개를 꼭 끌어안았다.\n\"{>girl}하아… 어떡해, 너무 뜨거웠어… 오빠가 알면 어쩌지…\"\n이불을 코끝까지 끌어올리는 얼굴에 아직 다 식지 않은 홍조가 남아 있었다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "거친 숨을 고르던 {girl.name|이} 그제야 걷어 올려져 있던 상의를 황급히 내리며 베개에 얼굴을 묻었다.\n\"{>girl}하아… 너무 좋았어… 오빠…\"\n작게 중얼거리는 목소리에 수줍은 숨결이 길게 남았다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "땀을 식히던 {girl.name|이} 젖어 버린 아랫부분을 의식한 듯 얼굴을 붉히며 이불을 턱밑까지 끌어당겼다.\n\"{>girl}하아… 나 진짜 어떡해요, 오빠…\"\n달아오른 뺨 위로 가쁜 숨결이 천천히 가라앉았다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "땀에 젖은 몸 위로 이불을 끌어 덮은 {girl.name|이} 나른하게 눈을 감은 채 긴 숨을 내쉬었다.\n\"{>girl}하아… 온몸이 다 풀려 버렸어… 오빠 품에 안기고 싶다…\"\n뺨 위의 홍조가 쉽게 식지 않았다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "옆으로 돌아누워 베개를 끌어안은 어깨가 잔잔히 오르내렸다.\n\"{>girl}…하아, 시트 다 젖었네… 내일 얼굴 빨개질 텐데…\"\n조용해진 방 안에 잔잔한 숨소리만 남았다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "힘이 빠진 몸을 이불 속에 파묻은 채 {girl.name|은} 눈을 조용히 감았다.\n\"{>girl}하아… 오빠… 꿈에 나와 줘요…\"\n나직한 속삭임이 스탠드 불빛 아래 잔잔히 흩어졌다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "거친 숨을 고르던 {girl.name|이} 아직도 잘게 떨리는 두 다리를 이불 속에 감췄다.\n\"{>girl}하아… 조금만 만져도 이렇게… 오빠, 못됐어…\"\n나른하게 감긴 눈가 위로 촉촉한 여운이 길게 남았다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "힘이 다 빠진 몸을 베개에 맡긴 채 {girl.name|은} 젖은 손끝을 바라보며 가쁜 숨을 내쉬었다.\n\"{>girl}하아… 오빠… 혼자선 부족해요… 계속 뜨거워…\"\n녹아내린 목소리가 불빛 아래 잔잔히 흩어졌다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "이불을 턱 밑까지 끌어올린 {girl.name|이} 귀끝까지 새빨개진 채 조용히 숨을 골랐다.\n\"{>girl}하아… 오빠 손이 더 뜨거웠는데…\"\n낮은 속삭임이 베개 너머로 스며들었다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "땀에 젖은 앞머리를 쓸어 넘기며 {girl.name|이} 아직도 저릿하게 울리는 아랫배 위에 손을 얹었다.\n\"{>girl}하아… 내 몸 왜 이러지…\"\n붉어진 뺨을 베개에 파묻으며 긴 한숨을 내쉬었다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "가쁜 숨을 몰아쉬던 {girl.name|이} 이마에 팔을 얹은 채 천장을 바라보며 한숨을 내쉬었다.\n\"{>girl}하아… 미쳤나 봐… 내일 오빠 얼굴 어떻게 보려고…\"\n붉어진 귀끝을 가리는 듯 옆으로 돌아누우며 이불을 끌어당겼다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "숨을 고르던 {girl.name|이} 걷어 올려진 옷자락을 황급히 끌어내리며 이불을 뒤집어썼다.\n\"{>girl}하아… 다 오빠 때문이야, 진짜…\"\n투덜거리는 목소리 끝에 식지 않은 숨결이 묻어 있었다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "축 늘어진 {girl.name|이} 땀에 젖은 목덜미를 쓸어내리며 길게 숨을 토했다.\n\"{>girl}하아… 이러다 진짜 오빠 방으로 가 버리는 거 아냐…\"\n붉어진 뺨을 베개에 묻은 채 작게 한숨을 흘렸다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "이불을 끌어올린 {girl.name|이} 나른한 눈빛으로 천장을 바라보며 숨을 골랐다.\n\"{>girl}하아… 오빠, 진짜 언제 눈치챌 건데…\"\n땀이 식어 가는 쇄골 위로 잔잔한 호흡이 이어졌다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "옆으로 돌아누운 어깨가 이불 자락에 반쯤 감겼다. 붉게 물든 귀끝이 눈에 띄었다.\n\"{>girl}…하아, 기운 다 빠졌어… 바보…\"\n낮게 잠긴 목소리가 어둠 속으로 가라앉았다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "땀에 젖은 앞머리를 쓸어 넘기며 {girl.name|은} 이불을 가슴께까지 끌어당긴 채 눈을 감았다.\n\"{>girl}하아… 오빠 때문에 망했네… 빨리 자야지…\"\n방 안에 서서히 평온한 숨소리가 돌아왔다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "이마에 팔을 얹고 숨을 고르던 {girl.name}의 어깨가 아직도 작게 들썩였다.\n\"{>girl}하아… 몸이 왜 이렇게 쉽게 달아올라… 다 오빠 탓이야…\"\n투덜거리는 말끝에 나른한 숨결이 배어 있었다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "기운이 다 빠진 듯 이불 위로 축 늘어진 {girl.name|이} 붉어진 귀끝을 감추려 옆으로 돌아누웠다.\n\"{>girl}하아… 미치겠네, 혼자서도 이렇게… 오빠, 빨리 책임져…\"\n낮게 잠긴 목소리가 어둠 속으로 가라앉았다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "베개에 얼굴을 파묻은 {girl.name|이} 붉어진 목덜미를 쓸어내리며 길게 숨을 내쉬었다.\n\"{>girl}하아… 눈 감고 버텼던 게 바보 같잖아…\"\n중얼거리는 뺨의 열기가 좀처럼 식지 않았다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "천장을 바라보며 거친 숨을 가라앉히던 {girl.name|이} 미간을 살짝 좁혔다.\n\"{>girl}하아… 나 어떻게 된 거 아냐…\"\n이불을 턱 밑까지 끌어당기는 얼굴이 여전히 새빨갰다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "한참을 움직이지 못하고 누워 있던 {girl.name|이} 천천히 손을 거두며 눈가를 손등으로 눌렀다.\n\"{>girl}…하아. 내일은 아무 일 없던 것처럼 굴어야죠.\"\n낮게 읊조린 뒤 조용히 옆으로 돌아누워 이불을 여몄다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "거친 숨을 가라앉힌 {girl.name|이} 걷어 올렸던 상의를 천천히 내려 정리하며 한숨을 내쉬었다.\n\"{>girl}…하아. 도무지 제어가 안 되네요…\"\n붉게 물든 뺨을 베개에 묻은 채 조용히 숨을 골랐다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "땀에 젖은 몸을 천천히 일으킨 {girl.name|이} 이불을 끌어당겨 어깨까지 덮었다.\n\"{>girl}…하아. 오빠…\"\n부드럽게 풀린 눈가가 어둠 속에 고요히 감겼다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "땀에 젖은 몸을 이불 속에 조용히 감춘 {girl.name|이} 잔잔한 숨을 내쉬었다.\n\"{>girl}…하아. 언제쯤 솔직하게 말씀드릴 수 있을까요.\"\n낮은 목소리가 밤공기 속에 스며들었다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "옆으로 돌아누운 어깨 위로 스탠드 불빛이 부드럽게 내려앉았다.\n\"{>girl}…하아. 내일 아침엔 모른 척해 주세요, 오빠.\"\n이불 너머로 붉어진 뺨이 살짝 비쳤다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "힘이 풀린 몸을 베개에 맡긴 채 {girl.name|은} 붉어진 눈가를 천천히 감았다.\n\"{>girl}…하아. 잘 자요, 오빠.\"\n고요해진 방 안에 규칙적인 숨소리만 남았다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "거친 숨을 천천히 가라앉힌 {girl.name|이} 붉게 물든 손끝을 내려다보며 작게 한숨을 내쉬었다.\n\"{>girl}…하아. 너무 쉽게 무너져 버리네요…\"\n풀린 눈가가 어둠 속에 고요히 감겼다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "힘이 빠진 몸을 이불 속에 묻은 {girl.name|이} 아직도 떨리는 숨결을 고르며 낮게 속삭였다.\n\"{>girl}…하아. 혼자서는 진정이 안 되네요… 오빠.\"\n붉어진 뺨 위로 스탠드 불빛이 잔잔히 내려앉았다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "땀이 식어 가는 눈가를 손등으로 누르며 {girl.name|이} 조용히 옆으로 돌아누웠다.\n\"{>girl}…하아. 모른 척하지 말 걸 그랬나요…\"\n낮게 읊조리는 목소리에 깊은 숨결이 배어 있었다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "이불을 어깨까지 끌어올린 {girl.name|이} 아직도 열기가 남은 아랫배를 가만히 짚었다.\n\"{>girl}…하아. 요즘 유난히 나른하네요…\"\n낮게 읊조린 뒤 천천히 눈을 감았다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "거친 숨이 조금씩 잦아들며 방 안에 다시 고요가 내려앉았다.\n\"{>girl}…하아…\"\n붉어진 뺨을 베개에 묻은 채 이불을 끌어당기는 모습 위로 스탠드 불빛만 잔잔히 머물렀다."
        }
      ]
    },
    "quiet_evening.away": {
      "default": [
        {
          "id": "v1",
          "text": "더는 머물러서는 안 된다는 생각에, 바닥이 삐걱이지 않도록 조심스레 발을 떼어 문틈에서 물러났다.\n거실로 돌아와 자리에 앉았지만, 방금 눈앞을 스쳐 간 붉은 기색과 떨리던 숨소리가 한동안 귓가에서 떠나지 않았다."
        }
      ]
    },
    "quiet_evening.leave": {
      "default": [
        {
          "id": "v1",
          "text": "그 이상 신경 쓰지 않기로 하고 조용히 등을 돌렸다.\n거실 불빛 아래 잠시 눈을 감고 숨을 고르자, 어느새 방 너머의 기척도 밤의 정적 속으로 스며들었다."
        }
      ]
    },
    "quiet_evening.past.sound": {
      "default": [
        {
          "id": "v1",
          "text": "사당 쪽 향불마저 사그라든 깊은 밤이었다. 마당 귀퉁이 물독을 덮고 돌아서려는데, 별채 처마 밑에서 발이 저절로 멎었다.\n상중이라 늘 일찍 불을 끄던 방 창호지에 희미한 호롱불빛이 어리고 있었다. 적막 너머로 옷감이 바스락거리는 소리와 억눌린 숨결이 가늘게 새어 나왔다."
        }
      ]
    },
    "quiet_evening.past.c.peek": {
      "default": [
        {
          "id": "v1",
          "text": "침을 묻힌 손끝으로 창호지에 작은 구멍을 낸다"
        }
      ]
    },
    "quiet_evening.past.c.stay": {
      "default": [
        {
          "id": "v1",
          "text": "기척을 죽이고 마당 쪽으로 물러난다"
        }
      ]
    },
    "quiet_evening.past.c.watch_more": {
      "default": [
        {
          "id": "v1",
          "text": "구멍에 눈을 댄 채 숨을 죽이고 더 바라본다"
        }
      ]
    },
    "quiet_evening.past.c.step_back": {
      "default": [
        {
          "id": "v1",
          "text": "더 보기 전에 툇마루에서 내려선다"
        }
      ]
    },
    "quiet_evening.past.c.watch_climax": {
      "default": [
        {
          "id": "v1",
          "text": "창살을 붙든 채 끝까지 지켜본다"
        }
      ]
    },
    "quiet_evening.past.c.step_back_late": {
      "default": [
        {
          "id": "v1",
          "text": "지금이라도 조용히 자리를 뜬다"
        }
      ]
    },
    "quiet_evening.past.glimpse": {
      "gentle": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "작은 구멍 너머로 흰 소복 차림 그대로 요 위에 옆으로 누운 {girl.name} 아씨가 보였다.\n이불 끝을 쥔 손가락이 한참을 망설이다가, 치마폭 아래로 조심스레 스며들었다.\n\"{>girl}…상중에 불효녀가…\"\n낮게 삼킨 숨 뒤에 얇은 어깨가 작게 움찔했다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "호롱불 아래, {girl.name} 아씨가 저고리 고름을 풀고 가슴 위로 걷어 올린 채 눈을 감고 있었다.\n한 손이 하얀 가슴을 천천히 감싸 쥐는 사이, 다른 손목이 치마 안쪽에서 조용히 움직였다.\n\"{>girl}…흐응, 뜨거워…\"\n등잔불이 내려앉은 쇄골 위로 가쁜 숨결이 오르내렸다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "소복을 병풍 옆에 벗어 둔 채, 얇은 속적삼과 속곳만 걸친 {girl.name} 아씨가 다리를 살짝 벌리고 누워 있었다.\n흘러내린 옷깃은 신경도 쓰지 않고, 속곳 안쪽으로 들어간 손끝이 천천히 움직였다.\n\"{>girl}…하아…\"\n천이 스치는 작은 소리 사이로 젖은 숨이 번져 나왔다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "실오라기 하나 걸치지 않은 {girl.name} 아씨가 이불을 발치로 밀어 둔 채 요 위에 누워 있었다.\n붉게 선 끝을 엄지로 살살 굴리며, 벌어진 허벅지 사이로 가느다란 손가락이 천천히 오갔다.\n\"{>girl}…응, 하아… 보고 싶어…\"\n달아오른 목덜미가 숨결에 맞춰 잘게 떨렸다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "목침을 끌어안고 옆으로 누운 알몸의 {girl.name} 아씨가 두 무릎 사이로 손을 넣어 느리게 움직이고 있었다.\n\"{>girl}…제발, 안아 줘…\"\n호롱불 아래 하얀 등줄기가 가늘게 오르내렸다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "요 위에 등을 대고 누운 {girl.name} 아씨가 반쯤 감긴 눈으로 가슴과 아랫배 너머를 천천히 쓸어내렸다.\n\"{>girl}…흐응… 여기가 자꾸…\"\n손끝이 닿는 자리에서 얕은 물소리가 조용히 울렸다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "창호지 너머, {girl.name} 아씨의 손끝이 스치자마자 얇은 어깨가 파르르 떨렸다. 아직 움직이지도 않았는데 속곳 안쪽이 이미 축축하게 젖어 있었다.\n\"{>girl}…흡, 살짝 닿았는데…\"\n귀끝까지 붉어진 얼굴 위로 얕은 숨결이 금세 가빠졌다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "손을 대는 순간 {girl.name} 아씨의 허리가 요 위에서 작게 들렸다. 붉게 부푼 봉우리와 흠뻑 젖은 틈새가 숨결만으로 잘게 떨렸다.\n\"{>girl}…아읏, 닿기만 했는데…\"\n손끝을 타고 흐르는 작은 물소리가 고요한 별채를 금세 적셨다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "요 위에 누운 {girl.name} 아씨가 젖은 제 손끝을 내려다보며 당황한 듯 숨을 삼켰다. 살짝 스쳤을 뿐인데 아래가 이미 흠뻑 젖어 있었다.\n\"{>girl}…어, 왜 벌써 이렇게 젖지…?\"\n잠시 멈칫하던 손가락이 이내 열기를 견디지 못한 듯 다시 움직이기 시작했다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "이불을 허리께까지 끌어 올린 {girl.name} 아씨가 아랫입술을 깨문 채 누워 있었다.\n소복 치마폭 아래로 들어간 손목이 서툴게 움직일 때마다 미간이 좁아졌다.\n\"{>girl}…하아, 뭐 하는 거야, 나…\"\n귀끝까지 붉어진 뺨 위로 참으려던 숨이 짧게 새어 나왔다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "저고리 고름을 풀어 가슴 위로 걷어 올린 {girl.name} 아씨가 팔등으로 눈을 가린 채 누워 있었다.\n한 손이 드러난 가슴을 어색하게 주무르는 사이, 속곳 안쪽의 손가락이 천천히 움직였다.\n\"{>girl}…읏, 진짜… 바보…\"\n팔 아래로 드러난 입술이 살짝 벌어지며 뜨거운 숨이 흩어졌다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "겉옷을 벗어 둔 채 얇은 속적삼만 걸친 {girl.name} 아씨가 이불 끝을 꽉 움켜쥐고 있었다.\n속곳을 옆으로 젖힌 사이로 손가락이 들어가자 허벅지가 순간 팽팽하게 굳었다.\n\"{>girl}…흐응, 뜨거워…\"\n억눌린 숨결 사이로 얕은 물소리가 번지기 시작했다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "아무것도 걸치지 않은 {girl.name} 아씨가 두 다리를 벌리고 누워 제 몸을 더듬고 있었다.\n한 손으로 가슴을 움켜쥐고, 다른 손으로 이미 젖은 틈새를 천천히 문질렀다.\n\"{>girl}…하아, 읏…\"\n호롱불 아래 붉어진 허벅지가 잘게 떨렸다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "목침을 끌어안고 옆으로 누운 {girl.name} 아씨의 어깨가 숨결에 맞춰 작게 들썩였다.\n\"{>girl}…씨, 자꾸 생각나잖아…\"\n땀이 옅게 맺힌 쇄골 아래로 거친 숨이 오르내렸다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "요 위에 길게 누운 {girl.name} 아씨가 눈을 질끈 감은 채 가슴 끝과 아래를 동시에 매만졌다.\n\"{>girl}…흐응, 읏…\"\n벌어진 다리 사이로 손목이 서서히 박자를 타기 시작했다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "손이 닿는 순간 {girl.name} 아씨의 허벅지가 파르르 떨리며 안쪽으로 오므라들었다.\n\"{>girl}…하아, 읏… 살짝 닿았는데 벌써…\"\n입술을 깨물어 보았지만, 젖은 틈새를 문지르는 손끝은 멈추지 않았다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "제 몸에 손을 대는 찰나 {girl.name} 아씨의 목에서 젖은 신음이 툭 터졌다. 붉게 솟은 봉우리와 흠뻑 젖은 그곳이 숨결만으로 떨렸다.\n\"{>girl}…흐읏, 아… 스치기만 해도 찌릿거려…\"\n달아오른 허리가 요 위에서 힘없이 비틀렸다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "요 위에서 {girl.name} 아씨가 미간을 찌푸린 채 제 아랫배를 내려다보며 가쁜 숨을 뱉었다.\n\"{>girl}…뭐야, 왜 이래… 읏…\"\n영문을 몰라 멈칫하던 손가락이 이내 저릿한 열기에 이끌려 다시 움직였다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "흰 소복을 단정히 입은 채 요 위에 누운 {girl.name} 아씨가 반쯤 감긴 눈으로 천장을 바라보고 있었다.\n잠시 멈춰 있던 손가락이 천천히 치마 안쪽으로 스며들었다.\n\"{>girl}…이러면 안 되거늘.\"\n적막 속에 낮게 떨어진 숨결 뒤에 가녀린 어깨가 아주 작게 떨렸다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "저고리 고름을 풀고 가슴 위로 걷어 올린 {girl.name} 아씨가 소리 내지 않으려 입술을 다문 채 누워 있었다.\n하얀 가슴을 감싸 쥔 손끝이 미세하게 떨렸고, 속곳 안쪽의 손목이 조용히 움직였다.\n\"{>girl}…흐읍…\"\n고요하던 숨결 끝이 얕게 흔들렸다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "소복을 가지런히 벗어 둔 요 위, 얇은 속적삼만 입은 {girl.name} 아씨가 눈을 감고 있었다.\n옷깃을 살짝 내려 붉어진 끝을 어루만지며, 속곳을 옆으로 젖힌 안쪽으로 손가락을 밀어 넣었다.\n\"{>girl}…하아…\"\n감긴 눈꼬리 위로 붉은 열기가 얇게 번졌다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "아무것도 걸치지 않은 {girl.name} 아씨가 명주 요 위에 반듯하게 누워 있었다.\n하얀 살결 위로 홍조가 번진 채, 가느다란 손가락이 젖은 틈새를 천천히 오갔다.\n\"{>girl}…하아… 만져 다오…\"\n나직한 속삭임이 호롱불 아래 조용히 가라앉았다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "목침에 뺨을 기댄 채 두 다리를 살짝 벌린 {girl.name} 아씨가 가슴과 아래를 조용히 어루만졌다.\n\"{>girl}…흐응…\"\n얕은 숨소리가 작은 물소리와 겹치며 별채를 채웠다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "등잔불 아래 눈을 감고 누운 {girl.name} 아씨가 천천히 손을 놀리고 있었다.\n\"{>girl}…하아…\"\n고요하던 별채에 얇고 뜨거운 숨결이 조금씩 깊어졌다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "손끝이 스치자마자 {girl.name} 아씨의 고요하던 호흡이 뚝 끊겼다. 하얀 살결이 순식간에 붉게 물들며 물기가 번졌다.\n\"{>girl}…흐응, 닿기만 하여도…\"\n반쯤 감긴 눈매가 풀린 채, 가느다란 손가락이 젖은 틈새를 파고들었다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "제 몸에 손을 얹는 순간 단정하던 입술에서 젖은 신음이 툭 흘렀다. 이미 흥건하게 젖은 살결이 손끝에 감겼다.\n\"{>girl}…아읏… 머리가 하얘져…\"\n말끝이 풀린 나직한 속삭임과 함께 가녀린 몸이 잘게 떨렸다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "요 위에서 {girl.name} 아씨가 제 손을 멈칫했다가 다시 천천히 움직였다. 가볍게 스쳤을 뿐인데 숨결이 이미 거칠었다.\n\"{>girl}…괴이하구나… 스치기만 했는데…\"\n미간을 좁히면서도 뜨겁게 달아오른 손끝은 멈추지 못했다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "창호지 너머 호롱불 아래, 요 위에 누운 {girl.name} 아씨의 뺨이 붉게 달아올라 있었다.\n\"{>girl}…하아.\"\n젖은 손길에 맞춰 억눌린 숨소리가 별채를 채웠다."
        }
      ]
    },
    "quiet_evening.past.build": {
      "gentle": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "잠시 뒤 {girl.name} 아씨의 숨결이 눈에 띄게 가빠졌다.\n치마 안쪽의 손목이 점점 빨라지자, 당황한 듯 다른 손으로 제 입가를 가렸다.\n\"{>girl}하아, 응… 안채에 소리 들리면 안 되는데…\"\n손가락 사이로 새어 나오는 젖은 숨과 작은 물소리가 별채에 울렸다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "걷어 올린 저고리 아래 두 가슴이 거친 호흡에 맞춰 들썩였다.\n한 손으로 붉어진 끝을 꼬집듯 만지며, 속곳 안쪽의 손가락이 점점 빠르게 움직였다.\n\"{>girl}흐아, 응… 거기, 너무 저려…\"\n입술을 반쯤 벌린 채 허리가 작게 뒤틀렸다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "속적삼 깃이 완전히 벌어졌고, 젖은 속곳 사이로 손가락이 깊숙이 들락거릴 때마다 찌걱이는 소리가 울렸다.\n\"{>girl}아앙, 흐윽… 소리 나…\"\n허리를 살짝 띄우며 손놀림이 한층 빨라졌다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "땀방울이 맺힌 어깨가 흔들리며 {girl.name} 아씨의 손목이 다급해졌다.\n벌어진 허벅지 사이로 맑은 물기가 번들거리며 흘러내렸다.\n\"{>girl}하아, 아앙… 거기, 너무 뜨거워…\"\n요를 구겨 쥔 반대편 손과 두 다리가 잘게 떨렸다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "땀에 젖은 가슴을 한 손으로 감싸 쥔 채, 아랫부분을 문지르는 박자가 걷잡을 수 없이 빨라졌다.\n\"{>girl}흐아… 못 참겠어… 아앙!\"\n달아오른 배가 숨결에 맞춰 들썩이며 젖은 소리가 방 안에 번졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "발끝까지 힘이 들어간 몸이 비단 요 위에서 작게 뒤채였다. 젖은 틈새를 문지르는 손끝에서 찌걱이는 소리가 이어졌다.\n\"{>girl}응, 하아… 흐응…\"\n눈가에 옅은 물기가 맺힌 채 숨이 턱 끝까지 차올랐다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "젖은 물소리가 별채 안에 선명하게 울릴 때마다 {girl.name} 아씨의 허리가 요 위에서 크게 들썩였다.\n\"{>girl}아앙, 흐읏… 손이 떨려… 금방 갈 것 같아…\"\n눈꼬리에 맑은 물기가 고인 채 숨결이 가파르게 치솟았다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "흠뻑 젖은 그곳을 손끝이 스칠 때마다 {girl.name} 아씨의 등이 활처럼 휘었다. 봉우리를 잡은 다른 손마저 힘없이 떨렸다.\n\"{>girl}하아, 아앙…! 안 돼, 너무 세게 와…!\"\n참지 못한 신음과 찰박이는 소리가 고요한 별채를 가득 채웠다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "빠르게 젖어 드는 감촉에 {girl.name} 아씨가 당황한 듯 목침을 꽉 움켜쥐었다. 손끝이 스칠 때마다 허리가 제멋대로 들썩였다.\n\"{>girl}하아, 읏… 왜 이렇게 저리지…?\"\n밀려오는 열기에 가녀린 몸이 속절없이 흔들렸다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "이불을 옆으로 밀어젖힌 {girl.name} 아씨가 똑바로 누워 허리를 작게 비틀었다.\n땀이 맺힌 이마에 앞머리가 들러붙었고, 서투르게 문지르는 손길에 맞춰 두 다리가 오므라들었다.\n\"{>girl}하아… 왜 이렇게 뜨거워… 읏…\"\n투정처럼 내뱉은 말끝이 가늘게 갈라졌다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "걷어 올린 저고리 아래로 땀에 젖은 맨가슴이 크게 오르내렸다.\n한 손으로 가슴을 움켜쥐고, 속곳 안쪽의 손가락을 빠르게 비벼 대자 젖은 소리가 선명해졌다.\n\"{>girl}하아, 읏… 가슴까지 찌릿거려… 흐응…\"\n아랫입술을 깨물어 보았지만 뜨거운 신음은 막지 못했다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "속적삼을 위로 밀어 올린 채, 속곳을 젖힌 그곳으로 손가락을 깊숙이 넣으며 허리를 들썩였다.\n\"{>girl}아앙, 하아… 소리 나잖아…\"\n땀으로 번들거리는 어깨가 거친 숨결에 맞춰 흔들렸다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "호롱불 아래 붉게 달아오른 몸이 땀으로 빛났다. 크게 벌린 허벅지 사이로 손목이 쉴 새 없이 움직였다.\n\"{>girl}하아, 아앙… 미치겠어, 거기…!\"\n가슴을 쥔 손끝이 붉어진 봉우리를 세게 비틀었다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "땀이 흐르는 것도 신경 쓰지 않고, {girl.name} 아씨는 허리를 튕기듯 움직이며 안쪽을 거칠게 휘저었다.\n\"{>girl}읏, 하아… 너무 뜨거워… 아앙!\"\n거친 숨결 사이로 짧은 신음이 쉴 새 없이 쏟아졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "어깨와 두 허벅지가 잘게 떨렸다. 젖어 번들거리는 그곳을 문지르는 손길이 점점 빨라졌다.\n\"{>girl}흐아, 응… 손이 안 멈춰져… 하아…\"\n달아오른 시선이 서까래를 헤매며 숨이 턱 끝까지 차올랐다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "젖은 소리가 별채에 울려 퍼지자 {girl.name} 아씨의 허벅지가 파르르 떨리며 오므라들었다.\n\"{>girl}하아, 아앙…! 왜 이렇게 금방 달아올라… 흐읏!\"\n붉게 달아오른 목덜미 위로 땀방울이 굴러 떨어졌다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "흥건하게 젖은 그곳을 손가락이 스칠 때마다 {girl.name} 아씨의 허리가 요 위로 튀어 올랐다.\n\"{>girl}아아, 흐읏…! 안 돼, 너무 세게 와…!\"\n거친 숨결과 함께 뜨거운 신음이 쉴 새 없이 터져 나왔다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "빠르게 차오르는 열기에 {girl.name} 아씨가 눈을 질끈 감고 허리를 비틀었다.\n\"{>girl}하아, 읏… 왜 이래, 내 몸…!\"\n당황하면서도 멈추지 못한 손끝이 절정을 향해 치달았다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "이내 {girl.name} 아씨의 고개가 목침 위로 천천히 젖혀졌다. 고르던 호흡이 얕고 거칠게 헝클어졌다.\n치마 안쪽을 더듬던 손끝이 빨라지자 얇은 배가 팽팽하게 떨렸다.\n\"{>girl}흐… 들리면 어쩌려고… 멈출 수가 없구나…\"\n낮은 속삭임과 달리 손목의 박자는 조금씩 더 빨라졌다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "걷어 올린 저고리 아래 하얀 가슴이 가쁜 숨에 맞춰 잘게 흔들렸다.\n한 손으로 붉게 선 끝을 누르며 속곳 안쪽을 파고드는 손가락이 대담하게 움직였다.\n\"{>girl}하아, 응… 가슴까지 저려 오는구나… 흐윽…\"\n감긴 눈가 위로 붉은 열기가 짙게 번졌다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "젖혀진 속곳 사이로 손가락이 깊숙이 드나들 때마다 축축한 소리가 별채에 울렸다.\n\"{>girl}흐아… 다 젖어 버렸구나…\"\n낮고 차분하던 목소리가 젖어 가늘게 떨렸다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "하얀 몸 위로 홍조와 땀이 얇게 번졌다. 손가락이 깊숙이 오갈 때마다 {girl.name} 아씨의 목덜미가 젖혀졌다.\n\"{>girl}하아, 응… 너무 뜨겁구나…\"\n벌어진 입술 사이로 얕은 신음이 끊기듯 흘렀다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "한 손으로 가슴을 감싸 쥔 채, {girl.name} 아씨는 반대편 손목의 속도를 거칠게 끌어올렸다.\n\"{>girl}흐윽… 아아, 거기…!\"\n억눌렸던 숨결이 뜨거운 신음과 함께 쏟아졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "등잔불에 비친 맨살이 잘게 떨렸다. 흠뻑 젖은 그곳을 문지르는 손끝에 맞춰 허리가 들썩였다.\n\"{>girl}하아, 흐응… 멈출 수가 없구나… 너무, 좋다…\"\n눈가에 옅은 물기가 맺힌 채 숨결이 가파르게 치솟았다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "가느다란 손가락이 젖은 안쪽을 스칠 때마다 {girl.name} 아씨의 목덜미가 뒤로 젖혀졌다.\n\"{>girl}흐아… 숨을 고를 수가 없구나… 아아…\"\n눈가에 맑은 물기가 번진 채 붉게 물든 몸이 잘게 떨렸다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "흥건하게 젖은 소리가 별채에 울리며 {girl.name} 아씨의 허리가 활처럼 휘었다.\n\"{>girl}아아… 너무 좋아… 못 참겠어…!\"\n고고하던 말투마저 풀린 애타는 목소리가 어둠 속을 뜨겁게 채웠다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "거세게 밀려오는 열기에 {girl.name} 아씨가 요를 꽉 움켜쥐었다. 차분하던 호흡이 끝내 얕게 끊어졌다.\n\"{>girl}흐읍… 몸이 제 말을 듣지 않는다… 아아!\"\n열기 속에서 가녀린 몸이 속절없이 흔들렸다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "요 위에서 {girl.name} 아씨의 숨결이 점점 거칠어졌다.\n\"{>girl}하아… 읏…\"\n움직이는 손길이 빨라질수록 가녀린 몸이 잘게 떨리기 시작했다."
        }
      ]
    },
    "quiet_evening.past.climax": {
      "gentle": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "한계에 다다른 듯 {girl.name} 아씨의 허리가 요 위로 둥글게 들렸다.\n이불을 움켜쥔 손등에 힘줄이 서고, 꼭 감은 눈가 끝으로 눈물 한 방울이 뺨을 타고 흘렀다.\n\"{>girl}흐아… 아버님 죄송해요… 갈 것 같아… 흑, 하아아…!\"\n크게 몸을 떤 아씨가 끝내 힘을 잃고 요 위로 축 늘어졌다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "드러난 가슴이 크게 흔들리며 {girl.name} 아씨의 등이 요 위로 솟구쳤다.\n\"{>girl}아앙…! 가, 가 버려… 하아아…!\"\n길게 떨리는 신음과 함께 하얀 몸이 요 위로 내려앉았다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "속적삼만 걸친 몸이 활처럼 꺾이며 요 위로 튀어 올랐다.\n\"{>girl}흐아앙…! 안쪽이 꽉 조여… 가 버려…!\"\n눈물이 맺힌 얼굴로 작게 경련한 뒤에야 겨우 숨을 내쉬었다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "허리가 활처럼 휘어지며 땀에 젖은 두 가슴이 출렁였다.\n\"{>girl}아앙…! 너무 좋아… 하아아, 가 버려…!\"\n젖은 허벅지가 바르르 떨리며 뜨거운 열기가 요 위로 번졌다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "발끝까지 팽팽하게 젖혀진 몸이 요 위에서 크게 튀어 올랐다. 꼭 감은 눈가에서 눈물이 흘러내렸다.\n\"{>girl}흐아…! 안아 줘… 아앙, 하아아…!\"\n길게 떨리던 몸이 목침 위로 힘없이 무너졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "등잔불빛 아래 붉게 달아오른 몸이 한계에 다다르자, {girl.name} 아씨는 눈을 질끈 감은 채 신음을 터뜨렸다.\n\"{>girl}아, 아앙…! 가 버렸어… 하아, 흐으응…!\"\n젖은 손가락을 미처 빼내지도 못한 채 여진에 허리가 잘게 떨렸다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "한계까지 달아오른 몸이 활처럼 꺾이며 요 위로 크게 튀어 올랐다. 젖은 허벅지가 바르르 떨렸다.\n\"{>girl}아앙…! 머리가 하얘져… 가, 가 버려… 하아아…!\"\n눈물이 맺힌 얼굴로 길게 경련한 뒤에야 뜨거운 숨을 내쉬며 축 늘어졌다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "발끝까지 팽팽하게 젖혀진 몸이 크게 튀어 오르며 격렬하게 떨렸다. 뜨거운 물기가 요 위로 흥건하게 번졌다.\n\"{>girl}흐아앙…! 안 돼, 멈추질 않아… 제발, 안아 줘…! 하아아아…!\"\n온몸이 잘게 떨리다 목침 위로 힘없이 무너졌다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "깨물던 아랫입술이 스르르 풀리며 {girl.name} 아씨의 등이 요 위로 젖혀졌다.\n\"{>girl}아, 잠깐, 진짜…! 아앙, 하아…!\"\n목침에 얼굴을 파묻듯 고개를 돌리며 터져 나온 신음이 어둠 속을 울렸다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "걷어 올린 저고리 아래로 맨가슴이 출렁이며 {girl.name} 아씨의 허리가 번쩍 들렸다.\n\"{>girl}흐아, 안 돼, 가 버릴 것 같아…! 아앙, 하아아…!\"\n두 눈을 질끈 감은 채 붉게 달아오른 어깨가 한동안 들썩였다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "속적삼만 입은 몸이 격렬하게 활처럼 휘었다. 젖혀진 속곳 사이로 뜨거운 물기가 요를 적셨다.\n\"{>girl}아, 아앙…! 못 참겠어… 가 버린다고…! 하아아…!\"\n뜨거운 신음을 쏟아 내며 몇 차례나 몸을 떨었다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "땀으로 반짝이는 몸이 요 위로 크게 젖혀졌다. 두 손으로 요를 움켜쥔 채 허리가 튀어 올랐다.\n\"{>girl}아앙…! 미치겠어… 가, 가 버린다고…! 하아아…!\"\n벌어진 허벅지가 바르르 떨리며 가쁜 숨이 쏟아졌다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "붉게 달아오른 허리가 크게 솟구쳤다. 고개를 옆으로 흔들며 뜨거운 숨을 터뜨렸다.\n\"{>girl}흐아, 안 돼…! 아앙, 하아…!\"\n땀에 젖은 가슴이 거칠게 오르내리며 요 위로 쓰러졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "등잔불이 아른거리는 방 안, {girl.name} 아씨의 몸이 팽팽하게 활처럼 휘어지더니 절정이 터져 나왔다.\n\"{>girl}아앙, 하아…! 좋아해… 흐윽…!\"\n젖은 허벅지 사이로 뜨거운 여운이 흐르는 가운데 어깨가 가쁘게 들썩였다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "붉게 달아오른 허리가 요 위로 번쩍 들리며 참던 숨이 한꺼번에 터져 나왔다.\n\"{>girl}아앙…! 너무 좋잖아… 가, 가 버린다고…! 하아아…!\"\n눈을 질끈 감은 채 두 허벅지가 거세게 떨리다 요 위로 쓰러졌다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "온몸이 땀과 열기로 번들거리며 활처럼 크게 휘어졌다. 손끝을 타고 흐르는 물기와 함께 거센 떨림이 덮쳤다.\n\"{>girl}흐아앙, 안 돼, 너무 세게 와…! 좋아해…! 아아앙…!\"\n붉어진 얼굴을 요에 파묻고 거칠게 숨을 몰아쉬었다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "숨이 턱 끝까지 차오른 순간 {girl.name} 아씨의 두 눈이 질끈 감기며 가는 허리가 요 위로 솟아올랐다.\n한 손으로 입술을 틀어막았지만 얕은 흐느낌이 손가락 사이로 새어 나왔다.\n\"{>girl}흐읍…! 으응, 하아…!\"\n눈가를 적신 채 길게 몸을 떨고 나서야 천천히 요 위로 가라앉았다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "걷어 올린 저고리 아래 하얀 가슴이 잘게 떨리며 {girl.name} 아씨의 목덜미가 목침 위로 젖혀졌다.\n\"{>girl}흐아… 한계구나… 아아, 하아…!\"\n젖은 목소리가 어둠 속에 길게 번졌다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "가녀린 몸이 활처럼 휘어지며 요를 꽉 움켜쥐었다. 젖은 속곳 사이로 뜨거운 열기가 번졌다.\n\"{>girl}아아… 정신이 하얘지는구나… 흐으응, 하아…!\"\n눈가에 맑은 눈물이 고인 채 깊게 경련했다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "하얀 몸이 붉게 물든 채 요 위로 활처럼 솟아올랐다. 삼키려던 신음이 끝내 입술 사이로 흘러넘쳤다.\n\"{>girl}흐아… 가 버린다… 아아, 하아아…!\"\n땀에 젖은 몸이 길게 떨리다가 요 위로 풀려 내렸다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "발끝까지 힘이 들어간 몸이 크게 경련했다. 한 손으로 입가를 가렸지만 젖은 흐느낌은 감추지 못했다.\n\"{>girl}흐읍… 너무 뜨겁구나… 가, 갈 것 같다… 하아아…!\"\n온몸의 힘이 빠진 듯 목침 위로 고개가 떨어졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "명주 이불 위에서 허리가 크게 들썩이며 억눌렀던 숨이 한꺼번에 터져 나왔다.\n\"{>girl}…아앙…! 하아, 흐으응…\"\n젖어 든 손끝을 천천히 거두며 한참을 꼼짝 못 했다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "하얀 몸이 붉게 물든 채 활처럼 젖혀지며 깊은 떨림이 밀려왔다. 손가락 사이로 젖은 흐느낌이 흘러넘쳤다.\n\"{>girl}흐아…! 더는 못 버티겠구나… 가 버린다… 아아, 하아아…!\"\n눈꼬리에 맑은 눈물이 맺힌 채 한참을 떨다가 힘없이 가라앉았다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "발끝까지 팽팽하게 힘이 들어간 몸이 몇 차례나 크게 경련했다.\n\"{>girl}아아…! 너무 좋아, 미칠 것 같아… 안아 줘… 하아아…!\"\n고고하던 말투마저 풀린 젖은 숨결이 별채에 울린 뒤, 붉어진 몸이 요 위로 천천히 풀려 내렸다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "이내 {girl.name} 아씨의 등이 활처럼 휘며 요를 움켜쥐었다.\n\"{>girl}하아…!\"\n억눌린 신음과 함께 온몸이 잘게 떨리더니, 긴 숨을 내쉬며 요 위로 내려앉았다."
        }
      ]
    },
    "quiet_evening.past.afterglow": {
      "gentle": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "떨림이 잦아든 별채에 거친 숨소리만 남았다. {girl.name} 아씨는 옆으로 돌아누워 목침을 꼭 끌어안았다.\n\"{>girl}하아… 아버님께 면목이 없어…\"\n이불을 턱밑까지 끌어올리는 얼굴에 아직 다 식지 않은 홍조가 남아 있었다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "거친 숨을 고르던 {girl.name} 아씨가 그제야 걷어 올려져 있던 저고리를 황급히 내리며 목침에 얼굴을 묻었다.\n\"{>girl}하아… 너무 좋았어…\"\n작게 중얼거리는 목소리에 수줍은 숨결이 길게 남았다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "땀을 식히던 {girl.name} 아씨가 젖어 버린 속곳을 의식한 듯 얼굴을 붉히며 이불을 끌어당겼다.\n\"{>girl}하아… 나 정말 어떡해…\"\n달아오른 뺨 위로 가쁜 숨결이 천천히 가라앉았다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "땀에 젖은 몸 위로 이불을 끌어 덮은 {girl.name} 아씨가 나른하게 눈을 감은 채 긴 숨을 내쉬었다.\n\"{>girl}하아… 온몸이 다 풀려 버렸어… 네 품에 안겨 자고 싶다…\"\n뺨 위의 홍조가 쉽게 식지 않았다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "옆으로 돌아누워 이불을 끌어안은 어깨가 잔잔히 오르내렸다.\n\"{>girl}…하아, 요까지 다 젖었네… 내일 마주치면 얼굴 빨개질 텐데…\"\n조용해진 별채에 잔잔한 숨소리만 남았다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "힘이 빠진 몸을 이불 속에 파묻은 채 {girl.name} 아씨는 서까래를 바라보다 눈을 감았다.\n\"{>girl}하아… 어서 상이 끝났으면…\"\n붉게 물든 가슴 위로 가벼운 한숨이 내려앉았다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "거친 숨을 고르던 {girl.name} 아씨가 아직도 잘게 떨리는 두 다리를 이불 속에 감췄다.\n\"{>girl}하아… 조금만 만져도 이렇게… 정말 못됐어…\"\n나른하게 감긴 눈가 위로 촉촉한 여운이 길게 남았다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "힘이 다 빠진 몸을 목침에 맡긴 채 {girl.name} 아씨는 젖은 손끝을 바라보며 가쁜 숨을 내쉬었다.\n\"{>girl}하아… 혼자선 부족해… 계속 뜨거워…\"\n녹아내린 목소리가 호롱불빛 아래 잔잔히 흩어졌다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "땀에 젖은 앞머리를 쓸어 넘기며 {girl.name} 아씨가 아직도 저릿하게 울리는 아랫배 위에 손을 얹었다.\n\"{>girl}하아… 내 몸 왜 이러지…\"\n붉어진 뺨을 목침에 파묻으며 긴 한숨을 내쉬었다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "가쁜 숨을 몰아쉬던 {girl.name} 아씨가 이마에 팔을 얹은 채 서까래를 바라보며 한숨을 내쉬었다.\n\"{>girl}하아… 미쳤나 봐… 내일 마당에서 어떻게 보려고…\"\n붉어진 귀끝을 가리는 듯 옆으로 돌아누우며 이불을 끌어당겼다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "숨을 고르던 {girl.name} 아씨가 걷어 올려진 저고리를 황급히 끌어내리며 이불을 뒤집어썼다.\n\"{>girl}하아… 다 네 탓이야, 진짜…\"\n투덜거리는 목소리 끝에 식지 않은 숨결이 묻어 있었다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "축 늘어진 {girl.name} 아씨가 땀에 젖은 목덜미를 쓸어내리며 길게 숨을 토했다.\n\"{>girl}하아… 속곳까지 다 젖어 버렸잖아…\"\n붉어진 뺨을 목침에 묻은 채 작게 한숨을 흘렸다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "이불을 끌어올린 {girl.name} 아씨가 나른한 눈빛으로 천장을 바라보며 숨을 골랐다.\n\"{>girl}하아… 진짜 언제쯤 눈치챌 건데…\"\n땀이 식어 가는 쇄골 위로 잔잔한 호흡이 이어졌다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "옆으로 돌아누운 어깨가 이불 자락에 반쯤 감겼다. 붉게 물든 귀끝이 눈에 띄었다.\n\"{>girl}…하아, 기운 다 빠졌어… 바보…\"\n낮게 잠긴 목소리가 어둠 속으로 가라앉았다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "호롱불빛 아래 {girl.name} 아씨가 몽롱한 눈으로 천장을 올려다보며 입술을 깨물었다.\n\"{>girl}하아… 아직도 심장이 뛰어… 빨리 자야지…\"\n젖은 숨결이 고요한 별채의 밤공기 속으로 스며들었다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "이마에 팔을 얹고 숨을 고르던 {girl.name} 아씨의 어깨가 아직도 작게 들썩였다.\n\"{>girl}하아… 몸이 왜 이렇게 쉽게 달아올라… 다 네 탓이야…\"\n투덜거리는 말끝에 나른한 숨결이 배어 있었다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "기운이 다 빠진 듯 요 위로 축 늘어진 {girl.name} 아씨가 붉어진 귀끝을 감추려 옆으로 돌아누웠다.\n\"{>girl}하아… 미치겠네, 혼자서도 이렇게… 빨리 책임져…\"\n낮게 잠긴 목소리가 어둠 속으로 가라앉았다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "천장을 바라보며 거친 숨을 가라앉히던 {girl.name} 아씨가 미간을 살짝 좁혔다.\n\"{>girl}하아… 나 어떻게 된 거 아냐…\"\n이불을 턱 밑까지 끌어당기는 얼굴이 여전히 새빨갰다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "한참을 움직이지 못하고 누워 있던 {girl.name} 아씨가 천천히 손을 거두며 눈가를 손등으로 눌렀다.\n\"{>girl}…하아. 내일은 아무 일 없던 듯 지내야 하거늘.\"\n낮게 읊조린 뒤 조용히 옆으로 돌아누워 이불을 여몄다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "거친 숨을 가라앉힌 {girl.name} 아씨가 걷어 올렸던 저고리를 천천히 내려 정리하며 한숨을 내쉬었다.\n\"{>girl}…하아. 도무지 마음을 다잡을 수가 없구나…\"\n붉게 물든 뺨을 목침에 묻은 채 조용히 숨을 골랐다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "땀에 젖은 몸을 천천히 일으킨 {girl.name} 아씨가 이불을 끌어당겨 어깨까지 덮었다.\n\"{>girl}…하아. 참으로 부끄럽구나…\"\n부드럽게 풀린 눈가가 어둠 속에 고요히 감겼다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "땀에 젖은 몸을 이불 속에 조용히 감춘 {girl.name} 아씨가 잔잔한 숨을 내쉬었다.\n\"{>girl}…하아. 날이 밝으면 또 흰 소복을 입고 스쳐 지나가야 하겠지…\"\n낮은 목소리가 밤공기 속에 스며들었다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "옆으로 돌아누운 어깨 위로 등잔불빛이 부드럽게 내려앉았다.\n\"{>girl}…하아. 열기가 쉽게 식지 않는구나…\"\n이불 너머로 붉어진 뺨이 살짝 비쳤다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "힘이 풀린 몸을 목침에 맡긴 채 {girl.name} 아씨는 붉어진 눈가를 천천히 감았다.\n\"{>girl}…하아. 이 삼 년이 어서 지났으면…\"\n고요해진 별채에 규칙적인 숨소리만 남았다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "거친 숨을 천천히 가라앉힌 {girl.name} 아씨가 붉게 물든 손끝을 내려다보며 작게 한숨을 내쉬었다.\n\"{>girl}…하아. 너무 쉽게 무너져 버리는구나…\"\n풀린 눈가가 어둠 속에 고요히 감겼다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "힘이 빠진 몸을 이불 속에 묻은 {girl.name} 아씨가 아직도 떨리는 숨결을 고르며 낮게 속삭였다.\n\"{>girl}…하아. 혼자서는 진정이 안 되는구나…\"\n붉어진 뺨 위로 등잔불빛이 잔잔히 내려앉았다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "이불을 어깨까지 끌어올린 {girl.name} 아씨가 아직도 열기가 남은 아랫배를 가만히 짚었다.\n\"{>girl}…하아. 요즘 유난히 나른하구나…\"\n낮게 읊조린 뒤 천천히 눈을 감았다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "거센 떨림이 잦아든 뒤, {girl.name} 아씨는 호롱불 아래 조용히 가쁜 숨을 고르고 있었다."
        }
      ]
    },
    "quiet_evening.past.away": {
      "default": [
        {
          "id": "v1",
          "text": "창살을 붙들고 있던 손에 힘이 풀렸다.\n별채 안의 숨소리가 잦아드는 것을 확인하고서야, 툇마루 끝을 밟아 소리가 나지 않게 마당 어둠 속으로 물러났다.\n등 뒤로 창호지 너머 호롱불빛이 여전히 고요히 번지고 있었다."
        }
      ]
    },
    "quiet_evening.past.leave": {
      "default": [
        {
          "id": "v1",
          "text": "창호지 가까이 다가가지 않고, 발소리를 죽인 채 천천히 마당 쪽으로 돌아섰다.\n처마 끝 밤바람 사이로 들릴 듯 말 듯하던 숨결도 곧 어둠 속에 묻혀 사라졌다."
        }
      ]
    },
    "quiet_evening.jkp.sound": {
      "default": [
        {
          "id": "v1",
          "text": "안채 처소에서 빠져나와 마당 어둠 속을 조용히 건너려던 참이었다.\n이미 불이 꺼졌어야 할 별채 창호지에 호롱불빛이 어른거리고 있었다. 처마 밑에 잠시 걸음을 멈추자, 문살 너머에서 울음을 삼키는 듯 가늘고 뜨거운 숨결이 흘러나왔다."
        }
      ]
    },
    "quiet_evening.jkp.c.peek": {
      "default": [
        {
          "id": "v1",
          "text": "창호지 구멍에 조용히 눈을 가져다 댄다"
        }
      ]
    },
    "quiet_evening.jkp.c.stay": {
      "default": [
        {
          "id": "v1",
          "text": "발소리를 죽이고 마당 어둠 속으로 물러난다"
        }
      ]
    },
    "quiet_evening.jkp.c.watch_more": {
      "default": [
        {
          "id": "v1",
          "text": "창살을 붙든 채 숨을 죽이고 더 바라본다"
        }
      ]
    },
    "quiet_evening.jkp.c.step_back": {
      "default": [
        {
          "id": "v1",
          "text": "들키기 전에 툇마루에서 내려선다"
        }
      ]
    },
    "quiet_evening.jkp.c.watch_climax": {
      "default": [
        {
          "id": "v1",
          "text": "숨을 멈춘 채 끝까지 지켜본다"
        }
      ]
    },
    "quiet_evening.jkp.c.step_back_late": {
      "default": [
        {
          "id": "v1",
          "text": "더 보기 전에 조용히 자리를 뜬다"
        }
      ]
    },
    "quiet_evening.jkp.glimpse": {
      "gentle": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "창호지 구멍 너머, 흰 소복 차림 그대로 목침에 뺨을 묻은 {girl.name} 아씨의 눈가가 붉게 젖어 있었다.\n입술을 깨물며 치마폭 아래로 들어간 손끝이 서툴게 움직였다.\n\"{>girl}…안채 쪽에서 들린 그 소리… 흐윽…\"\n울음을 삼키는 가느다란 숨이 호롱불 아래 흩어졌다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "저고리를 가슴 위로 걷어 올린 {girl.name} 아씨가 젖은 눈매를 감은 채 제 가슴을 꾹 눌렀다.\n속곳 안쪽으로 미끄러진 반대편 손목이 조급하게 흔들렸다.\n\"{>girl}…큰어머니가 그렇게 좋아…? 흐응…\"\n붉어진 목덜미 위로 얕은 흐느낌이 떨어졌다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "소복을 벗어 둔 채 얇은 속적삼만 걸친 {girl.name} 아씨가 목침을 짓누르듯 끌어안고 있었다.\n젖은 속곳 사이로 손가락이 안쪽으로 깊숙이 파고들었다.\n\"{>girl}…나쁜 사람… 하아…\"\n눈물 자국이 번진 뺨이 붉게 달아올라 있었다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "실오라기 하나 걸치지 않은 {girl.name} 아씨가 두 다리를 벌린 채 눈을 질끈 감고 누워 있었다.\n가슴 끝을 쥔 손끝이 떨리는 사이, 아래를 더듬는 손목이 빠르게 움직였다.\n\"{>girl}…왜 나는 안 봐 줘…\"\n젖은 숨결이 눈물과 섞여 별채에 번졌다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "목침에 얼굴을 파묻은 알몸의 {girl.name} 아씨 어깨가 울먹이듯 들썩였다.\n\"{>girl}…안채에서 왔으면서… 싫어… 흐응…\"\n벌어진 허벅지 사이로 작은 물소리가 조용히 울렸다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "입술을 깨문 채 누운 {girl.name} 아씨가 제 가슴과 허벅지 안쪽을 번갈아 매만지고 있었다.\n\"{>girl}…하아, 미운데… 왜 이렇게 뜨거워…\"\n눈가에 맺힌 물기가 관자놀이로 천천히 흘러내렸다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "눈가가 붉어진 {girl.name} 아씨가 제 몸에 손을 대자마자 숨이 뚝 끊겼다. 살짝 스쳤을 뿐인데 아래가 이미 뜨겁게 젖어 있었다.\n\"{>girl}…흐윽, 미운데… 벌써 젖어 버렸어…\"\n눈물과 열기가 한데 섞인 젖은 숨결이 별채를 채웠다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "등잔불빛 아래 손끝이 스치는 순간, 울먹임과 신음이 함께 터졌다. 이미 흥건히 젖은 살결이 손끝에 감겼다.\n\"{>girl}…아읏, 너무해… 닿기만 했는데…\"\n원망하면서도 손길을 멈추지 못한 채 가녀린 몸이 파르르 떨렸다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "울먹이던 {girl.name} 아씨가 젖은 제 손끝을 내려다보며 당황한 듯 숨을 삼켰다.\n\"{>girl}…어, 왜 벌써 이렇게 젖지…?\"\n낯선 열기에 머뭇거리면서도 달아오른 손길은 멈추지 못했다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "흰 소복 차림으로 이불을 끌어안은 {girl.name} 아씨의 눈시울이 붉어져 있었다.\n입술을 꽉 깨문 채 치마폭 아래로 들어간 손목이 거칠게 움직였다.\n\"{>girl}…치, 안채에 다녀왔으면서… 하아…\"\n분한 듯 새어 나오는 숨결이 얕게 떨렸다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "저고리를 가슴 위로 걷어 올린 {girl.name} 아씨가 미간을 찌푸린 채 제 가슴을 쥐어 짰다.\n속곳 안쪽을 파고든 손가락이 조급하게 움직이며 젖은 소리를 냈다.\n\"{>girl}…웃기지 마, 진짜… 읏…\"\n귀끝까지 붉어진 뺨 위로 뜨거운 숨이 흩어졌다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "속적삼만 걸친 {girl.name} 아씨가 이불 끝을 뜯을 듯 쥐고 누워 있었다.\n속곳을 옆으로 젖힌 사이로 손가락이 깊숙이 들어가자 어깨가 크게 움찔했다.\n\"{>girl}…하아, 바보… 읏…\"\n눈꼬리에 맺힌 물기를 닦지도 않은 채 손목이 빨라졌다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "아무것도 걸치지 않은 {girl.name} 아씨가 두 다리를 벌리고 누워 거칠게 제 몸을 더듬고 있었다.\n\"{>girl}…큰어머니보다 내가… 하아…\"\n땀이 맺힌 목덜미가 가쁜 숨에 맞춰 들썩였다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "목침에 얼굴을 파묻은 {girl.name} 아씨의 허리가 분한 듯 작게 뒤틀렸다.\n\"{>girl}…치, 나쁜 놈… 흐응…\"\n벌어진 허벅지 사이로 젖은 소리가 번지기 시작했다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "호롱불빛 아래 눈을 질끈 감은 {girl.name} 아씨가 빠르게 손끝을 움직이고 있었다.\n\"{>girl}…왜 별채 문은 안 열어 줘… 하아…\"\n원망 섞인 숨결이 방 안에 맴돌았다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "분한 듯 입술을 깨문 {girl.name} 아씨의 손이 닿자마자 허벅지가 파르르 떨렸다.\n\"{>girl}…하아, 짜증 나… 왜 살짝만 닿아도 이렇게 젖어…\"\n눈시울을 붉히면서도 젖은 틈새를 문지르는 손끝은 멈추지 않았다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "제 몸에 손을 대는 순간 억눌린 신음이 터졌다. 붉게 선 봉우리와 흥건히 젖은 그곳이 숨결만으로 떨렸다.\n\"{>girl}…흐읏, 아… 내 몸 이렇게 만들어 놓고…\"\n달아오른 허리가 요 위에서 힘없이 비틀렸다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "요 위에서 {girl.name} 아씨가 분하고도 당황한 표정으로 제 아랫배를 내려다보았다.\n\"{>girl}…뭐야, 왜 벌써 이렇게 젖어 있어…?\"\n찌릿하게 번지는 열기에 손목이 점차 빨라졌다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "흰 소복을 단정히 입은 채 누운 {girl.name} 아씨의 눈꼬리에 옅은 물기가 어려 있었다.\n망설이듯 멈칫하던 손가락이 천천히 치마 안쪽으로 스며들었다.\n\"{>girl}…안채에 다녀온 것이냐.\"\n낮게 가라앉은 목소리 뒤에 가녀린 어깨가 작게 떨렸다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "저고리를 가슴 위로 걷어 올린 {girl.name} 아씨가 입술을 다문 채 조용히 숨을 삼켰다.\n하얀 가슴을 감싸 쥔 손끝이 떨렸고, 속곳 안쪽의 손목이 천천히 움직였다.\n\"{>girl}…하아… 괘씸하구나…\"\n차분하던 숨결 끝이 얕게 흐트러졌다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "얇은 속적삼만 입은 {girl.name} 아씨가 눈을 감은 채 속곳을 옆으로 젖히고 손가락을 넣었다.\n\"{>girl}…흐읍…\"\n감긴 눈꺼풀 아래로 맑은 눈물 한 방울이 번졌다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "아무것도 걸치지 않은 {girl.name} 아씨가 요 위에 누워 젖은 틈새를 천천히 오갔다.\n\"{>girl}…나는 여기 있거늘…\"\n낮은 속삭임이 호롱불빛 아래 가라앉았다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "목침에 뺨을 기댄 {girl.name} 아씨가 가슴과 아래를 조용히 어루만지며 숨을 삼켰다.\n\"{>girl}…흐응, 밉구나…\"\n작은 물소리가 적막한 별채에 번졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "등잔불 아래 누운 {girl.name} 아씨가 제 가슴 끝과 아래를 천천히 자극하며 숨을 삼켰다.\n\"{>girl}…하아… 제발, 나를 안아 다오…\"\n축축한 숨결이 창호지 너머로 조용히 흘렀다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "눈가에 물기가 어린 {girl.name} 아씨의 손끝이 스치자마자 고요하던 호흡이 뚝 끊겼다.\n\"{>girl}…흐응, 미운데… 닿기만 하여도 젖어 버리는구나…\"\n붉게 물든 몸이 얕은 숨결에 맞춰 떨렸다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "제 몸에 손을 얹는 순간 단정하던 입술에서 젖은 신음이 흘렀다. 이미 흥건하게 젖은 살결이 손끝에 감겼다.\n\"{>girl}…아읏… 화가 나는데 몸은 너만 찾아…\"\n말끝이 풀린 속삭임과 함께 가녀린 몸이 잘게 떨렸다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "눈가가 젖은 {girl.name} 아씨가 제 손을 멈칫했다가 다시 천천히 움직였다. 가볍게 스쳤을 뿐인데 숨결이 이미 거칠었다.\n\"{>girl}…괴이하구나… 스치기만 했는데…\"\n미간을 좁히면서도 뜨겁게 달아오른 손끝은 멈추지 못했다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "눈가가 붉어진 {girl.name} 아씨가 요 위에서 가쁜 숨을 삼키며 제 몸을 더듬고 있었다.\n\"{>girl}…하아…\""
        }
      ]
    },
    "quiet_evening.jkp.build": {
      "gentle": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "손목이 빨라지자 {girl.name} 아씨의 눈꼬리에서 눈물이 뺨을 타고 흘렀다.\n\"{>girl}흐윽… 큰어머니한테 했던 것처럼… 나도… 하아…\"\n울먹임과 젖은 숨이 뒤섞여 별채에 울렸다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "걷어 올린 저고리 아래 두 가슴이 거친 숨에 맞춰 들썩였다. 속곳 안쪽의 손가락이 빠르게 움직였다.\n\"{>girl}아앙, 흐윽… 나도 여기 있는데…\"\n입술을 깨물어 보았지만 새어 나오는 흐느낌은 막지 못했다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "젖혀진 속곳 사이로 찌걱이는 소리가 선명하게 울렸다. {girl.name} 아씨의 허리가 요에서 작게 들렸다.\n\"{>girl}하아, 아앙… 안채 말고 나만 봐 줘…\"\n눈물에 젖은 뺨이 열기로 붉게 물들었다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "땀과 눈물이 뺨에 뒤섞인 채 {girl.name} 아씨의 손목이 다급하게 움직였다.\n\"{>girl}흐아… 미워, 너무 미운데… 아앙!\"\n요를 움켜쥔 손등이 하얗게 질렸다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "가슴을 세게 쥐어 짜며 아랫부분을 문지르는 박자가 걷잡을 수 없이 빨라졌다.\n\"{>girl}아앙, 흐윽… 왜 나한테는 안 와…\"\n달아오른 배가 숨결에 맞춰 잘게 떨렸다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "발끝까지 힘이 들어간 몸이 명주 요 위에서 잘게 떨렸다. 젖은 틈새에서 찌걱이는 소리가 이어졌다.\n\"{>girl}응, 흐윽… 미워죽겠는데 왜 이렇게 좋아… 아앙!\"\n눈물에 젖은 눈가가 흐리게 풀려 있었다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "젖은 물소리가 울릴 때마다 {girl.name} 아씨의 허리가 요에서 크게 들썩였다.\n\"{>girl}아앙, 흐윽… 미워죽겠는데 너무 저려…\"\n눈물이 뺨을 타고 흐르는 가운데 가녀린 몸이 바르르 떨렸다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "흠뻑 젖은 그곳을 손끝이 스칠 때마다 {girl.name} 아씨의 등이 활처럼 휘었다.\n\"{>girl}하아, 아앙…! 안채 말고 나만 봐 줘… 너무 세게 와…!\"\n울먹이는 신음과 찰박이는 소리가 밤늦은 별채를 채웠다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "빠르게 젖어 드는 감촉에 {girl.name} 아씨가 당황한 듯 목침을 꽉 움켜쥐었다.\n\"{>girl}하아, 흐윽… 미운데 왜 이렇게 저리지…?\"\n밀려오는 열기에 가녀린 몸이 속절없이 흔들렸다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "분이 풀리지 않는 듯 {girl.name} 아씨는 소복 치마폭 아래를 거칠게 문지르며 허리를 비틀었다.\n\"{>girl}하아, 진짜… 나한테는 눈도 못 마주치면서… 흐응!\"\n울컥한 목소리 끝이 뜨거운 신음에 꺾였다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "드러난 가슴을 거칠게 움켜쥔 채 속곳 안쪽의 손가락을 빠르게 몰아붙였다.\n\"{>girl}아앙, 읏… 바보같이, 왜 몰라… 거기 찌릿거려…!\"\n땀에 젖은 앞머리가 이마에 들러붙었다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "속적삼을 밀어 올린 채 아랫부분을 문지르는 손길이 멈추지 않았다.\n\"{>girl}흐윽, 아앙… 다시는 안채에 가지 마…\"\n붉게 달아오른 어깨가 거친 숨결에 맞춰 들썩였다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "열기에 붉게 달아오른 몸이 거칠게 흔들렸다.\n\"{>girl}하아, 아앙… 안채 생각 지워 버려… 흐응!\"\n젖은 물소리와 함께 애타는 신음이 별채를 메웠다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "땀에 젖은 머리칼이 뺨에 들러붙은 채 {girl.name} 아씨가 허리를 쉴 새 없이 흔들었다.\n\"{>girl}흐윽, 하아… 큰어머니가 뭐가 좋은데… 아앙!\"\n가슴을 쥔 손끝이 붉어진 끝을 강하게 비틀었다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "땀으로 번들거리는 허벅지 사이로 거침없이 움직이는 손가락에 투명한 물기가 배어 나왔다.\n\"{>girl}아앙, 읏… 나쁜 놈… 와서 안아 줘… 흐윽!\"\n울컥한 원망이 거친 신음에 섞여 터져 나왔다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "젖은 소리가 별채에 울려 퍼지자 {girl.name} 아씨의 허벅지가 파르르 떨리며 오므라들었다.\n\"{>girl}하아, 아앙…! 진짜 분해, 왜 이렇게 금방 달아올라… 흐읏!\"\n붉게 달아오른 목덜미 위로 땀방울이 굴러 떨어졌다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "흥건하게 젖은 그곳을 손가락이 스칠 때마다 {girl.name} 아씨의 허리가 요 위로 튀어 올랐다.\n\"{>girl}아아, 흐읏…! 안 돼, 너무 세게 와… 나쁜 놈…!\"\n뜨거운 파도에 휩쓸려 거친 신음을 쏟아 냈다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "빠르게 차오르는 열기에 {girl.name} 아씨가 눈을 질끈 감고 허리를 비틀었다.\n\"{>girl}하아, 읏… 왜 이래, 내 몸…!\"\n당황하면서도 멈추지 못한 손끝이 절정을 향해 치달았다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "눈을 질끈 감은 {girl.name} 아씨의 호흡이 점점 가빠졌다.\n\"{>girl}…읏, 하아… 어찌하여 안채로 향한 것이냐…\"\n차분하던 목소리가 울음 섞인 숨에 젖어 떨렸다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "걷어 올린 저고리 아래 하얀 가슴이 가쁜 숨에 흔들렸다.\n\"{>girl}하아, 흐윽… 싫구나…\"\n감긴 눈꼬리에서 눈물 한 줄기가 목침으로 떨어졌다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "젖혀진 속곳 사이로 축축한 소리가 울릴 때마다 {girl.name} 아씨의 배가 팽팽하게 떨렸다.\n\"{>girl}흐아… 나만 보아 다오…\"\n낮은 목소리가 젖어 가늘게 갈라졌다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "하얀 몸 위로 홍조와 땀이 번졌다. 손가락이 깊숙이 오갈 때마다 목덜미가 뒤로 젖혀졌다.\n\"{>girl}하아, 흐윽… 안채 말고…\"\n벌어진 입술 사이로 얕은 신음이 끊기듯 흘렀다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "한 손으로 가슴을 감싸 쥔 채 반대편 손목의 속도가 거칠게 빨라졌다.\n\"{>girl}흐읍… 아아, 거기…\"\n요를 쥔 손마디가 하얗게 굳었다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "흠뻑 젖은 그곳을 문지르는 손끝에 맞춰 허리가 들썩였다.\n\"{>girl}하아… 제발, 내 이름만 불러 다오… 흐응…\"\n명주 요를 움켜쥔 손등에 핏줄이 설 만큼 온몸에 힘이 들어갔다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "가느다란 손가락이 젖은 안쪽을 스칠 때마다 {girl.name} 아씨의 목덜미가 뒤로 젖혀졌다.\n\"{>girl}흐아… 안채의 밤은 잊어 다오, 제발… 아아…\"\n눈가에 맑은 눈물이 번진 채 붉게 물든 몸이 잘게 떨렸다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "흥건하게 젖은 소리가 별채에 울리며 {girl.name} 아씨의 허리가 활처럼 휘었다.\n\"{>girl}아아… 다른 여인 말고 나만 안아 줘… 못 참겠어…!\"\n고고하던 말투마저 풀린 절박한 목소리가 어둠 속을 뜨겁게 채웠다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "거세게 밀려오는 열기에 {girl.name} 아씨가 요를 꽉 움켜쥐었다. 차분하던 호흡이 끝내 얕게 끊어졌다.\n\"{>girl}흐읍… 몸이 제 말을 듣지 않는다… 아아!\"\n열기 속에서 가녀린 몸이 속절없이 흔들렸다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "눈물 섞인 숨결이 점점 거칠어지며 {girl.name} 아씨의 어깨가 잘게 떨렸다.\n\"{>girl}흐윽… 하아…\""
        }
      ]
    },
    "quiet_evening.jkp.climax": {
      "gentle": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "한계에 다다른 {girl.name} 아씨의 허리가 요 위로 둥글게 들렸다. 붉은 뺨 위로 눈물이 흘러내렸다.\n\"{>girl}흐아앙…! 미워, 서럽고 좋아서 가 버려… 흑!\"\n크게 몸을 떤 아씨가 힘을 잃고 요 위로 축 늘어졌다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "드러난 가슴이 크게 흔들리며 등이 요 위로 솟구쳤다.\n\"{>girl}아앙…! 미워… 가, 가 버려… 하아아!\"\n길게 떨리는 신음과 함께 하얀 몸이 요 위로 내려앉았다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "속적삼만 걸친 몸이 활처럼 꺾이며 요 위로 튀어 올랐다.\n\"{>girl}흐아앙…! 나만 봐 줘… 가 버려…!\"\n눈물이 맺힌 얼굴로 작게 경련한 뒤에야 숨을 내쉬었다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "허리가 활처럼 휘어지며 요를 움켜쥔 손끝이 하얗게 질렸다.\n\"{>girl}아앙…! 안채에 가지 마… 하아아!\"\n젖은 허벅지가 바르르 떨리며 뜨거운 열기가 번졌다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "발끝까지 팽팽하게 젖혀진 몸이 크게 튀어 올랐다. 꼭 감은 눈가에서 눈물이 흘러내렸다.\n\"{>girl}흐아…! 서러워… 아앙, 하아아!\"\n길게 떨리던 몸이 목침 위로 무너졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "붉게 달아오른 몸이 한계에 다다르자 {girl.name} 아씨는 두 눈을 질끈 감은 채 거친 신음을 터뜨렸다.\n\"{>girl}아, 아앙…! 서러워 죽겠는데 너무 좋아…! 흐으응!\"\n젖은 손가락을 미처 빼내지도 못한 채 여진에 허리가 잘게 떨렸다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "한계까지 달아오른 몸이 활처럼 꺾이며 요 위로 크게 튀어 올랐다. 눈물이 붉은 뺨을 타고 흘렀다.\n\"{>girl}아앙…! 미워 죽겠는데 너무 좋아… 가 버려… 하아아!\"\n길게 경련한 뒤에야 뜨거운 숨을 내쉬며 축 늘어졌다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "발끝까지 팽팽하게 젖혀진 몸이 크게 튀어 오르며 격렬하게 떨렸다. 뜨거운 물기가 요 위로 번졌다.\n\"{>girl}흐아앙…! 안채에 가지 마… 멈추질 않아…! 하아아아!\"\n눈물과 여운 속에서 온몸이 잘게 떨리다 목침 위로 무너졌다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "깨물던 입술이 풀리며 {girl.name} 아씨의 등이 요 위로 크게 젖혀졌다.\n\"{>girl}아아앙…! 진짜 최악이야…! 가 버려… 흐윽!\"\n목침에 얼굴을 파묻듯 고개를 돌리며 뜨거운 신음을 터뜨렸다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "걷어 올린 저고리 아래로 맨가슴이 출렁이며 허리가 번쩍 들렸다.\n\"{>girl}흐아, 안 돼…! 바보…! 아앙, 하아아!\"\n두 눈을 질끈 감은 채 붉어진 어깨가 한동안 들썩였다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "속적삼만 입은 몸이 격렬하게 활처럼 휘었다. 젖혀진 속곳 사이로 뜨거운 물기가 요를 적셨다.\n\"{>girl}아, 아앙…! 안채에 가지 마… 가 버린다고…!\"\n뜨거운 신음을 쏟아 내며 몇 차례나 몸을 떨었다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "땀으로 반짝이는 몸이 요 위로 크게 젖혀졌다. 두 손으로 요를 움켜쥔 채 허리가 튀어 올랐다.\n\"{>girl}아앙…! 나만 보란 말이야… 하아아!\"\n벌어진 허벅지가 바르르 떨리며 가쁜 숨이 쏟아졌다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "붉게 달아오른 허리가 크게 솟구쳤다. 고개를 옆으로 흔들며 뜨거운 숨을 터뜨렸다.\n\"{>girl}흐아, 억울해…! 아앙, 하아!\"\n땀에 젖은 가슴이 거칠게 오르내리며 요 위로 쓰러졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "등잔불빛 아래 몸이 팽팽하게 활처럼 휘어지더니 억울함과 함께 절정이 터져 나왔다.\n\"{>girl}아앙, 하아…! 나쁜 놈… 흐윽!\"\n젖은 허벅지 사이로 뜨거운 여운이 흐르는 가운데 어깨가 가쁘게 들썩였다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "붉게 달아오른 허리가 요 위로 번쩍 들리며 억울함과 열기가 한꺼번에 터져 나왔다.\n\"{>girl}아앙…! 진짜 분한데 너무 좋잖아… 가 버린다고…!\"\n눈을 질끈 감은 채 두 허벅지가 거세게 떨리다 요 위로 쓰러졌다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "온몸이 땀과 열기로 번들거리며 활처럼 크게 휘어졌다. 손끝을 타고 흐르는 물기와 함께 거센 떨림이 덮쳤다.\n\"{>girl}흐아앙, 안 돼, 너무 세게 와…! 큰어머니 말고 나만 봐…! 아아앙!\"\n붉어진 얼굴을 요에 파묻고 거칠게 숨을 몰아쉬었다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "숨이 턱 끝까지 차오른 순간 {girl.name} 아씨의 두 눈이 질끈 감기며 가는 허리가 솟아올랐다.\n\"{>girl}흐읍… 밉구나… 아아!\"\n눈가를 적신 채 길게 몸을 떨고 나서야 요 위로 가라앉았다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "걷어 올린 저고리 아래 하얀 가슴이 잘게 떨리며 목덜미가 목침 위로 젖혀졌다.\n\"{>girl}흐아… 안 된다… 아아, 하아!\"\n젖은 목소리가 어둠 속에 길게 번졌다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "가녀린 몸이 활처럼 휘어지며 요를 꽉 움켜쥐었다.\n\"{>girl}아아… 나만 안아 다오… 흐으응!\"\n눈가에 맑은 눈물이 고인 채 깊게 경련했다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "하얀 몸이 붉게 물든 채 요 위로 활처럼 솟아올랐다.\n\"{>girl}흐아… 가 버린다… 아아, 하아아!\"\n땀에 젖은 몸이 길게 떨리다가 요 위로 풀려 내렸다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "발끝까지 힘이 들어간 몸이 크게 경련했다. 한 손으로 입가를 가렸지만 젖은 흐느낌은 감추지 못했다.\n\"{>girl}흐읍… 너무 서럽구나… 하아아!\"\n온몸의 힘이 빠진 듯 목침 위로 고개가 떨어졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "명주 요 위에서 허리가 크게 들썩이며 억눌렸던 숨이 한꺼번에 터져 나왔다.\n\"{>girl}…아앙…! 하아, 흐으응…\"\n젖어 든 손끝을 천천히 거두며 한참을 꼼짝 못 했다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "하얀 몸이 붉게 물든 채 활처럼 젖혀지며 깊은 떨림이 밀려왔다. 손가락 사이로 젖은 흐느낌이 흘러넘쳤다.\n\"{>girl}흐아…! 서러운데 너무 좋구나… 가 버린다… 아아!\"\n눈꼬리에 맑은 눈물이 맺힌 채 한참을 떨다가 힘없이 가라앉았다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "발끝까지 팽팽하게 힘이 들어간 몸이 몇 차례나 크게 경련했다.\n\"{>girl}아아…! 안채에 가지 마… 나만 안아 줘… 하아아!\"\n고고하던 말투마저 풀린 젖은 숨결이 별채에 울린 뒤, 붉어진 몸이 요 위로 천천히 풀려 내렸다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "이내 {girl.name} 아씨의 등이 활처럼 휘며 요를 움켜쥐었다.\n\"{>girl}흐윽… 하아…!\""
        }
      ]
    },
    "quiet_evening.jkp.afterglow": {
      "gentle": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "눈물 자국이 남은 뺨을 목침에 묻은 채 {girl.name} 아씨가 이불을 턱밑까지 끌어올렸다.\n\"{>girl}하아… 미워…\"\n작게 훌쩍이는 소리가 어둠 속으로 잦아들었다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "거친 숨을 고르던 {girl.name} 아씨가 걷어 올렸던 저고리를 내리며 눈가를 손등으로 훔쳤다.\n\"{>girl}하아… 나도 좋아하는데…\"\n축축한 숨결이 목침 너머로 낮게 스며들었다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "땀을 식히던 {girl.name} 아씨가 이불을 머리끝까지 끌어당겼다.\n\"{>girl}하아… 내일은 그냥 내 곁에 있어 줘…\"\n붉어진 어깨가 잔잔히 오르내렸다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "이불을 끌어 덮은 {girl.name} 아씨가 나른하게 눈을 감은 채 긴 숨을 내쉬었다.\n\"{>girl}하아… 다시는 안채에 가지 마…\"\n눈물 마른 뺨 위로 홍조가 남아 있었다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "옆으로 돌아누워 목침을 끌어안은 어깨가 잔잔히 흔들렸다.\n\"{>girl}…하아, 바보…\"\n조용해진 별채에 잔잔한 숨소리만 남았다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "서까래를 올려다보는 {girl.name} 아씨의 눈가가 눈물로 젖어 있었다.\n\"{>girl}하아… 그래도 어쩔 수가 없어…\"\n붉어진 뺨 위로 호롱불빛만 잔잔히 머물렀다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "눈물 자국이 남은 뺨을 목침에 묻은 {girl.name} 아씨가 아직도 떨리는 두 다리를 이불 속에 감췄다.\n\"{>girl}하아… 미운데, 조금만 만져도 이렇게… 바보…\"\n촉촉한 눈가 위로 식지 않은 열기가 길게 남았다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "힘이 다 빠진 몸을 목침에 맡긴 채 {girl.name} 아씨는 젖은 손끝을 바라보며 울먹이듯 숨을 내쉬었다.\n\"{>girl}하아… 너 없이는 안 되는데… 다시는 안채에 가지 마…\"\n애타는 속삭임이 호롱불빛 아래 잔잔히 흩어졌다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "눈물을 닦아 내며 {girl.name} 아씨가 아직도 저릿하게 울리는 아랫배 위에 손을 얹었다.\n\"{>girl}하아… 내 몸 왜 이러지…\"\n붉어진 뺨을 목침에 파묻으며 긴 한숨을 내쉬었다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "이마에 팔을 얹고 숨을 고르던 {girl.name} 아씨가 붉어진 눈가를 손등으로 문질렀다.\n\"{>girl}하아… 진짜 최악이야…\"\n옆으로 돌아누우며 이불을 턱밑까지 끌어당겼다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "걷어 올려진 저고리를 끌어내리며 {girl.name} 아씨가 이불을 뒤집어썼다.\n\"{>girl}하아… 내일 진짜 말도 안 걸 거야…\"\n투덜거리는 목소리 끝에 식지 않은 숨결이 묻어 있었다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "땀에 젖은 목덜미를 쓸어내리며 {girl.name} 아씨가 길게 숨을 토했다.\n\"{>girl}하아… 바보, 진짜…\"\n붉어진 뺨을 목침에 묻은 채 눈을 감았다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "이불을 끌어올린 {girl.name} 아씨가 나른한 눈빛으로 서까래를 바라보며 숨을 골랐다.\n\"{>girl}하아… 다음엔 절대 안 참을 거야…\"\n땀이 식어 가는 쇄골 위로 잔잔한 호흡이 이어졌다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "옆으로 돌아누운 어깨가 이불 자락에 반쯤 감겼다.\n\"{>girl}…하아, 화나는데 기운 다 빠졌어…\"\n낮게 잠긴 목소리가 어둠 속으로 가라앉았다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "호롱불빛 아래 {girl.name} 아씨가 몽롱한 눈으로 천장을 올려다보며 입술을 깨물었다.\n\"{>girl}하아… 내일 마당에서 보면 진짜 화낼 거야…\"\n젖은 숨결이 고요한 별채로 스며들었다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "이마에 팔을 얹고 숨을 고르던 {girl.name} 아씨의 어깨가 아직도 작게 들썩였다.\n\"{>girl}하아… 진짜 억울해… 몸은 왜 이렇게 쉽게 달아올라…\"\n투덜거리는 말끝에 나른한 숨결이 배어 있었다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "기운이 다 빠진 듯 요 위로 축 늘어진 {girl.name} 아씨가 붉어진 귀끝을 감추려 옆으로 돌아누웠다.\n\"{>girl}하아… 내 몸 이렇게 만들어 놓고… 진짜 용서 안 해…\"\n낮게 잠긴 목소리가 어둠 속으로 가라앉았다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "천장을 바라보며 거친 숨을 가라앉히던 {girl.name} 아씨가 미간을 살짝 좁혔다.\n\"{>girl}하아… 나 어떻게 된 거 아냐…\"\n이불을 턱 밑까지 끌어당기는 얼굴이 여전히 새빨갰다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_past == 1",
          "priority": 3,
          "text": "한참을 움직이지 못하고 누워 있던 {girl.name} 아씨가 눈가를 손등으로 눌렀다.\n\"{>girl}…하아. 꼴사납구나.\"\n조용히 옆으로 돌아누워 이불을 여몄다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_past == 2",
          "priority": 2,
          "text": "거친 숨을 가라앉힌 {girl.name} 아씨가 걷어 올렸던 저고리를 천천히 내려 정리했다.\n\"{>girl}…하아. 원망스럽구나.\"\n붉게 물든 뺨을 목침에 묻은 채 숨을 골랐다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_past == 3",
          "priority": 1,
          "text": "땀에 젖은 몸을 일으켜 이불을 어깨까지 덮은 {girl.name} 아씨가 눈을 감았다.\n\"{>girl}…하아…\"\n눈물 자국이 남은 뺨 위로 숨결이 잦아들었다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "이불 속에 몸을 감춘 {girl.name} 아씨가 잔잔한 숨을 내쉬었다.\n\"{>girl}…하아. 날이 밝으면 아무 일 없던 듯 스쳐 지나가겠지.\"\n낮은 목소리가 밤공기 속에 스며들었다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_past >= 4",
          "text": "옆으로 돌아누운 어깨 위로 등잔불빛이 부드럽게 내려앉았다.\n\"{>girl}…하아. 조금은 밉구나.\"\n이불 너머로 붉어진 뺨이 살짝 비쳤다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_past >= 4",
          "fallback": true,
          "text": "땀과 눈물로 젖은 뺨을 목침에 기댄 채 {girl.name} 아씨는 깊은 한숨을 흘렸다.\n\"{>girl}…하아.\"\n고요해진 별채에 규칙적인 숨소리만 남았다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() == 3",
          "text": "거친 숨을 천천히 가라앉힌 {girl.name} 아씨가 붉게 물든 손끝을 내려다보며 한숨을 내쉬었다.\n\"{>girl}…하아. 이리 쉽게 무너져 버리다니…\"\n눈물 자국이 남은 눈가가 어둠 속에 고요히 감겼다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_past >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "힘이 빠진 몸을 이불 속에 묻은 {girl.name} 아씨가 아직도 떨리는 숨결을 고르며 낮게 속삭였다.\n\"{>girl}…하아. 제발 안채로 향하지 말아 다오.\"\n붉어진 뺨 위로 등잔불빛이 잔잔히 내려앉았다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "이불을 어깨까지 끌어올린 {girl.name} 아씨가 아직도 열기가 남은 아랫배를 가만히 짚었다.\n\"{>girl}…하아. 요즘 유난히 나른하구나…\"\n낮게 읊조린 뒤 천천히 눈을 감았다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "절정이 지나간 뒤, {girl.name} 아씨는 눈물 자국이 남은 뺨으로 가쁜 숨을 천천히 가라앉혔다."
        }
      ]
    },
    "quiet_evening.jkp.away": {
      "default": [
        {
          "id": "v1",
          "text": "가슴 한쪽이 묵직하게 죄어 들었다.\n별채 안의 흐느낌 섞인 숨소리가 잦아드는 것을 확인하고서야, 창살에서 손을 떼고 어두운 마당으로 조용히 물러났다."
        }
      ]
    },
    "quiet_evening.jkp.leave": {
      "default": [
        {
          "id": "v1",
          "text": "차마 창호지 구멍을 들여다보지 못한 채, 무거운 죄책감을 안고 조용히 마당 어둠 속으로 물러났다."
        }
      ]
    },
    "quiet_evening.jp.sound": {
      "default": [
        {
          "id": "v1",
          "text": "현관문 도어락 소리가 울리지 않도록 조심스레 문을 닫고 어두운 거실로 들어섰다.\n이미 잠들었을 시각인데, {girl.name}의 방문 아래로 스탠드 불빛이 가늘게 새어 나오고 있었다. 발소리를 죽이고 지나치려던 순간, 문 너머에서 흐느낌처럼 떨리는 숨소리가 들려왔다."
        }
      ]
    },
    "quiet_evening.jp.c.peek": {
      "default": [
        {
          "id": "v1",
          "text": "숨을 죽이고 방문 틈으로 안을 들여다본다"
        }
      ]
    },
    "quiet_evening.jp.c.stay": {
      "default": [
        {
          "id": "v1",
          "text": "조용히 거실 불을 끄지 않은 채 물러난다"
        }
      ]
    },
    "quiet_evening.jp.c.watch_more": {
      "default": [
        {
          "id": "v1",
          "text": "문틈에 기댄 채 끝내 발을 떼지 못한다"
        }
      ]
    },
    "quiet_evening.jp.c.step_back": {
      "default": [
        {
          "id": "v1",
          "text": "들키기 전에 조용히 물러난다"
        }
      ]
    },
    "quiet_evening.jp.c.watch_climax": {
      "default": [
        {
          "id": "v1",
          "text": "숨을 멈춘 채 끝까지 지켜본다"
        }
      ]
    },
    "quiet_evening.jp.c.step_back_late": {
      "default": [
        {
          "id": "v1",
          "text": "더 보기 전에 거실로 돌아간다"
        }
      ]
    },
    "quiet_evening.jp.glimpse": {
      "gentle": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "문틈 너머, 홈웨어 차림 그대로 베개에 뺨을 묻은 {girl.name}의 눈가가 붉게 젖어 있었다.\n입술을 깨물며 옷자락 아래로 들어간 손끝이 서툴게 움직였다.\n\"{>girl}…그 사람 만나고 왔으면서… 흐윽…\"\n울음을 삼키는 가느다란 숨이 스탠드 불빛 아래 흩어졌다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "상의를 가슴 위로 걷어 올린 {girl.name|이} 젖은 눈매를 감은 채 제 가슴을 꾹 눌렀다.\n속옷 안쪽으로 미끄러진 반대편 손목이 조급하게 흔들렸다.\n\"{>girl}…그 여자 가슴이 그렇게 좋아요…? 흐응…\"\n붉어진 목덜미 위로 얕은 흐느낌이 떨어졌다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "겉옷을 벗어 둔 채 얇은 속옷만 걸친 {girl.name|이} 베개를 짓누르듯 끌어안고 있었다.\n젖은 팬티 가장자리를 밀어낸 손가락이 안쪽으로 깊숙이 파고들었다.\n\"{>girl}…오빠, 나쁜 사람… 하아…\"\n눈물 자국이 번진 뺨이 붉게 달아올라 있었다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "실오라기 하나 걸치지 않은 {girl.name|이} 두 다리를 벌린 채 눈을 질끈 감고 누워 있었다.\n가슴 끝을 쥔 손끝이 떨리는 사이, 아래를 더듬는 손목이 빠르게 움직였다.\n\"{>girl}…왜 나는 안 봐 줘요… 오빠…\"\n젖은 숨결이 눈물과 섞여 방 안에 번졌다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "베개에 얼굴을 파묻은 알몸의 {girl.name} 어깨가 울먹이듯 들썩였다.\n\"{>girl}…다른 여자 냄새… 싫어… 흐응…\"\n벌어진 허벅지 사이로 작은 물소리가 조용히 울렸다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "입술을 깨문 채 누운 {girl.name|이} 제 가슴과 허벅지 안쪽을 번갈아 매만지고 있었다.\n\"{>girl}…하아, 미운데… 왜 이렇게 뜨거워…\"\n눈가에 맺힌 물기가 관자놀이로 천천히 흘러내렸다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "눈가가 붉어진 {girl.name|이} 제 몸에 손을 대자마자 숨이 뚝 끊겼다. 살짝 스쳤을 뿐인데 아래가 이미 뜨겁게 젖어 있었다.\n\"{>girl}…흐윽, 미운데… 벌써 젖어 버렸어…\"\n눈물과 열기가 한데 섞인 젖은 숨결이 방 안을 채웠다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "스탠드 불빛 아래 손끝이 스치는 순간, 울먹임과 신음이 함께 터졌다. 이미 흥건히 젖은 살결이 손끝에 감겼다.\n\"{>girl}…아읏, 오빠 나빠요… 닿기만 했는데…\"\n원망하면서도 손길을 멈추지 못한 채 가녀린 몸이 파르르 떨렸다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "베개를 꼭 끌어안은 {girl.name}의 눈꼬리에 뜨거운 눈물이 맺혔다. 떨리는 손끝이 오빠가 만져 주었던 자리를 천천히 훑었다.\n\"{>girl}…오빠 손, 아직도 기억나는데… 다른 여자한테… 흐윽…\"\n서러움 속에 손끝 아래가 금세 젖어 들었다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "울먹이던 {girl.name|이} 젖은 제 손끝을 내려다보며 당황한 듯 숨을 삼켰다.\n\"{>girl}…어, 왜 벌써 이렇게 젖지…?\"\n낯선 열기에 머뭇거리면서도 달아오른 손길은 멈추지 못했다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "홈웨어 차림으로 이불을 끌어안은 {girl.name}의 눈시울이 붉어져 있었다.\n입술을 꽉 깨문 채 옷자락 아래로 들어간 손목이 거칠게 움직였다.\n\"{>girl}…치, 그 여자한테 다녀왔으면서… 하아…\"\n분한 듯 새어 나오는 숨결이 얕게 떨렸다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "상의를 가슴 위로 걷어 올린 {girl.name|이} 미간을 찌푸린 채 제 가슴을 쥐어 짰다.\n속옷 안쪽을 파고든 손가락이 조급하게 움직이며 젖은 소리를 냈다.\n\"{>girl}…웃기지 마, 진짜… 읏…\"\n귀끝까지 붉어진 뺨 위로 뜨거운 숨이 흩어졌다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "속옷만 걸친 {girl.name|이} 베개 모서리를 뜯을 듯 쥐고 누워 있었다.\n팬티를 옆으로 젖힌 사이로 손가락이 깊숙이 들어가자 어깨가 크게 움찔했다.\n\"{>girl}…하아, 오빠 바보… 읏…\"\n눈꼬리에 맺힌 물기를 닦지도 않은 채 손목이 빨라졌다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "아무것도 걸치지 않은 {girl.name|이} 두 다리를 벌리고 누워 거칠게 제 몸을 더듬고 있었다.\n\"{>girl}…그 여자보다 내가… 하아…\"\n땀이 맺힌 목덜미가 가쁜 숨에 맞춰 들썩였다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "베개에 얼굴을 파묻은 {girl.name}의 허리가 분한 듯 작게 뒤틀렸다.\n\"{>girl}…치, 나쁜 놈… 흐응…\"\n벌어진 허벅지 사이로 젖은 소리가 번지기 시작했다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "스탠드 불빛 아래 눈을 질끈 감은 {girl.name|이} 빠르게 손끝을 움직이고 있었다.\n\"{>girl}…왜 내 방 문은 안 열어 줘… 하아…\"\n원망 섞인 숨결이 방 안에 맴돌았다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "분한 듯 입술을 깨문 {girl.name}의 손이 닿자마자 허벅지가 파르르 떨렸다.\n\"{>girl}…하아, 짜증 나… 왜 살짝만 닿아도 이렇게 젖어…\"\n눈시울을 붉히면서도 젖은 틈새를 문지르는 손끝은 멈추지 않았다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "제 몸에 손을 대는 순간 억눌린 신음이 터졌다. 붉게 선 봉우리와 흥건히 젖은 그곳이 숨결만으로 떨렸다.\n\"{>girl}…흐읏, 아… 내 몸 이렇게 만들어 놓고… 오빠…\"\n달아오른 허리가 시트 위에서 힘없이 비틀렸다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "눈가가 붉어진 {girl.name|이} 베개를 짓누르듯 끌어안은 채 제 가슴과 아래를 더듬고 있었다.\n\"{>girl}…내 몸 만져 놓고… 다른 여자한테 가냐고… 흐윽…\"\n분한 듯 떨리는 목소리와 달리 손끝은 이미 뜨겁게 젖어 있었다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "침대 위에서 {girl.name|이} 분하고도 당황한 표정으로 제 아랫배를 내려다보았다.\n\"{>girl}…뭐야, 왜 벌써 이렇게 젖어 있어…?\"\n찌릿하게 번지는 열기에 손목이 점차 빨라졌다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "홈웨어를 단정히 입은 채 누운 {girl.name}의 눈꼬리에 옅은 물기가 어려 있었다.\n망설이듯 멈칫하던 손가락이 천천히 옷자락 안쪽으로 스며들었다.\n\"{>girl}…다른 사람한테 다녀오셨군요.\"\n낮게 가라앉은 목소리 뒤에 가녀린 어깨가 작게 떨렸다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "상의를 가슴 위로 걷어 올린 {girl.name|이} 입술을 다문 채 조용히 숨을 삼켰다.\n하얀 가슴을 감싸 쥔 손끝이 떨렸고, 속옷 안쪽의 손목이 천천히 움직였다.\n\"{>girl}…하아… 싫은데…\"\n차분하던 숨결 끝이 얕게 흐트러졌다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "얇은 속옷만 입은 {girl.name|이} 눈을 감은 채 팬티를 옆으로 젖히고 손가락을 넣었다.\n\"{>girl}…흐읍, 오빠…\"\n감긴 눈꺼풀 아래로 맑은 눈물 한 방울이 번졌다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "아무것도 걸치지 않은 {girl.name|이} 시트 위에 누워 젖은 틈새를 천천히 오갔다.\n\"{>girl}…오빠… 나는 여기 있는데…\"\n낮은 속삭임이 스탠드 불빛 아래 가라앉았다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "베개에 뺨을 기댄 {girl.name|이} 가슴과 아래를 조용히 어루만지며 숨을 삼켰다.\n\"{>girl}…흐응, 미워요…\"\n작은 물소리가 적막한 방 안에 번졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "어둑한 불빛 아래 누운 {girl.name|이} 제 가슴 끝과 아래를 천천히 자극하며 숨을 삼켰다.\n\"{>girl}…하아… 제발, 나를 안아 주세요…\"\n축축한 숨결이 문틈 너머로 조용히 흘렀다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "눈가에 물기가 어린 {girl.name}의 손끝이 스치자마자 고요하던 호흡이 뚝 끊겼다.\n\"{>girl}…흐응, 미운데… 닿기만 해도 젖어 버리네요…\"\n붉게 물든 몸이 얕은 숨결에 맞춰 떨렸다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "제 몸에 손을 얹는 순간 단정하던 입술에서 젖은 신음이 흘렀다. 이미 흥건하게 젖은 살결이 손끝에 감겼다.\n\"{>girl}…아읏, 오빠… 화가 나는데 몸은 오빠만 찾아…\"\n말끝이 풀린 속삭임과 함께 가녀린 몸이 잘게 떨렸다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "붉어진 눈매로 제 입술과 가슴을 매만지던 {girl.name}의 입술이 가늘게 열렸다.\n\"{>girl}…오빠 손길이 아직도 남아 있는데… 다른 사람한테…\"\n원망이 실린 낮은 목소리가 가늘게 떨렸다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "눈가가 젖은 {girl.name|이} 제 손을 멈칫했다가 다시 천천히 움직였다. 가볍게 스쳤을 뿐인데 숨결이 이미 거칠었다.\n\"{>girl}…이상하네요… 스치기만 했는데…\"\n미간을 좁히면서도 뜨겁게 달아오른 손끝은 멈추지 못했다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "눈가가 붉어진 {girl.name|이} 이불 위에서 가쁜 숨을 삼키며 제 몸을 더듬고 있었다.\n\"{>girl}…오빠…\""
        }
      ]
    },
    "quiet_evening.jp.build": {
      "gentle": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "손목이 빨라지자 {girl.name}의 눈꼬리에서 눈물이 뺨을 타고 흘렀다.\n\"{>girl}흐윽… 다른 여자 냄새 묻혀 오지 마요… 하아…\"\n울먹임과 젖은 숨이 뒤섞여 방 안에 울렸다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "걷어 올린 상의 아래 두 가슴이 거친 숨에 맞춰 들썩였다. 속옷 안쪽의 손가락이 빠르게 움직였다.\n\"{>girl}아앙, 흐윽… 나도 여기 있는데… 오빠…\"\n입술을 깨물어 보았지만 새어 나오는 흐느낌은 막지 못했다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "젖혀진 팬티 사이로 찌걱이는 소리가 선명하게 울렸다. {girl.name}의 허리가 시트에서 작게 들렸다.\n\"{>girl}하아, 아앙… 그 사람 잊어요… 나만 봐 줘요…\"\n눈물에 젖은 뺨이 열기로 붉게 물들었다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "땀과 눈물이 뺨에 뒤섞인 채 {girl.name}의 손목이 다급하게 움직였다.\n\"{>girl}흐아, 오빠… 미워, 너무 미운데… 아앙!\"\n시트를 움켜쥔 손등이 하얗게 질렸다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "가슴을 세게 쥐어 짜며 아랫부분을 문지르는 박자가 걷잡을 수 없이 빨라졌다.\n\"{>girl}아앙, 흐윽… 왜 나한테는 안 와요… 오빠…\"\n달아오른 배가 숨결에 맞춰 잘게 떨렸다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "발끝까지 힘이 들어간 몸이 시트 위에서 잘게 떨렸다. 젖은 틈새에서 찌걱이는 소리가 이어졌다.\n\"{>girl}응, 흐윽… 미워죽겠는데 왜 이렇게 좋아요… 아앙!\"\n눈물에 젖은 눈가가 흐리게 풀려 있었다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "젖은 물소리가 울릴 때마다 {girl.name}의 허리가 시트에서 크게 들썩였다.\n\"{>girl}아앙, 흐윽… 미워죽겠는데 너무 저려요… 오빠…\"\n눈물이 뺨을 타고 흐르는 가운데 가녀린 몸이 바르르 떨렸다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "흠뻑 젖은 그곳을 손끝이 스칠 때마다 {girl.name}의 등이 활처럼 휘었다.\n\"{>girl}하아, 아앙…! 그 사람 말고 나만 봐 줘요… 너무 세게 와요…!\"\n울먹이는 신음과 찰박이는 소리가 밤늦은 방을 채웠다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "손목이 빨라질수록 {girl.name}의 눈꼬리에서 눈물이 흘러내렸다.\n\"{>girl}흐아, 오빠… 내 몸 만져 줬으면서… 왜 다른 여자한테… 아앙!\"\n원망과 젖은 신음이 한꺼번에 쏟아졌다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "빠르게 젖어 드는 감촉에 {girl.name|이} 당황한 듯 베개를 꽉 움켜쥐었다.\n\"{>girl}하아, 흐윽… 미운데 왜 이렇게 저리지…? 오빠…\"\n밀려오는 열기에 가녀린 몸이 속절없이 흔들렸다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "분이 풀리지 않는 듯 {girl.name|은} 옷자락 아래를 거칠게 문지르며 허리를 비틀었다.\n\"{>girl}하아, 씨… 나한테는 애 취급이나 하면서… 흐응!\"\n울컥한 목소리 끝이 뜨거운 신음에 꺾였다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "드러난 가슴을 거칠게 움켜쥔 채 속옷 안쪽의 손가락을 빠르게 몰아붙였다.\n\"{>girl}아앙, 읏… 바보같이, 왜 몰라… 거기 찌릿거려…!\"\n땀에 젖은 앞머리가 이마에 들러붙었다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "브래지어를 밀어 올린 채 아랫부분을 문지르는 손길이 멈추지 않았다.\n\"{>girl}흐윽, 아앙… 다른 여자한테 가지 마… 오빠…\"\n붉게 달아오른 어깨가 거친 숨결에 맞춰 들썩였다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "열기에 붉게 달아오른 몸이 거칠게 흔들렸다.\n\"{>girl}하아, 아앙… 그 여자 생각 지워 버려… 흐응!\"\n젖은 물소리와 함께 애타는 신음이 방 안을 메웠다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "땀에 젖은 머리칼이 뺨에 들러붙은 채 {girl.name|이} 허리를 쉴 새 없이 흔들었다.\n\"{>girl}흐윽, 하아… 그 여자가 뭐가 좋은데… 아앙!\"\n가슴을 쥔 손끝이 붉어진 끝을 강하게 비틀었다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "땀으로 번들거리는 허벅지 사이로 거침없이 움직이는 손가락에 투명한 물기가 배어 나왔다.\n\"{>girl}아앙, 읏… 오빠 나쁜 놈… 와서 안아 줘… 흐윽!\"\n울컥한 원망이 거친 신음에 섞여 터져 나왔다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "젖은 소리가 방 안에 울려 퍼지자 {girl.name}의 허벅지가 파르르 떨리며 오므라들었다.\n\"{>girl}하아, 아앙…! 진짜 분해, 왜 이렇게 금방 달아올라… 흐읏!\"\n붉게 달아오른 목덜미 위로 땀방울이 굴러 떨어졌다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "흥건하게 젖은 그곳을 손가락이 스칠 때마다 {girl.name}의 허리가 시트 위로 튀어 올랐다.\n\"{>girl}아아, 흐읏…! 안 돼, 너무 세게 와… 오빠 나쁜 놈…!\"\n뜨거운 파도에 휩쓸려 거친 신음을 쏟아 냈다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "시트를 움켜쥔 {girl.name}의 허리가 거칠게 들썩였다. 젖은 물소리가 한층 커졌다.\n\"{>girl}흐아, 오빠…! 내 몸 만져 놓고… 진짜 최악이야… 아앙!\"\n분한 듯 쏟아 내는 숨결 끝이 뜨거운 신음으로 녹아내렸다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "빠르게 차오르는 열기에 {girl.name|이} 눈을 질끈 감고 허리를 비틀었다.\n\"{>girl}하아, 읏… 왜 이래, 내 몸…!\"\n당황하면서도 멈추지 못한 손끝이 절정을 향해 치달았다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "눈을 질끈 감은 {girl.name}의 호흡이 점점 가빠졌다.\n\"{>girl}…읏, 하아… 왜 다른 사람한테 가는 거예요…\"\n차분하던 목소리가 울음 섞인 숨에 젖어 떨렸다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "걷어 올린 상의 아래 하얀 가슴이 가쁜 숨에 흔들렸다.\n\"{>girl}하아, 흐윽… 오빠, 싫어요…\"\n감긴 눈꼬리에서 눈물 한 줄기가 베개로 떨어졌다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "젖혀진 팬티 사이로 축축한 소리가 울릴 때마다 {girl.name}의 배가 팽팽하게 떨렸다.\n\"{>girl}흐아, 오빠… 나만 봐 주세요…\"\n낮은 목소리가 젖어 가늘게 갈라졌다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "하얀 몸 위로 홍조와 땀이 번졌다. 손가락이 깊숙이 오갈 때마다 목덜미가 뒤로 젖혀졌다.\n\"{>girl}하아, 흐윽… 그 사람 말고… 오빠…\"\n벌어진 입술 사이로 얕은 신음이 끊기듯 흘렀다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "한 손으로 가슴을 감싸 쥔 채 반대편 손목의 속도가 거칠게 빨라졌다.\n\"{>girl}흐읍, 오빠… 아아, 거기…\"\n시트를 쥔 손마디가 하얗게 굳었다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "흠뻑 젖은 그곳을 문지르는 손끝에 맞춰 허리가 들썩였다.\n\"{>girl}하아… 제발, 내 이름만 불러 줘요, 오빠… 흐응…\"\n시트를 움켜쥔 손등에 핏줄이 설 만큼 온몸에 힘이 들어갔다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "가느다란 손가락이 젖은 안쪽을 스칠 때마다 {girl.name}의 목덜미가 뒤로 젖혀졌다.\n\"{>girl}흐아, 오빠… 그 사람 잊어 주세요, 제발… 아아…\"\n눈가에 맑은 눈물이 번진 채 붉게 물든 몸이 잘게 떨렸다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "흥건하게 젖은 소리가 방 안에 울리며 {girl.name}의 허리가 활처럼 휘었다.\n\"{>girl}아아, 오빠… 다른 여자 말고 나만 안아 줘… 못 참겠어…!\"\n존댓말마저 풀린 절박한 목소리가 어둠 속을 뜨겁게 채웠다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "붉게 달아오른 {girl.name}의 손끝이 오빠가 어루만졌던 자리를 그대로 더듬었다.\n\"{>girl}흐으, 오빠… 나한테 그랬으면서… 너무해요, 아아!\"\n눈물이 뺨으로 흘러내리며 어깨가 잘게 떨렸다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "거세게 밀려오는 열기에 {girl.name|이} 시트를 꽉 움켜쥐었다. 차분하던 호흡이 끝내 얕게 끊어졌다.\n\"{>girl}흐읍… 몸이 제 말을 듣지 않아요… 아아!\"\n열기 속에서 가녀린 몸이 속절없이 흔들렸다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "눈물 섞인 숨결이 점점 거칠어지며 {girl.name}의 어깨가 잘게 떨렸다.\n\"{>girl}흐윽… 오빠…\""
        }
      ]
    },
    "quiet_evening.jp.climax": {
      "gentle": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "한계에 다다른 {girl.name}의 허리가 침대 위로 둥글게 들렸다. 붉은 뺨 위로 눈물이 흘러내렸다.\n\"{>girl}흐아앙…! 오빠, 그 여자 생각하지 마요… 가 버려… 흑!\"\n크게 몸을 떤 {girl.name|이} 힘을 잃고 베개 위로 축 늘어졌다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "드러난 가슴이 크게 흔들리며 등이 침대 위로 솟구쳤다.\n\"{>girl}아앙, 오빠…! 미워… 가, 가 버려요… 하아아!\"\n길게 떨리는 신음과 함께 하얀 몸이 시트 위로 내려앉았다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "속옷만 걸친 몸이 활처럼 꺾이며 시트 위로 튀어 올랐다.\n\"{>girl}흐아앙, 오빠…! 나만 봐 줘요… 가 버려…!\"\n눈물이 맺힌 얼굴로 작게 경련한 뒤에야 숨을 내쉬었다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "허리가 활처럼 휘어지며 시트를 움켜쥔 손끝이 하얗게 질렸다.\n\"{>girl}아앙, 오빠…! 다른 사람 가지 마요… 하아아!\"\n젖은 허벅지가 바르르 떨리며 뜨거운 열기가 번졌다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "발끝까지 팽팽하게 젖혀진 몸이 크게 튀어 올랐다. 꼭 감은 눈가에서 눈물이 흘러내렸다.\n\"{>girl}흐아, 오빠…! 서러워… 아앙, 하아아!\"\n길게 떨리던 몸이 베개 위로 무너졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "붉게 달아오른 몸이 한계에 다다르자 {girl.name|은} 두 눈을 질끈 감은 채 거친 신음을 터뜨렸다.\n\"{>girl}아, 아앙…! 서러워 죽겠는데 너무 좋아요…! 오빠… 흐으응!\"\n젖은 손가락을 미처 빼내지도 못한 채 여진에 허리가 잘게 떨렸다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "한계까지 달아오른 몸이 활처럼 꺾이며 시트 위로 크게 튀어 올랐다. 눈물이 붉은 뺨을 타고 흘렀다.\n\"{>girl}아앙, 오빠…! 미워 죽겠는데 너무 좋아요… 가 버려요… 하아아!\"\n길게 경련한 뒤에야 뜨거운 숨을 내쉬며 축 늘어졌다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "발끝까지 팽팽하게 젖혀진 몸이 크게 튀어 오르며 격렬하게 떨렸다. 뜨거운 물기가 시트 위로 번졌다.\n\"{>girl}흐아앙, 오빠…! 다른 사람 가지 마요… 멈추질 않아요…! 하아아아!\"\n눈물과 여운 속에서 온몸이 잘게 떨리다 베개 위로 무너졌다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "깨물던 입술이 풀리며 {girl.name}의 등이 시트 위로 크게 젖혀졌다.\n\"{>girl}아아앙…! 진짜 최악이야, 오빠…! 가 버려… 흐윽!\"\n베개에 얼굴을 파묻듯 고개를 돌리며 뜨거운 신음을 터뜨렸다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "걷어 올린 옷 아래로 맨가슴이 출렁이며 허리가 번쩍 들렸다.\n\"{>girl}흐아, 안 돼…! 오빠 바보…! 아앙, 하아아!\"\n두 눈을 질끈 감은 채 붉어진 어깨가 한동안 들썩였다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "속옷만 입은 몸이 격렬하게 활처럼 휘었다. 젖혀진 팬티 사이로 뜨거운 물기가 시트를 적셨다.\n\"{>girl}아, 아앙…! 그 여자한테 가지 마… 가 버린다고…!\"\n뜨거운 신음을 쏟아 내며 몇 차례나 몸을 떨었다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "땀으로 반짝이는 몸이 시트 위로 크게 젖혀졌다. 두 손으로 시트를 움켜쥔 채 허리가 튀어 올랐다.\n\"{>girl}아앙, 오빠…! 나만 보란 말이야… 하아아!\"\n벌어진 허벅지가 바르르 떨리며 가쁜 숨이 쏟아졌다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "붉게 달아오른 허리가 크게 솟구쳤다. 고개를 옆으로 흔들며 뜨거운 숨을 터뜨렸다.\n\"{>girl}흐아, 억울해…! 오빠…! 아앙, 하아!\"\n땀에 젖은 가슴이 거칠게 오르내리며 침대 위로 쓰러졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "스탠드 불빛 아래 몸이 팽팽하게 활처럼 휘어지더니 억울함과 함께 절정이 터져 나왔다.\n\"{>girl}아앙, 하아…! 나쁜 놈… 흐윽!\"\n젖은 허벅지 사이로 뜨거운 여운이 흐르는 가운데 어깨가 가쁘게 들썩였다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "붉게 달아오른 허리가 시트 위로 번쩍 들리며 억울함과 열기가 한꺼번에 터져 나왔다.\n\"{>girl}아앙, 오빠…! 진짜 분한데 너무 좋잖아… 가 버린다고…!\"\n눈을 질끈 감은 채 두 허벅지가 거세게 떨리다 침대 위로 쓰러졌다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "온몸이 땀과 열기로 번들거리며 활처럼 크게 휘어졌다. 손끝을 타고 흐르는 물기와 함께 거센 떨림이 덮쳤다.\n\"{>girl}흐아앙, 안 돼, 너무 세게 와…! 그 여자 말고 나만 봐…! 아아앙!\"\n붉어진 얼굴을 베개에 파묻고 거칠게 숨을 몰아쉬었다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "숨이 턱 끝까지 차오른 순간 {girl.name}의 두 눈이 질끈 감기며 가는 허리가 솟아올랐다.\n\"{>girl}흐읍… 오빠… 미워요… 아아!\"\n눈가를 적신 채 길게 몸을 떨고 나서야 시트 위로 가라앉았다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "걷어 올린 옷 아래 하얀 가슴이 잘게 떨리며 목덜미가 베개 위로 젖혀졌다.\n\"{>girl}흐아, 오빠…! 안 돼요… 아아, 하아!\"\n젖은 목소리가 어둠 속에 길게 번졌다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "가녀린 몸이 활처럼 휘어지며 시트를 꽉 움켜쥐었다.\n\"{>girl}아아, 오빠…! 나만 안아 주세요… 흐으응!\"\n눈가에 맑은 눈물이 고인 채 깊게 경련했다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "하얀 몸이 붉게 물든 채 침대 위로 활처럼 솟아올랐다.\n\"{>girl}흐아, 오빠…! 가 버려요… 아아, 하아아!\"\n땀에 젖은 몸이 길게 떨리다가 시트 위로 풀려 내렸다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "발끝까지 힘이 들어간 몸이 크게 경련했다. 한 손으로 입가를 가렸지만 젖은 흐느낌은 감추지 못했다.\n\"{>girl}흐읍, 오빠…! 너무 서러워요… 하아아!\"\n온몸의 힘이 빠진 듯 베개 위로 고개가 떨어졌다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "시트 위에서 허리가 크게 들썩이며 억눌렸던 숨이 한꺼번에 터져 나왔다.\n\"{>girl}…아앙…! 오빠… 하아, 흐으응…\"\n젖어 든 손끝을 천천히 거두며 한참을 꼼짝 못 했다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "하얀 몸이 붉게 물든 채 활처럼 젖혀지며 깊은 떨림이 밀려왔다. 손가락 사이로 젖은 흐느낌이 흘러넘쳤다.\n\"{>girl}흐아, 오빠…! 서러운데 너무 좋아요… 가 버려요… 아아!\"\n눈꼬리에 맑은 눈물이 맺힌 채 한참을 떨다가 힘없이 가라앉았다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "발끝까지 팽팽하게 힘이 들어간 몸이 몇 차례나 크게 경련했다.\n\"{>girl}아아, 오빠…! 다른 사람한테 가지 마… 나만 안아 줘… 하아아!\"\n경어마저 풀린 젖은 숨결이 방 안에 울린 뒤, 붉어진 몸이 시트 위로 천천히 풀려 내렸다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "이내 {girl.name}의 등이 활처럼 휘며 시트를 움켜쥐었다.\n\"{>girl}흐윽… 오빠…!\""
        }
      ]
    },
    "quiet_evening.jp.afterglow": {
      "gentle": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "눈물 자국이 남은 뺨을 베개에 묻은 채 {girl.name|이} 이불을 턱밑까지 끌어올렸다.\n\"{>girl}하아… 오빠 미워…\"\n작게 훌쩍이는 소리가 어둠 속으로 잦아들었다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "거친 숨을 고르던 {girl.name|이} 걷어 올렸던 상의를 내리며 눈가를 손등으로 훔쳤다.\n\"{>girl}하아… 나도 오빠 좋아하는데…\"\n축축한 숨결이 베개 너머로 낮게 스며들었다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "땀을 식히던 {girl.name|이} 이불을 머리끝까지 끌어당겼다.\n\"{>girl}하아… 내일은 그냥 나랑 있어 줘요…\"\n붉어진 어깨가 잔잔히 오르내렸다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "이불을 끌어 덮은 {girl.name|이} 나른하게 눈을 감은 채 긴 숨을 내쉬었다.\n\"{>girl}하아… 다른 사람한테 가지 마요, 오빠…\"\n눈물 마른 뺨 위로 홍조가 남아 있었다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "옆으로 돌아누워 베개를 끌어안은 어깨가 잔잔히 흔들렸다.\n\"{>girl}…하아, 바보…\"\n조용해진 방 안에 잔잔한 숨소리만 남았다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "천장을 올려다보는 {girl.name}의 눈가가 눈물로 젖어 있었다.\n\"{>girl}하아… 그래도 어쩔 수가 없어요…\"\n붉어진 뺨 위로 스탠드 불빛만 잔잔히 머물렀다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "눈물 자국이 남은 뺨을 베개에 묻은 {girl.name|이} 아직도 떨리는 두 다리를 이불 속에 감췄다.\n\"{>girl}하아… 오빠가 미운데, 조금만 만져도 이렇게… 바보…\"\n촉촉한 눈가 위로 식지 않은 열기가 길게 남았다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "힘이 다 빠진 몸을 베개에 맡긴 채 {girl.name|은} 젖은 손끝을 바라보며 울먹이듯 숨을 내쉬었다.\n\"{>girl}하아… 오빠 없이는 안 되는데… 다른 사람한테 가지 마요…\"\n애타는 속삭임이 스탠드 불빛 아래 잔잔히 흩어졌다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "이불을 턱 밑까지 끌어올린 {girl.name|이} 눈가를 훔치며 조용히 숨을 골랐다.\n\"{>girl}하아… 다음엔 다른 데 가지 말고 내 방으로 와요, 오빠…\"\n서러움과 기대가 섞인 목소리가 베개 너머로 스며들었다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "눈물을 닦아 내며 {girl.name|이} 아직도 저릿하게 울리는 아랫배 위에 손을 얹었다.\n\"{>girl}하아… 내 몸 왜 이러지…\"\n붉어진 뺨을 베개에 파묻으며 긴 한숨을 내쉬었다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "이마에 팔을 얹고 숨을 고르던 {girl.name|이} 붉어진 눈가를 손등으로 문질렀다.\n\"{>girl}하아… 진짜 최악이야, 오빠…\"\n옆으로 돌아누우며 이불을 턱밑까지 끌어당겼다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "걷어 올려진 옷자락을 끌어내리며 {girl.name|이} 이불을 뒤집어썼다.\n\"{>girl}하아… 내일 진짜 말도 안 걸 거야…\"\n투덜거리는 목소리 끝에 식지 않은 숨결이 묻어 있었다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "땀에 젖은 목덜미를 쓸어내리며 {girl.name|이} 길게 숨을 토했다.\n\"{>girl}하아… 바보, 진짜…\"\n붉어진 뺨을 베개에 묻은 채 눈을 감았다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "이불을 끌어올린 {girl.name|이} 나른한 눈빛으로 천장을 바라보며 숨을 골랐다.\n\"{>girl}하아… 다음엔 절대 안 참을 거야…\"\n땀이 식어 가는 쇄골 위로 잔잔한 호흡이 이어졌다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "옆으로 돌아누운 어깨가 이불 자락에 반쯤 감겼다.\n\"{>girl}…하아, 화나는데 기운 다 빠졌어…\"\n낮게 잠긴 목소리가 어둠 속으로 가라앉았다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "스탠드 불빛 아래 {girl.name|이} 몽롱한 눈으로 천장을 올려다보며 입술을 깨물었다.\n\"{>girl}하아… 내일 얼굴 보면 진짜 화낼 거야…\"\n젖은 숨결이 고요한 방 안으로 스며들었다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "이마에 팔을 얹고 숨을 고르던 {girl.name}의 어깨가 아직도 작게 들썩였다.\n\"{>girl}하아… 진짜 억울해… 몸은 왜 이렇게 쉽게 달아올라…\"\n투덜거리는 말끝에 나른한 숨결이 배어 있었다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "기운이 다 빠진 듯 이불 위로 축 늘어진 {girl.name|이} 붉어진 귀끝을 감추려 옆으로 돌아누웠다.\n\"{>girl}하아… 내 몸 이렇게 만들어 놓고… 오빠 진짜 용서 안 해…\"\n낮게 잠긴 목소리가 어둠 속으로 가라앉았다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "베개에 얼굴을 파묻은 {girl.name|이} 붉어진 목덜미를 쓸어내리며 길게 숨을 내쉬었다.\n\"{>girl}하아… 눈 감고 버텼던 게 바보 같잖아… 오빠…\"\n억울한 듯 중얼거리면서도 뺨의 열기는 식지 않았다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "천장을 바라보며 거친 숨을 가라앉히던 {girl.name|이} 미간을 살짝 좁혔다.\n\"{>girl}하아… 나 어떻게 된 거 아냐…\"\n이불을 턱 밑까지 끌어당기는 얼굴이 여전히 새빨갰다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "game.quiet_evening_count_present == 1",
          "priority": 3,
          "text": "한참을 움직이지 못하고 누워 있던 {girl.name|이} 눈가를 손등으로 눌렀다.\n\"{>girl}…하아. 꼴사납네요.\"\n조용히 옆으로 돌아누워 이불을 여몄다."
        },
        {
          "id": "v2",
          "when": "game.quiet_evening_count_present == 2",
          "priority": 2,
          "text": "거친 숨을 가라앉힌 {girl.name|이} 걷어 올렸던 상의를 천천히 내려 정리했다.\n\"{>girl}…하아. 원망스럽네요, 오빠.\"\n붉게 물든 뺨을 베개에 묻은 채 숨을 골랐다."
        },
        {
          "id": "v3",
          "when": "game.quiet_evening_count_present == 3",
          "priority": 1,
          "text": "땀에 젖은 몸을 일으켜 이불을 어깨까지 덮은 {girl.name|이} 눈을 감았다.\n\"{>girl}…하아. 오빠…\"\n눈물 자국이 남은 뺨 위로 숨결이 잦아들었다."
        },
        {
          "id": "v4_a",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "이불 속에 몸을 감춘 {girl.name|이} 잔잔한 숨을 내쉬었다.\n\"{>girl}…하아. 내일은 그냥 아무 일 없던 듯 웃어 주겠죠.\"\n낮은 목소리가 밤공기 속에 스며들었다."
        },
        {
          "id": "v4_b",
          "when": "game.quiet_evening_count_present >= 4",
          "text": "옆으로 돌아누운 어깨 위로 스탠드 불빛이 부드럽게 내려앉았다.\n\"{>girl}…하아. 조금은 미워요, 오빠.\"\n이불 너머로 붉어진 뺨이 살짝 비쳤다."
        },
        {
          "id": "v4_c",
          "when": "game.quiet_evening_count_present >= 4",
          "fallback": true,
          "text": "땀과 눈물로 젖은 뺨을 베개에 기댄 채 {girl.name|은} 깊은 한숨을 흘렸다.\n\"{>girl}…하아. 잘 자요, 오빠.\"\n고요해진 방 안에 규칙적인 숨소리만 남았다."
        },
        {
          "id": "dv3",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() == 3",
          "text": "거친 숨을 천천히 가라앉힌 {girl.name|이} 붉게 물든 손끝을 내려다보며 한숨을 내쉬었다.\n\"{>girl}…하아. 이렇게 쉽게 무너져 버리다니…\"\n눈물 자국이 남은 눈가가 어둠 속에 고요히 감겼다."
        },
        {
          "id": "dv4",
          "when": "game.quiet_evening_count_present >= 4 and quiet_evening:dev_lv() >= 4",
          "text": "힘이 빠진 몸을 이불 속에 묻은 {girl.name|이} 아직도 떨리는 숨결을 고르며 낮게 속삭였다.\n\"{>girl}…하아. 제발 다른 사람에게 가지 말아 주세요, 오빠.\"\n붉어진 뺨 위로 스탠드 불빛이 잔잔히 내려앉았다."
        },
        {
          "id": "nv_awake",
          "when": "quiet_evening:nv_state() == 'awake' and not game.quiet_evening_nv_awake_seen",
          "priority": 6,
          "text": "눈가를 손등으로 누르며 {girl.name|이} 조용히 옆으로 돌아누웠다.\n\"{>girl}…하아. 모른 척하지 말 걸 그랬나요…\"\n낮게 읊조리는 목소리에 서러움이 배어 있었다."
        },
        {
          "id": "nv_unaware",
          "when": "quiet_evening:nv_state() == 'unaware' and not game.quiet_evening_nv_unaware_seen",
          "priority": 6,
          "text": "이불을 어깨까지 끌어올린 {girl.name|이} 아직도 열기가 남은 아랫배를 가만히 짚었다.\n\"{>girl}…하아. 요즘 유난히 나른하네요…\"\n낮게 읊조린 뒤 천천히 눈을 감았다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "절정이 지나간 뒤, {girl.name|은} 눈물 자국이 남은 뺨으로 가쁜 숨을 천천히 가라앉혔다."
        }
      ]
    },
    "quiet_evening.jp.away": {
      "default": [
        {
          "id": "v1",
          "text": "가슴 한쪽이 묵직하게 죄어 들었다.\n방 안의 흐느낌 섞인 숨소리가 잦아드는 것을 확인하고서야, 문틈에서 몸을 떼어 어두운 거실로 조용히 물러났다."
        }
      ]
    },
    "quiet_evening.jp.leave": {
      "default": [
        {
          "id": "v1",
          "text": "차마 문틈을 들여다보지 못한 채, 죄책감을 안고 조용히 거실 어둠 속으로 물러났다."
        }
      ]
    }
  },
  "locales": {},
  "patches": [
    {
      "target": "stats.sex_who",
      "append": {
        "values": [
          "quiet_evening"
        ]
      }
    },
    {
      "target": "scenes.scene",
      "set": {
        "codes": {
          "sex.act": {
            "kiss": "k1",
            "quiet_evening_ask_insert": "qa"
          }
        }
      }
    },
    {
      "target": "scenes.setup_portrait",
      "set": {
        "codes": {
          "sex.act": {
            "kiss": "k1",
            "quiet_evening_ask_insert": "qa"
          }
        }
      }
    },
    {
      "target": "scenes.phone_photo",
      "set": {
        "codes": {
          "sex.act": {
            "kiss": "k1",
            "quiet_evening_ask_insert": "qa"
          }
        }
      }
    },
    {
      "target": "sex.kiss",
      "append": {
        "next": [
          "quiet_evening_ask_insert"
        ]
      }
    },
    {
      "target": "sex.breast_massage",
      "append": {
        "next": [
          "quiet_evening_ask_insert"
        ]
      }
    },
    {
      "target": "sex.fingering",
      "append": {
        "next": [
          "quiet_evening_ask_insert"
        ]
      }
    },
    {
      "target": "sex.missionary",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.missionary_breasts",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.legs_missionary",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.arms_missionary",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.anal_legs_up",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.doggy",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.prone_bone",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.arms_doggy",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.anal_doggy",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.anal_prone",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.side_leg_up",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.side_legs_closed",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.side_by_side",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.anal_spoon",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.cowgirl",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.cowgirl_breasts",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.reverse_cowgirl",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.seated_face_to_face",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.anal_reverse_cowgirl",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.against_wall",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.standing_one_leg",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.standing_lifted",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "sex.standing_lifted_reverse",
      "set": {
        "when": "game.sex_who != 'quiet_evening' or game.heroine_sex_past >= 1",
        "reason": "quiet_evening.annex.reason.need_insert"
      }
    },
    {
      "target": "events.free.sex_after",
      "set": {
        "nodes.who": {
          "branch": [
            {
              "when": "game.sex_who == 'madam'",
              "next": "madam"
            },
            {
              "when": "game.sex_who == 'yujin'",
              "next": "yujin"
            },
            {
              "when": "game.sex_who == 'quiet_evening'",
              "next": "quiet_evening_annex"
            },
            {
              "when": "game.sex_who == 'heroine' and game.era == 'past'",
              "next": "ch9_past"
            },
            {
              "when": "game.sex_who == 'heroine' and game.era == 'present'",
              "next": "ch9_present"
            },
            {
              "next": "finish"
            }
          ]
        },
        "nodes.quiet_evening_annex": {
          "call": {
            "event": "quiet_evening.annex_after"
          },
          "next": "finish"
        }
      }
    },
    {
      "target": "events.free.madam_after",
      "set": {
        "nodes.out": {
          "effects": [
            "game.sex_who = 'none'",
            "move(actor, courtyard)"
          ],
          "scene": {
            "lady": null
          },
          "next": "quiet_evening_jealous_branch"
        },
        "nodes.quiet_evening_jealous_branch": {
          "branch": [
            {
              "when": "game.free == 'past' and quiet_evening:adult() and heroine.affection >= 50",
              "next": "quiet_evening_jealous_call"
            },
            {
              "next": "quiet_evening_jealous_done"
            }
          ]
        },
        "nodes.quiet_evening_jealous_call": {
          "call": {
            "event": "quiet_evening.jealous_past"
          },
          "next": "quiet_evening_jealous_done"
        },
        "nodes.quiet_evening_jealous_done": {
          "end": true
        }
      }
    },
    {
      "target": "events.free.yujin_after",
      "set": {
        "nodes.go_home": {
          "effects": [
            "game.sex_who = 'none'",
            "hold(yujin, 0)",
            "move(actor, living)"
          ],
          "scene": {
            "yu": null
          },
          "next": "quiet_evening_jealous_branch"
        },
        "nodes.quiet_evening_jealous_branch": {
          "branch": [
            {
              "when": "game.free == 'present' and quiet_evening:adult() and heroine.affection >= 50",
              "next": "quiet_evening_jealous_call"
            },
            {
              "next": "quiet_evening_jealous_done"
            }
          ]
        },
        "nodes.quiet_evening_jealous_call": {
          "call": {
            "event": "quiet_evening.jealous_present"
          },
          "next": "quiet_evening_jealous_done"
        },
        "nodes.quiet_evening_jealous_done": {
          "end": true
        }
      }
    }
  ],
  "extensions": [
    {
      "file": "extensions/evening.ts",
      "code": "const BGM_MUTE_KEY = \"maehwa:bgm_mute\";\nconst CHANGHOJI_KEY = \"maehwa:changhoji_scene\";\nconst REPLAY_EVENT = \"quiet_evening:replay\";\nconst REPLAY_COUNTS = [1, 2, 3, 4];\nconst muteCmd = (mute) => ({ op: \"data\", key: BGM_MUTE_KEY, value: mute });\nconst changhojiCmd = (on) => ({ op: \"data\", key: CHANGHOJI_KEY, value: on });\nconst devVisibleCmd = (mode) => ({ op: \"gamestat\", stat: \"dev_visible\", mode: \"set\", value: mode });\nconst readDevLevel = (v, part) => Number(v.call?.(\"maehwa:dev_level\", part) ?? 0) || 0;\nconst maxSoloDevLevel = (v) => Math.max(readDevLevel(v, \"clit\"), readDevLevel(v, \"chest\"), readDevLevel(v, \"vagina\"));\nconst isAdultForDev = (v) => Boolean(v.call?.(\"maehwa:is_adult_heroine\"));\nexport default (api) => {\n  api.stages.use(\"maehwa:free_time.register\", {\n    id: \"evening_time\",\n    at: \"after\",\n    run({ view, add }) {\n      if (view.gameStat(\"quiet_evening_day\") === view.time.day)\n        return;\n      const free = view.gameStat(\"free\");\n      if (free !== \"past\" && free !== \"present\" || view.gameStat(\"sex_who\") !== \"none\")\n        return;\n      if (!view.call(\"quiet_evening:adult\"))\n        return;\n      const affection = Number(view.entity(\"heroine\")?.stat(\"affection\") ?? 0);\n      const count = Number(view.gameStat(\"quiet_evening_count_\" + free) ?? 0);\n      const devBonus = (readDevLevel(view, \"clit\") + readDevLevel(view, \"chest\") + readDevLevel(view, \"vagina\")) * 3;\n      if (affection >= 50)\n        add({\n          id: \"quiet_evening:rest\",\n          at: \"20:00\",\n          until: \"23:00\",\n          event: \"quiet_evening:quiet_evening.rest\",\n          chance: Math.min(100, 10 + affection / 2 + count * 5 + devBonus)\n        });\n    }\n  });\n  api.functions.register({\n    id: \"adult\",\n    params: [],\n    ret: \"boolean\",\n    doc: \"현재 히로인이 본편 기준 성인(허용) 상태인가\",\n    run: (ctx) => Boolean(ctx.call?.(\"maehwa:is_adult_heroine\"))\n  });\n  api.functions.register({\n    id: \"dev_lv\",\n    params: [],\n    ret: \"number\",\n    doc: \"자위 관련 부위(클리·가슴·질) 중 최고 개발 레벨 (0~4)\",\n    run: (ctx) => maxSoloDevLevel(ctx)\n  });\n  const canInsertConsent = (v) => {\n    const girl = v.entity(\"heroine\");\n    if (!girl)\n      return false;\n    const aff = Number(girl.stat(\"affection\") ?? 0) || 0;\n    if (aff >= 75)\n      return true;\n    const phase = v.sexOf?.(\"heroine\");\n    const me = phase?.members.find((m) => m.id === \"heroine\");\n    const pleasure = Number(me?.pleasure ?? girl.stat(\"pleasure\") ?? 0) || 0;\n    const climaxes = Number(me?.climaxes ?? 0) || 0;\n    return pleasure >= 35 || climaxes >= 1;\n  };\n  api.functions.register({\n    id: \"can_insert\",\n    params: [],\n    ret: \"boolean\",\n    doc: \"과거편 별채 첫경험에서 아씨가 삽입을 허락할 만큼 풀렸는지 여부\",\n    run: (ctx) => canInsertConsent(ctx)\n  });\n  api.functions.register({\n    id: \"nv_state\",\n    params: [],\n    ret: \"string\",\n    doc: \"수면간 연동 상태 ('awake' 깨어난 적 있음 · 'unaware' 모른 채 민감해짐 · 'none')\",\n    run: (ctx) => {\n      const era = String(ctx.gameStat?.(\"era\") ?? ctx.gameStat?.(\"free\") ?? \"\");\n      const nvTotal = Number(ctx.gameStat?.(\"night_visit_total\") ?? 0) || 0;\n      const nvAwake = ctx.gameStat?.(\"night_visit_ever_awake\") === true;\n      if (era === \"present\" && nvAwake)\n        return \"awake\";\n      if (nvTotal > 0 && !nvAwake)\n        return \"unaware\";\n      const countKey = era === \"past\" ? \"quiet_evening_count_past\" : \"quiet_evening_count_present\";\n      const count = Number(ctx.gameStat?.(countKey) ?? 0) || 0;\n      if (nvTotal === 0 && count <= 2 && maxSoloDevLevel(ctx) >= 2)\n        return \"unaware\";\n      return \"none\";\n    }\n  });\n  api.effects.register({\n    id: \"solo_dev\",\n    params: [],\n    doc: \"지켜보지 않아도 혼자 자위하며 자극 부위 개발도가 자동으로 오른다\",\n    run: (ctx) => {\n      if (ctx.data?.(\"maehwa:replay_run\"))\n        return [];\n      if (!isAdultForDev(ctx))\n        return [];\n      const tier = peekTier(ctx, false);\n      const out = [\n        { op: \"stat\", entity: \"heroine\", stat: \"dev_clit\", mode: \"add\", value: 2 }\n      ];\n      if (tier >= 2)\n        out.push({ op: \"stat\", entity: \"heroine\", stat: \"dev_chest\", mode: \"add\", value: tier >= 4 ? 2 : 1 });\n      if (tier >= 3)\n        out.push({ op: \"stat\", entity: \"heroine\", stat: \"dev_vagina\", mode: \"add\", value: tier >= 4 ? 2 : 1 });\n      return out;\n    }\n  });\n  const peekTier = (ctx, preIncrement = false) => {\n    const isPast = String(ctx.gameStat?.(\"era\") ?? ctx.gameStat?.(\"free\") ?? \"\") === \"past\";\n    const key = isPast ? \"quiet_evening_count_past\" : \"quiet_evening_count_present\";\n    const raw = Number(ctx.gameStat?.(key) ?? 0);\n    const n = preIncrement ? raw + 1 : raw;\n    return Math.max(1, Math.min(4, n));\n  };\n  const stopRoomSounds = () => [\n    { op: \"sound\", action: \"stop\", id: \"quiet_evening_room\" },\n    { op: \"sound\", action: \"stop\", id: \"quiet_evening_climax\" },\n    { op: \"sound\", action: \"stop\", group: \"quiet_evening\" }\n  ];\n  api.effects.register({\n    id: \"room_sound\",\n    params: [\"number\"],\n    doc: \"문밖/시작 단계의 자위 효과음을 누적 횟수에 맞춰 재생한다\",\n    run: (ctx, [volume]) => {\n      const baseVol = Number(volume);\n      const outside = baseVol < 0.5;\n      const tier = peekTier(ctx, false);\n      const cue = outside ? [\"ambient.peek_solo_slow\", \"ambient.peek_solo_slow\", \"sex.act.masturbate_female.slow\", \"sex.act.masturbate_female.normal\"][tier - 1] : [\"ambient.peek_solo_slow\", \"sex.act.masturbate_female.slow\", \"sex.act.masturbate_female.normal\", \"ambient.peek_solo_normal\"][tier - 1];\n      const vol = outside ? [0.35, 0.38, 0.42, 0.46][tier - 1] : [0.52, 0.6, 0.68, 0.74][tier - 1];\n      const out = [\n        ...stopRoomSounds(),\n        {\n          op: \"sound\",\n          action: \"start\",\n          id: \"quiet_evening_room\",\n          group: \"quiet_evening\",\n          entity: \"heroine\",\n          cue,\n          volume: vol\n        }\n      ];\n      if (!outside) {\n        out.push(muteCmd(true));\n        if (isAdultForDev(ctx))\n          out.push(devVisibleCmd(\"on\"));\n      }\n      return out;\n    }\n  });\n  api.effects.register({\n    id: \"room_sound_fast\",\n    params: [\"number\"],\n    doc: \"전개(고조) 단계의 자위 효과음을 누적 횟수에 맞춰 재생한다\",\n    run: (ctx) => {\n      const tier = peekTier(ctx, false);\n      const cue = [\"sex.act.masturbate_female.normal\", \"ambient.peek_solo_normal\", \"sex.act.masturbate_female.fast\", \"sex.act.masturbate_female.fast\"][tier - 1];\n      const vol = [0.68, 0.76, 0.84, 0.92][tier - 1];\n      return [\n        muteCmd(true),\n        ...stopRoomSounds(),\n        {\n          op: \"sound\",\n          action: \"start\",\n          id: \"quiet_evening_room\",\n          group: \"quiet_evening\",\n          entity: \"heroine\",\n          cue,\n          volume: vol\n        }\n      ];\n    }\n  });\n  api.effects.register({\n    id: \"room_climax\",\n    params: [\"number\"],\n    doc: \"절정 순간의 효과음을 누적 횟수에 맞춰 재생한다\",\n    run: (ctx) => {\n      const tier = peekTier(ctx, false);\n      const vol = [0.8, 0.86, 0.92, 1][tier - 1];\n      return [\n        muteCmd(true),\n        ...stopRoomSounds(),\n        {\n          op: \"sound\",\n          action: \"play\",\n          id: \"quiet_evening_climax\",\n          group: \"quiet_evening\",\n          entity: \"heroine\",\n          cue: \"fx.peek_climax\",\n          volume: vol\n        }\n      ];\n    }\n  });\n  api.effects.register({\n    id: \"room_afterglow\",\n    params: [],\n    doc: \"절정 뒤 여운 단계의 잔숨 효과음을 누적 횟수에 맞춰 재생한다\",\n    run: (ctx) => {\n      const tier = peekTier(ctx, false);\n      const vol = [0.28, 0.32, 0.36, 0.4][tier - 1];\n      const out = [\n        muteCmd(true),\n        ...stopRoomSounds(),\n        {\n          op: \"sound\",\n          action: \"start\",\n          id: \"quiet_evening_room\",\n          group: \"quiet_evening\",\n          entity: \"heroine\",\n          cue: \"ambient.peek_solo_slow\",\n          volume: vol\n        }\n      ];\n      if (!ctx.data?.(\"maehwa:replay_run\")) {\n        const nv = String(ctx.call?.(\"quiet_evening:nv_state\") ?? \"none\");\n        if (nv === \"awake\")\n          out.push({ op: \"gamestat\", stat: \"quiet_evening_nv_awake_seen\", mode: \"set\", value: true });\n        else if (nv === \"unaware\")\n          out.push({ op: \"gamestat\", stat: \"quiet_evening_nv_unaware_seen\", mode: \"set\", value: true });\n      }\n      return out;\n    }\n  });\n  api.effects.register({\n    id: \"bgm_resume\",\n    params: [],\n    doc: \"엿보기가 끝나면 BGM 음소거를 해제한다\",\n    run: () => [...stopRoomSounds(), muteCmd(false), devVisibleCmd(\"auto\")]\n  });\n  api.effects.register({\n    id: \"changhoji_on\",\n    params: [],\n    doc: \"과거 별채 창호지 구멍 엿보기 연출을 켠다\",\n    run: () => [changhojiCmd(true)]\n  });\n  api.effects.register({\n    id: \"changhoji_off\",\n    params: [],\n    doc: \"과거 별채 창호지 구멍 엿보기 연출을 끈다\",\n    run: () => [changhojiCmd(false)]\n  });\n  api.stages.use(\"maehwa:replay.register\", {\n    id: \"quiet_evening_replays\",\n    at: \"after\",\n    run(ctx) {\n      const presentVars = REPLAY_COUNTS.map((n) => ({\n        id: String(n),\n        label: `${n}회차`,\n        game: { quiet_evening_count_present: n }\n      }));\n      const pastVars = REPLAY_COUNTS.map((n) => ({\n        id: String(n),\n        label: `${n}회차`,\n        game: { quiet_evening_count_past: n }\n      }));\n      ctx.add({\n        id: \"mod.quiet_evening.normal_present\",\n        tab: \"h\",\n        era: \"present\",\n        chapter: \"히로인 · 모드\",\n        title: \"일반 자위\",\n        subtitle: \"방문 틈 너머, 홀로 남은 밤의 열기\",\n        event: REPLAY_EVENT,\n        day: 97,\n        hour: 21,\n        baseGame: { era: \"present\", free: \"none\" },\n        basePlaces: { hero: \"living\", heroine: \"her_room\" },\n        variantLabel: \"자위 회차\",\n        thumbNodes: [\"glimpse_t1\", \"glimpse_t2\", \"glimpse_t3\", \"glimpse_t4\", \"n_glimpse_t1\", \"n_glimpse_t2\", \"n_glimpse_t3\", \"n_glimpse_t4\"],\n        variants: presentVars\n      });\n      ctx.add({\n        id: \"mod.quiet_evening.jealous_present\",\n        tab: \"h\",\n        era: \"present\",\n        chapter: \"히로인 · 모드\",\n        title: \"질투 자위\",\n        subtitle: \"늦은 귀가 뒤, 문틈 너머의 눈물과 열기\",\n        event: REPLAY_EVENT,\n        day: 97,\n        hour: 22,\n        baseGame: { era: \"present\", free: \"none\" },\n        basePlaces: { hero: \"living\", heroine: \"her_room\" },\n        variantLabel: \"자위 회차\",\n        thumbNodes: [\"glimpse_t1\", \"glimpse_t2\", \"glimpse_t3\", \"glimpse_t4\", \"j_glimpse_t1\", \"j_glimpse_t2\", \"j_glimpse_t3\", \"j_glimpse_t4\"],\n        variants: presentVars\n      });\n      ctx.add({\n        id: \"mod.quiet_evening.normal_past\",\n        tab: \"h\",\n        era: \"past\",\n        chapter: \"히로인 · 모드\",\n        title: \"일반 자위\",\n        subtitle: \"별채 창호지 구멍 너머, 호롱불 아래의 밤\",\n        event: REPLAY_EVENT,\n        day: 95,\n        hour: 21,\n        baseGame: { era: \"past\", free: \"none\" },\n        basePlaces: { hero: \"courtyard\", heroine: \"annex\" },\n        variantLabel: \"자위 회차\",\n        thumbNodes: [\"past_glimpse_t1\", \"past_glimpse_t2\", \"past_glimpse_t3\", \"past_glimpse_t4\", \"pn_glimpse_t1\", \"pn_glimpse_t2\", \"pn_glimpse_t3\", \"pn_glimpse_t4\"],\n        variants: pastVars\n      });\n      ctx.add({\n        id: \"mod.quiet_evening.jealous_past\",\n        tab: \"h\",\n        era: \"past\",\n        chapter: \"히로인 · 모드\",\n        title: \"질투 자위\",\n        subtitle: \"안채의 여운 뒤, 별채 창호지 너머의 눈물\",\n        event: REPLAY_EVENT,\n        day: 95,\n        hour: 22,\n        baseGame: { era: \"past\", free: \"none\" },\n        basePlaces: { hero: \"courtyard\", heroine: \"annex\" },\n        variantLabel: \"자위 회차\",\n        thumbNodes: [\"past_glimpse_t1\", \"past_glimpse_t2\", \"past_glimpse_t3\", \"past_glimpse_t4\", \"pj_glimpse_t1\", \"pj_glimpse_t2\", \"pj_glimpse_t3\", \"pj_glimpse_t4\"],\n        variants: pastVars\n      });\n    }\n  });\n  api.images.request({\n    id: \"quiet_evening_dev_face\",\n    layer: \"scene\",\n    last: true,\n    order: 520,\n    run(req, v) {\n      if (req.pack || req.kind === \"portrait\")\n        return;\n      if (!req.cast?.includes(\"heroine\"))\n        return;\n      const cur = v.event?.();\n      const ev = String(cur?.event ?? \"\");\n      if (!ev.startsWith(\"quiet_evening:\"))\n        return;\n      const node = String(cur?.node ?? \"\");\n      if (!/(glimpse|build|climax|afterglow)/.test(node))\n        return;\n      const isAnima = req.model === \"anima\";\n      const isAfterglow = node.includes(\"afterglow\");\n      const extraPos = [];\n      const extraNeg = [\n        \"(looking at viewer:1.4)\",\n        \"(eye contact:1.4)\",\n        \"facing viewer\",\n        \"looking at camera\",\n        \"staring at viewer\",\n        \"pov\",\n        \"doorway\",\n        \"door frame\",\n        \"peephole\",\n        \"keyhole\",\n        \"vignette\",\n        \"(extra hands:1.35)\",\n        \"(extra arms:1.35)\",\n        \"three hands\",\n        \"mutated hands\",\n        \"deformed hands\",\n        \"extra fingers\",\n        \"fused fingers\",\n        \"broken spine\",\n        \"contorted back\",\n        \"unnatural arch\",\n        \"(2girls:1.5)\",\n        \"(multiple girls:1.5)\",\n        \"(duplicate:1.4)\",\n        \"twin\",\n        \"clone\",\n        \"1boy\",\n        \"male\",\n        \"couple\",\n        \"split view\"\n      ];\n      if (node.startsWith(\"past_\")) {\n        extraNeg.push(\"modern underwear\", \"panties\", \"bra\", \"lace panties\", \"lingerie\", \"modern bed\", \"mattress\", \"bed frame\", \"headboard\", \"bed edge\", \"raised bed\", \"legs hanging off bed\", \"western bedroom\");\n      }\n      if (/_t1$/.test(node)) {\n        extraNeg.push(\"nude\", \"topless\", \"breasts out\", \"nipples\", \"exposed pussy\", \"panties\", \"underwear\", \"bottomless\");\n      } else if (/_t2$/.test(node)) {\n        extraNeg.push(\"completely nude\", \"bottomless\", \"no panties\", \"exposed pussy\", \"clothing cutout\", \"nipples through clothes\", \"breasts through clothes\");\n      } else if (/_t3$/.test(node)) {\n        extraNeg.push(\"completely nude\");\n      } else if (/_t4$/.test(node) && !isAfterglow) {\n        extraNeg.push(\"clothed\", \"pajamas\", \"shirt\", \"pants\", \"hanbok\", \"bra\", \"panties\", \"underwear\");\n      }\n      const lv = maxSoloDevLevel(v);\n      if (lv > 0) {\n        if (isAfterglow) {\n          if (lv <= 2) {\n            extraPos.push(isAnima ? \"lingering deep flush across her cheeks and collarbone\" : \"blush, sweat\");\n          } else {\n            extraPos.push(isAnima ? \"deep crimson afterglow flush, glistening sweat on her skin, eyes soft and hazy with lingering heat\" : \"(full-face blush:1.15), sweat, teary eyes\");\n          }\n        } else if (lv === 1) {\n          extraPos.push(isAnima ? \"flushed skin with heightened sensitivity\" : \"blush\");\n        } else if (lv === 2) {\n          extraPos.push(isAnima ? \"heavily flushed cheeks, trembling lightly with intense arousal\" : \"(blush:1.15), trembling\");\n        } else if (lv === 3) {\n          extraPos.push(isAnima ? \"deeply flushed face, glistening tears at the corners of her eyes, body trembling with intense pleasure\" : \"(full-face blush:1.15), trembling, teary eyes, wet skin\");\n        } else {\n          extraPos.push(isAnima ? \"deeply flushed crimson face, tears glistening, lips parted with a thread of saliva, body trembling uncontrollably in overwhelming pleasure\" : \"(full-face blush:1.25), red face, trembling, teary eyes, saliva, pussy juice\");\n        }\n      }\n      return {\n        positive: [req.positive, ...extraPos].filter(Boolean).join(\", \"),\n        negative: [req.negative, ...extraNeg].filter(Boolean).join(\", \")\n      };\n    }\n  });\n  api.on(\"action.done\", (e, view) => {\n    if (e.action !== \"engine:sex_switch\" && e.action !== \"engine:sex_continue\")\n      return [];\n    if (String(view.gameStat?.(\"sex_who\") ?? \"\") !== \"quiet_evening\")\n      return [];\n    if (Number(view.gameStat?.(\"heroine_sex_past\") ?? 0) >= 1)\n      return [];\n    const phase = view.sexOf?.(\"heroine\");\n    if (!phase || phase.act !== \"quiet_evening_ask_insert\")\n      return [];\n    if (!canInsertConsent(view))\n      return [];\n    return [{ op: \"gamestat\", stat: \"heroine_sex_past\", mode: \"add\", value: 1 }];\n  });\n  api.stages.use(\"maehwa:day_end_morning.register\", {\n    id: \"quiet_evening_annex_morning\",\n    at: \"after\",\n    run({ view, add }) {\n      if (view.gameStat?.(\"era\") !== \"past\" || !isAdultForDev(view))\n        return;\n      const m = String(view.gameStat?.(\"quiet_evening_annex_morning\") ?? \"none\");\n      if (m === \"none\" || !m)\n        return;\n      add({ id: \"quiet_evening:annex_morning\", event: \"quiet_evening:quiet_evening.annex_morning\" });\n    }\n  });\n  const ANNEX_START_KEY = \"quiet_evening:sex_start_min\";\n  const ANNEX_MAX_MIN = 120;\n  api.on(\"sex.started\", (_e, view) => {\n    if (view.gameStat?.(\"sex_who\") !== \"quiet_evening\")\n      return [];\n    return [{ op: \"data\", key: ANNEX_START_KEY, value: Number(view.now ?? 0) }];\n  });\n  api.on(\"sex.ended\", (_e, view) => {\n    if (view.data?.(ANNEX_START_KEY) === undefined)\n      return [];\n    return [{ op: \"data\", key: ANNEX_START_KEY, value: null }];\n  });\n  const checkAnnexCutoff = (view) => {\n    if (view.gameStat?.(\"sex_who\") !== \"quiet_evening\")\n      return [];\n    if (view.data?.(\"maehwa:replay_run\"))\n      return [];\n    const me = String(view.player || \"hero\");\n    if (!view.sexOf?.(me))\n      return [];\n    const startRaw = view.data?.(ANNEX_START_KEY);\n    const startMin = typeof startRaw === \"number\" ? startRaw : null;\n    const elapsed = startMin !== null ? Number(view.now ?? 0) - startMin : 0;\n    const hour = Number(view.time?.hour ?? 0);\n    const hitDuration = startMin !== null && elapsed >= ANNEX_MAX_MIN;\n    const hitTwoAm = hour >= 2 && hour < 6;\n    if (!hitDuration && !hitTwoAm)\n      return [];\n    const msg = hitDuration ? \"어느새 한 시진(두 시간) 가까이 흘렀다. 더 지체하면 집안사람들의 눈에 띌 터라 아쉬움을 접고 몸을 일으켰다.\" : \"어느새 새벽 두 시가 되었다. 더 지체하면 집안사람들의 눈에 띌 터라 아쉬움을 접고 몸을 일으켰다.\";\n    return [\n      { op: \"log\", text: msg },\n      { op: \"data\", key: ANNEX_START_KEY, value: null },\n      { op: \"sexphase\", action: \"end\", entity: me }\n    ];\n  };\n  api.on(\"time.passed\", (_e, view) => checkAnnexCutoff(view));\n  api.on(\"action.done\", (_e, view) => checkAnnexCutoff(view));\n  api.on(\"event.ended\", (e) => {\n    const id = String(e.id ?? e.event ?? \"\");\n    return id.includes(\"quiet_evening.rest\") || id.includes(\"quiet_evening.jealous_\") || id === REPLAY_EVENT || id.endsWith(\":replay\") ? [muteCmd(false), changhojiCmd(false), devVisibleCmd(\"auto\")] : [];\n  });\n  api.on(\"game.loaded\", () => [muteCmd(false), changhojiCmd(false), devVisibleCmd(\"auto\")]);\n  api.on(\"game.started\", () => [muteCmd(false), changhojiCmd(false), devVisibleCmd(\"auto\")]);\n};\n"
    }
  ],
  "assets": [],
  "translations": {}
});
