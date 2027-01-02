// "Core Technical & Performance USPs": one short paragraph per product, in the style of the Kerovit proposal:
// a feature headline, a full stop, then one to three sentences with the real size and the benefit.
// Built from the product's own name, type and size, so the same design in another colour shares its text and
// a product added later by a price-list upload gets one too. No prices here: this file is public.
//
// Facts come from the Kerovit proposal (brand pillars, tested products) and kerovit.com. Keep claims to the
// material a product really has: brass / cartridge / PVD sentences never go on ABS, steel or ceramic items.
// Check after every change: node tools/check_usps.mjs

const X = "\\s*[xX×]\\s*", N = "\\d+(?:\\.\\d+)?";
const clean = (s) => String(s || "").replace(/ﬂ/g, "fl").replace(/ﬀ/g, "ff").replace(/ﬁ/g, "fi").replace(/[’']{2}/g, "”").replace(/\s+/g, " ").trim();
const dims = (s) => s.replace(new RegExp(X, "g"), " x ").trim();
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const join = (...a) => a.filter(Boolean).join(" ");
const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);

/** sizes Kerovit publishes on the product page (or in the proposal) that the price list leaves out */
const SIZE = {
  KAJ0455: "525 x 410 x 160", KAJ0456: "520 x 385 x 155",
  KGP20019: "425 x 425 x 155", KGP20001: "565 x 405 x 150", KGP20002: "495 x 370 x 140", KGP20012: "610 x 410 x 125",
  KGP20004: "590 x 390 x 135", KGP20005: "590 x 390 x 135", KGP20016: "495 x 370 x 150", KGP20018: "560 x 410 x 135",
  KAJ0584: "520 x 360 x 360", KAJ0585: "520 x 360 x 360", KAJ0587: "520 x 365 x 375", KAJ0586: "485 x 345 x 400",
  KAJ0588: "495 x 365 x 365", KAJ0589: "495 x 365 x 365",
  KA570040: "250", KA570041: "360 x 240", KA570042: "280", KA570043: "250", KA570044: "200 x 300",
  KA520010: "115.8", KA520012: "120", KA520013: "125", KA520014: "120", KA520015: "110", KA520016: "115 x 115",
  KA570025: "250", KA570027: "400 x 400", "KA600001-6": "250 x 400", "KA600001-7": "600 x 600", "KA600001-8": "700 x 380",
  KA620003: "130 x 120",
};

// ---- finish sentences
function finishOf(p, coating) {
  const f = clean(p.finish);
  if (!f) return "";
  if (/ & /.test(f)) return `The two-tone ${f} finish makes it a highlight of the bathroom.`;
  if (/gold|gunmetal/i.test(f) && coating) return `The ${f} PVD coating bonds tightly to the surface, so the colour resists scratches, tarnishing and corrosion.`;
  if (/chrome/i.test(f)) return "The mirror-like Chrome finish is easy to wipe clean and suits every bathroom.";
  return `The ${f} finish gives it a rich, modern look.`;
}
/** brass faucets and fittings: Klassic is chrome plated, Aurum has its own finish */
const brass = (p) => (p.collection === "AURUM" ? finishOf(p, true)
  : "Made from 100% virgin brass with thick nickel and chrome plating for a long-lasting shine.");

const NEOPERL = "The NEOPERL aerator mixes air into the water for a soft, splash-free flow that also saves water.";
const SPOUT_AERATOR = "The world-class NEOPERL aerator mixes air into the water for a soft, even and splash-free flow.";   // every bath spout has one (codes ending 11016 / 11017)
const CARTRIDGE = "The ceramic cartridge is tested for 5 lakh cycles, so the lever stays smooth and drip-free for years.";
const ANTISCALD = "The thermostatic cartridge holds the set temperature steady even when water pressure changes, with a 38°C safety lock to prevent accidental scalding.";
const fits = (c, what = "the concealed body") => (c.fits ? `Made to fit ${what} ${c.fits}.` : "");

// ---- faucets, showers, accessories: the first matching rule wins.
// c = {p, n: lower-case name + option + details, name, size, inch, height, fits, base, outlets, colour}
const RULES = [
  // ---------- exact points from the proposal
  [(c) => c.base === "KB3WHTCB003", () => ["Precision Anti-Scald Thermostatic Control", "The high-sensitivity thermostatic cartridge keeps the water temperature steady against pressure changes. It has a 38°C safety override lock and shuts off the hot water automatically if the cold supply fails."]],
  [(c) => c.base === "KB3WHTCT003", (c) => ["3-Way Multi-Outlet Versatility", join("A single concealed unit controls three bath functions, such as an overhead rain shower, a hand shower and a bath spout or body jets.", fits(c))]],
  [(c) => c.base === "KB2911016", (c) => ["Slim 162 mm Reach with Splash-Free Flow", join("The 5° angled outlet of this bath spout fills the tub or bucket neatly.", SPOUT_AERATOR, brass(c.p))]],
  [(c) => c.base === "KB2311017", (c) => ["2-in-1 Bath Spout with Pull-Knob Diverter", join("The built-in diverter sends water to the G1/2” hand-shower outlet below, so no separate diverter is needed. The world-class NEOPERL aerator, angled 10° forward, gives a soft and splash-free flow.", brass(c.p))]],
  [(c) => c.base === "KB2911023", (c) => ["Clutter-Free Single-Plate Design", join("The spout and lever share one wall plate, and the 207 mm reach with a 5° angled aerator brings water to the centre of the basin.", fits(c), brass(c.p))]],
  [(c) => c.base === "KB2311023", (c) => ["Splash-Free 10° Forward-Angled NEOPERL Aerator", join("A soft, aerated stream falls cleanly over the basin drain without wetting the counter.", fits(c), brass(c.p))]],
  [(c) => c.base === "KA600005", (c) => ["Dual-Function Rain + Waterfall Spa Shower", join("One sleek head gives two experiences: a 220 x 180 mm rain zone for full-body coverage and a 150 x 10 mm waterfall slot that relaxes the neck and shoulders.", finishOf(c.p))]],
  [(c) => c.base === "KA570011", () => ["Brass Ball Joint with 3D Movement", "The strong brass swivel joint lets you turn the spray to any angle, while the light, corrosion-proof 200 mm ABS head gives full-body coverage without straining the shower arm."]],
  [(c) => c.base === "KA570013", (c) => ["Brass Ball Joint with 3D Movement", `The strong brass swivel joint lets you turn the spray to any angle. The wide ${c.size} mm ABS head is light, corrosion-proof and gives generous rain coverage.`]],
  [(c) => c.base === "KA520010", () => ["All-in-One 3-Flow Hand Shower Set", "A wide 115.8 mm spray head with three functions, a matching wall hook and a flexible hose come together in one box, ready to install."]],

  // ---------- thermostats and concealed mixers
  [/the?rmostat\w*.*body|themostat\w*.*body|body.*thermostat/, (c) => ["Precision Anti-Scald Thermostatic Control", join(ANTISCALD, `This concealed body stays inside the wall${/push type/.test(c.n) ? " and works with push-type trims" : ""}; choose the matching trims for the visible part.`)]],
  [/shower set with thermostat/, (c) => [`${c.n.match(/^\d/)[0]}-Function Thermostatic Shower System`, join(`The overhead rain shower, hand shower and ${/^4/.test(c.n) ? "waterfall outlet" : "water outlet"} work from one unit, and the thermostat keeps the temperature steady.`, "It has a brass faucet, a stainless steel shower tube and a handy glass shelf.", finishOf(c.p))]],
  [/therm.*trim/, (c) => [/push/.test(c.n) ? "One-Push Control for 3 Outlets" : `${c.outlets}-Way Multi-Outlet Versatility`, join(/push/.test(c.n) ? "Push to open each outlet and turn to set the flow, while the thermostat keeps the temperature steady." : `One concealed unit runs ${c.outlets === 2 ? "two outlets, such as an overhead shower and a hand shower or spout," : "three outlets, such as an overhead shower, a hand shower and a spout,"} at a steady temperature.`, fits(c), finishOf(c.p, true))]],
  [/therm/, (c) => [`${c.outlets}-Outlet Multi-Function Spa Control`, join(
    { 2: "Controls two outlets, such as an overhead rain shower and a hand shower, from one neat wall plate.",
      4: "Controls four outlets, such as a rain shower, waterfall, hand shower and body jets or spout, from one neat wall plate.",
      6: "Controls six outlets, such as rain, waterfall, mist, hand shower, body jets and spout, for a complete home-spa shower." }[c.outlets], ANTISCALD, finishOf(c.p, true))]],
  [/basin mixer body/, (c) => (/35 ?mm/.test(c.n)
    ? ["Smooth 35 mm Ceramic Cartridge", join(CARTRIDGE, "The brass body stays hidden in the wall, so only the slim spout and lever are seen; choose the matching trims.")]
    : [`Water-Saving ${/40 ?mm/.test(c.n) || /^KB(111|2311)022$/.test(c.base) ? "40 mm " : ""}Two-Stage Ceramic Cartridge`, "The first stage gives a gentle flow for hand washing and brushing, cutting water wastage by up to 50%. Lift the lever past the soft stop for full flow. Tested for over 5 lakh cycles."])],
  [/basin tap body/, (c) => (/self closing/.test(c.n)
    ? ["Auto-Stop Tap That Saves Water", "Press once and the water stops by itself after a short flow, so it can never be left running. The concealed wall-mounted design is ideal for offices, hotels and public washrooms."]
    : ["Concealed Body for Cold-Water Basin Taps", "The strong brass body stays hidden in the wall and keeps the basin area clean and clutter-free. Choose the matching cold-only trims for the visible part."])],
  [/basin tap trims/, (c) => ["Clean Wall-Mounted Look for Cold Water", join("Only the spout and handle are seen on the wall, which keeps the countertop free and easy to clean.", fits(c), brass(c.p))]],
  [/basin mixer trims/, (c) => ["Clutter-Free Wall-Mounted Basin Mixer", join("The spout and single lever sit on the wall, which frees the countertop and makes cleaning easy. The NEOPERL aerator gives a soft, splash-free flow.", fits(c), brass(c.p))]],
  [/stop cock body/, (c) => {
    const g = clean(c.name).match(/G\s?\d\/\d”?/)?.[0];
    return [`${/heavy/.test(c.n) ? "Heavy-Duty" : "Strong"} Brass Body for Concealed Lines`, join(`Controls the water to a shower or a bathroom line from inside the wall${g ? `, with a ${g} connection` : ""}.`, "It is pressure tested at 16 kg/cm² for leak-free service; choose the matching trims for the handle.")];
  }],
  [/stop cock trims|csc trims/, (c) => ["Neat Control for Concealed Water Lines", join("Lets you open, close or adjust the water to a shower or bathroom line from a slim handle and wall flange.", fits(c, "the concealed stop cock body"), brass(c.p))]],
  [/progressive cartridge/, (c) => ["One-Turn Progressive Cartridge", join("A single turning movement starts the water cold and warms it gradually, so you reach a comfortable temperature without a sudden burst of hot water.", /trims/.test(c.n) ? "The trims give a slim, clean look on the wall." : "The brass body stays hidden in the wall; choose the matching trims.")]],
  [/trio function|multi shower/, (c) => [/trio/.test(c.n) ? "High Flow for Showers and Spout" : "High Flow for Multiple Showers", join(/trio/.test(c.n) ? "The hi-flow concealed body supplies the showers and the spout with a strong, even flow, and the trims are included." : "The hi-flow concealed body supplies more than one shower with a strong, even flow, and the trims are included.", brass(c.p))]],
  [/deusch.*body/, () => ["Reliable Concealed Mixer Body", join("Mixes hot and cold water from inside the wall with one easy lever.", CARTRIDGE, "Choose the matching Deusch trims for the visible part.")]],
  [/deusch/, (c) => ["Slim Look with Single-Lever Control", join("Flow and temperature are set with one easy lever, and only a neat plate is seen on the wall.", fits(c), brass(c.p))]],
  [/(mixer|diverter) body/, (c) => {
    const mm = c.n.match(/(\d{2}) ?mm/)?.[1], three = /(^|\D)3([ -]|way)/.test(c.n), hi = /hi(gh)?[ -]?flow/.test(c.n);
    return [hi ? "High-Flow Body for Strong Showers" : "Concealed Body for Bath and Shower", join(
      hi ? "Delivers a generous flow for large rain showers and lets you switch between the outlets with one control." : `Mixes hot and cold water and lets you switch between ${three ? "the overhead shower, hand shower and spout" : "the shower and the spout"}.`,
      `The ${mm ? mm + " mm " : ""}ceramic cartridge is tested for 5 lakh cycles.`, "The brass body stays hidden in the wall; choose the matching trims.")];
  }],
  [/(diverter|shower mixer|bath (&|and) shower).*trim/, (c) => {
    const three = /(^|\D)3([ -]|way)/.test(c.n), hi = /hi(gh)?[ -]?flow|flo pro/.test(c.n);
    return [hi ? `High-Flow ${three ? "3-Way " : ""}Shower Control` : "One Lever for Bath and Shower", join(
      `Set the flow and temperature with one lever and switch easily between ${three ? "the overhead shower, hand shower and spout" : "the shower and the spout"}.`,
      hi ? "The high flow suits large rain showers." : "Only a neat plate is seen, so the wall stays clean.", fits(c), brass(c.p))];
  }],

  // ---------- flush valves, sensors, self-closing
  [/urinal flush body/, () => ["Urinal Flush That Stops by Itself", "One press releases a measured flush and then closes automatically, which saves water and keeps the urinal fresh. The concealed body leaves the wall clean, and the trims are included."]],
  [/flush valve/, (c) => {
    const dual = /dual/.test(c.n), mm = c.n.match(/(32|40) ?mm/)?.[1], sq = /square/.test(c.n) ? "square" : /round/.test(c.n) ? "round" : "";
    const l = c.n.match(/6\s?\/\s?3/) ? ["6/3 Litre ", "3 litre ", "6 litre "] : ["", "", ""];
    const six = /\b6 ?l/.test(c.n) ? "6 Litre " : "";
    return [dual ? `Water-Saving ${l[0]}Dual Flush` : `Powerful ${six}Single Flush`, join(
      dual ? `Choose a ${l[1]}half flush for liquid waste or a ${l[2]}full flush when needed.` : "Gives a strong, complete flush from a single press.",
      `The ${mm ? mm + " mm " : ""}concealed valve saves space because no cistern is needed${sq ? `, and the ${sq} flange gives a tidy finish` : ""}.`, finishOf(c.p, true))];
  }],
  [/flush cock/, () => ["Direct, Strong Flush without a Cistern", "The 25 mm body gives a quick, powerful flush straight from the water line. It comes complete with trims and is made in solid brass for heavy daily use."]],
  [/urinal sensor/, () => ["Touch-Free Automatic Urinal Flush", "The infrared sensor flushes by itself, so hygiene never depends on a button. It works on AC or DC power and comes as a complete kit, ideal for offices, malls and hotels."]],
  [/sensor tap/, (c) => ["Touch-Free Sensor Operation", join("Water starts when hands come near and stops when they move away, which improves hygiene and avoids wastage.", /ac\/dc/.test(c.n) ? "It works on AC or DC power, so it suits every site." : `The ${/wall/.test(c.n) ? "wall-mounted design keeps the counter free" : "deck-mounted design fits neatly on the basin or counter"}.`, finishOf(c.p, true))]],
  [/self closing/, (c) => ["Auto-Stop Action Saves Water", join("Press once and the water stops by itself after a short flow, so it is never left running.",
    /urinal/.test(c.n) ? "Made for urinals and supplied with attachment and flange." : /angle/.test(c.n) ? "A practical choice for controlled supply points in public washrooms, supplied with a flange." : "Ideal for offices, schools, hotels and other busy washrooms, and supplied with a flange.")]],

  // ---------- sink and wall mixers
  [/pull[- ]?out/, (c) => (/sus 304/.test(c.n)
    ? ["3-Function Pull-Out Kitchen Spray", "Pull the spray head out to rinse vegetables, large vessels and every corner of the sink. The SUS 304 stainless steel body and handle resist rust, and the 35 mm ceramic cartridge keeps the lever smooth."]
    : ["Flexible Pull-Out Spout for Easy Washing", join(`Pull the spout out to reach every corner of the sink and rinse large vessels with ease${/2 way/.test(c.n) ? ", and switch between two flow types" : ""}.`, "The swivel spout and single lever make everyday kitchen work quicker.", finishOf(c.p, true))])],
  [/2 way sink mixer/, (c) => ["Two-Way Flow for the Kitchen", join("Switch between two flow types for filling and rinsing, and turn the swivel spout to cover the whole sink. One lever sets both flow and temperature.", finishOf(c.p, true))]],
  [/sink mixer/, (c) => ["Swivel Spout for Full Sink Coverage", join(/single lever/.test(c.n) ? "The spout turns from side to side, and one lever sets both flow and temperature." : "The spout turns from side to side, and you can mix hot and cold water as you like.", /wall/.test(c.n) ? "Wall mounting keeps the counter free." : "", brass(c.p))]],
  [/swan neck/, (c) => ["Tall Swan-Neck Spout", join("The high curved spout leaves plenty of room for hands, large vessels and bottles.", brass(c.p))]],
  [/sink (cock|tap)/, (c) => ["Swivel Spout for Easy Washing", join("The spout turns from side to side, so you can reach the whole sink and clear the space when it is not in use.", brass(c.p))]],
  [/wall mixer/, (c) => {
    const three = /3[ -]in[ -]1/.test(c.n), two = /2[ -]in[ -]1/.test(c.n);
    return [three ? "3-in-1 Bath Mixer" : two ? "2-in-1 Bath Mixer" : "Simple Hot and Cold Bath Mixer", join(
      three ? "Runs the spout, overhead shower and hand shower from a single mixer." : two ? (/crutch/.test(c.n) ? "Runs the spout and a telephonic hand shower, which rests on the built-in crutch." : "Runs the spout and a shower from a single mixer.") : /non[- ]telephonic/.test(c.n) ? "Mixes hot and cold water for the spout, for bathrooms that do not need a telephonic hand shower." : "Mixes hot and cold water for comfortable bathing.",
      "The exposed design is easy to install and service without breaking tiles.", brass(c.p))];
  }],
  [/exposed (bath|shower|single)/, (c) => [`Exposed Mixer for ${/overhead/.test(c.n) ? "Overhead" : "Hand"} Shower`, join(`One lever sets flow and temperature for the spout and the ${/overhead/.test(c.n) ? "overhead" : "hand"} shower.`, "It mounts on the wall, so installing or servicing it needs no tile breaking.", brass(c.p))]],

  // ---------- basin taps and mixers
  [/tall.*basin mixer|basin mixer.*tall/, (c) => ["Tall Body for Counter-Top Basins", join(`The raised spout${c.height ? ` (${c.height} high)` : ""} clears bowl-type basins with comfortable space for the hands.`, CARTRIDGE, c.p.collection === "AURUM" ? brass(c.p) : NEOPERL)]],
  [/hole basin mixer/, (c) => [/swivel/.test(c.n) ? "Classic Basin Mixer with Swivel Spout" : "Classic Centre-Hole Basin Mixer", join("Gives easy control of hot and cold water from a single basin hole.", NEOPERL, brass(c.p))]],
  [/basin mixer/, (c) => ["Easy One-Hand Flow and Temperature Control", join("A single lever sets both hot and cold water in one smooth movement.", CARTRIDGE, c.p.collection === "AURUM" ? brass(c.p) : NEOPERL)]],
  [/tall.*pillar|pillar.*tall/, (c) => ["Tall Spout for Counter-Top Basins", join(`The raised body${c.height ? ` (${c.height} high)` : ""} suits bowl-type basins and leaves ample space for hand washing. The NEOPERL aerator gives a soft, splash-free flow.`, brass(c.p))]],
  [/pillar/, (c) => ["Soft, Splash-Free Basin Flow", join("The NEOPERL aerator adds air to the water for a gentle stream that does not splash and saves water.", brass(c.p))]],

  // ---------- bib taps, spouts, valves
  [/(2|two)[ -]way (bib|bip)/, (c) => ["Two Outlets from One Tap", join("Fill a bucket from the spout and connect a health faucet or hose to the second outlet, without an extra water point.", brass(c.p))]],
  [/long body bib/, (c) => ["Extended Reach for Buckets and Tubs", join("The longer body brings the water away from the wall, so filling buckets and washing is more comfortable.", brass(c.p))]],
  [/bib.*nozzle/, (c) => ["Ready for Washing Machine and Hose", join("The nozzle holds a washing machine or garden hose firmly, so it does not slip off.", brass(c.p))]],
  [/bib|bip/, (c) => ["Strong Everyday Tap with Smooth Operation", join("The quick, easy handle gives a full, steady flow for buckets, utility and washing areas.", brass(c.p))]],
  [/spout with diverter|spout.*(tip[- ]?ton|diverter)/, (c) => ["2-in-1 Bath Spout with Built-In Diverter", join("The built-in diverter sends water from the spout to the shower, so no separate diverter is needed.", SPOUT_AERATOR, brass(c.p))]],
  [/spout/, (c) => ["Full, Splash-Free Bath Filling", join(`This bath spout fills the tub or bucket quickly${/flange/.test(c.n) ? ", and the flange covers the wall opening neatly" : ""}.`, SPOUT_AERATOR, brass(c.p))]],
  [/(2|two)[ -]way angle/, (c) => ["Two Connections from One Water Point", join("Feeds two fittings, such as a health faucet and a cistern or geyser, from one wall point and lets you shut them off easily.", brass(c.p))]],
  [/(angle|angular) (valve|cock)/, (c) => (/\bss\b.{0,12}abs/.test(c.n)
    ? ["Rust-Resistant Stainless Steel Body", "Shuts off the water to a geyser, cistern or basin quickly when service is needed. The stainless steel body resists rust and the light ABS handle turns easily."]
    : /brass.{0,12}abs/.test(c.n) ? ["Solid Brass Body with Easy-Grip Handle", "Shuts off the water to a geyser, cistern or basin quickly when service is needed. The brass body handles high pressure and the light ABS handle turns easily."]
      : ["Smooth Quarter-Turn Ceramic Disc Operation", join("The ceramic disc opens and closes with a short, easy turn and prevents drips, stiffness and thread wear.", brass(c.p))])],

  // ---------- body jets, ceiling and overhead showers
  [/wall outlet/, (c) => ["2-in-1 Space-Saving Design", join("The concealed water outlet and the hand-shower holder are combined in one compact fitting, which keeps the shower wall tidy.", finishOf(c.p, true))]],
  [/body jet/, (c) => ["Targeted Hydrotherapy Massage", join("Focused water jets relax the back and shoulders for a spa-like shower at home.", c.base === "KA620003" ? `The ${c.size} mm brass body sits almost flat on the wall with a slim 10 mm profile.` : c.size ? `The brass body measures ${c.size} mm.` : "", "Soft silicone nozzles are easy to wipe free of hard-water scale.", finishOf(c.p, true))]],
  [/ceiling shower (with|without)/, (c) => {
    const three = /^three/.test(c.n), led = / with chromo/.test(c.n);
    return [led ? "Spa Shower with Chromotherapy Lights" : `${three ? "Three" : "Two"}-Function Ceiling Spa Shower`, join(
      led ? "Enjoy rain, two waterfalls and four mists, with coloured lights that set a relaxing mood." : three ? "Choose rain, waterfall or two fine mists from one ceiling panel." : "Choose full rain or fine mist from one ceiling panel.",
      `The${c.size ? ` ${c.size} mm` : ""} stainless steel panel resists rust and gives wide, full-body coverage.`, finishOf(c.p))];
  }],
  [/function ceiling shower/, (c) => ["Wide Rain from the Ceiling", join(`The${c.size ? ` ${c.size} mm` : ""} brass shower covers the whole body with a soft, even rainfall directly from above.`, finishOf(c.p, true))]],
  [/led shower head/, (c) => ["Three Spray Modes with LED Light", join("Switch between rain, rain curtain and spray, while the LED light adds a calm, spa-like mood. The stainless steel body resists rust.", finishOf(c.p))]],
  [/water ?fall abs/, (c) => ["Relaxing Waterfall Flow", `A wide sheet of water falls softly on the neck and shoulders. The slim ${c.size} mm ABS body is light and does not rust.`]],
  [/hand shower/, (c) => {
    const k = /five|5 f/.test(c.n) ? "Five" : /three|3 f/.test(c.n) ? "Three" : "", led = /led/.test(c.n), d3 = /3d spray/.test(c.n), ss = /ss hand shower/.test(c.n), abs = /abs (square |round )?hand/.test(c.n);
    const long = /1\.5 ?m/.test(c.n) || /^KA52001[2-6]$/.test(c.base);
    const box = [/hook/.test(c.n) && "hook", /(with|abs) holder/.test(c.n) && "holder", /fixing kit/.test(c.n) && "fixing kit", /hose|tube/.test(c.n) && `${long ? "1.5 m " : ""}hose`].filter(Boolean);
    return [led ? "LED-Lit Hand Shower" : k ? `${k}-Function Multi-Spray Versatility` : d3 ? "3D Spray for Full Coverage" : "Comfortable, Focused Rinsing", join(
      led ? "The LED light adds a modern touch while the spray rinses gently and evenly." : k ? `Switch easily between ${k.toLowerCase()} spray modes for a soft shower, a stronger massage or quick rinsing.` : d3 ? "The angled spray pattern covers more of the body, so you rinse faster." : "Brings the water where you need it, which makes bathing children and elders, and cleaning the shower area, much easier.",
      c.size ? `The ${c.size} mm head is ${ss ? "made of stainless steel and " : ""}easy to hold.` : ss ? `The ${c.inch ? c.inch + "” " : ""}stainless steel head resists rust and is easy to hold.` : abs ? "The light ABS body is comfortable to hold and does not rust." : "",
      box.length ? `Supplied with ${list(box)}.` : "", finishOf(c.p))];
  }],
  [/abs round shower arm/, (c) => ["Matching Arm for a Complete Look", join("The light, rust-proof ABS arm is made in the same finish as the shower head.", fits(c, "shower"), finishOf(c.p))]],
  [/ceiling mounted shower arm/, (c) => ["Straight Drop for True Rain Showers", join(`The ${c.size ? c.size + " mm " : ""}ceiling arm holds the shower directly overhead, so water falls straight down for a natural rain effect.`, finishOf(c.p))]],
  [/^wall mounted .*shower arm|^(ss )?shower arm/, (c) => ["Firm Support at the Right Distance", join(`The ${c.inch ? c.inch + "” " : ""}arm ${Number(c.inch) >= 15 ? "brings a large rain shower well away from the wall for comfortable bathing" : "suits standard overhead showers in compact bathing areas"}.`, /45 ?deg|45°/.test(c.n) ? "The 45° angle directs the spray towards the body." : "", /\bss\b/.test(c.n) ? "Made of stainless steel to resist rust." : "")]],
  [/shower/, (c) => {
    const head = c.n.replace(/(,? ?with |\+ ?)?(\d+(\.\d+)?” )?(ss |304 )?shower arm.*/, "");   // the head alone, without the arm
    const inch = head.match(/(\d+(?:\.\d+)?)”/)?.[1];
    const ss = /\bss\b|stainless/.test(head), abs = /abs/.test(head), br = /brass/.test(c.n), acr = /acrylic/.test(c.n);
    const arm = /shower arm/.test(c.n), size = c.size ? `${c.size} mm` : inch ? `${inch}”` : "";
    const big = parseFloat(c.size || 0) >= 200 || Number(inch) >= 8 || /rain/.test(c.n) || /^KA57002[56]$/.test(c.base);
    const [h, first] = /air controlled/.test(c.n) ? ["Air-Mixed Rain for a Softer Shower", "Air is mixed into the water, so the drops feel fuller and softer."]
      : /water saving/.test(c.n) ? ["Water-Saving Rain Shower", "Spreads the water evenly for a full rain feel while keeping water use low."]
        : /ultra-thin/.test(c.n) ? ["Ultra-Thin Rain Shower", "The slim plate looks elegant overhead and gives a wide, even rainfall."]
          : /(three|five|multi) function/.test(c.n) ? ["Multiple Spray Modes in One Shower", "Change between spray patterns, from a wide soft shower to a stronger jet."]
            : /3d spray/.test(c.n) ? ["3D Spray for Full Coverage", "The angled spray pattern covers more of the body, so you rinse faster."]
              : /bristol pack/.test(c.n) ? ["Complete Shower Set in One Pack", "Gives a steady, focused spray that works well in everyday bathrooms."]
                : big ? ["Full-Body Rain Coverage", "Gives a wide, even flow that covers the head and shoulders comfortably."]
                  : ["Strong, Focused Overhead Spray", "Gives a steady, concentrated spray that works well in everyday bathrooms."];
    const mat = acr ? "brass and acrylic" : br ? "brass" : ss ? "stainless steel" : abs ? "light, rust-proof ABS" : "";
    return [h, join(first, mat ? `The ${size ? size + " " : ""}head is made of ${mat}.` : size ? `The head size is ${size}.` : "",
      !arm ? "" : /304/.test(c.n) ? "It comes with an 18” SUS 304 stainless steel shower arm." : /ss shower arm|arm \(ss|arm.*\(ss\)/.test(c.n) ? "It comes with a stainless steel shower arm." : "It comes with a matching shower arm.", finishOf(c.p, br && !acr))];
  }],

  // ---------- health faucets
  [/health faucet/, (c) => {
    const hose = c.n.match(/(\d(?:\.\d)?) m /)?.[1], set = hose ? `Comes with a hook and ${hose} m hose, ready to install.` : "";
    if (/brass/.test(c.n)) return ["Solid Brass Body for Long-Term Pressure Resistance", join("Unlike ABS plastic sprays that can crack or leak at the trigger, the brass body withstands high water pressure and daily drops.", set, finishOf(c.p, true))];
    if (/pom/.test(c.n)) return ["Smart Pressure Regulator in the Nozzle", "Adjust the flow from gentle to strong at the nozzle itself. The tough POM body does not rust, and the 1.2 m braided hose gives a comfortable reach."];
    if (/rub-?it/.test(c.n)) return ["Rub-Clean Nozzle System", join("Hard-water scale comes off by simply rubbing the soft nozzles, so the spray stays strong.", /lift-up/.test(c.n) ? "The lift-up function makes it easy to use with one hand." : "", /high pressure/.test(c.n) ? "Supplied with a hook and a stainless steel high-pressure hose." : set)];
    if (/2 flow/.test(c.n)) return ["Two Flow Modes for Comfort", join("Choose a soft or a stronger spray to suit every member of the family.", set)];
    return [/lift-up/.test(c.n) ? "Easy Lift-Up Operation" : "Light and Easy Everyday Hygiene", join(/lift-up/.test(c.n) ? "The lift-up trigger works smoothly with one hand and gives an even, controlled spray." : `The ${/abs/.test(c.n) ? "light ABS body is comfortable to hold, does not rust" : "body is comfortable to hold"} and gives an even, controlled spray.`, set)];
  }],

  // ---------- waste fittings and allied products
  [/bottle trap/, (c) => (c.p.collection === "AURUM"
    ? ["Tool-Free Removable Clean-Out Cap", join("Unscrew the base by hand to remove hair, soap or a dropped ring without opening the basin plumbing. The water seal blocks drain smell and insects.", finishOf(c.p))]
    : ["Airtight Water-Seal Against Odour and Pests", "A pool of clean water always stays inside the bottle chamber and blocks drain smell, gases and insects from entering the bathroom. The base opens for easy cleaning."])],
  [/pop-?up/, (c) => ["Colour-Matched Ceramic Cap with Overflow Protection", join(`The ${c.colour ? c.colour + " " : ""}ceramic top hides the metal drain and blends with the basin.`, "The full-thread brass body has an overflow slot that prevents accidental spills, and the G1¼” thread fits any standard bottle trap.")]],
  [/waste coupling/, (c) => {
    const half = /half/.test(c.n), full = /full/.test(c.n), mm = c.n.match(/(\d{2,3}) ?mm/)?.[1];
    return [half ? "Half-Thread Coupling for Basins with Overflow" : full ? "Full-Thread Coupling for Flexible Fitting" : "Leak-Free Basin Drain Joint", join(`Connects the basin to the bottle trap with a tight, leak-free joint${mm ? `; the length is ${mm} mm` : ""}.`,
      half ? "The open upper part lets overflow water drain safely." : full ? "The full thread adjusts to thin or thick basins and counters." : "", /\bss\b/.test(c.n) ? "Stainless steel resists rust in daily wet use." : /brass/.test(c.n) ? "The brass body lasts for years." : "", finishOf(c.p))];
  }],
  [/extension nipple/, (c) => ["Perfect Alignment with the Wall Tile", join(`Extends the water point${c.inch ? ` by ${c.inch}”` : ""} so that taps and valves sit flush with the finished wall, without breaking tiles.`, finishOf(c.p))]],
  [/urinal spreader/, () => ["Even Water Spread for a Clean Urinal", "Spreads the flush water across the full inner surface, so every flush cleans the urinal properly and controls odour."]],
  [/sliding rail/, (c) => ["Adjustable Height for Every User", `Slide the hand shower up or down to suit adults, children and elders. The ${/oval/.test(c.n) ? "oval " : /round/.test(c.n) ? "round " : ""}rail also holds the shower in place, so both hands stay free.`]],
  [/hose|chrome tube|shower tube/, (c) => ["Flexible Reach for Easy Movement", join(/pvc/.test(c.n) ? "The smooth PVC tube bends easily and is simple to wipe clean." : "The hose bends easily and gives comfortable movement for hand showers and health faucets.", /\bss\b|stainless/.test(c.n) ? "Stainless steel resists rust." : "", c.n.match(/(\d(?:\.\d)?) ?m\b/) ? `Length: ${c.n.match(/(\d(?:\.\d)?) ?m\b/)[1]} m.` : "", finishOf(c.p))]],
  [/drainer|floor drain/, (c) => {
    const ss = /ss ?304/.test(c.n), trap = /cockroach/.test(c.n), long = /linear|channel/.test(c.n) || parseFloat(c.size) >= 300;
    const sq = c.n.match(/(\d)[”"]? ?x ?(\d)[”"]/), sz = c.size ? `${c.size} mm` : sq ? `${sq[1]}” x ${sq[2]}”` : c.inch ? `${c.inch}”` : "";
    return [trap ? "Built-In Cockroach Trap" : long ? "Quick Linear Drainage" : /thumb/.test(c.n) ? "Easy Thumb-Lift Cover" : "Fast, Clean Floor Drainage", join(
      trap ? "The trap lets water out but stops cockroaches, insects and drain smell from coming in." : long ? "The long channel carries away water quickly and keeps the shower floor dry and safe." : /thumb/.test(c.n) ? "Lift the cover with your thumb to clean hair and dirt in seconds, without tools." : "Drains water quickly and keeps the bathroom floor dry, with a grating that holds back hair and dirt.",
      ss ? `Made of SS304 stainless steel that resists rust${sz ? `, size ${sz}` : ""}.` : sz ? `Size: ${sz}.` : "")];
  }],

  // ---------- bath accessories
  [/towel (rail|rack|ring|hanger)|robe? hook|twin hook|soap d|soap holder|tumbler|paper holder|shelf/, (c) => {
    const range = c.n.match(/(convex|square|round|oval) range/)?.[1], inch = c.inch ? c.inch + "” " : "";
    const [h, t] = /towel rail/.test(c.n) ? [`Neat ${inch}Towel Rail`, `Gives a full towel room to spread and dry quickly${c.inch && Number(c.inch) < 20 ? ", even on a small wall" : ""}.`]
      : /towel rack/.test(c.n) ? [`${inch}Rack with Extra Storage`, `Keeps folded towels on top and within easy reach of the shower${/hook/.test(c.n) ? ", with hooks for clothes and bath robes" : ""}.`]
        : /towel ring|towel hanger/.test(c.n) ? ["Handy Towel Holder beside the Basin", "Keeps the hand towel close to the basin, dry and off the counter."]
          : /hook/.test(c.n) ? [/twin/.test(c.n) ? "Twin Hooks in a Compact Size" : "Compact Hook for Robes and Towels", "Holds bath robes, towels or clothes firmly while taking up very little wall space."]
            : /dispenser/.test(c.n) ? ["Clean, Measured Soap at a Press", "Gives the right amount of liquid soap each time, which avoids waste and keeps the counter free of soap marks."]
              : /double soap/.test(c.n) ? ["Two Soaps, One Neat Fitting", "Keeps two soaps separate, dry and within easy reach."]
                : /soap/.test(c.n) ? ["Keeps Soap Dry and in Place", "Holds the soap safely within reach of the basin or shower and keeps the counter clean."]
                  : /tumbler/.test(c.n) ? ["Tidy Place for Brushes and Paste", "Holds the tumbler firmly on the wall, so toothbrushes stay upright and the counter stays clear."]
                    : /paper/.test(c.n) ? (/flap/.test(c.n) ? ["Covered Holder Keeps Paper Dry", "The flap protects the roll from splashes and helps to tear the paper neatly."] : ["Easy-Reach Paper Holder", "Keeps the roll firmly in place and easy to change."])
                      : /corner/.test(c.n) ? ["Smart Use of Corner Space", "The corner shelf holds shampoo and daily items without taking up wall space."] : ["Clear Shelf Space for Daily Items", `The ${inch}${/glass/.test(c.n) ? "glass " : ""}shelf keeps cosmetics and daily items in easy reach and wipes clean quickly.`];
    const abs = /\babs\b/.test(c.n), ss = /\bss\b/.test(c.n);
    return [h, join(t, abs && ss ? "The ABS and stainless steel build is light and resists rust." : ss ? "Stainless steel construction resists rust in wet areas." : abs ? "The light ABS body does not rust." : "",
      range ? `Part of the ${cap(range)} range${/twin arms/.test(c.n) ? " with twin arms" : ""}, so the whole bathroom can match.` : "", finishOf(c.p))];
  }],

  // ---------- sanitaryware accessories
  [/seat cover/, (c) => {
    const uf = /\buf\b/.test(c.n), pp = /\bpp\b/.test(c.n), soft = /soft[- ]close/.test(c.n), baby = /baby/.test(c.n);
    return [baby ? "Family Seat with Built-In Baby Seat" : soft ? `Silent Soft-Close${/thin|slim/.test(c.n) ? " Slim" : ""} Seat` : "Strong, Easy-Clean Seat Cover", join(
      baby ? "A smaller seat for children is built in, so the whole family can use one toilet safely." : "",
      soft ? "The lid and seat come down slowly without banging, which is quieter and safer for children's fingers." : "A simple, sturdy seat and lid for everyday use that is easy to wipe clean.",
      uf ? "The hard UF material resists scratches and keeps its shine." : pp ? "The tough PP material is light and handles daily use well." : "", c.size ? `Size: ${c.size} mm.` : "", c.fitsText)];
  }],
  [/twin flush fitting/, (c) => ["Dual-Button Water Saving", join("Gives a half flush for liquid waste and a full flush when needed, which cuts daily water use.", c.fitsText)]],
  [/urinal fitting|kimura.s fitting/, (c) => ["Made-to-Match Urinal Fitting", /p-trap/.test(c.n) ? "Connects the Kimura urinal to the drain, and the water seal in the P-trap blocks drain smell from entering the washroom." : "Connects the Kimura urinal to the water line from the back, with a neat hidden joint and a secure fit."]],
  [/concealed cistern/, (c) => {
    const slim = /^\d+ x \d+ x \d+$/.test(c.size) ? c.size.split(" x ").pop() : "", none = /without frame/.test(c.n);
    return [slim ? `Slim ${slim} mm In-Wall Tank` : "Clean Look with an In-Wall Tank", join(c.base === "KAJ0466" || c.base === "KAJ0533" ? "The dual-flush tank hides inside the wall, and its foam insulation prevents dampness and softens the refill sound." : "The tank hides completely inside the wall, which saves floor space and gives the bathroom a clean look.",
      /pneumatic/.test(c.n) ? "The pneumatic system gives a light, soft-touch flush." : "", none ? "The frameless body suits solid masonry walls." : /full frame/.test(c.n) ? "The full frame gives firm support for a wall-hung toilet." : /half frame/.test(c.n) ? "The half frame makes wall mounting quick and firm." : "", c.size ? `Size: ${c.size} mm.` : "")];
  }],
  [/cistern/, (c) => [/dual/.test(c.n) ? "Water-Saving Dual Flush Tank" : /slim/.test(c.n) ? "Slim Tank for Small Bathrooms" : "Reliable Everyday Flush Tank", join(
    /dual/.test(c.n) ? "Choose a half flush for liquid waste and a full flush when needed, which cuts daily water use." : "Gives a complete, dependable flush every time.", /\bisi\b/.test(c.n) ? "ISI-marked for tested quality." : "", /exposed/.test(c.n) ? "The exposed tank is easy to fit and service." : "", c.size ? `Size: ${c.size} mm.` : "", c.fitsText)]],
  [/actuation plate|flush plate/, (c) => [/crimson/.test(c.n) ? "Sleek, Borderless Rectangular Profile" : "Slim Dual-Flush Wall Plate", join(
    /crimson/.test(c.n) ? "Sits flat against the wall with razor-thin button seams and matches modern rectangular fittings." : "Separate buttons for half and full flush save water, and the flat plate keeps the wall clean and easy to wipe.",
    c.fits ? `Works with concealed cistern ${c.fits}.` : "", finishOf(c.p))]],
  [/half pedestal/, (c) => ["Floating Look with Hidden Plumbing", join("The half pedestal covers the trap and pipes while the floor below stays open and easy to clean.", c.size ? `Size: ${c.size} mm.` : "", c.fitsText)]],
  [/pedestal/, (c) => ["Firm Support with Hidden Plumbing", join("The ceramic pedestal supports the basin from the floor and hides the trap and pipes for a tidy look.", c.size ? `Size: ${c.size} mm.` : "", c.fitsText)]],
  [/fischer/, () => ["Secure Wall Fixing", "A complete Fischer fixing set that holds wall-hung sanitaryware firmly on the wall, for safe use over the years."]],
  [/rag bolt/, () => ["Secure Wall and Floor Fixing", "A rag bolt set that anchors sanitaryware firmly to the wall or floor, for safe use over the years."]],
  [/division plate/, (c) => ["Sleek Privacy Partition for Urinals", `Gives each user privacy and stops splashes between urinals. The smooth surface is easy to clean. Size: ${c.size} mm.`]],
  [/cazzo/, (c) => ["Ceramic P-Trap That Blocks Odour", `The water seal inside the trap stops drain smell from entering the bathroom, and the glazed ceramic surface does not rust. Size: ${c.size} mm.`]],
  [/pan connector/, (c) => [/offset/.test(c.n) ? "Offset Joint for Misaligned Drains" : "Leak-Free Toilet to Drain Joint", join(/offset/.test(c.n) ? "Connects the toilet to the drain even when the two are not in line, and seals tightly against leaks and smell." : "Joins the toilet outlet to the drain pipe with a tight seal that prevents leaks and smell.", c.size ? `Size: ${c.size} mm.` : "")]],
  [/nuvia/, (c) => ["Hands-Free Washing", `Lets you wash without touching a tap, which keeps hands cleaner in busy washrooms. Size: ${c.size} mm.`]],
];

// ---- toilets
function toilet(c) {
  const n = c.n, seat = /uf\b.*seat/.test(n) ? "UF" : /pp\b.*seat/.test(n) ? "PP" : "", anySeat = /seat cover/.test(n) && !/without[^)]*seat/.test(n), soft = /soft[- ]close/.test(n);
  const size = c.size ? `Size: ${c.size} mm.` : "";
  if (/savio/.test(n)) return ["Fully Automatic Tankless Smart Toilet", "The seat cover opens and closes by itself, and the siphonic tornado jet flushes automatically. The 3-in-1 stainless steel nozzle with turbo wash is kept hygienic by UV LED sterilisation. Floor mounted, 300 mm rough-in."];
  if (/ethan/.test(n)) return ["Smart Wash with Full Comfort Control", "Rear and front wash with massage, a warm dryer and adjustable water, seat and dryer temperature. Kids wash, light and energy saver modes suit the whole family, and the rimless bowl is easy to clean."];
  if (/squatting/.test(n)) return [/city pan/.test(n) ? "Compact City Pan" : "Strong, Easy-Clean Squatting Pan", join("The open shape is quick to clean and comfortable for daily use.", /\bisi\b/.test(n) ? "ISI-marked for tested quality." : "The smooth glazed ceramic surface resists stains.", c.trap, size)];
  if (/anglo/.test(n)) return ["Two Ways to Use One Toilet", join("The wide Anglo-Indian rim suits both sitting and squatting, so it is comfortable for every age group.", anySeat && `${seat ? seat + " seat" : "Seat"} cover included.`, c.trap, size)];
  const box = /box[- ]rim/.test(n), rim = !box && /rim-?less|rim[- ]free/.test(n), one = /one piece/.test(n), hung = /wall[- ]?hung/.test(n) && !one;
  const [head, flush] = /quiet 3\.0/.test(n) ? ["Gen-3 Tornado Quiet 3.0 Flushing", "Third-generation directional jets create a 360° whirlpool that cleans the whole bowl quietly, prevents splashing and saves up to 30% water per flush."]
    : /tornado quiet/.test(n) ? ["Whisper-Quiet Tornado Flushing", "Water moves in a smooth, continuous spiral instead of falling loudly from the rim, so the bowl is cleaned fully with very little noise."]
      : /tornado/.test(n) ? ["Powerful Tornado Flushing", "Swirling water covers the full bowl and clears waste in one strong flush."]
        : /4d/.test(n) ? ["4D Flush for a Spotless Bowl", "Water flows from several directions to clean every part of the bowl in one flush."]
          : /s[iy]phonic/.test(n) ? ["Quiet, Deep-Cleaning Siphonic Flush", "The siphon action pulls waste out with strong suction, which leaves a cleaner bowl with less noise and smell."]
            : /jet/.test(n) ? ["Built-In Jet for Easy Hygiene", "The wash jet is built into the toilet, so no separate health faucet is needed."]
              : rim ? ["Hygienic Rimless Bowl", "With no hidden edge, dirt and germs have nowhere to collect, and the bowl wipes clean in seconds."]
                : box ? ["Neat Box-Rim Design", "The closed rim guides water evenly around the bowl for a complete, controlled flush."]
                  : /washdown/.test(n) ? ["Strong Washdown Flush", "Water pushes waste out quickly and directly, so the bowl stays clean with every flush."]
                    : hung ? ["Space-Saving Wall-Hung Design", "Fixed to the wall with the floor left open, it makes the bathroom look larger and easy to mop."]
                      : one ? ["Seamless One-Piece Body", "The tank and bowl are made as one body, so there are no joints to collect dirt."]
                        : /couple/.test(n) ? ["Compact Coupled Tank Design", "The tank sits directly on the bowl for a neat, space-saving fit."]
                          : ["Comfortable, Dependable Daily Use", "A sturdy floor-mounted ceramic toilet with a comfortable sitting height."];
  const second = rim && head !== "Hygienic Rimless Bowl" ? "The rimless bowl has no hidden edge for germs and is easy to wipe." : rim && hung ? "The wall-hung body leaves the floor open and easy to mop." : "";
  const col = c.p.collection === "AURUM" && c.colour ? `The ${c.colour} finish gives the bathroom a designer look.` : "";
  return [head, join(flush, second, anySeat && `The ${join(seat, soft && "soft-close", "seat cover")} ${soft ? "closes slowly without banging" : "is included"}.`,
    /conceal(ed)? fixing/.test(n) || /^KAJ058[456]$/.test(c.base) ? "Concealed fixing screws give a clean outer look." : "", col, c.trap, size)];
}
function urinal(c) {
  const n = c.n, [h, t] = /sensor/.test(n) ? ["Touch-Free Sensor Flushing", "The sensor flushes automatically after use, which keeps the urinal hygienic and saves water."]
    : /squatting/.test(n) ? ["Low-Level Squatting Urinal", "Fits at floor level and is simple to wash down, ideal for public and industrial washrooms."]
      : /large/.test(n) ? ["Large Bowl for Busy Washrooms", "The wide bowl reduces splashing and suits busy public washrooms."]
        : /small/.test(n) ? ["Compact Size for Small Washrooms", "The flat back sits close to the wall and saves space."]
          : /concealed inlet/.test(n) ? ["Hidden Inlet and Outlet for a Clean Look", "No pipes are seen on the wall, so it looks neat and is easy to wipe."]
            : ["Clean Shape with Easy Maintenance", "The smooth curved bowl guides water evenly and is easy to wipe clean."];
  return [h, join(t, /\bisi\b/.test(n) ? "ISI-marked for tested quality." : "The glazed ceramic surface resists stains and odour.", /complete set/.test(n) ? "Supplied with the back inlet fitting." : "", c.size && `Size: ${c.size} mm.`)];
}
// ---- basins
function basin(c) {
  const n = c.n, l = parseFloat(c.size), rim = n.match(/(rose gold|gold) rim/)?.[1], thin = /thin rim/.test(n) || /^KAJ045[456]$/.test(c.base);
  const only = /without pedestal/.test(n), ped = /pedestal/.test(n), small = l <= 470;
  const [head, t] = c.base === "KAJ0455" && !rim ? ["Sleek Thin-Rim Tapered Basin", "Gently sloped sides and rounded corners give more washing space and stop water from pooling or splashing over the edge."]
    : c.base === "KAJ0456" && !rim ? ["Pill-Oval Shape with Generous Depth", "The soft oval form and tapered sides give a large washing area and keep splashes off the counter."]
      : rim ? [`Designer ${rim === "gold" ? "Gold" : "Rose Gold"} Rim`, `The ${rim} line around the white bowl makes it the centre of attention on any counter.`]
        : only ? ["Basin Ready for a Matching Pedestal", `Works with a ${/half pedestal/.test(n) ? "half pedestal that leaves the floor open" : "pedestal that supports it from the floor"} and hides the trap and pipes. The pedestal is sold separately.`]
        : /integrated pedestal/.test(n) ? ["Basin and Pedestal in One Piece", "The one-piece body hides the trap and pipes and has no joint where dirt can collect, so cleaning is easy."]
          : /half pedestal/.test(n) ? ["Floating Look with Hidden Plumbing", "The half pedestal covers the trap and pipes while the floor below stays open and easy to clean."]
            : ped ? ["Classic Basin with Full Support", "The pedestal supports the basin from the floor and hides the trap and pipes for a tidy look."]
              : /under[- ]counter/.test(n) ? ["Seamless Under-Counter Fit", "The basin sits below the counter, so water and dirt can be wiped straight into the bowl."]
                : /over[- ]counter/.test(n) ? ["Easy Over-Counter Fit", "The rim rests on the counter and covers the cut-out, which gives a neat edge and simple installation."]
                  : /wall[- ]?hung/.test(n) ? [small ? "Compact Wall-Hung Basin" : "Wall-Hung Basin That Frees the Floor", `It fixes straight to the wall, so the floor stays open and easy to clean${small ? ", ideal for small bathrooms" : ""}.`]
                    : thin ? ["Elegant Thin-Rim Design", "The slim edge looks light and modern and leaves more washing space inside the bowl."]
                      : l >= 580 ? ["Wide Bowl for Comfortable Washing", "The large bowl gives plenty of room for washing and becomes the focus of the vanity."]
                        : l <= 420 ? ["Compact Counter-Top Bowl", "Its small footprint leaves more free counter space, ideal for powder rooms and small bathrooms."]
                          : ["Designer Counter-Top Bowl", "It sits on the counter as a design feature and is simple to install and clean."];
  return [head, join(t, l ? `${ped ? "The basin measures" : "It measures"} ${c.size} mm.` : "",
    c.p.collection !== "AURUM" ? "The smooth glazed ceramic surface resists stains." : !rim && c.colour ? `The ${c.colour} finish adds a premium touch.` : "",
    /complete set/.test(n) && ped ? "Basin and pedestal are supplied together." : "", c.fits ? `Pairs with the matching pop-up drainer ${c.fits}.` : "")];
}
function vanity(c) {
  const d = clean(c.p.details), cab = d.match(new RegExp(`Cabinet\\s*:?\\s*(${N}${X}${N})`, "i"))?.[1], mir = d.match(new RegExp(`Mirror\\s*:?\\s*(${N}${X}${N})`, "i"))?.[1];
  const wide = parseInt(cab, 10), led = /led/i.test(d + " " + c.name);
  return [led ? "Smart LED Light with Motion Sensor" : "Coordinated Cabinet and Mirror Set", join(
    led ? "The light switches on as you come near, so there is no switch to touch with wet hands." : "The cabinet and mirror are designed together, so the basin area looks complete and well planned.",
    cab ? `The ${dims(cab)} mm cabinet ${wide >= 1000 ? "suits a large master bathroom" : wide >= 800 ? "suits a family bathroom" : "fits neatly in compact bathrooms"}${mir ? ` and comes with a matching ${dims(mir)} mm mirror` : ""}.` : "")];
}

/** the facts of one product that the rules look at */
function facts(p) {
  const name = clean(p.name), all = clean([p.name, p.variant, p.details].join(" "));
  const base = /^KA600001-\d/.test(p.code) ? p.code.match(/^KA600001-\d/)[0] : String(p.code).split("-")[0];
  // the "(Compatible with … body)" remark names another product: kept out of the text the rules look at
  const n = all.replace(/\((?:compatible|suitable)[^)]*\)?/gi, " ").toLowerCase().replace(/(\d(?:\.\d+)?)[’"](?=\D|$)/g, "$1”").replace(/\s+/g, " ").trim();
  const sz = clean([p.details, p.name].join(" ")).match(new RegExp(`(${N}(?:${X}${N}){1,2})\\s*mm`, "i"));
  const one = n.match(/(?:^|[ (:])(\d{2,3}) ?mm\b/);
  // the option (variant) is asked first: the "-PN" plates name their own cisterns there
  const compat = [p.variant, p.name, p.details].map((t) => clean(t).match(/(?:compatible|suitable)(?:\s+(?:with|for|pop-up))?[:\s,]+([^)]+)/i)?.[1]).find(Boolean) || "";
  const codes = (compat.match(/\b[A-Z]{2,}[A-Z0-9]*\d[A-Z0-9-]*/g) || []).filter((x, i, a) => a.indexOf(x) === i);
  const fitsPart = clean(p.details).match(/Fits:\s*(.+)$/)?.[1];
  const seatFor = name.match(/Suitable for ([\d, ]+?)(?:, Size|\)|$)/i)?.[1];
  const traps = [...all.matchAll(/(Open S|P|S)-Trap\s*:?\s*([\d/]+) ?mm/gi)].map((m) => `${/open/i.test(m[1]) ? "open S" : m[1].toUpperCase()}-trap ${m[2]} mm`);
  return {
    p, name, n, base,
    size: sz ? dims(sz[1]) : SIZE[base] || (one ? one[1] : ""),
    inch: n.match(/(\d+(?:\.\d+)?)”/)?.[1] || "",
    height: clean(p.details).match(/Height\s*[:-]?\s*(\d+) ?mm/i)?.[1]?.concat(" mm") || "",
    fits: list(codes),
    fitsText: fitsPart ? `Fits ${list(fitsPart.split(",").map((s) => s.trim()).filter(Boolean))}.` : seatFor ? `Suits models ${list(seatFor.split(/[, ]+/).filter(Boolean))}.` : "",
    outlets: Number(n.match(/(\d) (?:outlet|way|function)/)?.[1]) || (/three/.test(n) ? 3 : /two/.test(n) ? 2 : 0),
    trap: traps.length ? cap(`${list(traps)}.`) : "",
    colour: name.match(/\b(?:Glossy|Matte) (?:(?:Light|Dark|Midnight|Chocolate|Rose|Champagne) )?(?:White|Black|Grey|Green|Coffee|Brown|Blue|Khaki|Gold)\b/i)?.[0] || name.match(/\b(?:Light|Dark) (?:Grey|Green)\b|\bKhaki\b/)?.[0] || clean(p.finish),
  };
}

/** {head, text, generic} for a product; generic = no rule matched (the check script lists these) */
export function uspFor(p) {
  const c = facts(p), nm = c.name.toLowerCase();
  let r;
  if (p.category === "Vanity") r = vanity(c);
  else if (["Sanitaryware", "Toilet", "Basin"].includes(p.category) && p.kind !== "part") {
    if (/urinal/.test(c.n) && !/fitting|division|spreader/.test(nm)) r = urinal(c);
    else if (!/^(uf|pp) |cistern|plate|accessories|pan connector|pop-up drainer/.test(nm)) {
      if (/wall[- ]?hung(?! (wash )?basin)|one piece|ewc|closet|anglo|squatting|toilet|savio|ethan/.test(nm) && p.category !== "Basin") r = toilet(c);
      else if (/basin|counter|pedestal/.test(c.n)) r = basin(c);
    }
  }
  r ||= RULES.find(([t]) => (typeof t === "function" ? t(c) : t.test(c.n)))?.[1](c);
  const generic = !r;
  r ||= ["Trusted Kerovit Quality", join("Designed for comfortable everyday use and easy care, to match the rest of your Kerovit bathroom.", finishOf(p))];
  return { head: r[0], text: r[1].replace(/\s+/g, " ").trim(), generic };
}

/** the paragraph as one line of text: "Headline. Sentences." */
export const uspText = (p) => { const u = uspFor(p); return `${u.head}. ${u.text}`; };
