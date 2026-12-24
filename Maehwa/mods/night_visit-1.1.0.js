// 문틈의 불빛 · H-Engine 모드
// 수정할 때는 원본 파일을 고친 뒤 build.cmd(또는 build.mjs)로 다시 묶으세요.
//
// 방문 갈래와 끝난 뒤    events.yaml
// 서술과 행위 글        lines.yaml
// 수면간 행위 13개      sex.yaml
// 본편 고치기(잠든 자세·절정 글) patches.yaml
// 모드 기록 값          stats.yaml
// 끝난 뒤 이벤트 잇기   extensions/night.ts

// extensions/night.ts · 읽기용
// const isAdultHeroine = (v) => Boolean(v.call?.("maehwa:is_adult_heroine"));
// const REMOVE_TAGS = new Set([
//   "standing",
//   "looking at viewer",
//   "shy",
//   "sad",
//   "scared",
//   "angry",
//   "day",
//   "sunlight",
//   "open mouth",
//   "closed mouth",
//   "wavy mouth",
//   "parted lips",
//   "pursed lips",
//   "smile",
//   "light smile",
//   "gentle smile",
//   "slight smile",
//   "grin",
//   "laughing",
//   "smirk",
//   "pout",
//   "frown",
//   "happy",
//   ":s",
//   ":o",
//   ":d",
//   ":3"
// ]);
// const PAJAMA_REMOVE_TAGS = new Set(["ponytail", "high ponytail", "low ponytail"]);
// const normalizeTag = (t) => t.trim().toLowerCase().replace(/^[(\[]+|[)\]]+$/g, "").replace(/:\s*[\d.]+$/, "").replace(/[_\s]+/g, " ").trim();
// const NEGATIVE_TAGS = [
//   "pussy"
// ];
// const PAJAMA_TAGS = [
//   "covered nipples",
//   "covered pussy"
// ];
// const pick = (v, model) => model === "anima" ? v.anima : v.illustrious;
// const poseTags = {
//   supine: ["lying", "on bed", "on back", "pillow"],
//   side: ["lying", "on bed", "on side", "pillow"],
//   prone: ["lying", "on bed", "on stomach", "pillow"],
//   sitting: ["sitting", "desk", "head on table", "arms on table"]
// };
// export default (api) => {
//   api.images.request({
//     id: "night_pajama_bottom",
//     layer: "scene",
//     last: true,
//     order: 510,
//     run(req, view) {
//       if (req.pack || req.kind === "portrait" || !req.cast.includes("heroine") || view.gameStat?.("era") !== "present" || !isAdultHeroine(view) || view.gameStat?.("sex_who") !== "night_visit" || ![2, 4, 6, 9].includes(Number(view.undressStage?.("heroine", "bottom"))))
//         return;
//       const tags = req.positive.split(",").map((t) => t.trim());
//       if (!tags.some((t) => /^(pink|yellow|blue) (pajamas|pants)$/i.test(t)))
//         return;
//       const positive = tags.filter((t) => !/^(?:(?:pink|yellow|blue|pajama) )?pants(?: down)?$/i.test(t));
//       const negative = (req.negative || "").split(",").map((t) => t.trim()).filter(Boolean);
//       for (const tag of ["pants", "pants down"])
//         if (!negative.includes(tag))
//           negative.push(tag);
//       return { positive: positive.join(", "), negative: negative.join(", ") };
//     }
//   });
//   api.images.request({
//     id: "night_pretend_sleep",
//     layer: "scene",
//     last: true,
//     order: 500,
//     run(req, view) {
//       if (req.pack || req.kind === "portrait" || !req.cast.includes("heroine"))
//         return;
//       if (view.gameStat?.("era") !== "present" || !isAdultHeroine(view))
//         return;
//       const ev = view.event?.();
//       if (ev?.event !== "night_visit:after")
//         return;
//       const node = String(ev?.node ?? "");
//       const keepSleep = node === "awake_end" || node === "quiet" || node === "linger" || node === "linger_menu" || node.startsWith("post_");
//       if (!keepSleep)
//         return;
//       const pose = String(view.gameStat?.("night_visit_pose") ?? "");
//       const isBed = pose !== "sitting";
//       const norm = (s) => s.trim().toLowerCase().replace(/^\(+|(:\s*[\d.]+)?\)+$/g, "").replace(/_/g, " ");
//       const drop = /^(open eyes|wide eyes|half-open eyes|half-closed eyes|half-closed eye|one eye closed|looking at viewer|looking ahead|eye contact|wink|standing|smile|light smile|gentle smile|slight smile|grin|happy|:3)$/;
//       const tags = req.positive.split(",").map((t) => t.trim()).filter((t) => {
//         if (!t)
//           return false;
//         const k = norm(t);
//         if (drop.test(k))
//           return false;
//         if (isBed && (k === "sitting" || k === "sitting up"))
//           return false;
//         return true;
//       });
//       const seen = new Set(tags.map(norm));
//       const add = (tag) => {
//         if (!seen.has(norm(tag))) {
//           tags.push(tag);
//           seen.add(norm(tag));
//         }
//       };
//       add(req.model === "anima" ? "(closed eyes:1.35)" : "closed eyes");
//       add("sleeping");
//       if (!req.values["cast.sleep_pose"] || req.values["cast.sleep_pose"] === "none")
//         for (const tag of poseTags[pose] ?? [])
//           add(tag);
//       if (req.model === "anima") {
//         add(isBed ? "She lies still on the bed with both eyes tightly closed, pretending to be fast asleep." : "She keeps both eyes gently closed and remains still as if asleep.");
//       }
//       const neg = (req.negative ?? "").split(",").map((t) => t.trim()).filter(Boolean);
//       const negSeen = new Set(neg.map(norm));
//       const addNeg = (tag) => {
//         if (!negSeen.has(norm(tag))) {
//           neg.push(tag);
//           negSeen.add(norm(tag));
//         }
//       };
//       for (const nt of ["open eyes", "half-open eyes", "half-closed eyes", "wide eyes", "looking at viewer", "eye contact", "smile"])
//         addNeg(nt);
//       if (isBed)
//         for (const nt of ["sitting", "sitting up"])
//           addNeg(nt);
//       return { positive: tags.join(", "), negative: neg.join(", ") };
//     }
//   });
//   api.images.request({
//     id: "night_pajama_hair",
//     layer: "scene",
//     last: true,
//     order: 550,
//     run(req, v) {
//       if (req.pack || req.kind === "portrait" || !req.cast.includes("heroine") || !/^pajamas_(soyeon|seohwa|hyewon)$/.test(req.values["cast.outfit_key"] ?? ""))
//         return;
//       const picture = req.values["cast.night_visit"];
//       if ((!picture || picture === "none") && v.gameStat?.("sex_who") !== "night_visit" && !req.values["sex.act"]?.startsWith("sleep_"))
//         return;
//       const tags = req.positive.split(",").map((t) => t.trim()).filter((t) => t && !PAJAMA_REMOVE_TAGS.has(normalizeTag(t)));
//       const seen = new Set(tags.map(normalizeTag));
//       if (seen.has("long hair") && !seen.has("short hair") && !seen.has("hair down"))
//         tags.push("hair down");
//       const negative = (req.negative ?? "").split(",").map((t) => t.trim()).filter(Boolean);
//       if (!negative.some((t) => normalizeTag(t) === "ponytail"))
//         negative.push("ponytail");
//       return { positive: tags.join(", "), negative: negative.join(", ") };
//     }
//   });
//   const poses = {
//     supine: {
//       illustrious: "lying, on bed, on back, pillow, blanket, from above",
//       anima: "lying, on bed, on back, pillow, blanket, from above, sleeping on her back under the blanket"
//     },
//     side: {
//       illustrious: "lying, on bed, on side, pillow, blanket, from side",
//       anima: "lying, on bed, on side, pillow, blanket, from side, curled up on her side under the blanket"
//     },
//     prone: {
//       illustrious: "lying, on bed, on stomach, pillow, blanket, from side",
//       anima: "lying, on bed, on stomach, pillow, blanket, from side, sleeping face down with her cheek on the pillow"
//     },
//     sitting: {
//       illustrious: "sitting, desk, head on table, arms on table, from side",
//       anima: "sitting, desk, head on table, arms on table, from side, dozed off at her desk with her head on her arms"
//     }
//   };
//   const expressions = [
//     {
//       illustrious: "sleeping, closed mouth",
//       anima: "sleeping, closed mouth, sleeping peacefully"
//     },
//     {
//       illustrious: "sleeping, closed mouth, blush",
//       anima: "sleeping, closed mouth, blush, still asleep with a faint flush on her cheeks"
//     },
//     {
//       illustrious: "sleeping, closed mouth, blush, sweat, pussy juice, wet crotch, heavy breath",
//       anima: "sleeping, closed mouth, blush, sweat, pussy juice, wet crotch, heavy breath, still asleep but flushed and breathing heavily"
//     },
//     {
//       illustrious: "sleeping, open mouth, saliva, (blush: 1.1), messy hair, sweat, (pussy juice, wet crotch:1.3), heavy breath, trembling",
//       anima: "sleeping, open mouth, saliva, (blush: 1.1), messy hair, sweat, (pussy juice, wet crotch:1.3), heavy breath, trembling, still asleep, her body trembling and drenched in sweat"
//     },
//     {
//       illustrious: "sleeping, open mouth, saliva, (blush: 1.1), messy hair, sweat, (pussy juice, wet crotch:1.3), heavy breath, trembling",
//       anima: "sleeping, open mouth, saliva, (blush: 1.1), messy hair, sweat, (pussy juice, wet crotch:1.3), heavy breath, trembling, still asleep, her body trembling and drenched in sweat"
//     },
//     {
//       illustrious: "wavy mouth, full-face blush",
//       anima: "wavy mouth, (full-face blush:1.15), pretending to sleep with her face deeply flushed and her eyes shut tight"
//     },
//     {
//       illustrious: "wavy mouth, full-face blush, sweat, pussy juice, wet crotch, heavy breath",
//       anima: "wavy mouth, (full-face blush:1.25), red face, sweat, pussy juice, wet crotch, heavy breath, pretending to sleep while deeply flushed and breathing hard"
//     },
//     {
//       illustrious: "wavy mouth, (full-face blush:1.2), messy hair, sweat, (pussy juice, wet crotch:1.3), heavy breath, trembling",
//       anima: "wavy mouth, (full-face blush:1.35), red face, messy hair, sweat, (pussy juice, wet crotch:1.3), heavy breath, trembling, pretending to sleep with a flushed face, biting back her voice"
//     },
//     {
//       illustrious: "wavy mouth, (full-face blush:1.2), messy hair, sweat, (pussy juice, wet crotch:1.3), heavy breath, trembling",
//       anima: "wavy mouth, (full-face blush:1.35), red face, messy hair, sweat, (pussy juice, wet crotch:1.3), heavy breath, trembling, pretending to sleep with a flushed face, biting back her voice"
//     }
//   ];
//   const devLevelAct = (v, act) => Number(v.call?.("maehwa:dev_act_level", act) ?? 0) || 0;
//   const expressionIndex = (v, awake) => (awake ? 5 : 1) + Math.min(3, Number(v.gameStat?.("night_visit_climaxes") ?? 0));
//   api.images.request({
//     id: "night_active_face",
//     layer: "scene",
//     last: true,
//     order: 520,
//     run(req, v) {
//       const act = req.values["sex.act"];
//       if (req.pack || req.kind === "portrait" || !req.cast.includes("heroine") || req.values["cast.night_visit"] && req.values["cast.night_visit"] !== "none" || v.gameStat?.("sex_who") !== "night_visit" || v.gameStat?.("era") !== "present" || !isAdultHeroine(v))
//         return;
//       const idle = !act || act === "none" || act === "sleep_idle";
//       const awake = v.gameStat?.("night_visit_awake") === true;
//       const isAnima = req.model === "anima";
//       const negList = (req.negative ?? "").split(",").map((t) => t.trim()).filter(Boolean);
//       const negSet = new Set(negList.map(normalizeTag).filter(Boolean));
//       if (req.values["sex.orgasm"] === "true") {
//         const negHasPov = negSet.has("pov");
//         if (awake && negSet.has("closed eyes")) {
//           const dropPos = /^(half-closed eyes|half-open eyes|open eyes|unfocused eyes|open mouth|parted lips|unable to keep pretending|her eyes involuntarily|her lips parting)/;
//           const posTags = req.positive.replace(/\bher eyes half-open\b/gi, "her eyes squeezed tightly shut").split(",").map((t) => t.trim()).filter((t) => {
//             if (!t)
//               return false;
//             const k = normalizeTag(t);
//             if (dropPos.test(k))
//               return false;
//             if (negHasPov && k === "pov")
//               return false;
//             return true;
//           });
//           const addPos = isAnima ? [
//             "(orgasm:1.35)",
//             "(eyes squeezed shut:1.4)",
//             "(closed eyes:1.35)",
//             "(wince:1.35)",
//             "(biting lip:1.25)",
//             "furrowed brow",
//             "(teary eyes:1.35)",
//             "tears streaming",
//             "(full-face blush:1.4)",
//             "flushed face",
//             "sweat",
//             "messy hair",
//             "trembling",
//             "arched back",
//             "the woman's face scrunched tightly in intense silent climax as she desperately holds back her voice",
//             "her eyes squeezed tightly shut with tears overflowing down her flushed cheeks",
//             "her lips tightly pressed and teeth clenched together to stifle her moans while the man's face stays completely hidden behind her"
//           ] : [
//             "(orgasm:1.2)",
//             "eyes squeezed shut",
//             "closed eyes",
//             "wince",
//             "biting lip",
//             "furrowed brow",
//             "teary eyes",
//             "tears",
//             "full-face blush",
//             "sweat",
//             "trembling"
//           ];
//           const existingPos = new Set(posTags.map(normalizeTag));
//           for (const t of addPos) {
//             if (!existingPos.has(normalizeTag(t)))
//               posTags.push(t);
//           }
//           const dropNeg = /^(closed eyes|eyes shut|sleeping)$/;
//           const newNeg = negList.filter((t) => !dropNeg.test(normalizeTag(t)));
//           const existingNeg = new Set(newNeg.map(normalizeTag));
//           const addNeg = isAnima ? [
//             "open eyes",
//             "half-open eyes",
//             "half-closed eyes",
//             "wide eyes",
//             "open mouth",
//             "calm expression",
//             "blank stare",
//             "neutral expression",
//             "mild expression",
//             "emotionless",
//             "deadpan",
//             "smiling",
//             "male face",
//             "male mouth",
//             "male teeth",
//             "man gritting teeth",
//             "man clenching teeth",
//             "male head visible",
//             "male profile"
//           ] : ["open eyes", "half-open eyes", "half-closed eyes", "open mouth", "male face"];
//           for (const t of addNeg) {
//             if (!existingNeg.has(normalizeTag(t)))
//               newNeg.push(t);
//           }
//           return { positive: posTags.join(", "), negative: newNeg.join(", ") };
//         }
//         const tags = req.positive.split(",").map((t) => t.trim()).filter((t) => {
//           const key = normalizeTag(t);
//           if (!t)
//             return false;
//           if (/^(open eyes|wide eyes|half-closed eyes|half-closed eye|one eye closed)$/.test(key))
//             return false;
//           if (negHasPov && key === "pov")
//             return false;
//           return true;
//         });
//         if (!tags.some((t) => normalizeTag(t) === "closed eyes"))
//           tags.push("closed eyes");
//         return { positive: tags.join(", ") };
//       }
//       const lv = idle ? 0 : devLevelAct(v, act);
//       const expression = expressions[expressionIndex(v, awake)];
//       if (!expression)
//         return;
//       const climaxes = Number(v.gameStat?.("night_visit_climaxes") ?? 0);
//       const posSet = new Set((req.positive ?? "").split(",").map(normalizeTag).filter(Boolean));
//       const isUpperFrame = posSet.has("upper body") || posSet.has("close-up") || posSet.has("medium close-up") || posSet.has("portrait");
//       const wetTags = [];
//       if (climaxes >= 1 && !isUpperFrame && !posSet.has("ejaculation")) {
//         const bottomStage = Number(v.undressStage?.("heroine", "bottom") ?? 0);
//         if (!negSet.has("pussy") && !negSet.has("exposed pussy") && !negSet.has("crotch")) {
//           if (climaxes === 1)
//             wetTags.push("pussy juice");
//           else if (climaxes === 2)
//             wetTags.push(isAnima ? "(pussy juice:1.15)" : "pussy juice", "pussy juice trail");
//           else
//             wetTags.push(isAnima ? "(pussy juice:1.3)" : "(pussy juice:1.2)", "pussy juice trail", "pussy juice puddle");
//         } else if (bottomStage === 2 && !negSet.has("panties")) {
//           wetTags.push(climaxes >= 2 ? "(wet panties:1.2)" : "wet panties");
//         } else if (climaxes >= 2) {
//           wetTags.push("wet crotch");
//         }
//       }
//       const idleCameraTags = [];
//       let idleNegative;
//       if (idle) {
//         const pose = String(req.values["cast.sleep_pose"] || v.gameStat?.("night_visit_pose") || "supine");
//         const neg = (req.negative ?? "").split(",").map((t) => t.trim()).filter(Boolean);
//         for (const nt of ["open eyes", "half-open eyes", "half-closed eyes", "wide eyes", "looking at viewer", "eye contact", "smile"]) {
//           if (!negSet.has(nt))
//             neg.push(nt);
//         }
//         if (pose !== "sitting") {
//           if (isAnima) {
//             if (pose === "prone") {
//               idleCameraTags.push("high angle", "three-quarter view from beside the bed, looking gently down at her sleeping body, her head resting on the pillow near the top of the frame, upright orientation");
//             } else if (pose === "side") {
//               idleCameraTags.push("high angle", "three-quarter view from beside the bed, looking gently down at her sleeping on her side, her head resting on the pillow near the upper part of the frame, upright orientation");
//             } else {
//               idleCameraTags.push("high angle", "three-quarter view from beside the bed, looking gently down at her sleeping body, her head resting on the pillow near the top of the frame, upper body and torso in frame, upright orientation");
//             }
//           } else {
//             idleCameraTags.push("from side", "high angle");
//           }
//           for (const nt of ["upside-down", "inverted", "head at bottom", "from below", "sitting", "sitting up"]) {
//             if (!negSet.has(nt))
//               neg.push(nt);
//           }
//         }
//         idleNegative = neg.join(", ");
//       }
//       if (awake) {
//         const extra = pick(expression, req.model).split(",").map((t) => t.trim()).filter((t) => /^(red face|sweat|messy hair|heavy breath|trembling|\(?(?:full-face )?blush(?::[\d. ]+\)?)?)$/.test(t));
//         if (idle) {
//           if (isAnima)
//             extra.push("keeping her eyes tightly closed, pretending to be fast asleep");
//         } else if (lv === 1) {
//           if (isAnima)
//             extra.push("body stiffening slightly as she tries to keep pretending to sleep");
//         } else if (lv === 2) {
//           extra.push("trembling");
//           if (isAnima)
//             extra.push("sensitized body faintly trembling as she struggles to keep pretending to sleep");
//         } else if (lv === 3) {
//           extra.push("trembling", "teary eyes");
//           if (isAnima)
//             extra.push("deeply sensitized body trembling with glistening tears at the corners of her eyes as she barely holds back her voice");
//         } else if (lv >= 4) {
//           extra.push(isAnima ? "(trembling:1.15)" : "trembling", "teary eyes");
//           if (isAnima)
//             extra.push("completely sensitized body trembling uncontrollably with tears welling up as she desperately tries to stay pretending to sleep");
//         }
//         const negHasPov = negSet.has("pov");
//         const tags = req.positive.split(",").map((t) => t.trim()).filter((t) => {
//           const key = normalizeTag(t);
//           if (!t)
//             return false;
//           if (/^(open eyes|wide eyes|half-closed eyes|half-closed eye|one eye closed|dazed|looking at viewer|eye contact|wink|smile|light smile|gentle smile|slight smile|grin|happy|:3)$/.test(key))
//             return false;
//           if (idle && /^(from above|overhead|bird's eye view|high angle)$/.test(key))
//             return false;
//           if (negHasPov && key === "pov")
//             return false;
//           return true;
//         });
//         return {
//           positive: [...new Set([...tags, ...idleCameraTags, ...negSet.has("closed eyes") ? [] : ["closed eyes"], ...extra, ...wetTags])].join(", "),
//           ...idleNegative ? { negative: idleNegative } : {}
//         };
//       }
//       const face = pick(expression, req.model).split(",").map((t) => t.trim()).filter((t) => /^(sleeping|sweat|messy hair|heavy breath|trembling|\(?(?:full-face )?blush(?::[\d. ]+\)?)?)$/.test(t) || /^(still asleep|her body trembling)/.test(t));
//       if (lv === 1) {
//         if (isAnima)
//           face.push("subtle twitching in her sleep as the sensitive spot is touched");
//       } else if (lv === 2) {
//         face.push("trembling");
//         if (isAnima)
//           face.push("her sensitized body reacting with a faint shiver in her sleep");
//       } else if (lv === 3) {
//         face.push("trembling");
//         if (isAnima)
//           face.push("deeply sensitized body trembling noticeably under the touch even in her sleep");
//       } else if (lv >= 4) {
//         face.push(isAnima ? "(trembling:1.15)" : "trembling", "teary eyes");
//         if (isAnima)
//           face.push("completely sensitized body melting helplessly under the touch even in her sleep, trembling with glistening tears");
//       }
//       if (act !== "sleep_mouth") {
//         if (climaxes >= 2) {
//           if (lv <= 1)
//             face.push(isAnima ? "parted lips" : "open mouth");
//           else if (lv === 2)
//             face.push("open mouth");
//           else if (lv === 3)
//             face.push(isAnima ? "(open mouth:1.1)" : "open mouth", "saliva");
//           else
//             face.push(isAnima ? "(open mouth:1.15)" : "open mouth", "saliva");
//         } else {
//           if (lv <= 1)
//             face.push("closed mouth");
//           else if (lv === 2)
//             face.push(isAnima ? "parted lips" : "open mouth");
//           else if (lv === 3)
//             face.push("open mouth");
//           else
//             face.push(isAnima ? "(open mouth:1.1)" : "open mouth", "saliva");
//         }
//       }
//       const tags = req.positive.split(",").map((t) => t.trim()).filter((t) => {
//         const key = t.toLowerCase().replace(/^\(+|(:\s*[\d.]+)?\)+$/g, "").replace(/_/g, " ");
//         if (idle && /^(from above|overhead|bird's eye view|high angle)$/.test(key))
//           return false;
//         return t && !(REMOVE_TAGS.has(key) && !["standing", "day", "sunlight"].includes(key)) && !/^(sleeping|open eyes|wide eyes|half-closed eyes|one eye closed|light blush|blush|full-face blush|closed eyes)$/.test(key);
//       });
//       const selected = act === "sleep_mouth" ? face.filter((t) => !/^(closed mouth|wavy mouth|parted lips|open mouth)/.test(normalizeTag(t))) : face;
//       const closedEyeTag = isAnima ? "(closed eyes:1.35)" : "closed eyes";
//       return {
//         positive: [...new Set([...tags, ...idleCameraTags, closedEyeTag, "sleeping", ...selected, ...wetTags])].join(", "),
//         ...idleNegative ? { negative: idleNegative } : {}
//       };
//     }
//   });
//   const scene = {
//     illustrious: "solo, indoors, bedroom, night, closed eyes",
//     anima: "solo, indoors, bedroom, night, closed eyes, a girl asleep alone in her dark bedroom"
//   };
//   const deskSleep = { illustrious: "sleeping on desk", anima: "sleeping on desk, fell asleep while studying" };
//   const lights = {
//     entry: { illustrious: "moonlight, curtains", anima: "moonlight, curtains, pale moonlight through the curtains" },
//     after: { illustrious: "dim lighting, upper body", anima: "dim lighting, upper body, lit only by a faint lamp" }
//   };
//   api.functions.register({
//     id: "picture",
//     params: ["entity"],
//     ret: "string",
//     doc: "새벽 방문의 입장과 퇴실 직전 그림 키",
//     run(v, [who]) {
//       if (who !== "heroine" || v.gameStat?.("era") !== "present" || !isAdultHeroine(v))
//         return "";
//       const ev = v.event?.();
//       const entry = ev?.event === "night_visit:visit" && ev.node === "inside";
//       if (!entry && !(ev?.event === "night_visit:after" && (ev.node === "quiet" || ev.node === "awake_end")))
//         return "";
//       const pose = String(v.entity("heroine")?.sleepPose ?? v.gameStat?.("night_visit_pose"));
//       if (!poses[pose])
//         return "";
//       return pose + "_" + (entry ? 0 : expressionIndex(v, ev?.node === "awake_end"));
//     }
//   });
//   api.images.request({
//     id: "night_picture",
//     layer: "scene",
//     order: 100,
//     run(req, v) {
//       if (req.pack || !req.cast.includes("heroine"))
//         return;
//       const [pose, index] = String(req.values["cast.night_visit"] ?? "").split("_");
//       const expression = expressions[Number(index)];
//       if (!poses[pose] || !expression)
//         return;
//       const m = req.model;
//       const lighting = pick(lights[index === "0" ? "entry" : "after"], m);
//       const outfit = String(req.values["cast.outfit_key"] ?? "");
//       const adultPajamas = isAdultHeroine(v) && /^pajamas_(soyeon|seohwa|hyewon)$/.test(outfit);
//       const base = req.positive.split(",").map((t) => t.trim()).filter((t) => {
//         return t && !REMOVE_TAGS.has(normalizeTag(t));
//       });
//       if (adultPajamas) {
//         for (const tag of PAJAMA_TAGS) {
//           if (tag.trim() && !base.includes(tag.trim()))
//             base.push(tag.trim());
//         }
//       }
//       const negative = req.negative ?? "";
//       const existing = new Set(negative.split(",").map((t) => t.trim()));
//       const extra = [...new Set(NEGATIVE_TAGS.map((t) => t.trim()))].filter((t) => t && !existing.has(t));
//       return {
//         ...extra.length ? { negative: [negative, ...extra].filter(Boolean).join(", ") } : {},
//         positive: [
//           ...base,
//           pick(scene, m),
//           pick(poses[pose], m),
//           pose === "sitting" && Number(index) < 5 ? pick(deskSleep, m) : "",
//           lighting,
//           pick(expression, m)
//         ].filter(Boolean).join(", ")
//       };
//     }
//   });
//   api.stages.use("maehwa:replay.register", {
//     id: "night_album",
//     at: "after",
//     run(ctx) {
//       ctx.add({
//         id: "night_visit.visit",
//         title: "문틈의 불빛",
//         chapter: "히로인 · 새벽 방문",
//         tab: "h",
//         era: "present",
//         event: "night_visit:visit",
//         hairOpt: true,
//         allowEvents: ["night_visit:after"],
//         hasSex: true,
//         thumbNodes: ["inside"],
//         day: 100,
//         hour: 1,
//         baseGame: {
//           chapter_no: 9,
//           era: "present",
//           free: "none",
//           free_day: 99,
//           night_visit_cohabiting: true,
//           sex_who: "none"
//         },
//         basePlaces: { hero: "living", heroine: "her_room" },
//         variantLabel: "잠든 모습",
//         variants: [
//           { id: "supine", label: "침대 · 바로 누워 잠든 모습" },
//           { id: "side", label: "침대 · 옆으로 잠든 모습" },
//           { id: "prone", label: "침대 · 엎드려 잠든 모습" },
//           { id: "sitting", label: "책상 · 앉아 잠든 모습" }
//         ]
//       });
//     }
//   });
//   const bedPose = (pose) => pose === "supine" || pose === "side" || pose === "prone";
//   const outfitModeKey = "night_visit:outfit_mode";
//   api.stages.use("maehwa:heroine_outfit.select", {
//     id: "night_outfit",
//     at: "after",
//     run(selection) {
//       const { view } = selection;
//       if (!isAdultHeroine(view) || view.gameStat("era") !== "present")
//         return;
//       const evId = String(view.event?.()?.event ?? "");
//       if (evId === "night_visit:morning")
//         return;
//       if (!evId.startsWith("night_visit:") && view.gameStat("sex_who") !== "night_visit")
//         return;
//       const locked = String(view.data?.(outfitModeKey) ?? "");
//       if (locked === "home" || locked === "sleep") {
//         selection.mode = locked;
//         return;
//       }
//       const pose = view.entity("heroine")?.sleepPose ?? view.gameStat("night_visit_pose");
//       if (pose === "sitting")
//         selection.mode = "home";
//       else if (bedPose(pose))
//         selection.mode = "sleep";
//     }
//   });
//   const tonight = (v) => v.gameStat?.("era") === "present" && isAdultHeroine(v);
//   const DEV_STATS = ["dev_mouth", "dev_chest", "dev_clit", "dev_vagina", "dev_ass"];
//   const avgDev = (v) => {
//     const g = v.entity("heroine");
//     if (!g)
//       return 0;
//     let sum = 0;
//     for (const s of DEV_STATS)
//       sum += Number(g.stat(s) ?? 0);
//     return sum / DEV_STATS.length;
//   };
//   const isHighDev = (v) => {
//     const g = v.entity("heroine");
//     if (!g)
//       return false;
//     return avgDev(v) >= 100 && Number(g.stat("affection") ?? 0) >= 70;
//   };
//   const longingNeedDays = (v) => {
//     const g = v.entity("heroine");
//     const aff = Number(g?.stat("affection") ?? 0);
//     return avgDev(v) >= 150 || aff >= 85 ? 2 : 3;
//   };
//   const isLongingDue = (v) => {
//     if (!tonight(v) || !isHighDev(v))
//       return false;
//     const last = Number(v.gameStat?.("night_visit_last_climax_day") ?? 0);
//     if (last <= 0)
//       return false;
//     const day = Number(v.time?.day ?? 0);
//     return day - last >= longingNeedDays(v);
//   };
//   api.functions.register({
//     id: "longing_due",
//     params: [],
//     ret: "boolean",
//     doc: "마지막 수면간 절정 후 기준 일수(2~3일)가 지나 애타하는 상태인가",
//     run: (v) => isLongingDue(v)
//   });
//   api.functions.register({
//     id: "eligible",
//     params: [],
//     ret: "boolean",
//     doc: "지금 거실에서 잠든 동거인의 방을 방문할 수 있는가 — 이벤트가 열린 그 시각에 판정한다",
//     run(v) {
//       const girl = v.entity("heroine");
//       return tonight(v) && v.gameStat?.("free") === "present" && v.gameStat?.("sex_who") === "none" && !v.gameStat?.("free_out") && v.entity("hero")?.place === "living" && girl?.place === "her_room" && girl.stat("asleep") === true;
//     }
//   });
//   api.stages.use("maehwa:free_time.register", {
//     id: "night",
//     at: "after",
//     run({ view, add }) {
//       if (!tonight(view))
//         return;
//       add({ id: "night_visit:visit", at: "00:00", until: "01:00", event: "night_visit:visit" });
//     }
//   });
//   api.stages.use("maehwa:day_end_morning.register", {
//     id: "night_morning",
//     at: "after",
//     run({ view, add }) {
//       if (view.gameStat?.("era") !== "present" || !isAdultHeroine(view))
//         return;
//       if (view.gameStat?.("free") !== "present")
//         return;
//       const m = String(view.gameStat?.("night_visit_morning") ?? "none");
//       if (m !== "none" && m) {
//         add({ id: "night_visit:morning", event: "night_visit:morning" });
//         return;
//       }
//       const day = Number(view.time?.day ?? 0);
//       if (isLongingDue(view) && Number(view.gameStat?.("night_visit_tease_day") ?? 0) !== day) {
//         add({ id: "night_visit:morning", event: "night_visit:morning" });
//       }
//     }
//   });
//   const pajamaKey = "night_visit:pajama_top";
//   function setPajamaTop(v, pose) {
//     const clearing = pose === "none" || !pose;
//     const mode = clearing ? "" : pose === "sitting" ? "home" : bedPose(pose) ? "sleep" : "";
//     const active = mode === "sleep" && tonight(v);
//     const cmds = [{ op: "data", key: outfitModeKey, value: mode }];
//     if (!active && !v.data(pajamaKey))
//       return cmds;
//     cmds.push({ op: "look", entity: "heroine", underwear_top: active ? false : null }, { op: "outfit", entity: "heroine", set: active ? { bottom: "pants" } : null, merge: true }, { op: "data", key: pajamaKey, value: active });
//     return cmds;
//   }
//   api.effects.register({
//     id: "visit_outfit",
//     params: ["string"],
//     sequential: true,
//     doc: "방문 중 입장 자세에 따라 잠옷·집옷 설정을 고정하고 퇴실 시 해제한다.",
//     run: (v, [pose]) => setPajamaTop(v, pose)
//   });
//   api.effects.register({
//     id: "roll_mood",
//     params: [],
//     sequential: true,
//     doc: "고개발·고애정 상태에서 이번 밤 특수 상태(waiting/longing/both)를 판정한다.",
//     run(v) {
//       if (v.data?.("maehwa:replay_run"))
//         return [{ op: "gamestat", stat: "night_visit_mood", mode: "set", value: "none" }];
//       const pose = String(v.entity("heroine")?.sleepPose ?? v.gameStat?.("night_visit_pose") ?? "");
//       if (!bedPose(pose) || !isHighDev(v)) {
//         return [{ op: "gamestat", stat: "night_visit_mood", mode: "set", value: "none" }];
//       }
//       const longing = isLongingDue(v);
//       const total = Number(v.gameStat?.("night_visit_total") ?? 0);
//       const waiting = total >= 1 && v.random() < 0.5;
//       const mood = longing && waiting ? "both" : longing ? "longing" : waiting ? "waiting" : "none";
//       return [{ op: "gamestat", stat: "night_visit_mood", mode: "set", value: mood }];
//     }
//   });
//   api.effects.register({
//     id: "mark_tease_if_due",
//     params: [],
//     sequential: true,
//     doc: "미절정 기준 일수가 지난 밤에 방문하지 않고 넘겼으면 다음 날 아침 떠보기 상태를 예약한다.",
//     run(v) {
//       if (!isLongingDue(v))
//         return [];
//       const curMorning = String(v.gameStat?.("night_visit_morning") ?? "none");
//       if (curMorning !== "none")
//         return [];
//       const day = Number(v.time?.day ?? 0);
//       if (Number(v.gameStat?.("night_visit_tease_day") ?? 0) === day)
//         return [];
//       return [{ op: "gamestat", stat: "night_visit_morning", mode: "set", value: "tease" }];
//     }
//   });
//   api.effects.register({
//     id: "sleep_start_idle",
//     params: ["entity", "entity"],
//     sequential: true,
//     doc: "행위 없는 대기(sleep_idle · still) 상태로 수면간 페이즈를 시작하고, waiting/longing/both에 따른 초기 복장·흥분을 적용한다.",
//     run(v, [actorId, targetId]) {
//       const mood = String(v.gameStat?.("night_visit_mood") ?? "none");
//       const target = String(targetId);
//       const startFeign = mood === "waiting" || mood === "longing" || mood === "both";
//       const cmds = [
//         {
//           op: "sexphase",
//           action: "start",
//           sleeping: true,
//           ...startFeign ? { feign: true } : {},
//           act: "sleep_idle",
//           entities: [String(actorId), target]
//         },
//         {
//           op: "sexphase",
//           action: "pace",
//           entity: String(actorId),
//           pace: "still"
//         }
//       ];
//       if (mood === "waiting" || mood === "both") {
//         cmds.push({ op: "undress", entity: target, side: "top", stage: 6 });
//       }
//       if (mood === "longing" || mood === "both") {
//         cmds.push({ op: "undress", entity: target, side: "bottom", stage: 2 });
//       }
//       if (startFeign) {
//         const curArousal = Number(v.entity(target)?.stat("arousal") ?? 0);
//         const minArousal = mood === "both" ? 65 : mood === "longing" ? 60 : 55;
//         cmds.push({ op: "gamestat", stat: "night_visit_awake", mode: "set", value: true }, { op: "gamestat", stat: "night_visit_ever_awake", mode: "set", value: true }, { op: "stat", entity: target, stat: "arousal", mode: "set", value: Math.max(minArousal, curArousal) });
//         if (mood === "longing" || mood === "both") {
//           cmds.push({ op: "sexphase", action: "pleasure", entity: target, value: mood === "both" ? 30 : 25 });
//         }
//       }
//       return cmds;
//     }
//   });
//   api.on("game.loaded", (_, v) => {
//     if (v.gameStat("sex_who") === "night_visit" || v.data(pajamaKey)) {
//       const locked = String(v.data(outfitModeKey) ?? "");
//       const pose = locked === "home" ? "sitting" : locked === "sleep" ? "supine" : v.entity("heroine")?.sleepPose ?? v.gameStat("night_visit_pose");
//       return setPajamaTop(v, pose);
//     }
//   });
//   api.on("sleep.pose", (e) => {
//     if (e.entity !== "heroine")
//       return;
//     return [{ op: "gamestat", stat: "night_visit_pose", mode: "set", value: e.pose }];
//   });
//   api.on("sex.climax", (e, view) => {
//     if (e.entity === "heroine" && view.gameStat?.("sex_who") === "night_visit")
//       return [
//         { op: "gamestat", stat: "night_visit_climaxes", mode: "add", value: 1 },
//         { op: "gamestat", stat: "night_visit_last_climax_day", mode: "set", value: Number(view.time?.day ?? 0) }
//       ];
//     if (e.entity !== "hero" || view.gameStat?.("sex_who") !== "night_visit")
//       return;
//     if (String(view.eval("sex_finish(hero)")) !== "mouth")
//       return;
//     return [{ op: "gamestat", stat: "night_visit_mouth", mode: "set", value: true }];
//   });
//   api.on("sex.feign", (e, v) => {
//     if (e.entity !== "heroine" || v.gameStat?.("sex_who") !== "night_visit")
//       return;
//     return [
//       { op: "gamestat", stat: "night_visit_awake", mode: "set", value: true },
//       { op: "gamestat", stat: "night_visit_ever_awake", mode: "set", value: true },
//       {
//         op: "stat",
//         entity: e.entity,
//         stat: "arousal",
//         mode: "set",
//         value: Math.max(50.5, Number(v.eval("heroine.arousal")))
//       }
//     ];
//   });
//   const NIGHT_START_KEY = "night_visit:sex_start_min";
//   const NIGHT_MAX_MIN = 120;
//   api.on("sex.started", (_e, view) => {
//     if (view.gameStat?.("sex_who") !== "night_visit")
//       return [];
//     return [{ op: "data", key: NIGHT_START_KEY, value: Number(view.now ?? 0) }];
//   });
//   const checkDawnCutoff = (view) => {
//     if (view.gameStat?.("sex_who") !== "night_visit")
//       return [];
//     if (view.data?.("maehwa:replay_run"))
//       return [];
//     const me = String(view.player || "hero");
//     if (!view.sexOf?.(me))
//       return [];
//     const startRaw = view.data?.(NIGHT_START_KEY);
//     const startMin = typeof startRaw === "number" ? startRaw : null;
//     const elapsed = startMin !== null ? Number(view.now ?? 0) - startMin : 0;
//     const hour = Number(view.time?.hour ?? 0);
//     const hitDuration = startMin !== null && elapsed >= NIGHT_MAX_MIN;
//     const hitThreeAm = hour >= 3 && hour < 6;
//     if (!hitDuration && !hitThreeAm)
//       return [];
//     const msg = hitDuration ? "어느새 두 시간 가까이 흘렀다. 더 머물다가는 들킬 것 같아 조용히 손을 거두었다." : "시계가 어느새 새벽 세 시를 가리키고 있었다. 더 머물다가는 들킬 것 같아 조용히 손을 거두었다.";
//     return [
//       { op: "log", kind: "event", text: msg },
//       { op: "data", key: NIGHT_START_KEY, value: null },
//       { op: "sexphase", action: "end", entity: me }
//     ];
//   };
//   api.on("time.passed", (_e, view) => checkDawnCutoff(view));
//   api.on("action.done", (_e, view) => checkDawnCutoff(view));
//   api.on("sex.ended", (e, view) => {
//     if (view.gameStat?.("sex_who") !== "night_visit")
//       return;
//     if (!e.members.includes("heroine"))
//       return;
//     const act = String(e.act ?? "").replace("sleep_", "");
//     const woke = e.result === "woke";
//     return [
//       { op: "data", key: NIGHT_START_KEY, value: null },
//       { op: "gamestat", stat: "night_visit_woke", mode: "set", value: woke },
//       { op: "gamestat", stat: "night_visit_mood", mode: "set", value: "none" },
//       ...woke ? [{ op: "gamestat", stat: "night_visit_ever_awake", mode: "set", value: true }] : [],
//       {
//         op: "gamestat",
//         stat: "night_visit_act",
//         mode: "set",
//         value: ["kiss", "touch", "nipple", "finger", "lick", "solo", "hand", "hair", "feet", "thighs", "butt", "breasts", "mouth"].includes(act) ? act : "none"
//       },
//       { op: "event", event: "night_visit:after", roles: { girl: "heroine" }, priority: 10 }
//     ];
//   });
// };

// 게임에서 불러오는 자료
HEngineMod({
  "format": 1,
  "manifest": {
    "id": "night_visit",
    "name": "수면간",
    "version": "1.1.0",
    "description": "잠든 동거인의 방에 몰래 들어가는 밤. 잠든 자세와 옷 상태에 따라 달라지는 수면간 행위 13가지와, 깼을 때 애정에 따라 갈리는 반응.",
    "engine": "^2.3.0",
    "game": {
      "id": "maehwa",
      "version": "^1.2.1"
    }
  },
  "items": {
    "stats": {
      "night_visit_cohabiting": {
        "label": "자유시간",
        "world": true,
        "kind": "flag",
        "initial": false,
        "visible": "hidden"
      },
      "night_visit_woke": {
        "label": "이번 밤 히로인이 깨어났다",
        "world": true,
        "kind": "flag",
        "initial": false,
        "visible": "hidden"
      },
      "night_visit_awake": {
        "label": "깨어난 히로인과 관계를 이어 가는 중",
        "world": true,
        "kind": "flag",
        "initial": false,
        "visible": "hidden"
      },
      "night_visit_act": {
        "label": "수면간 페이즈가 끝날 때의 행위",
        "world": true,
        "kind": "flag",
        "values": [
          "none",
          "kiss",
          "touch",
          "nipple",
          "finger",
          "lick",
          "solo",
          "hand",
          "hair",
          "feet",
          "thighs",
          "butt",
          "breasts",
          "mouth"
        ],
        "initial": "none",
        "visible": "hidden"
      },
      "night_visit_pose": {
        "label": "히로인이 마지막으로 잠들어 있던 자세",
        "world": true,
        "kind": "flag",
        "values": [
          "none",
          "supine",
          "side",
          "prone",
          "sitting"
        ],
        "initial": "none",
        "visible": "hidden"
      },
      "night_visit_done": {
        "label": "이번 밤 나가기 전에 한 일",
        "world": true,
        "kind": "set",
        "values": [
          "forehead",
          "lips",
          "hairwipe",
          "breasts",
          "stomach",
          "back",
          "thighs",
          "ass",
          "push",
          "press",
          "grip",
          "fingertip",
          "toes",
          "mouth"
        ],
        "initial": [],
        "visible": "hidden"
      },
      "night_visit_mouth": {
        "label": "이번 밤 입 안에 사정했다",
        "world": true,
        "kind": "flag",
        "initial": false,
        "visible": "hidden"
      },
      "night_visit_climaxes": {
        "label": "이번 새벽 방문 중 히로인의 절정 횟수",
        "world": true,
        "kind": "quantity",
        "min": 0,
        "max": 999,
        "initial": 0,
        "visible": "hidden"
      },
      "night_visit_post_n": {
        "label": "이번 밤 나가기 전에 한 일의 수",
        "world": true,
        "kind": "quantity",
        "min": 0,
        "max": 99,
        "initial": 0,
        "visible": "hidden"
      },
      "night_visit_total": {
        "label": "새벽 방문 수면간 누적 횟수",
        "world": true,
        "kind": "quantity",
        "min": 0,
        "max": 999,
        "initial": 0,
        "visible": "hidden"
      },
      "night_visit_ever_awake": {
        "label": "수면간 중 히로인이 깨어 있던 적이 있다",
        "world": true,
        "kind": "flag",
        "initial": false,
        "visible": "hidden"
      },
      "night_visit_morning": {
        "label": "어젯밤 수면간 결과 (다음 날 아침 묘사용)",
        "world": true,
        "kind": "flag",
        "values": [
          "none",
          "quiet",
          "awake",
          "woke",
          "woke_cold",
          "tease"
        ],
        "initial": "none",
        "visible": "hidden"
      },
      "night_visit_last_climax_day": {
        "label": "마지막 수면간 절정 날짜",
        "world": true,
        "kind": "quantity",
        "min": 0,
        "max": 9999,
        "initial": 0,
        "visible": "hidden"
      },
      "night_visit_mood": {
        "label": "이번 밤 수면간 특수 상태 (기다림·애탐·복합)",
        "world": true,
        "kind": "flag",
        "values": [
          "none",
          "waiting",
          "longing",
          "both"
        ],
        "initial": "none",
        "visible": "hidden"
      },
      "night_visit_tease_day": {
        "label": "마지막 미방문 떠보기 날짜",
        "world": true,
        "kind": "quantity",
        "min": 0,
        "max": 9999,
        "initial": 0,
        "visible": "hidden"
      }
    },
    "sex": {
      "sleep_idle": {
        "label": "숨소리를 살핀다",
        "group": "hands",
        "visible": "in_sleep_sex(actor) and false",
        "random_start": false,
        "roles": {
          "him": 0,
          "her": 0
        },
        "disturb": {
          "her": 0
        },
        "next": [
          "sleep_kiss",
          "sleep_touch",
          "sleep_nipple",
          "sleep_finger",
          "sleep_lick",
          "sleep_solo",
          "sleep_hand",
          "sleep_hair",
          "sleep_feet",
          "sleep_thighs",
          "sleep_butt",
          "sleep_breasts",
          "sleep_mouth"
        ],
        "text": "night_visit.idle.start",
        "texts": {
          "continue": "night_visit.idle.keep",
          "slow": "night_visit.idle.keep",
          "normal": "night_visit.idle.keep",
          "fast": "night_visit.idle.keep",
          "undress": {
            "top.raise": "night_visit.undress.top_raise",
            "top.show": "night_visit.undress.top_show",
            "top.lift": "night_visit.undress.top_lift",
            "bottom.show": "night_visit.undress.bottom_show",
            "bottom.aside": "night_visit.undress.bottom_aside",
            "default": "night_visit.undress.default"
          }
        }
      },
      "sleep_kiss": {
        "label": "입술을 훔친다",
        "group": "oral",
        "insert": false,
        "finish": "face",
        "finish_alt": [
          "breasts",
          "hands"
        ],
        "roles": {
          "him": 1,
          "her": 1
        },
        "disturb": {
          "her": 2
        },
        "next": [
          "sleep_touch",
          "sleep_nipple",
          "sleep_finger",
          "sleep_lick",
          "sleep_solo",
          "sleep_hand",
          "sleep_hair",
          "sleep_feet",
          "sleep_thighs",
          "sleep_butt",
          "sleep_breasts",
          "sleep_mouth"
        ],
        "text": "night_visit.kiss.start",
        "texts": {
          "continue": "night_visit.kiss.keep",
          "slow": "night_visit.kiss.keep",
          "normal": "night_visit.kiss.keep",
          "fast": "night_visit.kiss.fast",
          "undress": {
            "top.raise": "night_visit.undress.top_raise",
            "top.show": "night_visit.undress.top_show",
            "top.lift": "night_visit.undress.top_lift",
            "bottom.show": "night_visit.undress.bottom_show",
            "bottom.aside": "night_visit.undress.bottom_aside",
            "default": "night_visit.undress.default"
          }
        }
      },
      "sleep_touch": {
        "label": "가슴을 쓸어 본다",
        "group": "hands",
        "finish": "stomach",
        "finish_alt": [
          "breasts",
          "hands"
        ],
        "roles": {
          "him": 0,
          "her": 2
        },
        "disturb": {
          "her": 4
        },
        "next": [
          "sleep_kiss",
          "sleep_nipple",
          "sleep_finger",
          "sleep_lick",
          "sleep_solo",
          "sleep_hand",
          "sleep_hair",
          "sleep_feet",
          "sleep_thighs",
          "sleep_butt",
          "sleep_breasts",
          "sleep_mouth"
        ],
        "text": "night_visit.touch.start",
        "texts": {
          "continue": "night_visit.touch.keep",
          "slow": "night_visit.touch.keep",
          "normal": "night_visit.touch.keep",
          "fast": "night_visit.touch.fast",
          "undress": {
            "top.raise": "night_visit.undress.top_raise",
            "top.show": "night_visit.undress.top_show",
            "top.lift": "night_visit.undress.top_lift",
            "bottom.show": "night_visit.undress.bottom_show",
            "bottom.aside": "night_visit.undress.bottom_aside",
            "default": "night_visit.undress.default"
          }
        }
      },
      "sleep_nipple": {
        "label": "가슴을 입에 머금는다",
        "group": "oral",
        "insert": false,
        "when": "exposed(her, 'breasts')",
        "reason": "night_visit.reason.breasts",
        "finish": "breasts",
        "finish_alt": [
          "stomach",
          "face"
        ],
        "roles": {
          "him": 1,
          "her": 3
        },
        "disturb": {
          "her": 6
        },
        "next": [
          "sleep_kiss",
          "sleep_touch",
          "sleep_finger",
          "sleep_lick",
          "sleep_solo",
          "sleep_hand",
          "sleep_hair",
          "sleep_feet",
          "sleep_thighs",
          "sleep_butt",
          "sleep_breasts",
          "sleep_mouth"
        ],
        "text": "night_visit.nipple.start",
        "texts": {
          "continue": "night_visit.nipple.keep",
          "slow": "night_visit.nipple.keep",
          "normal": "night_visit.nipple.keep",
          "fast": "night_visit.nipple.fast",
          "undress": {
            "top.raise": "night_visit.undress.top_raise",
            "top.show": "night_visit.undress.top_show",
            "top.lift": "night_visit.undress.top_lift",
            "bottom.show": "night_visit.undress.bottom_show",
            "bottom.aside": "night_visit.undress.bottom_aside",
            "default": "night_visit.undress.default"
          }
        }
      },
      "sleep_finger": {
        "label": "손가락으로 더듬는다",
        "group": "hands",
        "finish": "thighs",
        "finish_alt": [
          "stomach",
          "hands"
        ],
        "roles": {
          "him": 0,
          "her": 4
        },
        "disturb": {
          "her": 6
        },
        "next": [
          "sleep_kiss",
          "sleep_touch",
          "sleep_nipple",
          "sleep_lick",
          "sleep_solo",
          "sleep_hand",
          "sleep_hair",
          "sleep_feet",
          "sleep_thighs",
          "sleep_butt",
          "sleep_breasts",
          "sleep_mouth"
        ],
        "text": "night_visit.finger.start",
        "texts": {
          "continue": "night_visit.finger.keep",
          "slow": "night_visit.finger.keep",
          "normal": "night_visit.finger.keep",
          "fast": "night_visit.finger.fast",
          "undress": {
            "top.raise": "night_visit.undress.top_raise",
            "top.show": "night_visit.undress.top_show",
            "top.lift": "night_visit.undress.top_lift",
            "bottom.show": "night_visit.undress.bottom_show",
            "bottom.aside": "night_visit.undress.bottom_aside",
            "default": "night_visit.undress.default"
          }
        }
      },
      "sleep_lick": {
        "label": "다리 사이에 입을 댄다",
        "group": "oral",
        "insert": false,
        "finish": "thighs",
        "finish_alt": [
          "stomach",
          "hands"
        ],
        "roles": {
          "him": 1,
          "her": 5
        },
        "disturb": {
          "her": 8
        },
        "next": [
          "sleep_kiss",
          "sleep_touch",
          "sleep_nipple",
          "sleep_finger",
          "sleep_solo",
          "sleep_hand",
          "sleep_hair",
          "sleep_feet",
          "sleep_thighs",
          "sleep_butt",
          "sleep_breasts",
          "sleep_mouth"
        ],
        "text": "night_visit.lick.start",
        "texts": {
          "continue": "night_visit.lick.keep",
          "slow": "night_visit.lick.keep",
          "normal": "night_visit.lick.keep",
          "fast": "night_visit.lick.fast",
          "undress": {
            "top.raise": "night_visit.undress.top_raise",
            "top.show": "night_visit.undress.top_show",
            "top.lift": "night_visit.undress.top_lift",
            "bottom.show": "night_visit.undress.bottom_show",
            "bottom.aside": "night_visit.undress.bottom_aside",
            "default": "night_visit.undress.default"
          }
        }
      },
      "sleep_solo": {
        "label": "자는 얼굴을 보며 혼자 한다",
        "group": "hands",
        "tab": "solo",
        "finish": "face",
        "finish_alt": [
          "breasts",
          "stomach"
        ],
        "roles": {
          "him": 4,
          "her": 0
        },
        "disturb": {
          "her": 2
        },
        "next": [
          "sleep_kiss",
          "sleep_touch",
          "sleep_nipple",
          "sleep_finger",
          "sleep_lick",
          "sleep_hand",
          "sleep_hair",
          "sleep_feet",
          "sleep_thighs",
          "sleep_butt",
          "sleep_breasts",
          "sleep_mouth"
        ],
        "text": "night_visit.solo.start",
        "texts": {
          "continue": "night_visit.solo.keep",
          "slow": "night_visit.solo.keep",
          "normal": "night_visit.solo.keep",
          "fast": "night_visit.solo.fast",
          "undress": {
            "top.raise": "night_visit.undress.top_raise",
            "top.show": "night_visit.undress.top_show",
            "top.lift": "night_visit.undress.top_lift",
            "bottom.show": "night_visit.undress.bottom_show",
            "bottom.aside": "night_visit.undress.bottom_aside",
            "default": "night_visit.undress.default"
          }
        }
      },
      "sleep_hand": {
        "label": "손에 쥐여 준다",
        "group": "hands",
        "tab": "solo",
        "finish": "hands",
        "finish_alt": [
          "face",
          "stomach"
        ],
        "roles": {
          "him": 5,
          "her": 0
        },
        "disturb": {
          "her": 4
        },
        "next": [
          "sleep_kiss",
          "sleep_touch",
          "sleep_nipple",
          "sleep_finger",
          "sleep_lick",
          "sleep_solo",
          "sleep_hair",
          "sleep_feet",
          "sleep_thighs",
          "sleep_butt",
          "sleep_breasts",
          "sleep_mouth"
        ],
        "text": "night_visit.hand.start",
        "texts": {
          "continue": "night_visit.hand.keep",
          "slow": "night_visit.hand.keep",
          "normal": "night_visit.hand.keep",
          "fast": "night_visit.hand.fast",
          "undress": {
            "top.raise": "night_visit.undress.top_raise",
            "top.show": "night_visit.undress.top_show",
            "top.lift": "night_visit.undress.top_lift",
            "bottom.show": "night_visit.undress.bottom_show",
            "bottom.aside": "night_visit.undress.bottom_aside",
            "default": "night_visit.undress.default"
          }
        }
      },
      "sleep_hair": {
        "label": "머리카락을 감는다",
        "group": "body",
        "tab": "solo",
        "when": "not game.heroine_hair_short",
        "reason": "night_visit.reason.hair_short",
        "finish": "face",
        "finish_alt": [
          "hands",
          "breasts"
        ],
        "roles": {
          "him": 5,
          "her": 0
        },
        "disturb": {
          "her": 2
        },
        "next": [
          "sleep_kiss",
          "sleep_touch",
          "sleep_nipple",
          "sleep_finger",
          "sleep_lick",
          "sleep_solo",
          "sleep_hand",
          "sleep_feet",
          "sleep_thighs",
          "sleep_butt",
          "sleep_breasts",
          "sleep_mouth"
        ],
        "text": "night_visit.hair.start",
        "texts": {
          "continue": "night_visit.hair.keep",
          "slow": "night_visit.hair.keep",
          "normal": "night_visit.hair.keep",
          "fast": "night_visit.hair.fast",
          "undress": {
            "top.raise": "night_visit.undress.top_raise",
            "top.show": "night_visit.undress.top_show",
            "top.lift": "night_visit.undress.top_lift",
            "bottom.show": "night_visit.undress.bottom_show",
            "bottom.aside": "night_visit.undress.bottom_aside",
            "default": "night_visit.undress.default"
          }
        }
      },
      "sleep_feet": {
        "label": "발바닥에 문지른다",
        "group": "body",
        "tab": "solo",
        "finish": "feet",
        "finish_alt": [
          "thighs",
          "hands"
        ],
        "roles": {
          "him": 5,
          "her": 0
        },
        "disturb": {
          "her": 4
        },
        "next": [
          "sleep_kiss",
          "sleep_touch",
          "sleep_nipple",
          "sleep_finger",
          "sleep_lick",
          "sleep_solo",
          "sleep_hand",
          "sleep_hair",
          "sleep_thighs",
          "sleep_butt",
          "sleep_breasts",
          "sleep_mouth"
        ],
        "text": "night_visit.feet.start",
        "texts": {
          "continue": "night_visit.feet.keep",
          "slow": "night_visit.feet.keep",
          "normal": "night_visit.feet.keep",
          "fast": "night_visit.feet.fast",
          "undress": {
            "top.raise": "night_visit.undress.top_raise",
            "top.show": "night_visit.undress.top_show",
            "top.lift": "night_visit.undress.top_lift",
            "bottom.show": "night_visit.undress.bottom_show",
            "bottom.aside": "night_visit.undress.bottom_aside",
            "default": "night_visit.undress.default"
          }
        }
      },
      "sleep_thighs": {
        "label": "허벅지 사이에 끼운다",
        "group": "body",
        "tab": "solo",
        "image": {
          "poses": {
            "supine": {
              "view": "third"
            }
          }
        },
        "finish": "thighs",
        "finish_alt": [
          "pussy",
          "back"
        ],
        "roles": {
          "him": 7,
          "her": 2
        },
        "disturb": {
          "her": 6
        },
        "next": [
          "sleep_kiss",
          "sleep_touch",
          "sleep_nipple",
          "sleep_finger",
          "sleep_lick",
          "sleep_solo",
          "sleep_hand",
          "sleep_hair",
          "sleep_feet",
          "sleep_butt",
          "sleep_breasts",
          "sleep_mouth"
        ],
        "text": "night_visit.thighs.start",
        "texts": {
          "continue": "night_visit.thighs.keep",
          "slow": "night_visit.thighs.keep",
          "normal": "night_visit.thighs.keep",
          "fast": "night_visit.thighs.fast",
          "undress": {
            "top.raise": "night_visit.undress.top_raise",
            "top.show": "night_visit.undress.top_show",
            "top.lift": "night_visit.undress.top_lift",
            "bottom.show": "night_visit.undress.bottom_show",
            "bottom.aside": "night_visit.undress.bottom_aside",
            "default": "night_visit.undress.default"
          }
        }
      },
      "sleep_butt": {
        "label": "엉덩이 골에 문지른다",
        "group": "body",
        "tab": "solo",
        "finish": "ass",
        "finish_alt": [
          "back",
          "thighs"
        ],
        "roles": {
          "him": 6,
          "her": 1
        },
        "disturb": {
          "her": 6
        },
        "next": [
          "sleep_kiss",
          "sleep_touch",
          "sleep_nipple",
          "sleep_finger",
          "sleep_lick",
          "sleep_solo",
          "sleep_hand",
          "sleep_hair",
          "sleep_feet",
          "sleep_thighs",
          "sleep_breasts",
          "sleep_mouth"
        ],
        "text": "night_visit.butt.start",
        "texts": {
          "continue": "night_visit.butt.keep",
          "slow": "night_visit.butt.keep",
          "normal": "night_visit.butt.keep",
          "fast": "night_visit.butt.fast",
          "undress": {
            "top.raise": "night_visit.undress.top_raise",
            "top.show": "night_visit.undress.top_show",
            "top.lift": "night_visit.undress.top_lift",
            "bottom.show": "night_visit.undress.bottom_show",
            "bottom.aside": "night_visit.undress.bottom_aside",
            "default": "night_visit.undress.default"
          }
        }
      },
      "sleep_breasts": {
        "label": "가슴 사이에 끼운다",
        "group": "breasts",
        "tab": "solo",
        "finish": "breasts",
        "finish_alt": [
          "stomach"
        ],
        "when": "exposed(her, 'breasts')",
        "reason": "night_visit.reason.breasts",
        "roles": {
          "him": 7,
          "her": 1
        },
        "disturb": {
          "her": 8
        },
        "next": [
          "sleep_kiss",
          "sleep_touch",
          "sleep_nipple",
          "sleep_finger",
          "sleep_lick",
          "sleep_solo",
          "sleep_hand",
          "sleep_hair",
          "sleep_feet",
          "sleep_thighs",
          "sleep_butt",
          "sleep_mouth"
        ],
        "text": "night_visit.breasts.start",
        "texts": {
          "continue": "night_visit.breasts.keep",
          "slow": "night_visit.breasts.keep",
          "normal": "night_visit.breasts.keep",
          "fast": "night_visit.breasts.fast",
          "undress": {
            "top.raise": "night_visit.undress.top_raise",
            "top.show": "night_visit.undress.top_show",
            "top.lift": "night_visit.undress.top_lift",
            "bottom.show": "night_visit.undress.bottom_show",
            "bottom.aside": "night_visit.undress.bottom_aside",
            "default": "night_visit.undress.default"
          }
        }
      },
      "sleep_mouth": {
        "label": "입에 물린다",
        "group": "oral",
        "tab": "solo",
        "insert": "mouth",
        "finish": "mouth",
        "finish_alt": [
          "face",
          "breasts"
        ],
        "roles": {
          "him": 8,
          "her": 0
        },
        "disturb": {
          "her": 10
        },
        "next": [
          "sleep_kiss",
          "sleep_touch",
          "sleep_nipple",
          "sleep_finger",
          "sleep_lick",
          "sleep_solo",
          "sleep_hand",
          "sleep_hair",
          "sleep_feet",
          "sleep_thighs",
          "sleep_butt",
          "sleep_breasts"
        ],
        "text": "night_visit.mouth.start",
        "texts": {
          "continue": "night_visit.mouth.keep",
          "slow": "night_visit.mouth.keep",
          "normal": "night_visit.mouth.keep",
          "fast": "night_visit.mouth.fast",
          "pull": "night_visit.pull",
          "undress": {
            "top.raise": "night_visit.undress.top_raise",
            "top.show": "night_visit.undress.top_show",
            "top.lift": "night_visit.undress.top_lift",
            "bottom.show": "night_visit.undress.bottom_show",
            "bottom.aside": "night_visit.undress.bottom_aside",
            "default": "night_visit.undress.default"
          }
        }
      }
    },
    "sounds": {
      "sex.act.sleep_idle": {
        "tracks": []
      },
      "sex.act.sleep_idle.climax": {
        "tracks": []
      },
      "sex.act.sleep_kiss": {
        "tracks": [
          {
            "source": "fx.collected.oral.loop",
            "startMs": 0,
            "volume": 0.14,
            "loop": true
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.55,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.14,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.55,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.14,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.55,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.14,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_kiss.fast": {
        "tracks": [
          {
            "source": "fx.collected.oral.loop",
            "startMs": 0,
            "volume": 0.18,
            "loop": true
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.62,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.18,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.62,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.18,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.62,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.18,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_kiss.climax": {
        "tracks": [
          {
            "source": "fx.collected.oral.loop",
            "startMs": 0,
            "volume": 0.14,
            "lengthMs": 2000
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.68,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.14,
              "lengthMs": 2000
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.68,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.14,
              "lengthMs": 2000
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.68,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.14,
              "lengthMs": 2000
            }
          ]
        }
      },
      "sex.act.sleep_nipple": {
        "tracks": [
          {
            "source": "fx.collected.oral.loop",
            "startMs": 0,
            "volume": 0.12,
            "loop": true
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.68,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.12,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.68,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.12,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.68,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.12,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_nipple.fast": {
        "tracks": [
          {
            "source": "fx.collected.oral.loop",
            "startMs": 0,
            "volume": 0.16,
            "loop": true
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.75,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.16,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.75,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.16,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.75,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.16,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_nipple.climax": {
        "tracks": [
          {
            "source": "fx.collected.oral.loop",
            "startMs": 0,
            "volume": 0.12,
            "lengthMs": 2000
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.78,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.12,
              "lengthMs": 2000
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.78,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.12,
              "lengthMs": 2000
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.78,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.12,
              "lengthMs": 2000
            }
          ]
        }
      },
      "sex.act.sleep_lick.slow": {
        "tracks": [
          {
            "source": "fx.collected.oral.loop",
            "startMs": 0,
            "volume": 0.16,
            "loop": true
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.7,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.16,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.7,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.16,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.7,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.16,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_lick.normal": {
        "tracks": [
          {
            "source": "fx.collected.oral.loop",
            "startMs": 0,
            "volume": 0.2,
            "loop": true
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.76,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.2,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.76,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.2,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.76,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.2,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_lick.fast": {
        "tracks": [
          {
            "source": "fx.collected.oral.loop",
            "startMs": 0,
            "volume": 0.24,
            "loop": true
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.82,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.24,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.82,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.24,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.82,
              "loop": true
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.24,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_lick.climax": {
        "tracks": [
          {
            "source": "fx.collected.oral.loop",
            "startMs": 0,
            "volume": 0.18,
            "lengthMs": 2500
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.85,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.18,
              "lengthMs": 2500
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.85,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.18,
              "lengthMs": 2500
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.85,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.oral.loop",
              "startMs": 0,
              "volume": 0.18,
              "lengthMs": 2500
            }
          ]
        }
      },
      "sex.act.sleep_mouth.slow": {
        "tracks": [
          {
            "source": "fx.collected.oral.loop",
            "startMs": 0,
            "volume": 0.18,
            "loop": true
          }
        ]
      },
      "sex.act.sleep_mouth.normal": {
        "tracks": [
          {
            "source": "fx.collected.oral.loop",
            "startMs": 0,
            "volume": 0.22,
            "loop": true
          }
        ]
      },
      "sex.act.sleep_mouth.fast": {
        "tracks": [
          {
            "source": "fx.collected.oral.loop",
            "startMs": 0,
            "volume": 0.26,
            "loop": true
          }
        ]
      },
      "sex.act.sleep_mouth.climax": {
        "tracks": [
          {
            "source": "fx.collected.oral.loop",
            "startMs": 0,
            "volume": 0.18,
            "lengthMs": 2500
          }
        ]
      },
      "sex.act.sleep_touch": {
        "tracks": [],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.6,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.6,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.6,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_touch.fast": {
        "tracks": [],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.68,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.68,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.68,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_touch.climax": {
        "tracks": [],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.75,
              "lengthMs": 2500
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.75,
              "lengthMs": 2500
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.75,
              "lengthMs": 2500
            }
          ]
        }
      },
      "sex.act.sleep_breasts": {
        "tracks": [
          {
            "source": "fx.collected.breasts.loop",
            "startMs": 0,
            "volume": 0.24,
            "loop": true
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.58,
              "loop": true
            },
            {
              "source": "fx.collected.breasts.loop",
              "startMs": 0,
              "volume": 0.24,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.58,
              "loop": true
            },
            {
              "source": "fx.collected.breasts.loop",
              "startMs": 0,
              "volume": 0.24,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.58,
              "loop": true
            },
            {
              "source": "fx.collected.breasts.loop",
              "startMs": 0,
              "volume": 0.24,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_breasts.fast": {
        "tracks": [
          {
            "source": "fx.collected.breasts.loop",
            "startMs": 0,
            "volume": 0.28,
            "rate": 1.15,
            "loop": true
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.65,
              "loop": true
            },
            {
              "source": "fx.collected.breasts.loop",
              "startMs": 0,
              "volume": 0.28,
              "rate": 1.15,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.65,
              "loop": true
            },
            {
              "source": "fx.collected.breasts.loop",
              "startMs": 0,
              "volume": 0.28,
              "rate": 1.15,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.65,
              "loop": true
            },
            {
              "source": "fx.collected.breasts.loop",
              "startMs": 0,
              "volume": 0.28,
              "rate": 1.15,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_breasts.climax": {
        "tracks": [
          {
            "source": "fx.collected.breasts.loop",
            "startMs": 0,
            "volume": 0.2,
            "lengthMs": 2500
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.68,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.breasts.loop",
              "startMs": 0,
              "volume": 0.2,
              "lengthMs": 2500
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.68,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.breasts.loop",
              "startMs": 0,
              "volume": 0.2,
              "lengthMs": 2500
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.68,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.breasts.loop",
              "startMs": 0,
              "volume": 0.2,
              "lengthMs": 2500
            }
          ]
        }
      },
      "sex.act.sleep_finger.slow": {
        "tracks": [
          {
            "source": "fx.collected.wet.slow",
            "startMs": 0,
            "volume": 0.12,
            "loop": true
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.7,
              "loop": true
            },
            {
              "source": "fx.collected.wet.slow",
              "startMs": 0,
              "volume": 0.12,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.7,
              "loop": true
            },
            {
              "source": "fx.collected.wet.slow",
              "startMs": 0,
              "volume": 0.12,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.7,
              "loop": true
            },
            {
              "source": "fx.collected.wet.slow",
              "startMs": 0,
              "volume": 0.12,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_finger.normal": {
        "tracks": [
          {
            "source": "fx.collected.wet.normal",
            "startMs": 0,
            "volume": 0.16,
            "loop": true
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.76,
              "loop": true
            },
            {
              "source": "fx.collected.wet.normal",
              "startMs": 0,
              "volume": 0.16,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.76,
              "loop": true
            },
            {
              "source": "fx.collected.wet.normal",
              "startMs": 0,
              "volume": 0.16,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.76,
              "loop": true
            },
            {
              "source": "fx.collected.wet.normal",
              "startMs": 0,
              "volume": 0.16,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_finger.fast": {
        "tracks": [
          {
            "source": "fx.collected.wet.fast",
            "startMs": 0,
            "volume": 0.2,
            "loop": true
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.82,
              "loop": true
            },
            {
              "source": "fx.collected.wet.fast",
              "startMs": 0,
              "volume": 0.2,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.82,
              "loop": true
            },
            {
              "source": "fx.collected.wet.fast",
              "startMs": 0,
              "volume": 0.2,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.82,
              "loop": true
            },
            {
              "source": "fx.collected.wet.fast",
              "startMs": 0,
              "volume": 0.2,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_finger.climax": {
        "tracks": [
          {
            "source": "fx.collected.wet.slow",
            "startMs": 0,
            "volume": 0.16,
            "lengthMs": 2500
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.85,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.wet.slow",
              "startMs": 0,
              "volume": 0.16,
              "lengthMs": 2500
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.85,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.wet.slow",
              "startMs": 0,
              "volume": 0.16,
              "lengthMs": 2500
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.85,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.wet.slow",
              "startMs": 0,
              "volume": 0.16,
              "lengthMs": 2500
            }
          ]
        }
      },
      "sex.act.sleep_solo": {
        "tracks": [
          {
            "source": "fx.collected.hand.normal",
            "startMs": 0,
            "volume": 0.18,
            "loop": true
          }
        ]
      },
      "sex.act.sleep_solo.fast": {
        "tracks": [
          {
            "source": "fx.collected.hand.fast",
            "startMs": 0,
            "volume": 0.22,
            "loop": true
          }
        ]
      },
      "sex.act.sleep_solo.climax": {
        "tracks": []
      },
      "sex.act.sleep_hand": {
        "tracks": [
          {
            "source": "fx.collected.hand.normal",
            "startMs": 0,
            "volume": 0.2,
            "loop": true
          }
        ]
      },
      "sex.act.sleep_hand.fast": {
        "tracks": [
          {
            "source": "fx.collected.hand.fast",
            "startMs": 0,
            "volume": 0.24,
            "loop": true
          }
        ]
      },
      "sex.act.sleep_hand.climax": {
        "tracks": []
      },
      "sex.act.sleep_hair": {
        "tracks": [
          {
            "source": "fx.collected.hand.normal",
            "startMs": 0,
            "volume": 0.12,
            "loop": true
          }
        ]
      },
      "sex.act.sleep_hair.fast": {
        "tracks": [
          {
            "source": "fx.collected.hand.fast",
            "startMs": 0,
            "volume": 0.16,
            "loop": true
          }
        ]
      },
      "sex.act.sleep_hair.climax": {
        "tracks": []
      },
      "sex.act.sleep_feet": {
        "tracks": [
          {
            "source": "fx.collected.hand.normal",
            "startMs": 0,
            "volume": 0.18,
            "loop": true
          }
        ]
      },
      "sex.act.sleep_feet.fast": {
        "tracks": [
          {
            "source": "fx.collected.hand.fast",
            "startMs": 0,
            "volume": 0.22,
            "loop": true
          }
        ]
      },
      "sex.act.sleep_feet.climax": {
        "tracks": []
      },
      "sex.act.sleep_thighs": {
        "tracks": [
          {
            "source": "fx.collected.hand.normal",
            "startMs": 0,
            "volume": 0.18,
            "loop": true
          },
          {
            "source": "fx.collected.wet.slow",
            "startMs": 0,
            "volume": 0.1,
            "loop": true
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.62,
              "loop": true
            },
            {
              "source": "fx.collected.hand.normal",
              "startMs": 0,
              "volume": 0.18,
              "loop": true
            },
            {
              "source": "fx.collected.wet.slow",
              "startMs": 0,
              "volume": 0.1,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.62,
              "loop": true
            },
            {
              "source": "fx.collected.hand.normal",
              "startMs": 0,
              "volume": 0.18,
              "loop": true
            },
            {
              "source": "fx.collected.wet.slow",
              "startMs": 0,
              "volume": 0.1,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.62,
              "loop": true
            },
            {
              "source": "fx.collected.hand.normal",
              "startMs": 0,
              "volume": 0.18,
              "loop": true
            },
            {
              "source": "fx.collected.wet.slow",
              "startMs": 0,
              "volume": 0.1,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_thighs.fast": {
        "tracks": [
          {
            "source": "fx.collected.hand.fast",
            "startMs": 0,
            "volume": 0.22,
            "loop": true
          },
          {
            "source": "fx.collected.wet.normal",
            "startMs": 0,
            "volume": 0.14,
            "loop": true
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.7,
              "loop": true
            },
            {
              "source": "fx.collected.hand.fast",
              "startMs": 0,
              "volume": 0.22,
              "loop": true
            },
            {
              "source": "fx.collected.wet.normal",
              "startMs": 0,
              "volume": 0.14,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.7,
              "loop": true
            },
            {
              "source": "fx.collected.hand.fast",
              "startMs": 0,
              "volume": 0.22,
              "loop": true
            },
            {
              "source": "fx.collected.wet.normal",
              "startMs": 0,
              "volume": 0.14,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.7,
              "loop": true
            },
            {
              "source": "fx.collected.hand.fast",
              "startMs": 0,
              "volume": 0.22,
              "loop": true
            },
            {
              "source": "fx.collected.wet.normal",
              "startMs": 0,
              "volume": 0.14,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_thighs.climax": {
        "tracks": [
          {
            "source": "fx.collected.wet.slow",
            "startMs": 0,
            "volume": 0.14,
            "lengthMs": 2500
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.75,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.wet.slow",
              "startMs": 0,
              "volume": 0.14,
              "lengthMs": 2500
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.75,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.wet.slow",
              "startMs": 0,
              "volume": 0.14,
              "lengthMs": 2500
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.75,
              "lengthMs": 2500
            },
            {
              "source": "fx.collected.wet.slow",
              "startMs": 0,
              "volume": 0.14,
              "lengthMs": 2500
            }
          ]
        }
      },
      "sex.act.sleep_butt": {
        "tracks": [
          {
            "source": "fx.collected.hand.normal",
            "startMs": 0,
            "volume": 0.2,
            "loop": true
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.58,
              "loop": true
            },
            {
              "source": "fx.collected.hand.normal",
              "startMs": 0,
              "volume": 0.2,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.58,
              "loop": true
            },
            {
              "source": "fx.collected.hand.normal",
              "startMs": 0,
              "volume": 0.2,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.58,
              "loop": true
            },
            {
              "source": "fx.collected.hand.normal",
              "startMs": 0,
              "volume": 0.2,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_butt.fast": {
        "tracks": [
          {
            "source": "fx.collected.hand.fast",
            "startMs": 0,
            "volume": 0.24,
            "loop": true
          }
        ],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.65,
              "loop": true
            },
            {
              "source": "fx.collected.hand.fast",
              "startMs": 0,
              "volume": 0.24,
              "loop": true
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.65,
              "loop": true
            },
            {
              "source": "fx.collected.hand.fast",
              "startMs": 0,
              "volume": 0.24,
              "loop": true
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.65,
              "loop": true
            },
            {
              "source": "fx.collected.hand.fast",
              "startMs": 0,
              "volume": 0.24,
              "loop": true
            }
          ]
        }
      },
      "sex.act.sleep_butt.climax": {
        "tracks": [],
        "voices": {
          "gentle": [
            {
              "source": "vo.cv09.touch.soft",
              "startMs": 0,
              "volume": 0.68,
              "lengthMs": 2500
            }
          ],
          "proud": [
            {
              "source": "vo.cv07.touch.soft",
              "startMs": 0,
              "volume": 0.68,
              "lengthMs": 2500
            }
          ],
          "aloof": [
            {
              "source": "vo.cv10.touch.soft",
              "startMs": 0,
              "volume": 0.68,
              "lengthMs": 2500
            }
          ]
        }
      }
    },
    "events": {
      "visit": {
        "title": "문틈의 불빛",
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
                "when": "maehwa:replay_scene() == 'night_visit.visit' and game.era == 'present' and maehwa:is_adult_heroine()",
                "next": "replay_setup"
              },
              {
                "when": "night_visit:eligible() and time.hour < 2 and time.day == game.free_day + 1",
                "next": "ask"
              },
              {
                "next": "finish"
              }
            ]
          },
          "replay_setup": {
            "effects": [
              "game.free = 'present'",
              "fall_asleep(heroine)",
              "sleep_hold(heroine, 200000)",
              "heroine.sleep_depth = 100",
              "girl.affection = 70",
              "sleep_pose(heroine, maehwa:replay_variant())"
            ],
            "next": "threshold"
          },
          "ask": {
            "text": "night_visit.ask",
            "choices": [
              {
                "id": "enter",
                "label": "night_visit.enter",
                "next": "threshold"
              },
              {
                "id": "pass",
                "label": "night_visit.pass",
                "effects": [
                  "night_visit:mark_tease_if_due()"
                ],
                "next": "finish"
              }
            ]
          },
          "threshold": {
            "effects": [
              "night_visit:roll_mood()"
            ],
            "branch": [
              {
                "when": "night_visit:eligible()",
                "next": "inside"
              },
              {
                "next": "finish"
              }
            ]
          },
          "inside": {
            "effects": [
              "move(actor, her_room)",
              "night_visit:visit_outfit(game.night_visit_pose)",
              "game.night_visit_climaxes = 0",
              "maehwa:replay_unlock('night_visit.visit', game.night_visit_pose)"
            ],
            "text": "night_visit.inside",
            "choices": [
              {
                "id": "stroke_hair",
                "label": "night_visit.stroke_hair",
                "effects": [
                  "night_visit:mark_tease_if_due()",
                  "game.night_visit_mood = 'none'"
                ],
                "next": "stroke_hair"
              },
              {
                "id": "lift_blanket",
                "label": "night_visit.lift_blanket",
                "next": "lift_blanket"
              }
            ]
          },
          "stroke_hair": {
            "next": "return_home"
          },
          "lift_blanket": {
            "text": "night_visit.lift",
            "effects": [
              "game.night_visit_woke = false",
              "game.night_visit_awake = false",
              "game.night_visit_done = []",
              "game.night_visit_post_n = 0",
              "game.night_visit_mouth = false",
              "game.night_visit_total += 1",
              "game.sex_who = 'night_visit'",
              "game.dev_visible = 'on'",
              "night_visit:sleep_start_idle(actor, girl)"
            ],
            "end": true
          },
          "return_home": {
            "effects": [
              "night_visit:visit_outfit('none')",
              "move(actor, living)"
            ],
            "next": "finish"
          },
          "finish": {
            "end": true
          }
        }
      },
      "after": {
        "title": "문틈의 불빛 — 그 뒤",
        "once": false,
        "trigger": {
          "code": "night_visit:sex.ended"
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
                "when": "game.night_visit_awake",
                "next": "linger_check"
              },
              {
                "when": "game.night_visit_woke and girl.affection < 60",
                "next": "woke_cold"
              },
              {
                "when": "game.night_visit_woke",
                "next": "woke"
              },
              {
                "next": "linger_check"
              }
            ]
          },
          "linger_check": {
            "branch": [
              {
                "when": "cum_on(girl) or game.night_visit_mouth",
                "next": "linger"
              },
              {
                "next": "leave"
              }
            ]
          },
          "linger": {
            "text": "night_visit.post.linger",
            "next": "linger_menu"
          },
          "linger_menu": {
            "choices": [
              {
                "id": "forehead",
                "label": "night_visit.post.label.forehead",
                "visible": "cum_on(girl, 'face') and not has(game.night_visit_done, 'forehead')",
                "effects": [
                  "clean(girl, 'face')",
                  "game.night_visit_done += 'forehead'",
                  "game.night_visit_post_n += 1"
                ],
                "minutes": 1,
                "next": "post_forehead"
              },
              {
                "id": "lips",
                "label": "night_visit.post.label.lips",
                "visible": "cum_on(girl, 'face') and not has(game.night_visit_done, 'lips')",
                "effects": [
                  "clean(girl, 'face')",
                  "game.night_visit_done += 'lips'",
                  "game.night_visit_post_n += 1",
                  "maehwa:dev_add('mouth', 1)"
                ],
                "minutes": 1,
                "next": "post_lips"
              },
              {
                "id": "hairwipe",
                "label": "night_visit.post.label.hairwipe",
                "visible": "cum_on(girl, 'face') and not has(game.night_visit_done, 'hairwipe')",
                "effects": [
                  "clean(girl, 'face')",
                  "game.night_visit_done += 'hairwipe'",
                  "game.night_visit_post_n += 1"
                ],
                "minutes": 1,
                "next": "post_hairwipe"
              },
              {
                "id": "breasts",
                "label": "night_visit.post.label.breasts",
                "visible": "cum_on(girl, 'breasts') and exposed(girl, 'breasts') and not has(game.night_visit_done, 'breasts')",
                "effects": [
                  "clean(girl, 'breasts')",
                  "game.night_visit_done += 'breasts'",
                  "game.night_visit_post_n += 1",
                  "maehwa:dev_add('chest', 1)"
                ],
                "minutes": 1,
                "next": "post_breasts"
              },
              {
                "id": "stomach",
                "label": "night_visit.post.label.stomach",
                "visible": "cum_on(girl, 'stomach') and undress_stage(girl, 'top') >= 1 and not has(game.night_visit_done, 'stomach')",
                "effects": [
                  "clean(girl, 'stomach')",
                  "game.night_visit_done += 'stomach'",
                  "game.night_visit_post_n += 1"
                ],
                "minutes": 1,
                "next": "post_stomach"
              },
              {
                "id": "back",
                "label": "night_visit.post.label.back",
                "visible": "cum_on(girl, 'back') and undress_stage(girl, 'top') >= 1 and not has(game.night_visit_done, 'back')",
                "effects": [
                  "clean(girl, 'back')",
                  "game.night_visit_done += 'back'",
                  "game.night_visit_post_n += 1"
                ],
                "minutes": 1,
                "next": "post_back"
              },
              {
                "id": "thighs",
                "label": "night_visit.post.label.thighs",
                "visible": "cum_on(girl, 'thighs') and undress_stage(girl, 'bottom') >= 1 and not has(game.night_visit_done, 'thighs')",
                "effects": [
                  "clean(girl, 'thighs')",
                  "game.night_visit_done += 'thighs'",
                  "game.night_visit_post_n += 1"
                ],
                "minutes": 1,
                "next": "post_thighs"
              },
              {
                "id": "ass",
                "label": "night_visit.post.label.ass",
                "visible": "cum_on(girl, 'ass') and exposed(girl, 'ass') and not has(game.night_visit_done, 'ass')",
                "effects": [
                  "clean(girl, 'ass')",
                  "game.night_visit_done += 'ass'",
                  "game.night_visit_post_n += 1",
                  "maehwa:dev_add('ass', 1)"
                ],
                "minutes": 1,
                "next": "post_ass"
              },
              {
                "id": "push",
                "label": "night_visit.post.label.push",
                "visible": "cum_on(girl, 'pussy') and exposed(girl, 'crotch') and not has(game.night_visit_done, 'push')",
                "effects": [
                  "clean(girl, 'pussy')",
                  "game.night_visit_done += 'push'",
                  "game.night_visit_post_n += 1",
                  "maehwa:dev_add('vagina', 1)",
                  "maehwa:dev_add('clit', 1)"
                ],
                "minutes": 1,
                "next": "post_push"
              },
              {
                "id": "press",
                "label": "night_visit.post.label.press",
                "visible": "cum_on(girl, 'pussy') and not exposed(girl, 'crotch') and not has(game.night_visit_done, 'press')",
                "effects": [
                  "clean(girl, 'pussy')",
                  "game.night_visit_done += 'press'",
                  "game.night_visit_post_n += 1",
                  "maehwa:dev_add('clit', 1)"
                ],
                "minutes": 1,
                "next": "post_press"
              },
              {
                "id": "grip",
                "label": "night_visit.post.label.grip",
                "visible": "cum_on(girl, 'hands') and not has(game.night_visit_done, 'grip')",
                "effects": [
                  "clean(girl, 'hands')",
                  "game.night_visit_done += 'grip'",
                  "game.night_visit_post_n += 1"
                ],
                "minutes": 1,
                "next": "post_grip"
              },
              {
                "id": "fingertip",
                "label": "night_visit.post.label.fingertip",
                "visible": "cum_on(girl, 'hands') and not has(game.night_visit_done, 'fingertip')",
                "effects": [
                  "clean(girl, 'hands')",
                  "game.night_visit_done += 'fingertip'",
                  "game.night_visit_post_n += 1",
                  "cum_mark(girl, 'face')"
                ],
                "minutes": 1,
                "next": "post_fingertip"
              },
              {
                "id": "toes",
                "label": "night_visit.post.label.toes",
                "visible": "cum_on(girl, 'feet') and not has(game.night_visit_done, 'toes')",
                "effects": [
                  "clean(girl, 'feet')",
                  "game.night_visit_done += 'toes'",
                  "game.night_visit_post_n += 1"
                ],
                "minutes": 1,
                "next": "post_toes"
              },
              {
                "id": "mouth",
                "label": "night_visit.post.label.mouth",
                "visible": "game.night_visit_mouth and not has(game.night_visit_done, 'mouth')",
                "effects": [
                  "game.night_visit_mouth = false",
                  "game.night_visit_done += 'mouth'",
                  "game.night_visit_post_n += 1",
                  "maehwa:dev_add('mouth', 1)"
                ],
                "minutes": 1,
                "next": "post_mouth"
              },
              {
                "id": "leave",
                "label": "night_visit.post.label.leave",
                "next": "leave"
              }
            ]
          },
          "post_forehead": {
            "text": "night_visit.post.forehead",
            "next": "linger_menu"
          },
          "post_lips": {
            "text": "night_visit.post.lips",
            "next": "linger_menu"
          },
          "post_hairwipe": {
            "text": "night_visit.post.hairwipe",
            "next": "linger_menu"
          },
          "post_breasts": {
            "text": "night_visit.post.breasts",
            "next": "linger_menu"
          },
          "post_stomach": {
            "text": "night_visit.post.stomach",
            "next": "linger_menu"
          },
          "post_back": {
            "text": "night_visit.post.back",
            "next": "linger_menu"
          },
          "post_thighs": {
            "text": "night_visit.post.thighs",
            "next": "linger_menu"
          },
          "post_ass": {
            "text": "night_visit.post.ass",
            "next": "linger_menu"
          },
          "post_push": {
            "text": "night_visit.post.push",
            "next": "linger_menu"
          },
          "post_press": {
            "text": "night_visit.post.press",
            "next": "linger_menu"
          },
          "post_grip": {
            "text": "night_visit.post.grip",
            "next": "linger_menu"
          },
          "post_fingertip": {
            "text": "night_visit.post.fingertip",
            "next": "linger_menu"
          },
          "post_toes": {
            "text": "night_visit.post.toes",
            "next": "linger_menu"
          },
          "post_mouth": {
            "text": "night_visit.post.mouth",
            "next": "linger_menu"
          },
          "leave": {
            "branch": [
              {
                "when": "game.night_visit_awake",
                "next": "awake_end"
              },
              {
                "next": "quiet"
              }
            ]
          },
          "quiet": {
            "text": "night_visit.after.quiet",
            "effects": [
              "dress(girl, 'top')",
              "dress(girl, 'bottom')",
              "clean(girl)",
              "game.night_visit_morning = 'quiet'"
            ],
            "next": "return_home"
          },
          "woke": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "night_visit_after_woke",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('sleep')}, sitting, on bed, pillow, blanket, blush, embarrassed, shy, looking at viewer, clutching clothes, bedroom, night, dim lighting, moonlight, indoors",
                "anima": "solo, 1girl, Inside a dimly lit modern bedroom at night lit by faint moonlight through the curtains. {fn.heroine_girl()} sits up quietly awake on her bed, cheeks deeply flushed in shy embarrassment, glancing softly at the viewer with bashful eyes as she pulls her {fn.heroine_outfit('sleep')} together across her chest."
              },
              "negative": {
                "illustrious": "closed eyes, sleeping, lying, wide-eyed",
                "anima": "closed eyes, sleeping, lying, wide-eyed, startled"
              }
            },
            "text": "night_visit.after.woke",
            "effects": [
              "game.night_visit_morning = 'woke'"
            ],
            "next": "woke_leave"
          },
          "awake_end": {
            "text": "night_visit.after.awake_end",
            "effects": [
              "dress(girl, 'top')",
              "dress(girl, 'bottom')",
              "clean(girl)",
              "game.night_visit_awake = false",
              "game.night_visit_morning = 'awake'"
            ],
            "next": "return_home"
          },
          "woke_cold": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "night_visit_after_woke_cold",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('sleep')}, sitting, on bed, pillow, blanket, glaring, serious, expressionless, looking at viewer, clutching clothes, bedroom, night, dim lighting, moonlight, indoors",
                "anima": "solo, 1girl, Inside a dimly lit modern bedroom at night lit by pale moonlight through the curtains. {fn.heroine_girl()} sits up wide awake on her bed with cold, sharp eyes looking directly at the viewer, calmly pulling the collar of her {fn.heroine_outfit('sleep')} neatly closed over her chest with a chilly, closed-off expression."
              },
              "negative": {
                "illustrious": "closed eyes, sleeping, lying, smile",
                "anima": "closed eyes, sleeping, lying, smile"
              }
            },
            "text": "night_visit.after.woke_cold",
            "effects": [
              "girl.trust -= 30",
              "game.ch6_child_knows = true",
              "game.night_visit_morning = 'woke_cold'"
            ],
            "next": "woke_cold_leave"
          },
          "woke_cold_leave": {
            "cast": "none",
            "effects": [
              "move(actor, living)"
            ],
            "text": "night_visit.after.woke_cold_leave",
            "next": "return_home"
          },
          "woke_leave": {
            "cast": "none",
            "effects": [
              "move(actor, living)"
            ],
            "text": "night_visit.after.woke_leave",
            "next": "return_home"
          },
          "return_home": {
            "effects": [
              "night_visit:visit_outfit('none')",
              "move(actor, living)",
              "game.sex_who = 'none'",
              "game.dev_visible = 'auto'",
              "game.night_visit_woke = false",
              "game.night_visit_awake = false",
              "game.night_visit_act = 'none'",
              "game.night_visit_done = []",
              "game.night_visit_post_n = 0",
              "game.night_visit_mouth = false"
            ],
            "end": true
          }
        }
      },
      "morning": {
        "title": "이튿날 아침",
        "once": false,
        "trigger": {
          "code": "maehwa:day_end_morning.register"
        },
        "roles": {
          "girl": {
            "character": "heroine"
          }
        },
        "start": "wake",
        "nodes": {
          "wake": {
            "effects": [
              {
                "when": "heroine.asleep",
                "do": [
                  "wake_up(heroine)"
                ]
              },
              "dress(girl, 'top')",
              "dress(girl, 'bottom')",
              "move(actor, living)",
              "move(heroine, living)"
            ],
            "minutes": "(((game.free_day + 1 - time.day) * 24 + (7 - time.hour)) * 60) + (30 - time.minute)",
            "branch": [
              {
                "when": "game.night_visit_morning == 'woke_cold'",
                "next": "m_woke_cold"
              },
              {
                "when": "game.night_visit_morning == 'woke'",
                "next": "m_woke"
              },
              {
                "when": "game.night_visit_morning == 'tease' or (game.night_visit_morning == 'none' and night_visit:longing_due())",
                "next": "m_tease"
              },
              {
                "when": "game.night_visit_morning == 'awake' and game.night_visit_climaxes >= 2 and girl.heroine_type == 'aloof'",
                "next": "m_awake_climax2_aloof"
              },
              {
                "when": "game.night_visit_morning == 'awake' and game.night_visit_climaxes >= 2",
                "next": "m_awake_climax2"
              },
              {
                "when": "game.night_visit_morning == 'awake'",
                "next": "m_awake"
              },
              {
                "next": "m_quiet"
              }
            ]
          },
          "m_tease": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "night_visit_morning_tease",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('auto', 'auto')}, sitting, table, cup, light blush, glancing, sidelong glance, living room, morning, sunlight, window, indoors",
                "anima": "A bright morning living room with soft sunlight through the window. Only one girl, {fn.heroine_girl()} wearing {fn.heroine_outfit('auto', 'auto')}, sits at the dining table holding a warm cup, casting a subtle sidelong glance with a faint blush and a slightly restless, expectant expression."
              },
              "negative": "2girls, multiple girls, two people, duplicate, clone, twin, mirror, reflection, split view"
            },
            "text": "night_visit.morning.tease",
            "effects": [
              "game.night_visit_morning = 'none'",
              "game.night_visit_tease_day = time.day"
            ],
            "end": true
          },
          "m_quiet": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "night_visit_morning_quiet",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('auto', 'auto')}, sitting, table, cup, holding cup, light blush, head tilt, looking away, living room, morning, sunlight, window, indoors",
                "anima": "A bright quiet morning living room with soft sunlight streaming through the window. Only one girl, {fn.heroine_girl()} wearing {fn.heroine_outfit('auto', 'auto')}, sits alone at the dining table holding a warm cup with both hands, looking slightly dazed and faintly blushing as she tilts her head in quiet wonder."
              },
              "negative": "2girls, multiple girls, two people, duplicate, clone, twin, mirror, reflection, split view"
            },
            "text": "night_visit.morning.quiet",
            "effects": [
              "game.night_visit_morning = 'none'"
            ],
            "end": true
          },
          "m_awake_climax2_aloof": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "night_visit_morning_awake_c2_aloof",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('auto', 'auto')}, standing, (full-face blush:1.25), red face, looking away, expressionless, living room, morning, sunlight, doorway, indoors",
                "anima": "A bright morning living room with soft sunlight streaming through the window. Only one girl, {fn.heroine_girl()} wearing {fn.heroine_outfit('auto', 'auto')}, stands alone by the doorway trying to keep her usual cool composed expression, yet (full-face blush:1.25) her cheeks and ears are deeply flushed as she stiffly averts her eyes."
              },
              "negative": "2girls, multiple girls, two people, duplicate, clone, twin, mirror, reflection, split view"
            },
            "text": "night_visit.morning.awake",
            "effects": [
              "game.night_visit_morning = 'none'"
            ],
            "end": true
          },
          "m_awake_climax2": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "night_visit_morning_awake_c2",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('auto', 'auto')}, upper body, standing, full-face blush, sweatdrop, flustered, embarrassed, wide eyes, looking away, living room, morning, sunlight, doorway, indoors",
                "anima": "Medium shot in a bright morning living room with warm sunlight streaming through the window. Only one girl, {fn.heroine_girl()} wearing {fn.heroine_outfit('auto', 'auto')}, stands alone near the doorway frozen in place with a deep blush across her cheeks and ears, eyes wide and flustered in sudden embarrassment, clutching her sleeve and glancing aside."
              },
              "negative": "2girls, multiple girls, two people, duplicate, clone, twin, mirror, reflection, split view"
            },
            "text": "night_visit.morning.awake",
            "effects": [
              "game.night_visit_morning = 'none'"
            ],
            "end": true
          },
          "m_awake": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "night_visit_morning_awake",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('auto', 'auto')}, standing, full-face blush, embarrassed, looking away, fidgeting, living room, morning, sunlight, window, indoors",
                "anima": "A bright morning living room with warm sunlight pouring through the window. Only one girl, {fn.heroine_girl()} wearing {fn.heroine_outfit('auto', 'auto')}, stands alone awkwardly near the dining table with a warm blush across her cheeks and ears, avoiding eye contact and looking deeply flustered and embarrassed."
              },
              "negative": "2girls, multiple girls, two people, duplicate, clone, twin, mirror, reflection, split view"
            },
            "text": "night_visit.morning.awake",
            "effects": [
              "game.night_visit_morning = 'none'"
            ],
            "end": true
          },
          "m_woke": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "night_visit_morning_woke",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('auto', 'auto')}, standing, blush, embarrassed, looking down, shy, living room, morning, sunlight, window, indoors",
                "anima": "A quiet morning living room bathed in gentle sunlight. Only one girl, {fn.heroine_girl()} wearing {fn.heroine_outfit('auto', 'auto')}, stands alone near the table with flushed cheeks, lowering her gaze shyly and nervously gripping her sleeve."
              },
              "negative": "2girls, multiple girls, two people, duplicate, clone, twin, mirror, reflection, split view"
            },
            "text": "night_visit.morning.woke",
            "effects": [
              "game.night_visit_morning = 'none'"
            ],
            "end": true
          },
          "m_woke_cold": {
            "cast": "girl",
            "speaker": "girl",
            "image": {
              "as": "scene",
              "name": "night_visit_morning_woke_cold",
              "prompt": {
                "illustrious": "solo, 1girl, {fn.heroine_girl()}, {fn.heroine_outfit('auto', 'auto')}, standing, bag, looking away, expressionless, serious, doorway, indoors, morning",
                "anima": "A chilly quiet apartment entryway in pale morning light. Only one girl, {fn.heroine_girl()} wearing {fn.heroine_outfit('auto', 'auto')}, holds her bag strap tightly alone by the front door, turning her face coldly away without looking back, her expression distant and closed off."
              },
              "negative": "2girls, multiple girls, two people, duplicate, clone, twin, mirror, reflection, split view"
            },
            "text": "night_visit.morning.woke_cold",
            "effects": [
              "game.night_visit_morning = 'none'"
            ],
            "end": true
          }
        }
      }
    }
  },
  "lines": {
    "night_visit.butt.start": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "둥근 엉덩이 골에 끝을 갖다 대자 숨을 삼키는 기척과 함께 살결이 순간 움찔 굳었다. 눈을 꼭 감고 있었지만, 잠든 사람의 반응은 아니었다."
        },
        {
          "id": "v1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'side') and not exposed(her, 'ass'))",
          "text": "모로 누운 {her.name}의 등 뒤로 바짝 붙어 잠옷 바지 위로 둥근 엉덩이 골에 허리를 밀착시켰다."
        },
        {
          "id": "v2",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'side' or sleep_pose(her) == 'prone') and exposed(her, 'ass'))",
          "text": "드러난 하얀 엉덩이 양쪽 살 사이로 뜨거운 것을 조심스레 끼워 넣었다. 매끄럽고 탄력 있는 맨살이 양옆을 감쌌다."
        },
        {
          "id": "p1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'prone'))",
          "text": "엎드려 잠든 {her.name}의 다리 양옆으로 무릎을 짚고 올라가, 둥글게 솟은 엉덩이 골에 천천히 허리를 내렸다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('ass') >= 3)",
          "priority": 3,
          "text": "베개를 안고 잠든 {her.name}의 둥근 엉덩이 골에 허리를 내리자마자 살결이 작게 움찔했다. 닿는 온기만으로 뒤쪽이 부드럽게 떨렸다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('ass') >= 3)",
          "priority": 3,
          "text": "탄력 있는 엉덩이 골에 밀착하자 잠든 {her.name}의 허리가 작게 움찔했다. 평소엔 어림도 없을 자리가 온기만으로 부드럽게 반응했다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('ass') >= 3)",
          "priority": 3,
          "text": "고요히 잠든 {her.name}의 둥근 곡선에 허리를 대자마자 뒤쪽 살결이 미세하게 오므라들었다 풀렸다. 차분한 뒷모습과 달리 열기가 뜨거웠다."
        },
        {
          "id": "dv3_a",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and maehwa:dev_level('ass') >= 3)",
          "priority": 4,
          "text": "끝이 엉덩이 골에 닿는 순간 {her.name}의 허리가 파르르 떨렸다. 뒤쪽 살결에 힘이 바짝 들어갔다 천천히 풀렸다."
        }
      ]
    },
    "night_visit.butt.keep": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "골을 따라 위아래로 비빌 때마다 엉덩이 살이 미세하게 움찔했다. 깨어 있으면서도 피하지 않고 받아내고 있었다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "양쪽 살을 모아 천천히 움직이자 {her.name}의 허리가 작게 떨렸다. 베개에 묻힌 얼굴 쪽에서 얕은 숨소리가 새어 나왔다."
        },
        {
          "id": "ag2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "둥근 살이 맞닿아 쓸릴 때마다 {her.name}의 귓불이 붉어졌다. 소리가 새어 나갈까 봐 숨을 죽이며 몸을 맡기고 있었다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "천천히 골을 따라 미끄러지자 {her.name}의 등이 숨결에 맞춰 작게 오르내렸다. 눈을 꼭 감은 채 부끄러움을 삼키고 있었다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "{her.name}의 엉덩이와 허리에 힘이 바짝 들어가 딱딱하게 굳었다. 베개에 턱을 괴듯 힘을 주고 숨만 참고 있었다."
        },
        {
          "id": "ap2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "손으로 양쪽 살을 모아 쥐자 {her.name}의 어깨가 뻣뻣하게 올라갔다. 주먹을 쥔 채 끝까지 잠든 척 버티고 있었다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "젖은 끝이 골을 따라 문지를 때마다 {her.name}의 뒷목이 붉게 달아올랐다. 코로 거친 숨을 뱉으며 미동도 하지 않았다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "{her.name}의 호흡은 여전히 고요했다. 하지만 내 손바닥에 닿은 엉덩이 피부가 눈에 띄게 뜨거워져 있었다."
        },
        {
          "id": "aa2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "골 사이를 천천히 오갈 때마다 안쪽 살이 미세하게 수축했다. {her.name|은} 표정 하나 흐트러지지 않은 채 버티고 있었다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "느린 마찰이 이어지는 동안 {her.name}의 손끝이 시트를 아주 약하게 눌렀다. 그 작은 움직임만 깨어 있음을 전했다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "둥근 골 사이에 끼운 채 천천히 위아래로 허리를 움직였다. 탄력 있고 따뜻한 살이 기분 좋게 감겨 왔다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "양손으로 엉덩이 바깥쪽 살을 안쪽으로 모아 쥐었다. 깊어진 골 사이로 한결 묵직한 압박이 전해졌다."
        },
        {
          "id": "d3",
          "when": "game.sex_who == 'night_visit' and (not exposed(her, 'ass'))",
          "text": "얇은 잠옷 바지 위로 둥근 곡선을 따라 천천히 비볐다. 부드러운 면 너머로 탄력 있는 살결이 그대로 느껴졌다."
        },
        {
          "id": "d4",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'side' or sleep_pose(her) == 'prone') and exposed(her, 'ass'))",
          "text": "드러난 맨살의 깊은 골을 따라 미끄러지듯 오갔다. 투명한 액이 묻어나며 하얀 살 사이가 질척하게 젖어 들었다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{>target}'…누가 밀어…' {her.name|이} 잠결에 어깨를 움츠리며 몸을 비틀었다. 얼른 허리를 떼고 숨을 죽였다."
        },
        {
          "id": "l2",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{her.name}의 손이 뒤쪽을 더듬는 듯 움직여 숨이 멎을 뻔했다. 다행히 이불 끝만 쥐고는 다시 잠잠해졌다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "베개를 끌어안고 잠든 {her.name}의 둥근 엉덩이 골 사이에 끼운 채 천천히 위아래로 움직였다. 부드러운 살이 따뜻하게 감쌌다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "{her.name}의 탄력 있는 엉덩이 양쪽 살을 모아 쥐고 느긋하게 비볐다. 낮엔 어림도 없을 자리가 잠결엔 고스란히 열려 있었다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "고요히 잠든 {her.name}의 둥근 곡선을 따라 천천히 미끄러졌다. 차분한 뒷모습 위로 내 숨소리만 낮게 깔렸다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…누구세요…?' 어깨를 움츠리며 몸을 비틀었다. 얼른 허리를 떼고 숨을 죽였다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…아, 밀지 말라고…' 짜증스럽게 몸을 뒤척여 재빨리 물러났다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…무겁네요…' 낮은 잠꼬대와 함께 어깨가 움직여 즉시 멈췄다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('ass') >= 1 and maehwa:dev_level('ass') < 3)",
          "priority": 2,
          "text": "깊은 골 사이를 천천히 문지르자 순하게 잠든 {her.name}의 둥근 살결이 미세하게 움찔하며 숨결이 얕아졌다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('ass') >= 1 and maehwa:dev_level('ass') < 3)",
          "priority": 2,
          "text": "양쪽 살을 모아 천천히 비비자 잠든 {her.name}의 엉덩이가 손안에서 부드럽게 흔들렸다. 등 쪽 숨결이 조금 뜨거워졌다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('ass') >= 1 and maehwa:dev_level('ass') < 3)",
          "priority": 2,
          "text": "둥근 곡선을 따라 느리게 미끄러지자 하얀 살결 위로 열기가 번졌다. 고요하던 {her.name}의 숨결이 반 박자 얕아졌다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('ass') >= 1 and maehwa:dev_level('ass') < 3)",
          "priority": 4,
          "text": "양쪽 살을 모아 천천히 비비자 {her.name}의 등이 작게 떨렸다. 베개에 묻힌 얼굴 쪽에서 여린 숨이 뚝 끊겼다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('ass') >= 1 and maehwa:dev_level('ass') < 3)",
          "priority": 4,
          "text": "골 사이를 지날 때마다 {her.name}의 엉덩이가 꽉 조여 왔다. 뒷목까지 붉어진 채 숨을 참고 버티고 있었다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('ass') >= 1 and maehwa:dev_level('ass') < 3)",
          "priority": 4,
          "text": "느리게 오가는 마찰만으로 엉덩이 피부가 뜨겁게 달아올랐다. {her.name|은} 표정 없이 시트만 꾹 눌렀다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('ass') == 3)",
          "priority": 3,
          "text": "따뜻한 엉덩이 골을 문지르자 잠든 {her.name}의 허리가 기분 좋은 듯 작게 들썩였다. 베개 너머로 나른하고 얕은 신음이 흘렀다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('ass') == 3)",
          "priority": 3,
          "text": "양쪽 살을 모아 느긋하게 비비자 잠든 {her.name}의 엉덩이가 기분 좋은 듯 내 허리 쪽으로 슬며시 밀려왔다. 낮은 신음이 새어 나왔다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('ass') == 3)",
          "priority": 3,
          "text": "골 사이를 천천히 오가자 차분하던 뒷모습 아래로 나른한 한숨이 흘렀다. 안쪽 살이 기분 좋은 듯 미세하게 떨렸다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('ass') == 3)",
          "priority": 5,
          "text": "젖은 끝이 골 안쪽을 스칠 때마다 {her.name}의 어깨가 파르르 떨렸다. 소리를 삼키느라 베개에 얼굴을 깊게 파묻었다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('ass') == 3)",
          "priority": 5,
          "text": "골 안쪽을 느리게 문지르자 {her.name}의 주먹이 하얗게 굳었다. 거친 콧김만 새어 나오며 끝내 눈을 뜨지 않았다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('ass') == 3)",
          "priority": 5,
          "text": "골 사이로 열기가 번지자 고르던 호흡이 눈에 띄게 가빠졌다. 안쪽 살이 미세하게 수축하며 잘게 떨렸다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('ass') >= 4)",
          "priority": 4,
          "text": "{>target}'…흐응, 오빠… 뒤 좋아요…' 뜨겁게 달아오른 엉덩이 골을 문지르자 잠든 채로 달큰한 잠꼬대가 흘렀다. 둥근 살이 손안에서 잘게 떨리며 스스로 허리를 내밀었다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('ass') >= 4)",
          "priority": 4,
          "text": "{>target}'…흐응, 오빠… 거기 좋아…' 둥근 골 사이를 문지를 때마다 평소엔 절대 부르지 않던 호칭이 잠결에 흘렀다. 기분 좋은 듯 허리를 비비적거렸다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('ass') >= 4)",
          "priority": 4,
          "text": "{>target}'…음, 오빠… 기분 좋아…' 늘 존댓말을 지키던 베개 너머로 나른한 반말이 흘렀다. 하얀 엉덩이가 열기로 물든 채 손안에서 잘게 떨렸다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('ass') >= 4)",
          "priority": 6,
          "text": "{>target}'…아, 뒤…!' 무심결에 짧은 목소리가 베개 너머로 새어 나왔다. 아차 싶어 황급히 숨을 뚝 멈추고 눈을 질끈 감았다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('ass') >= 4)",
          "priority": 6,
          "text": "{>target}'…으읏, 거긴…!' 반사적으로 튀어나온 말끝이 중간에 끊겼다. 곧바로 이를 악물고 베개에 얼굴을 묻은 채 굳었다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('ass') >= 4)",
          "priority": 6,
          "text": "{>target}'…흡, 읏…' 늘 차분하던 입술에서 젖은 신음이 툭 흘렀다. {her.name|은} 스스로 놀란 듯 숨을 삼키고 미동도 없이 굳었다."
        }
      ]
    },
    "night_visit.butt.fast": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "속도를 올려 빠르게 몰아붙이자 둥근 살이 출렁이며 {her.name}의 참던 숨이 짧게 터져 나왔다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "거칠게 허리를 부딪칠 때마다 {her.name}의 목에서 젖은 신음이 새어 나왔다. 베개를 쥔 손끝이 가늘게 떨렸다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "빠른 마찰에 {her.name}의 등이 가쁘게 들썩였다. 붉어진 뺨을 베개에 깊숙이 파묻은 채 눈을 감고 있었다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "양쪽 살을 움켜쥐고 거칠게 몰아붙이자 {her.name}의 허리가 뻣뻣하게 굳었다. 잇새로 숨을 삼키며 끝까지 버텼다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "거친 움직임에 몸이 앞으로 밀리면서도 {her.name|은} 이불을 꽉 쥔 채 고개 한 번 돌리지 않았다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "빠른 속도에 고르던 숨결이 끝내 얕게 끊어졌다. {her.name}의 하얀 살결이 열기로 붉게 달아올랐다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "거칠게 부딪치는 동안에도 {her.name|은} 소리 한 번 내지 않았다. 다만 시트를 쥔 손가락이 하얗게 굳어 있었다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "엉덩이 골 사이로 허리를 빠르게 앞뒤로 흔들었다. 묵직한 살이 맞부딪치는 둔탁한 소리가 조용한 방에 울렸다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "양손으로 엉덩이 살을 꽉 모아 쥔 채 사정없이 몰아붙였다. 침대 매트리스가 박자에 맞춰 낮게 울렸다."
        },
        {
          "id": "d3",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'side' or sleep_pose(her) == 'prone') and exposed(her, 'ass'))",
          "text": "드러난 맨엉덩이를 양손으로 움켜쥐어 벌렸다 모으며 빠르게 몰아붙였다. 젖은 골 사이로 찰박이는 소리가 번졌다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{>target}'…아파…' {her.name|이} 시트를 움켜쥐며 앓는 소리를 냈다. 재빨리 몸을 일으켜 숨을 죽였다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "양손으로 엉덩이 살을 꽉 모아 쥐고 빠르게 몰아붙였다. 잠든 {her.name}의 몸이 박자에 맞춰 앞뒤로 출렁였다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "{her.name}의 둥근 엉덩이 사이로 거칠게 허리를 부딪쳤다. 둔탁한 소리가 울리는데도 베개에 묻힌 얼굴은 미동도 없었다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "하얀 엉덩이 살을 움켜쥐고 사정없이 흔들었다. 매트리스가 낮게 울렸지만 {her.name}의 숨결은 여전히 고요했다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…아파요…' 시트를 움켜쥐는 기척에 급히 몸을 일으켰다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…야, 아파…' 인상을 구기며 엉덩이를 빼려 해 얼른 물러났다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…조금 아픕니다…' 낮은 잠꼬대에 즉시 몸을 떼고 숨을 죽였다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('ass') >= 1 and maehwa:dev_level('ass') < 3)",
          "priority": 2,
          "text": "양쪽 살을 모아 빠르게 몰아붙이자 탄력 있는 엉덩이가 박자에 맞춰 출렁이며 순하게 잠든 {her.name}의 등이 움찔했다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('ass') >= 1 and maehwa:dev_level('ass') < 3)",
          "priority": 2,
          "text": "둥근 엉덩이 사이로 거칠게 허리를 부딪치자 둔탁한 소리가 방 안에 울렸다. 잠든 {her.name}의 허리가 박자에 맞춰 흔들렸다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('ass') >= 1 and maehwa:dev_level('ass') < 3)",
          "priority": 2,
          "text": "빠르게 몰아붙이자 하얀 엉덩이 위로 붉은 열기가 번졌다. 고요하던 {her.name}의 숨결이 얕게 흔들렸다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('ass') >= 1 and maehwa:dev_level('ass') < 3)",
          "priority": 4,
          "text": "거칠게 부딪칠 때마다 {her.name}의 숨이 가쁘게 끊겼다. 베개를 쥔 손끝이 떨리며 귓불이 붉어졌다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('ass') >= 1 and maehwa:dev_level('ass') < 3)",
          "priority": 4,
          "text": "빠른 속도에 {her.name}의 허리가 뻣뻣하게 굳었다. 잇새로 숨을 삼키며 끝까지 버티고 있었다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('ass') >= 1 and maehwa:dev_level('ass') < 3)",
          "priority": 4,
          "text": "거센 마찰에 고르던 숨결이 얕게 끊어졌다. {her.name}의 시트를 쥔 손가락이 하얗게 굳어 있었다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('ass') == 3)",
          "priority": 3,
          "text": "{>target}'…흐읏, 으응…' 뜨거운 엉덩이 사이로 빠르게 몰아붙이자 잠든 {her.name}의 등이 기분 좋은 듯 출렁이며 젖은 신음이 새어 나왔다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('ass') == 3)",
          "priority": 3,
          "text": "{>target}'…하읏, 으응…' 양쪽 살을 움켜쥐고 거칠게 흔드는데도 잠든 허리가 기분 좋은 듯 들썩였다. 베개 너머로 젖은 신음이 터졌다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('ass') == 3)",
          "priority": 3,
          "text": "{>target}'…흐응, 읏…' 빠른 마찰에 차분하던 입술이 벌어지며 기분 좋은 신음이 흘렀다. 하얀 엉덩이 살이 손안에서 잘게 떨렸다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('ass') == 3)",
          "priority": 5,
          "text": "{>target}'…아, 읏…!' 강한 자극에 참던 신음이 툭 터져 나왔다. {her.name|은} 황급히 입술을 깨물고 베개에 얼굴을 파묻었다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('ass') == 3)",
          "priority": 5,
          "text": "{>target}'…앗, 잠…!' 반사적으로 새어 나온 소리에 어깨가 굳었다. 곧장 숨을 뚝 멈추고 아무 일 없던 듯 버텼다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('ass') == 3)",
          "priority": 5,
          "text": "{>target}'…으읏, 거기…' 절제하던 숨결이 짧은 말끝으로 새어 나왔다. {her.name|은} 아차 싶어 숨을 삼키며 시트를 꽉 쥐었다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('ass') >= 4)",
          "priority": 4,
          "text": "{>target}'…하아, 오빠… 좋아요…!' 붉게 달아오른 엉덩이 사이를 사정없이 몰아붙이자 잠든 몸이 잘게 떨리며 달큰한 잠꼬대를 흘렸다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('ass') >= 4)",
          "priority": 4,
          "text": "{>target}'…하아, 오빠… 더 세게…!' 거칠게 부딪칠 때마다 잠든 {her.name}의 허리가 박자에 맞춰 들썩이며 보채는 잠꼬대가 터졌다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('ass') >= 4)",
          "priority": 4,
          "text": "{>target}'…아아, 오빠… 더 해줘…!' 늘 단정하던 베개 너머로 경어가 풀린 황홀한 잠꼬대가 흘렀다. 둥근 살이 열기로 붉게 물든 채 파르르 떨렸다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('ass') >= 4)",
          "priority": 6,
          "text": "{>target}'…안, 돼… 흐읏!' 울먹이는 말끝이 그대로 새어 나왔다. {her.name|은} 황급히 입술을 깨물고 다시 자는 척을 붙잡았다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('ass') >= 4)",
          "priority": 6,
          "text": "{>target}'…야, 그만… 하읏!' 짧은 말끝이 왈칵 터지다 끊겼다. 곧장 숨을 멈추고 눈을 감았지만 등은 거세게 들썩였다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('ass') >= 4)",
          "priority": 6,
          "text": "{>target}'…아, 읏…!' 단정하던 목소리가 끝내 갈라져 흘렀다. {her.name|은} 눈가가 젖은 채 황급히 입을 다물었다."
        }
      ]
    },
    "night_visit.idle.start": {
      "default": [
        {
          "id": "v1",
          "when": "game.sex_who == 'night_visit'",
          "text": "가까이 몸을 숙인 채, 고른 숨소리만 가만히 살폈다."
        }
      ]
    },
    "night_visit.idle.keep": {
      "default": [
        {
          "id": "v1",
          "when": "game.sex_who == 'night_visit'",
          "text": "움직이지 않고 잠시 숨소리만 지켜보았다."
        }
      ]
    },
    "night_visit.touch.start": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "손바닥을 얹자마자 얇은 천 너머로 심장이 세차게 두근거렸다. 잠든 사람이라면 나올 리 없는 빠른 고동이었다."
        },
        {
          "id": "v1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side') and not exposed(her, 'breasts'))",
          "text": "보풀이 얇게 오른 면 잠옷 위로 손바닥을 천천히 내렸다. 천 아래로 부드럽게 꺼졌다 차오르는 탄력이 손안 가득 닿았다."
        },
        {
          "id": "v2",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'sitting') and not exposed(her, 'breasts'))",
          "text": "느슨하게 벌어진 단추 틈 사이로 손끝을 밀어 넣었다. 옷 안쪽에 갇혀 있던 맨살이 방 안 공기보다 훨씬 뜨거웠다."
        },
        {
          "id": "p1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'prone'))",
          "text": "엎드려 잠든 {her.name}의 겨드랑이 아래 좁은 틈으로 손바닥을 미끄러뜨렸다. 매트리스에 눌려 퍼진 부드러운 살이 손등까지 감싸 왔다."
        },
        {
          "id": "t1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'sitting'))",
          "text": "의자 등받이 너머로 상체를 숙여 양팔을 앞으로 둘렀다. 팔에 가려 있던 {her.name}의 가슴을 등 뒤에서 살며시 감싸 안았다."
        },
        {
          "id": "b1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side') and exposed(her, 'breasts'))",
          "text": "스탠드 불빛에 하얗게 드러난 맨가슴 위로 손바닥을 천천히 덮었다. 서늘한 공기에 닿아 있던 살결이 내 손 아래서 금세 달아올랐다."
        },
        {
          "id": "b2",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'sitting') and exposed(her, 'breasts'))",
          "text": "의자 뒤에서 손을 뻗어 헐겁게 드러난 맨살을 아래에서 받쳐 올렸다. 엎드린 무게 그대로 묵직한 살이 손바닥에 떨어졌다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 3)",
          "priority": 3,
          "text": "순하게 잠든 {her.name}의 가슴에 손바닥을 얹자마자 봉우리가 단단하게 솟아올랐다. 아직 힘을 주지도 않았는데 숨결이 부드럽게 떨렸다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 3)",
          "priority": 3,
          "text": "손바닥을 가볍게 얹었을 뿐인데 잠든 {her.name}의 가슴 끝이 먼저 바짝 섰다. 깨어 있을 때의 도도한 기색 없이 몸이 먼저 손길을 반겼다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 3)",
          "priority": 3,
          "text": "단정히 잠든 {her.name}의 가슴 위로 손을 올리자 차분한 얼굴과 달리 끝이 즉각 단단해졌다. 손바닥 아래로 뜨거운 열기가 번졌다."
        },
        {
          "id": "dv3_a",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and maehwa:dev_level('chest') >= 3)",
          "priority": 4,
          "text": "손이 닿는 순간 {her.name}의 숨이 뚝 끊겼다. 아직 힘을 주지도 않았는데 손바닥 아래 살결이 이미 뜨겁게 달아올라 있었다."
        }
      ]
    },
    "night_visit.touch.keep": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "손가락에 힘을 싣자 가슴께가 한 박자 숨을 참듯 멈췄다가 천천히 내려앉았다. 눈을 감은 채 내 손길을 고스란히 느끼고 있었다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "손바닥으로 둥글게 쓸어 올릴 때마다 {her.name}의 가슴이 숨결에 맞춰 작게 들썩였다. 이불 자락을 쥔 손가락이 미세하게 떨리면서도 나를 막지 않았다."
        },
        {
          "id": "ag2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "손끝이 민감한 곳을 스치고 지나가자 {her.name}의 목에서 여린 숨이 끊어졌다. 귀끝까지 붉어진 채 눈을 질끈 감고 있었다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "천천히 주무르다 손바닥을 가만히 대어 보았다. 얇은 갈비뼈 아래로 빠르게 뛰는 심장이 고스란히 전해졌다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "가슴을 깊게 감싸 쥐자 {her.name}의 어깨가 침대 쪽으로 뻣뻣하게 눌렸다. 숨을 참느라 배에 힘이 들어가면서도 끝내 눈꺼풀을 열지 않았다."
        },
        {
          "id": "ap2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "엄지 끝으로 봉우리를 톡 튕기자 {her.name}의 턱선이 딱딱하게 굳었다. 코끝으로 짧은 콧김만 새어 나왔을 뿐 손은 올라오지 않았다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "느리게 모양을 일그러뜨릴 때마다 {her.name}의 미간이 조금씩 좁아졌다. 당장이라도 욕을 뱉을 표정인데도 자는 척을 깨지 않았다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "{her.name}의 호흡은 여전히 한 치의 흐트러짐도 없었다. 하지만 내 손바닥 아래로 솟아오르는 끝의 단단함만은 의지로 누르지 못했다."
        },
        {
          "id": "aa2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "피부에 번지는 열기가 눈에 띄게 짙어졌다. {her.name|은} 고요한 얼굴을 유지한 채 시트 위의 손끝만 아주 미세하게 접었다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "가슴을 감싸 올렸다 내리는 동안 {her.name|은} 아무 기척도 내지 않았다. 다만 손목 안쪽을 스치는 숨결이 조금 전보다 훨씬 뜨거웠다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "손가락 사이로 부드러운 살이 밀려 나오도록 천천히 움켜쥐었다 풀었다. 잠든 몸은 힘없이 내 손의 모양을 따라 일그러졌다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit' and (not exposed(her, 'breasts'))",
          "text": "잠옷 천 위로 희미하게 만져지는 끝을 검지 옆면으로 살살 비볐다. 얇은 면 너머로 작은 봉우리가 조금씩 또렷해졌다."
        },
        {
          "id": "d3",
          "when": "game.sex_who == 'night_visit'",
          "text": "숨이 들어올 때 가볍게 받쳐 올리고, 숨이 빠질 때 지그시 눌렀다. 일정한 박자 속에서 {her.name}의 숨소리는 평온하기만 했다."
        },
        {
          "id": "d4",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone' or sleep_pose(her) == 'sitting') and exposed(her, 'breasts'))",
          "text": "맨살 위로 엄지와 검지를 모아 붉은 끝을 천천히 굴렸다. 스탠드 빛 아래 단단하게 선 봉우리가 그림자를 길게 드리웠다."
        },
        {
          "id": "d5",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone' or sleep_pose(her) == 'sitting') and not exposed(her, 'breasts'))",
          "text": "잠옷 위로 넓게 원을 그리며 가슴 전체를 쓸어내렸다. 부드러운 면이 피부에 쓸리는 사각거림만 방 안에 깔렸다."
        },
        {
          "id": "d6",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone' or sleep_pose(her) == 'sitting') and exposed(her, 'breasts'))",
          "text": "하얀 맨가슴을 손바닥으로 감싸 안쪽으로 모아 보았다. 매끄러운 살결이 맞닿으며 따뜻한 체온이 손안 가득 고였다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{>target}'…무거워…' 잠결에 중얼거리는 소리가 낮게 떨어졌다. 얼른 손바닥을 떼고 숨을 죽이자 곧 다시 고른 숨이 돌아왔다."
        },
        {
          "id": "l2",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light' and (sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone'))",
          "priority": 1,
          "text": "{her.name}의 고개가 내 쪽으로 스르르 돌아왔다. 스탠드 빛이 감긴 눈매에 정면으로 닿아, 손을 뗀 채 한동안 얼어붙어 있었다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "순하게 숨 쉬는 {her.name}의 가슴을 손바닥으로 감싸 천천히 주물렀다. 잠결에 이불 끝을 쥔 손이 살짝 들썩였지만 숨소리는 평온했다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "평소 같으면 손목부터 쳐냈을 텐데, 잠든 {her.name}의 가슴은 내 손안에서 부드럽게 일그러졌다. 고른 숨결에 맞춰 끝을 살살 굴렸다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "반듯하게 누워 잠든 {her.name}의 가슴 위로 손바닥을 천천히 미끄러뜨렸다. 차분한 표정과 달리 손끝에 닿은 봉우리가 조금씩 단단해졌다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…누구세요…?' 잠결에 낮게 묻는 목소리가 흘렀다. 얼른 손을 떼고 숨을 멈추자 곧 다시 잠에 빠졌다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…야, 손 치워…' {her.name|이} 미간을 찡그리며 어깨를 비틀었다. 재빨리 손을 거두고 가만히 기다렸다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…불 좀 꺼 주세요…' 조용한 잠꼬대와 함께 고개가 살짝 돌아왔다. 손을 멈춘 채 한참을 숨죽였다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "손끝이 끝을 스치자 순하게 잠든 {her.name}의 가슴이 예전보다 훨씬 빨리 단단해졌다. 숨결이 반 박자 얕아지며 어깨가 작게 움찔했다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "끝을 가볍게 굴리자 잠든 {her.name}의 가슴이 금세 솟아올랐다. 평소엔 손도 못 대게 하던 몸이 잠결엔 손끝을 따라 부드럽게 떨렸다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "손끝이 스치는 것만으로 {her.name}의 봉우리가 또렷하게 섰다. 고요한 표정은 그대로였지만 손바닥 아래 살결이 빠르게 달아올랐다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "가슴을 천천히 주무르자 {her.name}의 목에서 여린 숨이 뚝 끊겼다. 금세 달아오르는 살결을 감추려 이불을 꼭 쥐었다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "끝을 가볍게 굴린 것뿐인데 {her.name}의 어깨가 크게 움찔했다. 의지와 달리 금세 솟아오른 봉우리에 입술을 꾹 깨물고 버텼다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "손바닥이 스치는 것만으로 고르던 숨결이 미세하게 흔들렸다. {her.name|은} 평정심을 유지하려 시트를 누르며 눈을 감고 있었다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "부드러운 가슴을 천천히 주무르자 잠든 {her.name}의 미간이 스르르 풀리며 얕은 숨결이 새어 나왔다. 기분이 좋은 듯 흉곽이 내 손바닥을 향해 슬며시 들려 올라왔다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "가슴을 깊게 감싸 주무르자 잠든 {her.name}의 입술 사이로 나른한 신음이 흘렀다. 낮엔 상상도 못 할 표정으로 손길을 향해 가슴을 내밀었다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "느리게 원을 그리며 주무르자 차분하던 {her.name}의 입매가 기분 좋은 듯 희미하게 풀렸다. 손바닥 아래로 뜨거운 가슴이 잘게 떨렸다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "엄지로 끝을 살살 비비자 {her.name}의 몸이 파르르 떨렸다. 감긴 눈꺼풀 너머로 참기 힘든 열기가 번지며 숨이 가늘게 흩어졌다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "바짝 선 봉우리까지 감싸 느리게 쥐어 짜자 {her.name}의 턱이 미세하게 떨렸다. 콧김이 거칠게 새어 나오며 버티던 어깨에 힘이 풀릴 듯 흔들렸다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "손끝이 봉우리를 감싸 돌 때마다 {her.name}의 호흡이 눈에 띄게 얕아졌다. 차분하던 표정 뒤로 시트를 쥔 손마디가 하얗게 굳었다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…흐응… 오빠, 좋아요…' 달아오른 가슴을 쓸어 올리자 잠결에 달큰한 잠꼬대가 흘렀다. 입꼬리가 순하게 풀린 채 손바닥을 밀어 올리듯 가슴이 부풀었다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…흐응… 오빠, 거기 좋다…' 붉게 달아오른 가슴을 주무르자 평소엔 절대 부르지 않던 호칭이 잠결에 툭 흘렀다. 기분 좋은 듯 몸을 비비적거렸다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…음… 오빠, 기분 좋아…' 평소엔 늘 존댓말만 쓰던 입술에서 나른한 반말이 툭 흘렀다. 고요하던 가슴이 내 손길을 찾아 잘게 떨렸다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…거, 거기…!' 무심결에 짧은 목소리가 툭 새어 나왔다. 아차 싶었는지 {her.name|은} 입술을 꾹 깨물고 숨을 뚝 멈춘 채 눈을 질끈 감았다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…으읏, 야…!' 반사적으로 평소 말투가 튀어나오려다 중간에 끊겼다. 곧바로 이를 악물고 베개에 얼굴을 파묻은 채 필사적으로 자는 척을 이어 갔다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…흡, 아…!' 늘 단정하던 입술에서 젖은 숨과 말끝이 툭 흘렀다. {her.name|은} 스스로 놀란 듯 숨을 삼키고 다시 미동도 없이 굳었다."
        }
      ]
    },
    "night_visit.touch.fast": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "힘을 실어 거칠게 주무르자 참던 숨이 목구멍에서 짧게 튕겨 나왔다. 가슴팍이 빠르고 얕게 오르내렸다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "세게 움켜쥘 때마다 {her.name}의 입술 사이로 젖은 숨이 끊기듯 흘렀다. 베개에 묻힌 뺨이 새빨개진 채 눈꼬리가 젖어들었다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "거친 손길에 {her.name}의 어깨가 안쪽으로 작게 오므라들었다. 소리가 새어 나갈까 봐 아랫입술을 꾹 물고 있었다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "모양이 뭉개질 만큼 세게 쥐자 {her.name}의 이마에 주름이 깊게 잡혔다. 턱을 악물고 버티느라 목덜미가 팽팽하게 섰다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "거칠게 주무르는 동안 {her.name}의 팔뚝에 잔뜩 힘이 들어갔다. 당장이라도 손을 쳐낼 기세였지만 끝내 움직이지 않았다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "강한 압력에 고르던 숨결이 한 차례 어긋났다. {her.name}의 얼굴은 여전히 고요했지만 손바닥 아래 살결은 뜨겁게 달아올랐다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "세게 주무를수록 심장이 손바닥을 거세게 두드렸다. {her.name|은} 눈꺼풀 하나 까딱이지 않고 그 자극을 받아냈다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "손가락에 힘을 싣고 가슴을 깊게 움켜쥐었다. 잠든 몸이 내 손의 박자에 맞춰 속절없이 출렁였다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side'))",
          "text": "양손으로 양쪽 가슴을 한꺼번에 쥐고 번갈아 세게 주물렀다. 매트리스가 낮게 삐걱이며 흔들렸다."
        },
        {
          "id": "d3",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side') and exposed(her, 'breasts'))",
          "text": "하얀 맨살 위에 손가락 자국이 붉게 남을 만큼 세게 쥐었다 놓았다. 달아오른 피부가 스탠드 빛 아래 선명했다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{>target}'…으응, 아파…' 잠꼬대와 함께 미간이 찌푸려졌다. 재빨리 손의 힘을 빼고 가만히 두었다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "힘을 실어 {her.name}의 가슴을 깊게 움켜쥐었다. 잠든 어깨가 박자에 맞춰 가늘게 흔들려도 순한 눈매는 감긴 채였다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "모양이 일그러질 만큼 {her.name}의 가슴을 거칠게 주물렀다. 깨어 있으면 당장 불호령이 떨어졌을 텐데 지금은 힘없이 출렁일 뿐이었다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "단정히 잠든 {her.name}의 가슴에 힘을 주어 세게 쥐었다 놓았다. 하얀 피부 위로 옅은 붉은 기운이 번져도 숨소리는 고요했다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…아파요…' 여린 잠꼬대가 새어 나와 재빨리 손에 힘을 뺐다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…아, 진짜 아파…' 인상을 팍 찡그리며 몸을 뒤척였다. 얼른 손을 떼고 숨을 죽였다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…조금 아픕니다…' 잠결에도 정중한 투정이 흘렀다. 즉시 손을 거두고 잠잠해지기를 기다렸다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "힘을 실어 주무르자 순하게 잠든 {her.name}의 가슴이 박자에 맞춰 잘게 떨리며 얕은 한숨이 새어 나왔다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "거칠게 움켜쥐자 잠든 {her.name}의 어깨가 움찔하면서도 미간은 찌푸려지지 않았다. 손안에서 가슴이 부드럽게 출렁였다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "강하게 주무르자 하얀 가슴 위로 붉은 열기가 번졌다. 고요하던 {her.name}의 숨결이 반 박자 얕아졌다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "거칠게 움켜쥘 때마다 {her.name}의 숨이 목구멍에서 짧게 튕겼다. 붉게 달아오른 살결 위로 열기가 번지며 눈꼬리가 촉촉해졌다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "강하게 주무르자 {her.name}의 어깨가 크게 들썩였다. 이불을 움켜쥔 채 거친 콧김만 내쉬며 끝내 소리를 삼켰다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "빠른 자극에 {her.name}의 호흡이 두어 박자 어긋났다. 고요한 얼굴을 유지하려 애쓰면서도 손바닥 아래 가슴이 잘게 떨렸다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "{>target}'…흐읏, 으응…' 거칠게 주무르는데도 잠든 {her.name}의 얼굴이 기분 좋은 듯 붉게 풀렸다. 이불을 쥔 손이 떨리며 젖은 신음이 흘렀다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "{>target}'…하읏, 으응…' 세게 쥐어 짜자 잠든 {her.name}의 가슴이 기분 좋은 듯 파르르 떨렸다. 평소 같으면 불호령이 떨어졌을 손길에 나른한 신음만 새어 나왔다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "{>target}'…흐응, 아…' 거친 손길에도 차분하던 얼굴이 붉게 달아오르며 얕은 신음이 터졌다. 기분이 좋은 듯 숨결이 뜨겁게 흩어졌다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "{>target}'…아, 읏…!' 강한 자극에 여린 신음이 툭 터져 나왔다. {her.name|은} 깜짝 놀란 듯 입술을 꽉 다물고 눈을 질끈 감았다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "{>target}'…앗, 잠…!' 반사적으로 새어 나온 소리에 {her.name}의 어깨가 뻣뻣하게 굳었다. 곧바로 숨을 뚝 멈추고 아무 일 없던 듯 눈을 감은 채 버텼다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "{>target}'…흐, 읏…' 절제하던 숨결이 끝내 짧은 소리로 새어 나왔다. {her.name|은} 아차 싶어 숨을 삼키며 시트를 꽉 움켜쥐었다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…하아, 오빠… 더…' 붉게 달아오른 가슴을 거칠게 쥐어 짜자 잠든 {her.name}의 몸이 활처럼 휘며 기분 좋은 듯 보채는 잠꼬대를 흘렸다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…하아, 오빠… 거기 더…' 사정없이 주무르자 잠든 몸이 활처럼 휘며 달큰한 잠꼬대가 쏟아졌다. 손바닥을 향해 가슴을 바짝 밀어 올렸다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…아아, 오빠… 더 만져 줘…' 단정하던 얼굴이 열기로 녹아내리며 경어마저 풀린 잠꼬대가 흘렀다. 하얀 가슴이 손안에서 잘게 떨렸다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…안, 돼… 흐읏!' 참지 못한 말끝이 툭 튀어나왔다. {her.name|은} 두 귀까지 새빨개진 채 황급히 입술을 깨물고 다시 자는 척을 붙잡았다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…야, 그만… 하읏!' 짧은 비명 같은 말이 왈칵 쏟아지다 끊겼다. 아차 싶어 입을 꾹 다물었지만 들썩이는 숨결은 멈추지 않았다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…아, 거기…!' 단정하던 목소리가 반사적으로 갈라져 흘렀다. {her.name|은} 눈가에 눈물이 맺힌 채 황급히 숨을 죽이고 눈을 감았다."
        }
      ]
    },
    "night_visit.nipple.start": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "고개를 숙이자마자 눈에 들어왔다. 아직 닿지도 않았는데 봉우리가 이미 팽팽하게 서 있었다. 긴장이 숨기지 못한 반응이었다."
        },
        {
          "id": "v1",
          "when": "game.sex_who == 'night_visit'",
          "text": "스탠드 불빛이 내려앉은 하얀 가슴 위로 고개를 숙였다. 입술을 살짝 벌려 붉은 끝을 따뜻하게 감싸 안았다."
        },
        {
          "id": "v2",
          "when": "game.sex_who == 'night_visit'",
          "text": "손바닥으로 가슴을 살짝 받쳐 올린 뒤, 혀끝을 내밀어 부드러운 봉우리 끝을 가볍게 톡 건드려 보았다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 3)",
          "priority": 3,
          "text": "입김만 닿았는데도 순하게 잠든 {her.name}의 붉은 끝이 먼저 바짝 섰다. 혀끝을 대자마자 가슴이 작게 움찔하며 숨결이 떨렸다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 3)",
          "priority": 3,
          "text": "고개를 숙이자 잠든 {her.name}의 봉우리가 이미 팽팽하게 서 있었다. 혀끝이 스치는 순간 무방비한 몸이 반사적으로 작게 들썩였다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 3)",
          "priority": 3,
          "text": "고요한 숨결 아래로 {her.name}의 붉은 끝이 입김만으로 단단해졌다. 입술을 대자 차분하던 피부 위로 열기가 빠르게 번졌다."
        },
        {
          "id": "dv3_a",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and maehwa:dev_level('chest') >= 3)",
          "priority": 4,
          "text": "고개를 숙이자 이미 단단하게 솟은 끝이 눈에 들어왔다. 입술을 대는 순간 {her.name}의 숨이 뚝 끊기며 어깨가 떨렸다."
        }
      ]
    },
    "night_visit.nipple.keep": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "혀끝이 스칠 때마다 갈비뼈 아래가 미세하게 움찔거렸다. 눈을 감고 있을 뿐 감각은 전부 깨어 있었다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "입안에 머금고 천천히 빨아들이자 {her.name}의 숨이 가늘게 끊어졌다. 가슴이 내 입술 쪽으로 아주 조금 들렸다가 힘없이 내려앉았다."
        },
        {
          "id": "ag2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "젖은 소리가 조용한 방에 퍼지자 {her.name}의 귓불이 새빨갛게 물들었다. 이불 끝을 쥔 손이 파르르 떨리고 있었다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "혀로 둘레를 느리게 핥아 올릴 때마다 {her.name}의 목에서 여린 숨소리가 새어 나왔다. 애써 눈을 감은 채 몸을 맡기고 있었다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "봉우리를 입술로 감싸 빨자 {her.name}의 어깨가 뻣뻣하게 굳었다. 머리 위에서 꾹 참은 숨이 코끝으로 짧게 새는 소리가 들렸다."
        },
        {
          "id": "ap2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "혀끝으로 정점을 튕길 때마다 {her.name}의 배에 힘이 바짝 들어갔다. 주먹을 쥔 채 끝까지 잠든 척을 꺾지 않았다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "다른 쪽 끝까지 손가락으로 비비자 {her.name}의 미간이 깊게 좁아졌다. 당장이라도 내 머리를 밀어낼 것 같은데 손은 움직이지 않았다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "위쪽에서는 숨소리 하나 흐트러지지 않았다. 하지만 혀 위에서 단단하게 솟는 끝과 뺨에 닿는 뜨거운 박동이 전부 말해주고 있었다."
        },
        {
          "id": "aa2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "호흡을 고르게 유지하려 애쓰는 기색이 선명했다. 젖은 끝을 가볍게 깨물 때만 목덜미가 아주 미세하게 움찔했다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "혀바닥으로 길게 쓸어 올리자 {her.name}의 손끝이 시트를 꾹 눌렀다. 고요한 얼굴 뒤에 감춘 긴장이 손끝에 모여 있었다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "입술로 봉우리를 부드럽게 감싸고 힘을 빼어 천천히 빨아들였다. 젖은 끝이 혀 위에서 조금씩 단단해졌다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "한쪽을 입에 문 채, 남는 손의 엄지로 반대쪽 끝을 가볍게 눌렀다 떼었다. 양쪽 봉우리가 나란히 솟아올랐다."
        },
        {
          "id": "d3",
          "when": "game.sex_who == 'night_visit'",
          "text": "혀끝으로 둥글게 원을 그리며 침을 발라 적셨다. 젖은 피부에 스탠드 불빛이 작게 맺혀 반짝였다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{>target}'…간지러…' {her.name|이} 잠결에 팔을 가슴 쪽으로 끌어당겼다. 얼른 고개를 들고 숨을 죽였다."
        },
        {
          "id": "l2",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "고르던 숨결이 갑자기 얕고 빨라졌다. 입술을 떼고 가만히 기다리자 몇 박자 뒤에야 다시 느린 숨이 돌아왔다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "잠든 {her.name}의 붉은 끝을 입안에 머금고 천천히 빨아들였다. 젖은 소리가 나는데도 {her.name|은} 이불을 쥔 채 평온하게 숨을 쉬었다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "스탠드 빛 아래 드러난 {her.name}의 봉우리를 혀끝으로 느긋하게 핥아 적셨다. 잠에 취해 무방비한 몸이 내 혀끝에 따라 단단해졌다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "고요한 숨결에 맞춰 {her.name}의 봉우리를 입술로 감싸 굴렸다. 흐트러짐 없는 잠든 얼굴 아래로 젖은 끝만 선명하게 솟아올랐다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…간지러워요…' {her.name|이} 팔을 가슴 쪽으로 끌어당겼다. 얼른 입을 떼고 숨을 죽였다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…아, 간지럽다고…' 팔을 휘저으며 몸을 살짝 틀었다. 재빨리 고개를 들고 물러났다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…춥네요…' {her.name|이} 어깨를 살짝 움츠렸다. 입술을 떼고 숨소리가 다시 깊어지기를 기다렸다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "혀끝으로 젖은 끝을 핥아 올리자 봉우리가 금세 단단하게 서며 잠든 {her.name}의 가슴이 잘게 들썩였다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "입술로 감싸 천천히 빨아들이자 잠든 {her.name}의 봉우리가 금세 바짝 솟아올랐다. 어깨가 작게 움찔했지만 숨소리는 부드러웠다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "젖은 끝을 혀로 둥글게 굴리자 단정하던 {her.name}의 숨결이 반 박자 얕아졌다. 하얀 가슴 위로 붉은 기운이 스며들었다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "입술로 감싸 천천히 빨아들이자 {her.name}의 숨이 여리게 떨렸다. 젖은 소리가 번질 때마다 이불 끝을 꼭 쥐었다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "혀끝이 정점을 스칠 때마다 {her.name}의 배에 힘이 바짝 들어갔다. 솟아오르는 끝을 숨기지도 못한 채 턱을 꽉 다물고 버텼다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "젖은 끝을 입술로 굴릴 때마다 {her.name}의 숨결이 미세하게 흔들렸다. 고요한 표정 뒤로 손끝이 시트를 꾹 눌렀다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "단단하게 선 봉우리를 입안에 머금고 빨자 잠든 {her.name}의 입매가 느슨하게 풀렸다. 기분이 좋은 듯 가슴이 내 입술 쪽으로 절로 들려 올라왔다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "혀끝으로 젖은 끝을 굴리며 빨자 잠든 {her.name}의 목에서 나른한 신음이 흘렀다. 기분이 좋은 듯 허리가 살짝 들리며 내 입술을 따라왔다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "입술로 봉우리를 감싸 빨아들이자 차분하던 {her.name}의 입꼬리가 희미하게 풀렸다. 얕은 숨결과 함께 젖은 끝이 혀 위에서 바짝 솟았다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "혀끝으로 집요하게 굴리자 {her.name}의 흉곽이 가늘게 떨렸다. 젖은 숨이 새어 나오지 않게 아랫입술을 꾹 깨물고 있었다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "젖은 끝을 천천히 빨아 올릴 때마다 {her.name}의 허리가 미세하게 들썩였다. 거친 콧김을 삼키며 간신히 자는 척을 붙잡고 있었다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "입술로 감싸 빨아들이자 고르던 호흡이 눈에 띄게 가빠졌다. {her.name|은} 감긴 눈매 위로 미간이 살짝 좁혀진 채 떨리고 있었다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…흐응, 오빠… 거기 좋아요…' 붉게 부푼 끝을 입술로 굴리자 잠든 채로 달큰한 잠꼬대가 흘렀다. 좋은 꿈을 꾸는 듯 숨결이 녹아내리며 가슴을 바짝 내밀었다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…흐응, 오빠… 좋아…' 붉게 선 끝을 빨아 올리자 잠든 {her.name|이} 기분 좋은 듯 몸을 비틀며 가슴을 내 입술 쪽으로 바짝 밀어 올렸다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…음, 오빠… 거기 좋아…' 늘 단정하던 입술에서 말끝이 풀린 나른한 반말이 흘렀다. 붉어진 가슴이 내 혀끝을 따라 잘게 떨렸다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…하읏, 거, 기…!' 무심결에 짧은 숨과 말끝이 새어 나왔다. 아차 싶어 황급히 입술을 다물고 눈을 질끈 감았지만 가슴은 여전히 떨리고 있었다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…으읏, 하지…!' 참던 말이 툭 튀어나오다 끊겼다. 곧바로 입을 꾹 다물고 숨을 멈췄지만 귓불까지 새빨갛게 달아올라 있었다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…아, 읏…!' 차분하던 입술에서 젖은 신음이 툭 흘렀다. {her.name|은} 놀란 듯 숨을 삼키며 시트를 쥔 손에 힘을 꽉 주었다."
        }
      ]
    },
    "night_visit.nipple.fast": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "강하게 빨아들이자 {her.name}의 등이 매트리스에서 살짝 떴다가 떨어졌다. 참던 숨이 짧게 터져 나왔다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "입술을 떼지 않고 거세게 빨아 올리자 {her.name}의 목에서 젖은 신음이 작게 울렸다. 감긴 눈가가 붉게 젖어들었다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "빠른 혀놀림에 {her.name}의 숨이 가쁘게 몰아쉬어졌다. 두 손이 이불 위에서 어쩔 줄 모르듯 가늘게 떨렸다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "앞니로 살짝 깨물며 빨자 {her.name}의 턱이 굳으며 이마가 찌푸려졌다. 입술을 꽉 물고 소리 한 번 내지 않았다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "거칠게 몰아붙이는 동안 {her.name}의 어깨가 잔뜩 올라갔다. 온몸에 힘을 주고 있으면서도 끝내 눈을 뜨지 않았다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "강한 자극에 고르던 호흡이 끝내 끊어졌다. {her.name}의 가슴이 빠르게 들썩이며 내 뺨을 밀어 올렸다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "세게 빨아들이자 {her.name}의 손가락이 시트를 깊게 움켜쥐었다. 얼굴만은 여전히 잠든 표정이었다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "단단하게 솟은 끝을 입술로 단단히 물고 혀끝을 빠르게 튕겼다. 잠든 몸이 반사적으로 작게 움찔했다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "볼이 패일 만큼 힘을 실어 소리 나게 빨아들였다. 젖은 소리가 고요한 새벽 방 안에 선명하게 울렸다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{>target}'…따가워…' {her.name|이} 미간을 찌푸리며 몸을 살짝 비틀었다. 얼른 입을 떼고 숨을 멈췄다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "단단하게 선 끝을 입술로 감싸 세게 빨아들였다. 잠든 {her.name}의 가슴이 작게 들썩이다 다시 힘없이 내려앉았다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "앞니로 살짝 깨물며 소리 나게 빨아 올렸다. 깨어 있었으면 난리가 났을 자극에도 {her.name|은} 반사적으로 움찔할 뿐이었다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "혀끝으로 거칠게 튕기며 세게 빨아들였다. 하얀 가슴 위로 붉은 자국이 번지는데도 {her.name}의 숨은 여전히 고요했다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…따가워요…' 미간이 살짝 모이며 앓는 소리가 났다. 얼른 입을 떼고 숨을 죽였다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…야, 아파…' 잠결에 인상을 팍 구기며 몸을 비틀었다. 급히 고개를 들었다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…조금 따갑네요…' 나지막한 잠꼬대에 재빨리 입술을 떼고 멈췄다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "소리 나게 빨아 올리자 봉우리가 바짝 솟으며 잠든 {her.name}의 어깨가 반사적으로 움찔했다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "혀끝을 빠르게 튕기며 빨자 잠든 {her.name}의 가슴이 작게 들썩였다. 깨어 있을 때의 날 선 기색은 온데간데없었다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "세게 빨아들이자 하얀 피부 위로 붉은 자국이 번졌다. 고요하던 {her.name}의 숨결이 한 차례 가늘게 떨렸다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "거세게 빨아들이자 {her.name}의 숨이 가늘게 끊어졌다. 입술이 닿은 곳에서 열기가 번지며 눈꼬리가 촉촉해졌다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "빠르게 혀끝을 튕기자 {her.name}의 등이 침대에서 살짝 떴다. 입술을 꽉 깨물고 끝내 소리를 눌렀다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "강하게 빨아 올리자 고르던 숨결이 흐트러졌다. {her.name|은} 시트를 움켜쥔 채 눈꺼풀만 굳게 감고 있었다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "{>target}'…흐읏, 아응…' 바짝 선 끝을 세게 빨아 올리자 잠든 {her.name}의 얼굴이 나른하게 풀리며 젖은 신음이 터졌다. 기분 좋은 듯 입술을 달싹였다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "{>target}'…하읏, 으응…' 거칠게 빨아들이는데도 잠든 {her.name|은} 기분 좋은 듯 허리를 살짝 들었다. 붉어진 얼굴 위로 젖은 신음이 흘렀다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "{>target}'…흐응, 읏…' 세게 빨아 올릴 때마다 단정하던 입술에서 나른한 신음이 새어 나왔다. 하얀 가슴이 박자에 맞춰 떨렸다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "{>target}'…아, 읏…!' 무심결에 떨리는 목소리가 터져 나왔다. {her.name|은} 황급히 입술을 꾹 깨물고 다시 숨을 죽였다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "{>target}'…하읏, 야…!' 참던 목소리가 툭 새어 나오다 끊겼다. 아차 싶어 이를 악물고 베개에 얼굴을 파묻었다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "{>target}'…으읏, 잠…' 흐트러진 숨과 함께 짧은 말끝이 흘렀다. {her.name|은} 곧바로 입을 다물고 뻣뻣하게 굳었다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…아아, 오빠… 기분 좋아요…' 붉게 부푼 끝을 거칠게 빨아들이자 잠든 채로 허리가 들리며 황홀한 잠꼬대가 쏟아졌다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…하아, 오빠… 더 빨아…' 사정없이 빨아 올리자 잠든 {her.name}의 몸이 활처럼 휘며 보채는 잠꼬대가 터져 나왔다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…아아, 오빠… 너무 좋아…' 늘 고요하던 {her.name}의 얼굴이 열기로 녹아내렸다. 존댓말마저 잊은 잠꼬대를 흘리며 가슴을 내밀었다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…안, 돼요… 아읏!' 울먹이는 말끝이 그대로 새어 나왔다. {her.name|은} 눈가가 젖은 채 황급히 입술을 깨물고 눈을 질끈 감았다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…그만, 진짜… 하읏!' 참지 못한 짧은 말이 터져 나왔다. 곧장 숨을 뚝 멈추고 자는 척을 붙잡았지만 어깨는 거세게 떨렸다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…아, 거기… 읏!' 젖은 신음이 끝내 입 밖으로 흘렀다. {her.name|은} 스스로 놀란 듯 숨을 들이켜고 필사적으로 눈꺼풀을 닫아 걸었다."
        }
      ]
    },
    "night_visit.breasts.start": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "가슴 사이에 끼워 넣자 부드러운 살결 너머로 심장이 쿵쿵 울리는 게 그대로 전해졌다. 애써 숨을 고르는 기색이 역력했다."
        },
        {
          "id": "v1",
          "when": "game.sex_who == 'night_visit'",
          "text": "바로 누운 {her.name}의 배 양옆으로 무릎을 짚고 조심스레 올라갔다. 양손으로 하얀 가슴을 가운데로 모아 부드러운 골을 만들었다."
        },
        {
          "id": "v2",
          "when": "game.sex_who == 'night_visit'",
          "text": "미지근한 침을 조금 발라 가슴골을 적신 뒤, 양쪽 살을 모아 그 따뜻한 사이로 단단해진 것을 천천히 밀어 넣었다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 3)",
          "priority": 3,
          "text": "순하게 잠든 {her.name}의 가슴을 가운데로 모으자마자 붉은 봉우리가 바짝 섰다. 뜨거운 가슴골 사이로 밀어 넣자 몸이 작게 떨렸다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 3)",
          "priority": 3,
          "text": "양손으로 가슴을 모아 끼워 넣자 잠든 {her.name}의 살결이 뜨겁게 감겨 왔다. 낮엔 상상도 못 할 모습으로 끝이 팽팽하게 솟아 있었다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 3)",
          "priority": 3,
          "text": "단정히 누운 {her.name}의 하얀 가슴을 모으자마자 봉우리가 단단히 섰다. 고요한 얼굴 아래로 뜨거운 살결이 부드럽게 감싸 왔다."
        },
        {
          "id": "dv3_a",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and maehwa:dev_level('chest') >= 3)",
          "priority": 4,
          "text": "양쪽 가슴을 모아 끼워 넣는 순간 {her.name}의 숨이 뚝 끊겼다. 부드러운 살결 사이로 거센 심장 박동이 고스란히 전해졌다."
        }
      ]
    },
    "night_visit.breasts.keep": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "가슴 사이를 오갈 때마다 흉곽이 미세하게 굳었다 풀렸다. 감긴 눈꺼풀 아래서 내 움직임을 전부 느끼고 있었다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "가슴을 모아 천천히 위아래로 움직이자 {her.name}의 뺨과 귀가 붉게 물들었다. 속눈썹이 파르르 떨리며 얕은 숨이 턱 밑에 닿았다."
        },
        {
          "id": "ag2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "젖은 소리가 가슴골에서 울릴 때마다 {her.name}의 눈가가 촉촉해졌다. 소리를 삼키느라 입술을 꾹 다물고 있었다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "봉우리가 손가락에 스치자 {her.name}의 가슴이 작게 들썩였다. 눈을 꼭 감은 채 내 손길에 몸을 맡기고 있었다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "{her.name}의 어깨가 침대에 꽉 붙은 채 뻣뻣하게 굳었다. 턱에 힘을 주고 미간을 찌푸린 채 코로 거친 숨을 뱉었다."
        },
        {
          "id": "ap2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "가슴골을 지날 때마다 {her.name}의 목덜미에 얇은 힘줄이 섰다. 주먹을 쥔 채 끝까지 눈을 뜨지 않고 버티고 있었다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "얼굴 가까이에서 오가는 움직임에 {her.name}의 귓가가 붉어졌다. 당장이라도 밀어낼 듯 긴장하면서도 손은 움직이지 않았다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "{her.name}의 얼굴은 스탠드 불빛 아래서도 고요했다. 다만 양쪽 가슴 사이로 전해지는 심장 박동이 눈에 띄게 빨라져 있었다."
        },
        {
          "id": "aa2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "호흡을 고르게 유지하려 애쓰는 사이 가슴 피부가 뜨겁게 달아올랐다. 끝이 쇄골에 닿을 때만 목울대가 작게 움직였다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "가슴을 모은 채 천천히 오가는 동안 {her.name|은} 표정 변화 없이 시트 위 손끝만 살짝 오므렸다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "양쪽 가슴을 부드럽게 감싸 모은 채, 쇄골 바로 아래까지 끝이 나오도록 천천히 앞뒤로 움직였다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "가슴을 모은 양손의 엄지로 붉게 솟은 봉우리 끝을 살살 문지르며 허리를 느긋하게 움직였다."
        },
        {
          "id": "d3",
          "when": "game.sex_who == 'night_visit'",
          "text": "젖은 가슴골 사이로 질척한 소리를 내며 미끄러져 오갔다. 부드럽고 따뜻한 살이 빈틈없이 감싸 안았다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{>target}'…무거워…' {her.name|이} 잠결에 팔을 허공에 휘저었다. 얼른 몸을 들고 숨을 죽이자 팔이 다시 툭 떨어졌다."
        },
        {
          "id": "l2",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "숨이 살짝 막힌 듯 {her.name}의 입술이 벌어지며 가슴이 크게 들썩였다. 움직임을 멈추고 숨결이 고르게 돌아오기를 기다렸다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "순하게 잠든 {her.name}의 부드러운 가슴을 양손으로 모아 감싸고 천천히 앞뒤로 움직였다. 따뜻한 살결이 빈틈없이 감겼다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "{her.name}의 가슴골 사이로 쇄골 아래까지 느긋하게 오갔다. 잠결의 턱 밑에서 끝이 들락거려도 미간 한 번 찌푸리지 않았다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "반듯하게 누워 잠든 {her.name}의 하얀 가슴을 모아 천천히 움직였다. 고요한 얼굴 바로 아래로 젖은 소리가 낮게 번졌다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…무거워요…' 잠결에 팔을 살짝 들어 올렸다. 얼른 몸을 들고 숨을 죽였다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…아, 비켜… 무거워…' 팔을 휘저어 재빨리 몸을 띄우고 기다렸다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…조금 답답하네요…' 가슴이 크게 들썩여 즉시 움직임을 멈췄다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "젖은 가슴골을 천천히 오갈 때마다 순하게 잠든 {her.name}의 봉우리가 손바닥 아래서 금세 단단하게 굳어 갔다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "가슴 사이를 오갈 때마다 잠든 {her.name}의 숨결이 턱 밑에서 뜨겁게 흔들렸다. 손끝에 걸린 봉우리가 빳빳하게 서 있었다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "느리게 가슴골을 드나들자 차분하던 얼굴 아래로 뜨거운 열기가 번졌다. 하얀 가슴이 손안에서 부드럽게 떨렸다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "가슴 사이를 문지를 때마다 {her.name}의 숨이 얕게 끊겼다. 달아오른 살결 위로 가쁜 숨결이 떨어졌다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "가슴골을 지날 때마다 {her.name}의 어깨가 미세하게 움찔했다. 턱을 악물고 있으면서도 바짝 선 끝이 손끝에 빳빳하게 걸렸다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "느리게 오가는 마찰만으로 {her.name}의 호흡이 미세하게 흔들렸다. 고요한 얼굴 아래로 가슴의 열기가 눈에 띄게 짙어졌다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "뜨거운 가슴 사이를 천천히 오가자 잠든 {her.name}의 얼굴이 기분 좋은 듯 나른하게 풀렸다. 얕은 신음과 함께 부드러운 살결이 스스로 감싸 안듯 떨렸다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "젖은 가슴골을 느긋하게 오가자 잠든 {her.name}의 입술 사이로 나른한 신음이 흘렀다. 기분이 좋은 듯 두 가슴이 손안에서 부드럽게 부풀었다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "가슴을 모아 천천히 문지르자 고요하던 {her.name}의 입매가 희미하게 풀렸다. 쇄골 아래로 젖은 소리와 함께 얕은 신음이 번졌다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "젖은 마찰이 이어지자 {her.name}의 속눈썹이 촉촉하게 떨렸다. 턱 밑까지 번지는 열기에 입술을 꾹 물고 숨을 삼켰다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "가슴을 모아 문지를 때마다 {her.name}의 콧김이 거칠게 흩어졌다. 시트를 쥔 주먹이 하얗게 질리면서도 끝내 눈을 뜨지 않았다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "가슴골 사이로 전해지는 열기에 {her.name}의 고르던 숨결이 끝내 얕아졌다. 차분한 표정 너머로 목울대가 자주 움직였다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…흐응, 오빠… 따뜻해요…' 붉게 달아오른 가슴 사이를 오가자 잠든 채로 젖은 잠꼬대가 흘렀다. 입꼬리가 순하게 풀린 채 두 가슴이 잘게 떨렸다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…흐응, 오빠… 뜨거워…' 가슴골을 천천히 오갈 때마다 잠든 {her.name|이} 기분 좋은 듯 숨을 녹여 냈다. 붉어진 살결이 박자에 맞춰 떨렸다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…음, 오빠… 따뜻해…' 평소엔 들을 수 없는 나른한 반말이 잠결에 흘렀다. 단정하던 얼굴이 발그레해진 채 가슴이 부드럽게 들썩였다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…아, 뜨거…!' 무심결에 짧은 목소리가 흘러나왔다. 아차 싶어 입술을 꾹 다물었지만 가쁜 숨은 그대로 턱 밑에 닿았다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…으읏, 거긴…!' 참던 말끝이 툭 새어 나왔다. {her.name|은} 곧장 이를 악물고 눈을 질끈 감은 채 버텼다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…흡, 읏…' 나지막한 신음이 입 밖으로 툭 흘렀다. {her.name|은} 숨을 뚝 멈추고 다시 미동도 없이 굳었다."
        }
      ]
    },
    "night_visit.breasts.fast": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "가슴을 꽉 모아 빠르게 몰아붙이자 {her.name}의 목에서 참던 숨이 짧게 터져 나왔다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "거칠게 가슴 사이를 오가자 {her.name}의 가슴이 크게 흔들리며 젖은 신음이 새어 나왔다. 속눈썹이 젖은 채 떨렸다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "빠른 속도에 {her.name}의 뺨이 빨갛게 달아올랐다. 가쁜 숨을 내쉬면서도 두 눈은 끝까지 감고 있었다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "세게 모아 쥐고 몰아붙이자 {her.name}의 이마가 깊게 찌푸려졌다. 입술을 꽉 깨문 채 소리 한 번 내지 않고 버텼다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "거친 움직임에 어깨가 들썩이면서도 {her.name|은} 이불을 움켜쥔 채 끝내 잠든 척을 무너뜨리지 않았다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "빠르게 몰아붙이자 고르던 호흡이 끝내 얕게 끊어졌다. {her.name}의 하얀 가슴에 붉은 열기가 번져 올라왔다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "거친 마찰이 이어지는 동안에도 {her.name}의 얼굴은 차분했다. 다만 시트를 쥔 손끝이 팽팽하게 굳어 있었다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "양손으로 가슴을 꽉 모아 쥐고 허리를 빠르게 흔들었다. 젖은 가슴골 사이로 찰박이는 소리가 선명하게 울렸다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "끝이 {her.name}의 턱 밑을 툭툭 칠 만큼 세게 밀어 넣었다 뺐다. 하얀 살이 박자에 맞춰 출렁였다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{>target}'…숨 막혀…' {her.name|이} 고개를 좌우로 흔들며 앓는 소리를 냈다. 급히 손을 떼고 몸을 물렸다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "양손으로 가슴을 꽉 모아 쥐고 빠르게 흔들었다. 젖은 가슴골 사이로 찰박이는 소리가 울려도 {her.name|은} 깊이 잠들어 있었다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "끝이 {her.name}의 턱 밑을 툭툭 칠 만큼 거칠게 몰아붙였다. 하얀 살이 출렁이는데도 잠든 눈매는 열리지 않았다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "단정히 잠든 {her.name}의 가슴 사이로 사정없이 허리를 흔들었다. 쇄골 위로 젖은 윤기가 번져도 얼굴은 고요했다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…숨 막혀요…' 고개를 흔드는 기척에 급히 손을 떼고 물러났다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…야, 답답해…' 미간을 구기며 고개를 홱 돌려 얼른 몸을 뺐다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…숨이 막히네요…' 낮은 잠꼬대에 즉시 멈추고 숨을 죽였다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "가슴을 꽉 모아 빠르게 흔들자 단단히 선 봉우리가 스칠 때마다 잠든 {her.name}의 어깨가 작게 움찔했다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "거칠게 가슴 사이를 흔들자 젖은 소리가 방 안에 울렸다. 잠든 {her.name}의 숨결이 턱 밑에서 거세게 떨렸다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 2,
          "text": "빠르게 몰아붙이자 하얀 가슴 위로 붉은 열기가 빠르게 번졌다. 고요하던 {her.name}의 숨결이 얕게 흔들렸다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "빠른 마찰에 {her.name}의 목에서 여린 숨이 끊기듯 흘렀다. 붉어진 가슴이 출렁일 때마다 눈꼬리가 촉촉하게 젖었다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "거칠게 몰아붙이자 {her.name}의 턱이 굳으며 숨이 거칠어졌다. 이불을 쥔 채 끝까지 소리를 삼키며 버텼다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 1 and maehwa:dev_level('chest') < 3)",
          "priority": 4,
          "text": "거센 움직임에 고르던 숨결이 얕게 끊어졌다. {her.name}의 하얀 가슴에 뜨거운 열기가 빠르게 번졌다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "{>target}'…흐읏, 으응…' 뜨거운 가슴을 세게 모아 흔들자 잠든 {her.name}의 얼굴에 붉은 열기가 번지며 기분 좋은 듯 젖은 신음이 새어 나왔다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "{>target}'…하읏, 으응…' 사정없이 가슴 사이를 흔드는데도 잠든 얼굴이 나른하게 풀렸다. 붉어진 턱 밑으로 젖은 신음이 터졌다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') == 3)",
          "priority": 3,
          "text": "{>target}'…흐응, 읏…' 거센 움직임에 고요하던 {her.name}의 입술이 벌어지며 기분 좋은 신음이 새어 나왔다. 쇄골 위로 열기가 짙게 번졌다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "{>target}'…흐읏, 아…!' 참던 목소리가 무심결에 터져 나왔다. {her.name|은} 깜짝 놀라 입술을 꾹 깨물고 눈을 질끈 감았다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "{>target}'…앗, 잠…!' 반사적으로 튀어나온 말끝에 {her.name|은} 황급히 입을 다물고 시트를 꽉 움켜쥐었다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') == 3)",
          "priority": 5,
          "text": "{>target}'…으읏, 숨…' 흐트러진 숨과 함께 짧은 소리가 새어 나왔다. {her.name|은} 아차 싶어 숨을 삼키며 다시 미동도 없이 굳었다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…하아, 오빠… 좋아요…' 젖은 가슴골 사이를 사정없이 흔들자 잠든 {her.name}의 몸이 잘게 떨리며 애달프고 달큰한 잠꼬대를 흘렸다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…하아, 오빠… 더 세게…' 거칠게 몰아붙이자 평소엔 절대 안 부르던 호칭이 잠결에 터져 나왔다. 두 가슴이 박자에 맞춰 들썩였다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 4)",
          "priority": 4,
          "text": "{>target}'…아아, 오빠… 기분 좋아…' 단정하던 얼굴이 열기로 붉게 물든 채 경어가 풀린 잠꼬대가 흘렀다. 두 가슴이 손안에서 파르르 떨렸다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…안, 돼… 흐읏!' 울먹이는 말끝이 그대로 새어 나왔다. {her.name|은} 황급히 입술을 깨물고 다시 자는 척을 붙잡았다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…야, 진짜… 하읏!' 젖은 말끝이 왈칵 터졌다. 곧장 숨을 뚝 멈추고 눈을 감았지만 가슴은 거세게 들썩였다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('chest') >= 4)",
          "priority": 6,
          "text": "{>target}'…아, 읏…!' 단정하던 목소리가 끝내 갈라져 흘렀다. {her.name|은} 눈가가 젖은 채 황급히 입을 다물고 눈꺼풀을 닫아 걸었다."
        }
      ]
    },
    "night_visit.finger.start": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "손끝이 닿자마자 미지근한 물기가 묻어 나왔다. 잠든 몸이 이렇게까지 먼저 젖어 있을 리 없었다."
        },
        {
          "id": "v1",
          "when": "game.sex_who == 'night_visit' and (undress_stage(her, 'bottom') == 0)",
          "text": "잠옷 바지 고무줄을 엄지로 살짝 들어 올리고 그 사이로 손등을 미끄러뜨렸다. 따뜻한 아랫배 아래로 보드라운 굴곡이 손끝에 걸렸다."
        },
        {
          "id": "v2",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side') and not exposed(her, 'crotch'))",
          "text": "얇은 면 속옷 위로 손가락을 천천히 내렸다. 천 너머로 배어 나오는 열기가 손끝을 감쌌다."
        },
        {
          "id": "c1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone') and exposed(her, 'crotch'))",
          "text": "벌어진 허벅지 사이로 손을 천천히 내렸다. 스탠드 빛이 닿는 연한 틈새 위로 손가락 끝이 조심스레 내려앉았다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_act_level('sleep_finger') >= 3)",
          "priority": 3,
          "text": "손끝이 틈새에 닿자마자 미지근한 물기가 먼저 묻어 나왔다. 순하게 잠든 {her.name}의 아랫배가 스치는 손길만으로 작게 움찔했다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_act_level('sleep_finger') >= 3)",
          "priority": 3,
          "text": "허벅지 사이로 손가락을 내리자 이미 축축하게 젖은 감촉이 닿았다. 평소엔 곁도 안 주던 {her.name}의 아랫배가 잠결엔 순순히 움찔했다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_act_level('sleep_finger') >= 3)",
          "priority": 3,
          "text": "단정히 잠든 {her.name}의 틈새에 손끝을 대자마자 투명한 물기가 묻어 나왔다. 고요한 얼굴과 달리 안쪽 열기가 뜨거웠다."
        },
        {
          "id": "dv3_a",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and maehwa:dev_act_level('sleep_finger') >= 3)",
          "priority": 4,
          "text": "손가락이 닿는 순간 {her.name}의 허벅지가 파르르 떨렸다. 연한 틈새는 이미 뜨겁게 젖어 손끝을 감싸 왔다."
        }
      ]
    },
    "night_visit.finger.keep": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "손가락이 움직일 때마다 허벅지 안쪽이 파르르 떨리며 내 손목을 조여 왔다. 눈을 감고 버티는 사이에도 열기가 점점 짙어졌다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "젖어 가는 틈새를 느리게 문지르자 {her.name}의 숨이 가늘게 흔들렸다. 손끝에 묻어나는 물기가 눈에 띄게 불어나며 귓불이 붉어졌다."
        },
        {
          "id": "ag2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "손가락 한 마디를 천천히 밀어 넣자 {her.name}의 속눈썹이 젖은 듯 떨렸다. 소리가 새어 나갈까 봐 아랫입술을 꾹 깨물고 있었다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "민감한 곳을 살살 건드릴 때마다 {her.name}의 무릎이 안쪽으로 오므라들려다 멈췄다. 내 손을 막지 못한 채 힘이 풀렸다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "손가락이 닿는 순간 {her.name}의 두 허벅지에 힘이 꽉 들어갔다. 억지로 다리를 닫으려다 멈춘 채 턱을 악물고 숨만 참고 있었다."
        },
        {
          "id": "ap2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "젖은 안쪽을 천천히 파고들자 {her.name}의 아랫배가 딱딱하게 굳었다. 시트를 쥔 손등이 팽팽해졌지만 눈은 뜨지 않았다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "작은 물소리가 방 안에 울리자 {her.name}의 귀끝이 새빨개졌다. 코로 거친 숨을 뱉으면서도 끝까지 잠든 척을 무너뜨리지 않았다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "{her.name}의 얼굴은 여전히 고요했다. 하지만 안쪽으로 들어간 손가락을 감싸 오는 벽이 뜨겁게 수축하며 잦은 박동을 전했다."
        },
        {
          "id": "aa2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "호흡은 고르게 이어지는데 손끝을 적시는 애액은 점점 많아졌다. {her.name}의 발가락 끝이 시트 위에서 작게 오므라들었다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "같은 자리를 느리게 문지르자 {her.name}의 아랫배가 미세하게 떨렸다. 겉으로는 차분한 채 안쪽 열기만 짙어지고 있었다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "촉촉해진 틈새를 따라 검지를 천천히 앞뒤로 미끄러뜨렸다. 부드러운 살결이 손끝에 미끈하게 달라붙었다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "위쪽의 작은 돌기를 손가락 끝으로 둥글게 문질렀다. 잠든 몸의 아랫배가 아주 작게 움찔했다."
        },
        {
          "id": "d3",
          "when": "game.sex_who == 'night_visit'",
          "text": "젖은 입구 사이로 중지 한 마디를 조심스레 밀어 넣었다. 뜨겁고 부드러운 안쪽이 손가락을 빈틈없이 감쌌다."
        },
        {
          "id": "d4",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone') and exposed(her, 'crotch'))",
          "text": "다른 손으로 양쪽 살을 살짝 벌리고, 드러난 연분홍 틈새를 검지로 길게 쓸어 올렸다. 투명한 물기가 빛을 받아 번들거렸다."
        },
        {
          "id": "d5",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone') and not exposed(her, 'crotch'))",
          "text": "속옷 가장자리 틈으로 손가락을 밀어 넣어 천 안쪽에서 천천히 움직였다. 축축해진 면이 손등에 닿았다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{>target}'…추워…' {her.name|이} 무릎을 배 쪽으로 끌어올리며 웅크렸다. 얼른 손을 빼내고 잠잠해지기를 기다렸다."
        },
        {
          "id": "l2",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{>target}'…응, 아직 자야 하는데…' 흐린 잠꼬대가 떨어졌다. 손목이 그 자리에 굳은 채 한참을 숨죽였다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "잠든 {her.name}의 연한 틈새를 손끝으로 천천히 쓸어 올렸다. 순한 숨결이 이어지는 사이, 손가락 끝에 미지근한 물기가 조금씩 맺혔다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "평소엔 곁도 안 주던 {her.name}의 허벅지 사이로 손가락을 조심스레 넣었다. 잠결의 뜨거운 안쪽이 아무 경계 없이 손끝을 감쌌다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "단정히 잠든 {her.name}의 안쪽을 검지 끝으로 느리게 문질렀다. 차분한 표정 아래로 투명한 애액이 조용히 배어 나왔다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…오빠… 추워요…' {her.name|이} 무릎을 끌어올리며 웅크렸다. 얼른 손을 빼고 숨을 죽였다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…아, 추워… 이불…' 다리를 걷어차며 뒤척였다. 급히 손을 빼내고 얼어붙듯 기다렸다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…창문 닫았나요…' 잠결에 나지막이 중얼거렸다. 손목을 멈춘 채 숨소리가 잦아들기를 기다렸다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_act_level('sleep_finger') >= 1 and maehwa:dev_act_level('sleep_finger') < 3)",
          "priority": 2,
          "text": "연한 틈새를 천천히 문지르자 금세 애액이 배어 나오며 순하게 잠든 {her.name}의 아랫배가 작게 움찔했다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_act_level('sleep_finger') >= 1 and maehwa:dev_act_level('sleep_finger') < 3)",
          "priority": 2,
          "text": "손가락을 천천히 밀어 넣자 잠든 {her.name}의 안쪽이 금세 젖어 들며 부드럽게 감겨 왔다. 무릎이 힘없이 바깥으로 풀렸다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_act_level('sleep_finger') >= 1 and maehwa:dev_act_level('sleep_finger') < 3)",
          "priority": 2,
          "text": "느린 손놀림만으로 투명한 물기가 손가락을 적셨다. 차분하던 {her.name}의 숨결이 반 박자 얕아졌다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_act_level('sleep_finger') >= 1 and maehwa:dev_act_level('sleep_finger') < 3)",
          "priority": 4,
          "text": "손가락이 안쪽을 스치자 {her.name}의 숨이 여리게 끊겼다. 따뜻한 살결이 금세 젖어 들며 무릎이 잘게 떨렸다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_act_level('sleep_finger') >= 1 and maehwa:dev_act_level('sleep_finger') < 3)",
          "priority": 4,
          "text": "젖은 입구를 문지르자 {her.name}의 허벅지에 힘이 꽉 들어갔다. 쉽게 반응하는 몸이 분한 듯 입술을 깨물고 버텼다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_act_level('sleep_finger') >= 1 and maehwa:dev_act_level('sleep_finger') < 3)",
          "priority": 4,
          "text": "느린 손놀림만으로 애액이 손가락을 흥건히 적셨다. {her.name|은} 평정심을 유지하려 시트를 꾹 눌렀다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_act_level('sleep_finger') == 3)",
          "priority": 3,
          "text": "젖은 안쪽을 천천히 휘젓자 뜨거운 벽이 손가락을 빨아들이듯 조여 왔다. 잠든 {her.name}의 얼굴이 기분 좋은 듯 풀리며 얕은 신음이 흘렀다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_act_level('sleep_finger') == 3)",
          "priority": 3,
          "text": "안쪽 천장을 천천히 쓸어 올리자 잠든 {her.name}의 골반이 기분 좋은 듯 슬며시 들렸다. 무방비한 입술 사이로 나른한 신음이 새어 나왔다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_act_level('sleep_finger') == 3)",
          "priority": 3,
          "text": "느긋하게 안쪽을 문지르자 고요하던 {her.name}의 입매가 희미하게 풀렸다. 뜨거운 살이 손가락을 꽉 물며 얕은 숨결이 흩어졌다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_act_level('sleep_finger') == 3)",
          "priority": 5,
          "text": "손끝이 민감한 곳을 건드릴 때마다 {her.name}의 골반이 작게 들썩였다. 소리가 새어 나갈까 봐 아랫입술을 꾹 깨물고 떨었다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_act_level('sleep_finger') == 3)",
          "priority": 5,
          "text": "안쪽 천장을 천천히 쓸어 올리자 {her.name}의 아랫배가 크게 떨렸다. 거친 콧김을 삼키며 간신히 자는 척을 붙잡고 있었다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_act_level('sleep_finger') == 3)",
          "priority": 5,
          "text": "젖은 소리가 방 안에 번지자 고르던 호흡이 끝내 얕아졌다. {her.name}의 안쪽 살이 손가락을 꽉 물며 맥박처럼 조였다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_act_level('sleep_finger') >= 4)",
          "priority": 4,
          "text": "{>target}'…흐응, 오빠… 거기 좋아요…' 손가락을 넣자마자 뜨거운 안쪽이 흠뻑 젖어 감겨 왔다. 좋은 꿈이라도 꾸는지 잠든 무릎이 절로 벌어지며 잘게 떨렸다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_act_level('sleep_finger') >= 4)",
          "priority": 4,
          "text": "{>target}'…흐응, 오빠… 거기 좋아…' 젖은 안쪽이 손가락을 빨아들이듯 감싸 안았다. 평소엔 절대 부르지 않던 호칭과 함께 잠든 허리가 내 손 쪽으로 들려 올라왔다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_act_level('sleep_finger') >= 4)",
          "priority": 4,
          "text": "{>target}'…음, 오빠… 기분 좋아…' 평소엔 늘 존댓말을 지키던 입술에서 나른한 반말이 흘렀다. 단정하던 얼굴이 발그레해진 채 안쪽이 뜨겁게 조여 왔다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_act_level('sleep_finger') >= 4)",
          "priority": 6,
          "text": "{>target}'…거, 거기… 읏!' 무심결에 짧은 말끝이 새어 나왔다. 아차 싶어 황급히 입술을 깨물고 숨을 멈췄지만 안쪽은 뜨겁게 조여 왔다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_act_level('sleep_finger') >= 4)",
          "priority": 6,
          "text": "{>target}'…으읏, 거긴…!' 반사적으로 튀어나온 소리에 {her.name}의 허벅지가 굳었다. 곧장 이를 악물고 눈을 질끈 감았다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_act_level('sleep_finger') >= 4)",
          "priority": 6,
          "text": "{>target}'…흡, 아…!' 차분하던 입술에서 젖은 숨이 툭 흘렀다. {her.name|은} 놀란 듯 숨을 삼키고 다시 미동도 없이 굳었다."
        }
      ]
    },
    "night_visit.finger.fast": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "손가락을 빠르게 몰아붙이자 질척한 소리가 새벽 방에 번졌다. {her.name}의 골반이 작게 들썩이며 참던 숨이 터졌다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "안쪽을 빠르게 휘젓자 {her.name}의 목에서 젖은 신음이 끊기듯 새어 나왔다. 감긴 눈꺼풀 사이로 눈물이 배어 나오며 허벅지가 떨렸다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "손목에 힘을 실어 몰아붙일수록 {her.name}의 숨이 가빠졌다. 붉어진 얼굴을 베개에 파묻은 채 이불 끝을 움켜쥐었다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "거칠게 안쪽을 긁어 올리자 {her.name}의 허리가 순간 뻣뻣하게 떴다. 입술을 꽉 깨문 채 코로만 거친 숨을 뿜었다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "빠른 손놀림에 {her.name}의 허벅지가 내 손목을 세게 조였다. 당장이라도 차낼 듯 긴장하면서도 끝내 눈을 뜨지 않았다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "빠르게 몰아붙이자 고르던 호흡이 끝내 얕게 끊어졌다. 안쪽 벽이 손가락을 꽉 조이며 뜨거운 애액이 손바닥까지 흘렀다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "거친 자극이 이어지는 동안에도 {her.name}의 얼굴은 크게 흐트러지지 않았다. 다만 시트를 쥔 손끝과 떨리는 아랫배만은 감추지 못했다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "손가락 하나를 더 보태 두 개를 나란히 밀어 넣고 빠르게 움직였다. 젖은 안쪽에서 찰박이는 소리가 선명하게 울렸다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "손목에 힘을 실어 안쪽 천장을 긁듯 몰아붙였다. 잠든 몸의 무릎이 조금씩 바깥으로 벌어졌다."
        },
        {
          "id": "d3",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone') and exposed(her, 'crotch'))",
          "text": "드러난 입구에 두 손가락을 깊숙이 넣고 빠르게 들락거렸다. 붉게 달아오른 살결 위로 투명한 물기가 흘러넘쳤다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{her.name|이} 앓는 소리를 내며 다리를 크게 뒤척였다. 얼른 손을 빼내고 침대 가에 몸을 붙인 채 숨을 죽였다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "두 손가락을 나란히 넣어 빠르게 움직였다. 잠든 {her.name}의 무릎이 조금씩 벌어지며 찰박이는 소리가 새벽 방에 번졌다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "손목에 힘을 실어 안쪽을 거칠게 몰아붙였다. 잠에 빠진 {her.name}의 아랫배가 반사적으로 움찔거려도 눈은 감긴 채였다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "젖은 안쪽을 빠르게 휘저었다. 늘 흐트러짐 없던 {her.name}의 허벅지 안쪽으로 투명한 물기가 흘러내려도 얼굴은 고요했다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…으응, 이상해요…' {her.name|이} 다리를 오므리며 뒤척였다. 재빨리 손을 빼고 숨을 죽였다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…야, 뭐야…' 다리를 크게 뒤척이며 앓는 소리를 냈다. 급히 손을 빼고 물러났다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…조금 이상한 꿈을…' 낮게 중얼거리며 무릎을 당겼다. 얼른 손을 거두고 기다렸다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_act_level('sleep_finger') >= 1 and maehwa:dev_act_level('sleep_finger') < 3)",
          "priority": 2,
          "text": "두 손가락으로 빠르게 휘젓자 젖은 안쪽에서 찰박이는 소리가 크게 번지며 잠든 {her.name}의 아랫배가 움찔했다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_act_level('sleep_finger') >= 1 and maehwa:dev_act_level('sleep_finger') < 3)",
          "priority": 2,
          "text": "손목에 힘을 실어 빠르게 몰아붙이자 잠든 {her.name}의 허벅지가 작게 떨렸다. 젖은 소리가 방 안에 울려도 눈은 감긴 채였다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_act_level('sleep_finger') >= 1 and maehwa:dev_act_level('sleep_finger') < 3)",
          "priority": 2,
          "text": "빠르게 안쪽을 휘젓자 투명한 애액이 손등까지 흘렀다. 고요하던 {her.name}의 숨결이 얕게 흔들렸다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_act_level('sleep_finger') >= 1 and maehwa:dev_act_level('sleep_finger') < 3)",
          "priority": 4,
          "text": "빠르게 몰아붙이자 {her.name}의 숨이 가늘게 흩어졌다. 뜨거운 물기가 손등까지 번지며 눈꼬리가 촉촉해졌다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_act_level('sleep_finger') >= 1 and maehwa:dev_act_level('sleep_finger') < 3)",
          "priority": 4,
          "text": "안쪽을 거칠게 긁어 올리자 {her.name}의 허리가 살짝 떴다. 입술을 꽉 깨물고 끝내 소리를 눌렀다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_act_level('sleep_finger') >= 1 and maehwa:dev_act_level('sleep_finger') < 3)",
          "priority": 4,
          "text": "거친 손놀림에 고르던 숨결이 흐트러졌다. 뜨거운 애액이 손등까지 흐르는데도 눈꺼풀만은 굳게 감겨 있었다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_act_level('sleep_finger') == 3)",
          "priority": 3,
          "text": "{>target}'…흐읏, 으응…' 뜨거운 안쪽을 빠르게 몰아붙이자 잠든 {her.name}의 얼굴에 붉은 기운이 돌며 골반이 기분 좋은 듯 절로 들썩였다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_act_level('sleep_finger') == 3)",
          "priority": 3,
          "text": "{>target}'…하읏, 으응…' 거칠게 긁어 올리는데도 잠든 {her.name}의 얼굴이 나른하게 풀렸다. 두 다리가 벌어지며 젖은 신음이 터졌다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_act_level('sleep_finger') == 3)",
          "priority": 3,
          "text": "{>target}'…흐응, 읏…' 빠른 손놀림에 차분하던 {her.name}의 입술이 벌어지며 기분 좋은 신음이 흘렀다. 안쪽 벽이 손가락을 꽉 조였다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_act_level('sleep_finger') == 3)",
          "priority": 5,
          "text": "{>target}'…아, 안 돼…!' 참던 목소리가 무심결에 터져 나왔다. {her.name|은} 깜짝 놀라 입술을 꽉 깨물고 눈을 질끈 감았다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_act_level('sleep_finger') == 3)",
          "priority": 5,
          "text": "{>target}'…앗, 잠깐…!' 반사적으로 새어 나온 소리에 어깨가 굳었다. 곧장 숨을 뚝 멈추고 아무 일 없던 듯 버텼다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_act_level('sleep_finger') == 3)",
          "priority": 5,
          "text": "{>target}'…으읏, 거기…' 절제하던 숨결이 짧은 말끝으로 새어 나왔다. {her.name|은} 아차 싶어 숨을 삼키며 시트를 움켜쥐었다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_act_level('sleep_finger') >= 4)",
          "priority": 4,
          "text": "{>target}'…하아, 오빠… 좋아요…!' 흠뻑 젖은 안쪽을 사정없이 휘젓자 잠든 몸이 활처럼 휘며 뜨거운 애액과 함께 달큰한 잠꼬대가 쏟아졌다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_act_level('sleep_finger') >= 4)",
          "priority": 4,
          "text": "{>target}'…하아, 오빠… 더 빨리…!' 거칠게 몰아붙이자 잠든 {her.name|이} 스스로 허리를 흔들듯 들썩이며 보채는 잠꼬대를 흘렸다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_act_level('sleep_finger') >= 4)",
          "priority": 4,
          "text": "{>target}'…아아, 오빠… 거기, 너무 좋아…!' 늘 고요하던 얼굴이 열기로 녹아내렸다. 경어마저 잊은 잠꼬대와 함께 뜨거운 애액이 흘러넘쳤다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_act_level('sleep_finger') >= 4)",
          "priority": 6,
          "text": "{>target}'…거, 거기 안… 아읏!' 울먹이는 말끝이 그대로 새어 나왔다. {her.name|은} 두 귀까지 새빨개진 채 황급히 입술을 깨물고 눈을 감았다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_act_level('sleep_finger') >= 4)",
          "priority": 6,
          "text": "{>target}'…야, 그만… 하읏!' 짧은 비명 같은 말이 왈칵 터지다 끊겼다. 아차 싶어 입을 꾹 다물었지만 허벅지는 거세게 떨렸다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_act_level('sleep_finger') >= 4)",
          "priority": 6,
          "text": "{>target}'…아, 잠… 읏!' 단정하던 목소리가 반사적으로 갈라져 흘렀다. {her.name|은} 눈가가 젖은 채 황급히 숨을 죽이고 눈을 감았다."
        }
      ]
    },
    "night_visit.lick.start": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "허벅지 사이에 얼굴을 묻자 뺨에 닿는 살결이 유난히 뜨거웠다. 힘없이 풀려 있어야 할 두 다리가 바짝 긴장한 채 떨리고 있었다."
        },
        {
          "id": "v1",
          "when": "game.sex_who == 'night_visit'",
          "text": "두 무릎 사이로 몸을 낮추고 허벅지 안쪽에 뺨을 기댔다. 따뜻한 체취가 코끝을 채우는 사이, 젖은 틈새에 조심스레 입술을 댔다."
        },
        {
          "id": "v2",
          "when": "game.sex_who == 'night_visit'",
          "text": "접혀 있던 다리를 양손으로 천천히 벌려 놓고, 스탠드 빛이 닿는 연한 살 위로 혀끝을 살며시 올려놓았다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 3)",
          "priority": 3,
          "text": "입김만 닿았는데도 순하게 잠든 {her.name}의 아랫배가 작게 움찔했다. 붉게 부풀어 오른 작은 돌기가 이미 혀끝을 맞고 있었다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 3)",
          "priority": 3,
          "text": "허벅지 사이에 얼굴을 묻자 이미 달아오른 체취가 코끝을 찔렀다. 혀끝이 스치는 순간 잠든 {her.name}의 다리가 반사적으로 떨렸다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 3)",
          "priority": 3,
          "text": "위쪽의 숨소리는 고요한데, 혀끝을 대자마자 붉게 부푼 끝이 뜨겁게 닿았다. 잠든 {her.name}의 허벅지가 아주 작게 움찔했다."
        },
        {
          "id": "dv3_a",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and maehwa:dev_level('clit') >= 3)",
          "priority": 4,
          "text": "혀끝이 닿는 순간 {her.name}의 허벅지가 파르르 떨리며 내 뺨에 닿았다. 연한 틈새는 이미 뜨겁게 젖어 있었다."
        }
      ]
    },
    "night_visit.lick.keep": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "혀끝이 닿을 때마다 양쪽 허벅지가 미세하게 떨리며 내 뺨을 감쌌다. 깨어 있으면서도 밀어내지 않은 채 받아내고 있었다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "아래에서 위로 길게 핥아 올리자 {her.name}의 아랫배가 작게 들썩였다. 위쪽에서 숨을 삼키는 여린 기척과 함께 물기가 금세 번졌다."
        },
        {
          "id": "ag2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "민감한 곳을 입술로 감싸 빨아들이자 {her.name}의 허벅지가 파르르 떨렸다. 소리를 죽이려 애쓰는 짧은 한숨이 어둠 속에 떨어졌다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "혀끝으로 틈새를 벌려 핥을 때마다 {her.name}의 몸이 조금씩 힘을 잃고 내 입술 쪽으로 내려앉았다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "혀가 닿는 순간 {her.name}의 두 다리가 뻣뻣하게 굳어 내 머리를 끼웠다. 당장이라도 발로 밀어낼 것처럼 힘이 들어갔지만 거기서 멈췄다."
        },
        {
          "id": "ap2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "젖은 소리가 날 때마다 {her.name}의 아랫배에 힘이 바짝 들어갔다. 위쪽에서 꾹 참은 거친 숨소리가 들려왔다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "입술로 세게 빨아들이자 {her.name}의 허리가 순간 떴다가 내려앉았다. 허벅지 안쪽이 뜨겁게 달아오른 채 꿋꿋이 버티고 있었다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "위쪽에서는 아무 소리도 들리지 않았다. 하지만 혀끝에 닿은 살결이 빠르게 젖어 들었고, 뺨에 닿은 허벅지의 맥박이 세차게 뛰었다."
        },
        {
          "id": "aa2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "혀를 안쪽으로 밀어 넣자 따뜻한 살이 미세하게 수축하며 감겨 왔다. {her.name|은} 숨소리 하나 흐트러뜨리지 않은 채 그 감각을 견디고 있었다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "민감한 곳을 천천히 핥아 올리자 {her.name}의 발가락이 살짝 오므라들었다. 그 작은 움직임만이 깨어 있다는 증거였다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "혀바닥을 넓게 붙여 아래에서 위까지 천천히 핥아 올렸다. 미지근한 물기가 혀끝에 묻어나며 달큰한 향이 짙어졌다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "살짝 부풀어 오른 위쪽 끝을 혀끝으로 톡톡 건드리며 원을 그렸다. 잠든 몸의 아랫배가 부드럽게 움찔했다."
        },
        {
          "id": "d3",
          "when": "game.sex_who == 'night_visit'",
          "text": "입술로 부드러운 살을 둥글게 감싸 안고 천천히 빨아들였다. 젖은 소리가 고요한 방 안에 나지막하게 깔렸다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{her.name|이} 잠결에 두 다리를 오므리는 바람에 내 머리가 허벅지 사이에 끼였다. 숨을 죽이고 가만히 있자 이내 힘이 풀리며 다리가 벌어졌다."
        },
        {
          "id": "l2",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{her.name}의 손이 아래로 내려와 내 머리카락을 스쳤다. 숨이 멎을 뻔했지만, 손은 힘없이 침대 시트 위로 툭 떨어졌다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "잠든 {her.name}의 허벅지 사이에 뺨을 대고 혀끝으로 천천히 핥아 올렸다. 달큰한 체취와 함께 아랫배가 부드럽게 움찔했다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "무방비하게 벌어진 {her.name}의 다리 사이로 얼굴을 묻고 입술로 감싸 빨았다. 낮엔 상상도 못 할 틈새가 잠결엔 순순히 젖어 들었다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "고요한 어둠 속에서 {her.name}의 연한 살결을 혀바닥으로 길게 쓸어 올렸다. 위쪽의 숨소리는 평온한데 혀끝에 닿은 곳은 뜨거웠다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…간지러워요…' 두 다리가 안쪽으로 오므라들어 내 머리가 끼였다. 숨을 죽이고 기다리자 이내 힘이 풀렸다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…아, 뭐가 닿아…' {her.name|이} 무릎을 확 당겼다. 재빨리 고개를 빼고 숨을 멈췄다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…누구세요…' 낮고 차분한 잠꼬대에 심장이 철렁했다. 고개를 낮춘 채 숨이 다시 깊어지기를 기다렸다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 2,
          "text": "혀끝으로 위쪽 돌기를 살살 굴리자 연한 살결이 금세 부풀며 순하게 잠든 {her.name}의 아랫배가 부드럽게 떨렸다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 2,
          "text": "입술로 감싸 천천히 빨아들이자 잠든 {her.name}의 허벅지가 살짝 흔들렸다. 젖은 소리가 번지며 물기가 금세 고였다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 2,
          "text": "혀바닥으로 길게 쓸어 올리자 뺨에 닿은 허벅지 안쪽이 뜨겁게 달아올랐다. 차분하던 숨결이 반 박자 얕아졌다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 4,
          "text": "혀로 길게 핥아 올리자 {her.name}의 허벅지가 파르르 떨렸다. 위쪽에서 숨을 삼키는 여린 기척이 어둠 속에 떨어졌다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 4,
          "text": "부풀어 오른 끝을 입술로 감싸자 {her.name}의 두 다리가 뻣뻣하게 굳었다. 꾹 참은 거친 숨이 위쪽에서 들려왔다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 4,
          "text": "혀끝이 스칠 때마다 뺨에 닿은 허벅지의 맥박이 빨라졌다. {her.name|은} 숨소리 하나 흐트러뜨리지 않은 채 버텼다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') == 3)",
          "priority": 3,
          "text": "부풀어 오른 돌기를 입술로 감싸 빨자 잠든 {her.name}의 허리가 살짝 들렸다. 기분이 좋은 듯 위쪽에서 나른하고 얕은 신음이 새어 나왔다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') == 3)",
          "priority": 3,
          "text": "혀끝으로 집요하게 굴리자 잠든 {her.name}의 골반이 기분 좋은 듯 내 입술 쪽으로 내려앉았다. 무방비한 신음이 어둠 속에 떨어졌다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') == 3)",
          "priority": 3,
          "text": "젖은 틈새를 느리게 핥아 올리자 고요하던 위쪽에서 나른한 한숨이 흘렀다. 기분이 좋은 듯 두 다리에 힘이 스르르 풀렸다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') == 3)",
          "priority": 5,
          "text": "혀끝으로 집요하게 굴릴 때마다 {her.name}의 골반이 내 입술 쪽으로 내려앉았다. 위쪽에서 입술을 깨물며 참는 숨이 떨렸다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') == 3)",
          "priority": 5,
          "text": "젖은 끝을 빨아 올리자 {her.name}의 허벅지가 내 머리를 꽉 끼우며 떨렸다. 콧김이 거칠게 흩어지면서도 눈은 열리지 않았다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') == 3)",
          "priority": 5,
          "text": "젖은 틈새를 천천히 핥아 올리자 고르던 호흡이 끝내 얕아졌다. {her.name}의 발끝이 시트 위에서 팽팽하게 오므라들었다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 4)",
          "priority": 4,
          "text": "{>target}'…흐응, 오빠… 기분 좋아요…' 붉게 부푼 그곳을 혀로 쓸어 올리자 잠든 채로 녹아내리는 잠꼬대가 흘렀다. 애액이 턱까지 흥건하게 번지며 두 다리가 부드럽게 벌어졌다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 4)",
          "priority": 4,
          "text": "{>target}'…흐응, 오빠… 거기 좋아…' 혀끝이 스칠 때마다 잠든 {her.name|이} 기분 좋은 듯 허리를 비비적거렸다. 뜨거운 물기가 턱을 타고 흘러내렸다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 4)",
          "priority": 4,
          "text": "{>target}'…음, 오빠… 좋아…' 늘 단정하던 위쪽에서 말끝이 풀린 반말이 떨어졌다. 뺨에 닿은 허벅지가 기분 좋은 듯 파르르 떨렸다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 4)",
          "priority": 6,
          "text": "{>target}'…하읏, 거, 기…!' 위쪽에서 무심결에 짧은 목소리가 떨어졌다. 곧장 숨을 뚝 멈췄지만 내 뺨을 감싼 허벅지는 거세게 떨렸다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 4)",
          "priority": 6,
          "text": "{>target}'…으읏, 하지…!' 참던 말끝이 툭 새어 나오다 끊겼다. 아차 싶어 두 다리에 힘을 주었지만 뜨거운 열기는 그대로 전해졌다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 4)",
          "priority": 6,
          "text": "{>target}'…흡, 읏…!' 늘 고요하던 위쪽에서 젖은 신음이 툭 떨어졌다. {her.name|은} 황급히 숨을 삼키고 미동도 없이 굳었다."
        }
      ]
    },
    "night_visit.lick.fast": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "입술을 떼지 않고 빠르게 혀를 놀리자 {her.name}의 허벅지가 세차게 떨렸다. 참지 못한 숨이 위쪽에서 짧게 터졌다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "거칠게 빨아들이며 혀를 휘젓자 {her.name}의 목에서 젖은 신음이 새어 나왔다. 두 다리가 내 머리를 감싸듯 가늘게 떨렸다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "숨 쉴 틈 없이 몰아붙이자 {her.name}의 골반이 작게 들썩이며 뜨거운 애액이 쏟아지듯 번졌다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "빠른 혀놀림에 {her.name}의 허벅지가 내 관자놀이를 세게 조였다. 위쪽에서 이를 악물고 숨을 삼키는 소리가 들렸다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "거세게 빨아 올릴 때마다 {her.name}의 아랫배가 딱딱하게 굳었다가 떨렸다. 끝까지 소리를 내지 않으려 안간힘을 쓰고 있었다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "안쪽까지 혀를 찔러 넣고 빠르게 흔들자 고르던 숨소리가 끝내 흐트러졌다. 뜨거운 살이 혀를 꽉 물며 떨렸다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "거친 자극이 이어지자 {her.name}의 손이 시트를 움켜쥐는 소리가 들렸다. 뺨에 닿은 피부는 불덩이처럼 달아올라 있었다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "부풀어 오른 끝을 입술로 단단히 물고 혀끝을 빠르게 튕겼다. 젖은 소리가 거칠어지며 침과 애액이 턱까지 흘렀다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "혀를 뾰족하게 세워 입구 안쪽을 깊숙이 휘저었다. 잠든 몸의 무릎이 조금씩 떨리며 벌어졌다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{her.name|이} 무릎을 끌어당기며 알 수 없는 잠꼬대를 중얼거렸다. 재빨리 얼굴을 떼고 바닥에 몸을 낮췄다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "입술로 감싸 문 채 혀끝을 빠르게 놀렸다. 잠든 {her.name}의 허벅지가 가늘게 떨리며 투명한 물기가 턱까지 흘렀다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "혀를 세워 안쪽을 거칠게 휘저었다. 잠결의 {her.name|은} 무릎이 조금씩 흔들릴 뿐 끝내 깨어나지 않았다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "거칠게 빨아 올리며 혀를 놀렸다. 젖은 소리가 방 안에 번지는데도 {her.name}의 숨결은 조금 얕아졌을 뿐 고요했다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…오빠, 안 돼요…' 꿈속인지 여린 말이 흘러나왔다. 얼른 얼굴을 떼고 바닥에 엎드려 숨을 죽였다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…저리 가…' 무릎을 끌어당기며 짜증 섞인 잠꼬대를 했다. 재빨리 몸을 물렸다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…그만하세요…' 잠결의 정중한 제지에 얼른 고개를 들고 숨을 멈췄다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 2,
          "text": "빠르게 혀끝을 튕기자 작은 돌기가 단단히 서며 순하게 잠든 {her.name}의 무릎이 작게 떨렸다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 2,
          "text": "거세게 빨아 올리자 잠든 {her.name}의 허벅지가 내 뺨을 감싸듯 흔들렸다. 투명한 물기가 턱까지 번졌다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 2,
          "text": "빠른 혀놀림에 젖은 소리가 커졌다. 고요하던 {her.name}의 숨결이 얕게 흔들리며 아랫배가 움찔했다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 4,
          "text": "거칠게 빨아 올리자 {her.name}의 골반이 작게 들썩였다. 예전보다 훨씬 찌릿한 자극에 젖은 숨이 터졌다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 4,
          "text": "빠른 혀놀림에 {her.name}의 허벅지가 관자놀이를 세게 조였다. 위쪽에서 이를 악물고 버티는 기척이 선명했다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 4,
          "text": "거세게 몰아붙이자 고르던 숨소리가 끊어졌다. 시트를 쥔 손소리와 함께 뜨거운 애액이 번졌다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') == 3)",
          "priority": 3,
          "text": "{>target}'…흐읏, 아응…' 단단히 선 끝을 세게 빨아 올리자 잠든 {her.name}의 골반이 내 입술에 비비듯 들썩이며 기분 좋은 신음이 터졌다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') == 3)",
          "priority": 3,
          "text": "{>target}'…하읏, 으응…' 숨 쉴 틈 없이 핥아 올리자 잠든 {her.name}의 두 다리가 기분 좋은 듯 내 머리를 부드럽게 감쌌다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') == 3)",
          "priority": 3,
          "text": "{>target}'…흐응, 읏…' 거친 혀놀림에 차분하던 위쪽에서 젖은 신음이 흘렀다. 뜨거운 살결이 혀 위에서 잘게 떨렸다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') == 3)",
          "priority": 5,
          "text": "{>target}'…아, 읏…!' 무심결에 떨리는 신음이 터져 나왔다. {her.name|은} 황급히 입술을 깨물며 다시 숨을 죽였다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') == 3)",
          "priority": 5,
          "text": "{>target}'…하읏, 야…!' 참던 목소리가 툭 튀어나오다 끊겼다. 곧바로 숨을 멈추고 뻣뻣하게 굳었다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') == 3)",
          "priority": 5,
          "text": "{>target}'…으읏, 잠…' 흐트러진 숨과 함께 짧은 말끝이 흘렀다. {her.name|은} 아차 싶어 입을 다물고 시트를 꽉 쥐었다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 4)",
          "priority": 4,
          "text": "{>target}'…하아, 오빠… 거기 좋아요…!' 붉게 부푼 끝을 사정없이 핥아 올리자 잠든 몸이 기분 좋은 듯 파르르 떨리며 애달픈 잠꼬대가 쏟아졌다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 4)",
          "priority": 4,
          "text": "{>target}'…하아, 오빠… 더 핥아…!' 거칠게 빨아 올리자 잠든 {her.name}의 허리가 활처럼 들리며 보채는 잠꼬대가 터져 나왔다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 4)",
          "priority": 4,
          "text": "{>target}'…아아, 오빠… 너무 좋아… 더…!' 고요하던 위쪽에서 경어가 무너진 황홀한 잠꼬대가 떨어졌다. 애액이 턱을 넘어 흥건히 번졌다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 4)",
          "priority": 6,
          "text": "{>target}'…안, 돼요… 아읏!' 울먹이는 말끝이 그대로 새어 나왔다. {her.name|은} 눈가가 젖은 채 황급히 입술을 깨물고 눈을 질끈 감았다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 4)",
          "priority": 6,
          "text": "{>target}'…그만, 진짜… 하읏!' 참지 못한 짧은 말이 왈칵 터졌다. 곧장 숨을 뚝 멈추고 자는 척을 붙잡았지만 다리는 거세게 떨렸다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 4)",
          "priority": 6,
          "text": "{>target}'…아, 거기… 읏!' 젖은 신음이 끝내 입 밖으로 흘렀다. {her.name|은} 스스로 놀란 듯 숨을 들이켜고 필사적으로 눈을 감았다."
        }
      ]
    },
    "night_visit.thighs.start": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "허벅지 사이에 밀어 넣는 순간, 두 다리가 흠칫 굳으며 안쪽으로 힘이 들어갔다. 잠든 척하고 있지만 잔뜩 긴장한 기색이 고스란히 전해졌다."
        },
        {
          "id": "v1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'side'))",
          "text": "모로 누운 {her.name}의 등 뒤로 바짝 붙어 누웠다. 포개진 두 허벅지 사이 좁은 틈으로 조심스레 단단해진 것을 밀어 넣었다."
        },
        {
          "id": "v2",
          "when": "game.sex_who == 'night_visit'",
          "text": "살짝 붙어 있던 무릎 사이를 양손으로 천천히 벌려 안쪽에 끼워 넣은 뒤, 다시 두 허벅지를 부드럽게 모아 감쌌다."
        },
        {
          "id": "p1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'prone'))",
          "text": "엎드린 {her.name}의 몸 위로 체중이 실리지 않게 양팔을 짚어 버텼다. 모인 두 허벅지 사이로 천천히 허리를 내렸다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 3)",
          "priority": 3,
          "text": "순하게 잠든 {her.name}의 허벅지 사이에 밀어 넣자마자 젖은 틈새의 열기가 끝을 감쌌다. 따뜻한 살결이 닿는 것만으로 작게 움찔했다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 3)",
          "priority": 3,
          "text": "탄탄한 두 허벅지 사이로 끼워 넣자 이미 축축하게 젖은 틈새가 매끄럽게 스쳤다. 잠든 {her.name}의 다리가 반사적으로 작게 떨렸다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 3)",
          "priority": 3,
          "text": "가지런히 모인 {her.name}의 허벅지 사이에 허리를 내리자마자 뜨거운 열기가 감싸 왔다. 고요한 숨결 아래로 틈새가 이미 젖어 있었다."
        },
        {
          "id": "dv3_a",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and maehwa:dev_level('clit') >= 3)",
          "priority": 4,
          "text": "허벅지 사이로 스치는 순간 {her.name}의 숨이 뚝 끊겼다. 틈새가 이미 축축하게 젖어 매끄럽게 미끄러졌다."
        }
      ]
    },
    "night_visit.thighs.keep": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "허리를 움직일 때마다 허벅지 안쪽이 잘게 떨리며 조여 왔다. 숨죽인 체온이 맞닿은 살결 너머로 뜨겁게 번졌다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "허벅지 사이를 천천히 오가자 {her.name}의 숨이 가늘게 흔들렸다. 귀끝까지 붉어진 채 다리에 힘을 풀고 내 움직임을 받아냈다."
        },
        {
          "id": "ag2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "안쪽 연한 살이 쓸릴 때마다 {her.name}의 속눈썹이 파르르 떨렸다. 목 안쪽으로 삼키는 여린 숨소리가 들렸다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "천천히 허리를 밀어 넣자 {her.name}의 무릎이 아주 조금 안쪽으로 모였다. 부끄러움을 참듯 눈을 꼭 감고 있었다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "{her.name}의 양 허벅지에 힘이 바짝 들어가 오히려 더 꽉 조여 왔다. 미간을 좁힌 채 숨을 참으며 버티고 있었다."
        },
        {
          "id": "ap2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "살이 부딪치는 소리가 날 때마다 {her.name}의 어깨가 뻣뻣하게 굳었다. 주먹을 쥔 채 끝내 몸을 돌리지 않았다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "허벅지 안쪽이 젖어 들자 {her.name}의 귓가가 붉어졌다. 코로 거친 숨을 뱉으면서도 잠든 척을 꺾지 않았다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "{her.name}의 숨소리는 여전히 고르게 이어졌다. 하지만 허벅지 안쪽의 피부가 불덩이처럼 달아올라 있었다."
        },
        {
          "id": "aa2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "허리를 당길 때마다 허벅지 안쪽이 미세하게 수축했다. {her.name|은} 표정 하나 바꾸지 않은 채 그 열기를 견디고 있었다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "느린 마찰이 이어지는 동안 {her.name}의 발끝이 시트 위에서 작게 오므라들었다. 그 외엔 아무런 기척도 없었다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "따뜻한 허벅지 사이에 끼운 채 천천히 허리를 앞뒤로 움직였다. 탄력 있고 보드라운 살이 사방에서 부드럽게 감쌌다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "한 손으로 {her.name}의 바깥쪽 허벅지를 안쪽으로 더 모아 쥐었다. 좁아진 틈새가 한결 묵직하게 조여 왔다."
        },
        {
          "id": "d3",
          "when": "game.sex_who == 'night_visit' and (not exposed(her, 'crotch'))",
          "text": "허벅지 사이를 지나며 얇은 속옷 천 위로 뜨거운 끝이 닿았다. 천 너머의 부드러운 굴곡에 천천히 문질렀다."
        },
        {
          "id": "d4",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'side' or sleep_pose(her) == 'prone') and exposed(her, 'crotch'))",
          "text": "아무것도 걸치지 않은 맨허벅지 사이로 미끄러지듯 오갔다. 젖은 틈새가 스칠 때마다 축축하고 뜨거운 감촉이 번졌다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{>target}'…더워…' {her.name|이} 잠결에 다리를 쭉 뻗으며 자세를 바꿨다. 얼른 허리를 빼내고 숨을 죽였다."
        },
        {
          "id": "l2",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light' and (sleep_pose(her) == 'side'))",
          "priority": 1,
          "text": "옆으로 누운 {her.name}의 손이 뒤로 넘어와 내 팔 위에 툭 얹혔다. 숨을 멈춘 채 기다리자 곧 다시 힘이 빠졌다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "순하게 잠든 {her.name}의 따뜻한 허벅지 사이에 끼운 채 천천히 허리를 움직였다. 부드러운 살이 사방에서 포근하게 감쌌다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "무방비하게 풀린 {her.name}의 탄탄한 두 허벅지를 손으로 더 모아 쥐었다. 좁아진 틈새 사이로 느긋하게 허리를 놀렸다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "가지런히 모인 {her.name}의 매끄러운 허벅지 사이를 천천히 오갔다. 고요한 숨결만 방 안에 깔린 채 열기가 짙어졌다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…더워요…' {her.name|이} 다리를 뻗으며 자세를 바꿨다. 얼른 허리를 빼고 숨을 죽였다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…아, 다리 무거워…' 무릎을 홱 틀어 급히 몸을 뺐다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…조금 덥네요…' 잠꼬대와 함께 다리가 움직여 즉시 멈췄다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 2,
          "text": "허벅지 사이를 오가며 연한 틈새를 스치자 금세 미지근한 물기가 묻어나며 순하게 잠든 {her.name}의 다리가 미세하게 떨렸다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 2,
          "text": "허벅지를 모아 쥐고 천천히 오가자 잠든 {her.name}의 틈새가 금세 젖어 들며 매끄러운 마찰음이 번졌다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 2,
          "text": "느리게 허벅지 사이를 드나들자 하얀 살결이 뜨겁게 달아올랐다. 고요하던 {her.name}의 숨결이 한결 따뜻해졌다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 4,
          "text": "끝이 민감한 곳을 스칠 때마다 {her.name}의 숨이 여리게 흔들렸다. 두 무릎이 부끄러움을 참듯 살짝 모였다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 4,
          "text": "젖은 틈새가 스치자 {her.name}의 허벅지가 한층 꽉 조여 왔다. 턱을 악물고 숨을 참으며 버티고 있었다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 4,
          "text": "허리를 당길 때마다 허벅지 안쪽이 뜨겁게 달아올랐다. {her.name|은} 표정 없이 발끝만 작게 오므렸다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') == 3)",
          "priority": 3,
          "text": "축축한 틈새를 문지르며 오가자 잠든 {her.name}의 미간이 기분 좋은 듯 풀리며 얕은 신음이 흘렀다. 애액이 허벅지 안쪽까지 번졌다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') == 3)",
          "priority": 3,
          "text": "젖은 틈새를 천천히 스치며 오가자 잠든 {her.name}의 허벅지가 기분 좋은 듯 살짝 조여 왔다. 나른한 신음이 베개 너머로 흘렀다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') == 3)",
          "priority": 3,
          "text": "뜨거운 마찰이 이어지자 단정하던 {her.name}의 입매가 희미하게 풀렸다. 얕은 신음과 함께 매끄러운 허벅지가 잘게 떨렸다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') == 3)",
          "priority": 5,
          "text": "질척한 소리가 허벅지 사이에서 울리자 {her.name}의 속눈썹이 촉촉하게 떨렸다. 입술을 꾹 깨물고 신음을 삼키고 있었다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') == 3)",
          "priority": 5,
          "text": "민감한 곳을 비비며 지나갈 때마다 {her.name}의 골반이 미세하게 움찔했다. 거친 콧김만 내쉬며 끝내 눈을 뜨지 않았다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') == 3)",
          "priority": 5,
          "text": "뜨거운 마찰이 이어지자 고르던 호흡이 눈에 띄게 얕아졌다. {her.name}의 허벅지가 스스로 조여 오듯 잘게 떨렸다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 4)",
          "priority": 4,
          "text": "{>target}'…흐응, 오빠… 좋아요…' 흠뻑 젖은 틈새를 스칠 때마다 잠든 채로 달큰한 잠꼬대가 흘렀다. 두 허벅지가 기분 좋은 듯 스스로 조여 오며 떨렸다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 4)",
          "priority": 4,
          "text": "{>target}'…흐응, 오빠… 좋다…' 젖은 틈새에 문지를 때마다 잠든 {her.name|이} 기분 좋은 듯 허리를 살짝 맞대어 왔다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 4)",
          "priority": 4,
          "text": "{>target}'…음, 오빠… 기분 좋아…' 평소엔 들을 수 없는 나른한 반말이 잠결에 흘렀다. 뜨거운 허벅지 안쪽이 박자에 맞춰 잘게 떨렸다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 4)",
          "priority": 6,
          "text": "{>target}'…거, 거기 스쳐…!' 무심결에 짧은 목소리가 새어 나왔다. 아차 싶어 입술을 꾹 다물고 숨을 멈췄다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 4)",
          "priority": 6,
          "text": "{>target}'…으읏, 거긴…!' 참던 말끝이 툭 튀어나오다 끊겼다. {her.name|은} 곧장 이를 악물고 눈을 질끈 감았다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 4)",
          "priority": 6,
          "text": "{>target}'…흡, 읏…' 고요하던 입술에서 젖은 신음이 툭 흘렀다. {her.name|은} 숨을 삼키고 다시 미동도 없이 굳었다."
        }
      ]
    },
    "night_visit.thighs.fast": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "속도를 올려 허리를 빠르게 놀리자 {her.name}의 몸이 앞뒤로 흔들렸다. 참던 숨이 입술 사이로 짧게 터졌다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "거칠게 허벅지 사이를 밀어붙이자 {her.name}의 목에서 젖은 신음이 얕게 새어 나왔다. 속눈썹이 젖은 채 떨리고 있었다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "빠른 마찰에 {her.name}의 숨이 가쁘게 몰아쉬어졌다. 붉어진 뺨을 베개에 파묻은 채 이불 끝을 움켜쥐었다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "골반을 붙잡고 빠르게 몰아붙이자 {her.name}의 허벅지가 더욱 꽉 조여 왔다. 입술을 악문 채 코로 거친 숨을 뿜어냈다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "거친 움직임에 침대가 흔들리는 동안 {her.name}의 어깨가 뻣뻣하게 굳었다. 끝까지 눈을 뜨지 않고 버티고 있었다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "빠르게 몰아붙이자 고르던 호흡이 결국 얕게 끊어졌다. {her.name}의 허벅지 안쪽이 뜨겁게 떨리며 감겨 왔다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "거친 자극이 이어지는 동안에도 {her.name}의 얼굴은 흐트러짐이 적었다. 다만 시트를 쥔 손끝에 하얗게 힘이 들어갔다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "두 허벅지 사이에서 허리를 빠르게 앞뒤로 흔들었다. 젖은 살이 맞부딪치는 둔탁한 소리가 방 안에 울렸다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "{her.name}의 양쪽 골반을 단단히 붙잡고 몸을 고정한 채 거칠게 몰아붙였다. 매트리스가 박자에 맞춰 출렁였다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{her.name|이} 앓는 소리를 내며 침대 시트를 움켜쥐었다. 얼른 움직임을 멈추고 몸을 떼어 숨을 죽였다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "{her.name}의 허리를 감싸 고정하고 두 허벅지 사이로 빠르게 몰아붙였다. 살이 맞부딪치는 둔탁한 소리가 방 안에 울렸다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "양쪽 골반을 단단히 붙잡고 거칠게 허리를 흔들었다. 매트리스가 출렁여도 {her.name|은} 깊이 잠든 채였다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "단정히 누운 {her.name}의 허벅지 사이를 빠르게 드나들었다. 젖은 마찰음이 빨라지는데도 숨소리는 고르기만 했다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…으응, 오빠…' 시트를 움켜쥐며 앓는 소리를 냈다. 급히 허리를 멈추고 숨을 죽였다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…야, 흔들지 마…' 미간을 찌푸리며 몸을 뒤척였다. 얼른 몸을 떼었다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…잠시만요…' 시트를 쥔 손끝이 꿈틀해 즉시 멈추고 물러났다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 2,
          "text": "빠르게 허벅지 사이를 밀어붙이자 틈새가 질척하게 젖어 들며 순하게 잠든 {her.name}의 허리가 움찔했다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 2,
          "text": "골반을 단단히 붙잡고 빠르게 흔들자 젖은 소리가 방 안에 울렸다. 잠든 {her.name}의 허벅지가 박자에 맞춰 떨렸다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 2,
          "text": "빠른 마찰에 젖은 열기가 허벅지 안쪽으로 번졌다. 고요하던 {her.name}의 숨결이 얕게 흔들렸다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 4,
          "text": "거친 마찰에 {her.name}의 숨이 가쁘게 끊겼다. 젖은 소리가 커질수록 눈꼬리가 붉게 젖어들었다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 4,
          "text": "골반을 붙잡고 몰아붙이자 {her.name}의 허벅지가 더욱 꽉 조였다. 입술을 악문 채 끝까지 소리를 삼켰다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 1 and maehwa:dev_level('clit') < 3)",
          "priority": 4,
          "text": "빠른 속도에 고르던 숨결이 흐트러졌다. {her.name}의 허벅지 안쪽이 뜨겁게 떨리며 감겨 왔다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') == 3)",
          "priority": 3,
          "text": "{>target}'…흐읏, 으응…' 뜨거운 틈새를 빠르게 문지르자 잠든 {her.name}의 얼굴이 나른하게 붉어지며 기분 좋은 신음이 새어 나왔다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') == 3)",
          "priority": 3,
          "text": "{>target}'…하읏, 으응…' 거칠게 몰아붙이는데도 잠든 얼굴이 기분 좋은 듯 풀렸다. 두 허벅지가 박자에 맞춰 뜨겁게 조여 왔다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') == 3)",
          "priority": 3,
          "text": "{>target}'…흐응, 읏…' 빠른 속도에 차분하던 입술이 벌어지며 젖은 신음이 새어 나왔다. 하얀 허벅지 안쪽이 붉게 달아올랐다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') == 3)",
          "priority": 5,
          "text": "{>target}'…아, 읏…!' 강한 자극에 참던 신음이 툭 터져 나왔다. {her.name|은} 황급히 입술을 깨물고 눈을 질끈 감았다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') == 3)",
          "priority": 5,
          "text": "{>target}'…앗, 잠…!' 반사적으로 튀어나온 말끝에 어깨가 굳었다. 곧장 숨을 뚝 멈추고 시트를 꽉 움켜쥐었다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') == 3)",
          "priority": 5,
          "text": "{>target}'…으읏, 숨…' 절제하던 숨결이 짧은 소리로 새어 나왔다. {her.name|은} 아차 싶어 숨을 삼키며 굳었다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 4)",
          "priority": 4,
          "text": "{>target}'…하아, 오빠… 기분 좋아요…!' 흠뻑 젖은 틈새를 사정없이 문지르자 잠든 허리가 기분 좋은 듯 들썩이며 애달픈 잠꼬대를 흘렸다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 4)",
          "priority": 4,
          "text": "{>target}'…하아, 오빠… 더 세게…!' 거칠게 허리를 흔들자 평소엔 절대 안 부르던 호칭과 함께 보채는 잠꼬대가 터졌다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 4)",
          "priority": 4,
          "text": "{>target}'…아아, 오빠… 더 해줘…!' 단정하던 얼굴이 열기로 붉게 물든 채 경어가 풀린 잠꼬대가 흘렀다. 두 허벅지가 파르르 떨렸다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('clit') >= 4)",
          "priority": 6,
          "text": "{>target}'…안, 돼… 흐읏!' 울먹이는 말끝이 그대로 새어 나왔다. {her.name|은} 황급히 입술을 깨물고 다시 자는 척을 붙잡았다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('clit') >= 4)",
          "priority": 6,
          "text": "{>target}'…야, 진짜… 하읏!' 젖은 말끝이 왈칵 터졌다. 곧장 숨을 멈추고 눈을 감았지만 허벅지는 거세게 떨렸다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('clit') >= 4)",
          "priority": 6,
          "text": "{>target}'…아, 읏…!' 단정하던 목소리가 끝내 갈라져 흘렀다. {her.name|은} 눈가가 젖은 채 황급히 입을 다물었다."
        }
      ]
    },
    "night_visit.kiss.start": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "입술을 내리자마자 알았다. 잠든 사람의 입술은 이렇게 마른 채로 굳어 있지 않는다. 닿는 찰나 숨이 뚝 멎었다가, 내 뺨 옆으로 가늘게 풀려 나왔다."
        },
        {
          "id": "v1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side'))",
          "text": "베개 옆 빈자리에 손바닥을 짚고 고개를 내렸다. 스탠드 그림자가 {her.name}의 눈가를 덮는 사이, 반쯤 풀린 입술 위로 내 입술을 가볍게 얹었다."
        },
        {
          "id": "v2",
          "when": "game.sex_who == 'night_visit'",
          "text": "손등으로 턱선을 살짝 받쳐 각도를 맞추고, 숨결이 새어 나오는 입술 끝에 입을 포갰다. 잠결의 입술은 놀랄 만큼 말랑하고 따뜻했다."
        },
        {
          "id": "t1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'sitting'))",
          "text": "팔꿈치 안쪽에 파묻혀 있던 {her.name}의 뺨을 두 손가락으로 조심스레 돌려 세웠다. 옆으로 비스듬히 드러난 입술에 고개를 꺾어 입을 맞추었다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 3)",
          "priority": 3,
          "text": "입술을 가까이 대자마자 순하게 잠든 {her.name}의 입매가 스르르 풀렸다. 닿는 순간 따뜻한 숨결과 함께 입술이 먼저 벌어졌다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 3)",
          "priority": 3,
          "text": "고개를 내리자 평소엔 늘 쏘아붙이던 입술이 잠결에 부드럽게 벌어졌다. 닿기도 전에 따뜻한 입김이 먼저 입술을 감쌌다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 3)",
          "priority": 3,
          "text": "단정히 닫혀 있던 {her.name}의 입술이 입김이 닿자마자 순순히 틈을 열었다. 고요한 숨결 사이로 뜨거운 온기가 배어 나왔다."
        },
        {
          "id": "dv3_a",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and maehwa:dev_level('mouth') >= 3)",
          "priority": 4,
          "text": "입술이 닿기도 전에 {her.name}의 숨이 뚝 끊겼다. 긴장 속에서도 말랑한 입술이 순순히 틈을 내어 주었다."
        }
      ]
    },
    "night_visit.kiss.keep": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "입술을 떼지 않고 각도를 바꾸자 턱 아래에서 작은 침 삼키는 소리가 났다. 깨어 있으면서도 고개를 돌리지 않는 쪽을 고른 셈이었다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "아랫입술을 느리게 머금자 {her.name}의 코끝 숨이 내 뺨에 뜨겁게 부딪혔다. 이불 끝을 말아 쥔 손가락이 천을 조금씩 끌어당겼지만, 입술은 떼어 내지 못했다."
        },
        {
          "id": "ag2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "혀끝이 입술 안쪽을 훑고 지나가자 {her.name}의 고개가 내 쪽으로 아주 조금 기울었다. 들킬까 봐 숨을 고르려다 목 안쪽에서 여린 떨림이 먼저 새어 나왔다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "입안을 천천히 채우며 머물렀다. {her.name}의 귀 뒤쪽까지 열기가 확 올라와 있었고, 감긴 눈꼬리 아래가 얇게 젖어 반짝였다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "혀를 밀어 넣자 {her.name}의 치아가 딱 한 번 아슬하게 스쳤다. 물지는 않았다. 대신 코로 짧고 뜨거운 숨을 뱉으며 베개 모서리를 뜯을 듯 움켜쥐었다."
        },
        {
          "id": "ap2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "눈을 뜨는 순간 지는 거라고 여기는지, {her.name|은} 목덜미에 얇은 힘줄이 설 만큼 힘을 준 채 버텼다. 뻣뻣하게 굳은 입술 사이로 내 혀가 느긋하게 드나들었다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "입술을 핥아 올리다 잠깐 떼어 보았다. 붉게 젖은 입매가 굳게 다물렸지만 눈꺼풀은 열리지 않았다. 다시 덮치자 코끝이 미세하게 찡그려졌다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "{her.name|은} 숨의 간격을 초 단위로 맞추려는 듯 고르게 내쉬었다. 그런데 입안은 불덩이처럼 달아올라 있었고, 혀끝이 닿을 때마다 미세하게 뒤로 물러섰다 돌아왔다."
        },
        {
          "id": "aa2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "피하지도, 매달리지도 않는 침착한 침묵이었다. 턱을 받친 손바닥 아래로만 평소보다 훨씬 잦은 맥박이 톡톡 치고 있었다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "입술을 겹친 채 느리게 숨을 나눠 가졌다. 완벽하게 잠든 얼굴과 달리 뺨에 닿는 온기가 조금 전보다 눈에 띄게 높아져 있었다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "말랑한 아랫입술을 입안으로 살짝 빨아들였다가 놓았다. 젖은 윤기만 남은 입술 위로 {her.name}의 고른 숨결이 천천히 스쳐 나왔다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "혀끝으로 윗입술과 아랫입술의 경계를 천천히 훑어 적셨다. 좁은 틈 사이로 따뜻한 입김이 배어 나왔다."
        },
        {
          "id": "d3",
          "when": "game.sex_who == 'night_visit'",
          "text": "벌어진 입안으로 혀를 깊지 않게 밀어 넣었다. 힘없이 놓인 혀 위로 내 혀를 포개 천천히 굴리자 얕은 물소리가 입안에서 울렸다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{her.name|이} 숨이 걸린 듯 콧날을 찡그리며 베개 쪽으로 얼굴을 조금 돌렸다. 입술을 떼고 숨을 죽이자 곧 다시 잠잠해졌다."
        },
        {
          "id": "l2",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "감긴 눈꺼풀 밑에서 눈동자가 좌우로 짧게 움직였다. 당장이라도 시선이 마주칠 것 같아 고개를 든 채 숨소리마저 멈췄다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "순하게 풀린 {her.name}의 아랫입술을 느리게 머금었다. 잠결에도 내 숨결을 따라오듯 고개가 아주 조금 내 쪽으로 기울었다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "낮에는 늘 쏘아붙이던 {her.name}의 입술이 잠결엔 힘없이 열려 있었다. 혀끝으로 천천히 훑어 적셔도 미간 한 번 찌푸리지 않았다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "단정하게 닫혀 있던 {her.name}의 입술 틈새를 혀끝으로 조심스레 벌렸다. 고요한 숨결 사이로 따뜻한 입안이 얌전히 열렸다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…오빠… 답답해요…' 잠결에 여리게 중얼거리며 고개를 살짝 비틀었다. 얼른 입술을 떼고 숨을 죽였다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…아, 치워…' 미간을 팍 찌푸리며 베개에 얼굴을 파묻었다. 급히 고개를 들고 숨소리마저 멈췄다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…잠시만요…' 잠꼬대마저 정중한 말투가 낮게 흘러나왔다. 입술을 떼고 숨이 다시 깊어지기를 기다렸다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 2,
          "text": "입술을 머금자 순하게 잠든 {her.name}의 혀가 예전보다 부드럽게 풀려 나왔다. 숨결이 뜨거워지며 입안이 금세 젖어 들었다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 2,
          "text": "아랫입술을 느리게 빨아들이자 잠든 {her.name}의 턱이 힘없이 풀렸다. 낮엔 어림도 없을 입안이 따뜻하게 젖어 들었다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 2,
          "text": "입안을 천천히 훑자 차분하던 {her.name}의 숨결이 한결 뜨거워졌다. 얌전히 열린 입안에서 혀가 부드럽게 맞닿았다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 4,
          "text": "혀끝이 입천장을 스치자 {her.name}의 턱이 미세하게 떨렸다. 들킬까 봐 숨을 죽이면서도 입술이 내 쪽으로 아주 조금 기울었다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 4,
          "text": "아랫입술을 느리게 빨아들이자 {her.name}의 어깨가 크게 움찔했다. 뻣뻣하던 입술에 힘이 풀리며 뜨거운 콧김이 뺨에 부딪혔다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 4,
          "text": "입안을 천천히 훑자 고르던 코숨이 미세하게 흐트러졌다. {her.name}의 혀끝이 피하지 못하고 잠시 맞닿았다 떨어졌다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') == 3)",
          "priority": 3,
          "text": "따뜻한 입안을 깊게 훑자 잠든 {her.name}의 혀가 기분 좋은 듯 무의식중에 살짝 감겨 왔다. 목 안쪽에서 얕고 달큰한 콧소리가 울렸다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') == 3)",
          "priority": 3,
          "text": "입안을 집요하게 훑자 잠든 {her.name}의 혀가 순순히 내 혀를 따라 움직였다. 기분이 좋은 듯 미간이 풀리며 젖은 콧소리가 흘렀다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') == 3)",
          "priority": 3,
          "text": "느리게 입안을 채우자 단정하던 {her.name}의 혀끝이 기분 좋은 듯 조심스레 감겨 왔다. 고요한 목 안쪽에서 낮은 콧소리가 울렸다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') == 3)",
          "priority": 5,
          "text": "혀를 얽어 놓자 {her.name}의 목에서 여린 콧소리가 새어 나왔다. 아차 싶어 숨을 삼키며 이불을 꼭 쥐었지만 입술은 떨어지지 않았다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') == 3)",
          "priority": 5,
          "text": "입안을 집요하게 훑자 {her.name}의 미간이 좁아지며 젖은 숨이 터졌다. 끝까지 버티려 애쓰는데도 혀끝이 미세하게 따라 움직였다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') == 3)",
          "priority": 5,
          "text": "입술을 떼지 않고 깊게 빨아들이자 {her.name}의 숨이 눈에 띄게 가빠졌다. 시트를 쥔 손끝이 굳은 채 뜨거운 입안만 고스란히 열렸다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 4)",
          "priority": 4,
          "text": "{>target}'…음, 오빠… 좋아요…' 입술이 살짝 떨어지자 잠든 채로 달큰한 잠꼬대가 흘렀다. 기분이 좋은 듯 볼이 발그레해진 채 입꼬리로 침이 흘러내렸다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 4)",
          "priority": 4,
          "text": "{>target}'…음, 오빠… 더…' 입술이 살짝 떨어지자 평소엔 절대 부르지 않던 호칭이 잠결에 흘렀다. 무방비하게 풀린 입술이 다시 내 입술을 찾아 기대어 왔다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 4)",
          "priority": 4,
          "text": "{>target}'…음, 오빠… 기분 좋아…' 경어가 풀린 나른한 속삭임과 함께 혀가 부드럽게 얽혀 들었다. 단정하던 입매 위로 침이 번들거리며 흘렀다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 4)",
          "priority": 6,
          "text": "{>target}'…으읍, 하아…' 맞물린 입술 틈으로 젖은 신음이 툭 새어 나왔다. 아차 싶어 숨을 뚝 멈췄지만 입안은 여전히 뜨겁게 감겨 왔다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 4)",
          "priority": 6,
          "text": "{>target}'…흡, 으음…!' 참던 콧소리가 튀어나오며 혀끝이 반사적으로 얽혔다. {her.name|은} 깜짝 놀란 듯 몸을 굳히고 눈을 질끈 감았다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 4)",
          "priority": 6,
          "text": "{>target}'…음, 읏…' 늘 고요하던 목 안쪽에서 젖은 숨이 터져 나왔다. {her.name|은} 황급히 숨을 삼키며 다시 미동도 없이 굳었다."
        }
      ]
    },
    "night_visit.kiss.fast": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "숨 쉴 틈을 주지 않고 입술을 깊게 짓눌렀다. 참아 내던 공기가 코끝으로 거칠게 터져 나왔는데도 얼굴은 내 손안에서 벗어나지 않았다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "입안 깊숙이 파고들며 혀를 뒤섞자 {her.name}의 목에서 참지 못한 울음이 섞인 숨이 새었다. 눈꼬리에서 번진 물기가 관자놀이로 천천히 미끄러졌다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "거칠게 빨아들이는 동안 {her.name}의 뺨이 금세 불그스름해졌다. 입술을 떼어 주지 않자 어쩔 수 없이 턱에 힘을 풀고 내 숨을 받아 마셨다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "아랫입술을 세게 깨물듯 빨아 올리자 {her.name}의 미간에 깊은 골이 졌다. 잇새로 숨을 삼키면서도 손끝 하나 들지 않고 오기로 버텼다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "거친 입맞춤에 {her.name}의 어깨가 매트리스에 꽉 눌렸다. 시트를 쥔 손등이 하얗게 질렸지만 끝내 눈꺼풀은 열리지 않았다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "숨길을 막듯 깊게 몰아붙이자 애써 지키던 고른 호흡이 끝내 끊어졌다. {her.name}의 손가락이 이불 위에서 아주 작게 오므라들었다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "혀를 거칠게 얽어 놓는 동안에도 {her.name}의 얼굴은 흐트러짐이 적었다. 다만 입가로 번진 침과 붉어진 목선만은 숨기지 못했다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side'))",
          "text": "턱을 한 손으로 감싸 고정하고 입술을 세게 짓눌렀다. 베개 속으로 머리가 푹 꺼지며 입안이 속절없이 열렸다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "힘없이 늘어진 혀를 입안으로 깊게 빨아들이며 거칠게 뒤섞었다. 미처 삼켜지지 못한 침이 입꼬리를 타고 턱 밑으로 흘러내렸다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{her.name|이} 답답한 듯 고개를 확 돌리며 얕게 앓는 소리를 냈다. 급히 상체를 물리고 어둠 속에 몸을 굳혔다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "턱을 받쳐 고정하고 {her.name}의 입안을 깊게 파고들었다. 잠든 채로 젖은 입술이 힘없이 벌어지며 침이 턱 끝으로 흘렀다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "늘 기세등등하던 {her.name}의 입술을 세게 짓눌러 혀를 뒤섞었다. 잠에 빠져 저항 한 번 못 하고 베개 속으로 머리가 파묻혔다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "고요하게 잠든 {her.name}의 입안을 거칠게 휘저었다. 단정하던 입매 위로 침이 번들거리며 흘러내려도 눈꺼풀은 미동도 없었다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…숨 막혀요…' {her.name|이} 울먹이듯 고개를 저었다. 얼른 입을 떼고 어둠 속으로 몸을 물렸다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…으응, 비켜…' {her.name|이} 짜증스럽게 고개를 확 돌렸다. 급히 손을 떼고 얼어붙듯 기다렸다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…그만…' 낮은 잠꼬대가 스쳐 지나갔다. 재빨리 입술을 떼고 숨결이 잦아들기를 기다렸다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 2,
          "text": "입안을 거칠게 휘젓자 순하게 잠든 {her.name}의 입술이 힘없이 벌어지며 턱 끝으로 침이 흘렀다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 2,
          "text": "거칠게 혀를 뒤섞자 잠든 {her.name}의 고개가 베개 속으로 파묻혔다. 붉게 젖은 입술이 힘없이 열려 있었다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 2,
          "text": "깊게 몰아붙이자 단정하던 입가로 침이 번져 흘렀다. 고요하던 {her.name}의 코숨이 조금 뜨거워졌다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 4,
          "text": "숨 쉴 틈 없이 파고들자 {her.name}의 코끝으로 뜨거운 숨이 흩어졌다. 눈꼬리가 젖어들면서도 턱에 힘을 뺀 채 받아냈다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 4,
          "text": "거칠게 혀를 뒤섞자 {her.name}의 어깨가 크게 들썩였다. 이불을 쥔 손등이 하얗게 질리면서도 끝내 눈을 뜨지 않았다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 4,
          "text": "깊게 몰아붙이자 고르던 코숨이 얕게 끊어졌다. {her.name}의 입가로 번진 침 위로 붉은 열기가 선명했다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') == 3)",
          "priority": 3,
          "text": "{>target}'…으음, 흐읍…' 뜨거운 입안을 사정없이 휘젓는데도 잠든 {her.name}의 얼굴이 기분 좋은 듯 풀려 있었다. 입술 사이로 젖은 신음이 연달아 새어 나왔다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') == 3)",
          "priority": 3,
          "text": "{>target}'…하읍, 으음…' 거칠게 입술을 짓누르자 잠든 {her.name}의 혀가 기분 좋은 듯 얽혀 들었다. 붉어진 뺨 위로 젖은 숨이 흩어졌다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') == 3)",
          "priority": 3,
          "text": "{>target}'…음, 흐읍…' 숨 쉴 틈 없이 파고들자 차분하던 목 안쪽에서 나른한 콧소리가 울렸다. 기분이 좋은 듯 입술이 부드럽게 열렸다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') == 3)",
          "priority": 5,
          "text": "{>target}'…으읍, 하…!' 거친 입맞춤에 참던 소리가 툭 터져 나왔다. {her.name|은} 깜짝 놀라 숨을 삼키며 눈을 질끈 감았다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') == 3)",
          "priority": 5,
          "text": "{>target}'…흡, 으읏…!' 막힌 입술 사이로 짧은 신음이 새어 나왔다. 곧바로 목덜미를 뻣뻣하게 세우고 숨을 죽였다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') == 3)",
          "priority": 5,
          "text": "{>target}'…음, 읏…!' 절제하던 목 안쪽에서 젖은 소리가 울렸다. {her.name|은} 시트를 꽉 움켜쥔 채 애써 미동도 하지 않았다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 4)",
          "priority": 4,
          "text": "{>target}'…흐읍, 오빠… 더…' 거친 혀놀림에 잠든 입안이 녹아내리듯 얽혀 들었다. 숨이 차는데도 기분 좋은 듯 고개가 내 쪽으로 바짝 기대어 왔다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 4)",
          "priority": 4,
          "text": "{>target}'…하읍, 오빠… 더…' 사정없이 입안을 뒤섞자 잠든 {her.name}의 혀가 보채듯 감겨 왔다. 침과 열기로 젖은 얼굴이 황홀하게 풀려 있었다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 4)",
          "priority": 4,
          "text": "{>target}'…흐읍, 오빠… 더 해줘…' 단정하던 얼굴이 열기로 붉게 물든 채 반말이 섞인 신음이 흘렀다. 기분이 좋은 듯 혀가 내 입술을 따라왔다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 4)",
          "priority": 6,
          "text": "{>target}'…으응, 잠, 하읍…!' 입술이 떨어지는 찰나 짧은 말끝이 툭 흘렀다. {her.name|은} 귀끝까지 새빨개진 채 황급히 입술을 다물고 눈을 감았다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 4)",
          "priority": 6,
          "text": "{>target}'…하읍, 그만… 으읏!' 참지 못한 말끝이 침과 함께 새어 나왔다. 아차 싶어 이를 악물었지만 붉어진 뺨은 숨기지 못했다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 4)",
          "priority": 6,
          "text": "{>target}'…흡, 아… 읏!' 단정하던 입술에서 젖은 신음이 그대로 터졌다. {her.name|은} 눈가가 젖은 채 황급히 숨을 멈추고 굳었다."
        }
      ]
    },
    "night_visit.mouth.start": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "입술 사이로 끝을 밀어 넣는 순간 알았다. 잠든 턱은 이렇게 닿기 전에 먼저 풀리지 않는다. 입안의 열기가 평소보다 훨씬 뜨거웠다."
        },
        {
          "id": "v1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side'))",
          "text": "숨결이 드나드는 반쯤 벌어진 입술 사이로 끝부분을 아주 천천히 밀어 넣었다. 촉촉하고 따뜻한 입안이 부드럽게 감싸 왔다."
        },
        {
          "id": "v2",
          "when": "game.sex_who == 'night_visit'",
          "text": "엄지 끝으로 {her.name}의 아랫입술을 살짝 밀어 내리고, 힘없이 놓인 혀 위로 뜨거운 것을 가만히 올려 두었다."
        },
        {
          "id": "t1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'sitting'))",
          "text": "팔에 기대어 있던 {her.name}의 턱을 한 손으로 받쳐 옆으로 살짝 돌려 세웠다. 벌어진 입술 사이로 조심스레 끝을 밀어 넣었다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 3)",
          "priority": 3,
          "text": "끝을 입술에 대기만 했는데도 순하게 잠든 {her.name}의 턱이 스르르 풀렸다. 따뜻한 혀가 기다린 듯 밑면을 부드럽게 감쌌다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 3)",
          "priority": 3,
          "text": "입술에 닿자마자 잠든 {her.name}의 입이 저항 없이 얌전히 열렸다. 평소엔 상상도 못 할 모습으로 뜨거운 혀가 끝을 맞았다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 3)",
          "priority": 3,
          "text": "단정히 닫혀 있던 입술이 끝이 닿자마자 부드럽게 벌어졌다. 고요한 숨결 아래로 따뜻한 입안이 얌전히 감싸 왔다."
        },
        {
          "id": "dv3_a",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and maehwa:dev_level('mouth') >= 3)",
          "priority": 4,
          "text": "입술에 닿는 순간 {her.name}의 숨이 뚝 끊겼다. 저항 없이 벌어진 입술 사이로 뜨거운 입안이 빨아들이듯 받아냈다."
        }
      ]
    },
    "night_visit.mouth.keep": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "입안에서 천천히 앞뒤로 움직이자 혀가 미세하게 움찔하며 밑면을 스쳤다. 깨어 있으면서도 고개를 빼지 않고 있었다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "입술 사이를 느리게 오갈 때마다 {her.name}의 속눈썹이 젖은 듯 떨렸다. 감은 눈가에 물기가 고이면서도 턱에 힘을 뺀 채 받아내고 있었다."
        },
        {
          "id": "ag2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "혀 위로 젖은 끝이 스치자 {her.name}의 볼이 새빨갛게 달아올랐다. 침을 삼키려 목울대가 작게 움직이며 목에서 여린 소리가 울렸다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "입안 가득 머금은 채 {her.name}의 코끝으로 가쁜 숨이 새어 나왔다. 이불 자락을 말아 쥔 손가락이 미세하게 떨리고 있었다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "{her.name}의 턱과 목덜미가 돌처럼 굳어 있었다. 미간을 깊게 좁히고 코로 거친 숨을 뱉으면서도 끝내 입을 다물지 않았다."
        },
        {
          "id": "ap2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "입꼬리로 침이 흐르자 {her.name}의 귓가가 붉어졌다. 베개 모서리를 꽉 움켜쥔 채 끝까지 잠든 척 버티고 있었다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "혀를 밀어내며 안쪽으로 들어가자 {her.name}의 어깨가 뻣뻣하게 굳었다. 당장이라도 깨물 기세였지만 치아는 닿지 않았다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "{her.name}의 표정은 여전히 차분했다. 다만 턱을 받친 내 손바닥 아래로 목의 맥박이 세차게 뛰고 있었고 입안이 뜨거웠다."
        },
        {
          "id": "aa2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "코로 고른 숨을 쉬려 애쓰는 기색이 선명했다. 안쪽 천장에 끝이 닿을 때만 눈꺼풀이 아주 미세하게 움직였다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "느리게 입안을 드나드는 동안 {her.name}의 혀가 아주 약하게 감겨 왔다. 그 외엔 아무런 기척도 내지 않았다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "{her.name}의 턱을 한 손으로 가볍게 받쳐 고정한 채 입안 얕은 곳만 천천히 드나들었다. 따뜻한 혀가 부드럽게 쓸렸다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "잠결의 반사인지 {her.name}의 혀가 끝을 밀어내는 듯 움직이다가 그대로 밑면을 감싸 안았다."
        },
        {
          "id": "d3",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side'))",
          "text": "입꼬리 밖으로 흘러내린 침을 엄지로 닦아낸 뒤, 벌어진 입술 사이로 다시 천천히 밀어 넣었다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{her.name}의 목에서 얕은 기침 기운이 올라왔다. 얼른 끝을 빼내고 숨을 죽이자 다시 잠잠해졌다."
        },
        {
          "id": "l2",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "숨이 답답한 듯 {her.name}의 미간이 좁아졌다. 움직임을 멈추고 턱에서 손을 뗀 채 가만히 기다렸다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "순하게 벌어진 {her.name}의 입술 사이로 천천히 드나들었다. 따뜻한 혀가 힘없이 밑면을 감싸며 젖은 소리를 냈다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "늘 거침없이 쏘아붙이던 {her.name}의 입안을 턱을 받쳐 고정한 채 느긋하게 채웠다. 잠결의 입술이 순순히 열려 있었다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "단정하던 {her.name}의 입술 틈으로 천천히 밀어 넣었다 뺐다. 입꼬리로 침이 조금씩 번져도 숨결은 고르기만 했다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{her.name}의 목에서 작은 기침이 올라오며 미간이 모였다. 얼른 끝을 빼내고 숨을 죽였다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "숨이 막힌 듯 {her.name}의 코끝이 찡그려지며 고개가 홱 돌아갔다. 급히 빼내고 물러났다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "고르던 코숨이 한 박자 걸리며 턱에 힘이 들어갔다. 즉시 빼내고 잠잠해지기를 기다렸다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 2,
          "text": "입안을 천천히 드나들자 순하게 잠든 {her.name}의 혀가 부드럽게 밑면을 훑으며 침을 넉넉히 머금었다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 2,
          "text": "느리게 입술 사이를 오가자 잠든 {her.name}의 입안이 뜨겁게 감겨 왔다. 힘없이 풀린 턱 아래로 침이 고였다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 2,
          "text": "천천히 밀어 넣었다 빼는 동안 차분하던 {her.name}의 혀가 매끄럽게 밑면을 스쳤다. 입꼬리로 투명한 침이 번졌다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 4,
          "text": "입술 사이를 오갈 때마다 {her.name}의 목울대가 부드럽게 움직였다. 예전보다 자연스럽게 받아내면서도 귓불은 새빨갛게 물들었다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 4,
          "text": "안쪽으로 밀어 넣자 {her.name}의 턱에 들어갔던 힘이 조금씩 풀렸다. 코로 뜨거운 숨을 뱉으며 끝까지 눈꺼풀을 닫고 있었다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 4,
          "text": "느리게 드나드는 동안 {her.name}의 혀끝이 미세하게 감겨 왔다. 침이 입꼬리로 번져도 얼굴만은 고요했다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') == 3)",
          "priority": 3,
          "text": "뜨거운 입안이 꽉 조여 오며 잠결에도 {her.name}의 혀가 기분 좋은 듯 밑면을 핥아 올렸다. 목 안쪽에서 젖고 나른한 콧소리가 울렸다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') == 3)",
          "priority": 3,
          "text": "입안을 느긋하게 채우자 잠든 {her.name}의 볼이 살짝 패이며 빨아들이는 기척이 전해졌다. 기분 좋은 듯 낮은 콧소리가 목에서 울렸다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') == 3)",
          "priority": 3,
          "text": "느리게 드나들 때마다 고요하던 {her.name}의 혀가 정성스레 밑면을 감싸 핥았다. 차분한 얼굴이 기분 좋은 듯 붉게 물들었다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') == 3)",
          "priority": 5,
          "text": "입술 사이를 오갈 때마다 {her.name}의 볼이 살짝 패이며 빨아들이는 기척이 전해졌다. 스스로 놀란 듯 숨이 한 박자 멈췄다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') == 3)",
          "priority": 5,
          "text": "깊숙이 닿을 때마다 {her.name}의 혀가 무의식적으로 끝을 감쌌다. 아차 싶어 턱에 힘을 주었지만 입안의 열기는 그대로였다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') == 3)",
          "priority": 5,
          "text": "느긋하게 입안을 채우자 {her.name}의 코숨이 눈에 띄게 가빠졌다. 혀끝이 매끄럽게 밑면을 쓸어 올리며 젖은 소리를 냈다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 4)",
          "priority": 4,
          "text": "{>target}'…응, 흐응…' 잠든 채로도 {her.name}의 뜨거운 입안이 보채듯 끝을 깊게 감싸 빨았다. 기분이 좋은 듯 순한 눈매가 풀린 채 침이 줄줄 흘러내렸다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 4)",
          "priority": 4,
          "text": "{>target}'…음, 흐응…' 잠결에도 {her.name}의 입안이 놓지 않으려는 듯 꽉 감싸 빨아들였다. 기분 좋은 듯 뺨이 발갛게 달아오른 채 혀를 얽었다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 4)",
          "priority": 4,
          "text": "{>target}'…으음, 흐응…' 늘 단정하던 입술이 기분 좋은 듯 느슨하게 풀려 끝을 깊게 삼켰다. 나른한 콧소리와 함께 침이 턱 끝으로 흘렀다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 4)",
          "priority": 6,
          "text": "{>target}'…으읍, 흐응…!' 입안을 가득 채운 채 젖은 콧소리가 툭 터져 나왔다. {her.name|은} 깜짝 놀라 숨을 뚝 멈추고 눈을 질끈 감았다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 4)",
          "priority": 6,
          "text": "{>target}'…흡, 으음…!' 참지 못한 신음이 목 안쪽에서 울려 퍼졌다. 아차 싶어 어깨를 뻣뻣하게 굳혔지만 혀는 여전히 감겨 있었다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 4)",
          "priority": 6,
          "text": "{>target}'…음, 흐읍…' 고요하던 목에서 젖은 울림이 새어 나왔다. {her.name|은} 시트를 쥔 손에 힘을 꽉 주며 필사적으로 자는 척을 유지했다."
        }
      ]
    },
    "night_visit.mouth.fast": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "머리를 붙잡고 빠르게 움직이자 목 안쪽에서 억눌린 소리가 울렸다. {her.name}의 속눈썹이 세차게 떨렸다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "거칠게 입안을 드나들자 {her.name}의 눈꼬리에서 눈물이 뺨으로 흘러내렸다. 붉어진 얼굴로 코끝 숨만 몰아쉬며 받아냈다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "빠른 움직임에 침이 입가를 타고 흘렀다. {her.name|은} 목에서 울리는 젖은 소리를 삼키며 이불을 꼭 쥐고 있었다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "깊숙이 밀어 넣으며 속도를 올리자 {her.name}의 이마가 깊게 구겨졌다. 어깨가 뻣뻣하게 굳은 채 끝까지 눈을 뜨지 않았다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "거친 자극에 턱이 흔들리면서도 {her.name|은} 주먹을 쥔 채 코로 거친 숨을 뿜으며 버티고 있었다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "빠르게 몰아붙이자 고르던 코숨이 끝내 흐트러졌다. {her.name}의 시트를 쥔 손가락이 하얗게 굳어 있었다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "입안이 가득 차도록 거칠게 움직이는 동안에도 {her.name}의 눈꺼풀은 열리지 않았다. 다만 목덜미가 뜨겁게 달아올랐다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "양손으로 {her.name}의 머리를 감싸 고정하고 입안에서 빠르게 허리를 움직였다. 침 섞인 젖은 소리가 방 안에 울렸다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "입술 사이로 깊숙이 밀어 넣어 목 안쪽 가까이까지 닿게 했다. 따뜻한 입안이 꽉 조여 오며 침이 턱으로 흘렀다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{her.name|이} 숨이 막힌 듯 고개를 좌우로 흔들며 컥 소리를 냈다. 급히 빼내고 몸을 물렸다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "{her.name}의 머리를 양손으로 감싸 고정하고 입안에서 빠르게 움직였다. 턱으로 침이 흐르는데도 순한 눈매는 감긴 채였다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "벌어진 입술 사이로 목 안쪽 가까이까지 거칠게 밀어 넣었다. 잠든 {her.name}의 입안이 꽉 조여 오며 젖은 소리가 울렸다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "고요히 잠든 {her.name}의 머리를 받쳐 잡고 빠르게 허리를 흔들었다. 단정하던 입가가 침으로 번들거려도 눈꺼풀은 미동도 없었다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "목에서 컥 소리가 올라오며 {her.name}의 어깨가 움찔했다. 급히 빼내고 어둠 속으로 물러났다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{her.name|이} 숨이 막힌 듯 고개를 거칠게 흔들었다. 재빨리 빼내고 숨소리마저 죽였다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "목 안쪽이 걸린 듯 얕게 기침하며 미간이 좁아졌다. 즉시 빼내고 가만히 기다렸다."
        },
        {
          "id": "dv1_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 2,
          "text": "빠르게 입안을 드나들자 순하게 잠든 {her.name}의 목 안쪽이 부드럽게 열리며 침 섞인 소리가 선명하게 울렸다."
        },
        {
          "id": "dv1_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 2,
          "text": "거칠게 입안을 드나들자 잠든 {her.name}의 입안이 꽉 조여 오며 젖은 소리가 방 안에 번졌다."
        },
        {
          "id": "dv1_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 2,
          "text": "빠르게 허리를 흔들자 단정하던 입가가 침으로 번들거렸다. 고요하던 {her.name}의 코숨이 가늘게 흔들렸다."
        },
        {
          "id": "dv1_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 4,
          "text": "거칠게 밀어 넣어도 {her.name|은} 턱을 풀고 끝까지 받아냈다. 눈꼬리에 물기가 번지며 코끝 숨이 가쁘게 떨렸다."
        },
        {
          "id": "dv1_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 4,
          "text": "속도를 올려 몰아붙이자 {her.name}의 목 안쪽이 꽉 조여 왔다. 이마를 찌푸린 채 코로 거친 숨만 뿜어냈다."
        },
        {
          "id": "dv1_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 1 and maehwa:dev_level('mouth') < 3)",
          "priority": 4,
          "text": "빠른 움직임에 침이 입가를 타고 흘렀다. {her.name}의 호흡이 얕게 끊어지면서도 눈꺼풀은 굳게 닫혀 있었다."
        },
        {
          "id": "dv3_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') == 3)",
          "priority": 3,
          "text": "{>target}'…으읍, 흐읍…' 젖은 입안을 거칠게 몰아붙이자 잠든 {her.name}의 목 안쪽에서 기분 좋은 듯 나른한 콧소리가 박자에 맞춰 울렸다."
        },
        {
          "id": "dv3_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') == 3)",
          "priority": 3,
          "text": "{>target}'…하읍, 으음…' 머리를 붙잡고 빠르게 움직이는데도 잠든 얼굴이 붉게 풀렸다. 목 안쪽에서 기분 좋은 듯 젖은 울림이 이어졌다."
        },
        {
          "id": "dv3_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') == 3)",
          "priority": 3,
          "text": "{>target}'…음, 흐읍…' 거센 움직임을 전부 받아내며 차분하던 목에서 나른한 콧소리가 울렸다. 입꼬리로 침이 흘러내려도 표정은 풀려 있었다."
        },
        {
          "id": "dv3_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') == 3)",
          "priority": 5,
          "text": "{>target}'…으읍, 흡…!' 목 안쪽에서 참지 못한 젖은 소리가 터져 나왔다. {her.name|은} 눈가가 젖은 채 황급히 숨을 삼켰다."
        },
        {
          "id": "dv3_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') == 3)",
          "priority": 5,
          "text": "{>target}'…읍, 으읏…!' 억눌린 신음이 입술 틈으로 새어 나왔다. 곧바로 주먹을 꽉 쥐고 미동도 없이 버텼다."
        },
        {
          "id": "dv3_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') == 3)",
          "priority": 5,
          "text": "{>target}'…흐읍, 음…' 고요하던 목에서 젖은 울림이 흘렀다. {her.name|은} 아차 싶어 숨을 죽이며 시트를 움켜쥐었다."
        },
        {
          "id": "dv4_sg",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 4)",
          "priority": 4,
          "text": "{>target}'…으응, 읍, 흐응…' 뜨거운 입안이 거친 움직임을 전부 삼켜 내듯 기분 좋게 감싸 조였다. 순한 뺨이 발갛게 달아오른 채 침이 목선까지 흘렀다."
        },
        {
          "id": "dv4_sp",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 4)",
          "priority": 4,
          "text": "{>target}'…흐읍, 으응, 읍…' 사정없이 입안을 흔드는데도 잠든 {her.name}의 혀가 황홀한 듯 끝을 감싸 빨았다. 턱 끝으로 침이 줄줄 흘러내렸다."
        },
        {
          "id": "dv4_sa",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 4)",
          "priority": 4,
          "text": "{>target}'…음, 흐응, 읍…' 늘 고요하던 {her.name}의 얼굴이 열기로 녹아내렸다. 기분 좋은 듯 목을 울리며 거친 움직임을 전부 받아냈다."
        },
        {
          "id": "dv4_ag",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and maehwa:dev_level('mouth') >= 4)",
          "priority": 6,
          "text": "{>target}'…하읍, 으응…!' 울먹이는 콧소리가 그대로 새어 나왔다. {her.name|은} 눈물이 맺힌 채 필사적으로 눈을 질끈 감고 받아냈다."
        },
        {
          "id": "dv4_ap",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and maehwa:dev_level('mouth') >= 4)",
          "priority": 6,
          "text": "{>target}'…으읍, 야… 읍!' 입이 막힌 채 반사적인 소리가 툭 터졌다. 아차 싶어 목덜미를 굳히고 숨을 뚝 멈췄다."
        },
        {
          "id": "dv4_aa",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and maehwa:dev_level('mouth') >= 4)",
          "priority": 6,
          "text": "{>target}'…흡, 으읏…!' 단정하던 얼굴이 붉게 달아오른 채 젖은 신음이 터졌다. {her.name|은} 스스로 놀란 듯 숨을 삼키고 굳었다."
        }
      ]
    },
    "night_visit.solo.start": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "지퍼를 내리는 소리가 새벽 방에 유난히 크게 울렸다. {her.name}의 감긴 눈꺼풀 아래로 눈동자가 한 차례 흔들리는 게 보였다. 잠든 척하는 얼굴을 내려다보며 천천히 손을 쥐었다."
        },
        {
          "id": "v1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone'))",
          "text": "침대 옆 바닥에 무릎을 꿇고 앉았다. 스탠드 빛에 절반쯤 잠긴 {her.name}의 잠든 얼굴을 눈높이에 두고 천천히 손을 쥐었다."
        },
        {
          "id": "v2",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'sitting'))",
          "text": "숨결이 손등에 닿을 만큼 얼굴 가까이 다가갔다. 샴푸 냄새가 코끝을 채우는 거리에서 조심스레 손을 움직이기 시작했다."
        },
        {
          "id": "t1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'sitting'))",
          "text": "의자 옆 좁은 틈에 몸을 세웠다. 공책 위로 엎드린 {her.name}의 옆얼굴과 붉은 귓바퀴를 내려다보며 스스로를 쥐었다."
        }
      ]
    },
    "night_visit.solo.keep": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "손이 오갈 때마다 나는 희미한 마찰음에 {her.name}의 숨이 미세하게 흔들렸다. 눈을 감은 채 바로 앞에서 벌어지는 소리를 전부 듣고 있었다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "손놀림이 이어지자 {her.name}의 귀 뒤쪽까지 붉게 달아올랐다. 속눈썹이 파르르 떨리는데도 눈꺼풀은 굳게 닫혀 있었다."
        },
        {
          "id": "ag2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "가까이에서 거칠어지는 내 숨소리를 들으며 {her.name}의 입술이 작게 떨렸다. 감은 눈가가 촉촉하게 젖어들고 있었다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "내 손에서 나는 소리에 맞춰 {her.name}의 가슴이 얕고 빠르게 오르내렸다. 이불 끝을 말아 쥔 손가락에 힘이 들어갔다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "{her.name}의 미간이 좁혀지고 입술이 일자로 굳었다. 눈앞의 기척을 전부 알고 있으면서도 턱에 힘을 준 채 잠든 척을 고수했다."
        },
        {
          "id": "ap2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "어깨가 돌처럼 굳어 있었다. 내 숨결이 뺨에 닿을 때마다 {her.name}의 콧날이 살짝 찡그려지며 코로 거친 숨이 새어 나왔다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "손을 흔드는 소리가 이어지자 {her.name}의 귓가까지 붉게 물들었다. 주먹을 꽉 쥔 채 고개 한 번 돌리지 않고 버티고 있었다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "{her.name}의 얼굴은 스탠드 불빛 아래서도 미동 없이 고요했다. 다만 목덜미의 맥박이 눈에 보일 만큼 빠르게 뛰고 있었다."
        },
        {
          "id": "aa2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "호흡을 고르게 유지하려 애쓰는 기색이 선명했다. 내 손이 얼굴 근처를 스칠 때만 눈꺼풀이 아주 미세하게 꿈틀했다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "표정은 차분했지만 목과 뺨에 옅은 홍조가 번져 있었다. 눈을 감은 채 내 숨소리를 가만히 듣고만 있었다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "노란 스탠드 빛이 잠든 속눈썹 아래 짧은 그림자를 만들었다. 무방비하게 풀린 {her.name}의 얼굴을 바라보며 손을 천천히 위아래로 움직였다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone'))",
          "text": "스프링이 울지 않게 왼손으로 침대 모서리를 단단히 받치고, 오른손으로 조심스레 스스로를 훑었다."
        },
        {
          "id": "d3",
          "when": "game.sex_who == 'night_visit'",
          "text": "잠결에 반쯤 벌어진 {her.name}의 입매가 눈에 들어왔다. 따뜻한 숨결이 닿을 듯 가까운 자리에서 손에 힘을 실었다."
        },
        {
          "id": "t2",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'sitting'))",
          "text": "책상 모서리를 한 손으로 짚어 소리가 나지 않게 몸을 지탱하며, 엎드린 옆얼굴을 내려다보면서 손을 움직였다."
        },
        {
          "id": "d4",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone' or sleep_pose(her) == 'sitting') and exposed(her, 'breasts'))",
          "text": "느린 숨결에 맞춰 오르내리는 하얀 맨가슴을 바라보며 손놀림을 이어갔다. 스탠드 빛이 봉우리 끝에 얇게 맺혀 있었다."
        },
        {
          "id": "d5",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone') and exposed(her, 'crotch'))",
          "text": "드러난 하반신과 살짝 벌어진 허벅지 사이를 뚫어져라 보며 손을 위아래로 흔들었다. 젖은 기운이 어둠 속에서 희미하게 반짝였다."
        },
        {
          "id": "d6",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone' or sleep_pose(her) == 'sitting') and not exposed(her, 'breasts') and not exposed(her, 'crotch'))",
          "text": "흐트러진 잠옷 틈새로 언뜻언뜻 비치는 맨살을 훔쳐보며 손을 움직였다. 방 안에는 내 낮은 숨소리만 고였다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light' and (sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone'))",
          "priority": 1,
          "text": "{>target}'…불 좀 꺼…' {her.name|이} 미간을 찡그리며 옆으로 살짝 뒤척였다. 얼른 손을 멈추고 얼어붙듯 기다렸다."
        },
        {
          "id": "l2",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{her.name}의 속눈썹이 파르르 떨렸다. 당장이라도 눈을 뜰 것 같아 손을 멈춘 채 숨소리마저 죽였다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "이불을 끌어안고 순하게 잠든 {her.name}의 얼굴을 내려다보며 천천히 손을 움직였다. 방 안엔 부드러운 숨소리와 내 손소리만 고였다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "낮의 까칠함은 싹 지워진 채 무방비하게 잠든 {her.name}의 곁에서 스스로를 훑었다. 스탠드 빛이 잠든 콧등에 떨어졌다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "흐트러짐 없이 반듯하게 잠든 {her.name}의 얼굴 바로 앞에서 손을 움직였다. 고요한 잠든 표정이 오히려 숨을 가쁘게 만들었다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…오빠, 아직 안 주무세요…?' 잠결에 흐릿하게 중얼거렸다. 손을 딱 멈추고 어둠 속에 숨을 죽였다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…아, 불 좀 끄라고…' 미간을 구기며 옆으로 돌아누웠다. 얼른 손을 멈추고 가만히 기다렸다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…무슨 소리인가요…' 속눈썹이 파르르 떨렸다. 손목을 굳힌 채 한동안 숨조차 쉬지 못했다."
        }
      ]
    },
    "night_visit.solo.fast": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "손목의 박자가 걷잡을 수 없이 빨라졌다. 젖은 마찰음이 새벽 정적을 쪼개는 사이, {her.name}의 감긴 눈 아래로 얕은 떨림이 번졌다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "얼굴 가까이에서 거칠게 숨을 삼키자 {her.name}의 뺨이 금세 달아올랐다. 이불 끝을 턱 밑까지 끌어올린 손이 작게 떨리면서도 눈은 열리지 않았다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "빠른 손소리가 방을 채우자 {her.name}의 가슴이 얕게 들썩였다. 눈을 꼭 감고 이 소리가 끝나기만 기다리는 얼굴이었다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "거친 숨이 얼굴에 닿자 {her.name}의 눈썹이 날카롭게 모였다. 턱에 힘을 주고 입술을 일자로 문 채 끝내 고개를 돌리지 않았다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "손놀림이 세질수록 침대 가가 미세하게 울렸다. {her.name}의 귀끝이 새빨갛게 달아올랐지만 어깨는 돌처럼 굳은 채였다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "속도를 높이자 애써 맞추던 호흡이 한 박자 빨라졌다. {her.name|은} 표정을 흐트러뜨리지 않은 채 손끝으로만 시트를 꾹 눌렀다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "바로 앞에서 울리는 빠른 소리를 들으면서도 {her.name}의 얼굴은 고요했다. 다만 쇄골 아래 목선이 평소보다 붉어져 있었다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "목구멍에서 새어 나오려는 숨을 꾹 누른 채 손목을 세차게 흔들었다. 스탠드 빛 아래 잠든 얼굴이 시야 속에서 흔들렸다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "잠든 뺨에 숨결이 바로 떨어질 만큼 몸을 숙이고 속도를 한껏 끌어올렸다. 어둠 속에 내 거친 호흡만 짙게 고였다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{>target}'…시끄러…' {her.name}의 눈꺼풀이 반쯤 들릴 듯 꿈틀했다. 얼른 손을 떼고 어둠 뒤로 몸을 뺐다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "순하게 잠든 {her.name}의 뺨 가까이에서 숨을 삼키며 손목을 빠르게 흔들었다. 샴푸 냄새가 코끝을 찔렀다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "잠결에도 살짝 뾰로통한 {her.name}의 얼굴 바로 위에서 속도를 한껏 올렸다. 뜨거운 숨결이 잠든 뺨에 그대로 떨어졌다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "단정하게 감긴 {her.name}의 눈매를 내려다보며 거칠게 스스로를 흔들었다. 정적 속에 젖은 마찰음만 빠르게 울렸다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…무슨 소리예요…' 눈꺼풀이 꿈틀거렸다. 재빨리 손을 멈추고 뒤로 물러났다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…시끄러워 죽겠네…' 인상을 찌푸리며 베개를 끌어안았다. 얼른 몸을 빼고 숨을 죽였다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…누구 계세요…?' 조용한 목소리에 등골이 서늘해졌다. 얼어붙듯 움직임을 멈췄다."
        }
      ]
    },
    "night_visit.hand.start": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "손바닥을 펼치자 잠든 손치고는 유난히 축축하고 뜨거웠다. 내 것을 얹는 순간, 손가락 끝이 아주 작게 굳었다."
        },
        {
          "id": "v1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side'))",
          "text": "이불 밖에 힘없이 놓여 있던 {her.name}의 손목을 조심스레 들어 올렸다. 부드러운 손바닥에 뜨거운 것을 얹고 그 위를 내 손으로 포개 감쌌다."
        },
        {
          "id": "v2",
          "when": "game.sex_who == 'night_visit'",
          "text": "느슨하게 오므려진 {her.name}의 손가락 사이로 끝을 밀어 넣었다. 가느다란 손가락이 둥글게 감싸 안는 감촉이 낯설고 뜨거웠다."
        }
      ]
    },
    "night_visit.hand.keep": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "손등을 덮어 쥔 채 위아래로 움직이자 손목에 희미한 저항이 걸렸다. 빼지 않은 채 내 박자에 끌려오고 있었다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "천천히 훑어 올릴 때마다 {her.name}의 약지와 새끼손가락이 어색하게 안쪽으로 말렸다. 붉어진 뺨 위로 여린 숨이 흩어졌다."
        },
        {
          "id": "ag2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "젖은 끝이 손금을 스칠 때마다 {her.name}의 팔뚝이 가늘게 떨렸다. 부끄러움에 눈을 꼭 감고서도 내 손안에서 손을 빼지 못했다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "힘을 빼고 천천히 움직이자 {her.name}의 손바닥이 부드럽게 감겨 왔다. 잠든 척하고 있지만 손끝의 온기는 숨기지 못했다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "{her.name}의 손목 인대가 팽팽하게 섰다. 억지로 쥐여 움직이는 내 손 밑에서 팔 전체가 딱딱하게 긴장해 있었다."
        },
        {
          "id": "ap2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "손가락 마디가 하얗게 질릴 만큼 힘이 들어갔다. 당장이라도 뿌리치고 싶을 텐데 끝내 자는 척을 고수하고 있었다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "미끈한 액이 손바닥에 묻어나자 {her.name}의 콧날이 살짝 찡그려졌다. 코로 거친 숨만 뱉을 뿐 눈은 열리지 않았다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "처음엔 서늘하던 손바닥이 금세 내 체온에 데워졌다. {her.name}의 표정은 고요했지만 손목 안쪽의 맥박이 세차게 뛰고 있었다."
        },
        {
          "id": "aa2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "호흡을 고르게 유지하려는 사이 손바닥에 얇게 땀이 배었다. {her.name}의 엄지 끝이 내 살에 아주 약하게 닿았다 떨어졌다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "느리게 오가는 동안 {her.name|은} 팔에 힘을 완전히 뺀 채 가만히 있었다. 그 침착함이 오히려 숨을 막히게 했다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "{her.name}의 손등을 완전히 덮어 쥔 채 천천히 위아래로 움직였다. 보드라운 손바닥이 단단한 살을 감싸고 미끄러졌다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "펼쳐진 손바닥 한가운데에 젖은 끝을 대고 느리게 원을 그렸다. 미끈한 액이 손금 사이로 얇게 번졌다."
        },
        {
          "id": "d3",
          "when": "game.sex_who == 'night_visit'",
          "text": "잠결의 습관인지 {her.name}의 손가락이 아주 살짝 안쪽으로 오므라들며 나를 쥐었다. 그 미세한 힘에 허리가 움찔했다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{>target}'…뭐야, 미끈거려…' {her.name|이} 미간을 찌푸리며 손을 슬며시 당겼다. 얼른 손을 풀어 주고 물러섰다."
        },
        {
          "id": "l2",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "가느다란 손가락들이 잠결에 꼼지락거렸다. 깰까 봐 움직임을 멈추고 손목이 다시 힘없이 떨어지기를 기다렸다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "잠든 {her.name}의 작은 손을 내 손으로 포개 감싸고 천천히 위아래로 움직였다. 순하게 힘 풀린 손바닥이 부드럽게 쓸렸다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "낮엔 늘 내 팔을 툭툭 치던 {her.name}의 손에 뜨거운 것을 쥐여 놓고 느긋하게 움직였다. 잠결의 손가락이 힘없이 끌려다녔다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "가지런히 놓여 있던 {her.name}의 가느다란 손을 감싸 쥐고 천천히 훑었다. 고요한 숨결 속에 미끈한 마찰음만 낮게 깔렸다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…손이 축축해요…' {her.name|이} 잠결에 손가락을 오므리며 당겼다. 얼른 손을 놓고 숨을 죽였다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…뭐야, 끈적거려…' 인상을 찡그리며 팔을 휙 뺐다. 재빨리 물러나 잠잠해지기를 기다렸다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…손에 뭐가 묻었네요…' 나지막한 잠꼬대에 즉시 손을 풀어 주고 물러섰다."
        }
      ]
    },
    "night_visit.hand.fast": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "손을 감싼 채 속도를 올리자 {her.name}의 어깨까지 작게 흔들렸다. 참아 내던 숨이 입술 사이로 짧게 터졌다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "빠르게 손을 흔들자 {her.name}의 손가락이 떨리면서도 내 살을 어설프게 감쌌다. 귀끝까지 붉어진 채 가쁜 숨을 삼켰다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "거친 박자에 {her.name}의 팔이 매트리스 위로 끌려다녔다. 눈꺼풀이 촉촉하게 젖었는데도 손을 빼지 못했다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "손목을 단단히 쥐고 몰아붙이자 {her.name}의 이마에 주름이 졌다. 잇새로 숨을 삼키며 끝까지 잠든 척을 지켰다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "거친 마찰에 {her.name}의 팔뚝이 팽팽하게 굳었다. 반항하듯 손에 들어간 힘이 오히려 내 움직임을 더 꽉 조였다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "속도가 붙자 고르던 숨이 끝내 얕게 흔들렸다. 땀에 젖은 손바닥이 뜨겁게 감겨 왔다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "거칠게 움직이는 동안에도 {her.name}의 얼굴은 흐트러지지 않았다. 다만 시트를 짚은 반대쪽 손끝이 꽉 오므라들었다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side'))",
          "text": "{her.name}의 손을 꽉 감싸 쥐고 빠르게 흔들었다. 박자에 맞춰 침대 스프링이 낮게 울렸다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "작은 손을 단단히 고정한 채 허리까지 앞뒤로 움직여 박아 넣었다. 젖은 소리가 손안에서 찰박였다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{>target}'…손 아파…' 잠꼬대가 들리자마자 재빨리 손을 풀고 몸을 빼냈다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "작은 손을 꽉 감싸 쥐고 빠르게 흔들었다. 잠든 {her.name}의 어깨가 조금씩 흔들려도 순한 눈매는 열리지 않았다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "{her.name}의 손목을 단단히 고정한 채 거칠게 허리를 움직였다. 젖은 소리가 손안에서 찰박여도 잠든 숨은 고르기만 했다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "가느다란 손가락을 감싸 쥐고 빠르게 몰아붙였다. 침대 스프링이 낮게 울렸지만 {her.name}의 차분한 얼굴은 그대로였다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…손목 아파요…' 여린 잠꼬대에 얼른 손을 풀어 주었다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…야, 손 놓으라고…' 팔을 확 비트는 기척에 급히 물러났다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…조금 아픕니다…' 조용한 중얼거림에 즉시 손을 떼고 숨을 죽였다."
        }
      ]
    },
    "night_visit.hair.start": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and not game.heroine_hair_short)",
          "priority": 2,
          "text": "베개 위에 흩어진 긴 머리카락을 모아 쥐는 순간 {her.name}의 뒷목이 딱딱하게 굳었다. 머리뿌리가 당기는 걸 고스란히 느끼고 있었다."
        },
        {
          "id": "v1",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone') and not game.heroine_hair_short)",
          "text": "베개 위로 길게 퍼진 {her.name}의 머리카락을 한 움큼 쓸어 모았다. 은은한 샴푸 향이 밴 매끄러운 결을 단단해진 것에 둥글게 감았다."
        },
        {
          "id": "v2",
          "when": "game.sex_who == 'night_visit' and (not game.heroine_hair_short)",
          "text": "어깨 너머로 흘러내린 긴 머리칼을 조심스레 끌어와 감싸 쥐었다. 보드라운 머리카락이 뜨거운 살에 닿아 간지럽게 쓸렸다."
        },
        {
          "id": "a1s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and game.heroine_hair_short)",
          "priority": 2,
          "text": "짧은 머리카락을 손끝으로 쓸어 모으자 {her.name}의 목덜미가 순간 뻣뻣해졌다. 두피 너머로 긴장한 기색이 전해졌다."
        },
        {
          "id": "v1s",
          "when": "game.sex_who == 'night_visit' and ((sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone') and game.heroine_hair_short)",
          "text": "목선 위로 흩어진 {her.name}의 짧은 머리칼을 한쪽으로 모았다. 샴푸 향이 남은 부드러운 머리 위에 끝을 얹고 조심스레 비볐다."
        },
        {
          "id": "v2s",
          "when": "game.sex_who == 'night_visit' and (game.heroine_hair_short)",
          "text": "짧은 머리칼 사이로 뜨거운 끝을 파묻고 천천히 문질렀다. 보드라운 머리카락과 따뜻한 두피의 온기가 함께 닿았다."
        }
      ]
    },
    "night_visit.hair.keep": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and not game.heroine_hair_short)",
          "priority": 2,
          "text": "긴 머리칼이 살짝씩 당겨질 때마다 {her.name}의 눈꺼풀이 미세하게 움찔했다. 깨어 있으면서도 고개를 빼지 않고 있었다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and not game.heroine_hair_short)",
          "priority": 3,
          "text": "머리카락을 감고 천천히 훑을 때마다 {her.name}의 귓불이 붉어졌다. 속눈썹이 파르르 떨리며 얕은 숨이 베개 위로 흩어졌다."
        },
        {
          "id": "ag2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and not game.heroine_hair_short)",
          "priority": 3,
          "text": "긴 머리칼 사이로 젖은 끝이 스치자 {her.name}의 볼이 뜨겁게 달아올랐다. 감긴 눈가가 촉촉해진 채 숨을 삼키고 있었다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and not game.heroine_hair_short)",
          "priority": 3,
          "text": "머리칼이 당겨지는 감각에 {her.name}의 어깨가 작게 오므라들었다. 부끄러운 듯 아랫입술을 물면서도 끝내 눈을 감고 있었다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and not game.heroine_hair_short)",
          "priority": 3,
          "text": "긴 머리카락을 감아 쥐는 동안 {her.name}의 턱선이 딱딱하게 굳었다. 미간을 좁힌 채 코로 거친 숨만 뱉어냈다."
        },
        {
          "id": "ap2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and not game.heroine_hair_short)",
          "priority": 3,
          "text": "머리칼이 쓸리는 소리에 {her.name}의 귓가가 붉어졌다. 이불 밑에서 주먹을 꽉 쥔 채 고개 한 번 흔들지 않았다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and not game.heroine_hair_short)",
          "priority": 3,
          "text": "머리칼 사이로 미끈한 액이 묻어나자 {her.name}의 어깨가 뻣뻣하게 올라갔다. 끝까지 잠든 척 버티고 있었다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and not game.heroine_hair_short)",
          "priority": 3,
          "text": "{her.name}의 얼굴은 여전히 고요했다. 다만 머리칼을 감은 내 손끝 너머로 목덜미가 눈에 띄게 달아올라 있었다."
        },
        {
          "id": "aa2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and not game.heroine_hair_short)",
          "priority": 3,
          "text": "긴 머리칼을 천천히 문지르는 동안에도 호흡은 고르게 유지되었다. 머리뿌리가 살짝 당길 때만 눈꼬리가 미세하게 움직였다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and not game.heroine_hair_short)",
          "priority": 3,
          "text": "샴푸 향 사이로 내 체취가 짙게 섞여 들었다. {her.name|은} 표정 변화 없이 시트 위 손가락만 작게 오므렸다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit' and (not game.heroine_hair_short)",
          "text": "길고 매끄러운 머리칼을 겹겹이 감싼 채 천천히 위아래로 움직였다. 부드러운 결이 살결을 간지럽게 훑고 지나갔다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit' and (not game.heroine_hair_short)",
          "text": "머리칼 한가운데를 벌려 젖은 끝을 끼워 넣고 조심스레 문질렀다. 까만 머리카락 위로 투명한 물기가 얇게 번졌다."
        },
        {
          "id": "d3",
          "when": "game.sex_who == 'night_visit' and (not game.heroine_hair_short)",
          "text": "은은한 샴푸 향을 코끝으로 들이마시며 긴 머리칼을 손안에 모아 천천히 비볐다. 잠든 숨소리는 여전히 평온했다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light' and not game.heroine_hair_short)",
          "priority": 1,
          "text": "{>target}'…머리 당겨…' {her.name|이} 인상을 찡그리며 고개를 살짝 비틀었다. 얼른 쥐었던 머리카락을 풀어 주었다."
        },
        {
          "id": "l2",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light' and (sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone') and not game.heroine_hair_short)",
          "priority": 1,
          "text": "{her.name|이} 잠결에 베개 위에서 머리를 한 차례 굴렸다. 머리카락이 헝클어지지 않게 손을 떼고 숨을 죽였다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and not game.heroine_hair_short)",
          "priority": 1,
          "text": "베개 위에 길게 퍼진 {her.name}의 머리칼을 감싸 쥐고 천천히 문질렀다. 순한 숨결 사이로 은은한 샴푸 향이 감돌았다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and not game.heroine_hair_short)",
          "priority": 1,
          "text": "평소 애지중지하던 {her.name}의 긴 머리카락을 한 움큼 쥐어 감고 느긋하게 비볐다. 잠든 채라 항의 한마디 못 하고 젖어 들었다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and not game.heroine_hair_short)",
          "priority": 1,
          "text": "가지런히 흩어진 {her.name}의 검은 긴 머리칼에 끝을 파묻고 천천히 움직였다. 매끄러운 결이 뜨거운 살을 감쌌다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle' and not game.heroine_hair_short)",
          "priority": 2,
          "text": "{>target}'…머리 당겨요…' {her.name|이} 고개를 살짝 비틀었다. 얼른 쥐었던 머리칼을 놓아 주었다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud' and not game.heroine_hair_short)",
          "priority": 2,
          "text": "{>target}'…아, 머리 밟혔나…' 미간을 구기며 고개를 홱 돌렸다. 급히 손을 떼고 숨을 멈췄다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof' and not game.heroine_hair_short)",
          "priority": 2,
          "text": "{>target}'…머리카락이 걸리네요…' 낮은 잠꼬대에 재빨리 손을 풀고 물러섰다."
        },
        {
          "id": "a1s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and game.heroine_hair_short)",
          "priority": 2,
          "text": "짧은 머리 위로 문지를 때마다 {her.name}의 목덜미가 미세하게 굳었다. 깨어 있으면서도 고개를 피하지 않고 있었다."
        },
        {
          "id": "ag1s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and game.heroine_hair_short)",
          "priority": 3,
          "text": "짧은 머리칼에 끝을 비비자 {her.name}의 귓바퀴가 금세 붉어졌다. 속눈썹이 가늘게 떨리며 숨을 삼키는 소리가 났다."
        },
        {
          "id": "ag2s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and game.heroine_hair_short)",
          "priority": 3,
          "text": "머리 위에서 느껴지는 열기에 {her.name}의 볼이 붉게 달아올랐다. 감긴 눈가에 얇게 물기가 비쳤다."
        },
        {
          "id": "ag0s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and game.heroine_hair_short)",
          "priority": 3,
          "text": "짧은 머리카락이 쓸리는 소리에 {her.name}의 어깨가 작게 움츠러들었다. 입술을 꾹 다문 채 내 움직임을 받아냈다."
        },
        {
          "id": "ap1s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and game.heroine_hair_short)",
          "priority": 3,
          "text": "짧은 머리칼 사이로 문지르는 동안 {her.name}의 미간이 좁혀졌다. 턱에 힘을 주고 숨을 참으며 끝까지 눈을 감고 있었다."
        },
        {
          "id": "ap2s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and game.heroine_hair_short)",
          "priority": 3,
          "text": "두피 가까이 닿는 감촉에 {her.name}의 목덜미가 뻣뻣하게 굳었다. 주먹을 쥔 채 고개 한 번 흔들지 않고 버텼다."
        },
        {
          "id": "ap0s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and game.heroine_hair_short)",
          "priority": 3,
          "text": "머리칼에 젖은 액이 묻어나자 {her.name}의 귓가가 붉어졌다. 코로 거친 숨을 뱉으면서도 잠든 척을 무너뜨리지 않았다."
        },
        {
          "id": "aa1s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and game.heroine_hair_short)",
          "priority": 3,
          "text": "{her.name}의 얼굴은 미동도 없었다. 하지만 짧은 머리칼 너머로 전해지는 체온이 조금 전보다 훨씬 뜨거웠다."
        },
        {
          "id": "aa2s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and game.heroine_hair_short)",
          "priority": 3,
          "text": "고른 숨소리를 유지하려 애쓰는 기색이 선명했다. 손가락이 귀 뒤쪽 머리칼을 스칠 때만 눈꺼풀이 아주 미세하게 움직였다."
        },
        {
          "id": "aa0s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and game.heroine_hair_short)",
          "priority": 3,
          "text": "짧은 머리를 쓸어 모아 비비는 동안 {her.name|은} 표정 하나 흐트러지지 않은 채 손끝으로만 시트를 눌렀다."
        },
        {
          "id": "d1s",
          "when": "game.sex_who == 'night_visit' and (game.heroine_hair_short)",
          "text": "짧고 보드라운 머리칼을 손가락으로 모아 그 위로 천천히 문질렀다. 옅은 샴푸 향이 코끝에 감돌았다."
        },
        {
          "id": "d2s",
          "when": "game.sex_who == 'night_visit' and (game.heroine_hair_short)",
          "text": "귀 뒤로 정리된 짧은 머리칼에 젖은 끝을 대고 살살 비볐다. 검은 머리카락 위로 투명한 물기가 얇게 번졌다."
        },
        {
          "id": "d3s",
          "when": "game.sex_who == 'night_visit' and (game.heroine_hair_short)",
          "text": "따뜻한 두피 위로 짧은 머리칼을 쓸어 넘기며 천천히 움직였다. {her.name}의 숨결은 여전히 고요했다."
        },
        {
          "id": "l1s",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light' and game.heroine_hair_short)",
          "priority": 1,
          "text": "{>target}'…머리 간지러…' {her.name|이} 미간을 찌푸리며 고개를 살짝 저었다. 얼른 물러나 숨을 죽였다."
        },
        {
          "id": "l2s",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light' and (sleep_pose(her) == 'supine' or sleep_pose(her) == 'side' or sleep_pose(her) == 'prone') and game.heroine_hair_short)",
          "priority": 1,
          "text": "{her.name|이} 잠결에 베개 쪽으로 머리를 비볐다. 깰까 봐 손을 떼고 잠잠해지기를 기다렸다."
        },
        {
          "id": "dg1s",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and game.heroine_hair_short)",
          "priority": 1,
          "text": "순하게 잠든 {her.name}의 짧은 머리칼을 손가락으로 쓸어 모아 그 위로 천천히 문질렀다. 따뜻한 두피의 온기가 전해졌다."
        },
        {
          "id": "dp1s",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and game.heroine_hair_short)",
          "priority": 1,
          "text": "짧고 보드라운 {her.name}의 머리칼 위로 젖은 끝을 느긋하게 비볐다. 깨어 있으면 난리가 났을 텐데 고른 숨만 내쉬고 있었다."
        },
        {
          "id": "da1s",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and game.heroine_hair_short)",
          "priority": 1,
          "text": "귀 뒤로 단정히 정리된 {her.name}의 짧은 머리칼에 끝을 대고 천천히 문질렀다. 고요한 숨결 위로 샴푸 향이 번졌다."
        },
        {
          "id": "lg1s",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle' and game.heroine_hair_short)",
          "priority": 2,
          "text": "{>target}'…머리 간지러워요…' 고개를 살짝 저어 얼른 물러났다."
        },
        {
          "id": "lp1s",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud' and game.heroine_hair_short)",
          "priority": 2,
          "text": "{>target}'…아, 뭐가 스쳐…' 인상을 찌푸리며 베개에 머리를 비볐다. 급히 손을 뗐다."
        },
        {
          "id": "la1s",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof' and game.heroine_hair_short)",
          "priority": 2,
          "text": "{>target}'…조금 답답하네요…' 잠꼬대가 흘러나와 움직임을 멈추고 기다렸다."
        }
      ]
    },
    "night_visit.hair.fast": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and not game.heroine_hair_short)",
          "priority": 2,
          "text": "긴 머리칼을 꽉 감싸 쥐고 빠르게 움직이자 {her.name}의 고개가 미세하게 흔들렸다. 참던 숨이 짧게 새어 나왔다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and not game.heroine_hair_short)",
          "priority": 3,
          "text": "거칠게 머리칼을 훑을 때마다 {her.name}의 속눈썹이 젖은 듯 떨렸다. 붉어진 뺨을 베개에 묻은 채 숨을 몰아쉬었다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and not game.heroine_hair_short)",
          "priority": 3,
          "text": "빠른 마찰에 긴 머리칼이 헝클어졌다. {her.name|은} 귀끝까지 빨개진 채 이불 자락을 꼭 쥐고 버텼다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and not game.heroine_hair_short)",
          "priority": 3,
          "text": "머리칼을 세게 쥐고 몰아붙이자 {her.name}의 이마가 구겨졌다. 턱에 힘을 주고 이를 악문 채 소리 한 번 내지 않았다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and not game.heroine_hair_short)",
          "priority": 3,
          "text": "거친 움직임에 머리가 살짝씩 당겨졌지만 {her.name|은} 어깨를 뻣뻣하게 세운 채 끝내 눈을 뜨지 않았다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and not game.heroine_hair_short)",
          "priority": 3,
          "text": "속도가 빨라지자 고르던 숨소리가 미세하게 엇나갔다. {her.name}의 목덜미에 옅은 홍조가 번져 있었다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and not game.heroine_hair_short)",
          "priority": 3,
          "text": "긴 머리칼 사이로 거칠게 비비는 동안에도 {her.name}의 얼굴은 차분했다. 다만 시트를 쥔 손끝이 팽팽하게 굳어 있었다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit' and (not game.heroine_hair_short)",
          "text": "긴 머리카락을 두 손으로 단단히 감싸고 빠르게 흔들었다. 젖은 머리칼이 서로 엉키며 찰박이는 소리가 났다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit' and (not game.heroine_hair_short)",
          "text": "머리카락을 한 움큼 움켜쥔 채 허리를 빠르게 움직였다. 샴푸 향 사이로 짙은 열기가 번져 올라왔다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light' and not game.heroine_hair_short)",
          "priority": 1,
          "text": "{>target}'…아파, 머리…' 잠꼬대가 터져 나와 재빨리 머리카락을 놓고 몸을 물렸다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and not game.heroine_hair_short)",
          "priority": 1,
          "text": "{her.name}의 긴 머리카락을 두 손으로 감싸 쥐고 빠르게 흔들었다. 젖은 머리칼이 엉키며 찰박여도 잠든 얼굴은 평온했다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and not game.heroine_hair_short)",
          "priority": 1,
          "text": "긴 머리칼을 한 움큼 쥐고 거칠게 몰아붙였다. 베개 위 머리카락이 어지럽게 흐트러졌지만 {her.name|은} 깊이 잠들어 있었다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and not game.heroine_hair_short)",
          "priority": 1,
          "text": "단정하던 긴 머리칼을 꽉 감싸고 빠르게 허리를 흔들었다. 검은 결 사이로 뜨거운 숨이 쏟아졌다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle' and not game.heroine_hair_short)",
          "priority": 2,
          "text": "{>target}'…머리 아파요…' 여린 잠꼬대에 재빨리 머리카락을 놓았다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud' and not game.heroine_hair_short)",
          "priority": 2,
          "text": "{>target}'…야, 머리 놔…' 인상을 팍 구기며 고개를 뺐다. 급히 물러났다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof' and not game.heroine_hair_short)",
          "priority": 2,
          "text": "{>target}'…머리가 당기네요…' 낮은 중얼거림에 즉시 손을 풀고 숨을 죽였다."
        },
        {
          "id": "a1s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and game.heroine_hair_short)",
          "priority": 2,
          "text": "짧은 머리칼 위로 빠르게 비비자 {her.name}의 고개가 베개에 눌리며 작게 흔들렸다. 억눌린 숨이 새어 나왔다."
        },
        {
          "id": "ag1s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and game.heroine_hair_short)",
          "priority": 3,
          "text": "거칠게 문지르는 동안 {her.name}의 뺨이 금세 달아올랐다. 속눈썹이 파르르 떨리며 가쁜 숨이 목에서 울렸다."
        },
        {
          "id": "ag0s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle' and game.heroine_hair_short)",
          "priority": 3,
          "text": "빠른 움직임에 짧은 머리칼이 헝클어졌다. {her.name|은} 눈가를 붉힌 채 두 눈을 꼭 감고 있었다."
        },
        {
          "id": "ap1s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and game.heroine_hair_short)",
          "priority": 3,
          "text": "거칠게 몰아붙이자 {her.name}의 미간이 깊게 찌푸려졌다. 입술을 꾹 깨문 채 끝까지 잠든 척 버티고 있었다."
        },
        {
          "id": "ap0s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud' and game.heroine_hair_short)",
          "priority": 3,
          "text": "머리 위에서 이어지는 거친 감촉에 {her.name}의 어깨가 뻣뻣하게 굳었다. 주먹에 힘을 준 채 미동도 하지 않았다."
        },
        {
          "id": "aa1s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and game.heroine_hair_short)",
          "priority": 3,
          "text": "빠른 속도에 고르던 숨결이 얕게 끊어졌다. {her.name}의 귀와 목덜미가 눈에 띄게 달아올라 있었다."
        },
        {
          "id": "aa0s",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof' and game.heroine_hair_short)",
          "priority": 3,
          "text": "거친 마찰이 이어지는 동안에도 {her.name}의 표정은 고요했다. 다만 시트를 짚은 손가락이 꽉 오므라들었다."
        },
        {
          "id": "d1s",
          "when": "game.sex_who == 'night_visit' and (game.heroine_hair_short)",
          "text": "짧은 머리칼을 손으로 고정한 채 그 위로 빠르게 문질렀다. 젖은 머리칼이 이리저리 흐트러졌다."
        },
        {
          "id": "d2s",
          "when": "game.sex_who == 'night_visit' and (game.heroine_hair_short)",
          "text": "뒤통수에 가까운 짧은 머리 위로 거칠게 비벼 댔다. 뜨거운 숨이 귓바퀴 너머로 그대로 쏟아졌다."
        },
        {
          "id": "l1s",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light' and game.heroine_hair_short)",
          "priority": 1,
          "text": "{>target}'…으응, 머리…' {her.name|이} 고개를 흔들며 앓는 소리를 냈다. 얼른 몸을 물리고 숨을 죽였다."
        },
        {
          "id": "dg1s",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle' and game.heroine_hair_short)",
          "priority": 1,
          "text": "짧은 머리칼을 손으로 받치고 그 위로 빠르게 비벼 댔다. 잠든 {her.name}의 귓바퀴 위로 뜨거운 숨이 흩어졌다."
        },
        {
          "id": "dp1s",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud' and game.heroine_hair_short)",
          "priority": 1,
          "text": "{her.name}의 짧은 머리 위로 거칠게 문질렀다. 머리칼이 젖어 흐트러지는데도 {her.name|은} 미동도 없이 잠들어 있었다."
        },
        {
          "id": "da1s",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof' and game.heroine_hair_short)",
          "priority": 1,
          "text": "단정하던 짧은 머리를 손으로 고정한 채 빠르게 비볐다. 샴푸 향 사이로 짙은 열기가 번져 올라왔다."
        },
        {
          "id": "lg1s",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle' and game.heroine_hair_short)",
          "priority": 2,
          "text": "{>target}'…으응, 아파요…' 고개를 흔드는 기척에 재빨리 몸을 물렸다."
        },
        {
          "id": "lp1s",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud' and game.heroine_hair_short)",
          "priority": 2,
          "text": "{>target}'…아, 머리 눌러…' 짜증 섞인 잠꼬대에 얼른 손을 뗐다."
        },
        {
          "id": "la1s",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof' and game.heroine_hair_short)",
          "priority": 2,
          "text": "{>target}'…무겁네요…' 조용한 잠꼬대에 즉시 멈추고 숨을 죽였다."
        }
      ]
    },
    "night_visit.feet.start": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "발등을 감싸 쥐는 순간 발가락 다섯 개가 나란히 뻣뻣하게 섰다. 발바닥에 의외로 뜨거운 열기가 고여 있었다."
        },
        {
          "id": "v1",
          "when": "game.sex_who == 'night_visit'",
          "text": "침대 발치 바닥에 무릎을 꿇었다. 이불 밖으로 비어져 나온 {her.name}의 작은 발을 두 손으로 받쳐 들고, 보드라운 발바닥에 끝을 대어 천천히 문질렀다."
        },
        {
          "id": "v2",
          "when": "game.sex_who == 'night_visit'",
          "text": "{her.name}의 양발을 발목부터 조심스레 끌어와 발바닥을 마주 붙였다. 좁고 따뜻한 그 틈 사이로 단단해진 것을 끼워 넣었다."
        }
      ]
    },
    "night_visit.feet.keep": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "발바닥 사이로 천천히 허리를 밀자 발목에 미세한 힘이 들어갔다. 빼지 않은 채 내 박자를 받아내고 있었다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "발바닥을 천천히 훑고 지나갈 때마다 {her.name}의 발가락이 수줍게 안쪽으로 말렸다. 위쪽에서 숨을 삼키는 얕은 기척이 들렸다."
        },
        {
          "id": "ag2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "젖은 끝이 발가락 마디를 스치자 {her.name}의 종아리가 가늘게 떨렸다. 어둠 속에서 귀끝까지 붉어졌을 얼굴이 그려졌다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "발등을 감싸 쥐고 느리게 움직이자 {her.name}의 두 발이 어색하게 힘을 풀며 내 리듬을 따라왔다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "{her.name}의 두 발목이 돌처럼 굳었다. 당장이라도 차 버릴 것처럼 종아리에 힘이 들어갔지만 거기서 멈췄다."
        },
        {
          "id": "ap2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "미끈한 액이 발바닥에 번지자 {her.name}의 발가락이 꽉 오므라들었다. 위쪽에서 꾹 참은 거친 숨이 들려왔다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "발바닥을 모아 비비는 동안 {her.name}의 다리가 팽팽하게 긴장해 있었다. 끝까지 눈을 뜨지 않고 버티는 기색이었다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "위쪽에서는 숨소리 하나 흐트러지지 않았다. 하지만 복사뼈 아래에 닿은 내 엄지 끝으로 빠른 맥박이 뚜렷하게 전해졌다."
        },
        {
          "id": "aa2",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "발바닥에 얇게 땀이 배어 나와 미끄러짐이 한결 매끄러워졌다. {her.name|은} 아무 기척도 내지 않은 채 열기만 내비쳤다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "발가락 끝을 스칠 때마다 아주 미세하게 움찔할 뿐, {her.name}의 두 발은 고요하게 내 손안에 맡겨져 있었다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "마주 댄 두 발바닥을 양손으로 감싸 고정한 채 천천히 허리를 움직였다. 부드러운 발바닥이 양쪽에서 기분 좋게 쓸렸다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "가지런한 발가락 사이로 젖은 끝을 밀어 넣고 느리게 비볐다. 작고 단단한 발가락 마디가 살결에 닿는 감촉이 선명했다."
        },
        {
          "id": "d3",
          "when": "game.sex_who == 'night_visit'",
          "text": "발등의 얇은 뼈를 손바닥으로 감싸 쥔 채, 오목한 발바닥을 따라 길게 훑어 올렸다. 옅은 물기가 피부 위로 번들거렸다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{>target}'…간지러…' {her.name|이} 잠결에 발가락을 잔뜩 오므리며 발을 당겼다. 얼른 손을 놓고 가만히 기다렸다."
        },
        {
          "id": "l2",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "작은 발가락들이 잠결에 꼼지락거렸다. 깰까 봐 허리를 멈추고 발이 다시 힘없이 늘어지기를 기다렸다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "이불 밖으로 나온 {her.name}의 작은 두 발바닥을 마주 대고 천천히 허리를 움직였다. 따뜻한 발바닥이 부드럽게 감쌌다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "이불을 걷어차고 나온 {her.name}의 발목을 쥐고 발바닥 사이로 느긋하게 오갔다. 잠든 발은 아무 저항 없이 내 손안에 놓여 있었다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "가지런히 놓여 있던 {her.name}의 하얀 두 발을 모아 그 사이로 천천히 문질렀다. 고요한 방 안에 미끈한 감촉만 번졌다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…발 간지러워요…' 발가락을 잔뜩 오므리며 발을 당겼다. 얼른 손을 놓아 주었다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…아, 간지럽다고…' 발을 휙 빼려 해 급히 손을 떼고 물러났다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…발이 시리네요…' 나지막한 잠꼬대에 움직임을 멈추고 기다렸다."
        }
      ]
    },
    "night_visit.feet.fast": {
      "default": [
        {
          "id": "a1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep)",
          "priority": 2,
          "text": "발목을 단단히 잡고 빠르게 허리를 흔들자 {her.name}의 종아리가 떨렸다. 위쪽에서 참던 숨이 짧게 터졌다."
        },
        {
          "id": "ag1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "거칠게 발바닥 사이를 오가자 {her.name}의 발가락이 파르르 떨리며 오므라들었다. 가쁜 숨소리가 이불 너머로 들렸다."
        },
        {
          "id": "ag0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'gentle')",
          "priority": 3,
          "text": "빠른 박자에 두 발이 내 손안에서 흔들렸다. {her.name|은} 작은 신음을 삼키며 끝까지 잠든 척을 유지했다."
        },
        {
          "id": "ap1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "발목을 꽉 쥐고 몰아붙이자 {her.name}의 다리에 팽팽한 힘이 들어갔다. 위쪽에서 이를 악무는 기척이 전해졌다."
        },
        {
          "id": "ap0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'proud')",
          "priority": 3,
          "text": "거친 마찰에 발바닥이 뜨겁게 달아올랐다. {her.name|은} 발을 빼지 않은 채 온몸을 굳히고 버티고 있었다."
        },
        {
          "id": "aa1",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "속도가 빨라지자 고르던 숨소리가 끝내 얕게 흔들렸다. 땀에 젖은 발바닥이 뜨겁게 밀착되었다."
        },
        {
          "id": "aa0",
          "when": "game.sex_who == 'night_visit' and (not her.asleep and heroine.heroine_type == 'aloof')",
          "priority": 3,
          "text": "거칠게 몰아붙이는 동안에도 {her.name|은} 소리 한 번 내지 않았다. 다만 발가락 끝이 안쪽으로 꽉 말려 있었다."
        },
        {
          "id": "d1",
          "when": "game.sex_who == 'night_visit'",
          "text": "가느다란 발목을 양손으로 단단히 붙잡고 허리를 빠르게 흔들었다. 부드러운 발바닥 사이로 젖은 소리가 찰박였다."
        },
        {
          "id": "d2",
          "when": "game.sex_who == 'night_visit'",
          "text": "두 발바닥을 힘주어 모아 붙이고 그 사이로 거칠게 몰아붙였다. 침대 발치 매트리스가 박자에 맞춰 출렁였다."
        },
        {
          "id": "l1",
          "when": "game.sex_who == 'night_visit' and (sleep_stage_of(her) == 'light')",
          "priority": 1,
          "text": "{>target}'…발 놔…' 잠결에 다리를 당기는 기척에 재빨리 발목을 놓고 물러났다."
        },
        {
          "id": "dg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'gentle')",
          "priority": 1,
          "text": "{her.name}의 가느다란 발목을 붙잡고 빠르게 허리를 흔들었다. 부드러운 발바닥 사이로 젖은 소리가 찰박였다."
        },
        {
          "id": "dp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'proud')",
          "priority": 1,
          "text": "두 발바닥을 꽉 모아 붙이고 거칠게 몰아붙였다. 침대 발치가 출렁였지만 {her.name|은} 끝내 깨어나지 않았다."
        },
        {
          "id": "da1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) != 'light' and heroine.heroine_type == 'aloof')",
          "priority": 1,
          "text": "하얀 두 발을 단단히 감싸고 속도를 올렸다. 잠든 {her.name}의 다리가 박자에 맞춰 작게 흔들릴 뿐이었다."
        },
        {
          "id": "lg1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'gentle')",
          "priority": 2,
          "text": "{>target}'…발목 아파요…' 다리를 당기는 기척에 얼른 손을 풀었다."
        },
        {
          "id": "lp1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'proud')",
          "priority": 2,
          "text": "{>target}'…야, 발 놓으라고…' 다리를 걷어차듯 당겨 급히 물러났다."
        },
        {
          "id": "la1",
          "when": "game.sex_who == 'night_visit' and (her.asleep and sleep_stage_of(her) == 'light' and heroine.heroine_type == 'aloof')",
          "priority": 2,
          "text": "{>target}'…놓아 주세요…' 잠결에도 또렷한 목소리에 즉시 발목을 놓았다."
        }
      ]
    },
    "night_visit.after.quiet": {
      "default": [
        {
          "id": "v1",
          "when": "(undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "text": "{girl.name|은} 끝까지 눈을 뜨지 않았다. 책상 위 물티슈를 몇 장 뽑아 피부에 남은 흔적을 꼼꼼히 닦아 냈다. 풀어 두었던 단추를 하나씩 채우고 바지를 끌어올린 뒤, 이불을 어깨까지 단정하게 덮어 주었다. 스탠드 스위치를 딸깍 누르자 방이 한꺼번에 어둠에 잠겼다. 문고리를 돌려 닫는 소리가 유난히 크게 울렸다."
        },
        {
          "id": "c1",
          "when": "undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "text": "{girl.name}의 숨소리는 처음 문턱을 넘었을 때와 다름없이 고요했다. 물티슈로 남은 흔적만 조용히 닦아 내고, 흐트러진 이불을 턱 밑까지 끌어올려 주었다. 스탠드를 끄고 복도로 빠져나오자 닫힌 문 너머는 아무 일도 없었던 밤으로 돌아갔다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting' and (undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "priority": 1,
          "text": "책상에 엎드린 {girl.name|은} 여전히 깊이 잠들어 있었다. 물티슈로 흔적을 닦아 내고 옷매무새를 정돈한 뒤, 조심스레 안아 올려 침대에 눕혔다. 이불을 어깨까지 덮어 주고 책상 스탠드를 껐다. 복도로 나와 문을 닫고서야 참았던 숨이 길게 빠져나왔다."
        },
        {
          "id": "cdesk",
          "when": "game.night_visit_pose == 'sitting' and undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "priority": 1,
          "text": "팔을 벤 채 잠든 {girl.name|은} 끝내 깨지 않았다. 물티슈로 흔적을 닦고, 조심스레 안아 침대로 옮겨 이불을 덮어 주었다. 스탠드 불을 끄고 문틈으로 빠져나와 조용히 문을 닫았다."
        }
      ],
      "gentle": [
        {
          "id": "v1",
          "when": "(undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "text": "{girl.name|은} 끝까지 순하게 잠들어 있었다. 물티슈로 흔적을 닦아 내고 풀어 두었던 잠옷 단추를 하나씩 채워 주었다. 이불을 턱 밑까지 끌어올려 주자 잠결에 천 끝을 두 손으로 꼭 끌어안았다. 스탠드를 끄고 문을 닫는 순간에도 방 안은 평온하기만 했다."
        },
        {
          "id": "c1",
          "when": "undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "text": "{girl.name|은} 아무것도 모른 채 고른 숨만 내쉬고 있었다. 남은 흔적을 닦고 이불을 어깨까지 감싸 주자, 잠결에 내 손끝이 닿았던 뺨을 베개에 비볐다. 불을 끄고 조용히 방을 빠져나왔다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting' and (undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "priority": 1,
          "text": "흔적을 닦고 흐트러진 옷을 여며 준 뒤 {girl.name|을} 안아 올렸다. 잠든 채로 내 어깨에 얼굴을 기대는 무게가 가벼웠다. 침대에 눕히고 이불을 덮어 준 뒤 책상 불을 끄고 방을 나왔다."
        },
        {
          "id": "cdesk",
          "when": "game.night_visit_pose == 'sitting' and undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "priority": 1,
          "text": "물티슈로 흔적을 닦아 내고 {girl.name|을} 안아 침대에 눕혔다. 이불을 덮어 주자마자 천을 끌어안고 옆으로 몸을 말았다. 스탠드를 끄고 조용히 문을 닫았다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "(undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "text": "낮의 기세는 온데간데없이 {girl.name|은} 끝까지 깊이 빠져 있었다. 물티슈로 흔적을 닦고 흐트러진 잠옷을 챙겨 입힌 뒤 이불을 덮어 주었다. 불을 끄고 나오려다 돌아보니, 벌써 발끝으로 이불을 반쯤 밀어 내고 있었다."
        },
        {
          "id": "c1",
          "when": "undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "text": "{girl.name|은} 끝내 깨지 않았다. 흔적을 닦고 이불을 어깨까지 올려 주자, 잠결에 미간을 살짝 찡그리며 베개를 더 세게 껴안았다. 스탠드를 끄고 문밖으로 나왔다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting' and (undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "priority": 1,
          "text": "남은 흔적을 닦고 옷매무새를 정돈한 뒤 {girl.name|을} 안아 침대로 옮겼다. 눕혀 주자마자 팔을 머리 위로 뻗으며 편한 자리를 찾았다. 이불을 덮어 주고 책상 스탠드를 껐다."
        },
        {
          "id": "cdesk",
          "when": "game.night_visit_pose == 'sitting' and undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "priority": 1,
          "text": "흔적을 닦아 내고 {girl.name|을} 안아 침대에 눕혔다. 깨면 난리가 났을 텐데 다행히 숨소리 하나 흐트러지지 않았다. 불을 끄고 조용히 문을 닫았다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "(undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "text": "{girl.name|은} 끝까지 고요하게 잠들어 있었다. 물티슈로 흔적을 말끔히 닦고 단추와 옷깃을 처음처럼 반듯하게 정돈했다. 이불을 어깨선에 맞춰 덮어 주고 스탠드를 껐다. 방 안엔 아무 흔적도 남지 않은 듯 보였다."
        },
        {
          "id": "c1",
          "when": "undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "text": "숨소리 하나 흐트러지지 않은 채 밤이 지나갔다. 흔적을 닦고 이불을 단정하게 여며 주자 {girl.name}의 얼굴은 처음 들어왔을 때와 똑같이 차분했다. 불을 끄고 복도로 나왔다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting' and (undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "priority": 1,
          "text": "흔적을 닦고 옷을 단정히 여민 뒤 {girl.name|을} 안아 침대에 눕혔다. 눕혀 둔 자세 그대로 흐트러짐 없이 고른 숨을 내쉬었다. 책상 스탠드를 끄고 조용히 방을 빠져나왔다."
        },
        {
          "id": "cdesk",
          "when": "game.night_visit_pose == 'sitting' and undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "priority": 1,
          "text": "물티슈로 흔적을 정리하고 {girl.name|을} 안아 침대로 옮겼다. 이불을 반듯하게 덮어 주고 불을 끈 뒤 소리 없이 문을 닫았다."
        }
      ]
    },
    "night_visit.after.woke": {
      "default": [
        {
          "id": "cum",
          "when": "cum_on(girl) or game.night_visit_mouth",
          "priority": 2,
          "text": "숨소리가 뚝 끊겼다. 눈을 뜬 {girl.name}의 시선이 내 얼굴에서 멈췄다가, 제 몸 위에 남은 끈적하고 뜨거운 흔적으로 천천히 내려갔다. 손가락으로 뺨 옆을 스쳐 보고는 그대로 숨을 삼켰다. {>girl}'…지금 저한테 무슨 짓을 한 거예요? 당장 나가 주세요.' 낮게 떨리는 목소리에 변명 한마디 못 꺼내고 문밖으로 물러났다."
        },
        {
          "id": "v1",
          "text": "숨소리가 뚝 끊겼다. 고개를 들었을 때 {girl.name}의 두 눈이 어둠 속에서 나를 똑바로 보고 있었다. 방 안의 공기가 한순간에 식었다. {>girl}'…지금 뭐 하시는 거예요? 나가 주세요.' 낮게 갈라진 목소리에 변명 한마디 못 꺼내고 문밖으로 물러났다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "팔에 기대고 있던 고개가 불쑥 들렸다. 잠이 덜 깬 눈이 내 얼굴을 알아보는 데는 일 초도 걸리지 않았다. {>girl}'…지금 뭐 하는 거예요? 당장 나가요.' 떨리는 목소리에 밀려 뒷걸음질로 방을 빠져나왔다."
        }
      ],
      "gentle": [
        {
          "id": "cum",
          "when": "cum_on(girl) or game.night_visit_mouth",
          "priority": 2,
          "text": "{girl.name}의 눈꺼풀이 천천히 열렸다. 몸에 묻은 미끈하고 뜨거운 흔적을 손끝으로 확인한 순간, 귀끝까지 새빨개지며 눈물이 핑 돌았다. 이불 끝을 두 손으로 꽉 쥐어 끌어올리며 입술을 떨었다. {>girl}'오빠… 이거, 설마… 저 자는 사이에 이런 짓까지… 제발, 지금은 나가 주세요…' 가늘게 갈라지는 목소리에 고개를 숙인 채 문을 닫고 나왔다."
        },
        {
          "id": "v1",
          "when": "(undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "text": "{girl.name}의 눈꺼풀이 천천히 열렸다. 스탠드 빛 아래서 흐트러진 제 옷깃과 내 손을 번갈아 본 순간, 눈가가 순식간에 붉어졌다. {girl.name|은} 이불을 머리끝까지 끌어당겨 몸을 감싸며 울먹였다. {>girl}'오빠… 저 지금 너무 무서워요… 제발 나가 주세요…' 가늘게 떨리는 목소리에 더는 서 있을 수 없어 문을 닫고 나왔다."
        },
        {
          "id": "c1",
          "when": "undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "text": "눈을 뜬 {girl.name|이} 침대 옆에 붙어 선 나를 보고 숨을 들이켰다. 이불을 턱 밑까지 꼭 쥔 채 뒤로 물러앉으며 눈물을 글썽였다. {>girl}'오빠… 왜 이러세요… 오늘은 그냥 나가 주세요…' 떨리는 부탁에 고개를 숙인 채 방을 나왔다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting' and (undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "priority": 1,
          "text": "책상에서 고개를 든 {girl.name|이} 헝클어진 제 옷을 황급히 여미며 의자에서 벌떡 일어섰다. 의자가 뒤로 밀리며 바닥을 긁었다. {>girl}'오빠, 이러지 마세요… 제발 나가 주세요…' 뺨을 타고 흐르는 눈물 앞에서 아무 말도 못 하고 방을 빠져나왔다."
        },
        {
          "id": "cdesk",
          "when": "game.night_visit_pose == 'sitting' and undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "priority": 1,
          "text": "팔에서 고개를 든 {girl.name|이} 바로 뒤에 선 나를 보고 화들짝 놀라 의자를 밀고 물러났다. 눈가가 금세 젖어들었다. {>girl}'오빠… 지금 뭐 하시려던 거예요? 오늘은 나가 주세요…' 떨리는 목소리에 그대로 문밖으로 나왔다."
        }
      ],
      "proud": [
        {
          "id": "cum",
          "when": "cum_on(girl) or game.night_visit_mouth",
          "priority": 2,
          "text": "눈을 뜬 {girl.name|이} 피부에 남은 끈적한 흔적을 보자마자 귀끝까지 새빨개졌다. 베개를 집어 얼굴로 힘껏 집어 던지며 이불을 끌어당겼다. {>girl}'야!! 너 지금 자는 사람 몸에 뭘 싸질러 놓은 거야?! 미쳤어?! 당장 꺼져!!' 목 끝까지 붉어져 소리치는 기세에 변명할 틈도 없이 방에서 쫓겨났다."
        },
        {
          "id": "v1",
          "text": "눈이 마주친 지 일 초도 지나지 않아 베개가 내 얼굴로 날아들었다. {>girl}'야, 너 지금 제정신이야?! 당장 꺼져!' 붉어진 얼굴로 이불을 걷어차며 소리치는 기세에 변명할 틈도 없이 방에서 쫓겨났다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상에서 벌떡 고개를 든 {girl.name|이} 내 얼굴을 보자마자 펼쳐 있던 두꺼운 공책을 집어 던졌다. {>girl}'미쳤어?! 지금 남의 방에서 뭐 하는 짓이야! 당장 나가!' 날카롭게 터진 고함에 밀려 서둘러 문을 닫고 나왔다."
        }
      ],
      "aloof": [
        {
          "id": "cum",
          "when": "cum_on(girl) or game.night_visit_mouth",
          "priority": 2,
          "text": "{girl.name}의 눈이 조용히 떠졌다. 나를 한 번 본 뒤, 시선이 제 몸에 남은 따뜻하고 끈적한 흔적 위로 천천히 내려갔다. 미간이 미세하게 굳더니, 침대 옆 휴지갑에서 휴지를 뽑아 흔적부터 천천히 닦아 냈다. {>girl}'…이런 흔적까지 남겨 두시고. 지금 당장 나가 주셨으면 좋겠습니다.' 얼음처럼 가라앉은 목소리에 고개만 끄덕이고 조용히 방을 나왔다."
        },
        {
          "id": "v1",
          "text": "{girl.name}의 눈이 조용히 떠졌다. 몇 초 동안 아무 말 없이 나를 바라보더니, 천천히 상체를 일으켜 흐트러진 옷깃부터 단정히 여몄다. {>girl}'…지금 당장 나가 주셨으면 좋겠습니다.' 차갑게 가라앉은 목소리에 숨이 막혔다. 고개만 끄덕이고 조용히 방을 나왔다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "천천히 고개를 든 {girl.name|이} 의자를 돌려 나를 마주 보았다. 굳은 얼굴 위로 몇 초간 정적이 흘렀다. {>girl}'…실례지만 나가 주시겠어요.' 얼음처럼 차분한 한마디에 어떤 말도 꺼내지 못한 채 복도로 물러났다."
        }
      ]
    },
    "night_visit.after.woke_leave": {
      "default": [
        {
          "id": "v1",
          "text": "방에서 쫓겨나 불 꺼진 거실 소파에 털썩 주저앉았다. 시계 초침 소리만 크게 들리는 어둠 속에서, 닫힌 방문 쪽만 멍하니 바라보며 뜬눈으로 밤을 보냈다."
        }
      ]
    },
    "night_visit.after.woke_cold": {
      "default": [
        {
          "id": "cum",
          "when": "cum_on(girl) or game.night_visit_mouth",
          "priority": 2,
          "text": "눈을 뜬 {girl.name|이} 제 몸에 남은 끈적한 흔적과 나를 보자마자 비명을 삼키며 침대 벽 끝으로 기어갔다. 손등으로 필사적으로 흔적을 문질러 닦아 내며 온몸을 떨었다. {>girl}'이게 뭐예요… 다가오지 마요, 제발 나가요!' 하얗게 질린 얼굴 앞에서 온몸이 굳어 뒷걸음질로 방을 나왔다."
        },
        {
          "id": "v1",
          "when": "(undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "text": "눈을 뜬 {girl.name|이} 벗겨진 옷과 나를 보자마자 비명을 삼키며 침대 구석으로 기어갔다. {>girl}'다가오지 마요… 나가, 제발 나가요!' 새파랗게 질린 얼굴 앞에서 온몸이 굳어 뒷걸음질로 방을 나왔다."
        },
        {
          "id": "c1",
          "when": "undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "text": "{girl.name|이} 눈을 뜨자마자 내 손을 거칠게 뿌리치고 침대 끝으로 몸을 뺐다. {>girl}'지금 뭐 하는 짓이에요! 당장 나가요!' 싸늘하게 식은 눈빛에 아무 말도 못 하고 문밖으로 물러났다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting' and (undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "priority": 1,
          "text": "고개를 든 {girl.name|이} 흐트러진 옷을 부여잡고 의자에서 굴러떨어지듯 물러났다. {>girl}'손대지 마요… 당장 나가요!' 찢어질 듯 떨리는 목소리에 황급히 방을 빠져나왔다."
        },
        {
          "id": "cdesk",
          "when": "game.night_visit_pose == 'sitting' and undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "priority": 1,
          "text": "잠에서 깬 {girl.name|이} 의자를 거칠게 밀치고 일어나 책상 너머로 물러섰다. {>girl}'왜 여기 있어요?! 당장 나가요!' 날 선 목소리에 밀려 서둘러 방을 나왔다."
        }
      ],
      "gentle": [
        {
          "id": "cum",
          "when": "cum_on(girl) or game.night_visit_mouth",
          "priority": 2,
          "text": "눈을 뜬 {girl.name|이} 피부에 남은 미끈한 흔적을 보자마자 숨이 넘어갈 듯 울음을 터뜨렸다. 이불 자락으로 몸을 마구 문질러 닦아 내며 침대 구석으로 바짝 웅크렸다. {>girl}'싫어요… 이게 뭐예요… 오지 마세요, 제발 나가 주세요…' 사시나무처럼 떨리는 어깨를 차마 보지 못하고 도망치듯 방을 나왔다."
        },
        {
          "id": "v1",
          "when": "(undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "text": "눈을 뜬 {girl.name|이} 제 몸을 확인하자마자 숨이 넘어갈 듯 울음을 터뜨렸다. 이불을 끌어안고 침대 벽 구석으로 바짝 몸을 숨겼다. {>girl}'싫어요… 오지 마세요, 제발 나가 주세요…' 가늘게 떨리는 어깨를 차마 보지 못하고 도망치듯 방을 나왔다."
        },
        {
          "id": "c1",
          "when": "undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "text": "{girl.name|이} 눈을 뜨자마자 흠칫 떨며 침대 구석으로 물러앉았다. 눈물이 쉴 새 없이 뺨을 타고 흘렀다. {>girl}'무서워요… 오빠, 제발 나가 주세요…' 울음에 잠긴 목소리에 아무 변명도 하지 못하고 문을 닫았다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting' and (undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "priority": 1,
          "text": "고개를 든 {girl.name|이} 헝클어진 옷을 두 손으로 가린 채 책상 밑으로 주저앉아 울음을 터뜨렸다. {>girl}'제발요… 만지지 마세요, 나가 주세요…' 온몸을 떠는 모습에 얼어붙어 뒷걸음질로 방을 빠져나왔다."
        },
        {
          "id": "cdesk",
          "when": "game.night_visit_pose == 'sitting' and undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "priority": 1,
          "text": "뒤에서 나를 발견한 {girl.name|이} 의자에서 미끄러지듯 내려와 책상 다리 옆에 웅크렸다. {>girl}'왜 이러세요… 제발 나가 주세요…' 흐느끼는 소리를 등 뒤에 두고 황급히 문밖으로 나왔다."
        }
      ],
      "proud": [
        {
          "id": "cum",
          "when": "cum_on(girl) or game.night_visit_mouth",
          "priority": 2,
          "text": "눈을 뜬 {girl.name|이} 제 몸에 묻은 끈적한 흔적을 확인하자마자 헛구역질을 삼키며 침대 옆 휴대폰을 집어 힘껏 던졌다. 모서리가 어깨를 스치고 벽에 부딪혀 떨어졌다. {>girl}'이 미친 변태 새끼가!! 내 몸에 무슨 짓을 해 놓은 거야?! 당장 꺼져!! 두 번 다시 들어오지 마!' 터져 나온 고함에 쫓기듯 문밖으로 밀려났다."
        },
        {
          "id": "v1",
          "when": "(undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "text": "눈을 뜬 {girl.name|이} 벗겨진 옷을 보자마자 침대 옆 휴대폰을 집어 힘껏 던졌다. 모서리가 어깨를 스치고 벽에 부딪혀 떨어졌다. {>girl}'이 미친 새끼가! 당장 꺼져! 두 번 다시 들어오지 마!' 터져 나온 고함에 쫓기듯 문밖으로 밀려났다."
        },
        {
          "id": "c1",
          "when": "undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "text": "{girl.name|이} 눈을 뜨자마자 손에 잡힌 휴대폰을 내 쪽으로 집어 던졌다. {>girl}'뭐 하는 거야 지금?! 미쳤어?! 당장 꺼져!' 살기 어린 눈빛 앞에서 아무 말도 못 하고 방에서 나왔다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting' and (undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "priority": 1,
          "text": "벌떡 일어난 {girl.name|이} 한 손으로 옷을 여미면서 다른 손으로 책상 위 필통을 집어 던졌다. 펜이 바닥에 요란하게 쏟아졌다. {>girl}'꺼져! 당장 내 눈앞에서 사라져!' 거센 고함에 밀려 서둘러 문을 닫고 나왔다."
        },
        {
          "id": "cdesk",
          "when": "game.night_visit_pose == 'sitting' and undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "priority": 1,
          "text": "뒤를 돌아본 {girl.name|이} 책상 위 필통을 들어 그대로 내게 던졌다. {>girl}'지금 뭐 하는 짓이야?! 당장 나가!' 붉어진 얼굴 앞에서 변명 한마디 못 하고 방을 빠져나왔다."
        }
      ],
      "aloof": [
        {
          "id": "cum",
          "when": "cum_on(girl) or game.night_visit_mouth",
          "priority": 2,
          "text": "{girl.name}의 얼굴에서 순식간에 핏기가 완전히 가셨다. 제 몸에 남은 끈적한 흔적을 내려다보는 눈동자가 가늘게 흔들렸다. 옷깃을 부여잡은 손끝이 눈에 띄게 떨리고 있었다. {>girl}'…당장 나가세요. 더는 한 발짝도 가까이 오지 마세요.' 얼어붙은 듯 갈라진 목소리에 뒷걸음질로 방을 나왔다."
        },
        {
          "id": "v1",
          "when": "(undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "text": "{girl.name}의 얼굴에서 순식간에 핏기가 가셨다. 옷깃을 부여잡은 손가락이 가늘게 떨리고 있었다. {>girl}'…지금 당장 나가세요. 더는 가까이 오지 마시고요.' 싸늘하게 갈라진 목소리에 뒷걸음질로 방을 나왔다."
        },
        {
          "id": "c1",
          "when": "undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "text": "눈을 뜬 {girl.name}의 안색이 하얗게 질렸다. 침대 끝으로 물러앉은 채 떨리는 입술을 겨우 열었다. {>girl}'…나가세요. 지금 당장요.' 차갑게 식은 시선을 견디지 못하고 조용히 문을 닫고 나왔다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting' and (undress_stage(girl, 'top') > 0 or undress_stage(girl, 'bottom') > 0)",
          "priority": 1,
          "text": "고개를 든 {girl.name}의 얼굴이 하얗게 굳었다. 흐트러진 옷을 급히 여미는 두 손이 눈에 띄게 떨렸다. {>girl}'…나가 주세요. 당장 이 방에서 나가세요.' 갈라진 목소리에 서둘러 문밖으로 물러났다."
        },
        {
          "id": "cdesk",
          "when": "game.night_visit_pose == 'sitting' and undress_stage(girl, 'top') == 0 and undress_stage(girl, 'bottom') == 0",
          "priority": 1,
          "text": "의자에서 벌떡 일어난 {girl.name}의 얼굴에서 핏기가 싹 빠졌다. 책상을 붙잡은 손이 떨리고 있었다. {>girl}'…나가세요. 지금 바로요.' 더는 말할 틈도 없이 복도로 쫓겨났다."
        }
      ]
    },
    "night_visit.after.woke_cold_leave": {
      "default": [
        {
          "id": "v1",
          "text": "문을 닫자마자 안쪽에서 철컥, 잠금쇠 돌아가는 소리가 났다. 뒤이어 문 너머로 낮게 억눌린 울음소리가 새어 나왔다. 발이 떨어지지 않아 닫힌 문 앞에 그대로 주저앉았다."
        }
      ]
    },
    "night_visit.after.woke_accept": {
      "default": [
        {
          "id": "cum",
          "when": "cum_on(target) or game.night_visit_mouth",
          "priority": 2,
          "text": "피부 위에 뜨거운 흔적이 남은 채로 {target.name}의 숨결이 순간 뚝 끊겼다. 감긴 눈꺼풀이 아주 가늘게 떨렸다. 깨어났다. 내가 숨을 멈추고 손을 떼려 하자, {target.name|은} 눈을 뜨지 않은 채 천천히 숨을 내쉬며 다시 몸에 힘을 풀었다. 묻어 있는 것마저 모르는 척, 그대로 두라는 듯이."
        },
        {
          "id": "v1",
          "text": "{target.name}의 숨결이 순간 뚝 끊겼다. 감긴 눈꺼풀이 아주 가늘게 떨렸다. 깨어났다. 내가 숨을 멈추고 손을 떼려 하자, {target.name|은} 눈을 뜨지 않은 채 천천히 숨을 내쉬며 다시 몸에 힘을 풀었다. 모르는 척, 계속해도 된다는 듯이."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "팔에 얼굴을 묻고 있던 {target.name}의 어깨가 순간 굳었다. 숨소리가 끊겼다가 가늘게 떨리며 이어졌다. 분명히 깼는데도 고개를 들지 않았다. 오히려 팔 안쪽으로 얼굴을 더 깊이 묻으며 아무 일 없다는 듯 가만히 있었다."
        }
      ],
      "gentle": [
        {
          "id": "cum",
          "when": "cum_on(target) or game.night_visit_mouth",
          "priority": 2,
          "text": "몸에 남은 뜨겁고 끈적한 감촉에 {target.name}의 속눈썹이 파르르 떨리더니 숨이 뚝 멈췄다. 깼다. 얼어붙어 손을 멈춘 사이, {target.name}의 귓불부터 목덜미까지 순식간에 붉어졌다. 그런데도 눈을 뜨는 대신 이불 끝을 살짝 쥔 채 숨을 죽이고 가만히 누워 있었다. {>target}'…' 닦아 내지도 않고 그대로 내 손길을 기다렸다."
        },
        {
          "id": "v1",
          "text": "{target.name}의 속눈썹이 파르르 떨리더니 숨이 뚝 멈췄다. 깼다. 얼어붙어 손을 멈춘 사이, {target.name}의 귓불이 천천히 붉어졌다. 눈을 뜨는 대신 이불 끝을 살짝 쥔 채 숨을 죽이고 가만히 누워 있었다. {>target}'…' 소리 하나 내지 않고 그대로 내 손길을 기다렸다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상에 엎드린 {target.name}의 목덜미가 순간 붉어지며 숨이 멎었다. 깨어난 걸 알았지만 {target.name|은} 고개를 들지 않았다. 팔에 뺨을 더 꾹 누른 채 작은 숨만 삼키며 가만히 있었다."
        }
      ],
      "proud": [
        {
          "id": "cum",
          "when": "cum_on(target) or game.night_visit_mouth",
          "priority": 2,
          "text": "피부에 남은 끈적한 흔적 때문인지 {target.name}의 어깨가 돌처럼 뻣뻣하게 굳었다. 미간이 살짝 좁혀지고 숨이 뚝 끊겼다. 분명히 깼다. 금방이라도 소리치며 손을 쳐낼 줄 알았는데, {target.name|은} 입술을 꽉 다문 채 눈꺼풀을 끝까지 닫아 두었다. 귀끝까지 새빨개진 채로 끝까지 잠든 척 버티기로 정한 모양이었다."
        },
        {
          "id": "v1",
          "text": "{target.name}의 어깨가 돌처럼 뻣뻣하게 굳었다. 미간이 살짝 좁혀지고 숨이 뚝 끊겼다. 분명히 깼다. 금방이라도 손을 쳐낼 줄 알았는데, {target.name|은} 입술을 꽉 다문 채 눈꺼풀을 끝까지 닫아 두었다. 모르는 척 넘어가 주겠다는 듯 턱에만 힘을 준 채였다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "엎드린 {target.name}의 등이 순간 꼿꼿하게 굳었다. 주먹이 꽉 쥐어지며 숨이 멎었다. 하지만 고개는 들리지 않았다. 귀끝까지 붉어진 채 끝까지 잠든 척 버티기로 정한 모양이었다."
        }
      ],
      "aloof": [
        {
          "id": "cum",
          "when": "cum_on(target) or game.night_visit_mouth",
          "priority": 2,
          "text": "몸 위에 남은 뜨거운 흔적 탓인지 {target.name}의 고르던 숨소리가 딱 한 박자 어긋났다. 감긴 눈꺼풀 아래로 눈동자가 한 번 굴렀다가 곧바로 멈췄다. 깨어났다는 걸 알았지만, {target.name|은} 뺨에 옅은 열기만 올린 채 일부러 숨을 고르며 다시 잠든 얼굴로 돌아갔다. 흔적까지 모른 척 나를 받아들였다."
        },
        {
          "id": "v1",
          "text": "{target.name}의 고르던 숨소리가 딱 한 박자 어긋났다. 감긴 눈꺼풀 아래로 눈동자가 한 번 굴렀다가 곧바로 멈췄다. 깨어났다는 걸 알았지만, {target.name|은} 일부러 숨을 고르며 다시 잠든 얼굴로 돌아갔다. 아무것도 모르는 척 나를 받아들였다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "팔을 베고 있던 {target.name}의 호흡이 잠깐 멈췄다가 의식적으로 천천히 이어졌다. 고개를 들지도, 몸을 빼지도 않은 채 조용히 잠든 척을 유지했다."
        }
      ]
    },
    "night_visit.after.awake_end": {
      "default": [
        {
          "id": "v1",
          "text": "물티슈로 남은 흔적을 닦아 주고 흐트러진 옷을 여민 뒤 이불을 어깨까지 덮어 주었다. {girl.name|은} 끝까지 눈을 감은 채 미동도 하지 않았다. 스탠드를 끄고 방을 나와 조용히 문을 닫았다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "흔적을 닦고 옷매무새를 정돈한 뒤 {girl.name|을} 조심스레 안아 올려 침대에 눕혔다. 안겨 있는 동안 심장이 세차게 뛰는 게 그대로 느껴졌지만 눈은 끝내 뜨지 않았다. 이불을 덮어 주고 불을 끈 뒤 방을 나왔다."
        }
      ],
      "gentle": [
        {
          "id": "v1",
          "text": "물티슈로 흔적을 닦고 옷을 여며 이불을 턱 밑까지 덮어 주었다. {girl.name|은} 붉어진 뺨으로 끝까지 잠든 척 누워 있었다. 불을 끄고 문고리를 돌려 닫는 순간, 문틈 너머로 오래 참았던 여린 숨이 길게 풀려 나오는 소리가 들렸다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "옷을 정돈해 주고 {girl.name|을} 안아 침대에 눕혔다. 내 품에 닿은 몸이 뜨겁게 달아올라 있었지만 끝까지 눈을 감고 있었다. 이불을 덮고 불을 끈 뒤 문을 닫자, 안쪽에서 참았던 작은 한숨이 새어 나왔다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "text": "남은 흔적을 닦고 옷을 여민 뒤 이불을 덮어 주었다. {girl.name|은} 턱에 힘을 준 채 끝까지 눈을 뜨지 않았다. 스탠드를 끄고 문을 닫자마자, 문 너머에서 이불을 거칠게 걷어차는 둔탁한 소리가 들려왔다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "흐트러진 옷을 여며 주고 {girl.name|을} 안아 침대에 눕혔다. 팔 안에서 몸이 뻣뻣하게 굳어 있었지만 끝내 눈을 감고 버텼다. 이불을 덮어 주고 방을 나와 문을 닫자마자, 안쪽에서 이불을 걷어차는 소리가 났다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "text": "물티슈로 흔적을 닦아 주고 옷깃을 단정히 여민 뒤 이불을 덮었다. {girl.name|은} 스탠드가 꺼질 때까지 평온한 표정을 지켰다. 다만 마지막에 힐끗 돌아본 시트 위에서, 가느다란 손끝이 천을 꽉 구겨 쥐고 있었다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "흔적을 닦고 옷을 정돈해 {girl.name|을} 침대에 눕혔다. 숨소리 하나 흐트러뜨리지 않고 잠든 척을 끝까지 지켰다. 불을 끄고 나가려다 돌아보니, 이불 밖으로 나온 손끝이 시트를 꽉 움켜쥐고 있었다."
        }
      ]
    },
    "night_visit.post.linger": {
      "default": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "다 끝났는데도 무릎이 쉽게 펴지지 않았다. 스탠드 빛 아래 고른 숨을 내쉬는 {girl.name}의 피부 위로 하얀 흔적이 천천히 식어 가고 있었다. 얼른 닦아 주고 나가야 하는데, 몇 초만 더 보고 싶었다."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상에 엎드린 {girl.name} 옆에서 한동안 그대로 서 있었다. 공책 귀퉁이 너머로 스탠드 빛이 젖은 흔적을 비추고 있는데도 숨소리는 평온하다. 바로 정리해 주기엔 이 밤의 광경이 너무 아까웠다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "사정이 끝난 뒤에도 발이 떨어지지 않았다. 눈을 꼭 감은 {girl.name}의 몸 위로 남은 흔적이 미지근하게 번져 있었다. 깨어 있는 채로 이걸 고스란히 느끼고 있을 텐데, 아직 나가고 싶지 않았다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "의자 옆에 선 채로 엎드린 {girl.name|을} 내려다보았다. 팔에 얼굴을 묻고 잠든 척하고 있지만 어깨가 아주 미세하게 떨리고 있었다. 피부 위에서 천천히 식어 가는 온기가 정적 속에 그대로 남았다."
        }
      ],
      "gentle": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "숨을 고르며 침대 가에 앉아 잠든 {girl.name|을} 내려다보았다. 이불 끝을 턱 밑까지 끌어안고 순하게 잠든 얼굴과 그 아래 하얗게 남은 흔적이 한눈에 들어왔다. 내일 아침엔 아무것도 모른 채 웃으며 아침상을 차려 주겠지."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "팔을 베고 순하게 잠든 {girl.name}의 곁을 쉽게 떠나지 못했다. 고른 숨결 위로 남은 흔적을 보고 있자니 괜히 손이 한 번 더 갔다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "{girl.name}의 귀 뒤쪽까지 새빨갛게 달아올라 있었다. 감긴 속눈썹이 파르르 떨리는데도 눈을 뜨지 못한다. 내가 아직 옆에 서서 내려다보고 있다는 걸 알면서도, 숨만 작게 삼킬 뿐이었다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "팔 안쪽으로 얼굴을 깊숙이 숨긴 {girl.name}의 목덜미가 붉게 물들어 있었다. 깨어 있으면서 이대로 가만히 있는 모습이 이상하게 발목을 잡았다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "낮에는 늘 눈을 치켜뜨고 당당하던 {girl.name|이} 이불을 반쯤 걷어찬 채 무방비하게 잠들어 있었다. 그 위에 남은 내 흔적을 내려다보고 있자니 바로 닦아 내기가 아까웠다. 아침에 알면 당장 멱살이라도 잡을 텐데."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "공책 위에 엎드려 미간에 살짝 힘을 준 채 잠든 {girl.name|을} 내려다보았다. 이렇게 얌전한 모습 위로 남은 흔적이 유난히 선명했다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "미간을 살짝 좁힌 채 끝까지 눈을 감고 버티는 {girl.name|이} 내려다보였다. 당장이라도 소리를 지르고 싶을 텐데 끝내 자는 척을 택했다. 내가 문만 닫고 나가면 혼자 얼마나 분해할까."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "책상에 엎드린 {girl.name}의 어깨가 뻣뻣하게 굳어 있었다. 턱에 힘을 주고 버티는 기색이 역력한데, 바로 돌아서려니 발이 떨어지지 않았다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "잠든 채로도 흐트러짐 없이 반듯하게 누운 {girl.name}의 몸 위로 하얀 흔적이 천천히 흘러내리고 있었다. 늘 단정한 사람이라 그런지, 이 광경 앞에서 한동안 시선을 떼지 못했다."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상 불빛 아래 반듯하게 엎드린 {girl.name}의 곁에 머물렀다. 차분한 잠든 얼굴과 어지럽게 남은 흔적이 선명하게 대비되었다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "{girl.name}의 얼굴은 흔들림 없이 고요했다. 하지만 목덜미에 번진 옅은 열기와 빠른 맥박이 전부 말해주고 있었다. 깨어 있는 채로 이 정적을 통째로 견뎌 내는 중이었다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "고른 숨소리를 흉내 내며 책상에 엎드린 {girl.name|을} 내려다보았다. 아무 일도 없는 척 버티는 모습에 조금 더 머물고 싶어졌다."
        }
      ]
    },
    "night_visit.post.forehead": {
      "default": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "손끝에 남은 하얀 액을 찍어 {girl.name}의 매끈한 이마 위에 얇게 펴 발랐다. 서늘한 감촉에 미간이 아주 잠깐 움찔했다가 도로 풀렸다. 아침에 세수하다가 앞머리가 뻣뻣하게 뭉쳤다고만 생각하겠지."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "엎드린 옆얼굴에서 앞머리를 살짝 쓸어 올리고 이마 위로 손끝을 문질렀다. 얇게 번진 흔적이 스탠드 빛에 반짝였다. 잠에서 깬들 이마에 뭐가 묻었었는지 짐작도 못 하겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "이마 위로 손가락을 대고 천천히 펴 바르자 {girl.name}의 눈꺼풀이 파르르 떨렸다. 미지근한 액이 피부에 스미는 감촉을 고스란히 느끼면서도 끝내 눈을 뜨지 못했다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "앞머리를 젖히고 이마에 흔적을 문질러 바르자 {girl.name}의 숨이 순간 멈췄다. 팔에 얼굴을 묻은 채 이마 위로 번진 서늘한 감촉을 고스란히 받아내고 있었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "아직 떠나지 않고 이번엔 이마 위로 손끝을 얹어 펴 발랐다. 아까보다 움찔하는 기색마저 잦아든 채, 붉어진 이마 위로 얕은 열기만 올라왔다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 앞머리를 넘겨 이마에까지 손끝을 문질렀다. 엎드린 채 몇 군데나 당하고도 고개를 못 드는 걸 보니, 문이 닫히자마자 화장실로 달려갈 모습이 눈앞에 그려졌다."
        }
      ],
      "gentle": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "순하게 잠든 {girl.name}의 이마 위로 하얀 액을 조심스레 펴 발랐다. 앞머리 끝이 살짝 젖어 들었는데도 숨소리는 평온하다. 내일 아침 거울 앞에서 앞머리를 빗다가 왜 이렇게 뭉쳤지 하고 고개를 갸웃거리겠지."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상에 엎드린 {girl.name}의 앞머리를 걷어 올리고 이마에 얇게 문질러 발랐다. 스탠드 빛 아래 반짝이는 피부를 보며 조용히 앞머리를 덮어 주었다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "이마에 미지근한 액을 펴 바르자 {girl.name}의 속눈썹이 잘게 떨렸다. 눈가가 붉어지면서도 끝까지 눈을 뜨지 못한 채 이불 끝만 꼭 쥐었다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "이마 위로 손끝을 미끄러뜨리자 {girl.name}의 귓불이 금세 빨개졌다. 팔에 얼굴을 숨긴 채 작은 숨만 간신히 이어 가고 있었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 이마 위로 손끝을 미끄러뜨리자 {girl.name}의 숨이 가늘게 흔들렸다. 여기저기 흔적이 남는데도 잠든 척을 풀지 못해, 젖은 눈가만 더욱 붉게 물들었다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "끝내지 않고 이마까지 쓸어내리자 엎드린 어깨가 작게 움츠러들었다. 젖은 앞머리를 다시 내려 덮어 주자 가느다란 한숨이 팔 안쪽으로 스며들었다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "잠들어서도 살짝 찡그린 {girl.name}의 이마에 손끝의 흔적을 천천히 펴 발랐다. 평소 같으면 난리가 났을 텐데 지금은 미동도 없다. 아침에 세수하면서 조금 끈적하다고 짜증이나 내겠지."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "앞머리를 젖히고 엎드린 이마 위로 하얀 액을 얇게 문질렀다. 아무것도 모르고 잠든 얼굴을 보니 괜히 입꼬리가 올라갔다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "이마에 흔적을 펴 바르는 순간 {girl.name}의 미간이 팍 좁혀졌다. 당장이라도 손을 쳐내고 싶을 텐데 끝내 자는 척을 고수한다. 턱선에 들어간 힘만 어둠 속에서도 선명했다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "이마 위로 손끝이 지나가자 엎드린 {girl.name}의 턱에 힘이 바짝 들어갔다. 분해서 어쩔 줄 모르면서도 고개를 들지 못하는 꼴이 꽤 볼 만했다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "그대로 물러나지 않고 이번엔 이마에까지 흔적을 펴 바르자 {girl.name}의 코끝으로 거친 숨이 새어 나왔다. 내일 아침엔 괜히 컵을 세게 내려놓으며 퉁명스럽게 굴면서도 이 밤 이야기는 못 꺼내겠지."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 이마에까지 흔적을 문지르자 주먹 쥔 손등에 힘줄이 섰다. 앞머리를 도로 덮어 주는데도 끝내 미동조차 하지 않았다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "반듯하게 잠든 {girl.name}의 단정한 이마 위로 하얀 액을 얇게 펴 발랐다. 빛을 받아 희미하게 번들거리는 흔적 위로 앞머리를 조용히 내려 덮었다. 아침에도 아무 의심 없이 넘어가겠지."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상에 엎드린 {girl.name}의 이마에 손끝을 대고 천천히 문질렀다. 고요한 숨결 위로 남은 흔적이 금세 피부에 스며들었다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "이마 위로 손가락을 미끄러뜨리자 {girl.name}의 표정은 흐트러지지 않았지만 관자놀이의 맥박이 빨라졌다. 스탠드 빛 아래 번들거리는 이마만 가만히 내려다보다 손을 거두었다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "이마에 흔적을 바르는 동안에도 {girl.name}의 호흡은 고르게 유지되었다. 다만 귀끝에 얇게 번진 붉은 기운만큼은 숨기지 못했다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "아직 끝나지 않았다는 듯 이번엔 이마에 손을 얹어 천천히 쓸었다. 끝까지 평온한 얼굴을 유지한 채, 시트 위 손가락만 아주 작게 굳어 있었다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 이마까지 문질러 주자 엎드린 손끝이 책상 위에서 아주 작게 오므라들었다. 고요한 얼굴 뒤에 감춘 열기가 손끝에 다 전해졌다."
        }
      ]
    },
    "night_visit.post.lips": {
      "default": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "손끝에 묻은 액을 {girl.name}의 아랫입술 위에 천천히 문질러 발랐다. 촉촉하게 번들거리는 입술이 잠결에 아주 살짝 달싹였다. 무의식중에 혀끝으로 핥아 삼킬지도 모르겠다."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "팔에 기대어 살짝 벌어진 {girl.name}의 입술 위로 손끝을 미끄러뜨렸다. 하얀 기운이 입술 주름 사이로 스며들며 번들거렸다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "입술 위로 흔적을 펴 바르자 {girl.name}의 입매가 순간 뻣뻣하게 굳었다. 입술 끝에 닿은 비릿한 냄새와 감촉을 코앞에서 맡고 있을 텐데, 끝내 닦아 내지 못한다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "엎드린 옆얼굴의 입술에 손가락을 문지르자 숨결이 내 손끝에 뜨겁게 부딪혔다. 굳게 다문 입술 위로 희미한 윤기만 남았다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 입술 위로 손끝을 옮겨 천천히 문질러 발랐다. 젖은 입술 사이로 얕은 숨이 새어 나오는 걸 보니, 내가 나가자마자 혀로 핥을지 물로 헹굴지 문득 궁금해졌다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 입술에까지 손끝을 대고 문질렀다. 몇 군데나 만지는데도 고개를 돌리지 않는 모습이 밤새 머릿속에 남을 것 같았다."
        }
      ],
      "gentle": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "잠결에 살짝 벌어진 {girl.name}의 부드러운 입술 위로 하얀 액을 얇게 발라 주었다. 스탠드 빛에 젖은 입술이 반짝였다. 잠결에 립밤이라도 바른 줄 알고 입술을 오물거리겠지."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상에 엎드려 반쯤 열린 {girl.name}의 입술에 손끝을 조심스레 문질렀다. 따뜻한 숨이 손가락에 닿았다가 흩어졌다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "입술을 따라 천천히 문질러 바르자 {girl.name}의 아랫입술이 파르르 떨렸다. 눈가가 촉촉해진 채 숨을 삼키는 얼굴을 잠시 내려다보다 천천히 손을 떼었다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "입술에 흔적을 바르자 {girl.name}의 뺨이 금세 붉어졌다. 코끝으로 느껴지는 냄새에 어쩔 줄 몰라 하면서도 끝까지 눈을 감고 있다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 입술 위를 천천히 쓸어 바르자 {girl.name}의 입술이 아주 살짝 벌어졌다가 닫혔다. 손끝에 닿았던 입술의 온기가 한동안 가시지 않았다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "그대로 떠나지 않고 입술까지 문질러 주자 엎드린 어깨가 가늘게 떨렸다. 팔 안쪽으로 얼굴을 더 깊이 묻으려다 말고 간신히 멈추는 기색이 역력했다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "늘 새침하게 쏘아붙이던 {girl.name}의 입술 위로 하얀 액을 꼼꼼히 발랐다. 잠결에 입술을 살짝 쩝쩝거리는 모습을 보니 괜히 웃음이 새어 나왔다."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "엎드려 잠든 {girl.name}의 입술에 손끝의 흔적을 문질러 남겼다. 아무것도 모르고 고른 숨만 내쉬는 입매가 유난히 얌전했다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "입술 위에 흔적을 문지르자 {girl.name}의 입술이 꽉 오므라들었다. 턱에 힘을 주고 버티는 기색이 선명하다. 내가 문밖으로 나가기만 하면 당장 휴지로 벅벅 문질러 닦을 모습이 눈에 선했다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "입술을 따라 손가락을 긋자 {girl.name}의 미간이 찌푸려졌다. 바로 코앞에서 냄새를 맡으면서도 깨지 못한 척 버티는 게 제법 애처로웠다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "아직도 안 나가고 이번엔 입술에까지 흔적을 바르자 귓가까지 새빨개졌다. 꽉 다문 입술 끝에 남은 윤기가 스탠드 빛에 유독 도드라졌다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 입술 위에까지 흔적을 문지르자 엎드린 채로 거친 코숨을 뱉었다. 손을 떼고 난 뒤에도 굳은 어깨는 좀처럼 풀리지 않았다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 단정하게 닫힌 입술 위로 손끝을 미끄러뜨려 얇게 펴 발랐다. 번들거리는 윤기만 남기고 숨소리는 여전히 고요했다."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상에 기댄 {girl.name}의 입술에 조용히 흔적을 문질러 발랐다. 스탠드 빛이 젖은 아랫입술 위에 희미하게 맺혔다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "입술 위로 손끝이 지나가자 {girl.name}의 숨이 딱 한 박자 멎었다가 돌아왔다. 겉으로는 미동도 없었지만, 붉어진 입술 끝이 스탠드 빛을 받아 젖어 있었다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "입술에 흔적을 바르는 동안에도 {girl.name}의 얼굴은 차분했다. 손을 거두자 아무 일 없었다는 듯 고른 숨결만 다시 이어졌다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 입술 위를 천천히 문지르자 목울대가 아주 작게 움직였다. 입술 끝에 남은 맛을 끝내 삼켜 버린 건지, 가만히 내려다보았다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 입술 위를 쓸어내리자 엎드린 손가락 끝이 책상 위에서 살짝 오므라들었다. 차분한 가면 아래로 번진 열기가 손끝에 닿았다."
        }
      ]
    },
    "night_visit.post.hairwipe": {
      "default": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "손에 남은 액을 {girl.name}의 머리카락 한 가닥에 쥐고 쭉 훑어 닦았다. 검은 머리칼이 끈적하게 뭉쳐 붙었다. 아침에 빗질하다가 머리가 왜 이렇게 엉켰지 하고 투덜거리겠지."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "어깨 너머로 흘러내린 머리카락을 집어 손가락을 닦아 냈다. 샴푸 향 사이로 내 냄새가 얇게 섞여 들었다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "머리카락을 잡아 손끝을 훑어 내자 {girl.name}의 목덜미가 순간 굳었다. 제 머리에 내 흔적을 닦고 있다는 걸 다 알면서도 고개를 빼지 못한다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "등 뒤로 흘러내린 머리칼에 손을 닦자 엎드린 어깨가 미세하게 떨렸다. 뭉쳐 붙은 머리칼을 등 위로 조용히 내려놓고 손을 거두었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "손에 남은 액을 이번엔 머리카락에 쥐고 쭉 훑어 닦아 냈다. 끈적하게 뭉친 머리칼이 스탠드 빛에 희미하게 번들거렸다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 등 뒤로 흘러내린 머리카락을 움켜쥐어 손을 닦아 냈다. 아무 저항 없이 맡겨진 머릿결에 남은 냄새가 아침까지 은근하게 배어 있을지도 모르겠다."
        }
      ],
      "gentle": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "베개 위에 흩어진 {girl.name}의 머리카락을 살짝 집어 손끝을 닦았다. 까만 머리칼이 몇 가닥 뭉쳐 반들거렸다. 아침에 일어나면 베개에 눌려 굳은 줄로만 알겠지."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상 위로 흘러내린 머리카락 끝에 손가락을 훑어 닦았다. 은은한 샴푸 향에 내 흔적이 조용히 섞였다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "머리카락을 잡아 닦아 내자 {girl.name}의 귓불이 새빨갛게 물들었다. 머리뿌리가 살짝 당길 때마다 속눈썹이 파르르 떨리며 숨이 얕아졌다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "흘러내린 머리칼에 손을 닦자 {girl.name}의 숨이 가늘게 흔들렸다. 팔에 얼굴을 묻은 채 제 머리에서 올라오는 냄새를 묵묵히 견디고 있었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "아직 물러나지 않고 이번엔 머리카락에 손을 쓸어 닦았다. 젖어 뭉친 머리카락을 귀 뒤로 슬쩍 넘겨 주자 붉어진 뺨이 한층 더 달아올랐다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 흘러내린 머리칼에 손을 훑어 닦자 엎드린 목덜미까지 붉어졌다. 샴푸 향 위로 짙게 얹힌 냄새가 방 안에 천천히 번졌다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "평소 애지중지 관리하는 {girl.name}의 머리카락을 집어 손끝을 쓱 닦아 냈다. 몇 가닥이 끈적하게 뭉쳤다. 아침에 거울 보고 머리 왜 이러냐며 짜증을 낼 모습이 선했다."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "어깨 아래로 내려온 머리카락에 손가락을 훑어 닦았다. 잠든 {girl.name|은} 아무것도 모른 채 고른 숨만 내쉬고 있었다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "머리카락에 손을 닦는 순간 {girl.name}의 미간이 깊게 구겨졌다. 자기 머리를 걸레 취급한 걸 다 알면서도 끝내 눈을 뜨지 못한다. 꽉 깨문 입술 끝이 미세하게 떨렸다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "머리칼을 훑어 닦자 엎드린 {girl.name}의 등이 뻣뻣하게 굳었다. 분해서 주먹을 꽉 쥐고 있을 모습이 눈에 선했다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 아예 머리카락 한 움큼을 잡아 손끝을 쓱 닦아 냈다. 뭉친 머리칼을 베개 위에 툭 내려놓자 귓불까지 시뻘겋게 달아올랐다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 머리칼에까지 흔적을 문질러 닦았다. 뻣뻣하게 굳은 어깨를 보며 조용히 손을 떼었다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "가지런히 빗어 넘긴 {girl.name}의 머리카락 끝을 잡아 손가락을 닦아 냈다. 매끄러운 머리칼 몇 가닥이 끈적하게 엉겼다. 아침에 빗을 대다 살짝 고개를 갸웃하겠지."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상 옆으로 흘러내린 머리칼을 모아 손끝을 훑어 냈다. 조용한 숨결만 방 안에 남았다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "머리카락에 손을 닦자 {girl.name}의 호흡이 아주 잠깐 흐트러졌다가 고요해졌다. 내가 방을 나가면 소리 없이 일어나 욕실 물을 틀겠지."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "머리칼을 잡아 훑어 내리는 동안에도 {girl.name|은} 미동조차 하지 않았다. 차분히 내려앉은 샴푸 향 아래로 미지근한 기운만 남았다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 머리카락 끝을 잡아 손가락을 훑어 닦았다. 시트 위 손끝이 살짝 오므라든 걸 보니, 고요한 표정 속에서도 신경이 온통 그쪽에 쏠린 모양이었다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 머리칼에 손을 닦고 조용히 놓아 주었다. 샴푸 향 아래로 짙은 냄새가 오래 남을 것 같았다."
        }
      ]
    },
    "night_visit.post.breasts": {
      "default": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "하얀 가슴 위에 고인 액을 손바닥으로 천천히 펴 발랐다. 붉은 봉우리 주변까지 반들거리게 번졌다. 아침에 잠옷 안쪽이 뻣뻣하게 말라 붙어 있어도 땀인 줄로만 알고 넘어가겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "가슴 위로 흔적을 펴 바르자 손바닥 아래로 심장이 세차게 뛰는 게 느껴졌다. 눈을 감은 채 가슴에 내 흔적이 번지는 감촉을 고스란히 받아내고 있었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "아직 방을 나가지 않고 이번엔 가슴과 봉우리 끝까지 꼼꼼히 문질러 발랐다. 손끝에 닿은 끝이 단단하게 솟아 올라, 잠든 척과는 전혀 다른 반응을 보였다."
        }
      ],
      "gentle": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 부드러운 가슴 위로 하얀 액을 둥글게 펴 발랐다. 순한 숨결에 맞춰 오르내리는 피부 위로 번들거리는 윤기가 남았다. 아침에 옷을 갈아입다 이상한 기분이 들어도 차마 내 탓이라곤 생각 못 하겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "가슴을 감싸며 흔적을 펴 바르자 {girl.name}의 숨이 가늘게 떨렸다. 붉어진 뺨으로 끝까지 눈을 감은 채, 내 손바닥의 온기를 묵묵히 견뎌 내고 있었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 가슴 위로 손을 옮겨 천천히 문질러 주었다. 젖은 속눈썹이 파르르 떨리며 가느다란 숨결이 입술 사이로 흘러나왔다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "드러난 {girl.name}의 가슴 위에 남은 액을 손바닥으로 넓게 펴 발랐다. 무방비하게 잠든 몸 위로 하얀 윤기가 번졌다. 아침에 깨서 알면 당장 멱살이라도 잡을 텐데."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "가슴 위로 손바닥을 문지르자 {girl.name}의 어깨가 뻣뻣하게 굳었다. 턱에 힘을 주고 버티는 기색이 선명하다. 손을 떼고 나서도 거친 숨결이 한동안 가라앉지 않았다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이어서 가슴과 봉우리까지 훑어 바르자 미간이 깊게 찌푸려졌다. 자존심 상해서라도 끝내 눈을 뜨지 못한 채 손등에 힘만 잔뜩 들어갔다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "반듯하게 잠든 {girl.name}의 하얀 가슴 위로 흔적을 천천히 펴 발랐다. 스탠드 빛을 받아 매끄럽게 번들거리는 피부가 고른 숨결에 맞춰 오르내렸다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "가슴에 흔적을 바르는 동안 {girl.name}의 얼굴은 여전히 고요했다. 다만 손바닥 아래로 전해지는 뜨거운 체온과 빠른 박동만은 끝내 숨기지 못했다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 가슴 위로 흔적을 펴 바르자 단단하게 선 끝이 손바닥에 걸렸다. 표정 하나 안 깨고 버티면서도 몸은 솔직하게 열기를 품고 있었다."
        }
      ]
    },
    "night_visit.post.stomach": {
      "default": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 납작한 배와 배꼽 주위에 고인 액을 손바닥으로 넓게 펴 발랐다. 오목한 배꼽 안에 살짝 고인 물기가 스탠드 빛에 반짝였다. 아침에 잠옷 밑단이 배에 달라붙어도 대수롭지 않게 넘기겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "배 위에 흔적을 펴 바르자 복근이 순간 팽팽하게 굳었다가 떨렸다. 배꼽 안쪽까지 손끝이 스치는데도 눈을 뜨지 못한 채 숨만 얕게 이어 갔다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "그대로 떠나지 않고 이번엔 배와 아랫배까지 천천히 쓸어 발랐다. 얕은 숨에 맞춰 배가 빠르게 오르내리는 감촉이 손바닥에 고스란히 전해졌다."
        }
      ],
      "gentle": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "부드러운 {girl.name}의 아랫배 위로 하얀 액을 천천히 문질러 발랐다. 따뜻한 피부에 금세 번져 들어갔다. 아침에 옷을 갈아입다 희미한 냄새를 맡아도 설마 나라고는 못 믿겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "배꼽 둘레를 따라 흔적을 펴 바르자 {girl.name}의 배가 간지러운 듯 작게 움찔했다. 귀끝까지 빨개진 채 숨을 죽이고 있는 모습에 한참이나 손을 떼지 못했다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 아랫배를 넓게 쓸어 발라 주자 속눈썹이 파르르 흔들렸다. 잠옷 자락을 다시 덮어 주자 축축한 천이 배에 착 달라붙는 기색이 보였다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 매끈한 배 위로 남은 액을 넉넉히 펴 발랐다. 배꼽 주위가 반들거리며 젖어 들었다. 아침에 찝찝하다고 인상을 찌푸릴 얼굴이 떠올랐다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "배에 손바닥을 문지르자 {girl.name}의 배에 힘이 바짝 들어가 딱딱하게 굳었다. 턱을 악물고 버티는 게 눈에 훤했다. 내가 문만 닫으면 당장 욕실로 뛰어가 씻어 내겠지."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이어서 배꼽 아래까지 훑어 바르자 코로 거친 숨을 뱉었다. 분을 삭이려는 듯 아랫입술을 살짝 깨문 채 끝내 눈을 뜨지 않았다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 하얀 배 위로 흔적을 고르게 펴 발랐다. 고른 숨결에 맞춰 오르내리는 피부 위로 옅은 윤기만 남았다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "배꼽 주위를 천천히 문지르자 {girl.name}의 아랫배가 아주 미세하게 떨렸다. 표정은 끝까지 평온했지만, 피부 밑으로 번진 열기는 손끝에 선명했다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 배 위를 천천히 문질러 바르자 시트 위 손가락이 조용히 오므라들었다. 아무 일 없는 척 밤을 넘기려 해도 이 온기만은 쉽게 식지 않을 듯했다."
        }
      ]
    },
    "night_visit.post.back": {
      "default": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "엎드린 {girl.name}의 등허리 위로 남은 액을 척추 선을 따라 천천히 펴 발랐다. 등골의 얕은 홈을 타고 미지근한 윤기가 번졌다. 손이 잘 닿지 않는 자리라 아침에 씻을 때까지도 모르고 있겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "척추를 따라 손끝으로 흔적을 펴 바르자 {girl.name}의 등줄기가 흠칫 떨렸다. 뒤를 돌아보지도 못한 채 등 위로 번지는 감촉을 그대로 받아내고 있었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "아직 물러나지 않고 이번엔 등허리를 따라 길게 쓸어 발랐다. 엎드린 채로 숨만 죽이고 있는 뒷모습을 보니, 내가 나가고 나면 손도 잘 안 닿는 등을 어떻게 닦아 낼지 괜히 궁금해졌다."
        }
      ],
      "gentle": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "가느다란 등줄기를 따라 하얀 액을 부드럽게 펴 발랐다. 잠든 {girl.name}의 등이 고른 숨에 맞춰 느리게 오르내렸다. 내일 샤워할 때까지는 등에 뭐가 묻었는지도 모르겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "등허리에 흔적을 바르자 {girl.name}의 어깨가 안쪽으로 작게 오므라들었다. 베개에 묻힌 옆얼굴에서 붉어진 귀끝만 유독 눈에 띄었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이어서 척추 끝까지 길게 쓸어 바르자 등이 가늘게 떨렸다. 잠옷 등판을 내려 덮어 주자 젖은 천이 맨살에 달라붙으며 숨결이 잠깐 멎었다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 매끈한 등허리에 남은 액을 넓게 문질러 발랐다. 손이 잘 닿지 않는 등 한가운데라 아침에 깨서도 한참은 눈치채지 못하겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "등을 따라 손바닥을 천천히 쓸어내리자 {girl.name}의 어깨가 뻣뻣하게 굳었다. 당장이라도 돌아보고 싶을 텐데 끝내 베개에 얼굴을 묻고 버틴다. 가늘게 떨리는 등줄기만 가만히 내려다보았다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 등골을 따라 손바닥을 긋자 엎드린 채로 거친 숨을 삼켰다. 손을 떼어 내고 나서도 뻣뻣한 자세는 한동안 그대로였다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "곧게 뻗은 {girl.name}의 척추 선을 따라 흔적을 얇게 펴 발랐다. 하얀 등 위로 스탠드 불빛이 은은하게 번들거렸다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "등허리를 천천히 문지르자 {girl.name}의 호흡이 잠깐 멈췄다가 고르게 돌아왔다. 소리 하나 내지 않은 채 등 위의 차가운 감촉을 고요히 견뎠다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 등줄기를 따라 흔적을 펴 바르자 베개 끝을 잡은 손가락이 살짝 굳었다. 차분한 뒷모습 아래로 열기가 오래 머물렀다."
        }
      ]
    },
    "night_visit.post.thighs": {
      "default": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 부드러운 허벅지 안쪽에 남은 액을 천천히 펴 발랐다. 두 다리가 맞닿는 자리에 미끈한 윤기가 번졌다. 아침에 걸을 때 허벅지 안쪽이 스치면 괜히 이상한 기분이 들겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "허벅지 안쪽에 흔적을 문질러 바르자 두 다리가 순간 굳었다가 가늘게 떨렸다. 민감한 살결에 스미는 감촉을 고스란히 느끼면서도 다리를 오므리지 못한다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "아직 끝나지 않았다는 듯 이번엔 허벅지 안쪽 깊은 곳까지 쓸어 발랐다. 허벅지가 맞닿을 때마다 끈적하게 달라붙을 감촉이 눈에 그려졌다."
        }
      ],
      "gentle": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 하얀 허벅지 안쪽을 손바닥으로 감싸며 흔적을 펴 발랐다. 따뜻한 살결이 부드럽게 손에 감겼다. 아침에 일어나면 땀이 찬 줄로만 알고 수줍게 옷을 여미겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "허벅지 안쪽을 천천히 문지르자 {girl.name}의 무릎이 작게 떨렸다. 위쪽에서 숨을 삼키는 여린 기척이 어둠 속으로 스며들었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이어서 허벅지 안쪽 살을 쓸어 올리자 숨소리가 가늘게 흔들렸다. 두 다리 사이로 번진 뜨거운 열기가 손끝에 그대로 남았다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 탄탄한 허벅지 안쪽 위로 하얀 액을 넉넉히 펴 발랐다. 잠든 두 다리가 아무 저항 없이 열려 있는 꼴에 숨이 가빠졌다. 아침에 찝찝해서 인상을 찡그리겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "허벅지 안쪽에 손이 닿자 두 다리에 힘이 바짝 들어갔다. 당장이라도 발로 차고 싶을 텐데 끝내 잠든 척을 꺾지 못한다. 내가 나가자마자 씩씩거리며 닦아 낼 모습이 훤했다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 허벅지 안쪽을 훑어 바르자 배가 뻣뻣하게 굳었다. 끝까지 다리를 오므리지 못한 채 발끝에만 잔뜩 힘이 들어갔다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 매끄러운 허벅지 안쪽에 흔적을 고르게 펴 발랐다. 스탠드 빛 아래 하얀 피부 위로 얇은 막이 번들거렸다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "허벅지 안쪽을 천천히 문지르자 살결이 눈에 띄게 달아올라 있었다. 표정은 고요했지만, 내 손끝이 닿은 자리만 뜨겁게 맥이 뛰었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 허벅지 안쪽을 쓸어 올리자 발끝이 시트 위에서 작게 오므라들었다. 아무 일 없는 척 버티면서도 열기만은 쉽게 가라앉지 않았다."
        }
      ]
    },
    "night_visit.post.ass": {
      "default": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "둥근 엉덩이 양쪽 살과 가운데 골을 따라 남은 액을 천천히 펴 발랐다. 매끄러운 곡선 위로 하얀 윤기가 번들거렸다. 아침에 바지를 입을 때 살짝 들러붙어도 잠결에 땀이 났다고만 여기겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "엉덩이 골을 따라 손가락으로 흔적을 펴 바르자 둥근 살이 순간 움찔하며 굳었다. 뒤쪽에서 무슨 짓을 당하고 있는지 다 알면서도 끝내 돌아보지 못한다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "아직 떠나지 않고 이번엔 엉덩이 양쪽 살을 살짝 벌려 골 안쪽까지 문질러 발랐다. 끈적하게 남은 감촉을 안고 밤새 이불 속에서 뒤척일 모습이 머릿속을 스쳤다."
        }
      ],
      "gentle": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "부드러운 {girl.name}의 엉덩이 위로 하얀 액을 둥글게 펴 발랐다. 탄력 있는 살결이 손바닥에 기분 좋게 감겼다. 아침에 일어나도 설마 이런 흔적이 남았었다곤 꿈에도 모르겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "엉덩이 골을 따라 흔적을 문지르자 {girl.name}의 허리가 작게 떨렸다. 베개에 묻힌 얼굴 대신 붉어진 귀끝이 지금의 부끄러움을 다 말해 주었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이어서 엉덩이 살을 쓸어 바르자 엎드린 어깨가 가늘게 흔들렸다. 손바닥을 떼고 나서도 피부 위에 남은 열기가 한참이나 가시지 않았다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 둥근 엉덩이 위로 남은 액을 넓게 문질러 발랐다. 평소 같으면 어림도 없을 자리에 마음껏 흔적을 남겼다. 아침에 찝찝하다고 툴툴댈 모습이 떠올랐다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "엉덩이 골에 손끝이 지나가자 살이 딱딱하게 굳었다. 분해서 당장이라도 돌아눕고 싶을 텐데 끝내 잠든 척을 유지한다. 베개에 파묻은 고개만 더욱 깊어졌다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 엉덩이 양쪽 살을 주무르듯 발라 주자 엎드린 채 거친 숨을 뱉었다. 분한 기색을 억누르느라 주먹 쥔 손등이 하얗게 질렸다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 하얀 엉덩이와 골 사이로 흔적을 천천히 펴 발랐다. 스탠드 빛 아래 매끄러운 피부가 희미하게 반짝였다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "골을 따라 천천히 문지르는 동안 {girl.name}의 호흡은 여전히 고요했다. 다만 피부에 번진 뜨거운 열기만큼은 감추지 못했다. 천천히 손을 거두며 그 뒷모습을 눈에 담았다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 엉덩이 살을 천천히 쓸어 바르자 시트를 쥔 손끝이 살짝 굳었다. 침착한 얼굴 뒤에 감춘 떨림이 손바닥에 그대로 남았다."
        }
      ]
    },
    "night_visit.post.push": {
      "default": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "입구 주변에 고여 있던 액을 검지 끝에 모아 안쪽으로 살짝 밀어 넣었다. 따뜻하고 부드러운 살이 손끝을 감쌌다 놓았다. 아침에 일어났을 때 속옷이 축축하게 젖어 있어도 영문을 모르겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "손가락 끝으로 안쪽에 밀어 넣자 입구가 흠칫 수축하며 조여 왔다. 미지근한 액이 몸 안으로 스며드는 걸 생생하게 느끼고 있을 텐데, 끝내 다리를 오므리지 못한다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "그대로 물러나지 않고 이번엔 손끝에 액을 모아 안쪽으로 살짝 밀어 넣었다. 손가락을 빼내는 순간에도 안쪽 살이 놓아 주기 싫다는 듯 부드럽게 따라 나왔다."
        }
      ],
      "gentle": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 젖은 입구에 남은 액을 모아 손가락 한 마디만큼 조심스레 밀어 넣었다. 잠든 숨결은 여전히 고요하다. 내일 아침 속옷을 갈아입으며 어째서인지 얼굴을 붉히겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "안쪽으로 밀어 넣는 순간 {girl.name}의 허벅지가 파르르 떨렸다. 위쪽에서 숨을 삼키는 여린 기척이 들렸다. 손가락을 빼고 나서도 허벅지 안쪽의 떨림은 곧바로 멎지 않았다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이어서 손끝으로 안쪽 깊이 밀어 넣어 주자 따뜻한 살이 부드럽게 감겨 왔다. 내일 하루 종일 걸을 때마다 흘러내릴 것 같아 안절부절못하겠지."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "입구에 맺힌 하얀 액을 손끝으로 뭉쳐 그대로 안쪽에 밀어 넣었다. 평소엔 도도하게 굴어도 지금은 속수무책이다. 아침에 속옷이 젖은 걸 보고 영문 몰라 투덜대겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "손가락이 안으로 들어가자 {girl.name}의 아랫배가 딱딱하게 굳었다. 입술을 악물고 버티는 게 눈에 선했다. 조여 오는 뜨거운 압력을 한 박자 더 느끼다가 손을 뺐다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 입구 안쪽으로까지 밀어 넣자 두 허벅지가 내 손목을 꽉 조였다. 자존심 때문에 끝내 눈을 뜨지 못한 채 거친 코숨만 뱉어 냈다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "입구 주변의 흔적을 모아 반듯하게 잠든 {girl.name}의 안쪽으로 조용히 밀어 넣었다. 따뜻한 살결이 손가락을 삼켰다 놓았다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "손끝을 밀어 넣자 안쪽 벽이 뜨겁게 수축했다. 겉으로는 숨소리 하나 흐트러지지 않았지만, 손가락에 감겨 온 열기만은 거짓이 아니었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이어서 안쪽에 흔적을 밀어 넣자 발끝이 시트 위에서 작게 오므라들었다. 아무 일 없는 척 밤을 넘겨도 이 감촉은 쉽게 가시지 않을 듯했다."
        }
      ]
    },
    "night_visit.post.press": {
      "default": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "얇은 속옷 위로 남은 액을 손바닥으로 꾹 눌러 문질렀다. 하얀 면이 축축하게 젖어 피부에 달라붙었다. 아침에 깰 때까지 천 안쪽에 고스란히 배어 있겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "속옷 위로 손바닥을 대고 지그시 누르자 젖은 천 너머로 뜨거운 살결이 움찔했다. 차갑게 식어 가는 속옷을 입은 채 미동도 없이 누워 있었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "아직 떠나지 않고 이번엔 속옷 위를 천천히 눌러 문질러 스며들게 했다. 축축하게 젖어 든 천 아래로 빠른 맥박이 손바닥에 전해졌다."
        }
      ],
      "gentle": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 속옷 위로 흔적을 조심스레 눌러 펴 발랐다. 얇은 천이 반투명하게 젖어 들었다. 아침에 젖은 속옷을 보고 잠결에 이상한 꿈을 꾼 줄로만 알겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "속옷 위로 손끝을 눌러 문지르자 {girl.name}의 숨이 가늘게 흔들렸다. 축축한 천이 맨살에 닿는 감촉에 귓불까지 새빨갛게 달아올랐다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이어서 속옷 위를 지그시 눌러 문지르자 허벅지가 작게 떨렸다. 내일 빨래통에 속옷을 넣으면서도 내 눈치를 슬쩍 보겠지."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 속옷 위로 남은 액을 꾹 눌러 스며들게 했다. 말끔하던 천이 축축하게 얼룩졌다. 아침에 일어나면 찝찝하다고 인상을 팍 구기겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "속옷 위를 눌러 문지르는 순간 {girl.name}의 허벅지가 뻣뻣하게 굳었다. 당장이라도 손을 치우고 싶을 텐데 끝내 자는 척을 고수한다. 젖은 얼룩만 천 위에 선명하게 남았다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 속옷 위로까지 눌러 문질러 주자 턱에 힘이 바짝 들어갔다. 손을 떼어 내자마자 얕고 거친 숨이 코끝으로 빠져나왔다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 단정한 속옷 위로 흔적을 천천히 눌러 스며들게 했다. 젖은 천이 굴곡을 따라 매끄럽게 밀착되었다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "속옷 위를 지그시 누르자 천 너머로 뜨거운 체온이 전해졌다. 표정은 평온하지만, 내가 방을 나서면 소리 없이 새 속옷으로 갈아입겠지."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이어서 속옷 위를 눌러 문지르자 아랫배가 미세하게 떨렸다. 차분한 얼굴 뒤에 감춘 열기가 손바닥에 그대로 남았다."
        }
      ]
    },
    "night_visit.post.grip": {
      "default": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "힘없이 펼쳐진 {girl.name}의 손바닥에 남은 액을 펴 바르고, 가느다란 손가락을 하나씩 접어 주먹을 쥐여 주었다. 아침에 눈을 떴을 때 손바닥이 끈적하게 들러붙어 있으면 고개를 갸웃거리겠지."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상 위에 놓인 {girl.name}의 손바닥에 흔적을 바르고 조심스레 주먹을 감싸 쥐여 주었다. 쥐고 있던 펜 대신 내 흔적이 손안에 남았다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "손바닥에 미지근한 액을 펴 바르고 손가락을 접어 쥐여 주자 손끝이 미세하게 떨렸다. 내 흔적을 제 손안에 꼭 쥔 채로 가만히 숨을 죽이고 있었다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "책상 위 손바닥에 흔적을 묻히고 주먹을 쥐여 주자 손목에 힘이 들어갔다. 팔에 얼굴을 묻은 채 손안의 끈적한 감촉을 온전히 느끼고 있는 모양이었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "아직 물러나지 않고 이번엔 손바닥과 손가락 사이까지 발라 준 뒤 주먹을 오므려 주었다. 내가 문만 닫으면 제일 먼저 손을 펴서 코앞에 대 볼지도 모르겠다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 책상 위 손바닥에 흔적을 바르고 주먹을 감싸 꾹 눌러 주었다. 깨어 있으면서도 손을 빼지 못하는 모습이 이상하게 오래 남았다."
        }
      ],
      "gentle": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 작은 손바닥에 하얀 액을 얇게 펴 바르고 살며시 주먹을 쥐여 주었다. 잠든 손이 얌전하게 오므라들었다. 아침에 일어나면 손에 땀이 찬 줄로만 알겠지."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상 귀퉁이에 놓인 {girl.name}의 손을 펼쳐 흔적을 바르고 조용히 주먹을 쥐여 주었다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "손바닥에 흔적을 바르고 손가락을 접어 주자 {girl.name}의 손끝이 파르르 떨렸다. 붉어진 뺨으로 눈을 꼭 감은 채, 내가 쥐여 준 모양 그대로 주먹을 풀지 못했다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "손바닥에 흔적을 묻히고 주먹을 쥐여 주자 엎드린 귓불이 금세 빨개졌다. 손안에 든 걸 펴지도 못한 채 작은 숨만 내쉬고 있었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 손바닥에 발라 주먹을 쥐여 주자 {girl.name}의 손가락이 내 손안에서 어설프게 힘을 주었다. 그 작은 주먹을 한 번 더 감싸 쥐었다가 놓아 주었다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 손바닥에 흔적을 묻히고 주먹 위로 내 손을 포개 눌렀다. 손등 아래로 전해지는 체온이 유난히 뜨거웠다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 손바닥에 남은 액을 펴 바르고 꾹 주먹을 쥐여 주었다. 평소엔 날 때리려고 쥐던 주먹 안에 내 흔적이 가득 차 있다. 아침에 알면 기절초풍할 텐데."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "공책 옆에 놓인 손바닥에 흔적을 바르고 주먹을 쥐여 주었다. 잠든 {girl.name|은} 아무것도 모르고 고른 숨만 내쉬었다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "손바닥에 바르고 주먹을 쥐여 주자 {girl.name}의 손마디가 하얗게 굳었다. 당장이라도 내 얼굴에 던져 버리고 싶을 텐데 끝내 잠든 척 버틴다. 단단히 쥔 주먹이 오히려 내 흔적을 꼭 감싸 안은 꼴이었다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "손바닥에 흔적을 묻히자 엎드린 팔 전체가 뻣뻣하게 굳었다. 분해서 주먹을 쥔 건지 내가 쥐여 준 건지 모를 만큼 힘이 들어가 있었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 손바닥에 흔적을 바르고 주먹을 꽉 감싸 쥐여 주자 코로 거친 숨이 새어 나왔다. 내일 아침엔 괜히 내 손만 피해 다니겠지."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 손가락 사이까지 문질러 주먹을 쥐여 주고 손을 떼었다. 책상 위에 놓인 주먹이 분을 삭이듯 미세하게 떨렸다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 가느다란 손바닥에 흔적을 얇게 펴 바르고 손가락을 가지런히 접어 주었다. 단정하게 오므려진 손 위로 스탠드 빛이 고였다."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상 위 {girl.name}의 손바닥에 흔적을 바르고 조용히 주먹을 쥐여 주었다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "손바닥에 흔적을 바르고 주먹을 쥐여 주자 손목 안쪽의 맥박이 빠르게 뛰는 게 느껴졌다. 고요한 얼굴 그대로, 젖은 손바닥을 묵묵히 쥐고 있었다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "손바닥에 흔적을 묻히는 동안에도 {girl.name}의 호흡은 흐트러지지 않았다. 차분한 표정 그대로 손안의 감촉을 견뎌 내는 중이었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 손바닥에 발라 주먹을 감싸 누르자 손끝이 아주 미세하게 내 손바닥을 눌렀다. 그 짧은 반응이 어쩐지 오래 기억에 남을 것 같았다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 손바닥에 흔적을 남기고 꾹 감싸 쥐었다가 놓았다. 고요한 뒷모습 아래로 손끝만 뜨겁게 남아 있었다."
        }
      ]
    },
    "night_visit.post.fingertip": {
      "default": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "젖은 내 손가락 끝을 {girl.name}의 입술에 가만히 가져다 대었다. 따뜻한 입술이 손끝에 닿으며 희미한 숨결이 스쳤다. 잠결에 살짝 빨아들이기라도 할까 싶어 잠시 그대로 두었다."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상에 엎드린 {girl.name}의 입술 끝에 젖은 손가락을 살며시 댔다. 고른 숨결이 손끝의 물기를 천천히 식혔다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "젖은 손가락을 입술에 대자 {girl.name}의 입매가 순간 굳었다. 코앞에서 비릿한 냄새를 맡으며 입술에 닿은 내 손끝을 밀어내지 못하고 있다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "엎드린 옆얼굴의 입술에 젖은 손가락을 대자 숨이 뚝 끊겼다. 내가 손가락을 뗄 때까지 고개 한 번 돌리지 못했다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "아직 떠나지 않고 이번엔 젖은 손가락 끝으로 아랫입술을 살짝 밀어 대었다. 젖은 입술 사이로 따뜻한 숨이 흘렀다. 문이 닫히고 나면 입가에 남은 맛을 어떻게 할지 문득 궁금해졌다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 입술 끝에 젖은 손가락을 문질러 대자 엎드린 어깨가 미세하게 떨렸다. 몇 군데나 만지고 지나가는데도 끝내 눈을 뜨지 못하고 있다."
        }
      ],
      "gentle": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "젖은 손가락 끝을 {girl.name}의 부드러운 입술에 살며시 올려 두었다. 잠든 입술이 간지러운 듯 아주 작게 달싹였다."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "팔에 기댄 {girl.name}의 입술 끝에 젖은 손가락을 가만히 댔다가 떼었다. 옅은 윤기만 입술에 남았다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "젖은 손끝을 입술에 대자 {girl.name}의 속눈썹이 파르르 떨렸다. 입술이 작게 떨리면서도 끝내 고개를 돌리지 못한다. 붉어진 눈가가 어둠 속에서도 또렷했다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "입술에 젖은 손끝이 닿자 {girl.name}의 뺨이 금세 달아올랐다. 팔에 얼굴을 묻은 채 코끝 숨만 조심스레 내쉬고 있었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 젖은 손끝을 입술 사이에 끼우듯 대자, 혀끝이 아주 미세하게 닿았다가 물러났다. 그 잠깐의 온기에 손가락을 떼는 게 오히려 더뎌졌다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 입술에 젖은 손끝을 문질러 주자 목에서 여린 숨소리가 새어 나왔다. 천천히 손을 떼어 내자 젖은 입술 끝이 희미하게 반짝였다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "젖은 손가락을 {girl.name}의 입술에 톡 대고 살짝 문질렀다. 평소 같으면 당장 깨물었을 텐데 지금은 얌전하게 숨만 쉰다."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "엎드려 잠든 {girl.name}의 입술에 젖은 손끝을 슬쩍 대고 떼었다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "젖은 손가락을 입술에 대는 순간 {girl.name}의 입술이 일자로 꽉 다물어졌다. 미간이 깊게 좁혀졌지만 끝내 깨물지 못한다. 내가 나가자마자 퉤퉤 뱉으며 욕을 하겠지."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "입술에 젖은 손끝을 대자 엎드린 턱선이 뻣뻣하게 굳었다. 코로 거친 숨을 뱉으며 끝까지 잠든 척 버티고 있었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 젖은 손끝으로 입술을 꾹 누르자 귓불까지 새빨개졌다. 꽉 다문 입매 위로 젖은 자국만 또렷하게 남았다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 입술 끝에 젖은 손가락을 비비고 떼었다. 고개는 들지 못해도 어깨에 들어간 힘만큼은 숨기지 못했다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "젖은 손가락 끝을 {girl.name}의 단정한 입술에 조용히 대었다. 스탠드 빛 아래 아랫입술이 희미하게 번들거렸다."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상에 엎드린 {girl.name}의 입술에 젖은 손끝을 가만히 가져다 대었다가 거두었다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "젖은 손끝이 입술에 닿자 {girl.name}의 숨결이 딱 한 박자 멎었다가 돌아왔다. 아무 표정 변화도 없었지만, 입술에 닿은 온기만은 유난히 뜨거웠다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "입술에 손끝을 대는 동안에도 {girl.name}의 호흡은 고르게 유지되었다. 손을 거두자 아무 일 없던 것처럼 다시 고요한 침묵이 내려앉았다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 젖은 손끝을 입술에 대자 아랫입술이 아주 미세하게 오므라들었다. 고요한 얼굴 뒤에 감춘 긴장이 손끝에 다 전해졌다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 입술 끝에 젖은 손가락을 대고 천천히 떼었다. 엎드린 손끝이 책상 위에서 작게 굳어 있었다."
        }
      ]
    },
    "night_visit.post.toes": {
      "default": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 작은 발가락 사이사이에 남은 액을 손끝으로 천천히 펴 발랐다. 발가락 마디 사이가 미끈하게 젖어 들었다. 아침에 양말을 신을 때 발가락 사이가 살짝 달라붙어도 땀인 줄로만 알겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "발가락 사이에 흔적을 문질러 바르자 다섯 발가락이 한꺼번에 흠칫 오므라들었다. 발끝까지 이런 짓을 당하고도 끝내 잠든 척을 풀지 못한다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "아직 방을 나가지 않고 이번엔 발가락 사이까지 천천히 쓸어 발랐다. 간지럽고 끈적한 감촉을 견디며 이불 속에서 발만 꼼지락거릴 모습이 떠올랐다."
        }
      ],
      "gentle": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "가지런한 {girl.name}의 발가락 사이에 하얀 액을 조심스레 발라 주었다. 따뜻한 작은 발이 손안에 쏙 들어왔다. 아침에 일어나도 발끝에 뭐가 묻었었는지는 꿈에도 모르겠지."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "발가락 사이를 문지르자 {girl.name}의 발가락이 수줍게 말려들었다. 위쪽에서 숨을 죽이는 기척이 전해지며 발등이 살짝 달아올랐다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이어서 발가락 사이까지 쓸어 발라 주자 종아리까지 가늘게 떨렸다. 젖은 발끝을 가만히 내려놓자 발가락이 조심스레 안쪽으로 오므라들었다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 발가락 사이에 남은 액을 꼼꼼히 발라 넣었다. 평소엔 만지지도 못하게 할 발끝이 지금은 얌전하다. 아침에 발이 찝찝하다고 짜증 내는 얼굴이 선했다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "발가락 사이에 손끝이 들어가자 발목이 돌처럼 굳었다. 당장이라도 차 버리고 싶을 텐데 끝내 자는 척을 고수한다. 뻣뻣하게 뻗은 발끝이 묘하게 우스웠다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 발가락 사이까지 문질러 발라 주자 발가락이 꽉 오므라들었다. 아침에 마주치면 괜히 슬리퍼를 탁탁 끌며 눈을 흘기겠지."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 하얀 발가락 사이로 흔적을 천천히 펴 발랐다. 스탠드 빛이 닿은 발등과 발가락 사이가 희미하게 반짝였다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "발가락 사이를 문지르는 동안 {girl.name}의 발목 안쪽 맥박이 빠르게 뛰었다. 위쪽은 고요했지만, 손끝에 잡힌 발목의 열기는 그대로 전해졌다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이어서 발가락 사이를 쓸어 올리자 발끝이 아주 작게 움찔했다. 표정 하나 안 깨고 버티면서도 발끝만큼은 솔직했다."
        }
      ]
    },
    "night_visit.post.mouth": {
      "default": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "입가에 묻어 있던 액을 검지로 모아 반쯤 벌어진 입술 사이로 밀어 넣었다. 따뜻한 혀 위에 얹어 주고 손가락을 빼자, 잠결에 목울대가 작게 움직였다. 아침에 일어나면 입안이 조금 텁텁하다고만 여기겠지."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상에 엎드린 {girl.name}의 입가 흔적을 검지로 훑어 벌어진 입술 안쪽 혀 위에 살짝 올려 두었다. 잠든 숨결이 그대로 이어졌다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "입가의 것을 모아 검지로 입안 혀 위에 올려놓자 {girl.name}의 숨이 뚝 멈췄다. 입을 다문 채 뱉지도 못하고 한참을 버티더니, 목울대가 천천히 움직이며 끝내 삼켜 버렸다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "엎드린 입술 사이로 검지를 넣어 혀 위에 흔적을 얹어 주었다. 팔에 얼굴을 묻은 채 입안에 퍼지는 맛을 소리 없이 견뎌 내고 있었다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "여기저기 흔적을 남긴 끝에 이번엔 입가의 것을 모아 입안 혀 위에 올려놓았다. 이번엔 망설임도 없이 조용히 삼키는 기척이 어둠 속에 들려왔다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 입술 사이로 손가락을 밀어 넣어 혀 위에 얹어 주었다. 엎드린 어깨가 작게 떨리며 조용히 삼키는 소리가 났다."
        }
      ],
      "gentle": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "{girl.name}의 입가에 남은 액을 검지로 모아 벌어진 입술 사이 혀 위에 살며시 얹어 주었다. 잠든 입술이 오물거리다 조용히 삼켰다. 아침에 일어나도 설마 내가 먹였다곤 생각 못 하겠지."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "팔에 기댄 {girl.name}의 입술 사이로 검지를 살짝 넣어 혀 위에 흔적을 묻혀 두고 빼냈다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "검지로 입안 혀 위에 올려놓자 {girl.name}의 속눈썹이 젖은 듯 파르르 떨렸다. 뱉지도 못한 채 붉어진 얼굴로 천천히 삼키는 모습이 한참이나 눈에 밟혔다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "입안 혀 위에 흔적을 얹어 주자 {girl.name}의 귓불이 새빨갛게 달아올랐다. 팔 안쪽으로 얼굴을 더 숨긴 채 작게 침을 삼켰다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 입안으로 손끝을 밀어 넣자 따뜻한 혀가 내 손가락을 어설프게 감쌌다. 손가락을 빼내자 목울대가 작게 움직이며 조용히 받아냈다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 혀 위에 얹어 주고 손가락을 빼자, 엎드린 채로 여린 숨을 삼키며 받아냈다. 귀끝까지 번진 열기가 손끝에 닿을 듯했다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "입가에 묻은 액을 검지로 긁어 {girl.name}의 입안 혀 위에 얹어 주었다. 평소엔 기세등등하던 입이 잠결에 얌전하게 삼키는 꼴이 제법 볼 만했다."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상에 엎드린 {girl.name}의 입술 사이로 검지를 넣어 혀 위에 흔적을 남기고 빼냈다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "입안 혀 위에 흔적을 얹어 주자 {girl.name}의 미간이 깊게 찌푸려졌다. 당장이라도 뱉어 내고 싶을 텐데 깨어 있다는 걸 들키지 않으려 억지로 꿀꺽 삼켰다. 문만 닫히면 화장실로 뛰어가 양치부터 하겠지."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "혀 위에 흔적을 올려놓자 엎드린 턱이 딱딱하게 굳었다. 코로 거친 숨을 뿜으며 끝내 삼켜 내는 기척이 들렸다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "아직도 안 가고 이번엔 검지를 입안에 넣어 혀 위에 얹어 주었다. 억지로 목울대를 넘기는 기색 뒤에 거친 코숨이 한 차례 흘러나왔다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 입안에 흔적을 넣어 주자 어깨가 뻣뻣하게 굳은 채 목울대가 움직였다. 입술을 꽉 깨문 채 분을 삭이는 기색이 역력했다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "when": "not game.night_visit_awake",
          "text": "입가의 흔적을 검지로 모아 {girl.name}의 벌어진 입술 사이 혀 위에 조용히 올려 두었다. 잠결에 목울대가 한 차례 부드럽게 움직였다."
        },
        {
          "id": "desk",
          "when": "not game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상에 엎드린 {girl.name}의 입술을 살짝 벌려 혀 위에 흔적을 묻혀 두고 손을 거두었다."
        },
        {
          "id": "a1",
          "when": "game.night_visit_awake",
          "priority": 2,
          "text": "검지로 혀 위에 얹어 주자 {girl.name}의 표정은 흔들리지 않았다. 잠시 입안에 머금고 있더니 소리 없이 삼켜 냈다. 그 차분한 얼굴이 오히려 묘한 여운을 남겼다."
        },
        {
          "id": "adesk",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting'",
          "priority": 3,
          "text": "입안 혀 위에 흔적을 올려놓는 동안에도 호흡은 고르게 이어졌다. 목울대가 한 번 부드럽게 오르내린 뒤 다시 정적이 찾아왔다."
        },
        {
          "id": "a2",
          "when": "game.night_visit_awake and game.night_visit_post_n >= 2",
          "priority": 4,
          "text": "이번엔 검지를 입안에 넣자 따뜻한 혀가 손끝을 부드럽게 스쳤다. 고요한 얼굴 그대로 끝내 삼켜 내는 모습을 한참 내려다보았다."
        },
        {
          "id": "adesk2",
          "when": "game.night_visit_awake and game.night_visit_pose == 'sitting' and game.night_visit_post_n >= 2",
          "priority": 5,
          "text": "이어서 혀 위에 흔적을 남기고 손가락을 빼자, 책상 위 손끝이 아주 작게 오므라들었다."
        }
      ]
    },
    "night_visit.post.label.forehead": {
      "default": [
        {
          "id": "v1",
          "text": "이마에 펴 바른다"
        }
      ]
    },
    "night_visit.post.label.lips": {
      "default": [
        {
          "id": "v1",
          "text": "입술에 문질러 바른다"
        }
      ]
    },
    "night_visit.post.label.hairwipe": {
      "default": [
        {
          "id": "v1",
          "text": "머리카락에 손을 닦는다"
        }
      ]
    },
    "night_visit.post.label.breasts": {
      "default": [
        {
          "id": "v1",
          "text": "가슴에 펴 바른다"
        }
      ]
    },
    "night_visit.post.label.stomach": {
      "default": [
        {
          "id": "v1",
          "text": "배에 펴 바른다"
        }
      ]
    },
    "night_visit.post.label.back": {
      "default": [
        {
          "id": "v1",
          "text": "등허리에 펴 바른다"
        }
      ]
    },
    "night_visit.post.label.thighs": {
      "default": [
        {
          "id": "v1",
          "text": "허벅지 안쪽에 펴 바른다"
        }
      ]
    },
    "night_visit.post.label.ass": {
      "default": [
        {
          "id": "v1",
          "text": "엉덩이에 펴 바른다"
        }
      ]
    },
    "night_visit.post.label.push": {
      "default": [
        {
          "id": "v1",
          "text": "안으로 살짝 밀어 넣는다"
        }
      ]
    },
    "night_visit.post.label.press": {
      "default": [
        {
          "id": "v1",
          "text": "속옷 위로 눌러 문지른다"
        }
      ]
    },
    "night_visit.post.label.grip": {
      "default": [
        {
          "id": "v1",
          "text": "손바닥에 발라 주먹을 쥐여 준다"
        }
      ]
    },
    "night_visit.post.label.fingertip": {
      "default": [
        {
          "id": "v1",
          "text": "젖은 손가락을 입술에 대어 준다"
        }
      ]
    },
    "night_visit.post.label.toes": {
      "default": [
        {
          "id": "v1",
          "text": "발가락 사이에 펴 바른다"
        }
      ]
    },
    "night_visit.post.label.mouth": {
      "default": [
        {
          "id": "v1",
          "text": "입가의 것을 입안에 넣어 준다"
        }
      ]
    },
    "night_visit.post.label.leave": {
      "default": [
        {
          "id": "v1",
          "text": "정리하고 방을 나온다"
        }
      ]
    },
    "night_visit.post.reason.top": {
      "default": [
        {
          "id": "v1",
          "text": "윗옷에 가려져 있다"
        }
      ]
    },
    "night_visit.post.reason.bottom": {
      "default": [
        {
          "id": "v1",
          "text": "바지와 속옷에 가려져 있다"
        }
      ]
    },
    "night_visit.morning.quiet": {
      "gentle": [
        {
          "id": "climax",
          "when": "game.night_visit_climaxes >= 1",
          "priority": 2,
          "text": "아침 햇살이 거실 창으로 길게 들어왔다. 식탁에 앉은 {girl.name|은} 컵을 두 손으로 감싼 채 멍하니 창밖을 바라보았다.\n\"{>girl}…오빠, 저 어젯밤에 이상한 꿈을 꾼 것 같아요. 자고 일어났는데도 몸이 괜히 나른하고…\"\n목덜미를 살짝 쓸어내리며 뺨을 붉히는 모습에, 나는 아무 말 없이 따뜻한 차를 한 잔 더 따라 주었다."
        },
        {
          "id": "v1",
          "fallback": true,
          "text": "아침 식탁에 마주 앉자 {girl.name|이} 작게 하품을 하며 눈가를 비볐다.\n\"{>girl}어젯밤에 깊게 잤나 봐요. 깨지도 않았는데 아침에 일어나니까 괜히 열이 좀 나는 것 같기도 하고…\"\n아무것도 모른 채 웃으며 국그릇을 챙기는 얼굴을 보며, 나는 조용히 젓가락을 들었다."
        }
      ],
      "proud": [
        {
          "id": "climax",
          "when": "game.night_visit_climaxes >= 1",
          "priority": 2,
          "text": "아침에 방에서 나온 {girl.name|은} 평소보다 한참이나 늦게 식탁에 앉았다. 물잔을 들던 손끝이 미세하게 주춤하더니, 미간을 살짝 찌푸렸다.\n\"{>girl}…뭐야, 방이 더웠나. 자고 일어났는데 왜 이렇게 몸이 찌뿌둥하고 이상하지…\"\n혼잣말처럼 중얼거리며 빨래 바구니 쪽을 슬쩍 흘겨보는 시선을 뒤로하고, 나는 태연히 토스트를 접시에 옮겼다."
        },
        {
          "id": "v1",
          "fallback": true,
          "text": "거실로 나온 {girl.name|이} 소매를 걷으며 의자에 털썩 앉았다.\n\"{>girl}어제 보일러를 너무 높였나 봐요. 자다가 꿈도 뒤숭숭하게 꾸고… 오빠는 잘 잤어요?\"\n별일 아니라는 듯 물어 오는 목소리에, 나는 짧게 고개만 끄덕였다."
        }
      ],
      "aloof": [
        {
          "id": "climax",
          "when": "game.night_visit_climaxes >= 1",
          "priority": 2,
          "text": "아침 거실은 평소처럼 조용했다. 물을 마시던 {girl.name|이} 잠시 컵을 내려놓고, 제 손목과 쇄골께를 가만히 내려다보았다.\n\"{>girl}…이상하네. 어젯밤에 깨어 있었던 것도 아닌데.\"\n낮게 중얼거린 말이 공기 중에 흩어졌다. 나를 향한 시선은 잠깐 스쳤을 뿐, 더 묻지는 않았다."
        },
        {
          "id": "v1",
          "fallback": true,
          "text": "아침 준비를 마친 {girl.name|이} 식탁 맞은편에 조용히 앉았다.\n\"{>girl}어젯밤에 꽤 깊게 잠들었나 봐요. 알람도 한 번에 못 들었네.\"\n평소와 다름없는 차분한 목소리였다. 그저 뺨 끝에 남아 있는 옅은 홍조만 아침 햇살 아래 유독 눈에 띄었다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "아침 햇살이 거실에 번졌다. 식탁에 마주 앉은 {girl.name|은} 간밤에 무슨 일이 있었는지 모른 채, 그저 몸이 조금 나른하다며 고개를 갸웃했다."
        }
      ]
    },
    "night_visit.morning.awake": {
      "gentle": [
        {
          "id": "climax2",
          "when": "game.night_visit_climaxes >= 2",
          "priority": 3,
          "text": "거실로 나온 {girl.name|은} 나를 보자마자 발걸음을 멈추고 얼굴이 확 붉어졌다. 식탁 쪽으로 다가오지도 못한 채 소매 끝만 꼭 쥐었다.\n\"{>girl}…저, 저 잠깐 세수 좀 다시 하고 올게요…!\"\n말을 채 끝내기도 전에 고개를 푹 숙이고 서둘러 화장실 쪽으로 자리를 피해 버렸다. 닫힌 문 너머로 한동안 나오지 않는 기척만 남아 있었다."
        },
        {
          "id": "climax1",
          "when": "game.night_visit_climaxes == 1",
          "priority": 2,
          "text": "아침에 거실로 나온 {girl.name|은} 평소보다 한참이나 조용했다. 물을 따르다 내 손등과 스치자 흠칫 어깨를 떨더니, 금세 귀끝까지 붉어졌다.\n\"{>girl}…아, 아무것도 아니에요. 그냥… 아직 잠이 덜 깼나 봐요…\"\n입술을 살짝 깨문 채 컵만 꼭 쥐고 있는 손끝에 간밤의 열기가 그대로 남아 있었다."
        },
        {
          "id": "v1",
          "fallback": true,
          "text": "아침 식탁을 차리는 동안 {girl.name|은} 내 눈을 제대로 마주치지 못했다. 반찬 그릇을 건네다 손끝이 스치자 어깨가 작게 움찔했다.\n\"{>girl}아, 죄송해요… 오빠, 어젯밤에 잘 주무셨어요?\"\n아무 일도 없었던 척 묻는 목소리 끝이 살짝 떨렸다. 귀끝까지 붉어진 채 고개를 숙이는 모습에, 그 밤의 비밀이 둘 사이에 고요히 남았다."
        }
      ],
      "proud": [
        {
          "id": "climax2",
          "when": "game.night_visit_climaxes >= 2",
          "priority": 3,
          "text": "방에서 나온 {girl.name|은} 식탁에 앉으려다 나와 눈이 마주치자마자 귀끝까지 새빨개졌다. 물컵을 내려놓는 손길이 어색하게 헛돌았다.\n\"{>girl}…아, 챙길 거 까먹었다! 오빠 먼저 먹어요!\"\n핑계처럼 말을 던지더니 뒤도 돌아보지 않고 서둘러 방 안으로 들어가 문을 닫아 버렸다."
        },
        {
          "id": "climax1",
          "when": "game.night_visit_climaxes == 1",
          "priority": 2,
          "text": "거실로 나온 {girl.name|은} 내 쪽을 힐끗 보더니 곧장 시선을 피했다. 식기를 놓는 손길이 유난히 서툴렀다.\n\"{>girl}…뭐예요, 왜 웃어요. 나 아무렇지도 않거든요.\"\n퉁명스레 쏘아붙이면서도 붉어진 목덜미를 손등으로 슬쩍 가렸다. 모른 척하기로 한 약속을 애써 지키려는 기색이 역력했다."
        },
        {
          "id": "v1",
          "fallback": true,
          "text": "방에서 나온 {girl.name|은} 평소보다 유난히 바쁜 척하며 물컵을 내려놓았다. 눈이 마주치자마자 시선을 휙 돌리더니, 붉어진 뺨을 손등으로 슬쩍 가렸다.\n\"{>girl}…뭘 그렇게 쳐다봐요. 빨리 먹고 나가야죠.\"\n퉁명스러운 말투와 달리, 내 몫의 컵을 먼저 챙겨 놓은 손길은 어쩐지 평소보다 조심스러웠다."
        }
      ],
      "aloof": [
        {
          "id": "climax2",
          "when": "game.night_visit_climaxes >= 2",
          "priority": 3,
          "text": "아침 거실에 나온 {girl.name|은} 평소처럼 자리에 앉으려다 내 시선과 마주치자 귓불까지 열이 확 올랐다. 애써 태연한 표정을 유지하려 했지만 시선이 갈 곳을 잃었다.\n\"{>girl}…먼저 준비할 게 있어서요. 아침은 나중에 먹을게요.\"\n짧게 말한 뒤 고개를 돌린 채 서둘러 방으로 돌아가 버렸다. 평소답지 않게 빠른 발걸음이었다."
        },
        {
          "id": "climax1",
          "when": "game.night_visit_climaxes == 1",
          "priority": 2,
          "text": "거실로 나온 {girl.name|은} 겉으로는 평소와 다름없었다. 다만 내 옆을 지나치며 컵을 내려놓을 때, 손끝이 닿은 자리에서 아주 작게 숨을 삼켰다.\n\"{>girl}…별일 없었어요. 그냥, 아침 공기가 좀 차네요.\"\n창밖으로 시선을 돌린 옆얼굴의 귓불이 유독 붉게 물들어 있었다."
        },
        {
          "id": "v1",
          "fallback": true,
          "text": "식탁 맞은편에 앉은 {girl.name|은} 겉으로는 평소와 다름없었다. 다만 찻잔을 드는 손끝이 아주 조금 느렸고, 내 쪽을 바라보는 시선이 평소보다 반 박자 길게 머물렀다.\n\"{>girl}…오빠. 오늘도 늦어요?\"\n낮게 던진 물음 뒤로, 입술 끝이 아주 희미하게 눌렸다 풀렸다. 모른 척하기로 한 밤은 아침에도 그대로 이어지고 있었다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "아침 식탁에 마주 앉았지만 {girl.name|은} 아무 말도 꺼내지 않았다. 그저 눈이 마주칠 때마다 붉어진 뺨을 숙이며 조용히 숨을 골랐다."
        }
      ]
    },
    "night_visit.morning.woke": {
      "gentle": [
        {
          "id": "v1",
          "text": "아침에 거실로 나온 {girl.name|은} 방문 앞에서 잠시 멈칫하더니, 고개를 숙인 채 식탁 쪽으로 걸어왔다.\n\"{>girl}…오빠, 아침 드세요. 어젯밤 일은… 그냥, 저도 잘 모르겠어요…\"\n목소리는 작았지만 내 곁을 피하지는 않았다. 컵을 내려놓는 손끝이 닿았다 떨어질 때, 붉어진 눈가가 잠깐 나를 올려다보았다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "text": "아침 거실에 나선 {girl.name|은} 한참 동안 입술만 깨물다 내 앞에 식기를 탁 내려놓았다.\n\"{>girl}…진짜, 오빠도 참. 할 말 있으면 낮에 하든가…\"\n귀끝까지 빨개진 채 투덜거렸지만, 어젯밤 일을 추궁하거나 화를 내지는 않았다. 시선을 피하면서도 식탁 맞은편 자리는 그대로 지켰다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "text": "거실 창가에 서 있던 {girl.name|이} 내 발소리에 천천히 돌아섰다. 잠깐의 침묵 끝에, 평소보다 조금 낮은 목소리가 흘렀다.\n\"{>girl}…다음엔 그렇게 몰래 들어오지 마요. 깨어 있으면, 더 어색하니까.\"\n그 말만 남기고 식탁에 앉는 옆얼굴에 옅은 홍조가 남아 있었다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "아침 거실에 묘한 어색함이 감돌았다. {girl.name|은} 붉어진 얼굴로 시선을 피하면서도, 평소처럼 식탁 맞은편에 앉아 아침을 함께했다."
        }
      ]
    },
    "night_visit.morning.woke_cold": {
      "gentle": [
        {
          "id": "v1",
          "text": "아침에 거실로 나가자 현관 쪽에서 신발 신는 소리가 먼저 들렸다. {girl.name|은} 식탁에 앉지도 않은 채 가방 끈만 꼭 쥐고 있었다.\n\"{>girl}…저, 먼저 나갈게요.\"\n끝내 이쪽을 한 번도 돌아보지 않고 문이 닫혔다. 비어 있는 식탁 위에 찬 공기만 남았다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "text": "방에서 나온 {girl.name|은} 나를 보자마자 발걸음을 멈추고 차갑게 시선을 돌렸다.\n\"{>girl}아침 안 먹어요. 먼저 나갑니다.\"\n짧은 말만 남긴 채 현관문이 단호하게 닫혔다. 간밤의 균열이 아침 공기 속에 선명하게 남아 있었다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "text": "거실에는 이미 가방을 챙긴 {girl.name|이} 서 있었다. 눈이 마주쳤지만 아무런 감정도 실리지 않은 차가운 시선뿐이었다.\n\"{>girl}…다녀오겠습니다.\"\n형식적인 인사만 남기고 문이 닫혔다. 집 안이 유난히 적막했다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "아침 거실은 얼어붙은 듯 차가웠다. {girl.name|은} 한마디도 더 섞지 않은 채 서둘러 현관을 나섰다."
        }
      ]
    },
    "night_visit.morning.tease": {
      "gentle": [
        {
          "id": "v1",
          "text": "아침 식탁에 앉은 {girl.name|이} 따뜻한 컵을 만지작거리다 슬쩍 내 눈치를 살폈다.\n\"{>girl}…오빠, 요즘 많이 피곤하세요? 요 며칠 계속 일찍 주무시는 것 같아서…\"\n별뜻 없는 안부처럼 물었지만, 말을 끝내고 귀끝이 희미하게 붉어지며 시선을 아래로 떨구었다."
        }
      ],
      "proud": [
        {
          "id": "v1",
          "text": "아침에 거실로 나온 {girl.name|이} 물잔을 내려놓으며 내 쪽을 곁눈질했다.\n\"{>girl}…뭐야, 요 며칠은 엄청 일찍 자네요? 밤에 복도에서 발소리도 하나 안 들리던데.\"\n짐짓 아무렇지 않은 척 툭 던지고는, 대답을 기다리듯 입술을 살짝 깨물었다."
        }
      ],
      "aloof": [
        {
          "id": "v1",
          "text": "식탁 맞은편에서 차를 마시던 {girl.name|이} 컵을 내려놓으며 조용히 나를 바라보았다.\n\"{>girl}…요 며칠 밤엔 방 불이 켜져 있었는데도 아무도 안 오더군요.\"\n낮고 담담한 목소리였다. 그저 내 반응을 살피듯 머문 시선이 평소보다 한참이나 길었다."
        }
      ],
      "default": [
        {
          "id": "v1",
          "text": "아침 식탁에서 {girl.name|이} 슬쩍 내 쪽을 바라보며, 요즘 밤에 일찍 자는 것 같다며 조용히 말을 건넸다."
        }
      ]
    },
    "night_visit.ask": {
      "default": [
        {
          "id": "v1",
          "text": "자정을 넘겨 물 한 잔을 마시고 나오다 발걸음이 멎었다. {girl.name} 방 문지방 아래로 주황빛 띠가 길게 누워 있었다. 귀를 대 보아도 책장 넘기는 소리조차 들리지 않는다. 불을 켠 채 잠이 든 모양이었다."
        }
      ]
    },
    "night_visit.enter": {
      "default": [
        {
          "id": "v1",
          "text": "조심스럽게 문을 연다"
        }
      ]
    },
    "night_visit.pass": {
      "default": [
        {
          "id": "v1",
          "text": "괜히 잠을 깨울까 봐 내 방으로 돌아간다"
        }
      ]
    },
    "night_visit.inside": {
      "default": [
        {
          "id": "v1",
          "text": "경첩이 울지 않게 손목에 힘을 빼고 문을 밀었다. 안쪽 공기는 복도보다 몇 도는 더 따뜻했다. {girl.name|은} 벽을 등지고 모로 누운 채 턱 밑까지 이불을 끌어안고 있었다. 스탠드 갓 아래로 떨어진 빛이 감긴 눈매와 콧등에 얇게 고였다. 불을 끄려고 내민 손이 침대 머리맡에서 그대로 멈췄다."
        },
        {
          "id": "supine",
          "when": "sleep_pose(girl) == 'supine'",
          "priority": 1,
          "text": "문틈으로 몸을 들이자 옅은 섬유유연제 냄새가 먼저 닿았다. {girl.name|은} 천장을 향해 반듯하게 누워 팔 하나를 이마 옆으로 던져 둔 채 깊이 빠져 있었다. 숨이 들어갔다 나올 때마다 쇄골 아래 잠옷 천이 느리게 접혔다 펴졌다. 스위치에 닿을 뻔한 손가락을 도로 접었다."
        },
        {
          "id": "prone",
          "when": "sleep_pose(girl) == 'prone'",
          "priority": 1,
          "text": "안으로 들어서자 침대 한가운데 엎드린 뒷모습이 보였다. 베개를 양팔로 껴안고 고개만 옆으로 돌린 채였다. 차고 넘긴 이불은 무릎 아래에 뭉쳐 있었고, 헐렁한 잠옷 바지 끝으로 드러난 발목 하나가 매트리스 가장자리에 아슬하게 걸쳐 있었다. 불을 끄려던 생각은 거기서 끊겼다."
        },
        {
          "id": "desk",
          "when": "sleep_pose(girl) == 'sitting'",
          "priority": 1,
          "text": "침대가 비어 있어 고개를 돌렸다. 책상 앞 의자에 앉은 {girl.name|이} 펼쳐 둔 공책 위로 양팔을 포개고 엎드려 있었다. 스탠드 불빛이 정수리와 목덜미에 바로 쏟아지고 있었고, 책상 모서리에는 뚜껑이 열린 형광펜이 굴러가다 멈춰 있었다. 깨워야 하는데, 발이 먼저 의자 쪽으로 옮겨졌다."
        },
        {
          "id": "g_v1",
          "when": "heroine.heroine_type == 'gentle'",
          "priority": 2,
          "text": "문을 열자 달큰한 바디워시 냄새가 먼저 스쳤다. {girl.name|은} 이불 끝을 두 손으로 턱 밑까지 꼭 끌어안고 모로 누워 있었다. 입술이 아주 살짝 벌어진 채 순하게 잠든 얼굴에 스탠드 빛이 고여 있었다. 불을 끄려던 손이 허공에서 멈췄다."
        },
        {
          "id": "g_supine",
          "when": "sleep_pose(girl) == 'supine' and heroine.heroine_type == 'gentle'",
          "priority": 3,
          "text": "천장을 보고 누운 {girl.name|은} 두 손을 배 위에 가지런히 모은 채 깊이 잠들어 있었다. 베개 위로 흩어진 머리카락 사이로 붉은 귓불이 비쳤다. 스위치를 찾던 손가락이 그대로 접혔다."
        },
        {
          "id": "g_prone",
          "when": "sleep_pose(girl) == 'prone' and heroine.heroine_type == 'gentle'",
          "priority": 3,
          "text": "베개를 품에 꼭 끌어안고 엎드려 잠든 {girl.name|이} 보였다. 이불은 허리 아래로 밀려 있었고, 잠옷 바지 끝으로 나온 작은 발이 조용히 포개져 있었다. 스탠드를 끄려던 발걸음이 침대 곁에 묶였다."
        },
        {
          "id": "g_desk",
          "when": "sleep_pose(girl) == 'sitting' and heroine.heroine_type == 'gentle'",
          "priority": 3,
          "text": "책상 앞에 앉아 두 팔에 뺨을 묻고 잠든 {girl.name|이} 눈에 들어왔다. 펼쳐 둔 공책 귀퉁이에 반듯한 필기가 멈춰 있었다. 깨워서 침대로 옮겨야 하는데, 시선이 먼저 목덜미에 닿았다."
        },
        {
          "id": "p_v1",
          "when": "heroine.heroine_type == 'proud'",
          "priority": 2,
          "text": "안으로 들어서니 이불을 반쯤 걷어찬 채 모로 누운 {girl.name|이} 보였다. 낮에는 늘 날이 서 있던 눈매가 잠결엔 무방비하게 풀려 있었다. 이불 밖으로 드러난 어깨선 위로 스탠드 빛이 떨어졌다. 불만 끄고 나가려던 발이 멈췄다."
        },
        {
          "id": "p_supine",
          "when": "sleep_pose(girl) == 'supine' and heroine.heroine_type == 'proud'",
          "priority": 3,
          "text": "{girl.name|은} 팔 하나를 이마 위로 던져 둔 채 천장을 향해 대자로 누워 있었다. 잠들어서도 미간에 아주 옅은 힘이 남아 있는 게 제 성격 그대로였다. 스위치로 향하던 손이 침대 쪽으로 틀어졌다."
        },
        {
          "id": "p_prone",
          "when": "sleep_pose(girl) == 'prone' and heroine.heroine_type == 'proud'",
          "priority": 3,
          "text": "베개를 팔로 짓누르듯 껴안고 엎드려 잠든 {girl.name|이} 보였다. 이불은 발치에 구겨져 있었고, 한쪽 다리가 매트리스 밖으로 아슬하게 빠져 있었다. 불을 끄려던 손이 허공에서 굳었다."
        },
        {
          "id": "p_desk",
          "when": "sleep_pose(girl) == 'sitting' and heroine.heroine_type == 'proud'",
          "priority": 3,
          "text": "책상 위에 팔을 베고 엎드린 {girl.name} 옆으로 볼펜이 굴러가다 멈춰 있었다. 잠든 얼굴마저 어딘지 뾰로통해 보이는 게 평소와 똑같았다. 깨워야 하는데 발이 먼저 의자 뒤로 옮겨졌다."
        },
        {
          "id": "a_v1",
          "when": "heroine.heroine_type == 'aloof'",
          "priority": 2,
          "text": "문을 밀자 방 안은 낮과 다름없이 정돈되어 있었다. {girl.name|은} 이불을 어깨선에 맞춰 반듯하게 덮고 모로 누워 있었다. 흐트러짐 없이 고른 숨소리만 스탠드 빛 아래 낮게 깔려 있었다. 스위치를 누르려던 손가락이 멈췄다."
        },
        {
          "id": "a_supine",
          "when": "sleep_pose(girl) == 'supine' and heroine.heroine_type == 'aloof'",
          "priority": 3,
          "text": "천장을 향해 반듯하게 누운 {girl.name|은} 잠든 채로도 자세가 흐트러지지 않았다. 가지런히 내려놓은 두 손과 고요한 얼굴 위로 노란 불빛이 얇게 내려앉았다. 불을 끄려던 생각이 거기서 끊겼다."
        },
        {
          "id": "a_prone",
          "when": "sleep_pose(girl) == 'prone' and heroine.heroine_type == 'aloof'",
          "priority": 3,
          "text": "늘 단정하던 {girl.name|이} 의외로 베개에 뺨을 묻고 엎드려 깊이 잠들어 있었다. 허리까지 내려간 이불 아래로 곧은 다리선이 스탠드 빛을 받고 있었다. 스위치를 찾던 시선이 그쪽에 붙박였다."
        },
        {
          "id": "a_desk",
          "when": "sleep_pose(girl) == 'sitting' and heroine.heroine_type == 'aloof'",
          "priority": 3,
          "text": "책상 위 물건들이 각을 맞춰 놓인 가운데, {girl.name|이} 팔을 포개고 엎드려 잠들어 있었다. 고요하게 감긴 눈매와 드러난 흰 목덜미 위로 스탠드 빛이 쏟아졌다. 발걸음이 조용히 의자 뒤로 향했다."
        },
        {
          "id": "g_waiting",
          "when": "game.night_visit_mood == 'waiting' and heroine.heroine_type == 'gentle'",
          "priority": 5,
          "text": "문을 열자 방 안 공기가 평소보다 한결 더웠다. {girl.name|은} 눈을 꼭 감고 있었지만, 문소리가 나자마자 감긴 속눈썹이 파르르 떨렸다. 턱 밑까지 끌어올린 이불 자락 너머로, 잠옷 윗옷의 단추가 풀려 벌어진 쇄골과 가슴골이 어렴풋이 비쳤다. 잠든 척하며 기다리고 있었다는 걸 모를 수가 없었다."
        },
        {
          "id": "p_waiting",
          "when": "game.night_visit_mood == 'waiting' and heroine.heroine_type == 'proud'",
          "priority": 5,
          "text": "문틈으로 들어서자마자 숨을 멈추는 기척이 느껴졌다. {girl.name|은} 보란 듯이 눈을 질끈 감고 있었지만, 붉게 달아오른 귓불과 너무 규칙적으로 꾸민 숨결이 오히려 모든 걸 드러내고 있었다. 헐렁하게 덮인 이불 위로 단추가 전부 풀린 잠옷 깃 사이로 흰 가슴 윤곽이 슬쩍 보였다."
        },
        {
          "id": "a_waiting",
          "when": "game.night_visit_mood == 'waiting' and heroine.heroine_type == 'aloof'",
          "priority": 5,
          "text": "경첩 소리가 멎자마자 침대 위의 숨소리가 반 박자 늦게 이어졌다. {girl.name|은} 평소처럼 반듯하게 누워 눈을 감고 있었지만, 가슴 위로 덮인 이불 끝을 쥔 손가락에 희미한 힘이 들어가 있었다. 목 아래 잠옷 단추는 이미 풀어 둔 채, 그저 아무 말 없이 나를 기다리고 있었다."
        },
        {
          "id": "v_waiting",
          "when": "game.night_visit_mood == 'waiting'",
          "priority": 4,
          "text": "문을 열자 잠든 척 눈을 감은 {girl.name}의 속눈썹이 미세하게 떨렸다. 턱 아래로 내려온 이불 틈새로 단추가 풀린 잠옷 앞섶이 훤히 벌어져 있었다. 처음부터 깨어 기다리고 있었던 모양이었다."
        },
        {
          "id": "g_longing",
          "when": "game.night_visit_mood == 'longing' and heroine.heroine_type == 'gentle'",
          "priority": 6,
          "text": "며칠 만에 문을 열자 달큰한 열기가 훅 끼쳤다. 이불 속에서 작게 뒤척이던 움직임이 문소리에 딱 멎었다. {girl.name|은} 뺨이 발갛게 달아오른 채 급히 눈을 감았지만, 허벅지 쪽 이불이 흐트러져 있었고 침대 발치에는 벗어 던진 잠옷 바지가 둥글게 뭉쳐 있었다."
        },
        {
          "id": "p_longing",
          "when": "game.night_visit_mood == 'longing' and heroine.heroine_type == 'proud'",
          "priority": 6,
          "text": "며칠간 발길을 끊었던 방 문을 열자마자, 이불 속에서 급히 손을 거두는 바스락 소리가 났다. {girl.name|은} 땀이 밴 이마를 베개에 묻고 눈을 질끈 감았지만, 침대 옆 바닥에 아무렇게나 벗겨진 잠옷 바지와 가쁜 숨결은 감추지 못했다."
        },
        {
          "id": "a_longing",
          "when": "game.night_visit_mood == 'longing' and heroine.heroine_type == 'aloof'",
          "priority": 6,
          "text": "며칠 만에 들어선 방은 유독 고요하면서도 숨 막히게 더웠다. {girl.name|은} 겉으로는 고요히 눈을 감고 있었지만, 발치에 가지런히 개어 둔 잠옷 바지와 이불 아래로 새어 나오는 얕고 빠른 숨소리가 그간 얼마나 애가 탔는지 그대로 말해 주고 있었다."
        },
        {
          "id": "v_longing",
          "when": "game.night_visit_mood == 'longing'",
          "priority": 5,
          "text": "며칠 만에 문을 열자 이불 속의 뒤척임이 뚝 멎었다. 침대 끝에 잠옷 바지가 벗어 던져져 있었고, {girl.name|은} 붉게 달아오른 얼굴로 급히 눈을 감은 채 가쁜 숨을 눌러 참고 있었다."
        },
        {
          "id": "g_both",
          "when": "game.night_visit_mood == 'both' and heroine.heroine_type == 'gentle'",
          "priority": 7,
          "text": "며칠 만에 문을 열자 방 안이 후끈한 체취로 가득했다. {girl.name|은} 문소리에 숨을 삼키며 눈을 꼭 감았지만, 발치에 벗어 둔 잠옷 바지와 이불 밖으로 비치는 풀린 윗옷 깃이 한눈에 들어왔다. 며칠째 기다리다 못해 아예 옷매무새까지 전부 풀어 두고 문소리만 기다리고 있었다."
        },
        {
          "id": "p_both",
          "when": "game.night_visit_mood == 'both' and heroine.heroine_type == 'proud'",
          "priority": 7,
          "text": "며칠간 오지 않던 문을 밀고 들어서자, {girl.name|은} 귀끝까지 새빨개진 채 눈만 질끈 감고 버티고 있었다. 바닥에 벗어 던져진 잠옷 바지 위로 윗옷 단추마저 전부 풀어 헤친 채, 이불 아래서 가쁘게 숨을 고르며 보란 듯이 기다리고 있었다."
        },
        {
          "id": "a_both",
          "when": "game.night_visit_mood == 'both' and heroine.heroine_type == 'aloof'",
          "priority": 7,
          "text": "며칠 만에 방에 들어서자 {girl.name}의 감긴 눈꺼풀이 아주 미세하게 떨렸다. 침대 끝에 잠옷 바지가 벗어 놓여 있었고, 이불 자락 위로 단추가 풀린 윗옷 앞섶이 흐트러져 있었다. 애타던 끝에 아무 말도 하지 않은 채 몸으로 먼저 기다리고 있었다."
        },
        {
          "id": "v_both",
          "when": "game.night_visit_mood == 'both'",
          "priority": 6,
          "text": "며칠 만에 문을 열자 {girl.name|은} 윗옷 단추를 풀고 바지마저 벗어 둔 채, 붉어진 얼굴로 눈을 꼭 감고 가쁜 숨을 고르며 기다리고 있었다."
        }
      ]
    },
    "night_visit.stroke_hair": {
      "default": [
        {
          "id": "v1",
          "text": "이마에 흘러내린 머리카락만 넘겨 준다"
        }
      ]
    },
    "night_visit.lift_blanket": {
      "default": [
        {
          "id": "v1",
          "text": "덮인 이불을 천천히 걷어 본다"
        },
        {
          "id": "desk",
          "when": "sleep_pose(girl) == 'sitting'",
          "priority": 1,
          "text": "의자 등받이 너머로 바짝 다가선다"
        },
        {
          "id": "waiting",
          "when": "game.night_visit_mood == 'waiting'",
          "priority": 2,
          "text": "기다리고 있었다는 걸 알면서 이불을 걷는다"
        },
        {
          "id": "longing",
          "when": "game.night_visit_mood == 'longing'",
          "priority": 3,
          "text": "애타하며 숨을 죽인 이불을 천천히 걷는다"
        },
        {
          "id": "both",
          "when": "game.night_visit_mood == 'both'",
          "priority": 4,
          "text": "이미 준비하고 기다린 이불을 천천히 걷는다"
        }
      ]
    },
    "night_visit.lift": {
      "default": [
        {
          "id": "v1",
          "text": "발바닥이 바닥에 닿는 소리마저 줄여 침대 가에 무릎을 댔다. 이불 끄트머리를 집어 발치 쪽으로 조금씩 밀어 내렸다. 갇혀 있던 따뜻한 체취가 훅 올라오며 어깨와 허리선, 굽힌 두 무릎이 차례로 빛 속에 드러났다. {girl.name|은} 숨 한 번 거칠어지지 않고 그대로였다."
        },
        {
          "id": "supine",
          "when": "sleep_pose(girl) == 'supine'",
          "priority": 1,
          "text": "숨을 참은 채 이불 윗자락을 양손으로 잡아 천천히 내렸다. 얇은 면 잠옷 위로 스탠드 빛이 한 뼘씩 내려앉았다. 가슴과 배, 살짝 벌어진 두 다리까지 훤히 드러났는데도 {girl.name}의 눈꺼풀은 미동도 없었다."
        },
        {
          "id": "prone",
          "when": "sleep_pose(girl) == 'prone'",
          "priority": 1,
          "text": "허벅지께에 걸쳐 있던 이불을 발끝 너머로 조용히 접어 내렸다. 엎드린 자세 탓에 윗옷 밑단이 한 뼘쯤 말려 올라가 허리 맨살이 좁게 비쳤다. 그 아래로 둥근 엉덩이 윤곽이 가감 없이 드러났다."
        },
        {
          "id": "desk",
          "when": "sleep_pose(girl) == 'sitting'",
          "priority": 1,
          "text": "바퀴 달린 의자가 굴러가지 않게 발끝으로 다리를 고정했다. 굴러떨어질 것 같던 형광펜을 집어 필통 옆에 세워 두고, 의자 뒤로 바짝 몸을 붙였다. 바로 아래에서 {girl.name}의 느린 숨소리가 목덜미를 스쳐 올라왔다."
        },
        {
          "id": "waiting",
          "when": "game.night_visit_mood == 'waiting'",
          "priority": 4,
          "text": "이불을 천천히 끌어내리자 갇혀 있던 따뜻한 체취가 먼저 올라왔다. 잠옷 윗옷은 단추가 전부 풀려 양옆으로 벌어져 있었고, 그 사이로 붉어진 가슴과 솟은 유두가 스탠드 빛을 그대로 받고 있었다. {girl.name|은} 눈을 꼭 감은 채 가늘게 숨을 삼켰다."
        },
        {
          "id": "longing",
          "when": "game.night_visit_mood == 'longing'",
          "priority": 5,
          "text": "이불을 발치로 밀어 내리자 달아오른 열기가 훅 번졌다. 잠옷 바지는 이미 벗어 던진 상태였고, 얇은 속옷 한 장만 걸친 하반신이 그대로 드러났다. 젖어 어두워진 천 아래로 두 허벅지가 미세하게 떨리고 있었다."
        },
        {
          "id": "both",
          "when": "game.night_visit_mood == 'both'",
          "priority": 6,
          "text": "이불을 천천히 걷어 내자 뜨거운 숨결과 체취가 한꺼번에 밀려 나왔다. 단추가 풀린 잠옷 윗옷 사이로 가슴이 훤히 드러나 있었고, 바지도 벗은 채 촉촉하게 젖은 속옷만 걸치고 있었다. {girl.name|은} 입술을 살짝 깨문 채 눈을 꼭 감고 내 손길을 기다렸다."
        }
      ]
    },
    "night_visit.pull": {
      "default": [
        {
          "id": "a1",
          "when": "not her.asleep",
          "priority": 2,
          "text": "입술 사이에서 천천히 빼내자 {her.name}의 입이 곧바로 다물어졌다. 어둠 속에서 목울대가 한 차례 크게 움직이는 게 보였다."
        },
        {
          "id": "v1",
          "text": "벌어진 입술 사이에서 조심스레 끝을 빼냈다. 침과 섞인 투명한 실이 입술과 내 사이에 가늘게 이어졌다가 툭 끊어졌다."
        },
        {
          "id": "v2",
          "text": "천천히 빼낸 뒤, 엄지손가락으로 {her.name}의 입꼬리에 고인 침을 조용히 닦아 주었다."
        }
      ]
    },
    "night_visit.turn.supine": {
      "default": [
        {
          "id": "v1",
          "text": "{her.name}의 어깨와 골반 아래에 손을 넣어 천장을 보도록 천천히 바로 눕혔다. 숨결이 잠깐 끊겼다가 이내 고르게 이어졌다."
        },
        {
          "id": "desk",
          "when": "game.night_visit_pose == 'sitting'",
          "priority": 1,
          "text": "책상에 엎드려 있던 {her.name}의 무릎 아래와 등을 받쳐 조심스레 안아 올렸다. 침대 위에 바로 눕히자 고개가 베개 속으로 힘없이 파묻혔다."
        }
      ]
    },
    "night_visit.turn.side": {
      "default": [
        {
          "id": "v1",
          "text": "{her.name}의 등과 무릎을 받쳐 모로 돌아눕게 했다. 한 팔이 베개 밑으로 자연스럽게 미끄러져 들어갔다."
        }
      ]
    },
    "night_visit.turn.prone": {
      "default": [
        {
          "id": "v1",
          "text": "어깨를 천천히 밀어 {her.name|을} 엎드리게 했다. 숨 쉴 틈이 생기도록 고개를 옆으로 돌려 주자 곧 고른 숨소리가 돌아왔다."
        }
      ]
    },
    "night_visit.reason.breasts": {
      "default": [
        {
          "id": "v1",
          "text": "윗옷을 먼저 걷어 가슴을 드러내야 한다"
        }
      ]
    },
    "night_visit.reason.hair_short": {
      "default": [
        {
          "id": "v1",
          "text": "머리카락이 짧아 감을 수 없다"
        }
      ]
    },
    "night_visit.reason.sitting": {
      "default": [
        {
          "id": "v1",
          "text": "책상에 엎드린 자세에서는 할 수 없다"
        }
      ]
    },
    "night_visit.undress.top_show": {
      "default": [
        {
          "id": "a1",
          "when": "not her.asleep",
          "priority": 2,
          "text": "잠옷 단추를 하나씩 풀 때마다 {her.name}의 가슴이 얕게 들썩였다. 옷깃이 벌어지는 소리가 유난히 크게 울렸는데도 눈은 감긴 채였다."
        },
        {
          "id": "v1",
          "text": "잠옷 윗도리 단추를 맨 위부터 조심스레 풀었다. 얇은 면이 양옆으로 갈라지며 쇄골과 속옷 윤곽이 빛 속에 드러났다."
        }
      ]
    },
    "night_visit.undress.top_raise": {
      "default": [
        {
          "id": "a1",
          "when": "not her.asleep",
          "priority": 2,
          "text": "윗도리 밑단을 잡고 끌어올리자 {her.name}의 배에 순간 힘이 들어갔다. 맨살에 찬 공기가 닿는데도 팔은 움직이지 않았다."
        },
        {
          "id": "v1",
          "text": "잠옷 윗도리 밑단을 집어 가슴 위까지 천천히 말아 올렸다. 스탠드 빛이 드러난 배와 허리선에 내려앉았다."
        }
      ]
    },
    "night_visit.undress.top_lift": {
      "default": [
        {
          "id": "a1",
          "when": "not her.asleep",
          "priority": 2,
          "text": "속옷 아랫단을 위로 밀어 올리자 {her.name}의 숨이 한 박자 뚝 끊겼다. 드러난 가슴이 빠른 박동에 맞춰 미세하게 떨렸다."
        },
        {
          "id": "v1",
          "text": "속옷 아랫단을 손가락으로 걸어 위로 부드럽게 밀어 올렸다. 눌려 있던 하얀 가슴이 스탠드 불빛 아래 고스란히 드러났다."
        }
      ]
    },
    "night_visit.undress.bottom_show": {
      "default": [
        {
          "id": "a1",
          "when": "not her.asleep",
          "priority": 2,
          "text": "바지 허리춤을 끌어내리자 {her.name}의 허벅지가 뻣뻣하게 굳었다. 엉덩이를 아주 미세하게 들썩였을 뿐 끝내 눈을 뜨지 않았다."
        },
        {
          "id": "v1",
          "text": "잠옷 바지 고무줄을 양옆에서 잡고 무릎 아래까지 천천히 내렸다. 매끄러운 허벅지와 얇은 속옷이 모습을 드러냈다."
        }
      ]
    },
    "night_visit.undress.bottom_aside": {
      "default": [
        {
          "id": "a1",
          "when": "not her.asleep",
          "priority": 2,
          "text": "속옷 가랑이를 옆으로 젖히는 순간 {her.name}의 허벅지가 작게 움찔했다. 서늘한 공기가 닿았는데도 잠든 척을 풀지 않았다."
        },
        {
          "id": "v1",
          "text": "얇은 속옷의 한쪽 끝을 손가락으로 걸어 옆으로 조심스레 젖혀 놓았다. 감춰져 있던 부드러운 살결이 그대로 드러났다."
        }
      ]
    },
    "night_visit.undress.default": {
      "default": [
        {
          "id": "a1",
          "when": "not her.asleep",
          "priority": 2,
          "text": "걸치고 있던 옷을 조심스레 벗겨 내자 {her.name}의 어깨가 미세하게 떨렸다. 깨어 있으면서도 내 손길을 막지 않았다."
        },
        {
          "id": "v1",
          "text": "천이 쓸리는 소리마저 줄여 천천히 옷자락을 걷어 벗겨 냈다. {her.name|은} 여전히 고른 숨을 내쉬며 잠들어 있었다."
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
          "night_visit"
        ]
      }
    },
    {
      "target": "lines.sex.climax.him",
      "append": {
        "default": [
          {
            "id": "nv_choice_breasts",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'breasts' and (sex_act(him) == 'sleep_kiss' or sex_act(him) == 'sleep_touch' or sex_act(him) == 'sleep_solo' or sex_act(him) == 'sleep_hair' or sex_act(him) == 'sleep_mouth')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 가슴에 흔적이 남았다."
          },
          {
            "id": "nv_choice_hands",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'hands' and (sex_act(him) == 'sleep_kiss' or sex_act(him) == 'sleep_touch' or sex_act(him) == 'sleep_finger' or sex_act(him) == 'sleep_lick' or sex_act(him) == 'sleep_hair' or sex_act(him) == 'sleep_feet')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 손에 흔적이 남았다."
          },
          {
            "id": "nv_choice_stomach",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'stomach' and (sex_act(him) == 'sleep_nipple' or sex_act(him) == 'sleep_finger' or sex_act(him) == 'sleep_lick' or sex_act(him) == 'sleep_solo' or sex_act(him) == 'sleep_hand')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 배에 흔적이 남았다."
          },
          {
            "id": "nv_choice_face",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'face' and (sex_act(him) == 'sleep_nipple' or sex_act(him) == 'sleep_hand' or sex_act(him) == 'sleep_mouth')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 얼굴에 흔적이 남았다."
          },
          {
            "id": "nv_choice_thighs",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'thighs' and (sex_act(him) == 'sleep_feet')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 허벅지에 흔적이 남았다."
          },
          {
            "id": "nv_solo",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_solo'",
            "priority": 100,
            "text": "더는 참을 수 없었다. 잠든 얼굴 위로 쏟아졌다. 뺨과 입가에 하얗게 튀었다. '{>target}…음.'"
          },
          {
            "id": "nv_hand",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_hand'",
            "priority": 100,
            "text": "쥐여 준 손 안에서 터졌다. 가는 손가락 사이로 흘러넘쳤다. '{>target}…으응.'"
          },
          {
            "id": "nv_hair",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_hair' and not game.heroine_hair_short",
            "priority": 100,
            "text": "감은 머리카락 사이로 쏟아졌다. 하얀 것이 검은 머리카락에 엉겨 붙었다. '{>target}…음.'"
          },
          {
            "id": "nv_hair_cloth",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_hair' and game.heroine_hair_short",
            "priority": 100,
            "text": "짧은 머리카락 위로 쏟아졌다. 하얀 것이 머리끝에 엉겨 목덜미까지 흘러내렸다. '{>target}…음.'"
          },
          {
            "id": "nv_feet",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_feet'",
            "priority": 100,
            "text": "발바닥 사이에서 터졌다. 발가락 사이로 하얗게 흘러내렸다. '{>target}…으음.'"
          },
          {
            "id": "nv_thighs",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs'",
            "priority": 100,
            "text": "허벅지 사이에서 터졌다. 안쪽 살을 타고 뜨거운 것이 흘러내렸다. '{>target}…흐응.'"
          },
          {
            "id": "nv_butt",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and exposed(target, 'ass')",
            "priority": 100,
            "text": "엉덩이 위로 쏟아졌다. 골을 따라 흘러내리는 걸 손바닥으로 막았다. '{>target}…음.'"
          },
          {
            "id": "nv_butt_cloth",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and not exposed(target, 'ass')",
            "priority": 100,
            "text": "엉덩이 위로 쏟아졌다. 얇은 천에 뜨거운 것이 하얗게 번졌다. '{>target}…음.'"
          },
          {
            "id": "nv_breasts",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_breasts'",
            "priority": 100,
            "text": "가슴 사이에서 터졌다. 쇄골과 턱 밑까지 하얗게 튀었다. '{>target}…으응.'"
          },
          {
            "id": "nv_mouth",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_mouth'",
            "priority": 100,
            "text": "입 안에서 터졌다. 목이 꿀꺽 움직였고, 넘친 것이 입가로 흘러내렸다. '{>target}…음, 콜록.'"
          },
          {
            "id": "nv_breasts_stomach0",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_breasts' and sex_finish(him) == 'stomach'",
            "priority": 101,
            "text": "가슴 사이에서 미끄러져 내려간 끝이 명치에 닿은 채 터졌다. 배꼽 쪽으로 하얗게 흩뿌려져 옆구리로 흘러내렸다. '{>target}…으응.'"
          },
          {
            "id": "nv_thighs_pussy1",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'pussy' and exposed(target, 'crotch')",
            "priority": 101,
            "text": "허벅지 사이에서 끝을 위로 밀어 올려 갈라진 살에 댄 채 터뜨렸다. 하얀 것이 도톰한 살 위로 쏟아져 틈새로 스며들었다. '{>target}…흐응.'"
          },
          {
            "id": "nv_thighs_pussy2",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'pussy' and not exposed(target, 'crotch')",
            "priority": 101,
            "text": "허벅지 사이에서 끝을 위로 밀어 올려 속옷 앞섶에 댄 채 터뜨렸다. 얇은 천이 순식간에 젖어 살에 달라붙었다. '{>target}…흐응.'"
          },
          {
            "id": "nv_thighs_back3",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'back' and undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "허벅지 사이에서 빼낸 끝을 등허리에 대고 터뜨렸다. 드러난 등 위로 하얗게 쏟아져 척추 골을 따라 고였다. '{>target}…음.'"
          },
          {
            "id": "nv_thighs_back4",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'back' and not undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "허벅지 사이에서 빼낸 끝을 잠옷 등판에 대고 터뜨렸다. 얇은 천에 뜨거운 것이 하얗게 번졌다. '{>target}…음.'"
          },
          {
            "id": "nv_butt_back5",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'back' and undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 끝을 들어 올려 등허리 위로 쏟아 냈다. 하얀 것이 척추 골을 따라 날갯죽지 쪽까지 튀었다. '{>target}…음.'"
          },
          {
            "id": "nv_butt_back6",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'back' and not undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 끝을 들어 올려 잠옷 등판 위로 쏟아 냈다. 얇은 천에 하얗게 번져 살에 달라붙었다. '{>target}…음.'"
          },
          {
            "id": "nv_butt_thighs7",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'thighs' and undress_stage(target, 'bottom') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 미끄러져 내려간 끝이 허벅지 뒤쪽에 닿은 채 터졌다. 하얀 것이 허벅지 뒤를 타고 무릎 쪽으로 흘러내렸다. '{>target}…으음.'"
          },
          {
            "id": "nv_butt_thighs8",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'thighs' and not undress_stage(target, 'bottom') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 미끄러져 내려간 끝이 허벅지 뒤쪽 잠옷 위에 닿은 채 터졌다. 얇은 천이 하얗게 젖어 들었다. '{>target}…으음.'"
          },
          {
            "id": "nv_caress",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) != 'sleep_solo' and sex_act(him) != 'sleep_hand' and sex_act(him) != 'sleep_hair' and sex_act(him) != 'sleep_feet' and sex_act(him) != 'sleep_thighs' and sex_act(him) != 'sleep_butt' and sex_act(him) != 'sleep_breasts' and sex_act(him) != 'sleep_mouth'",
            "priority": 100,
            "text": "참지 못하고 쏟아 냈다. 거친 숨을 고르는 동안 잠든 얼굴에서 눈을 떼지 못했다. '{>target}흐응….'"
          },
          {
            "id": "nva_solo",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_solo'",
            "priority": 100,
            "text": "감은 얼굴 위로 쏟아졌다. 뺨에 튀는 순간 속눈썹이 움찔했지만 눈은 감은 채였다. '{>target}…음.'"
          },
          {
            "id": "nva_hand",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_hand'",
            "priority": 100,
            "text": "쥐여 준 손 안에서 터졌다. 힘없이 펴져 있어야 할 손가락이 저도 모르게 꼭 오므라들었다. '{>target}…으음.'"
          },
          {
            "id": "nva_hair",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_hair' and not game.heroine_hair_short",
            "priority": 100,
            "text": "감은 머리카락 사이로 쏟아졌다. 감은 눈가가 아주 조금 찡그려졌다. '{>target}…음.'"
          },
          {
            "id": "nva_hair_cloth",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_hair' and game.heroine_hair_short",
            "priority": 100,
            "text": "짧은 머리카락 위로 쏟아졌다. 목덜미로 흘러내리자 {target.name}의 어깨가 움찔했지만 눈은 감은 채였다. '{>target}…음.'"
          },
          {
            "id": "nva_feet",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_feet'",
            "priority": 100,
            "text": "발바닥 사이에서 터졌다. 발가락이 꼬물꼬물 오므라들었다가 애써 힘을 뺐다. '{>target}…으음.'"
          },
          {
            "id": "nva_thighs",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs'",
            "priority": 100,
            "text": "허벅지 사이에서 터졌다. 모은 다리가 바르르 떨리더니 오히려 더 꼭 조여 왔다. '{>target}…흐응.'"
          },
          {
            "id": "nva_butt",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and exposed(target, 'ass')",
            "priority": 100,
            "text": "엉덩이 위로 쏟아졌다. 뜨거운 것이 골을 타고 흐르자 엉덩이에 힘이 확 들어갔다가 천천히 풀렸다. '{>target}…음.'"
          },
          {
            "id": "nva_butt_cloth",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and not exposed(target, 'ass')",
            "priority": 100,
            "text": "엉덩이 위로 쏟아졌다. 얇은 천이 젖어 들자 엉덩이에 힘이 확 들어갔다가 천천히 풀렸다. '{>target}…음.'"
          },
          {
            "id": "nva_breasts",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_breasts'",
            "priority": 100,
            "text": "가슴 사이에서 터졌다. 턱 밑까지 튀었는데도 {target.name|은} 눈을 감은 채 숨만 가쁘게 쉬었다. '{>target}…하아.'"
          },
          {
            "id": "nva_mouth",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_mouth'",
            "priority": 100,
            "text": "입 안에서 터졌다. {target.name}의 목이 꿀꺽 움직였고, 미간이 살짝 찡그려졌다. '{>target}…음, 콜록.'"
          },
          {
            "id": "nva_breasts_stomach0",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_breasts' and sex_finish(him) == 'stomach'",
            "priority": 101,
            "text": "가슴 사이에서 미끄러져 내려간 끝이 명치에 닿은 채 터졌다. 뜨거운 것이 배 위로 흩뿌려지자 아랫배가 움푹 꺼졌다가, 눈을 감은 채 애써 숨을 고르며 도로 부풀었다. '{>target}…흡.'"
          },
          {
            "id": "nva_thighs_pussy1",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'pussy' and exposed(target, 'crotch')",
            "priority": 101,
            "text": "허벅지 사이에서 끝을 위로 밀어 올려 갈라진 살에 댄 채 터뜨렸다. 뜨거운 것이 닿자 모은 허벅지가 바르르 떨리며 꼭 조여들었다. 눈은 감은 채였다. '{>target}…흐읏.'"
          },
          {
            "id": "nva_thighs_pussy2",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'pussy' and not exposed(target, 'crotch')",
            "priority": 101,
            "text": "허벅지 사이에서 끝을 위로 밀어 올려 속옷 앞섶에 댄 채 터뜨렸다. 젖은 천이 살에 달라붙자 모은 허벅지가 바르르 떨렸다. '{>target}…흐읏.'"
          },
          {
            "id": "nva_thighs_back3",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'back' and undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "허벅지 사이에서 빼낸 끝을 등허리에 대고 터뜨렸다. 뜨거운 것이 등에 쏟아지자 어깨뼈가 움찔 모였다가 천천히 풀렸다. '{>target}…흡.'"
          },
          {
            "id": "nva_thighs_back4",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'back' and not undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "허벅지 사이에서 빼낸 끝을 잠옷 등판에 대고 터뜨렸다. 천이 젖어 들자 어깨가 움찔 굳었다가 천천히 풀렸다. '{>target}…흡.'"
          },
          {
            "id": "nva_butt_back5",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'back' and undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 끝을 들어 올려 등허리 위로 쏟아 냈다. 날갯죽지까지 튀자 등에 힘이 확 들어갔다가 숨을 내쉬며 천천히 풀렸다. '{>target}…흡.'"
          },
          {
            "id": "nva_butt_back6",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'back' and not undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 끝을 들어 올려 잠옷 등판 위로 쏟아 냈다. 천이 등에 달라붙자 어깨가 움찔 굳었다가 천천히 풀렸다. '{>target}…흡.'"
          },
          {
            "id": "nva_butt_thighs7",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'thighs' and undress_stage(target, 'bottom') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 미끄러져 내려간 끝이 허벅지 뒤쪽에 닿은 채 터졌다. 뜨거운 것이 흘러내리자 허벅지가 바르르 떨리며 꼭 붙었다. '{>target}…흐.'"
          },
          {
            "id": "nva_butt_thighs8",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'thighs' and not undress_stage(target, 'bottom') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 미끄러져 내려간 끝이 허벅지 뒤쪽 잠옷 위에 닿은 채 터졌다. 천이 젖어 들자 허벅지에 힘이 꽉 들어갔다. '{>target}…흐.'"
          },
          {
            "id": "nva_caress",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) != 'sleep_solo' and sex_act(him) != 'sleep_hand' and sex_act(him) != 'sleep_hair' and sex_act(him) != 'sleep_feet' and sex_act(him) != 'sleep_thighs' and sex_act(him) != 'sleep_butt' and sex_act(him) != 'sleep_breasts' and sex_act(him) != 'sleep_mouth'",
            "priority": 100,
            "text": "참지 못하고 쏟아 냈다. 거친 숨을 고르는 동안 감은 눈꺼풀이 파르르 떨리는 게 보였다. '{>target}…흐응.'"
          }
        ],
        "gentle": [
          {
            "id": "nv_choice_breasts",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'breasts' and (sex_act(him) == 'sleep_kiss' or sex_act(him) == 'sleep_touch' or sex_act(him) == 'sleep_solo' or sex_act(him) == 'sleep_hair' or sex_act(him) == 'sleep_mouth')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 가슴에 흔적이 남았다."
          },
          {
            "id": "nv_choice_hands",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'hands' and (sex_act(him) == 'sleep_kiss' or sex_act(him) == 'sleep_touch' or sex_act(him) == 'sleep_finger' or sex_act(him) == 'sleep_lick' or sex_act(him) == 'sleep_hair' or sex_act(him) == 'sleep_feet')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 손에 흔적이 남았다."
          },
          {
            "id": "nv_choice_stomach",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'stomach' and (sex_act(him) == 'sleep_nipple' or sex_act(him) == 'sleep_finger' or sex_act(him) == 'sleep_lick' or sex_act(him) == 'sleep_solo' or sex_act(him) == 'sleep_hand')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 배에 흔적이 남았다."
          },
          {
            "id": "nv_choice_face",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'face' and (sex_act(him) == 'sleep_nipple' or sex_act(him) == 'sleep_hand' or sex_act(him) == 'sleep_mouth')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 얼굴에 흔적이 남았다."
          },
          {
            "id": "nv_choice_thighs",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'thighs' and (sex_act(him) == 'sleep_feet')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 허벅지에 흔적이 남았다."
          },
          {
            "id": "nv_solo",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_solo'",
            "priority": 100,
            "text": "더는 참을 수 없었다. 잠든 얼굴 위로 쏟아졌다. 뺨과 입가에 하얗게 튀었다. '{>target}…음.'"
          },
          {
            "id": "nv_hand",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_hand'",
            "priority": 100,
            "text": "쥐여 준 손 안에서 터졌다. 가는 손가락 사이로 흘러넘쳤다. '{>target}…으응.'"
          },
          {
            "id": "nv_hair",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_hair' and not game.heroine_hair_short",
            "priority": 100,
            "text": "감은 머리카락 사이로 쏟아졌다. 하얀 것이 검은 머리카락에 엉겨 붙었다. '{>target}…음.'"
          },
          {
            "id": "nv_hair_cloth",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_hair' and game.heroine_hair_short",
            "priority": 100,
            "text": "짧은 머리카락 위로 쏟아졌다. 하얀 것이 머리끝에 엉겨 목덜미까지 흘러내렸다. '{>target}…음.'"
          },
          {
            "id": "nv_feet",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_feet'",
            "priority": 100,
            "text": "발바닥 사이에서 터졌다. 발가락 사이로 하얗게 흘러내렸다. '{>target}…으음.'"
          },
          {
            "id": "nv_thighs",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs'",
            "priority": 100,
            "text": "허벅지 사이에서 터졌다. 안쪽 살을 타고 뜨거운 것이 흘러내렸다. '{>target}…흐응.'"
          },
          {
            "id": "nv_butt",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and exposed(target, 'ass')",
            "priority": 100,
            "text": "엉덩이 위로 쏟아졌다. 골을 따라 흘러내리는 걸 손바닥으로 막았다. '{>target}…음.'"
          },
          {
            "id": "nv_butt_cloth",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and not exposed(target, 'ass')",
            "priority": 100,
            "text": "엉덩이 위로 쏟아졌다. 얇은 천에 뜨거운 것이 하얗게 번졌다. '{>target}…음.'"
          },
          {
            "id": "nv_breasts",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_breasts'",
            "priority": 100,
            "text": "가슴 사이에서 터졌다. 쇄골과 턱 밑까지 하얗게 튀었다. '{>target}…으응.'"
          },
          {
            "id": "nv_mouth",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_mouth'",
            "priority": 100,
            "text": "입 안에서 터졌다. 목이 꿀꺽 움직였고, 넘친 것이 입가로 흘러내렸다. '{>target}…음, 콜록.'"
          },
          {
            "id": "nv_breasts_stomach0",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_breasts' and sex_finish(him) == 'stomach'",
            "priority": 101,
            "text": "가슴 사이에서 미끄러져 내려간 끝이 명치에 닿은 채 터졌다. 배꼽 쪽으로 하얗게 흩뿌려져 옆구리로 흘러내렸다. '{>target}…으응.'"
          },
          {
            "id": "nv_thighs_pussy1",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'pussy' and exposed(target, 'crotch')",
            "priority": 101,
            "text": "허벅지 사이에서 끝을 위로 밀어 올려 갈라진 살에 댄 채 터뜨렸다. 하얀 것이 도톰한 살 위로 쏟아져 틈새로 스며들었다. '{>target}…흐응.'"
          },
          {
            "id": "nv_thighs_pussy2",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'pussy' and not exposed(target, 'crotch')",
            "priority": 101,
            "text": "허벅지 사이에서 끝을 위로 밀어 올려 속옷 앞섶에 댄 채 터뜨렸다. 얇은 천이 순식간에 젖어 살에 달라붙었다. '{>target}…흐응.'"
          },
          {
            "id": "nv_thighs_back3",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'back' and undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "허벅지 사이에서 빼낸 끝을 등허리에 대고 터뜨렸다. 드러난 등 위로 하얗게 쏟아져 척추 골을 따라 고였다. '{>target}…음.'"
          },
          {
            "id": "nv_thighs_back4",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'back' and not undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "허벅지 사이에서 빼낸 끝을 잠옷 등판에 대고 터뜨렸다. 얇은 천에 뜨거운 것이 하얗게 번졌다. '{>target}…음.'"
          },
          {
            "id": "nv_butt_back5",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'back' and undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 끝을 들어 올려 등허리 위로 쏟아 냈다. 하얀 것이 척추 골을 따라 날갯죽지 쪽까지 튀었다. '{>target}…음.'"
          },
          {
            "id": "nv_butt_back6",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'back' and not undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 끝을 들어 올려 잠옷 등판 위로 쏟아 냈다. 얇은 천에 하얗게 번져 살에 달라붙었다. '{>target}…음.'"
          },
          {
            "id": "nv_butt_thighs7",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'thighs' and undress_stage(target, 'bottom') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 미끄러져 내려간 끝이 허벅지 뒤쪽에 닿은 채 터졌다. 하얀 것이 허벅지 뒤를 타고 무릎 쪽으로 흘러내렸다. '{>target}…으음.'"
          },
          {
            "id": "nv_butt_thighs8",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'thighs' and not undress_stage(target, 'bottom') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 미끄러져 내려간 끝이 허벅지 뒤쪽 잠옷 위에 닿은 채 터졌다. 얇은 천이 하얗게 젖어 들었다. '{>target}…으음.'"
          },
          {
            "id": "nv_caress",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) != 'sleep_solo' and sex_act(him) != 'sleep_hand' and sex_act(him) != 'sleep_hair' and sex_act(him) != 'sleep_feet' and sex_act(him) != 'sleep_thighs' and sex_act(him) != 'sleep_butt' and sex_act(him) != 'sleep_breasts' and sex_act(him) != 'sleep_mouth'",
            "priority": 100,
            "text": "참지 못하고 쏟아 냈다. 거친 숨을 고르는 동안 잠든 얼굴에서 눈을 떼지 못했다. '{>target}흐응….'"
          },
          {
            "id": "nva_solo",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_solo'",
            "priority": 100,
            "text": "감은 얼굴 위로 쏟아졌다. 뺨에 튀는 순간 속눈썹이 움찔했지만 눈은 감은 채였다. '{>target}…음.'"
          },
          {
            "id": "nva_hand",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_hand'",
            "priority": 100,
            "text": "쥐여 준 손 안에서 터졌다. 힘없이 펴져 있어야 할 손가락이 저도 모르게 꼭 오므라들었다. '{>target}…으음.'"
          },
          {
            "id": "nva_hair",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_hair' and not game.heroine_hair_short",
            "priority": 100,
            "text": "감은 머리카락 사이로 쏟아졌다. 감은 눈가가 아주 조금 찡그려졌다. '{>target}…음.'"
          },
          {
            "id": "nva_hair_cloth",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_hair' and game.heroine_hair_short",
            "priority": 100,
            "text": "짧은 머리카락 위로 쏟아졌다. 목덜미로 흘러내리자 {target.name}의 어깨가 움찔했지만 눈은 감은 채였다. '{>target}…음.'"
          },
          {
            "id": "nva_feet",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_feet'",
            "priority": 100,
            "text": "발바닥 사이에서 터졌다. 발가락이 꼬물꼬물 오므라들었다가 애써 힘을 뺐다. '{>target}…으음.'"
          },
          {
            "id": "nva_thighs",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs'",
            "priority": 100,
            "text": "허벅지 사이에서 터졌다. 모은 다리가 바르르 떨리더니 오히려 더 꼭 조여 왔다. '{>target}…흐응.'"
          },
          {
            "id": "nva_butt",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and exposed(target, 'ass')",
            "priority": 100,
            "text": "엉덩이 위로 쏟아졌다. 뜨거운 것이 골을 타고 흐르자 엉덩이에 힘이 확 들어갔다가 천천히 풀렸다. '{>target}…음.'"
          },
          {
            "id": "nva_butt_cloth",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and not exposed(target, 'ass')",
            "priority": 100,
            "text": "엉덩이 위로 쏟아졌다. 얇은 천이 젖어 들자 엉덩이에 힘이 확 들어갔다가 천천히 풀렸다. '{>target}…음.'"
          },
          {
            "id": "nva_breasts",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_breasts'",
            "priority": 100,
            "text": "가슴 사이에서 터졌다. 턱 밑까지 튀었는데도 {target.name|은} 눈을 감은 채 숨만 가쁘게 쉬었다. '{>target}…하아.'"
          },
          {
            "id": "nva_mouth",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_mouth'",
            "priority": 100,
            "text": "입 안에서 터졌다. {target.name}의 목이 꿀꺽 움직였고, 미간이 살짝 찡그려졌다. '{>target}…음, 콜록.'"
          },
          {
            "id": "nva_breasts_stomach0",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_breasts' and sex_finish(him) == 'stomach'",
            "priority": 101,
            "text": "가슴 사이에서 미끄러져 내려간 끝이 명치에 닿은 채 터졌다. 뜨거운 것이 배 위로 흩뿌려지자 아랫배가 움푹 꺼졌다가, 눈을 감은 채 애써 숨을 고르며 도로 부풀었다. '{>target}…흡.'"
          },
          {
            "id": "nva_thighs_pussy1",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'pussy' and exposed(target, 'crotch')",
            "priority": 101,
            "text": "허벅지 사이에서 끝을 위로 밀어 올려 갈라진 살에 댄 채 터뜨렸다. 뜨거운 것이 닿자 모은 허벅지가 바르르 떨리며 꼭 조여들었다. 눈은 감은 채였다. '{>target}…흐읏.'"
          },
          {
            "id": "nva_thighs_pussy2",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'pussy' and not exposed(target, 'crotch')",
            "priority": 101,
            "text": "허벅지 사이에서 끝을 위로 밀어 올려 속옷 앞섶에 댄 채 터뜨렸다. 젖은 천이 살에 달라붙자 모은 허벅지가 바르르 떨렸다. '{>target}…흐읏.'"
          },
          {
            "id": "nva_thighs_back3",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'back' and undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "허벅지 사이에서 빼낸 끝을 등허리에 대고 터뜨렸다. 뜨거운 것이 등에 쏟아지자 어깨뼈가 움찔 모였다가 천천히 풀렸다. '{>target}…흡.'"
          },
          {
            "id": "nva_thighs_back4",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'back' and not undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "허벅지 사이에서 빼낸 끝을 잠옷 등판에 대고 터뜨렸다. 천이 젖어 들자 어깨가 움찔 굳었다가 천천히 풀렸다. '{>target}…흡.'"
          },
          {
            "id": "nva_butt_back5",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'back' and undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 끝을 들어 올려 등허리 위로 쏟아 냈다. 날갯죽지까지 튀자 등에 힘이 확 들어갔다가 숨을 내쉬며 천천히 풀렸다. '{>target}…흡.'"
          },
          {
            "id": "nva_butt_back6",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'back' and not undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 끝을 들어 올려 잠옷 등판 위로 쏟아 냈다. 천이 등에 달라붙자 어깨가 움찔 굳었다가 천천히 풀렸다. '{>target}…흡.'"
          },
          {
            "id": "nva_butt_thighs7",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'thighs' and undress_stage(target, 'bottom') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 미끄러져 내려간 끝이 허벅지 뒤쪽에 닿은 채 터졌다. 뜨거운 것이 흘러내리자 허벅지가 바르르 떨리며 꼭 붙었다. '{>target}…흐.'"
          },
          {
            "id": "nva_butt_thighs8",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'thighs' and not undress_stage(target, 'bottom') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 미끄러져 내려간 끝이 허벅지 뒤쪽 잠옷 위에 닿은 채 터졌다. 천이 젖어 들자 허벅지에 힘이 꽉 들어갔다. '{>target}…흐.'"
          },
          {
            "id": "nva_caress",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) != 'sleep_solo' and sex_act(him) != 'sleep_hand' and sex_act(him) != 'sleep_hair' and sex_act(him) != 'sleep_feet' and sex_act(him) != 'sleep_thighs' and sex_act(him) != 'sleep_butt' and sex_act(him) != 'sleep_breasts' and sex_act(him) != 'sleep_mouth'",
            "priority": 100,
            "text": "참지 못하고 쏟아 냈다. 거친 숨을 고르는 동안 감은 눈꺼풀이 파르르 떨리는 게 보였다. '{>target}…흐응.'"
          }
        ],
        "proud": [
          {
            "id": "nv_choice_breasts",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'breasts' and (sex_act(him) == 'sleep_kiss' or sex_act(him) == 'sleep_touch' or sex_act(him) == 'sleep_solo' or sex_act(him) == 'sleep_hair' or sex_act(him) == 'sleep_mouth')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 가슴에 흔적이 남았다."
          },
          {
            "id": "nv_choice_hands",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'hands' and (sex_act(him) == 'sleep_kiss' or sex_act(him) == 'sleep_touch' or sex_act(him) == 'sleep_finger' or sex_act(him) == 'sleep_lick' or sex_act(him) == 'sleep_hair' or sex_act(him) == 'sleep_feet')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 손에 흔적이 남았다."
          },
          {
            "id": "nv_choice_stomach",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'stomach' and (sex_act(him) == 'sleep_nipple' or sex_act(him) == 'sleep_finger' or sex_act(him) == 'sleep_lick' or sex_act(him) == 'sleep_solo' or sex_act(him) == 'sleep_hand')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 배에 흔적이 남았다."
          },
          {
            "id": "nv_choice_face",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'face' and (sex_act(him) == 'sleep_nipple' or sex_act(him) == 'sleep_hand' or sex_act(him) == 'sleep_mouth')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 얼굴에 흔적이 남았다."
          },
          {
            "id": "nv_choice_thighs",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'thighs' and (sex_act(him) == 'sleep_feet')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 허벅지에 흔적이 남았다."
          },
          {
            "id": "nv_solo",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_solo'",
            "priority": 100,
            "text": "더는 참을 수 없었다. 잠든 얼굴 위로 쏟아졌다. 뺨과 입가에 하얗게 튀었다. '{>target}…음.'"
          },
          {
            "id": "nv_hand",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_hand'",
            "priority": 100,
            "text": "쥐여 준 손 안에서 터졌다. 가는 손가락 사이로 흘러넘쳤다. '{>target}…으응.'"
          },
          {
            "id": "nv_hair",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_hair' and not game.heroine_hair_short",
            "priority": 100,
            "text": "감은 머리카락 사이로 쏟아졌다. 하얀 것이 검은 머리카락에 엉겨 붙었다. '{>target}…음.'"
          },
          {
            "id": "nv_hair_cloth",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_hair' and game.heroine_hair_short",
            "priority": 100,
            "text": "짧은 머리카락 위로 쏟아졌다. 하얀 것이 머리끝에 엉겨 목덜미까지 흘러내렸다. '{>target}…음.'"
          },
          {
            "id": "nv_feet",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_feet'",
            "priority": 100,
            "text": "발바닥 사이에서 터졌다. 발가락 사이로 하얗게 흘러내렸다. '{>target}…으음.'"
          },
          {
            "id": "nv_thighs",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs'",
            "priority": 100,
            "text": "허벅지 사이에서 터졌다. 안쪽 살을 타고 뜨거운 것이 흘러내렸다. '{>target}…흐응.'"
          },
          {
            "id": "nv_butt",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and exposed(target, 'ass')",
            "priority": 100,
            "text": "엉덩이 위로 쏟아졌다. 골을 따라 흘러내리는 걸 손바닥으로 막았다. '{>target}…음.'"
          },
          {
            "id": "nv_butt_cloth",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and not exposed(target, 'ass')",
            "priority": 100,
            "text": "엉덩이 위로 쏟아졌다. 얇은 천에 뜨거운 것이 하얗게 번졌다. '{>target}…음.'"
          },
          {
            "id": "nv_breasts",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_breasts'",
            "priority": 100,
            "text": "가슴 사이에서 터졌다. 쇄골과 턱 밑까지 하얗게 튀었다. '{>target}…으응.'"
          },
          {
            "id": "nv_mouth",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_mouth'",
            "priority": 100,
            "text": "입 안에서 터졌다. 목이 꿀꺽 움직였고, 넘친 것이 입가로 흘러내렸다. '{>target}…음, 콜록.'"
          },
          {
            "id": "nv_breasts_stomach0",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_breasts' and sex_finish(him) == 'stomach'",
            "priority": 101,
            "text": "가슴 사이에서 미끄러져 내려간 끝이 명치에 닿은 채 터졌다. 배꼽 쪽으로 하얗게 흩뿌려져 옆구리로 흘러내렸다. '{>target}…으응.'"
          },
          {
            "id": "nv_thighs_pussy1",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'pussy' and exposed(target, 'crotch')",
            "priority": 101,
            "text": "허벅지 사이에서 끝을 위로 밀어 올려 갈라진 살에 댄 채 터뜨렸다. 하얀 것이 도톰한 살 위로 쏟아져 틈새로 스며들었다. '{>target}…흐응.'"
          },
          {
            "id": "nv_thighs_pussy2",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'pussy' and not exposed(target, 'crotch')",
            "priority": 101,
            "text": "허벅지 사이에서 끝을 위로 밀어 올려 속옷 앞섶에 댄 채 터뜨렸다. 얇은 천이 순식간에 젖어 살에 달라붙었다. '{>target}…흐응.'"
          },
          {
            "id": "nv_thighs_back3",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'back' and undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "허벅지 사이에서 빼낸 끝을 등허리에 대고 터뜨렸다. 드러난 등 위로 하얗게 쏟아져 척추 골을 따라 고였다. '{>target}…음.'"
          },
          {
            "id": "nv_thighs_back4",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'back' and not undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "허벅지 사이에서 빼낸 끝을 잠옷 등판에 대고 터뜨렸다. 얇은 천에 뜨거운 것이 하얗게 번졌다. '{>target}…음.'"
          },
          {
            "id": "nv_butt_back5",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'back' and undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 끝을 들어 올려 등허리 위로 쏟아 냈다. 하얀 것이 척추 골을 따라 날갯죽지 쪽까지 튀었다. '{>target}…음.'"
          },
          {
            "id": "nv_butt_back6",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'back' and not undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 끝을 들어 올려 잠옷 등판 위로 쏟아 냈다. 얇은 천에 하얗게 번져 살에 달라붙었다. '{>target}…음.'"
          },
          {
            "id": "nv_butt_thighs7",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'thighs' and undress_stage(target, 'bottom') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 미끄러져 내려간 끝이 허벅지 뒤쪽에 닿은 채 터졌다. 하얀 것이 허벅지 뒤를 타고 무릎 쪽으로 흘러내렸다. '{>target}…으음.'"
          },
          {
            "id": "nv_butt_thighs8",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'thighs' and not undress_stage(target, 'bottom') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 미끄러져 내려간 끝이 허벅지 뒤쪽 잠옷 위에 닿은 채 터졌다. 얇은 천이 하얗게 젖어 들었다. '{>target}…으음.'"
          },
          {
            "id": "nv_caress",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) != 'sleep_solo' and sex_act(him) != 'sleep_hand' and sex_act(him) != 'sleep_hair' and sex_act(him) != 'sleep_feet' and sex_act(him) != 'sleep_thighs' and sex_act(him) != 'sleep_butt' and sex_act(him) != 'sleep_breasts' and sex_act(him) != 'sleep_mouth'",
            "priority": 100,
            "text": "참지 못하고 쏟아 냈다. 거친 숨을 고르는 동안 잠든 얼굴에서 눈을 떼지 못했다. '{>target}흐응….'"
          },
          {
            "id": "nva_solo",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_solo'",
            "priority": 100,
            "text": "감은 얼굴 위로 쏟아졌다. 뺨에 튀는 순간 속눈썹이 움찔했지만 눈은 감은 채였다. '{>target}…음.'"
          },
          {
            "id": "nva_hand",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_hand'",
            "priority": 100,
            "text": "쥐여 준 손 안에서 터졌다. 힘없이 펴져 있어야 할 손가락이 저도 모르게 꼭 오므라들었다. '{>target}…으음.'"
          },
          {
            "id": "nva_hair",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_hair' and not game.heroine_hair_short",
            "priority": 100,
            "text": "감은 머리카락 사이로 쏟아졌다. 감은 눈가가 아주 조금 찡그려졌다. '{>target}…음.'"
          },
          {
            "id": "nva_hair_cloth",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_hair' and game.heroine_hair_short",
            "priority": 100,
            "text": "짧은 머리카락 위로 쏟아졌다. 목덜미로 흘러내리자 {target.name}의 어깨가 움찔했지만 눈은 감은 채였다. '{>target}…음.'"
          },
          {
            "id": "nva_feet",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_feet'",
            "priority": 100,
            "text": "발바닥 사이에서 터졌다. 발가락이 꼬물꼬물 오므라들었다가 애써 힘을 뺐다. '{>target}…으음.'"
          },
          {
            "id": "nva_thighs",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs'",
            "priority": 100,
            "text": "허벅지 사이에서 터졌다. 모은 다리가 바르르 떨리더니 오히려 더 꼭 조여 왔다. '{>target}…흐응.'"
          },
          {
            "id": "nva_butt",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and exposed(target, 'ass')",
            "priority": 100,
            "text": "엉덩이 위로 쏟아졌다. 뜨거운 것이 골을 타고 흐르자 엉덩이에 힘이 확 들어갔다가 천천히 풀렸다. '{>target}…음.'"
          },
          {
            "id": "nva_butt_cloth",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and not exposed(target, 'ass')",
            "priority": 100,
            "text": "엉덩이 위로 쏟아졌다. 얇은 천이 젖어 들자 엉덩이에 힘이 확 들어갔다가 천천히 풀렸다. '{>target}…음.'"
          },
          {
            "id": "nva_breasts",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_breasts'",
            "priority": 100,
            "text": "가슴 사이에서 터졌다. 턱 밑까지 튀었는데도 {target.name|은} 눈을 감은 채 숨만 가쁘게 쉬었다. '{>target}…하아.'"
          },
          {
            "id": "nva_mouth",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_mouth'",
            "priority": 100,
            "text": "입 안에서 터졌다. {target.name}의 목이 꿀꺽 움직였고, 미간이 살짝 찡그려졌다. '{>target}…음, 콜록.'"
          },
          {
            "id": "nva_breasts_stomach0",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_breasts' and sex_finish(him) == 'stomach'",
            "priority": 101,
            "text": "가슴 사이에서 미끄러져 내려간 끝이 명치에 닿은 채 터졌다. 뜨거운 것이 배 위로 흩뿌려지자 아랫배가 움푹 꺼졌다가, 눈을 감은 채 애써 숨을 고르며 도로 부풀었다. '{>target}…흡.'"
          },
          {
            "id": "nva_thighs_pussy1",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'pussy' and exposed(target, 'crotch')",
            "priority": 101,
            "text": "허벅지 사이에서 끝을 위로 밀어 올려 갈라진 살에 댄 채 터뜨렸다. 뜨거운 것이 닿자 모은 허벅지가 바르르 떨리며 꼭 조여들었다. 눈은 감은 채였다. '{>target}…흐읏.'"
          },
          {
            "id": "nva_thighs_pussy2",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'pussy' and not exposed(target, 'crotch')",
            "priority": 101,
            "text": "허벅지 사이에서 끝을 위로 밀어 올려 속옷 앞섶에 댄 채 터뜨렸다. 젖은 천이 살에 달라붙자 모은 허벅지가 바르르 떨렸다. '{>target}…흐읏.'"
          },
          {
            "id": "nva_thighs_back3",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'back' and undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "허벅지 사이에서 빼낸 끝을 등허리에 대고 터뜨렸다. 뜨거운 것이 등에 쏟아지자 어깨뼈가 움찔 모였다가 천천히 풀렸다. '{>target}…흡.'"
          },
          {
            "id": "nva_thighs_back4",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'back' and not undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "허벅지 사이에서 빼낸 끝을 잠옷 등판에 대고 터뜨렸다. 천이 젖어 들자 어깨가 움찔 굳었다가 천천히 풀렸다. '{>target}…흡.'"
          },
          {
            "id": "nva_butt_back5",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'back' and undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 끝을 들어 올려 등허리 위로 쏟아 냈다. 날갯죽지까지 튀자 등에 힘이 확 들어갔다가 숨을 내쉬며 천천히 풀렸다. '{>target}…흡.'"
          },
          {
            "id": "nva_butt_back6",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'back' and not undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 끝을 들어 올려 잠옷 등판 위로 쏟아 냈다. 천이 등에 달라붙자 어깨가 움찔 굳었다가 천천히 풀렸다. '{>target}…흡.'"
          },
          {
            "id": "nva_butt_thighs7",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'thighs' and undress_stage(target, 'bottom') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 미끄러져 내려간 끝이 허벅지 뒤쪽에 닿은 채 터졌다. 뜨거운 것이 흘러내리자 허벅지가 바르르 떨리며 꼭 붙었다. '{>target}…흐.'"
          },
          {
            "id": "nva_butt_thighs8",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'thighs' and not undress_stage(target, 'bottom') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 미끄러져 내려간 끝이 허벅지 뒤쪽 잠옷 위에 닿은 채 터졌다. 천이 젖어 들자 허벅지에 힘이 꽉 들어갔다. '{>target}…흐.'"
          },
          {
            "id": "nva_caress",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) != 'sleep_solo' and sex_act(him) != 'sleep_hand' and sex_act(him) != 'sleep_hair' and sex_act(him) != 'sleep_feet' and sex_act(him) != 'sleep_thighs' and sex_act(him) != 'sleep_butt' and sex_act(him) != 'sleep_breasts' and sex_act(him) != 'sleep_mouth'",
            "priority": 100,
            "text": "참지 못하고 쏟아 냈다. 거친 숨을 고르는 동안 감은 눈꺼풀이 파르르 떨리는 게 보였다. '{>target}…흐응.'"
          }
        ],
        "aloof": [
          {
            "id": "nv_choice_breasts",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'breasts' and (sex_act(him) == 'sleep_kiss' or sex_act(him) == 'sleep_touch' or sex_act(him) == 'sleep_solo' or sex_act(him) == 'sleep_hair' or sex_act(him) == 'sleep_mouth')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 가슴에 흔적이 남았다."
          },
          {
            "id": "nv_choice_hands",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'hands' and (sex_act(him) == 'sleep_kiss' or sex_act(him) == 'sleep_touch' or sex_act(him) == 'sleep_finger' or sex_act(him) == 'sleep_lick' or sex_act(him) == 'sleep_hair' or sex_act(him) == 'sleep_feet')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 손에 흔적이 남았다."
          },
          {
            "id": "nv_choice_stomach",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'stomach' and (sex_act(him) == 'sleep_nipple' or sex_act(him) == 'sleep_finger' or sex_act(him) == 'sleep_lick' or sex_act(him) == 'sleep_solo' or sex_act(him) == 'sleep_hand')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 배에 흔적이 남았다."
          },
          {
            "id": "nv_choice_face",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'face' and (sex_act(him) == 'sleep_nipple' or sex_act(him) == 'sleep_hand' or sex_act(him) == 'sleep_mouth')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 얼굴에 흔적이 남았다."
          },
          {
            "id": "nv_choice_thighs",
            "when": "game.sex_who == 'night_visit' and sex_finish(him) == 'thighs' and (sex_act(him) == 'sleep_feet')",
            "priority": 102,
            "text": "마지막 순간에 방향을 바꿨다. 허벅지에 흔적이 남았다."
          },
          {
            "id": "nv_solo",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_solo'",
            "priority": 100,
            "text": "더는 참을 수 없었다. 잠든 얼굴 위로 쏟아졌다. 뺨과 입가에 하얗게 튀었다. '{>target}…음.'"
          },
          {
            "id": "nv_hand",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_hand'",
            "priority": 100,
            "text": "쥐여 준 손 안에서 터졌다. 가는 손가락 사이로 흘러넘쳤다. '{>target}…으응.'"
          },
          {
            "id": "nv_hair",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_hair' and not game.heroine_hair_short",
            "priority": 100,
            "text": "감은 머리카락 사이로 쏟아졌다. 하얀 것이 검은 머리카락에 엉겨 붙었다. '{>target}…음.'"
          },
          {
            "id": "nv_hair_cloth",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_hair' and game.heroine_hair_short",
            "priority": 100,
            "text": "짧은 머리카락 위로 쏟아졌다. 하얀 것이 머리끝에 엉겨 목덜미까지 흘러내렸다. '{>target}…음.'"
          },
          {
            "id": "nv_feet",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_feet'",
            "priority": 100,
            "text": "발바닥 사이에서 터졌다. 발가락 사이로 하얗게 흘러내렸다. '{>target}…으음.'"
          },
          {
            "id": "nv_thighs",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs'",
            "priority": 100,
            "text": "허벅지 사이에서 터졌다. 안쪽 살을 타고 뜨거운 것이 흘러내렸다. '{>target}…흐응.'"
          },
          {
            "id": "nv_butt",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and exposed(target, 'ass')",
            "priority": 100,
            "text": "엉덩이 위로 쏟아졌다. 골을 따라 흘러내리는 걸 손바닥으로 막았다. '{>target}…음.'"
          },
          {
            "id": "nv_butt_cloth",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and not exposed(target, 'ass')",
            "priority": 100,
            "text": "엉덩이 위로 쏟아졌다. 얇은 천에 뜨거운 것이 하얗게 번졌다. '{>target}…음.'"
          },
          {
            "id": "nv_breasts",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_breasts'",
            "priority": 100,
            "text": "가슴 사이에서 터졌다. 쇄골과 턱 밑까지 하얗게 튀었다. '{>target}…으응.'"
          },
          {
            "id": "nv_mouth",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_mouth'",
            "priority": 100,
            "text": "입 안에서 터졌다. 목이 꿀꺽 움직였고, 넘친 것이 입가로 흘러내렸다. '{>target}…음, 콜록.'"
          },
          {
            "id": "nv_breasts_stomach0",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_breasts' and sex_finish(him) == 'stomach'",
            "priority": 101,
            "text": "가슴 사이에서 미끄러져 내려간 끝이 명치에 닿은 채 터졌다. 배꼽 쪽으로 하얗게 흩뿌려져 옆구리로 흘러내렸다. '{>target}…으응.'"
          },
          {
            "id": "nv_thighs_pussy1",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'pussy' and exposed(target, 'crotch')",
            "priority": 101,
            "text": "허벅지 사이에서 끝을 위로 밀어 올려 갈라진 살에 댄 채 터뜨렸다. 하얀 것이 도톰한 살 위로 쏟아져 틈새로 스며들었다. '{>target}…흐응.'"
          },
          {
            "id": "nv_thighs_pussy2",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'pussy' and not exposed(target, 'crotch')",
            "priority": 101,
            "text": "허벅지 사이에서 끝을 위로 밀어 올려 속옷 앞섶에 댄 채 터뜨렸다. 얇은 천이 순식간에 젖어 살에 달라붙었다. '{>target}…흐응.'"
          },
          {
            "id": "nv_thighs_back3",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'back' and undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "허벅지 사이에서 빼낸 끝을 등허리에 대고 터뜨렸다. 드러난 등 위로 하얗게 쏟아져 척추 골을 따라 고였다. '{>target}…음.'"
          },
          {
            "id": "nv_thighs_back4",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'back' and not undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "허벅지 사이에서 빼낸 끝을 잠옷 등판에 대고 터뜨렸다. 얇은 천에 뜨거운 것이 하얗게 번졌다. '{>target}…음.'"
          },
          {
            "id": "nv_butt_back5",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'back' and undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 끝을 들어 올려 등허리 위로 쏟아 냈다. 하얀 것이 척추 골을 따라 날갯죽지 쪽까지 튀었다. '{>target}…음.'"
          },
          {
            "id": "nv_butt_back6",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'back' and not undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 끝을 들어 올려 잠옷 등판 위로 쏟아 냈다. 얇은 천에 하얗게 번져 살에 달라붙었다. '{>target}…음.'"
          },
          {
            "id": "nv_butt_thighs7",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'thighs' and undress_stage(target, 'bottom') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 미끄러져 내려간 끝이 허벅지 뒤쪽에 닿은 채 터졌다. 하얀 것이 허벅지 뒤를 타고 무릎 쪽으로 흘러내렸다. '{>target}…으음.'"
          },
          {
            "id": "nv_butt_thighs8",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'thighs' and not undress_stage(target, 'bottom') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 미끄러져 내려간 끝이 허벅지 뒤쪽 잠옷 위에 닿은 채 터졌다. 얇은 천이 하얗게 젖어 들었다. '{>target}…으음.'"
          },
          {
            "id": "nv_caress",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(him) != 'sleep_solo' and sex_act(him) != 'sleep_hand' and sex_act(him) != 'sleep_hair' and sex_act(him) != 'sleep_feet' and sex_act(him) != 'sleep_thighs' and sex_act(him) != 'sleep_butt' and sex_act(him) != 'sleep_breasts' and sex_act(him) != 'sleep_mouth'",
            "priority": 100,
            "text": "참지 못하고 쏟아 냈다. 거친 숨을 고르는 동안 잠든 얼굴에서 눈을 떼지 못했다. '{>target}흐응….'"
          },
          {
            "id": "nva_solo",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_solo'",
            "priority": 100,
            "text": "감은 얼굴 위로 쏟아졌다. 뺨에 튀는 순간 속눈썹이 움찔했지만 눈은 감은 채였다. '{>target}…음.'"
          },
          {
            "id": "nva_hand",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_hand'",
            "priority": 100,
            "text": "쥐여 준 손 안에서 터졌다. 힘없이 펴져 있어야 할 손가락이 저도 모르게 꼭 오므라들었다. '{>target}…으음.'"
          },
          {
            "id": "nva_hair",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_hair' and not game.heroine_hair_short",
            "priority": 100,
            "text": "감은 머리카락 사이로 쏟아졌다. 감은 눈가가 아주 조금 찡그려졌다. '{>target}…음.'"
          },
          {
            "id": "nva_hair_cloth",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_hair' and game.heroine_hair_short",
            "priority": 100,
            "text": "짧은 머리카락 위로 쏟아졌다. 목덜미로 흘러내리자 {target.name}의 어깨가 움찔했지만 눈은 감은 채였다. '{>target}…음.'"
          },
          {
            "id": "nva_feet",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_feet'",
            "priority": 100,
            "text": "발바닥 사이에서 터졌다. 발가락이 꼬물꼬물 오므라들었다가 애써 힘을 뺐다. '{>target}…으음.'"
          },
          {
            "id": "nva_thighs",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs'",
            "priority": 100,
            "text": "허벅지 사이에서 터졌다. 모은 다리가 바르르 떨리더니 오히려 더 꼭 조여 왔다. '{>target}…흐응.'"
          },
          {
            "id": "nva_butt",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and exposed(target, 'ass')",
            "priority": 100,
            "text": "엉덩이 위로 쏟아졌다. 뜨거운 것이 골을 타고 흐르자 엉덩이에 힘이 확 들어갔다가 천천히 풀렸다. '{>target}…음.'"
          },
          {
            "id": "nva_butt_cloth",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and not exposed(target, 'ass')",
            "priority": 100,
            "text": "엉덩이 위로 쏟아졌다. 얇은 천이 젖어 들자 엉덩이에 힘이 확 들어갔다가 천천히 풀렸다. '{>target}…음.'"
          },
          {
            "id": "nva_breasts",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_breasts'",
            "priority": 100,
            "text": "가슴 사이에서 터졌다. 턱 밑까지 튀었는데도 {target.name|은} 눈을 감은 채 숨만 가쁘게 쉬었다. '{>target}…하아.'"
          },
          {
            "id": "nva_mouth",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_mouth'",
            "priority": 100,
            "text": "입 안에서 터졌다. {target.name}의 목이 꿀꺽 움직였고, 미간이 살짝 찡그려졌다. '{>target}…음, 콜록.'"
          },
          {
            "id": "nva_breasts_stomach0",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_breasts' and sex_finish(him) == 'stomach'",
            "priority": 101,
            "text": "가슴 사이에서 미끄러져 내려간 끝이 명치에 닿은 채 터졌다. 뜨거운 것이 배 위로 흩뿌려지자 아랫배가 움푹 꺼졌다가, 눈을 감은 채 애써 숨을 고르며 도로 부풀었다. '{>target}…흡.'"
          },
          {
            "id": "nva_thighs_pussy1",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'pussy' and exposed(target, 'crotch')",
            "priority": 101,
            "text": "허벅지 사이에서 끝을 위로 밀어 올려 갈라진 살에 댄 채 터뜨렸다. 뜨거운 것이 닿자 모은 허벅지가 바르르 떨리며 꼭 조여들었다. 눈은 감은 채였다. '{>target}…흐읏.'"
          },
          {
            "id": "nva_thighs_pussy2",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'pussy' and not exposed(target, 'crotch')",
            "priority": 101,
            "text": "허벅지 사이에서 끝을 위로 밀어 올려 속옷 앞섶에 댄 채 터뜨렸다. 젖은 천이 살에 달라붙자 모은 허벅지가 바르르 떨렸다. '{>target}…흐읏.'"
          },
          {
            "id": "nva_thighs_back3",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'back' and undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "허벅지 사이에서 빼낸 끝을 등허리에 대고 터뜨렸다. 뜨거운 것이 등에 쏟아지자 어깨뼈가 움찔 모였다가 천천히 풀렸다. '{>target}…흡.'"
          },
          {
            "id": "nva_thighs_back4",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_thighs' and sex_finish(him) == 'back' and not undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "허벅지 사이에서 빼낸 끝을 잠옷 등판에 대고 터뜨렸다. 천이 젖어 들자 어깨가 움찔 굳었다가 천천히 풀렸다. '{>target}…흡.'"
          },
          {
            "id": "nva_butt_back5",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'back' and undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 끝을 들어 올려 등허리 위로 쏟아 냈다. 날갯죽지까지 튀자 등에 힘이 확 들어갔다가 숨을 내쉬며 천천히 풀렸다. '{>target}…흡.'"
          },
          {
            "id": "nva_butt_back6",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'back' and not undress_stage(target, 'top') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 끝을 들어 올려 잠옷 등판 위로 쏟아 냈다. 천이 등에 달라붙자 어깨가 움찔 굳었다가 천천히 풀렸다. '{>target}…흡.'"
          },
          {
            "id": "nva_butt_thighs7",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'thighs' and undress_stage(target, 'bottom') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 미끄러져 내려간 끝이 허벅지 뒤쪽에 닿은 채 터졌다. 뜨거운 것이 흘러내리자 허벅지가 바르르 떨리며 꼭 붙었다. '{>target}…흐.'"
          },
          {
            "id": "nva_butt_thighs8",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) == 'sleep_butt' and sex_finish(him) == 'thighs' and not undress_stage(target, 'bottom') >= 1",
            "priority": 101,
            "text": "엉덩이 골에서 미끄러져 내려간 끝이 허벅지 뒤쪽 잠옷 위에 닿은 채 터졌다. 천이 젖어 들자 허벅지에 힘이 꽉 들어갔다. '{>target}…흐.'"
          },
          {
            "id": "nva_caress",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(him) != 'sleep_solo' and sex_act(him) != 'sleep_hand' and sex_act(him) != 'sleep_hair' and sex_act(him) != 'sleep_feet' and sex_act(him) != 'sleep_thighs' and sex_act(him) != 'sleep_butt' and sex_act(him) != 'sleep_breasts' and sex_act(him) != 'sleep_mouth'",
            "priority": 100,
            "text": "참지 못하고 쏟아 냈다. 거친 숨을 고르는 동안 감은 눈꺼풀이 파르르 떨리는 게 보였다. '{>target}…흐응.'"
          }
        ]
      }
    },
    {
      "target": "lines.sex.climax.her",
      "append": {
        "default": [
          {
            "id": "nv1",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake",
            "priority": 100,
            "text": "{target.name}의 허리가 침대에서 떠올랐다. 안쪽이 몇 번이고 조여들었다 풀렸다. '{>target}…으, 흐으응….'"
          },
          {
            "id": "nv2",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake",
            "priority": 100,
            "text": "시트를 긁던 발끝이 잔뜩 오그라들었다. 숨이 한 번 길게 끊겼다가 돌아왔다. '{>target}하아… 응….'"
          },
          {
            "id": "nva1",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake",
            "priority": 100,
            "text": "{target.name|이} 이를 악물고 몸을 떨었다. 감은 눈꺼풀이 파르르 떨리고 발끝이 잔뜩 오그라들었다. '{>target}…으, 흐읍….' 그래도 눈은 감은 채였다."
          },
          {
            "id": "nvhs0f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_kiss' and climaxes(target) < 2",
            "priority": 103,
            "text": "맞닿은 입술 사이로 뜨거운 숨이 왈칵 쏟아졌다. {target.name}의 몸이 이불 속에서 바르르 떨리더니 발끝이 오그라들었다. '{>target}…응, 으응….'"
          },
          {
            "id": "nvhs0l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_kiss' and climaxes(target) >= 2",
            "priority": 106,
            "text": "입술을 떼지 않은 채로 {target.name}의 어깨가 다시 잘게 떨렸다. 아까보다 길게, 숨이 입 안으로 가늘게 새어 들어왔다. '{>target}…흐, 응….'"
          },
          {
            "id": "nvhs1f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_kiss' and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 104,
            "text": "팔에 눌린 입술 사이로 뜨거운 숨이 왈칵 쏟아졌다. 책상 밑에서 무릎이 바르르 떨리며 서로 붙었다. '{>target}…응, 으응….'"
          },
          {
            "id": "nvhs1l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_kiss' and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 107,
            "text": "입을 맞춘 채로 등이 다시 잘게 떨렸다. 책상 모서리에 걸친 손가락이 오그라들었다. '{>target}…흐, 응….'"
          },
          {
            "id": "nvhs2f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_touch' and climaxes(target) < 2",
            "priority": 103,
            "text": "손바닥 아래에서 가슴이 크게 부풀었다가 멎었다. 허리가 이불 속에서 비틀리며 숨이 한 번 길게 끊겼다. '{>target}…하아, 응….'"
          },
          {
            "id": "nvhs2l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_touch' and climaxes(target) >= 2",
            "priority": 106,
            "text": "가슴을 쓸던 손 밑에서 젖꼭지가 단단하게 곤두섰다. 다시 한 번 몸이 잘게 떨리더니 이번에는 떨림이 한참 동안 이어졌다. '{>target}…흐으, 응….'"
          },
          {
            "id": "nvhs3f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_touch' and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 104,
            "text": "잠옷 위로 가슴을 감싼 손 아래에서 숨이 크게 부풀었다가 멎었다. 팔에 묻힌 어깨가 바르르 떨렸다. '{>target}…하아, 응….'"
          },
          {
            "id": "nvhs3l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_touch' and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 107,
            "text": "가슴을 쓸던 손 밑에서 등이 다시 떨렸다. 의자 다리가 바닥에 끌리는 소리가 났다. '{>target}…흐으, 응….'"
          },
          {
            "id": "nvhs4f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_nipple' and climaxes(target) < 2",
            "priority": 103,
            "text": "입에 머금은 젖꼭지가 혀끝에서 딱딱하게 곤두섰다. 가슴이 내 얼굴 쪽으로 들려 올라오더니 온몸이 바르르 떨렸다. '{>target}…아, 흐응….'"
          },
          {
            "id": "nvhs4l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_nipple' and climaxes(target) >= 2",
            "priority": 106,
            "text": "혀로 굴릴 때마다 젖꼭지 주위의 살이 오소소 돋았다. 숨이 다시 끊기고, 이번에는 허리까지 떨림이 번졌다. '{>target}…흐, 아응….'"
          },
          {
            "id": "nvhs5f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_finger' and climaxes(target) < 2",
            "priority": 103,
            "text": "손가락을 감싼 안쪽이 갑자기 꽉 조여들었다. 무릎이 저절로 모이면서 손목을 허벅지 사이에 가뒀다. '{>target}…으, 흐으응….'"
          },
          {
            "id": "nvhs5l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_finger' and climaxes(target) >= 2",
            "priority": 106,
            "text": "안쪽이 다시 손가락을 물고 맥박처럼 조였다 풀렸다. 손바닥까지 미지근한 것이 흘러내렸다. '{>target}…하, 으응….'"
          },
          {
            "id": "nvhs6f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_finger' and game.night_visit_pose == 'prone' and climaxes(target) < 2",
            "priority": 104,
            "text": "엎드린 엉덩이가 손가락 쪽으로 저절로 들렸다. 안쪽이 꽉 조여들고 베개에 묻힌 입에서 숨이 터졌다. '{>target}…으, 흐으응….'"
          },
          {
            "id": "nvhs6l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_finger' and game.night_visit_pose == 'prone' and climaxes(target) >= 2",
            "priority": 107,
            "text": "안쪽이 다시 손가락을 물고 조였다 풀렸다. 베개를 감싼 손가락이 시트를 긁었다. '{>target}…하, 으응….'"
          },
          {
            "id": "nvhs7f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_lick' and climaxes(target) < 2",
            "priority": 103,
            "text": "혀끝 아래에서 작은 살이 부풀며 떨렸다. 허벅지가 내 머리를 조이듯 오므라들고 허리가 침대에서 떠올랐다. '{>target}…아, 흐으응….'"
          },
          {
            "id": "nvhs7l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_lick' and climaxes(target) >= 2",
            "priority": 106,
            "text": "혀를 떼지 않자 안쪽에서 미지근한 것이 다시 흘러나왔다. 허벅지 안쪽이 내 뺨에 닿은 채 잘게 떨렸다. '{>target}…흐, 아….'"
          },
          {
            "id": "nvhs8f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_thighs' and climaxes(target) < 2",
            "priority": 103,
            "text": "허벅지 사이를 오가던 것이 갈라진 살을 스칠 때마다 다리가 떨리더니, 한순간 허벅지가 꽉 조여들었다. 등이 활처럼 휘었다. '{>target}…흐, 으응….'"
          },
          {
            "id": "nvhs8l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_thighs' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 한 번 허벅지가 조여들었다. 이번에는 다리 사이가 미끈하게 젖어 있어서 움직일 때마다 젖은 소리가 났다. '{>target}…하아, 응….'"
          },
          {
            "id": "nvhs9f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_butt' and climaxes(target) < 2",
            "priority": 103,
            "text": "엉덩이 골을 문지르던 끝이 아래쪽 갈라진 살을 스치자, 엉덩이가 꽉 조여들며 허리가 떨렸다. '{>target}…으응, 흐….'"
          },
          {
            "id": "nvhs9l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_butt' and climaxes(target) >= 2",
            "priority": 106,
            "text": "엉덩이가 다시 조여들었다 풀렸다. 시트를 쥔 손가락 끝이 하얗게 질렸다. '{>target}…흐, 응….'"
          },
          {
            "id": "nvhs10f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_breasts' and climaxes(target) < 2",
            "priority": 103,
            "text": "가슴 사이를 오갈 때마다 젖꼭지가 손바닥에 쓸리더니, 가슴이 확 들려 올라오며 몸이 떨렸다. '{>target}…아, 흐응….'"
          },
          {
            "id": "nvhs10l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_breasts' and climaxes(target) >= 2",
            "priority": 106,
            "text": "가슴을 모아 쥔 손 아래에서 다시 떨림이 번졌다. 쇄골까지 붉게 달아올랐다. '{>target}…흐으, 응….'"
          },
          {
            "id": "nvhs11l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and climaxes(target) >= 2",
            "priority": 104,
            "text": "{target.name}의 몸이 다시 잘게 떨렸다. 아까보다 짧고 약한 떨림이 숨결을 타고 몇 번 이어졌다. '{>target}…응….'"
          },
          {
            "id": "nvhs12f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 102,
            "text": "책상에 엎드린 등이 활처럼 휘었다가 풀렸다. 책상 밑에서 무릎이 바르르 떨렸다. '{>target}…으, 흐으응….'"
          },
          {
            "id": "nvhs12l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 105,
            "text": "팔에 묻힌 어깨가 다시 잘게 떨렸다. 책상 밑에서 발끝이 오그라들었다. '{>target}…응….'"
          },
          {
            "id": "nvha0f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_kiss' and climaxes(target) < 2",
            "priority": 103,
            "text": "입술이 맞닿은 채로 {target.name}의 몸이 바르르 떨렸다. 감은 눈가에서 눈물이 흘러 내 뺨까지 젖었다. '{>target}…흐읍, 으응….'"
          },
          {
            "id": "nvha0l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_kiss' and climaxes(target) >= 2",
            "priority": 106,
            "text": "입을 맞춘 채 다시 떨림이 올라왔다. 목덜미부터 귀까지 새빨갛게 달아올랐다. '{>target}…으, 흐….'"
          },
          {
            "id": "nvha1f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_kiss' and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 104,
            "text": "팔에 눌린 입술이 떨리더니 어깨가 들썩였다. 팔 사이로 눈물이 번졌다. '{>target}…흐읍, 응….'"
          },
          {
            "id": "nvha1l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_kiss' and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 107,
            "text": "입술을 맞댄 채 다시 등이 떨렸다. 소매를 쥔 손가락이 하얘졌다. '{>target}…으, 흐….'"
          },
          {
            "id": "nvha2f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_touch' and climaxes(target) < 2",
            "priority": 103,
            "text": "손바닥 아래에서 가슴이 크게 들썩이더니 몸이 바르르 떨렸다. 소리를 참느라 깨문 입술에 핏기가 몰렸다. '{>target}…흐읍, 응….'"
          },
          {
            "id": "nvha2l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_touch' and climaxes(target) >= 2",
            "priority": 106,
            "text": "가슴을 감싼 손 아래로 심장이 쿵쿵 울렸다. 두 번째 떨림이 오자 눈가에 고였던 눈물이 베개로 굴렀다. '{>target}…흐, 으응….'"
          },
          {
            "id": "nvha3f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_touch' and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 104,
            "text": "잠옷 위로 가슴을 감싼 손 아래에서 숨이 크게 들썩였다. 팔에 묻힌 어깨가 떨렸다. '{>target}…흐읍, 응….'"
          },
          {
            "id": "nvha3l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_touch' and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 107,
            "text": "다시 떨림이 오자 팔 사이에서 훌쩍이는 소리가 났다. '{>target}…흐, 으응….'"
          },
          {
            "id": "nvha4f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_nipple' and climaxes(target) < 2",
            "priority": 103,
            "text": "혀끝에서 젖꼭지가 곤두서더니 가슴이 내 입 쪽으로 들렸다. 감은 눈가에서 눈물이 주르륵 흘렀다. '{>target}…아, 흐읍….'"
          },
          {
            "id": "nvha4l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_nipple' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 온몸이 떨렸다. 쇄골까지 붉게 물든 살이 땀으로 촉촉했다. '{>target}…흐, 으….'"
          },
          {
            "id": "nvha5f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_finger' and climaxes(target) < 2",
            "priority": 103,
            "text": "안쪽이 손가락을 꽉 물고 떨렸다. 다리를 오므리려던 무릎이 바르르 떨리다 힘없이 풀렸고, 감은 눈에서 눈물이 흘렀다. '{>target}…흐으, 읏….'"
          },
          {
            "id": "nvha5l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_finger' and climaxes(target) >= 2",
            "priority": 106,
            "text": "손가락을 문 안쪽이 다시 조여들었다. 이번에는 참지 못한 숨이 흐느낌처럼 새어 나왔다. '{>target}…흐윽, 응….'"
          },
          {
            "id": "nvha6f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_lick' and climaxes(target) < 2",
            "priority": 103,
            "text": "허벅지가 내 머리를 감싸며 바르르 떨렸다. 허리가 침대에서 떠오르고 흐느끼는 듯한 숨이 터졌다. '{>target}…아, 흐으읍….'"
          },
          {
            "id": "nvha6l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_lick' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 떨림이 오자 허벅지 안쪽이 내 뺨에 닿은 채 경련했다. 귀 끝까지 빨갛게 달아올랐다. '{>target}…흐, 으응….'"
          },
          {
            "id": "nvha7f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_thighs' and climaxes(target) < 2",
            "priority": 103,
            "text": "허벅지 사이가 꽉 조여들며 다리가 떨렸다. 어깨 너머로 보이는 귀가 새빨갰고, 베개에 눈물 자국이 번졌다. '{>target}…흐읍, 으응….'"
          },
          {
            "id": "nvha7l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_thighs' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 허벅지가 조여들었다. 젖은 다리 사이에서 소리가 나자 목덜미까지 빨개졌다. '{>target}…흐, 읏….'"
          },
          {
            "id": "nvha8f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_butt' and climaxes(target) < 2",
            "priority": 103,
            "text": "엉덩이가 꽉 조여들며 허리가 바르르 떨렸다. 베개 쪽에서 참았던 숨이 떨리며 새어 나왔다. '{>target}…흐읍, 응….'"
          },
          {
            "id": "nvha8l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_butt' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 엉덩이가 조여들었다 풀렸다. 등에 송골송골 땀이 맺혔다. '{>target}…흐, 으….'"
          },
          {
            "id": "nvha9f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_breasts' and climaxes(target) < 2",
            "priority": 103,
            "text": "가슴이 확 들려 올라오며 몸이 떨렸다. 감은 눈가로 눈물이 흘러 귀밑까지 젖었다. '{>target}…아, 흐읍….'"
          },
          {
            "id": "nvha9l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_breasts' and climaxes(target) >= 2",
            "priority": 106,
            "text": "가슴 위로 다시 떨림이 번졌다. 달아오른 뺨이 베개에 눌려 있었다. '{>target}…흐, 으응….'"
          },
          {
            "id": "nvha10l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and climaxes(target) >= 2",
            "priority": 104,
            "text": "다시 몸이 바르르 떨렸다. 흐느낌 같은 숨이 코끝으로 가늘게 새어 나왔다. '{>target}…흐, 으….'"
          }
        ],
        "gentle": [
          {
            "id": "nv1",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake",
            "priority": 100,
            "text": "{target.name}의 허리가 침대에서 떠올랐다. 안쪽이 몇 번이고 조여들었다 풀렸다. '{>target}…으, 흐으응….'"
          },
          {
            "id": "nv2",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake",
            "priority": 100,
            "text": "시트를 긁던 발끝이 잔뜩 오그라들었다. 숨이 한 번 길게 끊겼다가 돌아왔다. '{>target}하아… 응….'"
          },
          {
            "id": "nva1",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake",
            "priority": 100,
            "text": "{target.name|이} 입술을 깨물고 몸을 떨었다. 소리를 참느라 어깨가 들썩였다. '{>target}…흐읍, 으, 으응….' 한참 뒤에야 깨문 입술이 풀렸다."
          },
          {
            "id": "nvhs0f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_kiss' and climaxes(target) < 2",
            "priority": 103,
            "text": "맞닿은 입술 사이로 뜨거운 숨이 왈칵 쏟아졌다. {target.name}의 몸이 이불 속에서 바르르 떨리더니 발끝이 오그라들었다. '{>target}…응, 으응….'"
          },
          {
            "id": "nvhs0l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_kiss' and climaxes(target) >= 2",
            "priority": 106,
            "text": "입술을 떼지 않은 채로 {target.name}의 어깨가 다시 잘게 떨렸다. 아까보다 길게, 숨이 입 안으로 가늘게 새어 들어왔다. '{>target}…흐, 응….'"
          },
          {
            "id": "nvhs1f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_kiss' and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 104,
            "text": "팔에 눌린 입술 사이로 뜨거운 숨이 왈칵 쏟아졌다. 책상 밑에서 무릎이 바르르 떨리며 서로 붙었다. '{>target}…응, 으응….'"
          },
          {
            "id": "nvhs1l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_kiss' and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 107,
            "text": "입을 맞춘 채로 등이 다시 잘게 떨렸다. 책상 모서리에 걸친 손가락이 오그라들었다. '{>target}…흐, 응….'"
          },
          {
            "id": "nvhs2f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_touch' and climaxes(target) < 2",
            "priority": 103,
            "text": "손바닥 아래에서 가슴이 크게 부풀었다가 멎었다. 허리가 이불 속에서 비틀리며 숨이 한 번 길게 끊겼다. '{>target}…하아, 응….'"
          },
          {
            "id": "nvhs2l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_touch' and climaxes(target) >= 2",
            "priority": 106,
            "text": "가슴을 쓸던 손 밑에서 젖꼭지가 단단하게 곤두섰다. 다시 한 번 몸이 잘게 떨리더니 이번에는 떨림이 한참 동안 이어졌다. '{>target}…흐으, 응….'"
          },
          {
            "id": "nvhs3f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_touch' and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 104,
            "text": "잠옷 위로 가슴을 감싼 손 아래에서 숨이 크게 부풀었다가 멎었다. 팔에 묻힌 어깨가 바르르 떨렸다. '{>target}…하아, 응….'"
          },
          {
            "id": "nvhs3l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_touch' and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 107,
            "text": "가슴을 쓸던 손 밑에서 등이 다시 떨렸다. 의자 다리가 바닥에 끌리는 소리가 났다. '{>target}…흐으, 응….'"
          },
          {
            "id": "nvhs4f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_nipple' and climaxes(target) < 2",
            "priority": 103,
            "text": "입에 머금은 젖꼭지가 혀끝에서 딱딱하게 곤두섰다. 가슴이 내 얼굴 쪽으로 들려 올라오더니 온몸이 바르르 떨렸다. '{>target}…아, 흐응….'"
          },
          {
            "id": "nvhs4l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_nipple' and climaxes(target) >= 2",
            "priority": 106,
            "text": "혀로 굴릴 때마다 젖꼭지 주위의 살이 오소소 돋았다. 숨이 다시 끊기고, 이번에는 허리까지 떨림이 번졌다. '{>target}…흐, 아응….'"
          },
          {
            "id": "nvhs5f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_finger' and climaxes(target) < 2",
            "priority": 103,
            "text": "손가락을 감싼 안쪽이 갑자기 꽉 조여들었다. 무릎이 저절로 모이면서 손목을 허벅지 사이에 가뒀다. '{>target}…으, 흐으응….'"
          },
          {
            "id": "nvhs5l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_finger' and climaxes(target) >= 2",
            "priority": 106,
            "text": "안쪽이 다시 손가락을 물고 맥박처럼 조였다 풀렸다. 손바닥까지 미지근한 것이 흘러내렸다. '{>target}…하, 으응….'"
          },
          {
            "id": "nvhs6f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_finger' and game.night_visit_pose == 'prone' and climaxes(target) < 2",
            "priority": 104,
            "text": "엎드린 엉덩이가 손가락 쪽으로 저절로 들렸다. 안쪽이 꽉 조여들고 베개에 묻힌 입에서 숨이 터졌다. '{>target}…으, 흐으응….'"
          },
          {
            "id": "nvhs6l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_finger' and game.night_visit_pose == 'prone' and climaxes(target) >= 2",
            "priority": 107,
            "text": "안쪽이 다시 손가락을 물고 조였다 풀렸다. 베개를 감싼 손가락이 시트를 긁었다. '{>target}…하, 으응….'"
          },
          {
            "id": "nvhs7f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_lick' and climaxes(target) < 2",
            "priority": 103,
            "text": "혀끝 아래에서 작은 살이 부풀며 떨렸다. 허벅지가 내 머리를 조이듯 오므라들고 허리가 침대에서 떠올랐다. '{>target}…아, 흐으응….'"
          },
          {
            "id": "nvhs7l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_lick' and climaxes(target) >= 2",
            "priority": 106,
            "text": "혀를 떼지 않자 안쪽에서 미지근한 것이 다시 흘러나왔다. 허벅지 안쪽이 내 뺨에 닿은 채 잘게 떨렸다. '{>target}…흐, 아….'"
          },
          {
            "id": "nvhs8f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_thighs' and climaxes(target) < 2",
            "priority": 103,
            "text": "허벅지 사이를 오가던 것이 갈라진 살을 스칠 때마다 다리가 떨리더니, 한순간 허벅지가 꽉 조여들었다. 등이 활처럼 휘었다. '{>target}…흐, 으응….'"
          },
          {
            "id": "nvhs8l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_thighs' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 한 번 허벅지가 조여들었다. 이번에는 다리 사이가 미끈하게 젖어 있어서 움직일 때마다 젖은 소리가 났다. '{>target}…하아, 응….'"
          },
          {
            "id": "nvhs9f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_butt' and climaxes(target) < 2",
            "priority": 103,
            "text": "엉덩이 골을 문지르던 끝이 아래쪽 갈라진 살을 스치자, 엉덩이가 꽉 조여들며 허리가 떨렸다. '{>target}…으응, 흐….'"
          },
          {
            "id": "nvhs9l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_butt' and climaxes(target) >= 2",
            "priority": 106,
            "text": "엉덩이가 다시 조여들었다 풀렸다. 시트를 쥔 손가락 끝이 하얗게 질렸다. '{>target}…흐, 응….'"
          },
          {
            "id": "nvhs10f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_breasts' and climaxes(target) < 2",
            "priority": 103,
            "text": "가슴 사이를 오갈 때마다 젖꼭지가 손바닥에 쓸리더니, 가슴이 확 들려 올라오며 몸이 떨렸다. '{>target}…아, 흐응….'"
          },
          {
            "id": "nvhs10l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_breasts' and climaxes(target) >= 2",
            "priority": 106,
            "text": "가슴을 모아 쥔 손 아래에서 다시 떨림이 번졌다. 쇄골까지 붉게 달아올랐다. '{>target}…흐으, 응….'"
          },
          {
            "id": "nvhs11l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and climaxes(target) >= 2",
            "priority": 104,
            "text": "{target.name}의 몸이 다시 잘게 떨렸다. 아까보다 짧고 약한 떨림이 숨결을 타고 몇 번 이어졌다. '{>target}…응….'"
          },
          {
            "id": "nvhs12f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 102,
            "text": "책상에 엎드린 등이 활처럼 휘었다가 풀렸다. 책상 밑에서 무릎이 바르르 떨렸다. '{>target}…으, 흐으응….'"
          },
          {
            "id": "nvhs12l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 105,
            "text": "팔에 묻힌 어깨가 다시 잘게 떨렸다. 책상 밑에서 발끝이 오그라들었다. '{>target}…응….'"
          },
          {
            "id": "nvha0f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_kiss' and climaxes(target) < 2",
            "priority": 103,
            "text": "입술이 맞닿은 채로 {target.name}의 몸이 바르르 떨렸다. 감은 눈가에서 눈물이 흘러 내 뺨까지 젖었다. '{>target}…흐읍, 으응….'"
          },
          {
            "id": "nvha0l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_kiss' and climaxes(target) >= 2",
            "priority": 106,
            "text": "입을 맞춘 채 다시 떨림이 올라왔다. 목덜미부터 귀까지 새빨갛게 달아올랐다. '{>target}…으, 흐….'"
          },
          {
            "id": "nvha1f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_kiss' and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 104,
            "text": "팔에 눌린 입술이 떨리더니 어깨가 들썩였다. 팔 사이로 눈물이 번졌다. '{>target}…흐읍, 응….'"
          },
          {
            "id": "nvha1l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_kiss' and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 107,
            "text": "입술을 맞댄 채 다시 등이 떨렸다. 소매를 쥔 손가락이 하얘졌다. '{>target}…으, 흐….'"
          },
          {
            "id": "nvha2f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_touch' and climaxes(target) < 2",
            "priority": 103,
            "text": "손바닥 아래에서 가슴이 크게 들썩이더니 몸이 바르르 떨렸다. 소리를 참느라 깨문 입술에 핏기가 몰렸다. '{>target}…흐읍, 응….'"
          },
          {
            "id": "nvha2l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_touch' and climaxes(target) >= 2",
            "priority": 106,
            "text": "가슴을 감싼 손 아래로 심장이 쿵쿵 울렸다. 두 번째 떨림이 오자 눈가에 고였던 눈물이 베개로 굴렀다. '{>target}…흐, 으응….'"
          },
          {
            "id": "nvha3f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_touch' and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 104,
            "text": "잠옷 위로 가슴을 감싼 손 아래에서 숨이 크게 들썩였다. 팔에 묻힌 어깨가 떨렸다. '{>target}…흐읍, 응….'"
          },
          {
            "id": "nvha3l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_touch' and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 107,
            "text": "다시 떨림이 오자 팔 사이에서 훌쩍이는 소리가 났다. '{>target}…흐, 으응….'"
          },
          {
            "id": "nvha4f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_nipple' and climaxes(target) < 2",
            "priority": 103,
            "text": "혀끝에서 젖꼭지가 곤두서더니 가슴이 내 입 쪽으로 들렸다. 감은 눈가에서 눈물이 주르륵 흘렀다. '{>target}…아, 흐읍….'"
          },
          {
            "id": "nvha4l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_nipple' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 온몸이 떨렸다. 쇄골까지 붉게 물든 살이 땀으로 촉촉했다. '{>target}…흐, 으….'"
          },
          {
            "id": "nvha5f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_finger' and climaxes(target) < 2",
            "priority": 103,
            "text": "안쪽이 손가락을 꽉 물고 떨렸다. 다리를 오므리려던 무릎이 바르르 떨리다 힘없이 풀렸고, 감은 눈에서 눈물이 흘렀다. '{>target}…흐으, 읏….'"
          },
          {
            "id": "nvha5l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_finger' and climaxes(target) >= 2",
            "priority": 106,
            "text": "손가락을 문 안쪽이 다시 조여들었다. 이번에는 참지 못한 숨이 흐느낌처럼 새어 나왔다. '{>target}…흐윽, 응….'"
          },
          {
            "id": "nvha6f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_lick' and climaxes(target) < 2",
            "priority": 103,
            "text": "허벅지가 내 머리를 감싸며 바르르 떨렸다. 허리가 침대에서 떠오르고 흐느끼는 듯한 숨이 터졌다. '{>target}…아, 흐으읍….'"
          },
          {
            "id": "nvha6l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_lick' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 떨림이 오자 허벅지 안쪽이 내 뺨에 닿은 채 경련했다. 귀 끝까지 빨갛게 달아올랐다. '{>target}…흐, 으응….'"
          },
          {
            "id": "nvha7f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_thighs' and climaxes(target) < 2",
            "priority": 103,
            "text": "허벅지 사이가 꽉 조여들며 다리가 떨렸다. 어깨 너머로 보이는 귀가 새빨갰고, 베개에 눈물 자국이 번졌다. '{>target}…흐읍, 으응….'"
          },
          {
            "id": "nvha7l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_thighs' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 허벅지가 조여들었다. 젖은 다리 사이에서 소리가 나자 목덜미까지 빨개졌다. '{>target}…흐, 읏….'"
          },
          {
            "id": "nvha8f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_butt' and climaxes(target) < 2",
            "priority": 103,
            "text": "엉덩이가 꽉 조여들며 허리가 바르르 떨렸다. 베개 쪽에서 참았던 숨이 떨리며 새어 나왔다. '{>target}…흐읍, 응….'"
          },
          {
            "id": "nvha8l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_butt' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 엉덩이가 조여들었다 풀렸다. 등에 송골송골 땀이 맺혔다. '{>target}…흐, 으….'"
          },
          {
            "id": "nvha9f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_breasts' and climaxes(target) < 2",
            "priority": 103,
            "text": "가슴이 확 들려 올라오며 몸이 떨렸다. 감은 눈가로 눈물이 흘러 귀밑까지 젖었다. '{>target}…아, 흐읍….'"
          },
          {
            "id": "nvha9l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_breasts' and climaxes(target) >= 2",
            "priority": 106,
            "text": "가슴 위로 다시 떨림이 번졌다. 달아오른 뺨이 베개에 눌려 있었다. '{>target}…흐, 으응….'"
          },
          {
            "id": "nvha10l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and climaxes(target) >= 2",
            "priority": 104,
            "text": "다시 몸이 바르르 떨렸다. 흐느낌 같은 숨이 코끝으로 가늘게 새어 나왔다. '{>target}…흐, 으….'"
          }
        ],
        "proud": [
          {
            "id": "nv1",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake",
            "priority": 100,
            "text": "{target.name}의 허리가 침대에서 떠올랐다. 안쪽이 몇 번이고 조여들었다 풀렸다. '{>target}…으, 흐으응….'"
          },
          {
            "id": "nv2",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake",
            "priority": 100,
            "text": "시트를 긁던 발끝이 잔뜩 오그라들었다. 숨이 한 번 길게 끊겼다가 돌아왔다. '{>target}하아… 응….'"
          },
          {
            "id": "nva1",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake",
            "priority": 100,
            "text": "{target.name}의 온몸이 뻣뻣하게 굳더니 허리가 몇 번이고 들썩였다. 악문 이 사이로 '{>target}…읏, 흐읏…!' 소리가 샜다. 한참 뒤에야 굳은 몸이 풀렸다."
          },
          {
            "id": "nvhs0f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_kiss' and climaxes(target) < 2",
            "priority": 103,
            "text": "맞닿은 입술 사이로 뜨거운 숨이 왈칵 쏟아졌다. {target.name}의 몸이 이불 속에서 바르르 떨리더니 발끝이 오그라들었다. '{>target}…응, 으응….'"
          },
          {
            "id": "nvhs0l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_kiss' and climaxes(target) >= 2",
            "priority": 106,
            "text": "입술을 떼지 않은 채로 {target.name}의 어깨가 다시 잘게 떨렸다. 아까보다 길게, 숨이 입 안으로 가늘게 새어 들어왔다. '{>target}…흐, 응….'"
          },
          {
            "id": "nvhs1f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_kiss' and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 104,
            "text": "팔에 눌린 입술 사이로 뜨거운 숨이 왈칵 쏟아졌다. 책상 밑에서 무릎이 바르르 떨리며 서로 붙었다. '{>target}…응, 으응….'"
          },
          {
            "id": "nvhs1l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_kiss' and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 107,
            "text": "입을 맞춘 채로 등이 다시 잘게 떨렸다. 책상 모서리에 걸친 손가락이 오그라들었다. '{>target}…흐, 응….'"
          },
          {
            "id": "nvhs2f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_touch' and climaxes(target) < 2",
            "priority": 103,
            "text": "손바닥 아래에서 가슴이 크게 부풀었다가 멎었다. 허리가 이불 속에서 비틀리며 숨이 한 번 길게 끊겼다. '{>target}…하아, 응….'"
          },
          {
            "id": "nvhs2l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_touch' and climaxes(target) >= 2",
            "priority": 106,
            "text": "가슴을 쓸던 손 밑에서 젖꼭지가 단단하게 곤두섰다. 다시 한 번 몸이 잘게 떨리더니 이번에는 떨림이 한참 동안 이어졌다. '{>target}…흐으, 응….'"
          },
          {
            "id": "nvhs3f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_touch' and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 104,
            "text": "잠옷 위로 가슴을 감싼 손 아래에서 숨이 크게 부풀었다가 멎었다. 팔에 묻힌 어깨가 바르르 떨렸다. '{>target}…하아, 응….'"
          },
          {
            "id": "nvhs3l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_touch' and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 107,
            "text": "가슴을 쓸던 손 밑에서 등이 다시 떨렸다. 의자 다리가 바닥에 끌리는 소리가 났다. '{>target}…흐으, 응….'"
          },
          {
            "id": "nvhs4f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_nipple' and climaxes(target) < 2",
            "priority": 103,
            "text": "입에 머금은 젖꼭지가 혀끝에서 딱딱하게 곤두섰다. 가슴이 내 얼굴 쪽으로 들려 올라오더니 온몸이 바르르 떨렸다. '{>target}…아, 흐응….'"
          },
          {
            "id": "nvhs4l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_nipple' and climaxes(target) >= 2",
            "priority": 106,
            "text": "혀로 굴릴 때마다 젖꼭지 주위의 살이 오소소 돋았다. 숨이 다시 끊기고, 이번에는 허리까지 떨림이 번졌다. '{>target}…흐, 아응….'"
          },
          {
            "id": "nvhs5f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_finger' and climaxes(target) < 2",
            "priority": 103,
            "text": "손가락을 감싼 안쪽이 갑자기 꽉 조여들었다. 무릎이 저절로 모이면서 손목을 허벅지 사이에 가뒀다. '{>target}…으, 흐으응….'"
          },
          {
            "id": "nvhs5l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_finger' and climaxes(target) >= 2",
            "priority": 106,
            "text": "안쪽이 다시 손가락을 물고 맥박처럼 조였다 풀렸다. 손바닥까지 미지근한 것이 흘러내렸다. '{>target}…하, 으응….'"
          },
          {
            "id": "nvhs6f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_finger' and game.night_visit_pose == 'prone' and climaxes(target) < 2",
            "priority": 104,
            "text": "엎드린 엉덩이가 손가락 쪽으로 저절로 들렸다. 안쪽이 꽉 조여들고 베개에 묻힌 입에서 숨이 터졌다. '{>target}…으, 흐으응….'"
          },
          {
            "id": "nvhs6l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_finger' and game.night_visit_pose == 'prone' and climaxes(target) >= 2",
            "priority": 107,
            "text": "안쪽이 다시 손가락을 물고 조였다 풀렸다. 베개를 감싼 손가락이 시트를 긁었다. '{>target}…하, 으응….'"
          },
          {
            "id": "nvhs7f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_lick' and climaxes(target) < 2",
            "priority": 103,
            "text": "혀끝 아래에서 작은 살이 부풀며 떨렸다. 허벅지가 내 머리를 조이듯 오므라들고 허리가 침대에서 떠올랐다. '{>target}…아, 흐으응….'"
          },
          {
            "id": "nvhs7l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_lick' and climaxes(target) >= 2",
            "priority": 106,
            "text": "혀를 떼지 않자 안쪽에서 미지근한 것이 다시 흘러나왔다. 허벅지 안쪽이 내 뺨에 닿은 채 잘게 떨렸다. '{>target}…흐, 아….'"
          },
          {
            "id": "nvhs8f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_thighs' and climaxes(target) < 2",
            "priority": 103,
            "text": "허벅지 사이를 오가던 것이 갈라진 살을 스칠 때마다 다리가 떨리더니, 한순간 허벅지가 꽉 조여들었다. 등이 활처럼 휘었다. '{>target}…흐, 으응….'"
          },
          {
            "id": "nvhs8l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_thighs' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 한 번 허벅지가 조여들었다. 이번에는 다리 사이가 미끈하게 젖어 있어서 움직일 때마다 젖은 소리가 났다. '{>target}…하아, 응….'"
          },
          {
            "id": "nvhs9f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_butt' and climaxes(target) < 2",
            "priority": 103,
            "text": "엉덩이 골을 문지르던 끝이 아래쪽 갈라진 살을 스치자, 엉덩이가 꽉 조여들며 허리가 떨렸다. '{>target}…으응, 흐….'"
          },
          {
            "id": "nvhs9l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_butt' and climaxes(target) >= 2",
            "priority": 106,
            "text": "엉덩이가 다시 조여들었다 풀렸다. 시트를 쥔 손가락 끝이 하얗게 질렸다. '{>target}…흐, 응….'"
          },
          {
            "id": "nvhs10f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_breasts' and climaxes(target) < 2",
            "priority": 103,
            "text": "가슴 사이를 오갈 때마다 젖꼭지가 손바닥에 쓸리더니, 가슴이 확 들려 올라오며 몸이 떨렸다. '{>target}…아, 흐응….'"
          },
          {
            "id": "nvhs10l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_breasts' and climaxes(target) >= 2",
            "priority": 106,
            "text": "가슴을 모아 쥔 손 아래에서 다시 떨림이 번졌다. 쇄골까지 붉게 달아올랐다. '{>target}…흐으, 응….'"
          },
          {
            "id": "nvhs11l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and climaxes(target) >= 2",
            "priority": 104,
            "text": "{target.name}의 몸이 다시 잘게 떨렸다. 아까보다 짧고 약한 떨림이 숨결을 타고 몇 번 이어졌다. '{>target}…응….'"
          },
          {
            "id": "nvhs12f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 102,
            "text": "책상에 엎드린 등이 활처럼 휘었다가 풀렸다. 책상 밑에서 무릎이 바르르 떨렸다. '{>target}…으, 흐으응….'"
          },
          {
            "id": "nvhs12l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 105,
            "text": "팔에 묻힌 어깨가 다시 잘게 떨렸다. 책상 밑에서 발끝이 오그라들었다. '{>target}…응….'"
          },
          {
            "id": "nvha0f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_kiss' and climaxes(target) < 2",
            "priority": 103,
            "text": "맞닿은 입술이 일자로 굳더니 온몸이 뻣뻣하게 굳었다. 숨을 참는 콧방울이 벌름거렸다. '{>target}…흡, 읏….'"
          },
          {
            "id": "nvha0l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_kiss' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 몸이 굳었다. 이번에는 참은 숨이 입술 사이로 한꺼번에 터져 내 입 안으로 들어왔다. '{>target}…하, 읏….'"
          },
          {
            "id": "nvha1f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_kiss' and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 104,
            "text": "팔에 눌린 입술이 굳더니 어깨가 딱딱해졌다. 샤프를 쥔 손가락 마디가 하얘졌다. '{>target}…흡, 읏….'"
          },
          {
            "id": "nvha1l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_kiss' and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 107,
            "text": "다시 등이 굳었다. 의자 다리가 바닥에 끌리는 소리가 났다. '{>target}…하, 읏….'"
          },
          {
            "id": "nvha2f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_touch' and climaxes(target) < 2",
            "priority": 103,
            "text": "손바닥 아래에서 가슴이 숨을 멈춘 채 들렸다. 악문 이 사이로 숨이 새고, 허리가 들썩였다. '{>target}…흡, 으읏….'"
          },
          {
            "id": "nvha2l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_touch' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 숨이 멎었다. 시트를 움켜쥔 손등에 핏줄이 섰다. '{>target}…읏, 흐….'"
          },
          {
            "id": "nvha3f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_touch' and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 104,
            "text": "가슴을 감싼 손 아래에서 숨이 멎었다. 팔에 묻힌 어깨가 돌처럼 굳었다. '{>target}…흡, 으읏….'"
          },
          {
            "id": "nvha3l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_touch' and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 107,
            "text": "다시 등이 굳었다. 소매를 쥔 손이 부들부들 떨렸다. '{>target}…읏, 흐….'"
          },
          {
            "id": "nvha4f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_nipple' and climaxes(target) < 2",
            "priority": 103,
            "text": "젖꼭지를 머금은 입술 밑에서 가슴이 딱딱하게 굳었다. 악문 턱이 바들거리더니 허리가 들썩였다. '{>target}…흡, 읏…!'"
          },
          {
            "id": "nvha4l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_nipple' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 몸이 굳었다. 참은 숨이 코로 거칠게 터져 나왔다. '{>target}…흐읏….'"
          },
          {
            "id": "nvha5f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_finger' and climaxes(target) < 2",
            "priority": 103,
            "text": "안쪽이 손가락을 부러뜨릴 듯 조였다. 다리가 쭉 뻗으며 굳고, 악문 이 사이로 숨이 새었다. '{>target}…흡, 으읏…!'"
          },
          {
            "id": "nvha5l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_finger' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 안쪽이 조였다. 참으려던 숨이 끊어지며 짧은 소리가 새어 나왔다. '{>target}…읏, 아….'"
          },
          {
            "id": "nvha6f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_lick' and climaxes(target) < 2",
            "priority": 103,
            "text": "허벅지가 내 머리를 조이며 굳었다. 허리가 들렸다 떨어지는 동안 이를 가는 소리가 났다. '{>target}…흡, 으읏…!'"
          },
          {
            "id": "nvha6l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_lick' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 허벅지가 굳었다. 발끝이 시트를 할퀴며 오그라들었다. '{>target}…읏, 흐….'"
          },
          {
            "id": "nvha7f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_thighs' and climaxes(target) < 2",
            "priority": 103,
            "text": "허벅지가 꽉 조여들며 온몸이 뻣뻣하게 굳었다. 베개에 눌린 입에서 짓눌린 소리가 새었다. '{>target}…흡, 읏…!'"
          },
          {
            "id": "nvha7l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_thighs' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 허벅지가 굳었다. 어깨가 귀 쪽으로 바짝 솟았다. '{>target}…읏, 흐….'"
          },
          {
            "id": "nvha8f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_butt' and climaxes(target) < 2",
            "priority": 103,
            "text": "엉덩이에 힘이 확 들어가며 등이 활처럼 굳었다. 악문 이 사이로 숨이 새었다. '{>target}…흡, 으읏….'"
          },
          {
            "id": "nvha8l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_butt' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 엉덩이가 굳었다. 시트를 쥔 손가락이 부들부들 떨렸다. '{>target}…읏….'"
          },
          {
            "id": "nvha9f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_breasts' and climaxes(target) < 2",
            "priority": 103,
            "text": "가슴이 숨을 멈춘 채 굳더니 허리가 들썩였다. 악문 턱에 근육이 불끈 솟았다. '{>target}…흡, 읏…!'"
          },
          {
            "id": "nvha9l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_breasts' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 숨이 멎었다. 목덜미까지 빨갛게 달아올랐다. '{>target}…읏, 흐….'"
          },
          {
            "id": "nvha10l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and climaxes(target) >= 2",
            "priority": 104,
            "text": "다시 온몸이 굳었다. 참은 숨이 이 사이로 짧게 끊어지며 새었다. '{>target}…읏….'"
          }
        ],
        "aloof": [
          {
            "id": "nv1",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake",
            "priority": 100,
            "text": "{target.name}의 허리가 침대에서 떠올랐다. 안쪽이 몇 번이고 조여들었다 풀렸다. '{>target}…으, 흐으응….'"
          },
          {
            "id": "nv2",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake",
            "priority": 100,
            "text": "시트를 긁던 발끝이 잔뜩 오그라들었다. 숨이 한 번 길게 끊겼다가 돌아왔다. '{>target}하아… 응….'"
          },
          {
            "id": "nva1",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake",
            "priority": 100,
            "text": "{target.name}의 숨소리가 한순간 멎었다. 감은 눈꺼풀 아래로 눈동자가 구르고 발끝이 오그라들었다. '{>target}…흐, 읏….' 숨이 돌아왔을 때는 다시 고른 숨소리였다."
          },
          {
            "id": "nvhs0f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_kiss' and climaxes(target) < 2",
            "priority": 103,
            "text": "맞닿은 입술 사이로 뜨거운 숨이 왈칵 쏟아졌다. {target.name}의 몸이 이불 속에서 바르르 떨리더니 발끝이 오그라들었다. '{>target}…응, 으응….'"
          },
          {
            "id": "nvhs0l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_kiss' and climaxes(target) >= 2",
            "priority": 106,
            "text": "입술을 떼지 않은 채로 {target.name}의 어깨가 다시 잘게 떨렸다. 아까보다 길게, 숨이 입 안으로 가늘게 새어 들어왔다. '{>target}…흐, 응….'"
          },
          {
            "id": "nvhs1f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_kiss' and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 104,
            "text": "팔에 눌린 입술 사이로 뜨거운 숨이 왈칵 쏟아졌다. 책상 밑에서 무릎이 바르르 떨리며 서로 붙었다. '{>target}…응, 으응….'"
          },
          {
            "id": "nvhs1l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_kiss' and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 107,
            "text": "입을 맞춘 채로 등이 다시 잘게 떨렸다. 책상 모서리에 걸친 손가락이 오그라들었다. '{>target}…흐, 응….'"
          },
          {
            "id": "nvhs2f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_touch' and climaxes(target) < 2",
            "priority": 103,
            "text": "손바닥 아래에서 가슴이 크게 부풀었다가 멎었다. 허리가 이불 속에서 비틀리며 숨이 한 번 길게 끊겼다. '{>target}…하아, 응….'"
          },
          {
            "id": "nvhs2l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_touch' and climaxes(target) >= 2",
            "priority": 106,
            "text": "가슴을 쓸던 손 밑에서 젖꼭지가 단단하게 곤두섰다. 다시 한 번 몸이 잘게 떨리더니 이번에는 떨림이 한참 동안 이어졌다. '{>target}…흐으, 응….'"
          },
          {
            "id": "nvhs3f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_touch' and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 104,
            "text": "잠옷 위로 가슴을 감싼 손 아래에서 숨이 크게 부풀었다가 멎었다. 팔에 묻힌 어깨가 바르르 떨렸다. '{>target}…하아, 응….'"
          },
          {
            "id": "nvhs3l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_touch' and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 107,
            "text": "가슴을 쓸던 손 밑에서 등이 다시 떨렸다. 의자 다리가 바닥에 끌리는 소리가 났다. '{>target}…흐으, 응….'"
          },
          {
            "id": "nvhs4f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_nipple' and climaxes(target) < 2",
            "priority": 103,
            "text": "입에 머금은 젖꼭지가 혀끝에서 딱딱하게 곤두섰다. 가슴이 내 얼굴 쪽으로 들려 올라오더니 온몸이 바르르 떨렸다. '{>target}…아, 흐응….'"
          },
          {
            "id": "nvhs4l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_nipple' and climaxes(target) >= 2",
            "priority": 106,
            "text": "혀로 굴릴 때마다 젖꼭지 주위의 살이 오소소 돋았다. 숨이 다시 끊기고, 이번에는 허리까지 떨림이 번졌다. '{>target}…흐, 아응….'"
          },
          {
            "id": "nvhs5f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_finger' and climaxes(target) < 2",
            "priority": 103,
            "text": "손가락을 감싼 안쪽이 갑자기 꽉 조여들었다. 무릎이 저절로 모이면서 손목을 허벅지 사이에 가뒀다. '{>target}…으, 흐으응….'"
          },
          {
            "id": "nvhs5l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_finger' and climaxes(target) >= 2",
            "priority": 106,
            "text": "안쪽이 다시 손가락을 물고 맥박처럼 조였다 풀렸다. 손바닥까지 미지근한 것이 흘러내렸다. '{>target}…하, 으응….'"
          },
          {
            "id": "nvhs6f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_finger' and game.night_visit_pose == 'prone' and climaxes(target) < 2",
            "priority": 104,
            "text": "엎드린 엉덩이가 손가락 쪽으로 저절로 들렸다. 안쪽이 꽉 조여들고 베개에 묻힌 입에서 숨이 터졌다. '{>target}…으, 흐으응….'"
          },
          {
            "id": "nvhs6l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_finger' and game.night_visit_pose == 'prone' and climaxes(target) >= 2",
            "priority": 107,
            "text": "안쪽이 다시 손가락을 물고 조였다 풀렸다. 베개를 감싼 손가락이 시트를 긁었다. '{>target}…하, 으응….'"
          },
          {
            "id": "nvhs7f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_lick' and climaxes(target) < 2",
            "priority": 103,
            "text": "혀끝 아래에서 작은 살이 부풀며 떨렸다. 허벅지가 내 머리를 조이듯 오므라들고 허리가 침대에서 떠올랐다. '{>target}…아, 흐으응….'"
          },
          {
            "id": "nvhs7l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_lick' and climaxes(target) >= 2",
            "priority": 106,
            "text": "혀를 떼지 않자 안쪽에서 미지근한 것이 다시 흘러나왔다. 허벅지 안쪽이 내 뺨에 닿은 채 잘게 떨렸다. '{>target}…흐, 아….'"
          },
          {
            "id": "nvhs8f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_thighs' and climaxes(target) < 2",
            "priority": 103,
            "text": "허벅지 사이를 오가던 것이 갈라진 살을 스칠 때마다 다리가 떨리더니, 한순간 허벅지가 꽉 조여들었다. 등이 활처럼 휘었다. '{>target}…흐, 으응….'"
          },
          {
            "id": "nvhs8l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_thighs' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 한 번 허벅지가 조여들었다. 이번에는 다리 사이가 미끈하게 젖어 있어서 움직일 때마다 젖은 소리가 났다. '{>target}…하아, 응….'"
          },
          {
            "id": "nvhs9f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_butt' and climaxes(target) < 2",
            "priority": 103,
            "text": "엉덩이 골을 문지르던 끝이 아래쪽 갈라진 살을 스치자, 엉덩이가 꽉 조여들며 허리가 떨렸다. '{>target}…으응, 흐….'"
          },
          {
            "id": "nvhs9l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_butt' and climaxes(target) >= 2",
            "priority": 106,
            "text": "엉덩이가 다시 조여들었다 풀렸다. 시트를 쥔 손가락 끝이 하얗게 질렸다. '{>target}…흐, 응….'"
          },
          {
            "id": "nvhs10f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_breasts' and climaxes(target) < 2",
            "priority": 103,
            "text": "가슴 사이를 오갈 때마다 젖꼭지가 손바닥에 쓸리더니, 가슴이 확 들려 올라오며 몸이 떨렸다. '{>target}…아, 흐응….'"
          },
          {
            "id": "nvhs10l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and sex_act(target) == 'sleep_breasts' and climaxes(target) >= 2",
            "priority": 106,
            "text": "가슴을 모아 쥔 손 아래에서 다시 떨림이 번졌다. 쇄골까지 붉게 달아올랐다. '{>target}…흐으, 응….'"
          },
          {
            "id": "nvhs11l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and climaxes(target) >= 2",
            "priority": 104,
            "text": "{target.name}의 몸이 다시 잘게 떨렸다. 아까보다 짧고 약한 떨림이 숨결을 타고 몇 번 이어졌다. '{>target}…응….'"
          },
          {
            "id": "nvhs12f",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 102,
            "text": "책상에 엎드린 등이 활처럼 휘었다가 풀렸다. 책상 밑에서 무릎이 바르르 떨렸다. '{>target}…으, 흐으응….'"
          },
          {
            "id": "nvhs12l",
            "when": "game.sex_who == 'night_visit' and not game.night_visit_awake and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 105,
            "text": "팔에 묻힌 어깨가 다시 잘게 떨렸다. 책상 밑에서 발끝이 오그라들었다. '{>target}…응….'"
          },
          {
            "id": "nvha0f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_kiss' and climaxes(target) < 2",
            "priority": 103,
            "text": "입술을 맞댄 채로 숨이 한순간 멎었다. 얼굴은 그대로인데 이불 속에서 발끝이 오그라들었다. '{>target}…흐, 읏….'"
          },
          {
            "id": "nvha0l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_kiss' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 숨이 멎었다가 아까와 같은 박자로 돌아왔다. 맞닿은 입술만 아주 조금 떨렸다. '{>target}…하….'"
          },
          {
            "id": "nvha1f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_kiss' and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 104,
            "text": "입술을 맞댄 채로 숨이 멎었다. 팔에 반쯤 묻힌 얼굴은 그대로인데 책상 밑에서 무릎이 붙었다. '{>target}…흐, 읏….'"
          },
          {
            "id": "nvha1l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_kiss' and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 107,
            "text": "다시 숨이 멎었다가 돌아왔다. 책상 위에 놓인 손가락 끝이 오그라들었다. '{>target}…하….'"
          },
          {
            "id": "nvha2f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_touch' and climaxes(target) < 2",
            "priority": 103,
            "text": "손바닥 아래에서 가슴이 한순간 멎었다. 표정은 그대로였고, 이불 속의 허리가 한 번 들썩였다. '{>target}…흐, 읏….'"
          },
          {
            "id": "nvha2l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_touch' and climaxes(target) >= 2",
            "priority": 106,
            "text": "숨결은 다시 고른데 손바닥 아래 젖꼭지가 단단히 곤두서 있었다. 배 위로 잔떨림이 지나갔다. '{>target}…하….'"
          },
          {
            "id": "nvha3f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_touch' and game.night_visit_pose == 'sitting' and climaxes(target) < 2",
            "priority": 104,
            "text": "잠옷 위로 감싼 가슴이 한순간 멎었다. 팔에 반쯤 묻힌 얼굴은 그대로였고 등이 한 번 떨렸다. '{>target}…흐, 읏….'"
          },
          {
            "id": "nvha3l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_touch' and game.night_visit_pose == 'sitting' and climaxes(target) >= 2",
            "priority": 107,
            "text": "숨결은 고른데 의자 위의 허벅지가 잘게 떨렸다. '{>target}…하….'"
          },
          {
            "id": "nvha4f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_nipple' and climaxes(target) < 2",
            "priority": 103,
            "text": "혀끝에서 젖꼭지가 곤두섰다. 얼굴은 무표정한 채로 가슴이 한 번 크게 들렸다 내려앉았다. '{>target}…흐, 읏….'"
          },
          {
            "id": "nvha4l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_nipple' and climaxes(target) >= 2",
            "priority": 106,
            "text": "숨소리는 고른데 입에 머금은 살갗에 소름이 오소소 돋았다. '{>target}…하….'"
          },
          {
            "id": "nvha5f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_finger' and climaxes(target) < 2",
            "priority": 103,
            "text": "안쪽이 손가락을 꽉 물고 몇 번이고 조였다. 얼굴은 그대로였고 숨소리도 고른데 허벅지가 떨렸다. '{>target}…흐, 읏….'"
          },
          {
            "id": "nvha5l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_finger' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 안쪽이 맥박처럼 조였다 풀렸다. 손바닥까지 미지근한 것이 흘러내렸는데 얼굴은 여전히 고요했다. '{>target}…하아….'"
          },
          {
            "id": "nvha6f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_lick' and climaxes(target) < 2",
            "priority": 103,
            "text": "혀끝 아래의 살이 부풀며 떨렸다. 얼굴은 그대로인데 허리가 한 번 크게 들렸다 떨어졌다. '{>target}…흐, 읏….'"
          },
          {
            "id": "nvha6l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_lick' and climaxes(target) >= 2",
            "priority": 106,
            "text": "숨소리는 다시 고른데 허벅지 안쪽이 내 뺨에 닿은 채 잘게 떨렸다. '{>target}…하….'"
          },
          {
            "id": "nvha7f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_thighs' and climaxes(target) < 2",
            "priority": 103,
            "text": "허벅지가 한순간 꽉 조여들었다. 숨소리는 고른데 다리 사이가 몇 번이고 떨렸다. '{>target}…흐, 읏….'"
          },
          {
            "id": "nvha7l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_thighs' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 허벅지가 조였다 풀렸다. 젖은 다리 사이와 달리 숨결은 아까와 같은 박자였다. '{>target}…하….'"
          },
          {
            "id": "nvha8f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_butt' and climaxes(target) < 2",
            "priority": 103,
            "text": "엉덩이가 한순간 꽉 조여들었다. 숨소리는 그대로인데 발끝이 오그라들었다. '{>target}…흐, 읏….'"
          },
          {
            "id": "nvha8l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_butt' and climaxes(target) >= 2",
            "priority": 106,
            "text": "다시 엉덩이가 조였다 풀렸다. 허리께에 잔떨림이 지나갔다. '{>target}…하….'"
          },
          {
            "id": "nvha9f",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_breasts' and climaxes(target) < 2",
            "priority": 103,
            "text": "가슴이 한 번 크게 들렸다 내려앉았다. 얼굴은 그대로였고 젖꼭지가 단단하게 곤두섰다. '{>target}…흐, 읏….'"
          },
          {
            "id": "nvha9l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and sex_act(target) == 'sleep_breasts' and climaxes(target) >= 2",
            "priority": 106,
            "text": "숨결은 고른데 가슴 위 살갗에 잔잔한 소름이 번졌다. '{>target}…하….'"
          },
          {
            "id": "nvha10l",
            "when": "game.sex_who == 'night_visit' and game.night_visit_awake and climaxes(target) >= 2",
            "priority": 104,
            "text": "다시 숨이 한순간 멎었다가 돌아왔다. 얼굴은 그대로였고 발끝이 오그라들었다. '{>target}…하….'"
          }
        ]
      }
    },
    {
      "target": "lines.sex.stop",
      "append": {
        "default": [
          {
            "id": "nv1",
            "when": "game.sex_who == 'night_visit'",
            "priority": 100,
            "text": ""
          }
        ],
        "gentle": [
          {
            "id": "nv1",
            "when": "game.sex_who == 'night_visit'",
            "priority": 100,
            "text": ""
          }
        ],
        "proud": [
          {
            "id": "nv1",
            "when": "game.sex_who == 'night_visit'",
            "priority": 100,
            "text": ""
          }
        ],
        "aloof": [
          {
            "id": "nv1",
            "when": "game.sex_who == 'night_visit'",
            "priority": 100,
            "text": ""
          }
        ]
      }
    },
    {
      "target": "places.her_room",
      "set": {
        "bed": true
      }
    },
    {
      "target": "scenes.scene",
      "append": {
        "key": [
          {
            "field": "cast.night_visit",
            "code": "nv",
            "pack": "none",
            "default": "none",
            "codes": {
              "supine_0": "n0",
              "supine_1": "n1",
              "supine_2": "n2",
              "supine_3": "n3",
              "supine_4": "n4",
              "supine_5": "n5",
              "supine_6": "n6",
              "supine_7": "n7",
              "supine_8": "n8",
              "side_0": "n9",
              "side_1": "na",
              "side_2": "nb",
              "side_3": "nc",
              "side_4": "nd",
              "side_5": "ne",
              "side_6": "nf",
              "side_7": "ng",
              "side_8": "nh",
              "prone_0": "ni",
              "prone_1": "nj",
              "prone_2": "nk",
              "prone_3": "nl",
              "prone_4": "nm",
              "prone_5": "nn",
              "prone_6": "no",
              "prone_7": "np",
              "prone_8": "nq",
              "sitting_0": "nr",
              "sitting_1": "ns",
              "sitting_2": "nt",
              "sitting_3": "nu",
              "sitting_4": "nv",
              "sitting_5": "nw",
              "sitting_6": "nx",
              "sitting_7": "ny",
              "sitting_8": "nz"
            }
          }
        ]
      }
    },
    {
      "target": "sex.sleep_thighs",
      "set": {
        "image.poses.supine.first.tags.illustrious": "thigh sex, legs up, pov, pov hands, penis, 1boy, hetero",
        "image.poses.supine.first.tags.anima": "thigh sex, legs up, raised legs, ankles together, bare feet, on bed, pov, pov hands, (penis:1.3), bare penis, uncensored, 1boy, (1girl:1.3), hetero, lying on back, sleeping, Medium-wide first-person perspective from the foot of the bed looking toward the sleeping adult woman. She lies flat on her back on the bed mattress with her head resting on the pillow at the upper right, her sleeping face completely unobstructed and clearly visible, her shoulders and arms relaxed on the bed, and her eyes gently closed. Both of her long legs are lifted high up into the air pressed closely together and angled slightly to the upper left side away from her face, with her ankles and bare feet raised high in the upper left foreground so her full leg anatomy is completely clear without blocking her face. Reaching in from the lower left and lower right foreground, both of the man's hands hold her pressed outer thighs close together. His bare erect penis extends continuously upward in one single unbroken shaft directly from his lower groin at the bottom center edge, sliding straight into and along the tight crease between her pressed inner thighs with the glans emerging slightly at the upper end of the thigh gap.",
        "image.poses.supine.first.negative.anima": "feet covering face, legs covering face, obscured face, blocked face, spread legs, wide open legs, asymmetric legs, one leg up, penetration, vaginal, footjob, feet on penis, feet near penis, (disconnected penis:1.4), (severed penis:1.4), floating penis, disembodied penis, split penis, clothed penis, covered penis, fabric on penis, (upside-down:1.4), (inverted:1.4), (2girls:1.5), (multiple girls:1.5), (duplicate head:1.5), (two heads:1.5), extra legs, extra hands, text, zzz, motion lines",
        "image.poses.supine.third.tags.illustrious": "thigh sex, legs up, penis, 1boy, hetero",
        "image.poses.supine.third.tags.anima": "thigh sex, legs up, raised legs, on bed, (penis:1.25), bare penis, uncensored, 1boy, (1girl:1.3), hetero, lying on back, sleeping, faceless male, bottomless male, Third-person perspective looking diagonally across the bed. Only one sleeping adult woman lies limp on her back across the left and center of the mattress with her head resting on the pillow at the upper left and her eyes gently closed. Kneeling directly on top of the bed mattress right against her hips on the right facing left with his head cropped above the top right edge, the adult man wearing a dark shirt and naked from the waist down uses both hands to hold and squeeze her two raised legs tightly together, pressing his hips forward so his erect penis is buried deep between her tightly closed inner thighs with only the glans peeking through between her thighs.",
        "image.poses.supine.third.negative.anima": "first-person view, pov, spread legs, wide open legs, gap between thighs, penis outside thighs, penetration, vaginal, footjob, visible male face, male eyes, two faces, clothed penis, covered penis, fabric on penis, (2girls:1.5), (multiple girls:1.5), (duplicate woman:1.5), (duplicate head:1.5), (two heads:1.5), extra legs, extra hands, text, zzz, motion lines",
        "image.poses.side.view": "third",
        "image.poses.side.behind": true,
        "image.poses.side.third.tags.illustrious": "thigh sex, spooning, from behind, hug from behind, lying, on side, penis, 1boy, hetero, sleep molestation, faceless male, head out of frame, sleeping, closed eyes",
        "image.poses.side.third.tags.anima": "thigh sex, spooning, from behind, hugging from behind, lying on side, on bed, (penis:1.3), (erection:1.25), bare penis, uncensored, 1boy, (1girl:1.3), hetero, sleeping, faceless male, bottomless male, Third-person perspective looking diagonally down across the bed from the front side. Only one sleeping adult woman lies on her side across the center of the mattress with her head resting on the pillow on the left and her eyes gently closed, with her two legs resting together toward the right. Lying on his side directly behind her back in a spooning embrace with his head hidden behind her hair and shoulder, the adult man wearing a dark shirt and naked from the waist down wraps one arm gently around her waist from behind while pressing his hips against her from behind, thrusting and sliding his bare skin erect penis forward between her closed thighs so the shaft and glans are visible nestled between her thighs.",
        "image.poses.side.third.negative.anima": "first-person view, pov, visible male face, male eyes, two faces, lying on back, facing each other, standing, clothed penis, covered penis, fabric on penis, (2girls:1.5), (multiple girls:1.5), (duplicate woman:1.5), (duplicate head:1.5), (two heads:1.5), extra legs, extra arms, merged bodies, fused legs, text, zzz, motion lines",
        "image.poses.side.third.negative.illustrious": "pov, male focus, on back",
        "image.poses.prone.view": "third",
        "image.poses.prone.behind": true,
        "image.poses.prone.third.tags.illustrious": "prone bone, thigh sex, boy on top, from behind, from side, lying on stomach, penis, 1boy, hetero",
        "image.poses.prone.third.tags.anima": "prone bone, thigh sex, boy on top, from behind, from side, side view, lying on stomach, on bed, (penis:1.25), bare penis, uncensored, 1boy, (1girl:1.3), hetero, sleeping, faceless male, bottomless male, Third-person side view of the bed at mattress level. Only one sleeping adult woman lies flat on her stomach horizontally across the mattress with her head resting on the pillow on the left, her cheek turned toward the viewer with her eyes gently closed, with her legs stretched straight out closed together toward the right. Lying on top of her from behind in a prone bone position facing left, the adult man wearing a dark shirt and naked from the waist down supports his upper body with both hands planted on the mattress beside her shoulders, his head cropped above the top edge, pressing his hips flush against her buttocks and sliding his bare skin erect penis forward between her closed thighs so the clearly defined glans peeks out cleanly underneath her hips between her thighs.",
        "image.poses.prone.third.negative.anima": "first-person view, pov, from behind viewer, ass focus, visible male face, male eyes, two faces, lying on back, standing, kneeling beside her, sitting beside her, man in front of her, floating penis, backwards penis, disconnected penis, deformed penis, blurry penis, clothed penis, (2girls:1.5), (multiple girls:1.5), (duplicate woman:1.5), (duplicate head:1.5), (two heads:1.5), extra legs, extra arms, merged bodies, fused legs, twisted torso, text, zzz, motion lines"
      }
    },
    {
      "target": "game",
      "append": {
        "images.state": [
          {
            "field": "night_visit",
            "value_expr": "night_visit:picture(actor)"
          }
        ]
      },
      "set": {
        "images.pov": "allow",
        "sex.standard_sleep": [
          "caress",
          "solo"
        ],
        "sex.hold": "toggle",
        "sex.feign": {
          "when": "game.sex_who == 'night_visit' and game.era == 'present' and maehwa:is_adult_heroine() and self.affection >= 70",
          "text": "night_visit.after.woke_accept"
        },
        "sex.tabs.solo": {
          "label": "자위"
        },
        "sex.expression.ashamed.when": "game.sex_who != 'night_visit' and climaxes(actor) == 0 and pleasure(actor) < 35",
        "sex.expression.expectant.when": "game.sex_who != 'night_visit' and pleasure(actor) >= 35 and pleasure(actor) < 75 and (climaxes(actor) == 0 or pleasure(actor) >= 55)",
        "sex.expression.aroused.when": "game.sex_who != 'night_visit' and pleasure(actor) >= 75",
        "sex.expression.after_climax.when": "game.sex_who != 'night_visit' and climaxes(actor) >= 1 and pleasure(actor) < 55",
        "sleep.poses": {
          "supine": {
            "turn_text": "night_visit.turn.supine",
            "image": {
              "illustrious": "lying, on back",
              "anima": "lying, on back"
            }
          },
          "side": {
            "turn_text": "night_visit.turn.side",
            "image": {
              "illustrious": "lying, on side",
              "anima": "lying, on side"
            }
          },
          "prone": {
            "turn_text": "night_visit.turn.prone",
            "image": {
              "illustrious": "lying, on stomach",
              "anima": "lying, on stomach"
            }
          },
          "sitting": {
            "to": [
              "supine"
            ],
            "undress": [
              "top"
            ],
            "undress_reason": "night_visit.reason.sitting",
            "image": {
              "illustrious": "sitting, chair, desk, head rest, slumped",
              "anima": "sitting on a chair at her desk, slumped forward with her head resting on her arms on the desk, desk lamp"
            }
          }
        },
        "sleep.start": [
          {
            "when": "not has_bed(self.place)",
            "pose": "sitting"
          },
          {
            "when": "self.heroine_type == 'gentle'",
            "pose": {
              "side": 6,
              "supine": 2,
              "prone": 1,
              "sitting": 1
            }
          },
          {
            "when": "self.heroine_type == 'proud'",
            "pose": {
              "prone": 6,
              "side": 2,
              "supine": 1,
              "sitting": 1
            }
          },
          {
            "when": "self.heroine_type == 'aloof'",
            "pose": {
              "supine": 6,
              "side": 2,
              "prone": 1,
              "sitting": 1
            }
          },
          {
            "pose": {
              "supine": 2,
              "side": 2,
              "prone": 1
            }
          }
        ]
      }
    }
  ],
  "extensions": [
    {
      "file": "extensions/night.ts",
      "code": "const isAdultHeroine = (v) => Boolean(v.call?.(\"maehwa:is_adult_heroine\"));\nconst REMOVE_TAGS = new Set([\n  \"standing\",\n  \"looking at viewer\",\n  \"shy\",\n  \"sad\",\n  \"scared\",\n  \"angry\",\n  \"day\",\n  \"sunlight\",\n  \"open mouth\",\n  \"closed mouth\",\n  \"wavy mouth\",\n  \"parted lips\",\n  \"pursed lips\",\n  \"smile\",\n  \"light smile\",\n  \"gentle smile\",\n  \"slight smile\",\n  \"grin\",\n  \"laughing\",\n  \"smirk\",\n  \"pout\",\n  \"frown\",\n  \"happy\",\n  \":s\",\n  \":o\",\n  \":d\",\n  \":3\"\n]);\nconst PAJAMA_REMOVE_TAGS = new Set([\"ponytail\", \"high ponytail\", \"low ponytail\"]);\nconst normalizeTag = (t) => t.trim().toLowerCase().replace(/^[(\\[]+|[)\\]]+$/g, \"\").replace(/:\\s*[\\d.]+$/, \"\").replace(/[_\\s]+/g, \" \").trim();\nconst NEGATIVE_TAGS = [\n  \"pussy\"\n];\nconst PAJAMA_TAGS = [\n  \"covered nipples\",\n  \"covered pussy\"\n];\nconst pick = (v, model) => model === \"anima\" ? v.anima : v.illustrious;\nconst poseTags = {\n  supine: [\"lying\", \"on bed\", \"on back\", \"pillow\"],\n  side: [\"lying\", \"on bed\", \"on side\", \"pillow\"],\n  prone: [\"lying\", \"on bed\", \"on stomach\", \"pillow\"],\n  sitting: [\"sitting\", \"desk\", \"head on table\", \"arms on table\"]\n};\nexport default (api) => {\n  api.images.request({\n    id: \"night_pajama_bottom\",\n    layer: \"scene\",\n    last: true,\n    order: 510,\n    run(req, view) {\n      if (req.pack || req.kind === \"portrait\" || !req.cast.includes(\"heroine\") || view.gameStat?.(\"era\") !== \"present\" || !isAdultHeroine(view) || view.gameStat?.(\"sex_who\") !== \"night_visit\" || ![2, 4, 6, 9].includes(Number(view.undressStage?.(\"heroine\", \"bottom\"))))\n        return;\n      const tags = req.positive.split(\",\").map((t) => t.trim());\n      if (!tags.some((t) => /^(pink|yellow|blue) (pajamas|pants)$/i.test(t)))\n        return;\n      const positive = tags.filter((t) => !/^(?:(?:pink|yellow|blue|pajama) )?pants(?: down)?$/i.test(t));\n      const negative = (req.negative || \"\").split(\",\").map((t) => t.trim()).filter(Boolean);\n      for (const tag of [\"pants\", \"pants down\"])\n        if (!negative.includes(tag))\n          negative.push(tag);\n      return { positive: positive.join(\", \"), negative: negative.join(\", \") };\n    }\n  });\n  api.images.request({\n    id: \"night_pretend_sleep\",\n    layer: \"scene\",\n    last: true,\n    order: 500,\n    run(req, view) {\n      if (req.pack || req.kind === \"portrait\" || !req.cast.includes(\"heroine\"))\n        return;\n      if (view.gameStat?.(\"era\") !== \"present\" || !isAdultHeroine(view))\n        return;\n      const ev = view.event?.();\n      if (ev?.event !== \"night_visit:after\")\n        return;\n      const node = String(ev?.node ?? \"\");\n      const keepSleep = node === \"awake_end\" || node === \"quiet\" || node === \"linger\" || node === \"linger_menu\" || node.startsWith(\"post_\");\n      if (!keepSleep)\n        return;\n      const pose = String(view.gameStat?.(\"night_visit_pose\") ?? \"\");\n      const isBed = pose !== \"sitting\";\n      const norm = (s) => s.trim().toLowerCase().replace(/^\\(+|(:\\s*[\\d.]+)?\\)+$/g, \"\").replace(/_/g, \" \");\n      const drop = /^(open eyes|wide eyes|half-open eyes|half-closed eyes|half-closed eye|one eye closed|looking at viewer|looking ahead|eye contact|wink|standing|smile|light smile|gentle smile|slight smile|grin|happy|:3)$/;\n      const tags = req.positive.split(\",\").map((t) => t.trim()).filter((t) => {\n        if (!t)\n          return false;\n        const k = norm(t);\n        if (drop.test(k))\n          return false;\n        if (isBed && (k === \"sitting\" || k === \"sitting up\"))\n          return false;\n        return true;\n      });\n      const seen = new Set(tags.map(norm));\n      const add = (tag) => {\n        if (!seen.has(norm(tag))) {\n          tags.push(tag);\n          seen.add(norm(tag));\n        }\n      };\n      add(req.model === \"anima\" ? \"(closed eyes:1.35)\" : \"closed eyes\");\n      add(\"sleeping\");\n      if (!req.values[\"cast.sleep_pose\"] || req.values[\"cast.sleep_pose\"] === \"none\")\n        for (const tag of poseTags[pose] ?? [])\n          add(tag);\n      if (req.model === \"anima\") {\n        add(isBed ? \"She lies still on the bed with both eyes tightly closed, pretending to be fast asleep.\" : \"She keeps both eyes gently closed and remains still as if asleep.\");\n      }\n      const neg = (req.negative ?? \"\").split(\",\").map((t) => t.trim()).filter(Boolean);\n      const negSeen = new Set(neg.map(norm));\n      const addNeg = (tag) => {\n        if (!negSeen.has(norm(tag))) {\n          neg.push(tag);\n          negSeen.add(norm(tag));\n        }\n      };\n      for (const nt of [\"open eyes\", \"half-open eyes\", \"half-closed eyes\", \"wide eyes\", \"looking at viewer\", \"eye contact\", \"smile\"])\n        addNeg(nt);\n      if (isBed)\n        for (const nt of [\"sitting\", \"sitting up\"])\n          addNeg(nt);\n      return { positive: tags.join(\", \"), negative: neg.join(\", \") };\n    }\n  });\n  api.images.request({\n    id: \"night_pajama_hair\",\n    layer: \"scene\",\n    last: true,\n    order: 550,\n    run(req, v) {\n      if (req.pack || req.kind === \"portrait\" || !req.cast.includes(\"heroine\") || !/^pajamas_(soyeon|seohwa|hyewon)$/.test(req.values[\"cast.outfit_key\"] ?? \"\"))\n        return;\n      const picture = req.values[\"cast.night_visit\"];\n      if ((!picture || picture === \"none\") && v.gameStat?.(\"sex_who\") !== \"night_visit\" && !req.values[\"sex.act\"]?.startsWith(\"sleep_\"))\n        return;\n      const tags = req.positive.split(\",\").map((t) => t.trim()).filter((t) => t && !PAJAMA_REMOVE_TAGS.has(normalizeTag(t)));\n      const seen = new Set(tags.map(normalizeTag));\n      if (seen.has(\"long hair\") && !seen.has(\"short hair\") && !seen.has(\"hair down\"))\n        tags.push(\"hair down\");\n      const negative = (req.negative ?? \"\").split(\",\").map((t) => t.trim()).filter(Boolean);\n      if (!negative.some((t) => normalizeTag(t) === \"ponytail\"))\n        negative.push(\"ponytail\");\n      return { positive: tags.join(\", \"), negative: negative.join(\", \") };\n    }\n  });\n  const poses = {\n    supine: {\n      illustrious: \"lying, on bed, on back, pillow, blanket, from above\",\n      anima: \"lying, on bed, on back, pillow, blanket, from above, sleeping on her back under the blanket\"\n    },\n    side: {\n      illustrious: \"lying, on bed, on side, pillow, blanket, from side\",\n      anima: \"lying, on bed, on side, pillow, blanket, from side, curled up on her side under the blanket\"\n    },\n    prone: {\n      illustrious: \"lying, on bed, on stomach, pillow, blanket, from side\",\n      anima: \"lying, on bed, on stomach, pillow, blanket, from side, sleeping face down with her cheek on the pillow\"\n    },\n    sitting: {\n      illustrious: \"sitting, desk, head on table, arms on table, from side\",\n      anima: \"sitting, desk, head on table, arms on table, from side, dozed off at her desk with her head on her arms\"\n    }\n  };\n  const expressions = [\n    {\n      illustrious: \"sleeping, closed mouth\",\n      anima: \"sleeping, closed mouth, sleeping peacefully\"\n    },\n    {\n      illustrious: \"sleeping, closed mouth, blush\",\n      anima: \"sleeping, closed mouth, blush, still asleep with a faint flush on her cheeks\"\n    },\n    {\n      illustrious: \"sleeping, closed mouth, blush, sweat, pussy juice, wet crotch, heavy breath\",\n      anima: \"sleeping, closed mouth, blush, sweat, pussy juice, wet crotch, heavy breath, still asleep but flushed and breathing heavily\"\n    },\n    {\n      illustrious: \"sleeping, open mouth, saliva, (blush: 1.1), messy hair, sweat, (pussy juice, wet crotch:1.3), heavy breath, trembling\",\n      anima: \"sleeping, open mouth, saliva, (blush: 1.1), messy hair, sweat, (pussy juice, wet crotch:1.3), heavy breath, trembling, still asleep, her body trembling and drenched in sweat\"\n    },\n    {\n      illustrious: \"sleeping, open mouth, saliva, (blush: 1.1), messy hair, sweat, (pussy juice, wet crotch:1.3), heavy breath, trembling\",\n      anima: \"sleeping, open mouth, saliva, (blush: 1.1), messy hair, sweat, (pussy juice, wet crotch:1.3), heavy breath, trembling, still asleep, her body trembling and drenched in sweat\"\n    },\n    {\n      illustrious: \"wavy mouth, full-face blush\",\n      anima: \"wavy mouth, (full-face blush:1.15), pretending to sleep with her face deeply flushed and her eyes shut tight\"\n    },\n    {\n      illustrious: \"wavy mouth, full-face blush, sweat, pussy juice, wet crotch, heavy breath\",\n      anima: \"wavy mouth, (full-face blush:1.25), red face, sweat, pussy juice, wet crotch, heavy breath, pretending to sleep while deeply flushed and breathing hard\"\n    },\n    {\n      illustrious: \"wavy mouth, (full-face blush:1.2), messy hair, sweat, (pussy juice, wet crotch:1.3), heavy breath, trembling\",\n      anima: \"wavy mouth, (full-face blush:1.35), red face, messy hair, sweat, (pussy juice, wet crotch:1.3), heavy breath, trembling, pretending to sleep with a flushed face, biting back her voice\"\n    },\n    {\n      illustrious: \"wavy mouth, (full-face blush:1.2), messy hair, sweat, (pussy juice, wet crotch:1.3), heavy breath, trembling\",\n      anima: \"wavy mouth, (full-face blush:1.35), red face, messy hair, sweat, (pussy juice, wet crotch:1.3), heavy breath, trembling, pretending to sleep with a flushed face, biting back her voice\"\n    }\n  ];\n  const devLevelAct = (v, act) => Number(v.call?.(\"maehwa:dev_act_level\", act) ?? 0) || 0;\n  const expressionIndex = (v, awake) => (awake ? 5 : 1) + Math.min(3, Number(v.gameStat?.(\"night_visit_climaxes\") ?? 0));\n  api.images.request({\n    id: \"night_active_face\",\n    layer: \"scene\",\n    last: true,\n    order: 520,\n    run(req, v) {\n      const act = req.values[\"sex.act\"];\n      if (req.pack || req.kind === \"portrait\" || !req.cast.includes(\"heroine\") || req.values[\"cast.night_visit\"] && req.values[\"cast.night_visit\"] !== \"none\" || v.gameStat?.(\"sex_who\") !== \"night_visit\" || v.gameStat?.(\"era\") !== \"present\" || !isAdultHeroine(v))\n        return;\n      const idle = !act || act === \"none\" || act === \"sleep_idle\";\n      const awake = v.gameStat?.(\"night_visit_awake\") === true;\n      const isAnima = req.model === \"anima\";\n      const negList = (req.negative ?? \"\").split(\",\").map((t) => t.trim()).filter(Boolean);\n      const negSet = new Set(negList.map(normalizeTag).filter(Boolean));\n      if (req.values[\"sex.orgasm\"] === \"true\") {\n        const negHasPov = negSet.has(\"pov\");\n        if (awake && negSet.has(\"closed eyes\")) {\n          const dropPos = /^(half-closed eyes|half-open eyes|open eyes|unfocused eyes|open mouth|parted lips|unable to keep pretending|her eyes involuntarily|her lips parting)/;\n          const posTags = req.positive.replace(/\\bher eyes half-open\\b/gi, \"her eyes squeezed tightly shut\").split(\",\").map((t) => t.trim()).filter((t) => {\n            if (!t)\n              return false;\n            const k = normalizeTag(t);\n            if (dropPos.test(k))\n              return false;\n            if (negHasPov && k === \"pov\")\n              return false;\n            return true;\n          });\n          const addPos = isAnima ? [\n            \"(orgasm:1.35)\",\n            \"(eyes squeezed shut:1.4)\",\n            \"(closed eyes:1.35)\",\n            \"(wince:1.35)\",\n            \"(biting lip:1.25)\",\n            \"furrowed brow\",\n            \"(teary eyes:1.35)\",\n            \"tears streaming\",\n            \"(full-face blush:1.4)\",\n            \"flushed face\",\n            \"sweat\",\n            \"messy hair\",\n            \"trembling\",\n            \"arched back\",\n            \"the woman's face scrunched tightly in intense silent climax as she desperately holds back her voice\",\n            \"her eyes squeezed tightly shut with tears overflowing down her flushed cheeks\",\n            \"her lips tightly pressed and teeth clenched together to stifle her moans while the man's face stays completely hidden behind her\"\n          ] : [\n            \"(orgasm:1.2)\",\n            \"eyes squeezed shut\",\n            \"closed eyes\",\n            \"wince\",\n            \"biting lip\",\n            \"furrowed brow\",\n            \"teary eyes\",\n            \"tears\",\n            \"full-face blush\",\n            \"sweat\",\n            \"trembling\"\n          ];\n          const existingPos = new Set(posTags.map(normalizeTag));\n          for (const t of addPos) {\n            if (!existingPos.has(normalizeTag(t)))\n              posTags.push(t);\n          }\n          const dropNeg = /^(closed eyes|eyes shut|sleeping)$/;\n          const newNeg = negList.filter((t) => !dropNeg.test(normalizeTag(t)));\n          const existingNeg = new Set(newNeg.map(normalizeTag));\n          const addNeg = isAnima ? [\n            \"open eyes\",\n            \"half-open eyes\",\n            \"half-closed eyes\",\n            \"wide eyes\",\n            \"open mouth\",\n            \"calm expression\",\n            \"blank stare\",\n            \"neutral expression\",\n            \"mild expression\",\n            \"emotionless\",\n            \"deadpan\",\n            \"smiling\",\n            \"male face\",\n            \"male mouth\",\n            \"male teeth\",\n            \"man gritting teeth\",\n            \"man clenching teeth\",\n            \"male head visible\",\n            \"male profile\"\n          ] : [\"open eyes\", \"half-open eyes\", \"half-closed eyes\", \"open mouth\", \"male face\"];\n          for (const t of addNeg) {\n            if (!existingNeg.has(normalizeTag(t)))\n              newNeg.push(t);\n          }\n          return { positive: posTags.join(\", \"), negative: newNeg.join(\", \") };\n        }\n        const tags = req.positive.split(\",\").map((t) => t.trim()).filter((t) => {\n          const key = normalizeTag(t);\n          if (!t)\n            return false;\n          if (/^(open eyes|wide eyes|half-closed eyes|half-closed eye|one eye closed)$/.test(key))\n            return false;\n          if (negHasPov && key === \"pov\")\n            return false;\n          return true;\n        });\n        if (!tags.some((t) => normalizeTag(t) === \"closed eyes\"))\n          tags.push(\"closed eyes\");\n        return { positive: tags.join(\", \") };\n      }\n      const lv = idle ? 0 : devLevelAct(v, act);\n      const expression = expressions[expressionIndex(v, awake)];\n      if (!expression)\n        return;\n      const climaxes = Number(v.gameStat?.(\"night_visit_climaxes\") ?? 0);\n      const posSet = new Set((req.positive ?? \"\").split(\",\").map(normalizeTag).filter(Boolean));\n      const isUpperFrame = posSet.has(\"upper body\") || posSet.has(\"close-up\") || posSet.has(\"medium close-up\") || posSet.has(\"portrait\");\n      const wetTags = [];\n      if (climaxes >= 1 && !isUpperFrame && !posSet.has(\"ejaculation\")) {\n        const bottomStage = Number(v.undressStage?.(\"heroine\", \"bottom\") ?? 0);\n        if (!negSet.has(\"pussy\") && !negSet.has(\"exposed pussy\") && !negSet.has(\"crotch\")) {\n          if (climaxes === 1)\n            wetTags.push(\"pussy juice\");\n          else if (climaxes === 2)\n            wetTags.push(isAnima ? \"(pussy juice:1.15)\" : \"pussy juice\", \"pussy juice trail\");\n          else\n            wetTags.push(isAnima ? \"(pussy juice:1.3)\" : \"(pussy juice:1.2)\", \"pussy juice trail\", \"pussy juice puddle\");\n        } else if (bottomStage === 2 && !negSet.has(\"panties\")) {\n          wetTags.push(climaxes >= 2 ? \"(wet panties:1.2)\" : \"wet panties\");\n        } else if (climaxes >= 2) {\n          wetTags.push(\"wet crotch\");\n        }\n      }\n      const idleCameraTags = [];\n      let idleNegative;\n      if (idle) {\n        const pose = String(req.values[\"cast.sleep_pose\"] || v.gameStat?.(\"night_visit_pose\") || \"supine\");\n        const neg = (req.negative ?? \"\").split(\",\").map((t) => t.trim()).filter(Boolean);\n        for (const nt of [\"open eyes\", \"half-open eyes\", \"half-closed eyes\", \"wide eyes\", \"looking at viewer\", \"eye contact\", \"smile\"]) {\n          if (!negSet.has(nt))\n            neg.push(nt);\n        }\n        if (pose !== \"sitting\") {\n          if (isAnima) {\n            if (pose === \"prone\") {\n              idleCameraTags.push(\"high angle\", \"three-quarter view from beside the bed, looking gently down at her sleeping body, her head resting on the pillow near the top of the frame, upright orientation\");\n            } else if (pose === \"side\") {\n              idleCameraTags.push(\"high angle\", \"three-quarter view from beside the bed, looking gently down at her sleeping on her side, her head resting on the pillow near the upper part of the frame, upright orientation\");\n            } else {\n              idleCameraTags.push(\"high angle\", \"three-quarter view from beside the bed, looking gently down at her sleeping body, her head resting on the pillow near the top of the frame, upper body and torso in frame, upright orientation\");\n            }\n          } else {\n            idleCameraTags.push(\"from side\", \"high angle\");\n          }\n          for (const nt of [\"upside-down\", \"inverted\", \"head at bottom\", \"from below\", \"sitting\", \"sitting up\"]) {\n            if (!negSet.has(nt))\n              neg.push(nt);\n          }\n        }\n        idleNegative = neg.join(\", \");\n      }\n      if (awake) {\n        const extra = pick(expression, req.model).split(\",\").map((t) => t.trim()).filter((t) => /^(red face|sweat|messy hair|heavy breath|trembling|\\(?(?:full-face )?blush(?::[\\d. ]+\\)?)?)$/.test(t));\n        if (idle) {\n          if (isAnima)\n            extra.push(\"keeping her eyes tightly closed, pretending to be fast asleep\");\n        } else if (lv === 1) {\n          if (isAnima)\n            extra.push(\"body stiffening slightly as she tries to keep pretending to sleep\");\n        } else if (lv === 2) {\n          extra.push(\"trembling\");\n          if (isAnima)\n            extra.push(\"sensitized body faintly trembling as she struggles to keep pretending to sleep\");\n        } else if (lv === 3) {\n          extra.push(\"trembling\", \"teary eyes\");\n          if (isAnima)\n            extra.push(\"deeply sensitized body trembling with glistening tears at the corners of her eyes as she barely holds back her voice\");\n        } else if (lv >= 4) {\n          extra.push(isAnima ? \"(trembling:1.15)\" : \"trembling\", \"teary eyes\");\n          if (isAnima)\n            extra.push(\"completely sensitized body trembling uncontrollably with tears welling up as she desperately tries to stay pretending to sleep\");\n        }\n        const negHasPov = negSet.has(\"pov\");\n        const tags = req.positive.split(\",\").map((t) => t.trim()).filter((t) => {\n          const key = normalizeTag(t);\n          if (!t)\n            return false;\n          if (/^(open eyes|wide eyes|half-closed eyes|half-closed eye|one eye closed|dazed|looking at viewer|eye contact|wink|smile|light smile|gentle smile|slight smile|grin|happy|:3)$/.test(key))\n            return false;\n          if (idle && /^(from above|overhead|bird's eye view|high angle)$/.test(key))\n            return false;\n          if (negHasPov && key === \"pov\")\n            return false;\n          return true;\n        });\n        return {\n          positive: [...new Set([...tags, ...idleCameraTags, ...negSet.has(\"closed eyes\") ? [] : [\"closed eyes\"], ...extra, ...wetTags])].join(\", \"),\n          ...idleNegative ? { negative: idleNegative } : {}\n        };\n      }\n      const face = pick(expression, req.model).split(\",\").map((t) => t.trim()).filter((t) => /^(sleeping|sweat|messy hair|heavy breath|trembling|\\(?(?:full-face )?blush(?::[\\d. ]+\\)?)?)$/.test(t) || /^(still asleep|her body trembling)/.test(t));\n      if (lv === 1) {\n        if (isAnima)\n          face.push(\"subtle twitching in her sleep as the sensitive spot is touched\");\n      } else if (lv === 2) {\n        face.push(\"trembling\");\n        if (isAnima)\n          face.push(\"her sensitized body reacting with a faint shiver in her sleep\");\n      } else if (lv === 3) {\n        face.push(\"trembling\");\n        if (isAnima)\n          face.push(\"deeply sensitized body trembling noticeably under the touch even in her sleep\");\n      } else if (lv >= 4) {\n        face.push(isAnima ? \"(trembling:1.15)\" : \"trembling\", \"teary eyes\");\n        if (isAnima)\n          face.push(\"completely sensitized body melting helplessly under the touch even in her sleep, trembling with glistening tears\");\n      }\n      if (act !== \"sleep_mouth\") {\n        if (climaxes >= 2) {\n          if (lv <= 1)\n            face.push(isAnima ? \"parted lips\" : \"open mouth\");\n          else if (lv === 2)\n            face.push(\"open mouth\");\n          else if (lv === 3)\n            face.push(isAnima ? \"(open mouth:1.1)\" : \"open mouth\", \"saliva\");\n          else\n            face.push(isAnima ? \"(open mouth:1.15)\" : \"open mouth\", \"saliva\");\n        } else {\n          if (lv <= 1)\n            face.push(\"closed mouth\");\n          else if (lv === 2)\n            face.push(isAnima ? \"parted lips\" : \"open mouth\");\n          else if (lv === 3)\n            face.push(\"open mouth\");\n          else\n            face.push(isAnima ? \"(open mouth:1.1)\" : \"open mouth\", \"saliva\");\n        }\n      }\n      const tags = req.positive.split(\",\").map((t) => t.trim()).filter((t) => {\n        const key = t.toLowerCase().replace(/^\\(+|(:\\s*[\\d.]+)?\\)+$/g, \"\").replace(/_/g, \" \");\n        if (idle && /^(from above|overhead|bird's eye view|high angle)$/.test(key))\n          return false;\n        return t && !(REMOVE_TAGS.has(key) && ![\"standing\", \"day\", \"sunlight\"].includes(key)) && !/^(sleeping|open eyes|wide eyes|half-closed eyes|one eye closed|light blush|blush|full-face blush|closed eyes)$/.test(key);\n      });\n      const selected = act === \"sleep_mouth\" ? face.filter((t) => !/^(closed mouth|wavy mouth|parted lips|open mouth)/.test(normalizeTag(t))) : face;\n      const closedEyeTag = isAnima ? \"(closed eyes:1.35)\" : \"closed eyes\";\n      return {\n        positive: [...new Set([...tags, ...idleCameraTags, closedEyeTag, \"sleeping\", ...selected, ...wetTags])].join(\", \"),\n        ...idleNegative ? { negative: idleNegative } : {}\n      };\n    }\n  });\n  const scene = {\n    illustrious: \"solo, indoors, bedroom, night, closed eyes\",\n    anima: \"solo, indoors, bedroom, night, closed eyes, a girl asleep alone in her dark bedroom\"\n  };\n  const deskSleep = { illustrious: \"sleeping on desk\", anima: \"sleeping on desk, fell asleep while studying\" };\n  const lights = {\n    entry: { illustrious: \"moonlight, curtains\", anima: \"moonlight, curtains, pale moonlight through the curtains\" },\n    after: { illustrious: \"dim lighting, upper body\", anima: \"dim lighting, upper body, lit only by a faint lamp\" }\n  };\n  api.functions.register({\n    id: \"picture\",\n    params: [\"entity\"],\n    ret: \"string\",\n    doc: \"새벽 방문의 입장과 퇴실 직전 그림 키\",\n    run(v, [who]) {\n      if (who !== \"heroine\" || v.gameStat?.(\"era\") !== \"present\" || !isAdultHeroine(v))\n        return \"\";\n      const ev = v.event?.();\n      const entry = ev?.event === \"night_visit:visit\" && ev.node === \"inside\";\n      if (!entry && !(ev?.event === \"night_visit:after\" && (ev.node === \"quiet\" || ev.node === \"awake_end\")))\n        return \"\";\n      const pose = String(v.entity(\"heroine\")?.sleepPose ?? v.gameStat?.(\"night_visit_pose\"));\n      if (!poses[pose])\n        return \"\";\n      return pose + \"_\" + (entry ? 0 : expressionIndex(v, ev?.node === \"awake_end\"));\n    }\n  });\n  api.images.request({\n    id: \"night_picture\",\n    layer: \"scene\",\n    order: 100,\n    run(req, v) {\n      if (req.pack || !req.cast.includes(\"heroine\"))\n        return;\n      const [pose, index] = String(req.values[\"cast.night_visit\"] ?? \"\").split(\"_\");\n      const expression = expressions[Number(index)];\n      if (!poses[pose] || !expression)\n        return;\n      const m = req.model;\n      const lighting = pick(lights[index === \"0\" ? \"entry\" : \"after\"], m);\n      const outfit = String(req.values[\"cast.outfit_key\"] ?? \"\");\n      const adultPajamas = isAdultHeroine(v) && /^pajamas_(soyeon|seohwa|hyewon)$/.test(outfit);\n      const base = req.positive.split(\",\").map((t) => t.trim()).filter((t) => {\n        return t && !REMOVE_TAGS.has(normalizeTag(t));\n      });\n      if (adultPajamas) {\n        for (const tag of PAJAMA_TAGS) {\n          if (tag.trim() && !base.includes(tag.trim()))\n            base.push(tag.trim());\n        }\n      }\n      const negative = req.negative ?? \"\";\n      const existing = new Set(negative.split(\",\").map((t) => t.trim()));\n      const extra = [...new Set(NEGATIVE_TAGS.map((t) => t.trim()))].filter((t) => t && !existing.has(t));\n      return {\n        ...extra.length ? { negative: [negative, ...extra].filter(Boolean).join(\", \") } : {},\n        positive: [\n          ...base,\n          pick(scene, m),\n          pick(poses[pose], m),\n          pose === \"sitting\" && Number(index) < 5 ? pick(deskSleep, m) : \"\",\n          lighting,\n          pick(expression, m)\n        ].filter(Boolean).join(\", \")\n      };\n    }\n  });\n  api.stages.use(\"maehwa:replay.register\", {\n    id: \"night_album\",\n    at: \"after\",\n    run(ctx) {\n      ctx.add({\n        id: \"night_visit.visit\",\n        title: \"문틈의 불빛\",\n        chapter: \"히로인 · 새벽 방문\",\n        tab: \"h\",\n        era: \"present\",\n        event: \"night_visit:visit\",\n        hairOpt: true,\n        allowEvents: [\"night_visit:after\"],\n        hasSex: true,\n        thumbNodes: [\"inside\"],\n        day: 100,\n        hour: 1,\n        baseGame: {\n          chapter_no: 9,\n          era: \"present\",\n          free: \"none\",\n          free_day: 99,\n          night_visit_cohabiting: true,\n          sex_who: \"none\"\n        },\n        basePlaces: { hero: \"living\", heroine: \"her_room\" },\n        variantLabel: \"잠든 모습\",\n        variants: [\n          { id: \"supine\", label: \"침대 · 바로 누워 잠든 모습\" },\n          { id: \"side\", label: \"침대 · 옆으로 잠든 모습\" },\n          { id: \"prone\", label: \"침대 · 엎드려 잠든 모습\" },\n          { id: \"sitting\", label: \"책상 · 앉아 잠든 모습\" }\n        ]\n      });\n    }\n  });\n  const bedPose = (pose) => pose === \"supine\" || pose === \"side\" || pose === \"prone\";\n  const outfitModeKey = \"night_visit:outfit_mode\";\n  api.stages.use(\"maehwa:heroine_outfit.select\", {\n    id: \"night_outfit\",\n    at: \"after\",\n    run(selection) {\n      const { view } = selection;\n      if (!isAdultHeroine(view) || view.gameStat(\"era\") !== \"present\")\n        return;\n      const evId = String(view.event?.()?.event ?? \"\");\n      if (evId === \"night_visit:morning\")\n        return;\n      if (!evId.startsWith(\"night_visit:\") && view.gameStat(\"sex_who\") !== \"night_visit\")\n        return;\n      const locked = String(view.data?.(outfitModeKey) ?? \"\");\n      if (locked === \"home\" || locked === \"sleep\") {\n        selection.mode = locked;\n        return;\n      }\n      const pose = view.entity(\"heroine\")?.sleepPose ?? view.gameStat(\"night_visit_pose\");\n      if (pose === \"sitting\")\n        selection.mode = \"home\";\n      else if (bedPose(pose))\n        selection.mode = \"sleep\";\n    }\n  });\n  const tonight = (v) => v.gameStat?.(\"era\") === \"present\" && isAdultHeroine(v);\n  const DEV_STATS = [\"dev_mouth\", \"dev_chest\", \"dev_clit\", \"dev_vagina\", \"dev_ass\"];\n  const avgDev = (v) => {\n    const g = v.entity(\"heroine\");\n    if (!g)\n      return 0;\n    let sum = 0;\n    for (const s of DEV_STATS)\n      sum += Number(g.stat(s) ?? 0);\n    return sum / DEV_STATS.length;\n  };\n  const isHighDev = (v) => {\n    const g = v.entity(\"heroine\");\n    if (!g)\n      return false;\n    return avgDev(v) >= 100 && Number(g.stat(\"affection\") ?? 0) >= 70;\n  };\n  const longingNeedDays = (v) => {\n    const g = v.entity(\"heroine\");\n    const aff = Number(g?.stat(\"affection\") ?? 0);\n    return avgDev(v) >= 150 || aff >= 85 ? 2 : 3;\n  };\n  const isLongingDue = (v) => {\n    if (!tonight(v) || !isHighDev(v))\n      return false;\n    const last = Number(v.gameStat?.(\"night_visit_last_climax_day\") ?? 0);\n    if (last <= 0)\n      return false;\n    const day = Number(v.time?.day ?? 0);\n    return day - last >= longingNeedDays(v);\n  };\n  api.functions.register({\n    id: \"longing_due\",\n    params: [],\n    ret: \"boolean\",\n    doc: \"마지막 수면간 절정 후 기준 일수(2~3일)가 지나 애타하는 상태인가\",\n    run: (v) => isLongingDue(v)\n  });\n  api.functions.register({\n    id: \"eligible\",\n    params: [],\n    ret: \"boolean\",\n    doc: \"지금 거실에서 잠든 동거인의 방을 방문할 수 있는가 — 이벤트가 열린 그 시각에 판정한다\",\n    run(v) {\n      const girl = v.entity(\"heroine\");\n      return tonight(v) && v.gameStat?.(\"free\") === \"present\" && v.gameStat?.(\"sex_who\") === \"none\" && !v.gameStat?.(\"free_out\") && v.entity(\"hero\")?.place === \"living\" && girl?.place === \"her_room\" && girl.stat(\"asleep\") === true;\n    }\n  });\n  api.stages.use(\"maehwa:free_time.register\", {\n    id: \"night\",\n    at: \"after\",\n    run({ view, add }) {\n      if (!tonight(view))\n        return;\n      add({ id: \"night_visit:visit\", at: \"00:00\", until: \"01:00\", event: \"night_visit:visit\" });\n    }\n  });\n  api.stages.use(\"maehwa:day_end_morning.register\", {\n    id: \"night_morning\",\n    at: \"after\",\n    run({ view, add }) {\n      if (view.gameStat?.(\"era\") !== \"present\" || !isAdultHeroine(view))\n        return;\n      if (view.gameStat?.(\"free\") !== \"present\")\n        return;\n      const m = String(view.gameStat?.(\"night_visit_morning\") ?? \"none\");\n      if (m !== \"none\" && m) {\n        add({ id: \"night_visit:morning\", event: \"night_visit:morning\" });\n        return;\n      }\n      const day = Number(view.time?.day ?? 0);\n      if (isLongingDue(view) && Number(view.gameStat?.(\"night_visit_tease_day\") ?? 0) !== day) {\n        add({ id: \"night_visit:morning\", event: \"night_visit:morning\" });\n      }\n    }\n  });\n  const pajamaKey = \"night_visit:pajama_top\";\n  function setPajamaTop(v, pose) {\n    const clearing = pose === \"none\" || !pose;\n    const mode = clearing ? \"\" : pose === \"sitting\" ? \"home\" : bedPose(pose) ? \"sleep\" : \"\";\n    const active = mode === \"sleep\" && tonight(v);\n    const cmds = [{ op: \"data\", key: outfitModeKey, value: mode }];\n    if (!active && !v.data(pajamaKey))\n      return cmds;\n    cmds.push({ op: \"look\", entity: \"heroine\", underwear_top: active ? false : null }, { op: \"outfit\", entity: \"heroine\", set: active ? { bottom: \"pants\" } : null, merge: true }, { op: \"data\", key: pajamaKey, value: active });\n    return cmds;\n  }\n  api.effects.register({\n    id: \"visit_outfit\",\n    params: [\"string\"],\n    sequential: true,\n    doc: \"방문 중 입장 자세에 따라 잠옷·집옷 설정을 고정하고 퇴실 시 해제한다.\",\n    run: (v, [pose]) => setPajamaTop(v, pose)\n  });\n  api.effects.register({\n    id: \"roll_mood\",\n    params: [],\n    sequential: true,\n    doc: \"고개발·고애정 상태에서 이번 밤 특수 상태(waiting/longing/both)를 판정한다.\",\n    run(v) {\n      if (v.data?.(\"maehwa:replay_run\"))\n        return [{ op: \"gamestat\", stat: \"night_visit_mood\", mode: \"set\", value: \"none\" }];\n      const pose = String(v.entity(\"heroine\")?.sleepPose ?? v.gameStat?.(\"night_visit_pose\") ?? \"\");\n      if (!bedPose(pose) || !isHighDev(v)) {\n        return [{ op: \"gamestat\", stat: \"night_visit_mood\", mode: \"set\", value: \"none\" }];\n      }\n      const longing = isLongingDue(v);\n      const total = Number(v.gameStat?.(\"night_visit_total\") ?? 0);\n      const waiting = total >= 1 && v.random() < 0.5;\n      const mood = longing && waiting ? \"both\" : longing ? \"longing\" : waiting ? \"waiting\" : \"none\";\n      return [{ op: \"gamestat\", stat: \"night_visit_mood\", mode: \"set\", value: mood }];\n    }\n  });\n  api.effects.register({\n    id: \"mark_tease_if_due\",\n    params: [],\n    sequential: true,\n    doc: \"미절정 기준 일수가 지난 밤에 방문하지 않고 넘겼으면 다음 날 아침 떠보기 상태를 예약한다.\",\n    run(v) {\n      if (!isLongingDue(v))\n        return [];\n      const curMorning = String(v.gameStat?.(\"night_visit_morning\") ?? \"none\");\n      if (curMorning !== \"none\")\n        return [];\n      const day = Number(v.time?.day ?? 0);\n      if (Number(v.gameStat?.(\"night_visit_tease_day\") ?? 0) === day)\n        return [];\n      return [{ op: \"gamestat\", stat: \"night_visit_morning\", mode: \"set\", value: \"tease\" }];\n    }\n  });\n  api.effects.register({\n    id: \"sleep_start_idle\",\n    params: [\"entity\", \"entity\"],\n    sequential: true,\n    doc: \"행위 없는 대기(sleep_idle · still) 상태로 수면간 페이즈를 시작하고, waiting/longing/both에 따른 초기 복장·흥분을 적용한다.\",\n    run(v, [actorId, targetId]) {\n      const mood = String(v.gameStat?.(\"night_visit_mood\") ?? \"none\");\n      const target = String(targetId);\n      const startFeign = mood === \"waiting\" || mood === \"longing\" || mood === \"both\";\n      const cmds = [\n        {\n          op: \"sexphase\",\n          action: \"start\",\n          sleeping: true,\n          ...startFeign ? { feign: true } : {},\n          act: \"sleep_idle\",\n          entities: [String(actorId), target]\n        },\n        {\n          op: \"sexphase\",\n          action: \"pace\",\n          entity: String(actorId),\n          pace: \"still\"\n        }\n      ];\n      if (mood === \"waiting\" || mood === \"both\") {\n        cmds.push({ op: \"undress\", entity: target, side: \"top\", stage: 6 });\n      }\n      if (mood === \"longing\" || mood === \"both\") {\n        cmds.push({ op: \"undress\", entity: target, side: \"bottom\", stage: 2 });\n      }\n      if (startFeign) {\n        const curArousal = Number(v.entity(target)?.stat(\"arousal\") ?? 0);\n        const minArousal = mood === \"both\" ? 65 : mood === \"longing\" ? 60 : 55;\n        cmds.push({ op: \"gamestat\", stat: \"night_visit_awake\", mode: \"set\", value: true }, { op: \"gamestat\", stat: \"night_visit_ever_awake\", mode: \"set\", value: true }, { op: \"stat\", entity: target, stat: \"arousal\", mode: \"set\", value: Math.max(minArousal, curArousal) });\n        if (mood === \"longing\" || mood === \"both\") {\n          cmds.push({ op: \"sexphase\", action: \"pleasure\", entity: target, value: mood === \"both\" ? 30 : 25 });\n        }\n      }\n      return cmds;\n    }\n  });\n  api.on(\"game.loaded\", (_, v) => {\n    if (v.gameStat(\"sex_who\") === \"night_visit\" || v.data(pajamaKey)) {\n      const locked = String(v.data(outfitModeKey) ?? \"\");\n      const pose = locked === \"home\" ? \"sitting\" : locked === \"sleep\" ? \"supine\" : v.entity(\"heroine\")?.sleepPose ?? v.gameStat(\"night_visit_pose\");\n      return setPajamaTop(v, pose);\n    }\n  });\n  api.on(\"sleep.pose\", (e) => {\n    if (e.entity !== \"heroine\")\n      return;\n    return [{ op: \"gamestat\", stat: \"night_visit_pose\", mode: \"set\", value: e.pose }];\n  });\n  api.on(\"sex.climax\", (e, view) => {\n    if (e.entity === \"heroine\" && view.gameStat?.(\"sex_who\") === \"night_visit\")\n      return [\n        { op: \"gamestat\", stat: \"night_visit_climaxes\", mode: \"add\", value: 1 },\n        { op: \"gamestat\", stat: \"night_visit_last_climax_day\", mode: \"set\", value: Number(view.time?.day ?? 0) }\n      ];\n    if (e.entity !== \"hero\" || view.gameStat?.(\"sex_who\") !== \"night_visit\")\n      return;\n    if (String(view.eval(\"sex_finish(hero)\")) !== \"mouth\")\n      return;\n    return [{ op: \"gamestat\", stat: \"night_visit_mouth\", mode: \"set\", value: true }];\n  });\n  api.on(\"sex.feign\", (e, v) => {\n    if (e.entity !== \"heroine\" || v.gameStat?.(\"sex_who\") !== \"night_visit\")\n      return;\n    return [\n      { op: \"gamestat\", stat: \"night_visit_awake\", mode: \"set\", value: true },\n      { op: \"gamestat\", stat: \"night_visit_ever_awake\", mode: \"set\", value: true },\n      {\n        op: \"stat\",\n        entity: e.entity,\n        stat: \"arousal\",\n        mode: \"set\",\n        value: Math.max(50.5, Number(v.eval(\"heroine.arousal\")))\n      }\n    ];\n  });\n  const NIGHT_START_KEY = \"night_visit:sex_start_min\";\n  const NIGHT_MAX_MIN = 120;\n  api.on(\"sex.started\", (_e, view) => {\n    if (view.gameStat?.(\"sex_who\") !== \"night_visit\")\n      return [];\n    return [{ op: \"data\", key: NIGHT_START_KEY, value: Number(view.now ?? 0) }];\n  });\n  const checkDawnCutoff = (view) => {\n    if (view.gameStat?.(\"sex_who\") !== \"night_visit\")\n      return [];\n    if (view.data?.(\"maehwa:replay_run\"))\n      return [];\n    const me = String(view.player || \"hero\");\n    if (!view.sexOf?.(me))\n      return [];\n    const startRaw = view.data?.(NIGHT_START_KEY);\n    const startMin = typeof startRaw === \"number\" ? startRaw : null;\n    const elapsed = startMin !== null ? Number(view.now ?? 0) - startMin : 0;\n    const hour = Number(view.time?.hour ?? 0);\n    const hitDuration = startMin !== null && elapsed >= NIGHT_MAX_MIN;\n    const hitThreeAm = hour >= 3 && hour < 6;\n    if (!hitDuration && !hitThreeAm)\n      return [];\n    const msg = hitDuration ? \"어느새 두 시간 가까이 흘렀다. 더 머물다가는 들킬 것 같아 조용히 손을 거두었다.\" : \"시계가 어느새 새벽 세 시를 가리키고 있었다. 더 머물다가는 들킬 것 같아 조용히 손을 거두었다.\";\n    return [\n      { op: \"log\", kind: \"event\", text: msg },\n      { op: \"data\", key: NIGHT_START_KEY, value: null },\n      { op: \"sexphase\", action: \"end\", entity: me }\n    ];\n  };\n  api.on(\"time.passed\", (_e, view) => checkDawnCutoff(view));\n  api.on(\"action.done\", (_e, view) => checkDawnCutoff(view));\n  api.on(\"sex.ended\", (e, view) => {\n    if (view.gameStat?.(\"sex_who\") !== \"night_visit\")\n      return;\n    if (!e.members.includes(\"heroine\"))\n      return;\n    const act = String(e.act ?? \"\").replace(\"sleep_\", \"\");\n    const woke = e.result === \"woke\";\n    return [\n      { op: \"data\", key: NIGHT_START_KEY, value: null },\n      { op: \"gamestat\", stat: \"night_visit_woke\", mode: \"set\", value: woke },\n      { op: \"gamestat\", stat: \"night_visit_mood\", mode: \"set\", value: \"none\" },\n      ...woke ? [{ op: \"gamestat\", stat: \"night_visit_ever_awake\", mode: \"set\", value: true }] : [],\n      {\n        op: \"gamestat\",\n        stat: \"night_visit_act\",\n        mode: \"set\",\n        value: [\"kiss\", \"touch\", \"nipple\", \"finger\", \"lick\", \"solo\", \"hand\", \"hair\", \"feet\", \"thighs\", \"butt\", \"breasts\", \"mouth\"].includes(act) ? act : \"none\"\n      },\n      { op: \"event\", event: \"night_visit:after\", roles: { girl: \"heroine\" }, priority: 10 }\n    ];\n  });\n};\n"
    }
  ],
  "assets": [],
  "translations": {}
});
