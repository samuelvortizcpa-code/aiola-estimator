import { useState, useCallback, useEffect, useRef, useMemo } from "react";

// ═══════════════════════════════════════════════════════════════════════════
// AIOLA CPA — TAX SAVINGS ESTIMATOR v2
// Animations, improved branching, dramatic results, mobile-first
// ═══════════════════════════════════════════════════════════════════════════

const C = {
  blue: "#378ADD", blueHover: "#2a75c4", blueDark: "#1e5a9e",
  blueLight: "#e8f2fc", bluePale: "#f4f9fe", blueGlow: "rgba(55,138,221,0.15)",
  navy: "#1a2b4a", navyDeep: "#0f1d35",
  text: "#2d3748", textMuted: "#718096", textLight: "#a0aec0",
  green: "#22c55e", greenDark: "#15803d", greenBg: "#f0fdf4", greenBorder: "#bbf7d0",
  gray: "#e2e8f0", grayDark: "#cbd5e1", grayBg: "#f7fafc",
  orange: "#f59e0b", orangeBg: "#fffbeb", orangeBorder: "#fde68a",
  red: "#ef4444", redBg: "#fef2f2",
  white: "#ffffff",
};

const fmt = (n) => "$" + Math.round(n).toLocaleString("en-US");

// ═══════════════════════════════════════════════════════════════════════════
// STYLES (injected into head)
// ═══════════════════════════════════════════════════════════════════════════

const STYLE_ID = "aiola-estimator-styles";
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800&display=swap');

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes slideInRight {
  from { opacity: 0; transform: translateX(40px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes slideInLeft {
  from { opacity: 0; transform: translateX(-40px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.92); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes pulseGlow {
  0%, 100% { box-shadow: 0 0 0 0 rgba(55,138,221,0.3); }
  50% { box-shadow: 0 0 0 12px rgba(55,138,221,0); }
}
@keyframes countUp {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
@keyframes barGrow {
  from { width: 0%; }
}
@keyframes splitReveal {
  from { opacity: 0; transform: scale(0.9) translateY(8px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
.anim-fiu { animation: fadeInUp 0.5s ease both; }
.anim-fi { animation: fadeIn 0.4s ease both; }
.anim-sir { animation: slideInRight 0.4s ease both; }
.anim-sil { animation: slideInLeft 0.4s ease both; }
.anim-si { animation: scaleIn 0.35s ease both; }
.anim-split { animation: splitReveal 0.5s ease both; }
.anim-d1 { animation-delay: 0.05s; }
.anim-d2 { animation-delay: 0.1s; }
.anim-d3 { animation-delay: 0.15s; }
.anim-d4 { animation-delay: 0.2s; }
.anim-d5 { animation-delay: 0.25s; }
.anim-d6 { animation-delay: 0.3s; }
.anim-d7 { animation-delay: 0.35s; }
.anim-d8 { animation-delay: 0.4s; }
.anim-d9 { animation-delay: 0.5s; }
.anim-d10 { animation-delay: 0.6s; }
.opt-btn {
  width: 100%; padding: 16px 18px; border-radius: 14px;
  border: 2px solid ${C.gray}; background: ${C.white};
  cursor: pointer; text-align: left; font-family: 'DM Sans', sans-serif;
  font-size: 15px; font-weight: 400; color: ${C.text};
  transition: all 0.2s ease; display: flex; align-items: center; gap: 14px;
  -webkit-tap-highlight-color: transparent; min-height: 56px;
}
.opt-btn:active { transform: scale(0.98); }
.opt-btn.selected {
  border-color: ${C.blue}; background: ${C.blueLight};
  font-weight: 600; box-shadow: 0 0 0 3px ${C.blueGlow};
}
.opt-btn:hover:not(.selected) { border-color: ${C.grayDark}; background: #fafbfc; }
.cta-primary {
  width: 100%; padding: 18px 24px; border-radius: 14px; border: none;
  background: ${C.blue}; color: white; font-size: 17px; font-weight: 700;
  cursor: pointer; font-family: 'DM Sans', sans-serif;
  box-shadow: 0 4px 20px rgba(55,138,221,0.3);
  transition: all 0.25s ease; -webkit-tap-highlight-color: transparent;
}
.cta-primary:hover { background: ${C.blueHover}; transform: translateY(-1px);
  box-shadow: 0 6px 24px rgba(55,138,221,0.35); }
.cta-primary:active { transform: scale(0.98) translateY(0); }
.cta-primary:disabled { background: ${C.gray}; color: ${C.textLight};
  box-shadow: none; cursor: default; transform: none; }
.cta-secondary {
  width: 100%; padding: 15px 24px; border-radius: 14px;
  border: 1.5px solid ${C.gray}; background: ${C.white};
  color: ${C.text}; font-size: 15px; font-weight: 600; cursor: pointer;
  font-family: 'DM Sans', sans-serif; transition: all 0.2s;
}
.cta-secondary:hover { border-color: ${C.blue}; color: ${C.blue}; }
.input-field {
  width: 100%; padding: 14px 16px; border-radius: 12px;
  border: 1.5px solid ${C.gray}; font-size: 15px;
  font-family: 'DM Sans', sans-serif; color: ${C.text};
  background: ${C.white}; outline: none; box-sizing: border-box;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.input-field:focus { border-color: ${C.blue}; box-shadow: 0 0 0 3px ${C.blueGlow}; }
.strategy-card {
  padding: 20px; border-radius: 14px; background: ${C.white};
  border: 1px solid ${C.gray}; transition: all 0.2s;
}
.strategy-card.unlocked { border-color: ${C.greenBorder}; }
.strategy-card.unlocked:hover { box-shadow: 0 2px 12px rgba(34,197,94,0.1); }
.spouse-highlight {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border: 2px solid ${C.orange}; border-radius: 14px; padding: 24px 20px;
  position: relative; overflow: hidden;
}
.spouse-highlight::before {
  content: ''; position: absolute; top: -30px; right: -30px;
  width: 80px; height: 80px; border-radius: 50%;
  background: rgba(245,158,11,0.15);
}
`;

// ═══════════════════════════════════════════════════════════════════════════
// LOOKUP TABLES
// ═══════════════════════════════════════════════════════════════════════════

const TAX_RATES = { "under150": 0.22, "150-300": 0.24, "300-500": 0.32, "500-1m": 0.35, "over1m": 0.37 };

const SCORP_SAVINGS = {
  "75-100": [4000, 6500], "100-150": [6500, 10000], "150-250": [10000, 16000],
  "250-400": [16000, 22000], "over400": [20000, 28000],
};

const BONUS_DEP = {
  "under300": { mid: 225000, loss: 74000, op: 12000, r: { 0.22:16280, 0.24:17800, 0.32:23700, 0.35:25900, 0.37:27400 }},
  "300-500":  { mid: 400000, loss: 121000, op: 15000, r: { 0.22:26620, 0.24:29000, 0.32:38700, 0.35:42400, 0.37:44800 }},
  "500-750":  { mid: 625000, loss: 181000, op: 18000, r: { 0.22:39820, 0.24:43400, 0.32:57900, 0.35:63400, 0.37:67000 }},
  "750-1m":   { mid: 875000, loss: 248000, op: 22000, r: { 0.22:54560, 0.24:59500, 0.32:79400, 0.35:86800, 0.37:91800 }},
  "over1m":   { mid: 1250000, loss: 345000, op: 28000, r: { 0.22:75900, 0.24:82800, 0.32:110400, 0.35:120800, 0.37:127700 }},
};

const STR_SAV = {
  "1-low":  { r: { 0.22:[5500,8800], 0.24:[6000,10000], 0.32:[8000,13000], 0.35:[8800,14000], 0.37:[9300,14800] }},
  "1-high": { r: { 0.22:[7700,13200], 0.24:[8400,14400], 0.32:[11200,19200], 0.35:[12300,21000], 0.37:[13000,22200] }},
  "2-3":    { r: { 0.22:[13200,28600], 0.24:[14400,31000], 0.32:[19200,41600], 0.35:[21000,45500], 0.37:[22200,48100] }},
  "4+":     { r: { 0.22:[26400,55000], 0.24:[28800,60000], 0.32:[38400,80000], 0.35:[42000,87500], 0.37:[44400,92500] }},
};

// ═══════════════════════════════════════════════════════════════════════════
// QUESTION DEFINITIONS
// ═══════════════════════════════════════════════════════════════════════════

const Q = {
  q1: { id:"q1", ph:1, label:"Filing Status", q:"What is your federal filing status?",
    sub:"This helps determine which strategies and income thresholds apply.", type:"single",
    opts:[{v:"single",l:"Single"},{v:"mfj",l:"Married Filing Jointly (MFJ)"},{v:"mfs",l:"Married Filing Separately"}]},

  q1b: { id:"q1b", ph:1, label:"Spouse Employment", q:"Is your spouse currently employed?",
    sub:"This is critical for determining Real Estate Professional Status eligibility for your household.", type:"single",
    opts:[{v:"ft-employed",l:"Yes — full-time (40+ hrs/week)"},{v:"pt-employed",l:"Yes — part-time (under 20 hrs/week)"},{v:"self-employed",l:"Yes — self-employed / business owner"},{v:"not-employed",l:"No — not currently working"},{v:"re-focused",l:"No — focused on managing real estate"}]},

  q2: { id:"q2", ph:1, label:"Household Income", q:"What is your total household W-2 / employment income?",
    sub:"We use income ranges — not exact numbers — to estimate your marginal tax rate.", type:"single",
    opts:[{v:"under150",l:"Under $150K"},{v:"150-300",l:"$150K – $300K"},{v:"300-500",l:"$300K – $500K"},{v:"500-1m",l:"$500K – $1M"},{v:"over1m",l:"Over $1M"}]},

  q3: { id:"q3", ph:1, label:"Business Income", q:"Do you have self-employment or business income?",
    sub:"This determines whether S-Corp election could save you on self-employment tax.", type:"single",
    opts:[{v:"sole-prop",l:"Yes — sole proprietorship / 1099 (no entity)"},{v:"s-corp",l:"Yes — already have an S-Corp or LLC with S election"},{v:"smllc",l:"Yes — single-member LLC (no S election)"},{v:"none",l:"No business income"}]},

  q3b: { id:"q3b", ph:1, label:"Net Business Income", q:"What is your approximate net business income?",
    sub:"This drives the S-Corp savings estimate. Net income = revenue minus expenses.", type:"single",
    opts:[{v:"under75",l:"Under $75K"},{v:"75-100",l:"$75K – $100K"},{v:"100-150",l:"$100K – $150K"},{v:"150-250",l:"$150K – $250K"},{v:"250-400",l:"$250K – $400K"},{v:"over400",l:"Over $400K"}]},

  q4: { id:"q4", ph:2, label:"Investor Profile", q:"Which of these describe your real estate activity?",
    sub:"Select all that apply. Each one may unlock different tax strategies.", type:"multi",
    opts:[{v:"str",l:"I own short-term rentals (Airbnb, VRBO, etc.)"},{v:"ltr",l:"I own long-term rentals (12-month leases)"},
      {v:"syndication",l:"I invest passively in syndications / LPs"},{v:"reit",l:"I invest in REITs"},
      {v:"first-buyer",l:"I'm planning to purchase my first property this year"},
      {v:"entity-re",l:"I own real estate through an entity (LLC / partnership)"},{v:"none",l:"No real estate — not applicable"}]},

  q5a: { id:"q5a", ph:2, label:"STR Hours", q:"How many hours per year do you personally spend managing your STR(s)?",
    sub:"The STR Tax Strategy requires 100+ hours. That's roughly 2 hours a week.", type:"single",
    opts:[{v:"under50",l:"Under 50 hours"},{v:"50-100",l:"50 – 100 hours"},{v:"100-300",l:"100 – 300 hours"},{v:"over300",l:"300+ hours"}]},

  q5b: { id:"q5b", ph:2, label:"STR Count", q:"How many short-term rental properties do you own?", type:"single",
    opts:[{v:"1",l:"1 property"},{v:"2-3",l:"2–3 properties"},{v:"4+",l:"4 or more"}]},

  q5c: { id:"q5c", ph:2, label:"STR Value", q:"Approximate average value of your STR(s)?",
    sub:"Used to estimate depreciation deductions.", type:"single",
    opts:[{v:"300-500",l:"$300K – $500K"},{v:"500-750",l:"$500K – $750K"},{v:"750-1m",l:"$750K – $1M"},{v:"over1m",l:"Over $1M"}]},

  q6a: { id:"q6a", ph:2, label:"LTR Count", q:"How many long-term rental properties do you own?", type:"single",
    opts:[{v:"1",l:"1 property"},{v:"2-3",l:"2–3 properties"},{v:"4+",l:"4 or more"}]},

  q6b: { id:"q6b", ph:2, label:"RE Hours", q:"How many total hours per year do you spend on all real estate activities?",
    sub:"Include management, maintenance, bookkeeping, tenant communication — everything.", type:"single",
    opts:[{v:"under250",l:"Under 250 hours"},{v:"250-500",l:"250 – 500 hours"},{v:"500-750",l:"500 – 750 hours"},{v:"over750",l:"750+ hours"}]},

  q7a: { id:"q7a", ph:2, label:"Occupation", q:"What best describes your primary occupation?",
    sub:"This determines whether Real Estate Professional Status (REPs) is achievable.", type:"single",
    opts:[{v:"ft-w2",l:"Full-time W-2 employee — 40+ hours/week"},{v:"pt-w2",l:"Part-time W-2 — under 20 hours/week"},
      {v:"self-employed",l:"Self-employed / business owner"},{v:"retired",l:"Retired or not currently working"}]},

  q8a: { id:"q8a", ph:2, label:"Purchase Price", q:"What is the expected purchase price range?",
    sub:"This drives the bonus depreciation calculation — the largest year-one opportunity.", type:"single",
    opts:[{v:"under300",l:"Under $300K"},{v:"300-500",l:"$300K – $500K"},{v:"500-750",l:"$500K – $750K"},{v:"750-1m",l:"$750K – $1M"},{v:"over1m",l:"Over $1M"}]},

  q8b: { id:"q8b", ph:2, label:"Rental Type", q:"What type of rental are you planning?", type:"single",
    opts:[{v:"str",l:"Short-term rental (avg. stay under 7 days)"},{v:"ltr",l:"Long-term rental (12-month leases)"},{v:"mtr",l:"Mid-term rental (30–90 days)"},{v:"unsure",l:"Not sure yet"}]},

  q8c: { id:"q8c", ph:2, label:"Time Commitment", q:"How much personal time do you expect to invest?",
    sub:"100+ hours/year qualifies for the STR loophole — roughly 2 hours a week.", type:"single",
    opts:[{v:"minimal",l:"Minimal — using a property manager"},{v:"moderate",l:"Moderate — 50 to 100 hrs/year"},{v:"active",l:"Active — 100 to 300 hrs/year"},{v:"very-active",l:"Very active — 300+ hrs/year"}]},

  q8d: { id:"q8d", ph:2, label:"Timeline", q:"When are you planning to close on the property?",
    sub:"Closing date affects whether the deduction lands in the current tax year.", type:"single",
    opts:[{v:"under-contract",l:"Already under contract"},{v:"1-3mo",l:"Next 1–3 months"},{v:"3-6mo",l:"Next 3–6 months"},{v:"later",l:"Later this year"},{v:"planning",l:"Still planning — no firm timeline"}]},

  q9a: { id:"q9a", ph:2, label:"Passive Losses", q:"Estimated total passive losses from syndications per year?",
    sub:"These losses are always passive — they offset passive income only or carry forward.", type:"single",
    opts:[{v:"under10",l:"Under $10K"},{v:"10-30",l:"$10K – $30K"},{v:"30-75",l:"$30K – $75K"},{v:"over75",l:"Over $75K"},{v:"unsure",l:"I'm not sure"}]},

  q10: { id:"q10", ph:3, label:"Entity Structure", q:"How is your business or real estate structured?", type:"single",
    opts:[{v:"none",l:"None / sole proprietorship"},{v:"smllc",l:"Single-member LLC (no S election)"},{v:"s-corp",l:"S-Corp (or LLC taxed as S-Corp)"},{v:"partnership",l:"Partnership / multi-member LLC"},{v:"complex",l:"Multiple entities / complex structure"},{v:"unsure",l:"Not sure"}]},

  q11: { id:"q11", ph:3, label:"Last Filing", q:"At your last tax filing, what was the outcome?",
    sub:"Helps us gauge how much room for improvement exists.", type:"single",
    opts:[{v:"owed-under5",l:"Owed under $5K"},{v:"owed-5-20",l:"Owed $5K – $20K"},{v:"owed-over20",l:"Owed over $20K"},{v:"broke-even",l:"Roughly broke even"},{v:"refund",l:"Received a refund"}]},

  q12: { id:"q12", ph:3, label:"Current Advisor", q:"Do you currently work with a tax advisor?", type:"single",
    opts:[{v:"proactive",l:"Yes — proactive advisor I meet with during the year"},{v:"tax-time",l:"Yes — but only at tax time (filing only)"},{v:"self",l:"No — I handle it myself or use software"},{v:"basic",l:"No — basic accountant, no real strategy"}]},
};

// ═══════════════════════════════════════════════════════════════════════════
// BRANCHING ENGINE
// ═══════════════════════════════════════════════════════════════════════════

function getFlow(a) {
  const f = ["q1"];
  if (a.q1 === "mfj") f.push("q1b");
  f.push("q2", "q3");
  if (a.q3 === "sole-prop" || a.q3 === "smllc") f.push("q3b");
  f.push("q4");
  const p = a.q4 || [];
  if (p.includes("str")) f.push("q5a", "q5b", "q5c");
  if (p.includes("ltr")) f.push("q6a", "q6b");
  if ((p.includes("ltr") || p.includes("str")) && a.q1 !== "mfj") f.push("q7a");
  if (p.includes("first-buyer")) f.push("q8a", "q8b", "q8c", "q8d");
  if (p.includes("syndication")) f.push("q9a");
  f.push("q10", "q11", "q12");
  return f;
}

// ═══════════════════════════════════════════════════════════════════════════
// CALCULATION ENGINE
// ═══════════════════════════════════════════════════════════════════════════

function calc(a) {
  const rate = TAX_RATES[a.q2] || 0.24;
  const p = a.q4 || [];
  const strats = [];
  let tLo = 0, tHi = 0, y1Lo = 0, y1Hi = 0, ogLo = 0, ogHi = 0;
  let strQ = false, repsEl = false, repsSp = false, passOnly = false, showSplit = false;
  const isBuyer = p.includes("first-buyer");

  // S-Corp
  const biz = a.q3;
  if ((biz === "sole-prop" || biz === "smllc") && a.q3b && a.q3b !== "under75") {
    const sk = a.q3b;
    const savs = SCORP_SAVINGS[sk];
    if (savs) {
      strats.push({ name: "S-Corp Election", desc: "Reduce self-employment tax by electing S-Corp status with a reasonable salary", lo: savs[0], hi: savs[1], st: "unlocked" });
      tLo += savs[0]; tHi += savs[1];
    }
  } else if (biz === "s-corp") {
    strats.push({ name: "S-Corp Salary Review", desc: "Ensure your reasonable salary is optimized — too high or too low costs you money", lo: 0, hi: 0, st: "review" });
  }

  // STR Loophole
  if (p.includes("str")) {
    const hrs = a.q5a; const cnt = a.q5b; const val = a.q5c;
    strQ = hrs === "100-300" || hrs === "over300";
    let sk = "1-low";
    if (cnt === "1" && val === "300-500") sk = "1-low";
    else if (cnt === "1") sk = "1-high";
    else if (cnt === "2-3") sk = "2-3";
    else if (cnt === "4+") sk = "4+";
    const d = STR_SAV[sk];
    if (d) {
      const rk = Object.keys(d.r).reduce((a,b) => Math.abs(b-rate)<Math.abs(a-rate)?b:a);
      const [lo,hi] = d.r[rk];
      if (strQ) {
        strats.push({ name: "STR Tax Strategy", desc: "100+ hours material participation converts rental losses to non-passive — offsets W-2 income directly", lo, hi, st: "unlocked" });
        tLo += lo; tHi += hi;
      } else {
        showSplit = true;
        strats.push({ name: "STR Tax Strategy", desc: "With 100+ hrs of material participation, these losses become non-passive. Currently under threshold — achievable with planning.", lo, hi, st: "potential", pLo:0, pHi:0 });
      }
    }
    strats.push({ name: "Cost Segregation Study", desc: "Accelerate depreciation on your STR property to front-load deductions", lo:0, hi:0, st: "unlocked", note: "Included in STR estimate above" });
  }

  // REPs
  if (p.includes("ltr")) {
    let occ = a.q7a;
    const reH = a.q6b;
    // MFJ spouse override
    if (a.q1 === "mfj") {
      const sp = a.q1b;
      if (sp === "not-employed" || sp === "re-focused") { repsEl = true; repsSp = true; }
      else if (sp === "pt-employed") {
        if (reH === "over750" || reH === "500-750") repsEl = true;
        repsSp = true;
      }
      if (!occ) occ = "ft-w2"; // default for MFJ since we skipped q7a
    } else {
      if (occ === "pt-w2" || occ === "self-employed" || occ === "retired") {
        if (reH === "over750" || reH === "500-750") repsEl = true;
      }
    }

    if (repsEl) {
      const lc = a.q6a;
      let rLo = 8000, rHi = 25000;
      if (lc === "2-3") { rLo = 15000; rHi = 45000; }
      else if (lc === "4+") { rLo = 25000; rHi = 80000; }
      rLo = Math.round(rLo * (rate / 0.32)); rHi = Math.round(rHi * (rate / 0.32));
      strats.push({
        name: "Real Estate Professional Status",
        desc: repsSp ? "Your spouse may qualify for REPs — unlocking ALL rental losses as non-passive against your household income" : "750+ hrs + majority time test makes ALL rental losses non-passive",
        lo: rLo, hi: rHi, st: "unlocked", isSpouseReps: repsSp,
      });
      tLo += rLo; tHi += rHi;
    } else {
      const isFtW2 = (a.q1 !== "mfj" && occ === "ft-w2") || (a.q1 === "mfj" && a.q1b !== "not-employed" && a.q1b !== "re-focused" && a.q1b !== "pt-employed");
      if (isFtW2) {
        strats.push({ name: "Real Estate Professional Status", desc: "Not achievable with current full-time W-2 employment (majority time test)", lo:0, hi:0, st: "locked", lock: "Full-time W-2 prevents qualification" });
        if (a.q1 === "mfj") {
          strats.push({ name: "REPs via Spouse", desc: "If your spouse can dedicate 750+ hours to RE activities, REPs unlocks ALL rental losses", lo:0, hi:0, st: "spouse-potential", lock: "High-value opportunity — discuss with advisor" });
        }
      } else {
        strats.push({ name: "Real Estate Professional Status", desc: "Additional documentation and hour tracking needed", lo:0, hi:0, st: "potential", lock: "Hours not confirmed — discuss with advisor" });
      }
    }
  }

  // First-time buyer
  if (isBuyer) {
    const pr = a.q8a; const rt = a.q8b; const tc = a.q8c;
    const dd = BONUS_DEP[pr];
    if (dd) {
      const rk = Object.keys(dd.r).reduce((a,b) => Math.abs(b-rate)<Math.abs(a-rate)?b:a);
      const yr1 = dd.r[parseFloat(rk)];
      const base = dd.mid * 0.8;
      const regDep = Math.round(base * 0.7 / 27.5);
      const ogSav = Math.round((regDep + dd.op * 0.5) * rate);
      const bStrQ = (rt === "str" || rt === "unsure") && (tc === "active" || tc === "very-active");
      const bShowSplit = (rt === "str" || rt === "unsure") && (tc === "minimal" || tc === "moderate");
      y1Lo = Math.round(yr1 * 0.85); y1Hi = yr1; ogLo = Math.round(ogSav * 0.8); ogHi = ogSav;
      if (bStrQ) {
        strats.push({ name: "Bonus Depreciation (Year One)", desc: "100% bonus dep on your first purchase — massive year-one write-off against W-2 income", lo: y1Lo, hi: y1Hi, st: "unlocked", y1: true });
        tLo += y1Lo; tHi += y1Hi;
      } else if (bShowSplit) {
        showSplit = true;
        strats.push({ name: "Bonus Depreciation (Year One)", desc: "With advisory strategy in place before closing, these losses offset your W-2 income", lo: y1Lo, hi: y1Hi, st: "potential", pLo:0, pHi:0, y1: true });
      } else {
        strats.push({ name: "Bonus Depreciation (Year One)", desc: "100% bonus depreciation on qualifying property purchase", lo: y1Lo, hi: y1Hi, st: "unlocked", y1: true });
        tLo += y1Lo; tHi += y1Hi;
      }
      strats.push({ name: "Ongoing Depreciation (Years 2+)", desc: "Regular depreciation + operating losses provide annual deductions", lo: ogLo, hi: ogHi, st: "unlocked", og: true });
    }
  }

  // Syndication
  if (p.includes("syndication")) {
    passOnly = true;
    strats.push({ name: "Syndication Passive Losses", desc: "Always passive — offsets passive income only. Portfolio restructuring may unlock more value.", lo:0, hi:0, st: "passive", lock: "Passive only — discuss repositioning" });
  }
  if (p.includes("reit")) {
    strats.push({ name: "REIT / 199A Deduction", desc: "REIT dividends may qualify for the 20% qualified business income deduction", lo:0, hi:0, st: "potential", lock: "Explore with advisor" });
  }
  strats.push({ name: "Augusta Rule (§280A)", desc: "Rent your home to your business for up to 14 days/year — tax-free income", lo:0, hi:0, st: "locked", lock: "Explore with advisor" });

  // Score
  let sc = 0;
  if (a.q2 === "over1m" || a.q2 === "500-1m") sc += 3;
  else if (a.q2 === "300-500") sc += 2;
  if (strQ) sc += 2;
  if (repsEl) sc += 2;
  if (isBuyer && (a.q8d === "under-contract" || a.q8d === "1-3mo")) sc += 3;
  else if (isBuyer) sc += 1;
  if (a.q12 !== "proactive") sc += 1;
  if (a.q11 === "owed-over20") sc += 1;
  if (p.length === 1 && p[0] === "syndication") sc -= 1;
  sc = Math.max(1, Math.min(10, sc));

  // Tier
  let tier = "standard";
  const incH = a.q2 === "over1m" || a.q2 === "500-1m";
  const multi = p.includes("str") && (a.q5b === "4+" || a.q5b === "2-3");
  const cplx = a.q10 === "complex" || a.q10 === "partnership";
  if (incH || multi || repsEl || cplx || (isBuyer && (a.q8a === "750-1m" || a.q8a === "over1m")) || (p.includes("str") && p.includes("ltr") && p.includes("syndication"))) tier = "pro";
  else if (p.includes("str") || biz === "sole-prop" || biz === "smllc" || a.q2 === "300-500") tier = "premium";

  let urg = "normal";
  if (isBuyer && a.q8d === "under-contract") urg = "critical";
  else if (isBuyer && a.q8d === "1-3mo") urg = "high";
  else if (a.q11 === "owed-over20") urg = "elevated";

  return { strats, tLo, tHi, y1Lo, y1Hi, ogLo, ogHi, isBuyer, strQ, repsEl, repsSp, passOnly, showSplit, sc, tier, urg, rate };
}

// ═══════════════════════════════════════════════════════════════════════════
// ANIMATED NUMBER
// ═══════════════════════════════════════════════════════════════════════════

function AnimNum({ value, duration = 1200, prefix = "$", delay = 0 }) {
  const [display, setDisplay] = useState(0);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  useEffect(() => {
    if (!started) return;
    const start = performance.now();
    const step = (ts) => {
      const p = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(value * ease));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [value, duration, started]);
  return <>{prefix}{display.toLocaleString("en-US")}</>;
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════════════════

export default function TaxEstimatorV2() {
  const [scr, setScr] = useState("intro");
  const [ans, setAns] = useState({});
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState("r");
  const [lead, setLead] = useState({ name: "", email: "", phone: "" });
  const [leadOk, setLeadOk] = useState(false);
  const [expander, setExpander] = useState(false);
  const [qKey, setQKey] = useState(0);

  // Inject styles
  useEffect(() => {
    if (!document.getElementById(STYLE_ID)) {
      const s = document.createElement("style");
      s.id = STYLE_ID; s.textContent = CSS;
      document.head.appendChild(s);
    }
  }, []);

  const flow = useMemo(() => getFlow(ans), [ans]);
  const curQ = Q[flow[idx]];
  const total = flow.length;
  const results = scr === "results" ? calc(ans) : null;

  const handleAns = useCallback((qId, val, type) => {
    setAns(prev => {
      if (type === "multi") {
        const cur = prev[qId] || [];
        if (val === "none") return { ...prev, [qId]: ["none"] };
        const f = cur.filter(v => v !== "none");
        return { ...prev, [qId]: f.includes(val) ? f.filter(v => v !== val) : [...f, val] };
      }
      return { ...prev, [qId]: val };
    });
  }, []);

  const canGo = useCallback(() => {
    if (!curQ) return false;
    const v = ans[curQ.id];
    return curQ.type === "multi" ? v && v.length > 0 : !!v;
  }, [curQ, ans]);

  const goNext = useCallback(() => {
    if (idx < flow.length - 1) { setDir("r"); setIdx(i => i + 1); setQKey(k => k + 1); }
    else setScr("gate");
  }, [idx, flow.length]);

  const goBack = useCallback(() => {
    if (idx > 0) { setDir("l"); setIdx(i => i - 1); setQKey(k => k + 1); }
    else setScr("intro");
  }, [idx]);

  const submitLead = useCallback(() => {
    if (lead.name.trim() && lead.email.includes("@")) { setLeadOk(true); setScr("results"); }
  }, [lead]);

  const editAnswers = useCallback(() => {
    setScr("quiz"); setIdx(0); setDir("l"); setQKey(k => k + 1);
  }, []);

  // Auto-advance single-select
  useEffect(() => {
    if (curQ && curQ.type === "single" && ans[curQ.id] && scr === "quiz") {
      const t = setTimeout(goNext, 380);
      return () => clearTimeout(t);
    }
  }, [ans[curQ?.id], curQ?.id, scr]);

  const tiers = {
    standard: { nm: "Standard Advisory", pr: "$5,700", ren: "$250/mo", d: "Annual strategy session, tax prep coordination, entity guidance" },
    premium: { nm: "Premium Advisory", pr: "$8,300", ren: "$350/mo", d: "Semi-annual reviews, S-Corp optimization, STR strategy, portfolio growth" },
    pro: { nm: "Pro Advisory", pr: "$12,400", ren: "$500/mo", d: "Quarterly touchpoints, complex entity structuring, REPs targeting, ad hoc access" },
  };

  const F = { fontFamily: "'DM Sans', sans-serif" };

  // ─── INTRO ─────────────────────────────────────────────────────────────
  if (scr === "intro") return (
    <div style={{ minHeight: "100vh", background: C.white, ...F, display: "flex", flexDirection: "column" }}>
      <div style={{ background: `linear-gradient(145deg, ${C.navy} 0%, ${C.navyDeep} 50%, #162a4a 100%)`, padding: "56px 24px 88px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position:"absolute",inset:0,opacity:.035,backgroundImage:`radial-gradient(circle at 30% 20%, ${C.blue} 1.5px, transparent 1.5px)`,backgroundSize:"28px 28px" }}/>
        <div style={{ position:"absolute",top:0,left:"50%",transform:"translateX(-50%)",width:600,height:600,borderRadius:"50%",background:`radial-gradient(circle, rgba(55,138,221,0.08) 0%, transparent 70%)`,pointerEvents:"none" }}/>
        <div style={{ position: "relative", zIndex: 1 }}>
          <div className="anim-fiu" style={{ display:"inline-flex",alignItems:"center",gap:10,marginBottom:36,padding:"8px 16px",background:"rgba(255,255,255,0.06)",borderRadius:40,border:"1px solid rgba(255,255,255,0.08)" }}>
            <svg width="28" height="28" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="16" fill={C.blue}/><path d="M25 70L50 25L75 70" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none"/><line x1="35" y1="55" x2="65" y2="55" stroke="#fff" strokeWidth="4" strokeLinecap="round"/></svg>
            <span style={{ color:"#fff",fontSize:15,fontWeight:700,letterSpacing:.4 }}>AIOLA CPA</span>
          </div>
          <h1 className="anim-fiu anim-d2" style={{ margin:"0 0 16px",fontSize:34,fontWeight:800,color:"#fff",lineHeight:1.15,maxWidth:500,marginLeft:"auto",marginRight:"auto",letterSpacing:"-0.02em" }}>
            How Much Could You Save in Federal Taxes?
          </h1>
          <p className="anim-fiu anim-d3" style={{ margin:0,fontSize:16,color:"rgba(255,255,255,0.65)",lineHeight:1.65,maxWidth:440,marginLeft:"auto",marginRight:"auto" }}>
            Answer 10 questions. Get a personalized strategy-by-strategy breakdown of the deductions that apply to your situation.
          </p>
        </div>
      </div>
      <div style={{ flex:1,padding:"0 20px",maxWidth:460,margin:"0 auto",width:"100%" }}>
        <div style={{ transform:"translateY(-44px)" }}>
          <div className="anim-fiu anim-d4" style={{ background:"#fff",borderRadius:18,padding:"24px 22px",boxShadow:"0 8px 32px rgba(0,0,0,0.08)",border:`1px solid ${C.gray}` }}>
            {[
              ["⏱","Takes approximately 3 minutes"],
              ["🔒","No SSN or exact income required"],
              ["📊","Strategy-by-strategy savings breakdown"],
              ["🏠","Built for RE investors & high-income earners"],
            ].map(([ic,tx],i) => (
              <div key={i} style={{ display:"flex",alignItems:"center",gap:14,padding:"10px 0",fontSize:14,color:C.text, borderBottom: i<3?`1px solid ${C.grayBg}`:"none" }}>
                <span style={{fontSize:20,width:28,textAlign:"center"}}>{ic}</span><span>{tx}</span>
              </div>
            ))}
          </div>
          <button className="cta-primary anim-fiu anim-d6" onClick={() => { setScr("quiz"); setIdx(0); setQKey(k=>k+1); }} style={{ marginTop:20 }}>
            Start My Estimate →
          </button>
          <p className="anim-fi anim-d8" style={{ textAlign:"center",fontSize:11,color:C.textLight,marginTop:18,lineHeight:1.6 }}>
            For illustrative purposes only. Not tax advice. Consult a qualified CPA.
          </p>
        </div>
      </div>
    </div>
  );

  // ─── QUIZ ──────────────────────────────────────────────────────────────
  if (scr === "quiz" && curQ) {
    const sel = ans[curQ.id];
    const animCls = dir === "r" ? "anim-sir" : "anim-sil";
    return (
      <div style={{ minHeight:"100vh",background:C.white,...F,display:"flex",flexDirection:"column" }}>
        <div style={{ display:"flex",alignItems:"center",gap:10,padding:"14px 20px",borderBottom:`1px solid ${C.gray}` }}>
          <button onClick={goBack} style={{ background:"none",border:"none",cursor:"pointer",padding:6,display:"flex" }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M13 4L7 10L13 16" stroke={C.textMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <svg width="24" height="24" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="16" fill={C.blue}/><path d="M25 70L50 25L75 70" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none"/><line x1="35" y1="55" x2="65" y2="55" stroke="#fff" strokeWidth="4" strokeLinecap="round"/></svg>
          <span style={{fontSize:13,fontWeight:700,color:C.navy}}>AIOLA CPA</span>
        </div>
        {/* Progress */}
        <div style={{ padding:"14px 20px 12px" }}>
          <div style={{ display:"flex",justifyContent:"space-between",marginBottom:6,fontSize:12,color:C.textMuted }}>
            <span>Question {idx+1} of {total}</span>
            <span style={{fontWeight:600,color:C.blue}}>{Math.round(((idx+1)/total)*100)}%</span>
          </div>
          <div style={{ height:5,borderRadius:3,background:C.grayBg,overflow:"hidden" }}>
            <div style={{ height:"100%",width:`${((idx+1)/total)*100}%`,borderRadius:3,background:`linear-gradient(90deg, ${C.blue}, ${C.blueHover})`,transition:"width 0.5s cubic-bezier(0.4,0,0.2,1)",animation:"barGrow 0.6s ease" }}/>
          </div>
        </div>
        {/* Question */}
        <div key={qKey} className={animCls} style={{ flex:1,padding:"24px 20px 32px",maxWidth:520,margin:"0 auto",width:"100%" }}>
          <div style={{ fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:1.5,color:C.blue,marginBottom:6 }}>{curQ.label}</div>
          <h2 style={{ margin:"0 0 6px",fontSize:21,fontWeight:700,color:C.navy,lineHeight:1.3 }}>{curQ.q}</h2>
          {curQ.sub && <p style={{ margin:"0 0 24px",fontSize:13,color:C.textMuted,lineHeight:1.55 }}>{curQ.sub}</p>}
          {!curQ.sub && <div style={{height:18}}/>}
          <div style={{ display:"flex",flexDirection:"column",gap:9 }}>
            {curQ.opts.map((o,i) => {
              const isSel = curQ.type === "multi" ? (sel||[]).includes(o.v) : sel === o.v;
              return (
                <button key={o.v} className={`opt-btn${isSel?" selected":""} anim-fiu anim-d${Math.min(i+1,8)}`}
                  onClick={() => handleAns(curQ.id, o.v, curQ.type)}>
                  <div style={{ width:22,height:22,borderRadius:curQ.type==="multi"?5:11,border:`2px solid ${isSel?C.blue:C.grayDark}`,
                    background:isSel?C.blue:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all 0.2s" }}>
                    {isSel && <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6L5 8.5L9.5 3.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                  </div>
                  <span>{o.l}</span>
                </button>
              );
            })}
          </div>
          {curQ.type === "multi" && (
            <button className="cta-primary" onClick={goNext} disabled={!canGo()} style={{ marginTop:20 }}>Continue →</button>
          )}
        </div>
      </div>
    );
  }

  // ─── LEAD GATE ─────────────────────────────────────────────────────────
  if (scr === "gate") {
    const cnt = calc(ans).strats.filter(s => s.st !== "locked").length;
    const ok = lead.name.trim() && lead.email.includes("@");
    return (
      <div style={{ minHeight:"100vh",background:C.white,...F,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:24 }}>
        <div style={{ maxWidth:420,width:"100%",textAlign:"center" }}>
          <div className="anim-si" style={{ width:68,height:68,borderRadius:18,background:C.greenBg,border:`1px solid ${C.greenBorder}`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px" }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke={C.green} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <h2 className="anim-fiu anim-d1" style={{ margin:"0 0 6px",fontSize:24,fontWeight:800,color:C.navy }}>Your Estimate is Ready</h2>
          <p className="anim-fiu anim-d2" style={{ margin:"0 0 28px",fontSize:15,color:C.textMuted,lineHeight:1.55 }}>
            We identified <strong style={{color:C.blue}}>{cnt} strategies</strong> that may apply. Enter your details to see the full breakdown.
          </p>
          <div className="anim-fiu anim-d3" style={{ display:"flex",flexDirection:"column",gap:14,textAlign:"left" }}>
            <div>
              <label style={{ display:"block",fontSize:13,fontWeight:600,color:C.text,marginBottom:5 }}>First Name <span style={{color:C.red}}>*</span></label>
              <input className="input-field" type="text" value={lead.name} onChange={e=>setLead(p=>({...p,name:e.target.value}))} placeholder="Your first name"/>
            </div>
            <div>
              <label style={{ display:"block",fontSize:13,fontWeight:600,color:C.text,marginBottom:5 }}>Email <span style={{color:C.red}}>*</span></label>
              <input className="input-field" type="email" value={lead.email} onChange={e=>setLead(p=>({...p,email:e.target.value}))} placeholder="you@example.com"/>
            </div>
            <div>
              <label style={{ display:"block",fontSize:13,fontWeight:600,color:C.text,marginBottom:5 }}>Phone <span style={{color:C.textLight,fontWeight:400}}>(optional — to book a free strategy call)</span></label>
              <input className="input-field" type="tel" value={lead.phone} onChange={e=>setLead(p=>({...p,phone:e.target.value}))} placeholder="(555) 123-4567"/>
            </div>
            <button className="cta-primary" onClick={submitLead} disabled={!ok} style={{ marginTop:6 }}>See My Results →</button>
          </div>
          <p className="anim-fi anim-d7" style={{ fontSize:11,color:C.textLight,marginTop:18,lineHeight:1.5 }}>We'll never share your information. Unsubscribe anytime.</p>
        </div>
      </div>
    );
  }

  // ─── RESULTS ───────────────────────────────────────────────────────────
  if (scr === "results" && results) {
    const ti = tiers[results.tier];
    const headLo = results.isBuyer ? results.y1Lo : results.tLo;
    const headHi = results.isBuyer ? results.y1Hi : results.tHi;
    const hasSpouseReps = results.strats.some(s => s.isSpouseReps);
    const hasSpousePotential = results.strats.some(s => s.st === "spouse-potential");

    return (
      <div style={{ minHeight:"100vh",background:C.grayBg,...F }}>
        {/* Header */}
        <div style={{ background:C.white,borderBottom:`1px solid ${C.gray}`,padding:"12px 20px",display:"flex",alignItems:"center",gap:8 }}>
          <svg width="24" height="24" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="16" fill={C.blue}/><path d="M25 70L50 25L75 70" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none"/><line x1="35" y1="55" x2="65" y2="55" stroke="#fff" strokeWidth="4" strokeLinecap="round"/></svg>
          <span style={{fontSize:13,fontWeight:700,color:C.navy}}>AIOLA CPA</span>
          <span style={{fontSize:12,color:C.textLight,marginLeft:"auto",cursor:"pointer",textDecoration:"underline",textUnderlineOffset:2}} onClick={editAnswers}>Edit Answers</span>
        </div>

        <div style={{ maxWidth:580,margin:"0 auto",padding:"0 16px 64px" }}>
          {/* Urgency Banner */}
          {results.isBuyer && results.urg !== "normal" && (
            <div className="anim-fiu" style={{ margin:"16px 0 0",padding:"16px 18px",borderRadius:14,background:C.orangeBg,border:`1.5px solid ${C.orangeBorder}`,fontSize:14,color:"#92400e",lineHeight:1.55 }}>
              <strong>⚑ Time-Sensitive:</strong> You may be eligible for 100% bonus depreciation — but only if the strategy is in place <em>before</em> you close.
            </div>
          )}

          {/* Headline */}
          <div className="anim-si" style={{ margin:"16px 0 0",background:`linear-gradient(145deg, ${C.navy} 0%, ${C.navyDeep} 100%)`,borderRadius:18,padding:"40px 24px",textAlign:"center",position:"relative",overflow:"hidden" }}>
            <div style={{ position:"absolute",inset:0,opacity:.04,backgroundImage:`radial-gradient(circle, ${C.blue} 1px, transparent 1px)`,backgroundSize:"22px 22px" }}/>
            <div style={{ position:"absolute",bottom:-60,right:-60,width:180,height:180,borderRadius:"50%",background:`radial-gradient(circle, rgba(55,138,221,0.12), transparent 70%)` }}/>
            <div style={{ position:"relative",zIndex:1 }}>
              <div style={{ fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:2,color:"rgba(255,255,255,0.5)",marginBottom:14 }}>
                {results.isBuyer ? "Estimated Year-One Federal Tax Savings" : "Estimated Annual Federal Tax Savings"}
              </div>
              <div style={{ fontSize:42,fontWeight:800,color:"#fff",marginBottom:4,letterSpacing:"-0.02em" }}>
                <AnimNum value={headLo} delay={300}/> – <AnimNum value={headHi} delay={600}/>
              </div>
              {results.isBuyer && <div style={{fontSize:12,color:"rgba(255,255,255,0.4)",marginBottom:4}}>One-time · 100% bonus depreciation (post 1/19/25)</div>}
              <div style={{ fontSize:12,color:"rgba(255,255,255,0.4)" }}>
                2025 federal brackets · Federal only · Full strategy implementation
              </div>
              {results.isBuyer && results.ogHi > 0 && (
                <div style={{ marginTop:22,paddingTop:20,borderTop:"1px solid rgba(255,255,255,0.08)" }}>
                  <div style={{ fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:2,color:"rgba(255,255,255,0.4)",marginBottom:8 }}>Ongoing Savings (Years 2+)</div>
                  <div style={{ fontSize:26,fontWeight:700,color:"rgba(255,255,255,0.8)" }}>
                    <AnimNum value={results.ogLo} delay={900}/> – <AnimNum value={results.ogHi} delay={1100}/><span style={{fontSize:14}}> /year</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Passive vs Non-Passive Split */}
          {results.showSplit && (
            <div style={{ margin:"14px 0 0",display:"grid",gridTemplateColumns:"1fr 1fr",gap:10 }}>
              <div className="anim-split" style={{ padding:"20px 14px",borderRadius:14,background:C.redBg,border:`1.5px solid #fecaca`,textAlign:"center" }}>
                <div style={{ fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:1.5,color:C.red,marginBottom:10 }}>Without Strategy</div>
                <div style={{ fontSize:32,fontWeight:800,color:C.red }}>$0</div>
                <div style={{ fontSize:11,color:C.textMuted,marginTop:6,lineHeight:1.4 }}>Losses suspended<br/>(passive)</div>
              </div>
              <div className="anim-split anim-d4" style={{ padding:"20px 14px",borderRadius:14,background:C.greenBg,border:`1.5px solid ${C.greenBorder}`,textAlign:"center" }}>
                <div style={{ fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:1.5,color:C.green,marginBottom:10 }}>With Advisory Strategy</div>
                <div style={{ fontSize:32,fontWeight:800,color:C.greenDark }}>
                  <AnimNum value={headHi} delay={600}/>
                </div>
                <div style={{ fontSize:11,color:C.textMuted,marginTop:6,lineHeight:1.4 }}>STR loophole<br/>implemented</div>
              </div>
            </div>
          )}

          {/* Spouse REPs Highlight */}
          {(hasSpouseReps || hasSpousePotential) && (
            <div className="spouse-highlight anim-fiu anim-d3" style={{ margin:"16px 0 0" }}>
              <div style={{ position:"relative",zIndex:1 }}>
                <div style={{ fontSize:12,fontWeight:700,textTransform:"uppercase",letterSpacing:1.2,color:"#92400e",marginBottom:8 }}>
                  💡 Key Opportunity for Your Household
                </div>
                <div style={{ fontSize:16,fontWeight:700,color:C.navy,marginBottom:6,lineHeight:1.4 }}>
                  {hasSpouseReps ? "Your spouse qualifies for Real Estate Professional Status"
                    : "Your spouse may be the key to unlocking all rental losses"}
                </div>
                <div style={{ fontSize:14,color:"#78350f",lineHeight:1.6 }}>
                  {hasSpouseReps
                    ? "Because your spouse meets the REPs hours test, ALL rental losses across your entire portfolio become non-passive — directly offsetting your W-2 income. This is one of the most powerful and underutilized strategies for high-income MFJ households."
                    : "A non-working or part-time spouse who dedicates 750+ hours to real estate can qualify for REPs on behalf of the household — converting ALL passive rental losses to non-passive. This single strategy could unlock tens of thousands in additional savings."
                  }
                </div>
              </div>
            </div>
          )}

          {/* Strategy Breakdown */}
          <div style={{ margin:"22px 0 0" }}>
            <h3 className="anim-fiu" style={{ margin:"0 0 12px",fontSize:16,fontWeight:700,color:C.navy }}>Strategy Breakdown</h3>
            <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
              {results.strats.filter(s => s.st !== "spouse-potential" || !hasSpouseReps).map((s,i) => {
                const isG = s.st === "unlocked"; const isL = s.st === "locked" || s.st === "passive";
                const isP = s.st === "potential" || s.st === "spouse-potential"; const isR = s.st === "review";
                const icon = isG ? "✓" : isL ? "🔒" : isP ? "⚡" : isR ? "🔍" : "⏸";
                const iconBg = isG ? C.greenBg : isP ? C.orangeBg : C.grayBg;
                return (
                  <div key={i} className={`strategy-card${isG?" unlocked":""} anim-fiu anim-d${Math.min(i+2,9)}`}
                    style={{ opacity: isL ? 0.65 : 1 }}>
                    <div style={{ display:"flex",alignItems:"flex-start",gap:12 }}>
                      <div style={{ width:30,height:30,borderRadius:8,flexShrink:0,background:iconBg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,marginTop:1 }}>{icon}</div>
                      <div style={{ flex:1,minWidth:0 }}>
                        <div style={{ fontSize:15,fontWeight:700,color:C.navy,marginBottom:3 }}>{s.name}</div>
                        <div style={{ fontSize:13,color:C.textMuted,lineHeight:1.55,marginBottom:(s.lo>0||s.lock||s.note)?8:0 }}>{s.desc}</div>
                        {s.lo > 0 && (
                          <span style={{ display:"inline-block",padding:"5px 14px",borderRadius:8,background:isG?C.greenBg:C.blueLight,
                            fontSize:14,fontWeight:700,color:isG?C.greenDark:C.blue }}>
                            {fmt(s.lo)} – {fmt(s.hi)}{s.y1?" (Year 1)":s.og?" /year":" /year"}
                          </span>
                        )}
                        {s.lock && <div style={{ fontSize:12,color:C.orange,fontStyle:"italic",marginTop:s.lo>0?6:0 }}>{s.lock}</div>}
                        {s.note && <div style={{ fontSize:12,color:C.textLight,fontStyle:"italic" }}>{s.note}</div>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tier */}
          <div className="anim-fiu anim-d8" style={{ margin:"22px 0 0",padding:"24px 20px",borderRadius:16,background:C.white,border:`2px solid ${C.blue}`,position:"relative",overflow:"hidden" }}>
            <div style={{ position:"absolute",top:0,right:0,padding:"6px 14px",background:C.blue,color:"#fff",fontSize:10,fontWeight:700,letterSpacing:1,textTransform:"uppercase",borderRadius:"0 0 0 12px" }}>Recommended</div>
            <div style={{ fontSize:20,fontWeight:800,color:C.navy,marginBottom:4,marginTop:8 }}>{ti.nm}</div>
            <div style={{ fontSize:13,color:C.textMuted,marginBottom:14,lineHeight:1.5 }}>{ti.d}</div>
            <div style={{ display:"flex",alignItems:"baseline",gap:6,flexWrap:"wrap" }}>
              <span style={{ fontSize:30,fontWeight:800,color:C.navy }}>{ti.pr}</span>
              <span style={{ fontSize:13,color:C.textMuted }}>Year 1</span>
              <span style={{ fontSize:13,color:C.textLight }}>· then {ti.ren}</span>
            </div>
          </div>

          {/* CTAs */}
          <div className="anim-fiu anim-d9" style={{ margin:"20px 0 0",display:"flex",flexDirection:"column",gap:10 }}>
            <a href="https://calendly.com/aiolacpa" target="_blank" rel="noopener noreferrer" className="cta-primary" style={{ textAlign:"center",textDecoration:"none",display:"block" }}>
              {results.urg === "critical" || results.urg === "high" ? "Book a Pre-Purchase Strategy Call →"
                : results.passOnly ? "Book a Portfolio Strategy Call →" : "Book My Free Strategy Call →"}
            </a>
            <button className="cta-secondary" onClick={() => {}}>Email me my full results</button>
          </div>

          {/* Explainer */}
          <div className="anim-fi anim-d10" style={{ margin:"20px 0 0" }}>
            <button onClick={() => setExpander(!expander)} style={{
              width:"100%",padding:"16px 18px",borderRadius:14,border:`1px solid ${C.gray}`,background:C.white,
              cursor:"pointer",...F,fontSize:15,fontWeight:600,color:C.navy,display:"flex",alignItems:"center",justifyContent:"space-between" }}>
              <span>Why does this matter?</span>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ transform:expander?"rotate(180deg)":"none",transition:"transform 0.25s" }}>
                <path d="M3 5L7 9L11 5" stroke={C.textMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
            {expander && (
              <div className="anim-fiu" style={{ padding:"16px 18px",background:C.white,borderRadius:"0 0 14px 14px",borderTop:"none",border:`1px solid ${C.gray}`,borderTopColor:"transparent",marginTop:-1,fontSize:14,color:C.textMuted,lineHeight:1.7 }}>
                The IRS treats most rental income and losses as "passive" — meaning you can't use those losses to reduce your W-2 income. The <strong>STR Tax Strategy</strong> and <strong>Real Estate Professional Status</strong> are two IRS-recognized ways to change that classification. The STR strategy requires just 100 hours of personal involvement per property per year — roughly 2 hours a week. REP status requires 750+ hours annually and must represent more than half your total working time. Getting this right — with the right documentation — is the difference between a <strong>$0 deduction</strong> and a <strong>$60,000+ reduction</strong> in your tax bill.
              </div>
            )}
          </div>

          {/* Disclaimer */}
          <div className="anim-fi anim-d10" style={{ margin:"20px 0 0",padding:"18px",borderRadius:14,background:C.bluePale,border:`1px solid ${C.blueLight}` }}>
            <div style={{ fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:1.5,color:C.blue,marginBottom:6 }}>Important Disclaimer</div>
            <p style={{ margin:0,fontSize:12,color:C.textMuted,lineHeight:1.6 }}>
              This estimate is for illustrative purposes only and is based on general federal tax law as of 2025. It does not constitute tax advice or establish a client relationship with Aiola CPA, PLLC. Actual savings depend on your complete financial picture, documentation, compliance with IRS requirements, and full implementation of recommended strategies. Consult a qualified CPA before taking action. Federal only — no state tax impact.
            </p>
          </div>

          <div style={{ textAlign:"center",margin:"28px 0 12px",fontSize:12,color:C.textLight }}>
            © {new Date().getFullYear()} Aiola CPA, PLLC · <a href="https://www.aiolacpa.com" target="_blank" rel="noopener noreferrer" style={{color:C.blue,textDecoration:"none"}}>aiolacpa.com</a>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
