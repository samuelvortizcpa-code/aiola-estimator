import { useState, useCallback, useEffect, useRef, useMemo } from "react";

// ═══════════════════════════════════════════════════════════════════════════
// AIOLA CPA — TAX SAVINGS ESTIMATOR v3
// Premium branding, expanded strategies, acquisition readiness, entity optimization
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
  gold: "#d4a017", goldBg: "#fefce8",
  white: "#ffffff",
};
const fmt = n => "$" + Math.round(n).toLocaleString("en-US");

// ═══════════════════════════════════════════════════════════════════════════
// CSS
// ═══════════════════════════════════════════════════════════════════════════
const SID = "aiola-est-v3";
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800&family=Playfair+Display:wght@600;700;800&display=swap');
@keyframes fadeInUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes slideR{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:translateX(0)}}
@keyframes slideL{from{opacity:0;transform:translateX(-40px)}to{opacity:1;transform:translateX(0)}}
@keyframes scaleIn{from{opacity:0;transform:scale(0.92)}to{opacity:1;transform:scale(1)}}
@keyframes splitReveal{from{opacity:0;transform:scale(0.9) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
@keyframes barGrow{from{width:0%}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes pulse{0%,100%{opacity:.6}50%{opacity:1}}
.fiu{animation:fadeInUp .5s ease both}.fi{animation:fadeIn .4s ease both}
.sir{animation:slideR .4s ease both}.sil{animation:slideL .4s ease both}
.si{animation:scaleIn .35s ease both}.spl{animation:splitReveal .5s ease both}
.d1{animation-delay:.05s}.d2{animation-delay:.1s}.d3{animation-delay:.15s}
.d4{animation-delay:.2s}.d5{animation-delay:.25s}.d6{animation-delay:.3s}
.d7{animation-delay:.35s}.d8{animation-delay:.4s}.d9{animation-delay:.5s}.d10{animation-delay:.6s}
.d11{animation-delay:.7s}.d12{animation-delay:.8s}
.ob{width:100%;padding:16px 18px;border-radius:14px;border:2px solid ${C.gray};background:${C.white};
  cursor:pointer;text-align:left;font-family:'DM Sans',sans-serif;font-size:15px;font-weight:400;
  color:${C.text};transition:all .2s;display:flex;align-items:center;gap:14px;
  -webkit-tap-highlight-color:transparent;min-height:56px}
.ob:active{transform:scale(0.98)}
.ob.sel{border-color:${C.blue};background:${C.blueLight};font-weight:600;box-shadow:0 0 0 3px ${C.blueGlow}}
.ob:hover:not(.sel){border-color:${C.grayDark};background:#fafbfc}
.cp{width:100%;padding:18px 24px;border-radius:14px;border:none;background:${C.blue};color:#fff;
  font-size:17px;font-weight:700;cursor:pointer;font-family:'DM Sans',sans-serif;
  box-shadow:0 4px 20px rgba(55,138,221,.3);transition:all .25s;-webkit-tap-highlight-color:transparent}
.cp:hover{background:${C.blueHover};transform:translateY(-1px);box-shadow:0 6px 24px rgba(55,138,221,.35)}
.cp:active{transform:scale(0.98) translateY(0)}.cp:disabled{background:${C.gray};color:${C.textLight};box-shadow:none;cursor:default;transform:none}
.cs{width:100%;padding:15px 24px;border-radius:14px;border:1.5px solid ${C.gray};background:${C.white};
  color:${C.text};font-size:15px;font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .2s}
.cs:hover{border-color:${C.blue};color:${C.blue}}
.inf{width:100%;padding:14px 16px;border-radius:12px;border:1.5px solid ${C.gray};font-size:15px;
  font-family:'DM Sans',sans-serif;color:${C.text};background:${C.white};outline:none;box-sizing:border-box;transition:border-color .2s,box-shadow .2s}
.inf:focus{border-color:${C.blue};box-shadow:0 0 0 3px ${C.blueGlow}}
.sc{padding:20px;border-radius:14px;background:${C.white};border:1px solid ${C.gray};transition:all .2s}
.sc.ul{border-color:${C.greenBorder}}.sc.ul:hover{box-shadow:0 2px 12px rgba(34,197,94,.1)}
.sph{background:linear-gradient(135deg,#fef3c7,#fde68a);border:2px solid ${C.orange};border-radius:14px;padding:24px 20px;position:relative;overflow:hidden}
.sph::before{content:'';position:absolute;top:-30px;right:-30px;width:80px;height:80px;border-radius:50%;background:rgba(245,158,11,.15)}
`;

// ═══════════════════════════════════════════════════════════════════════════
// LOOKUP TABLES
// ═══════════════════════════════════════════════════════════════════════════
const TR = {"under150":.22,"150-300":.24,"300-500":.32,"500-1m":.35,"over1m":.37};
const SS = {"75-100":[4000,6500],"100-150":[6500,10000],"150-250":[10000,16000],"250-400":[16000,22000],"over400":[20000,28000]};
const BD = {
  "under300":{mid:225e3,loss:74e3,op:12e3,r:{.22:16280,.24:17800,.32:23700,.35:25900,.37:27400}},
  "300-500":{mid:4e5,loss:121e3,op:15e3,r:{.22:26620,.24:29000,.32:38700,.35:42400,.37:44800}},
  "500-750":{mid:625e3,loss:181e3,op:18e3,r:{.22:39820,.24:43400,.32:57900,.35:63400,.37:67000}},
  "750-1m":{mid:875e3,loss:248e3,op:22e3,r:{.22:54560,.24:59500,.32:79400,.35:86800,.37:91800}},
  "over1m":{mid:125e4,loss:345e3,op:28e3,r:{.22:75900,.24:82800,.32:110400,.35:120800,.37:127700}},
};
const SV = {
  "1-low":{r:{.22:[5500,8800],.24:[6000,10000],.32:[8000,13000],.35:[8800,14000],.37:[9300,14800]}},
  "1-high":{r:{.22:[7700,13200],.24:[8400,14400],.32:[11200,19200],.35:[12300,21000],.37:[13000,22200]}},
  "2-3":{r:{.22:[13200,28600],.24:[14400,31000],.32:[19200,41600],.35:[21000,45500],.37:[22200,48100]}},
  "4+":{r:{.22:[26400,55000],.24:[28800,60000],.32:[38400,80000],.35:[42000,87500],.37:[44400,92500]}},
};
const FURN_DEDUCTION = {"under300":15000,"300-500":25000,"500-750":35000,"750-1m":45000,"over1m":60000};

// ═══════════════════════════════════════════════════════════════════════════
// QUESTIONS
// ═══════════════════════════════════════════════════════════════════════════
const QS = {
  q1:{id:"q1",ph:1,lb:"Filing Status",q:"What is your federal filing status?",
    sub:"Determines which strategies and income thresholds apply.",ty:"single",
    o:[{v:"single",l:"Single"},{v:"mfj",l:"Married Filing Jointly (MFJ)"},{v:"mfs",l:"Married Filing Separately"}]},
  q1b:{id:"q1b",ph:1,lb:"Spouse Status",q:"Is your spouse currently employed?",
    sub:"Critical for Real Estate Professional Status eligibility.",ty:"single",
    o:[{v:"ft",l:"Yes — full-time (40+ hrs/week)"},{v:"pt",l:"Yes — part-time (under 20 hrs/week)"},{v:"se",l:"Yes — self-employed / business owner"},{v:"no",l:"No — not currently working"},{v:"re",l:"No — focused on managing real estate"}]},
  q2:{id:"q2",ph:1,lb:"Household Income",q:"What is your total household W-2 / employment income?",
    sub:"We use income ranges to estimate your marginal tax rate.",ty:"single",
    o:[{v:"under150",l:"Under $150K"},{v:"150-300",l:"$150K – $300K"},{v:"300-500",l:"$300K – $500K"},{v:"500-1m",l:"$500K – $1M"},{v:"over1m",l:"Over $1M"}]},
  q3:{id:"q3",ph:1,lb:"Business Income",q:"Do you have self-employment or business income?",
    sub:"Determines whether S-Corp election or entity restructuring could save you.",ty:"single",
    o:[{v:"sole-prop",l:"Yes — sole proprietorship / 1099 (no entity)"},{v:"s-corp",l:"Yes — S-Corp or LLC with S election"},{v:"smllc",l:"Yes — single-member LLC (no S election)"},{v:"none",l:"No business income"}]},
  q3b:{id:"q3b",ph:1,lb:"Net Business Income",q:"What is your approximate net business income?",
    sub:"Net income = revenue minus expenses. Drives the S-Corp savings estimate.",ty:"single",
    o:[{v:"under75",l:"Under $75K"},{v:"75-100",l:"$75K – $100K"},{v:"100-150",l:"$100K – $150K"},{v:"150-250",l:"$150K – $250K"},{v:"250-400",l:"$250K – $400K"},{v:"over400",l:"Over $400K"}]},
  q3c:{id:"q3c",ph:1,lb:"Salary Review",q:"Has your S-Corp reasonable salary been reviewed in the last 12 months?",
    sub:"A salary that's too high or too low costs you money either way.",ty:"single",
    o:[{v:"yes",l:"Yes — recently reviewed"},{v:"no",l:"No — hasn't been reviewed"},{v:"unsure",l:"Not sure"}]},
  q4:{id:"q4",ph:2,lb:"Investor Profile",q:"Which of these describe your real estate activity?",
    sub:"Select all that apply. Each unlocks different strategies.",ty:"multi",
    o:[{v:"str",l:"I own short-term rentals (Airbnb, VRBO, etc.)"},{v:"ltr",l:"I own long-term rentals (12-month leases)"},
      {v:"syndication",l:"I invest passively in syndications / LPs"},{v:"reit",l:"I invest in REITs"},
      {v:"first-buyer",l:"I'm planning to purchase my first investment property this year"},
      {v:"entity-re",l:"I own RE through an entity (LLC / partnership)"},{v:"none",l:"No real estate — not applicable"}]},
  q5a:{id:"q5a",ph:2,lb:"STR Hours",q:"How many hours/year do you personally spend managing your STR(s)?",
    sub:"The STR Tax Strategy requires 100+ hours — roughly 2 hours a week.",ty:"single",
    o:[{v:"under50",l:"Under 50 hours"},{v:"50-100",l:"50 – 100 hours"},{v:"100-300",l:"100 – 300 hours"},{v:"over300",l:"300+ hours"}]},
  q5b:{id:"q5b",ph:2,lb:"STR Count",q:"How many short-term rental properties do you own?",ty:"single",
    o:[{v:"1",l:"1 property"},{v:"2-3",l:"2–3 properties"},{v:"4+",l:"4 or more"}]},
  q5c:{id:"q5c",ph:2,lb:"STR Value",q:"Approximate average value of your STR(s)?",ty:"single",
    o:[{v:"300-500",l:"$300K – $500K"},{v:"500-750",l:"$500K – $750K"},{v:"750-1m",l:"$750K – $1M"},{v:"over1m",l:"Over $1M"}]},
  q6a:{id:"q6a",ph:2,lb:"LTR Count",q:"How many long-term rental properties do you own?",ty:"single",
    o:[{v:"1",l:"1 property"},{v:"2-3",l:"2–3 properties"},{v:"4+",l:"4 or more"}]},
  q6b:{id:"q6b",ph:2,lb:"RE Hours",q:"Total hours/year on all real estate activities?",
    sub:"Include management, maintenance, bookkeeping, tenant communication.",ty:"single",
    o:[{v:"under250",l:"Under 250 hours"},{v:"250-500",l:"250 – 500 hours"},{v:"500-750",l:"500 – 750 hours"},{v:"over750",l:"750+ hours"}]},
  q7a:{id:"q7a",ph:2,lb:"Occupation",q:"What best describes your primary occupation?",
    sub:"Determines whether REP Status is achievable.",ty:"single",
    o:[{v:"ft-w2",l:"Full-time W-2 employee — 40+ hrs/week"},{v:"pt-w2",l:"Part-time W-2 — under 20 hrs/week"},
      {v:"self-employed",l:"Self-employed / business owner"},{v:"retired",l:"Retired or not currently working"}]},
  // Exit awareness for existing owners
  qexit:{id:"qexit",ph:2,lb:"Exit Planning",q:"Have you estimated your tax liability if you sold your real estate portfolio?",
    sub:"Depreciation recapture and capital gains can be a significant surprise at sale.",ty:"single",
    o:[{v:"yes",l:"Yes — I know my approximate exposure"},{v:"no",l:"No — I've never calculated it"},{v:"not-selling",l:"I'm not planning to sell anytime soon"}]},
  // First-time buyer branch
  q8a:{id:"q8a",ph:2,lb:"Purchase Price",q:"What is the expected purchase price range?",
    sub:"Drives the bonus depreciation calculation — the largest year-one opportunity.",ty:"single",
    o:[{v:"under300",l:"Under $300K"},{v:"300-500",l:"$300K – $500K"},{v:"500-750",l:"$500K – $750K"},{v:"750-1m",l:"$750K – $1M"},{v:"over1m",l:"Over $1M"}]},
  q8b:{id:"q8b",ph:2,lb:"Rental Type",q:"What type of rental are you planning?",ty:"single",
    o:[{v:"str",l:"Short-term rental (avg. stay under 7 days)"},{v:"ltr",l:"Long-term rental (12-month leases)"},{v:"mtr",l:"Mid-term rental (30–90 days)"},{v:"unsure",l:"Not sure yet"}]},
  q8c:{id:"q8c",ph:2,lb:"Time Commitment",q:"How much personal time will you invest in the property?",
    sub:"100+ hours/year qualifies for the STR loophole.",ty:"single",
    o:[{v:"minimal",l:"Minimal — using a property manager"},{v:"moderate",l:"Moderate — 50 to 100 hrs/year"},{v:"active",l:"Active — 100 to 300 hrs/year"},{v:"very-active",l:"Very active — 300+ hrs/year"}]},
  q8d:{id:"q8d",ph:2,lb:"Timeline",q:"When are you planning to close?",
    sub:"Closing date affects whether the deduction lands in the current tax year.",ty:"single",
    o:[{v:"under-contract",l:"Already under contract"},{v:"1-3mo",l:"Next 1–3 months"},{v:"3-6mo",l:"Next 3–6 months"},{v:"later",l:"Later this year"},{v:"planning",l:"Still planning — no firm timeline"}]},
  q8e:{id:"q8e",ph:2,lb:"Furnishing",q:"Will you be furnishing the property yourself?",
    sub:"Furniture and appliance purchases are deductible and can be bonus-depreciated in year one.",ty:"single",
    o:[{v:"yes",l:"Yes — I'll purchase furniture, appliances, and setup"},{v:"partial",l:"Partially — some furnished, some to buy"},{v:"no",l:"No — buying a fully furnished property"},{v:"unsure",l:"Not sure yet"}]},
  q8f:{id:"q8f",ph:2,lb:"Management",q:"How will you manage the property?",
    sub:"Self-management makes it easier to meet the 100-hour material participation test.",ty:"single",
    o:[{v:"self",l:"Self-managed (Airbnb/VRBO direct)"},{v:"pm",l:"Property management company"},{v:"hybrid",l:"Hybrid — PM for day-to-day, I handle strategy"},{v:"unsure",l:"Not decided yet"}]},
  q8g:{id:"q8g",ph:2,lb:"Deal Source",q:"How are you sourcing this deal?",ty:"single",
    o:[{v:"agent",l:"Working with a real estate agent"},{v:"off-market",l:"Off-market / direct to seller"},{v:"auction",l:"Auction / foreclosure"},{v:"network",l:"Through an RE community or network"},{v:"exploring",l:"Still exploring"}]},
  q9a:{id:"q9a",ph:2,lb:"Passive Losses",q:"Estimated passive losses from syndications per year?",
    sub:"These losses are always passive — offset passive income only.",ty:"single",
    o:[{v:"under10",l:"Under $10K"},{v:"10-30",l:"$10K – $30K"},{v:"30-75",l:"$30K – $75K"},{v:"over75",l:"Over $75K"},{v:"unsure",l:"Not sure"}]},
  // Alternative depreciation strategies
  qalt:{id:"qalt",ph:2,lb:"Additional Strategies",q:"Are you interested in any of these accelerated depreciation strategies?",
    sub:"These strategies create significant year-one deductions — even in years without a real estate acquisition.",ty:"multi",
    o:[{v:"oil-gas",l:"Oil & gas investing (intangible drilling costs — 100% deductible in year one)"},
      {v:"turo",l:"Vehicle rental business (purchase a vehicle, rent on Turo — Section 179 + bonus dep)"},
      {v:"re-adjacent",l:"RE-adjacent business (dumpster rental, landscaping, equipment-heavy business)"},
      {v:"none",l:"None of these — not applicable"}]},
  // Entity — Business
  q10a:{id:"q10a",ph:3,lb:"Business Entity",q:"How is your business or 1099 income structured?",
    sub:"Entity structure impacts self-employment tax and deduction eligibility.",ty:"single",
    o:[{v:"none",l:"No entity — filing Schedule C"},{v:"smllc",l:"Single-member LLC (no S election)"},{v:"s-corp",l:"S-Corp or LLC taxed as S-Corp"},{v:"partnership",l:"Partnership / multi-member LLC"},{v:"complex",l:"Multiple business entities"},{v:"unsure",l:"Not sure"}]},
  // Entity — Real Estate
  q10b:{id:"q10b",ph:3,lb:"RE Entity Structure",q:"How are your real estate investments structured?",
    sub:"Proper entity structure provides asset protection and can reduce compliance costs.",ty:"single",
    o:[{v:"personal",l:"Held in my personal name (no entity)"},{v:"single-llc",l:"One LLC for all properties"},{v:"per-prop",l:"Separate LLC for each property"},{v:"partnership",l:"Partnership / multi-member LLC"},{v:"holding",l:"Holding company structure (Wyoming or similar)"},{v:"complex",l:"Multiple entities / complex structure"},{v:"unsure",l:"Not sure / no real estate"}]},
  q10c:{id:"q10c",ph:3,lb:"Entity Confidence",q:"Do you feel confident every entity you have serves a specific purpose?",
    sub:"Unnecessary entities mean unnecessary tax returns, annual fees, and compliance costs.",ty:"single",
    o:[{v:"yes",l:"Yes — designed with professional guidance"},{v:"somewhat",l:"Somewhat — not sure if everything is necessary"},{v:"no",l:"No — I think I may have unnecessary entities"},{v:"none",l:"I don't have any entities yet"}]},
  q11:{id:"q11",ph:3,lb:"Last Filing",q:"At your last tax filing, what was the outcome?",ty:"single",
    o:[{v:"owed-under5",l:"Owed under $5K"},{v:"owed-5-20",l:"Owed $5K – $20K"},{v:"owed-over20",l:"Owed over $20K"},{v:"broke-even",l:"Roughly broke even"},{v:"refund",l:"Received a refund"}]},
  q12:{id:"q12",ph:3,lb:"Current Advisor",q:"Do you currently work with a tax advisor?",ty:"single",
    o:[{v:"proactive",l:"Yes — proactive advisor I meet with year-round"},{v:"tax-time",l:"Yes — but only at tax time"},{v:"self",l:"No — I handle it myself or use software"},{v:"basic",l:"No — basic accountant, no real strategy"}]},
};

// ═══════════════════════════════════════════════════════════════════════════
// BRANCHING
// ═══════════════════════════════════════════════════════════════════════════
function getFlow(a) {
  const f = ["q1"];
  if (a.q1 === "mfj") f.push("q1b");
  f.push("q2", "q3");
  if (a.q3 === "sole-prop" || a.q3 === "smllc") f.push("q3b");
  if (a.q3 === "s-corp") f.push("q3c");
  f.push("q4");
  const p = a.q4 || [];
  if (p.includes("str")) f.push("q5a","q5b","q5c");
  if (p.includes("ltr")) f.push("q6a","q6b");
  if ((p.includes("ltr")||p.includes("str")) && a.q1 !== "mfj") f.push("q7a");
  // Exit awareness for existing RE owners
  if (p.includes("str")||p.includes("ltr")) f.push("qexit");
  if (p.includes("first-buyer")) f.push("q8a","q8b","q8c","q8d","q8e","q8f","q8g");
  if (p.includes("syndication")) f.push("q9a");
  // Alternative depreciation strategies — show for all users
  f.push("qalt");
  // Entity structure — business
  if (a.q3 && a.q3 !== "none" && a.q3 !== "s-corp") f.push("q10a");
  // Entity structure — RE
  if (p.some(x => ["str","ltr","first-buyer","entity-re"].includes(x))) f.push("q10b");
  // Entity confidence — if they have entities
  if (p.includes("entity-re") || a.q10b === "complex" || a.q10b === "per-prop" || a.q10b === "partnership" ||
      a.q10a === "complex" || a.q10a === "partnership") f.push("q10c");
  f.push("q11","q12");
  return f;
}

// ═══════════════════════════════════════════════════════════════════════════
// CALCULATION ENGINE
// ═══════════════════════════════════════════════════════════════════════════
function calc(a) {
  const rate = TR[a.q2] || .24;
  const p = a.q4 || [];
  const st = [];
  let tLo=0,tHi=0,y1Lo=0,y1Hi=0,ogLo=0,ogHi=0;
  let strQ=false,repsEl=false,repsSp=false,passOnly=false,showSplit=false;
  const isBuyer = p.includes("first-buyer");
  const biz = a.q3;
  const hasRE = p.some(x=>["str","ltr","first-buyer","entity-re"].includes(x));

  // ── S-Corp ──
  if ((biz==="sole-prop"||biz==="smllc") && a.q3b && a.q3b!=="under75") {
    const sv = SS[a.q3b];
    if(sv){st.push({nm:"S-Corp Election",ds:"Reduce self-employment tax by electing S-Corp status with a reasonable salary",lo:sv[0],hi:sv[1],st:"unlocked"});tLo+=sv[0];tHi+=sv[1];}
  } else if (biz==="s-corp") {
    if (a.q3c==="no"||a.q3c==="unsure") {
      st.push({nm:"S-Corp Salary Optimization",ds:"Your reasonable salary may not be optimized — too high increases payroll tax, too low triggers IRS scrutiny",lo:2000,hi:8000,st:"unlocked"});
      tLo+=2000;tHi+=8000;
    } else {
      st.push({nm:"S-Corp Salary Review",ds:"Recently reviewed — ensure it stays optimized as income changes",lo:0,hi:0,st:"review"});
    }
  }

  // ── STR Loophole ──
  if (p.includes("str")) {
    const hrs=a.q5a,cnt=a.q5b,val=a.q5c;
    strQ = hrs==="100-300"||hrs==="over300";
    let sk="1-low";
    if(cnt==="1"&&val==="300-500")sk="1-low";else if(cnt==="1")sk="1-high";
    else if(cnt==="2-3")sk="2-3";else if(cnt==="4+")sk="4+";
    const d=SV[sk];
    if(d){const rk=Object.keys(d.r).reduce((a,b)=>Math.abs(b-rate)<Math.abs(a-rate)?b:a);const[lo,hi]=d.r[rk];
      if(strQ){st.push({nm:"STR Tax Strategy",ds:"100+ hrs material participation — rental losses offset W-2 income directly",lo,hi,st:"unlocked"});tLo+=lo;tHi+=hi;}
      else{showSplit=true;st.push({nm:"STR Tax Strategy",ds:"With 100+ hrs material participation, these losses become non-passive. Achievable with planning.",lo,hi,st:"potential",pLo:0,pHi:0});}
    }
    st.push({nm:"Cost Segregation Study",ds:"Accelerate depreciation to front-load tax deductions in year one",lo:0,hi:0,st:"unlocked",note:"Included in STR estimate above"});
  }

  // ── REPs ──
  if (p.includes("ltr")) {
    let occ=a.q7a;const reH=a.q6b;
    if(a.q1==="mfj"){const sp=a.q1b;
      if(sp==="no"||sp==="re"){repsEl=true;repsSp=true;}
      else if(sp==="pt"){if(reH==="over750"||reH==="500-750")repsEl=true;repsSp=true;}
      if(!occ)occ="ft-w2";
    } else {if(occ==="pt-w2"||occ==="self-employed"||occ==="retired"){if(reH==="over750"||reH==="500-750")repsEl=true;}}
    if(repsEl){const lc=a.q6a;let rLo=8000,rHi=25000;if(lc==="2-3"){rLo=15000;rHi=45000;}else if(lc==="4+"){rLo=25000;rHi=80000;}
      rLo=Math.round(rLo*(rate/.32));rHi=Math.round(rHi*(rate/.32));
      st.push({nm:"Real Estate Professional Status",ds:repsSp?"Your spouse may qualify for REPs — unlocking ALL rental losses as non-passive":"750+ hrs + majority time makes ALL rental losses non-passive",lo:rLo,hi:rHi,st:"unlocked",isSpReps:repsSp});tLo+=rLo;tHi+=rHi;
    } else {
      const isFt=(a.q1!=="mfj"&&occ==="ft-w2")||(a.q1==="mfj"&&!["no","re","pt"].includes(a.q1b));
      if(isFt){st.push({nm:"Real Estate Professional Status",ds:"Not achievable with full-time W-2 (majority time test)",lo:0,hi:0,st:"locked",lk:"Full-time W-2 prevents qualification"});
        if(a.q1==="mfj")st.push({nm:"REPs via Spouse",ds:"If your spouse dedicates 750+ hours to RE, REPs unlocks ALL rental losses",lo:0,hi:0,st:"spouse-potential",lk:"High-value opportunity — discuss with advisor"});
      } else st.push({nm:"Real Estate Professional Status",ds:"Additional documentation needed",lo:0,hi:0,st:"potential",lk:"Hours not confirmed"});
    }
  }

  // ── First-time buyer ──
  if (isBuyer) {
    const pr=a.q8a,rt=a.q8b,tc=a.q8c,dd=BD[pr];
    if(dd){const rk=Object.keys(dd.r).reduce((a,b)=>Math.abs(b-rate)<Math.abs(a-rate)?b:a);const yr1=dd.r[parseFloat(rk)];
      const base=dd.mid*.8,regDep=Math.round(base*.7/27.5),ogS=Math.round((regDep+dd.op*.5)*rate);
      const bStrQ=(rt==="str"||rt==="unsure")&&(tc==="active"||tc==="very-active");
      const bSS=(rt==="str"||rt==="unsure")&&(tc==="minimal"||tc==="moderate");
      y1Lo=Math.round(yr1*.85);y1Hi=yr1;ogLo=Math.round(ogS*.8);ogHi=ogS;
      if(bStrQ){st.push({nm:"Bonus Depreciation (Year One)",ds:"100% bonus dep — massive year-one write-off against W-2 income",lo:y1Lo,hi:y1Hi,st:"unlocked",y1:true});tLo+=y1Lo;tHi+=y1Hi;}
      else if(bSS){showSplit=true;st.push({nm:"Bonus Depreciation (Year One)",ds:"With strategy in place before closing, these losses offset W-2 income",lo:y1Lo,hi:y1Hi,st:"potential",pLo:0,pHi:0,y1:true});}
      else{st.push({nm:"Bonus Depreciation (Year One)",ds:"100% bonus depreciation on qualifying purchase",lo:y1Lo,hi:y1Hi,st:"unlocked",y1:true});tLo+=y1Lo;tHi+=y1Hi;}
      st.push({nm:"Ongoing Depreciation (Years 2+)",ds:"Regular depreciation + operating losses",lo:ogLo,hi:ogHi,st:"unlocked",og:true});
    }
    // Furnishing deduction
    if(a.q8e==="yes"||a.q8e==="partial"){
      const furnVal=FURN_DEDUCTION[a.q8a]||20000;const furnLo=Math.round(furnVal*.6*rate);const furnHi=Math.round(furnVal*rate);
      st.push({nm:"Furniture & Setup Deduction",ds:"Furniture, appliances, and setup costs are deductible — bonus depreciation eligible in year one",lo:furnLo,hi:furnHi,st:"unlocked",y1:true});
      tLo+=furnLo;tHi+=furnHi;
    }
    // Management note
    if(a.q8f==="pm")st.push({nm:"Material Participation Risk",ds:"Using a full-service PM makes it harder to meet the 100-hour test. Consider a hybrid approach to protect your STR deduction.",lo:0,hi:0,st:"warning"});
  }

  // ── Syndication ──
  if(p.includes("syndication")){passOnly=true;st.push({nm:"Syndication Passive Losses",ds:"Always passive — offsets passive income only. Portfolio restructuring may unlock more.",lo:0,hi:0,st:"passive",lk:"Passive only — discuss repositioning"});}
  if(p.includes("reit"))st.push({nm:"REIT / 199A Deduction",ds:"REIT dividends may qualify for the 20% QBI deduction",lo:0,hi:0,st:"potential",lk:"Explore with advisor"});

  // ── Alternative Depreciation Strategies ──
  const alts = a.qalt || [];
  if(alts.includes("oil-gas")){
    const ogInvLo=Math.round(25000*rate);const ogInvHi=Math.round(75000*rate);
    st.push({nm:"Oil & Gas Investment (IDCs)",ds:"Intangible drilling costs are 100% deductible in year one — a powerful write-off even without real estate activity. Typical minimum investment: $25K–$100K.",lo:ogInvLo,hi:ogInvHi,st:"potential",lk:"Requires vetted operator — discuss with advisor"});
  }
  if(alts.includes("turo")){
    const turoLo=Math.round(20000*rate);const turoHi=Math.round(60000*rate);
    st.push({nm:"Turo Vehicle Strategy",ds:"Purchase a qualifying vehicle (6,000+ lbs GVWR), rent it on Turo as a business. Section 179 + bonus depreciation can write off the full cost in year one while generating rental income.",lo:turoLo,hi:turoHi,st:"potential",lk:"Vehicle must meet weight + business use requirements"});
  }
  if(alts.includes("re-adjacent")){
    const adjLo=Math.round(30000*rate);const adjHi=Math.round(100000*rate);
    st.push({nm:"RE-Adjacent Business Acquisition",ds:"Equipment-heavy businesses like dumpster rentals, landscaping, or laundromats generate massive year-one depreciation through Section 179 + bonus dep on capital equipment — while producing ongoing income.",lo:adjLo,hi:adjHi,st:"potential",lk:"Business acquisition advisory — discuss strategy + structuring"});
  }

  // ── Entity Optimization ──
  const entConf = a.q10c;
  if(entConf==="somewhat"||entConf==="no"){
    const entLo=2000,entHi=8000;
    st.push({nm:"Entity Structure Optimization",ds:"Eliminating unnecessary entities reduces compliance costs — each extra return costs $2,000–$4,000/year to file plus annual state fees",lo:entLo,hi:entHi,st:"unlocked"});
    tLo+=entLo;tHi+=entHi;
  } else if(entConf==="none"&&hasRE){
    st.push({nm:"Entity Setup & Asset Protection",ds:"A properly structured LLC or holding company protects your personal assets — Wyoming LLC: ~$500 setup + $60/year",lo:0,hi:0,st:"potential",lk:"Discuss structuring with advisor"});
  }
  // RE entity — personal name warning
  if(a.q10b==="personal"&&hasRE){
    st.push({nm:"Asset Protection Gap",ds:"Real estate held in your personal name exposes your personal assets to liability. An LLC or holding structure adds a critical protection layer.",lo:0,hi:0,st:"warning"});
  }

  // ── Home Office ──
  if(biz&&biz!=="none"){
    const hoLo=Math.round(1500*rate);const hoHi=Math.round(5000*rate);
    st.push({nm:"Home Office Deduction",ds:"If you use part of your home regularly and exclusively for business, you may deduct a portion of housing costs",lo:hoLo,hi:hoHi,st:"potential",lk:"Qualification required — discuss with advisor"});
  }

  // ── Vehicle Deduction ──
  if(biz&&biz!=="none"){
    const vLo=Math.round(4000*rate);const vHi=Math.round(12000*rate);
    st.push({nm:"Vehicle Deduction",ds:"Business use of your vehicle — standard mileage or actual expenses method",lo:vLo,hi:vHi,st:"potential",lk:"Mileage log required"});
  }

  // ── Estimated Tax Planning ──
  if(a.q11==="owed-over20"||a.q11==="owed-5-20"){
    st.push({nm:"Estimated Tax Planning",ds:"Proper quarterly estimates eliminate underpayment penalties and improve cash flow — no more surprise bills at filing",lo:0,hi:0,st:"unlocked",note:"Penalty avoidance + cash flow optimization"});
  }

  // ── 1031 Exchange ──
  if(p.includes("str")||p.includes("ltr")){
    st.push({nm:"1031 Exchange Strategy",ds:"When you sell, a 1031 exchange can defer capital gains and depreciation recapture entirely — plan this before listing",lo:0,hi:0,st:"locked",lk:"Future — plan before any sale"});
  }

  // ── Exit Tax Planning ──
  if(a.qexit==="no"){
    st.push({nm:"Exit Tax Planning",ds:"Selling depreciated rental property triggers recapture + capital gains. A 1031 exchange, installment sale, or opportunity zone reinvestment can defer or reduce this significantly.",lo:0,hi:0,st:"potential",lk:"You haven't calculated your exposure — high priority"});
  }

  // ── Augusta Rule ──
  if(biz&&biz!=="none")st.push({nm:"Augusta Rule (§280A)",ds:"Rent your home to your business up to 14 days/year — tax-free income",lo:0,hi:0,st:"locked",lk:"Explore with advisor"});

  // ── Score ──
  let sc=0;
  if(a.q2==="over1m"||a.q2==="500-1m")sc+=3;else if(a.q2==="300-500")sc+=2;
  if(strQ)sc+=2;if(repsEl)sc+=2;
  if(isBuyer&&(a.q8d==="under-contract"||a.q8d==="1-3mo"))sc+=3;else if(isBuyer)sc+=1;
  if(a.q12!=="proactive")sc+=1;if(a.q11==="owed-over20")sc+=1;
  if(alts.length>0&&!alts.includes("none"))sc+=1;
  if(p.length===1&&p[0]==="syndication")sc-=1;
  sc=Math.max(1,Math.min(10,sc));

  let tier="standard";
  const incH=a.q2==="over1m"||a.q2==="500-1m";
  const multi=p.includes("str")&&(a.q5b==="4+"||a.q5b==="2-3");
  const cplx=a.q10b==="complex"||a.q10a==="complex";
  if(incH||multi||repsEl||cplx||(isBuyer&&(a.q8a==="750-1m"||a.q8a==="over1m"))||(p.includes("str")&&p.includes("ltr")&&p.includes("syndication")))tier="pro";
  else if(p.includes("str")||biz==="sole-prop"||biz==="smllc"||a.q2==="300-500")tier="premium";

  let urg="normal";
  if(isBuyer&&a.q8d==="under-contract")urg="critical";
  else if(isBuyer&&a.q8d==="1-3mo")urg="high";
  else if(a.q11==="owed-over20")urg="elevated";

  return{st,tLo,tHi,y1Lo,y1Hi,ogLo,ogHi,isBuyer,strQ,repsEl,repsSp,passOnly,showSplit,sc,tier,urg,rate};
}

// ═══════════════════════════════════════════════════════════════════════════
// ANIMATED NUMBER
// ═══════════════════════════════════════════════════════════════════════════
function AN({value,dur=1200,pfx="$",delay=0}){
  const[d,sD]=useState(0);const[go,sG]=useState(false);
  useEffect(()=>{const t=setTimeout(()=>sG(true),delay);return()=>clearTimeout(t)},[delay]);
  useEffect(()=>{if(!go)return;const s=performance.now();const step=ts=>{const p=Math.min((ts-s)/dur,1);sD(Math.round(value*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)},[value,dur,go]);
  return<>{pfx}{d.toLocaleString("en-US")}</>;
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════════════════
export default function TaxEstV3(){
  const[scr,setScr]=useState("intro");
  const[ans,setAns]=useState({});
  const[idx,setIdx]=useState(0);
  const[dir,setDir]=useState("r");
  const[lead,setLead]=useState({name:"",email:"",phone:""});
  const[exp,setExp]=useState(false);
  const[qk,setQk]=useState(0);

  useEffect(()=>{if(!document.getElementById(SID)){const s=document.createElement("style");s.id=SID;s.textContent=CSS;document.head.appendChild(s)}},[]);

  const flow=useMemo(()=>getFlow(ans),[ans]);
  const cq=QS[flow[idx]];
  const total=flow.length;
  const res=scr==="results"?calc(ans):null;

  const hAns=useCallback((qId,val,ty)=>{setAns(prev=>{if(ty==="multi"){const c=prev[qId]||[];if(val==="none")return{...prev,[qId]:["none"]};const f=c.filter(v=>v!=="none");return{...prev,[qId]:f.includes(val)?f.filter(v=>v!==val):[...f,val]}}return{...prev,[qId]:val}})},[]);
  const canGo=useCallback(()=>{if(!cq)return false;const v=ans[cq.id];return cq.ty==="multi"?v&&v.length>0:!!v},[cq,ans]);
  const goN=useCallback(()=>{if(idx<flow.length-1){setDir("r");setIdx(i=>i+1);setQk(k=>k+1)}else setScr("gate")},[idx,flow.length]);
  const goB=useCallback(()=>{if(idx>0){setDir("l");setIdx(i=>i-1);setQk(k=>k+1)}else setScr("intro")},[idx]);
  const subLead=useCallback(()=>{if(lead.name.trim()&&lead.email.includes("@")){setScr("results")}},[lead]);
  const editAns=useCallback(()=>{setScr("quiz");setIdx(0);setDir("l");setQk(k=>k+1)},[]);

  useEffect(()=>{if(cq&&cq.ty==="single"&&ans[cq.id]&&scr==="quiz"){const t=setTimeout(goN,380);return()=>clearTimeout(t)}},[ans[cq?.id],cq?.id,scr]);

  const tiers={standard:{nm:"Standard Advisory",pr:"$5,700",ren:"$250/mo",d:"Annual strategy session, tax prep coordination, entity guidance"},
    premium:{nm:"Premium Advisory",pr:"$8,300",ren:"$350/mo",d:"Semi-annual reviews, S-Corp optimization, STR strategy, portfolio growth"},
    pro:{nm:"Pro Advisory",pr:"$12,400",ren:"$500/mo",d:"Quarterly touchpoints, complex entity structuring, REPs targeting, ad hoc access"}};
  const F={fontFamily:"'DM Sans',sans-serif"};

  // ─── INTRO ─────────────────────────────────────────────────────────────
  if(scr==="intro")return(
    <div style={{minHeight:"100vh",background:C.white,...F}}>
      {/* Hero */}
      <div style={{background:`linear-gradient(160deg, ${C.navyDeep} 0%, ${C.navy} 40%, #1e3a5f 100%)`,padding:"0 0 100px",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",inset:0,opacity:.03,backgroundImage:`radial-gradient(circle at 25% 30%,${C.blue} 1.5px,transparent 1.5px)`,backgroundSize:"32px 32px"}}/>
        <div style={{position:"absolute",top:-100,right:-100,width:400,height:400,borderRadius:"50%",background:`radial-gradient(circle,rgba(55,138,221,.1),transparent 70%)`}}/>
        <div style={{position:"absolute",bottom:-80,left:-80,width:300,height:300,borderRadius:"50%",background:`radial-gradient(circle,rgba(55,138,221,.06),transparent 70%)`}}/>
        {/* Nav */}
        <div className="fiu" style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"20px 24px 0",position:"relative",zIndex:2}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <svg width="36" height="31" viewBox="0 0 120 102" fill="none"><path d="M30 70 L60 20 L90 70 Z" fill="none" stroke="#fff" strokeWidth="5" strokeLinejoin="round"/><rect x="52" y="45" width="16" height="25" fill="none" stroke="#fff" strokeWidth="4"/><line x1="15" y1="70" x2="105" y2="70" stroke="#fff" strokeWidth="5"/><line x1="70" y1="55" x2="100" y2="55" stroke="#fff" strokeWidth="4"/><line x1="80" y1="45" x2="100" y2="45" stroke="#fff" strokeWidth="4"/><line x1="80" y1="65" x2="100" y2="65" stroke="#fff" strokeWidth="3"/></svg>
            <span style={{color:"#fff",fontSize:15,fontWeight:700,letterSpacing:.3}}>AIOLA CPA, PLLC</span>
          </div>
          <a href="https://www.aiolacpa.com" target="_blank" rel="noopener noreferrer" style={{fontSize:13,color:"rgba(255,255,255,.5)",textDecoration:"none"}}>aiolacpa.com</a>
        </div>
        {/* Hero Content */}
        <div style={{position:"relative",zIndex:2,padding:"60px 24px 0",textAlign:"center",maxWidth:560,margin:"0 auto"}}>
          <div className="fiu d1" style={{display:"inline-block",padding:"6px 16px",background:"rgba(55,138,221,.15)",borderRadius:20,border:"1px solid rgba(55,138,221,.2)",marginBottom:24}}>
            <span style={{fontSize:12,fontWeight:600,color:C.blue,letterSpacing:.5}}>FREE TAX DIAGNOSTIC</span>
          </div>
          <h1 className="fiu d2" style={{margin:"0 0 20px",fontFamily:"'Playfair Display',serif",fontSize:40,fontWeight:800,color:"#fff",lineHeight:1.1,letterSpacing:"-0.02em"}}>
            How Much Are You<br/>
            <span style={{color:C.blue}}>Overpaying</span> in Taxes?
          </h1>
          <p className="fiu d3" style={{margin:"0 0 12px",fontSize:17,color:"rgba(255,255,255,.6)",lineHeight:1.6}}>
            Get a personalized, strategy-by-strategy breakdown of the federal tax savings available to you — in under 4 minutes.
          </p>
          <p className="fiu d4" style={{margin:0,fontSize:13,color:"rgba(255,255,255,.35)",lineHeight:1.5}}>
            Built for high-income W-2 earners, real estate investors, and business owners
          </p>
        </div>
      </div>
      {/* Content */}
      <div style={{maxWidth:480,margin:"0 auto",padding:"0 20px"}}>
        <div style={{transform:"translateY(-56px)"}}>
          {/* Trust Card */}
          <div className="fiu d5" style={{background:"#fff",borderRadius:20,padding:"28px 24px",boxShadow:"0 12px 40px rgba(0,0,0,.08)",border:`1px solid ${C.gray}`}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16,textAlign:"center",marginBottom:24,paddingBottom:24,borderBottom:`1px solid ${C.grayBg}`}}>
              {[["$2.4M+","Tax savings identified","in 2025"],["200+","High-income clients","served"],["15+","Strategies","evaluated"]].map(([n,l1,l2],i)=>(
                <div key={i}>
                  <div style={{fontSize:22,fontWeight:800,color:C.navy}}>{n}</div>
                  <div style={{fontSize:11,color:C.textMuted,lineHeight:1.3,marginTop:2}}>{l1}<br/>{l2}</div>
                </div>
              ))}
            </div>
            {[["⏱","Takes approximately 3–4 minutes"],["🔒","No SSN, exact income, or sensitive data required"],["📊","Strategy-by-strategy savings breakdown with ranges"],["🏠","Real estate acquisition readiness assessment"],["🏢","Entity structure optimization analysis"]].map(([ic,tx],i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",gap:14,padding:"9px 0",fontSize:14,color:C.text,borderBottom:i<4?`1px solid ${C.grayBg}`:"none"}}>
                <span style={{fontSize:18,width:26,textAlign:"center"}}>{ic}</span><span>{tx}</span>
              </div>
            ))}
          </div>
          {/* CTA */}
          <button className="cp fiu d8" onClick={()=>{setScr("quiz");setIdx(0);setQk(k=>k+1)}} style={{marginTop:20,fontSize:18,padding:"20px 24px"}}>
            Start My Free Tax Diagnostic →
          </button>
          {/* Client Types */}
          <div className="fiu d9" style={{display:"flex",justifyContent:"center",gap:6,flexWrap:"wrap",marginTop:20}}>
            {["Physicians","Executives","Tech Professionals","RE Investors","Business Owners"].map((t,i)=>(
              <span key={i} style={{padding:"5px 12px",borderRadius:20,background:C.bluePale,fontSize:11,fontWeight:600,color:C.blue,border:`1px solid ${C.blueLight}`}}>{t}</span>
            ))}
          </div>
          <p className="fi d10" style={{textAlign:"center",fontSize:11,color:C.textLight,marginTop:20,lineHeight:1.6}}>
            For illustrative purposes only. Not tax advice. Consult a qualified CPA before taking action.
          </p>
        </div>
      </div>
    </div>
  );

  // ─── QUIZ ──────────────────────────────────────────────────────────────
  if(scr==="quiz"&&cq){
    const sel=ans[cq.id];const ac=dir==="r"?"sir":"sil";
    return(
      <div style={{minHeight:"100vh",background:C.white,...F,display:"flex",flexDirection:"column"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,padding:"14px 20px",borderBottom:`1px solid ${C.gray}`}}>
          <button onClick={goB} style={{background:"none",border:"none",cursor:"pointer",padding:6,display:"flex"}}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M13 4L7 10L13 16" stroke={C.textMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <svg width="28" height="24" viewBox="0 0 120 102" fill="none"><path d="M30 70 L60 20 L90 70 Z" fill="none" stroke={C.blue} strokeWidth="5" strokeLinejoin="round"/><rect x="52" y="45" width="16" height="25" fill="none" stroke={C.blue} strokeWidth="4"/><line x1="15" y1="70" x2="105" y2="70" stroke={C.blue} strokeWidth="5"/><line x1="70" y1="55" x2="100" y2="55" stroke={C.blue} strokeWidth="4"/><line x1="80" y1="45" x2="100" y2="45" stroke={C.blue} strokeWidth="4"/><line x1="80" y1="65" x2="100" y2="65" stroke={C.blue} strokeWidth="3"/></svg>
          <span style={{fontSize:13,fontWeight:700,color:C.navy}}>AIOLA CPA</span>
        </div>
        <div style={{padding:"14px 20px 12px"}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:6,fontSize:12,color:C.textMuted}}>
            <span>Question {idx+1} of {total}</span>
            <span style={{fontWeight:600,color:C.blue}}>{Math.round(((idx+1)/total)*100)}%</span>
          </div>
          <div style={{height:5,borderRadius:3,background:C.grayBg,overflow:"hidden"}}>
            <div style={{height:"100%",width:`${((idx+1)/total)*100}%`,borderRadius:3,background:`linear-gradient(90deg,${C.blue},${C.blueHover})`,transition:"width .5s cubic-bezier(.4,0,.2,1)"}}/>
          </div>
        </div>
        <div key={qk} className={ac} style={{flex:1,padding:"24px 20px 32px",maxWidth:520,margin:"0 auto",width:"100%"}}>
          <div style={{fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:1.5,color:C.blue,marginBottom:6}}>{cq.lb}</div>
          <h2 style={{margin:"0 0 6px",fontSize:21,fontWeight:700,color:C.navy,lineHeight:1.3}}>{cq.q}</h2>
          {cq.sub&&<p style={{margin:"0 0 24px",fontSize:13,color:C.textMuted,lineHeight:1.55}}>{cq.sub}</p>}
          {!cq.sub&&<div style={{height:18}}/>}
          <div style={{display:"flex",flexDirection:"column",gap:9}}>
            {cq.o.map((o,i)=>{const is=cq.ty==="multi"?(sel||[]).includes(o.v):sel===o.v;
              return(<button key={o.v} className={`ob${is?" sel":""} fiu d${Math.min(i+1,8)}`} onClick={()=>hAns(cq.id,o.v,cq.ty)}>
                <div style={{width:22,height:22,borderRadius:cq.ty==="multi"?5:11,border:`2px solid ${is?C.blue:C.grayDark}`,background:is?C.blue:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .2s"}}>
                  {is&&<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6L5 8.5L9.5 3.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                </div><span>{o.l}</span></button>)})}
          </div>
          {cq.ty==="multi"&&<button className="cp" onClick={goN} disabled={!canGo()} style={{marginTop:20}}>Continue →</button>}
        </div>
      </div>);
  }

  // ─── LEAD GATE ─────────────────────────────────────────────────────────
  if(scr==="gate"){
    const cnt=calc(ans).st.filter(s=>s.st!=="locked").length;const ok=lead.name.trim()&&lead.email.includes("@");
    return(
      <div style={{minHeight:"100vh",background:C.white,...F,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:24}}>
        <div style={{maxWidth:420,width:"100%",textAlign:"center"}}>
          <div className="si" style={{width:68,height:68,borderRadius:18,background:C.greenBg,border:`1px solid ${C.greenBorder}`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px"}}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke={C.green} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <h2 className="fiu d1" style={{margin:"0 0 6px",fontSize:24,fontWeight:800,color:C.navy}}>Your Diagnostic is Complete</h2>
          <p className="fiu d2" style={{margin:"0 0 28px",fontSize:15,color:C.textMuted,lineHeight:1.55}}>
            We identified <strong style={{color:C.blue}}>{cnt} strategies</strong> that may apply to your situation. Enter your details to see the full breakdown.
          </p>
          <div className="fiu d3" style={{display:"flex",flexDirection:"column",gap:14,textAlign:"left"}}>
            <div><label style={{display:"block",fontSize:13,fontWeight:600,color:C.text,marginBottom:5}}>First Name <span style={{color:C.red}}>*</span></label>
              <input className="inf" type="text" value={lead.name} onChange={e=>setLead(p=>({...p,name:e.target.value}))} placeholder="Your first name"/></div>
            <div><label style={{display:"block",fontSize:13,fontWeight:600,color:C.text,marginBottom:5}}>Email <span style={{color:C.red}}>*</span></label>
              <input className="inf" type="email" value={lead.email} onChange={e=>setLead(p=>({...p,email:e.target.value}))} placeholder="you@example.com"/></div>
            <div><label style={{display:"block",fontSize:13,fontWeight:600,color:C.text,marginBottom:5}}>Phone <span style={{color:C.textLight,fontWeight:400}}>(optional — to book a strategy call)</span></label>
              <input className="inf" type="tel" value={lead.phone} onChange={e=>setLead(p=>({...p,phone:e.target.value}))} placeholder="(555) 123-4567"/></div>
            <button className="cp" onClick={subLead} disabled={!ok} style={{marginTop:6}}>See My Results →</button>
          </div>
          <p className="fi d7" style={{fontSize:11,color:C.textLight,marginTop:18}}>We'll never share your information.</p>
        </div>
      </div>);
  }

  // ─── RESULTS ───────────────────────────────────────────────────────────
  if(scr==="results"&&res){
    const ti=tiers[res.tier];const hLo=res.isBuyer?res.y1Lo:res.tLo;const hHi=res.isBuyer?res.y1Hi:res.tHi;
    const hasSR=res.st.some(s=>s.isSpReps);const hasSP=res.st.some(s=>s.st==="spouse-potential");
    return(
      <div style={{minHeight:"100vh",background:C.grayBg,...F}}>
        <div style={{background:C.white,borderBottom:`1px solid ${C.gray}`,padding:"12px 20px",display:"flex",alignItems:"center",gap:8}}>
          <svg width="28" height="24" viewBox="0 0 120 102" fill="none"><path d="M30 70 L60 20 L90 70 Z" fill="none" stroke={C.blue} strokeWidth="5" strokeLinejoin="round"/><rect x="52" y="45" width="16" height="25" fill="none" stroke={C.blue} strokeWidth="4"/><line x1="15" y1="70" x2="105" y2="70" stroke={C.blue} strokeWidth="5"/><line x1="70" y1="55" x2="100" y2="55" stroke={C.blue} strokeWidth="4"/><line x1="80" y1="45" x2="100" y2="45" stroke={C.blue} strokeWidth="4"/><line x1="80" y1="65" x2="100" y2="65" stroke={C.blue} strokeWidth="3"/></svg>
          <span style={{fontSize:13,fontWeight:700,color:C.navy}}>AIOLA CPA</span>
          <span style={{fontSize:12,color:C.textLight,marginLeft:"auto",cursor:"pointer",textDecoration:"underline",textUnderlineOffset:2}} onClick={editAns}>Edit Answers</span>
        </div>
        <div style={{maxWidth:580,margin:"0 auto",padding:"0 16px 64px"}}>
          {res.isBuyer&&res.urg!=="normal"&&(
            <div className="fiu" style={{margin:"16px 0 0",padding:"16px 18px",borderRadius:14,background:C.orangeBg,border:`1.5px solid ${C.orangeBorder}`,fontSize:14,color:"#92400e",lineHeight:1.55}}>
              <strong>⚑ Time-Sensitive:</strong> You may be eligible for 100% bonus depreciation — but only if the strategy is in place <em>before</em> you close.
            </div>
          )}
          {/* Headline */}
          <div className="si" style={{margin:"16px 0 0",background:`linear-gradient(145deg,${C.navy},${C.navyDeep})`,borderRadius:18,padding:"40px 24px",textAlign:"center",position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",inset:0,opacity:.04,backgroundImage:`radial-gradient(circle,${C.blue} 1px,transparent 1px)`,backgroundSize:"22px 22px"}}/>
            <div style={{position:"absolute",bottom:-60,right:-60,width:180,height:180,borderRadius:"50%",background:`radial-gradient(circle,rgba(55,138,221,.12),transparent 70%)`}}/>
            <div style={{position:"relative",zIndex:1}}>
              <div style={{fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:2,color:"rgba(255,255,255,.5)",marginBottom:14}}>
                {res.isBuyer?"Estimated Year-One Federal Tax Savings":"Estimated Annual Federal Tax Savings"}
              </div>
              <div style={{fontSize:42,fontWeight:800,color:"#fff",marginBottom:4,letterSpacing:"-.02em"}}>
                <AN value={hLo} delay={300}/> – <AN value={hHi} delay={600}/>
              </div>
              {res.isBuyer&&<div style={{fontSize:12,color:"rgba(255,255,255,.4)",marginBottom:4}}>One-time · 100% bonus depreciation (post 1/19/25)</div>}
              <div style={{fontSize:12,color:"rgba(255,255,255,.4)"}}>2025 federal brackets · Federal only · Full strategy implementation</div>
              {res.isBuyer&&res.ogHi>0&&(
                <div style={{marginTop:22,paddingTop:20,borderTop:"1px solid rgba(255,255,255,.08)"}}>
                  <div style={{fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:2,color:"rgba(255,255,255,.4)",marginBottom:8}}>Ongoing Savings (Years 2+)</div>
                  <div style={{fontSize:26,fontWeight:700,color:"rgba(255,255,255,.8)"}}><AN value={res.ogLo} delay={900}/> – <AN value={res.ogHi} delay={1100}/><span style={{fontSize:14}}> /year</span></div>
                </div>
              )}
            </div>
          </div>
          {/* Split */}
          {res.showSplit&&(
            <div style={{margin:"14px 0 0",display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              <div className="spl" style={{padding:"20px 14px",borderRadius:14,background:C.redBg,border:"1.5px solid #fecaca",textAlign:"center"}}>
                <div style={{fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:1.5,color:C.red,marginBottom:10}}>Without Strategy</div>
                <div style={{fontSize:32,fontWeight:800,color:C.red}}>$0</div>
                <div style={{fontSize:11,color:C.textMuted,marginTop:6,lineHeight:1.4}}>Losses suspended<br/>(passive)</div>
              </div>
              <div className="spl d4" style={{padding:"20px 14px",borderRadius:14,background:C.greenBg,border:`1.5px solid ${C.greenBorder}`,textAlign:"center"}}>
                <div style={{fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:1.5,color:C.green,marginBottom:10}}>With Advisory Strategy</div>
                <div style={{fontSize:32,fontWeight:800,color:C.greenDark}}><AN value={hHi} delay={600}/></div>
                <div style={{fontSize:11,color:C.textMuted,marginTop:6,lineHeight:1.4}}>STR loophole<br/>implemented</div>
              </div>
            </div>
          )}
          {/* Spouse REPs */}
          {(hasSR||hasSP)&&(
            <div className="sph fiu d3" style={{margin:"16px 0 0"}}>
              <div style={{position:"relative",zIndex:1}}>
                <div style={{fontSize:12,fontWeight:700,textTransform:"uppercase",letterSpacing:1.2,color:"#92400e",marginBottom:8}}>💡 Key Opportunity for Your Household</div>
                <div style={{fontSize:16,fontWeight:700,color:C.navy,marginBottom:6,lineHeight:1.4}}>
                  {hasSR?"Your spouse qualifies for Real Estate Professional Status":"Your spouse may be the key to unlocking all rental losses"}
                </div>
                <div style={{fontSize:14,color:"#78350f",lineHeight:1.6}}>
                  {hasSR?"Because your spouse meets the REPs hours test, ALL rental losses across your portfolio become non-passive — directly offsetting your W-2 income."
                    :"A non-working or part-time spouse who dedicates 750+ hours to real estate can qualify for REPs on behalf of your household — converting ALL passive rental losses to non-passive."}
                </div>
              </div>
            </div>
          )}
          {/* Strategies */}
          <div style={{margin:"22px 0 0"}}>
            <h3 className="fiu" style={{margin:"0 0 12px",fontSize:16,fontWeight:700,color:C.navy}}>Strategy Breakdown</h3>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {res.st.filter(s=>s.st!=="spouse-potential"||!hasSR).map((s,i)=>{
                const isG=s.st==="unlocked",isL=s.st==="locked"||s.st==="passive",isP=s.st==="potential"||s.st==="spouse-potential",isR=s.st==="review",isW=s.st==="warning";
                const icon=isG?"✓":isL?"🔒":isP?"⚡":isR?"🔍":isW?"⚠️":"⏸";
                const bg=isG?C.greenBg:isP?C.orangeBg:isW?"#fef2f2":C.grayBg;
                return(
                  <div key={i} className={`sc${isG?" ul":""} fiu d${Math.min(i+2,10)}`} style={{opacity:isL?.65:1,borderColor:isW?"#fecaca":undefined}}>
                    <div style={{display:"flex",alignItems:"flex-start",gap:12}}>
                      <div style={{width:30,height:30,borderRadius:8,flexShrink:0,background:bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,marginTop:1}}>{icon}</div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:15,fontWeight:700,color:isW?C.red:C.navy,marginBottom:3}}>{s.nm}</div>
                        <div style={{fontSize:13,color:C.textMuted,lineHeight:1.55,marginBottom:(s.lo>0||s.lk||s.note)?8:0}}>{s.ds}</div>
                        {s.lo>0&&(<span style={{display:"inline-block",padding:"5px 14px",borderRadius:8,background:isG?C.greenBg:C.blueLight,fontSize:14,fontWeight:700,color:isG?C.greenDark:C.blue}}>
                          {fmt(s.lo)} – {fmt(s.hi)}{s.y1?" (Year 1)":s.og?" /year":" /year"}</span>)}
                        {s.lk&&<div style={{fontSize:12,color:isW?C.red:C.orange,fontStyle:"italic",marginTop:s.lo>0?6:0}}>{s.lk}</div>}
                        {s.note&&<div style={{fontSize:12,color:C.textLight,fontStyle:"italic"}}>{s.note}</div>}
                      </div>
                    </div>
                  </div>);})}
            </div>
          </div>
          {/* Tier */}
          <div className="fiu d8" style={{margin:"22px 0 0",padding:"24px 20px",borderRadius:16,background:C.white,border:`2px solid ${C.blue}`,position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:0,right:0,padding:"6px 14px",background:C.blue,color:"#fff",fontSize:10,fontWeight:700,letterSpacing:1,textTransform:"uppercase",borderRadius:"0 0 0 12px"}}>Recommended</div>
            <div style={{fontSize:20,fontWeight:800,color:C.navy,marginBottom:4,marginTop:8}}>{ti.nm}</div>
            <div style={{fontSize:13,color:C.textMuted,marginBottom:14,lineHeight:1.5}}>{ti.d}</div>
            <div style={{display:"flex",alignItems:"baseline",gap:6,flexWrap:"wrap"}}>
              <span style={{fontSize:30,fontWeight:800,color:C.navy}}>{ti.pr}</span>
              <span style={{fontSize:13,color:C.textMuted}}>Year 1</span>
              <span style={{fontSize:13,color:C.textLight}}>· then {ti.ren}</span>
            </div>
          </div>
          {/* CTAs */}
          <div className="fiu d9" style={{margin:"20px 0 0",display:"flex",flexDirection:"column",gap:10}}>
            <a href="https://calendly.com/aiolacpa" target="_blank" rel="noopener noreferrer" className="cp" style={{textAlign:"center",textDecoration:"none",display:"block"}}>
              {res.urg==="critical"||res.urg==="high"?"Book a Pre-Purchase Strategy Call →":res.passOnly?"Book a Portfolio Strategy Call →":"Book My Free Strategy Call →"}
            </a>
            <button className="cs">Email me my full results</button>
          </div>
          {/* Explainer */}
          <div className="fi d10" style={{margin:"20px 0 0"}}>
            <button onClick={()=>setExp(!exp)} style={{width:"100%",padding:"16px 18px",borderRadius:14,border:`1px solid ${C.gray}`,background:C.white,cursor:"pointer",...F,fontSize:15,fontWeight:600,color:C.navy,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <span>Why does this matter?</span>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{transform:exp?"rotate(180deg)":"none",transition:"transform .25s"}}><path d="M3 5L7 9L11 5" stroke={C.textMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
            {exp&&(<div className="fiu" style={{padding:"16px 18px",background:C.white,borderRadius:"0 0 14px 14px",border:`1px solid ${C.gray}`,borderTopColor:"transparent",marginTop:-1,fontSize:14,color:C.textMuted,lineHeight:1.7}}>
              The IRS treats most rental income and losses as "passive" — meaning you can't use those losses to reduce your W-2 income. The <strong>STR Tax Strategy</strong> and <strong>Real Estate Professional Status</strong> are two IRS-recognized ways to change that. The STR strategy requires just 100 hours per property per year. REP status requires 750+ hours annually. Getting this right is the difference between a <strong>$0 deduction</strong> and a <strong>$60,000+ reduction</strong> in your tax bill. Beyond passive activity rules, proper <strong>entity structuring</strong> protects your assets and can save thousands in unnecessary compliance costs.
            </div>)}
          </div>
          {/* Disclaimer */}
          <div className="fi d10" style={{margin:"20px 0 0",padding:"18px",borderRadius:14,background:C.bluePale,border:`1px solid ${C.blueLight}`}}>
            <div style={{fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:1.5,color:C.blue,marginBottom:6}}>Important Disclaimer</div>
            <p style={{margin:0,fontSize:12,color:C.textMuted,lineHeight:1.6}}>
              This estimate is for illustrative purposes only and is based on general federal tax law as of 2025. It does not constitute tax advice or establish a client relationship with Aiola CPA, PLLC. Actual savings depend on your complete financial picture, documentation, compliance with IRS requirements, and full implementation. Consult a qualified CPA before taking action. Federal only — no state tax impact.
            </p>
          </div>
          <div style={{textAlign:"center",margin:"28px 0 12px",fontSize:12,color:C.textLight}}>
            © {new Date().getFullYear()} Aiola CPA, PLLC · <a href="https://www.aiolacpa.com" target="_blank" rel="noopener noreferrer" style={{color:C.blue,textDecoration:"none"}}>aiolacpa.com</a>
          </div>
        </div>
      </div>
    );
  }
  return null;
}
