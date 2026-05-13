import { useState, useEffect, useRef } from "react";

// ── helpers ──────────────────────────────────────────────────────────────────
const now = () => new Date();
const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN");
const fmtTime = (d) => new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
const fmtDateTime = (d) => `${fmtDate(d)} ${fmtTime(d)}`;
const uid = () => Math.random().toString(36).slice(2, 8).toUpperCase();

// ── initial data ──────────────────────────────────────────────────────────────
const DEMO_PATIENTS = [
  { id: "P001", name: "Ramesh Kumar", age: 45, sex: "Male", bloodGroup: "B+", mrd: "MRD-20045", diagnosis: "Acute Leukemia", ward: "7B", bed: "12", admissionDate: "2025-05-01", doa: "01-May-2025" },
  { id: "P002", name: "Sunita Sharma", age: 32, sex: "Female", bloodGroup: "O+", mrd: "MRD-20112", diagnosis: "ITP", ward: "6A", bed: "03", admissionDate: "2025-05-08", doa: "08-May-2025" },
  { id: "P003", name: "Arvind Singh", age: 58, sex: "Male", bloodGroup: "A-", mrd: "MRD-19998", diagnosis: "Aplastic Anemia", ward: "7B", bed: "07", admissionDate: "2025-05-10", doa: "10-May-2025" },
];

const COIN_PACKS = [
  { id: "starter", label: "Starter", coins: 50, price: 50, color: "#4ade80" },
  { id: "basic", label: "Basic", coins: 150, price: 140, color: "#60a5fa" },
  { id: "pro", label: "Pro", coins: 500, price: 450, color: "#f59e0b" },
  { id: "premium", label: "Premium", coins: 1000, price: 850, color: "#a78bfa" },
  { id: "unlimited", label: "Enterprise", coins: 5000, price: 3999, color: "#f472b6" },
];

const INVESTIGATIONS = [
  { id: "CBC", label: "CBC (Complete Blood Count)", form: "F", cost: 1 },
  { id: "CBC_PS", label: "CBC with Peripheral Smear", form: "G", cost: 1 },
  { id: "LKS", label: "LKS / Ca / Mg / Po4 / Uric Acid / T.Protein / LDH", form: "E", cost: 1 },
  { id: "IRON", label: "Iron Profile (Serum Iron, TIBC, Ferritin, B12, Folates)", form: "H", cost: 1 },
  { id: "COAG", label: "Coagulation Profile (PT, APTT, TT, INR)", form: "I", cost: 1 },
];

const BLOOD_DEMANDS = [
  { id: "PRBC", label: "PRBC (Packed Red Blood Cells)", form: "C", cost: 3 },
  { id: "PRP", label: "PRP (Platelet Rich Plasma)", form: "A", cost: 3 },
  { id: "SDAP", label: "SDAP (Single Donor Apheresis Platelets)", form: "B", cost: 3 },
  { id: "FFP", label: "FFP (Fresh Frozen Plasma)", form: "D", cost: 3 },
];

// ── print form builders ───────────────────────────────────────────────────────
function fillForm(template, patient, user, extra = {}) {
  const d = now();
  return template
    .replace(/\[1\]/g, patient.name)
    .replace(/\[2\]/g, patient.age)
    .replace(/\[3\]/g, patient.sex)
    .replace(/\[4\]/g, patient.diagnosis)
    .replace(/\[5\]/g, patient.mrd)
    .replace(/\[6\]/g, fmtDate(d))
    .replace(/\[7\]/g, fmtTime(d))
    .replace(/\[8\]/g, patient.ward)
    .replace(/\[9\]/g, user.unitHead || user.name)
    .replace(/\[10\]/g, patient.bloodGroup)
    .replace(/\[11\]/g, patient.doa || fmtDate(patient.admissionDate))
    .replace(/\[12\]/g, user.name)
    .replace(/\[EXTRA\]/g, extra.label || "");
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ toasts }) {
  return (
    <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, display: "flex", flexDirection: "column", gap: 8 }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          background: t.type === "error" ? "#ef4444" : t.type === "warn" ? "#f59e0b" : "#22c55e",
          color: "#fff", padding: "12px 20px", borderRadius: 10, fontFamily: "inherit",
          fontSize: 14, fontWeight: 600, boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
          animation: "slideIn 0.3s ease", minWidth: 260
        }}>
          {t.msg}
        </div>
      ))}
    </div>
  );
}

// ── Print Window ──────────────────────────────────────────────────────────────
function printHTML(html, title) {
  const w = window.open("", "_blank", "width=900,height=700");
  w.document.write(`<!DOCTYPE html><html><head><title>${title}</title>
  <style>
    body{font-family:'Times New Roman',serif;margin:0;padding:20px;background:#fff;color:#000}
    @media print{body{margin:0}}
    .form-page{max-width:800px;margin:0 auto;border:1px solid #000;padding:20px;margin-bottom:30px}
    .header{text-align:center;margin-bottom:15px}
    .header h2{margin:2px 0;font-size:16px}
    .header h3{margin:2px 0;font-size:13px}
    .logo-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
    .field-row{display:flex;gap:15px;margin:6px 0;align-items:flex-end}
    .field{border-bottom:1px solid #000;flex:1;min-height:22px;padding:2px 4px;font-size:14px}
    .field-label{font-size:12px;font-weight:bold;white-space:nowrap}
    .box{border:1px solid #000;padding:10px;margin:8px 0}
    .box-title{font-weight:bold;font-size:13px;margin-bottom:6px}
    .checkbox-row{display:flex;gap:20px;font-size:13px;margin:4px 0}
    table{width:100%;border-collapse:collapse;margin:8px 0;font-size:12px}
    td,th{border:1px solid #000;padding:4px 6px}
    .sign-row{display:flex;justify-content:space-between;margin-top:20px}
    .sign-block{text-align:center;min-width:200px}
    .sign-line{border-top:1px solid #000;margin-top:30px}
    .mandatory{font-size:10px;color:#000}
    .highlight{background:#ffe;font-weight:bold}
    .demand-type{border:1px solid #000;display:inline-block;padding:2px 8px;margin:2px;font-size:12px;cursor:default}
    .selected-demand{border:2px solid #000;border-radius:50%;font-weight:bold}
    .annexure{float:right;font-weight:bold}
    .form-no{float:right;clear:both;font-size:12px}
  </style>
  </head><body onload="window.print()">${html}</body></html>`);
  w.document.close();
}

// ── Form Templates ─────────────────────────────────────────────────────────────
function buildInvestigationForm(patient, user, type) {
  const d = now();
  const date = fmtDate(d);
  const time = fmtTime(d);

  if (type === "E") { // LKS
    return `<div class="form-page">
      <div class="header">
        <h2>BIOCHEMISTRY LABORATORY INVESTIGATION FORM</h2>
        <h3>भारत सरकार / Government of India</h3>
        <h3>क्लीनीकल बायोकेमिस्ट्री यूनिट एवं एन.ई.बी., बायोकेमिस्ट्री लैब / CLINICAL BIOCHEMISTRY Unit & NEB, Biochemistry Lab</h3>
        <h3>बायोकेमिस्ट्री डिपार्टमेंट / Department of BIOCHEMISTRY</h3>
        <h3>वी.एम.एम.सी. एवं सफदरजंग अस्पताल, नई दिल्ली / V.M.M.C. & Safdarjung Hospital, New Delhi</h3>
      </div>
      <p><strong>Patient details:</strong></p>
      <div class="field-row">
        <span class="field-label">NAME</span>
        <span class="field highlight">${patient.name}</span>
        <span class="field-label">OPD/WARD</span>
        <span class="field highlight">${patient.ward}</span>
        <span style="font-size:10px">(Mandatory to fill)</span>
      </div>
      <div class="field-row">
        <span class="field-label">AGE</span><span class="field highlight">${patient.age}</span>
        <span class="field-label">SEX</span><span class="field highlight">${patient.sex}</span>
        <span class="field-label">DATE</span><span class="field highlight">${date}</span>
        <span class="field-label">MRD No.</span><span class="field highlight">${patient.mrd}</span>
        <span style="font-size:10px">(Mandatory to fill)</span>
      </div>
      <div class="box">
        <div class="field-label">DIAGNOSIS</div>
        <div class="field highlight" style="min-height:40px">${patient.diagnosis}</div>
        <div style="text-align:right;font-size:10px">(Mandatory to fill)</div>
      </div>
      <div class="box">
        <div class="box-title">INVESTIGATIONS REQUIRED</div>
        <div style="font-size:15px;padding:10px">LKS / Ca / Mg / Po4 / Uric acid / T. Protein / LDH</div>
        <div style="min-height:200px"></div>
      </div>
      <div class="sign-row">
        <div></div>
        <div class="sign-block">
          <div class="sign-line"></div>
          <div><strong>STAMP &amp; SIGNATURE OF DOCTOR</strong> <span class="mandatory">(Mandatory to fill)</span></div>
        </div>
      </div>
    </div>`;
  }

  if (type === "F" || type === "G" || type === "I") { // CBC, CBC+PS, Coag
    const cbcChecked = type === "F" ? "☑" : "☐";
    const psChecked = type === "G" ? "☑" : "☐";
    const ptChecked = type === "I" ? "☑" : "☐";
    const apttChecked = type === "I" ? "☑" : "☐";
    const inrChecked = type === "I" ? "☑" : "☐";
    return `<div class="form-page">
      <div class="header">
        <h2>Hematology Lab. Department of Hematology Safdarjung Hospital, New Delhi-110029</h2>
        <h2>TEST REQUISITION FORM</h2>
      </div>
      <div class="field-row">
        <span class="field-label">Name</span><span class="field highlight">${patient.name}</span>
        <span class="field-label">Age/gender</span><span class="field highlight">${patient.age} / ${patient.sex}</span>
        <span class="field-label">Date</span><span class="field highlight">${date}</span>
      </div>
      <div class="field-row">
        <span class="field-label">H. No.</span><span class="field highlight">${patient.mrd}</span>
        <span class="field-label">OPD/Ward/Bed No.</span><span class="field highlight">${patient.ward} / ${patient.bed || "-"}</span>
      </div>
      <div class="field-row">
        <span class="field-label">Clinical Details</span><span class="field highlight">${patient.diagnosis}</span>
      </div>
      <div class="field-row">
        <span class="field-label">H/O BT</span><span class="field"></span>
        <span class="field-label">FIRST</span><span class="field"></span>
        <span class="field-label">LAST</span><span class="field"></span>
        <span class="field-label">Iron &amp; other Drug details</span><span class="field"></span>
      </div>
      <table>
        <tr>
          <td style="vertical-align:top;width:33%">
            <strong>1. HEMOGRAM</strong><br>
            ${cbcChecked} CBC<br>${psChecked} PBF<br>☐ Reticulocyte count<br>☐ ESR
          </td>
          <td style="vertical-align:top;width:33%">
            <strong>4. COAGULATION / BLEEDING SCREEN</strong><br>
            ☐ BT CT CRT<br>${ptChecked} PT<br>${apttChecked} APTT<br>☐ TT<br>☐ FIBRINOGEN<br>☐ D dimers<br>${inrChecked} INR
          </td>
          <td style="vertical-align:top;width:33%">
            <strong>8. FLOWCYTOMETRY PB, BMA, CSF DIAGNOSIS</strong><br>
            ☐ Acute leukemia<br>☐ CLPD<br>☐ PNH
          </td>
        </tr>
        <tr>
          <td style="vertical-align:top">
            <strong>2. SUBSTRATE LEVELS</strong><br>
            ☐ SERUM IRON<br>☐ TIBC<br>☐ SERUM FERRITIN<br>☐ SERUM B12<br>☐ SERUM FOLATES
          </td>
          <td style="vertical-align:top">
            <strong>FACTOR ASSAY</strong><br>☐ FACTOR VIII<br>☐ FACTOR IX<br>☐ OTHERS<br><br>
            <strong>ANTI Xa assay</strong><br>☐ LMWH<br>☐ UFH
          </td>
          <td style="vertical-align:top">
            <strong>9. MOLECULAR STUDIES</strong><br>☐ BRAF<br>☐ MPN work up<br>☐ BCR ABL<br>☐ JAK 2.V617F
          </td>
        </tr>
        <tr>
          <td style="vertical-align:top">
            <strong>3. HEMOLYTIC WORK UP</strong><br>☐ Hb HPLC<br>☐ G6PD<br>☐ OSMOTIC FRAGILITY
          </td>
          <td style="vertical-align:top">
            <strong>THROMBO PHILLIA work up</strong><br>☐ PROTIN C<br>☐ PROTEIN S<br>☐ ANTITHROMBIN
          </td>
          <td style="vertical-align:top">
            <strong>10. MYELOMA work up</strong><br>☐ Serum protein electrophoresis<br>☐ Immunoglobulins
          </td>
        </tr>
      </table>
      <div style="text-align:right"><strong>Faculty/specialist Stamp is mandatory</strong></div>
      <table>
        <tr><td>Collected/Received by</td><td>Date &amp; Time of sample collection/Reception</td></tr>
        <tr><td>Accepted</td><td>Sample rejected (reason)</td></tr>
      </table>
      <div style="font-size:11px">For critical alerts kindly provide contact number and name of contact person.</div>
    </div>`;
  }

  if (type === "H") { // Iron Profile
    return `<div class="form-page">
      <div class="header">
        <h2>Hematology Lab. Department of Hematology Safdarjung Hospital, New Delhi-110029</h2>
        <h2>TEST REQUISITION FORM</h2>
      </div>
      <div class="field-row">
        <span class="field-label">Name</span><span class="field highlight">${patient.name}</span>
        <span class="field-label">Age/gender</span><span class="field highlight">${patient.age} / ${patient.sex}</span>
        <span class="field-label">Date</span><span class="field highlight">${date}</span>
      </div>
      <div class="field-row">
        <span class="field-label">H. No.</span><span class="field highlight">${patient.mrd}</span>
        <span class="field-label">OPD/Ward/Bed No.</span><span class="field highlight">${patient.ward}</span>
      </div>
      <div class="field-row">
        <span class="field-label">Clinical Details</span><span class="field highlight">${patient.diagnosis}</span>
      </div>
      <table>
        <tr>
          <td style="vertical-align:top;width:33%">
            <strong>1. HEMOGRAM</strong><br>☐ CBC<br>☐ PBF<br>☐ Reticulocyte count<br>☐ ESR
          </td>
          <td style="vertical-align:top;width:33%">
            <strong>2. SUBSTRATE LEVELS — SERUM IRON</strong><br>
            ☑ TIBC<br>☑ SERUM FERRITIN<br>☑ SERUM B12<br>☑ SERUM FOLATES
          </td>
          <td style="vertical-align:top;width:33%">
            <strong>3. HEMOLYTIC WORK UP</strong><br>☐ Hb HPLC<br>☐ G6PD
          </td>
        </tr>
      </table>
      <div style="text-align:right"><strong>Faculty/specialist Stamp is mandatory</strong></div>
      <table>
        <tr><td>Collected/Received by</td><td>Date &amp; Time of sample collection/Reception</td></tr>
        <tr><td>Accepted</td><td>Sample rejected (reason)</td></tr>
      </table>
    </div>`;
  }

  return `<div class="form-page"><p>Form ${type} – Patient: ${patient.name}</p></div>`;
}

function buildBloodDemandForm(patient, user, type) {
  const d = now();
  const date = fmtDate(d);
  const time = fmtTime(d);

  // Per actual PDF forms:
  // PRP  → "KINDLY ISSUE 6 PRP Against Life Saving."   isLifeSaving=true
  // SDAP → "KINDLY ISSUE 1 SDAP Against Donor card."   isDonorCard=true
  // FFP  → "KINDLY ISSUE FFP Against ___________"      blank line
  // PRBC → "KINDLY ISSUE 2 PRBC Against ___________"   blank line
  const unitNotes  = { PRBC: "2 PRBC", PRP: "6 PRP", SDAP: "1 SDAP", FFP: "FFP" };
  const isLifeSaving = type === "PRP";
  const isDonorCard  = type === "SDAP";

  // Header line exactly as on the real forms
  const kindlyIssueText = (() => {
    if (type === "PRP")  return `KINDLY ISSUE 6 PRP Against Life Saving.`;
    if (type === "SDAP") return `KINDLY ISSUE 1 SDAP Against Donor card.`;
    if (type === "FFP")  return `KINDLY ISSUE &nbsp;&nbsp;FFP Against &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;`;
    if (type === "PRBC") return `KINDLY ISSUE 2 PRBC Against &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;`;
    return `KINDLY ISSUE ${unitNotes[type]} Against ___________`;
  })();

  // The "Against ___" line for FFP/PRBC needs an underline blank
  const kindlyIssueLine = (type === "FFP" || type === "PRBC")
    ? `KINDLY ISSUE &nbsp;<strong>${unitNotes[type]}</strong>&nbsp; Against <span style="display:inline-block;border-bottom:1px solid #000;width:200px;vertical-align:bottom">&nbsp;</span>`
    : `KINDLY ISSUE &nbsp;<strong>${unitNotes[type]}</strong>&nbsp; Against <strong>${isDonorCard ? "Donor card." : "Life Saving."}</strong>`;

  const demandPage = `<div class="form-page">
    <div style="text-align:center;font-weight:bold;font-size:15px;margin-bottom:14px;font-style:italic">
      ${kindlyIssueLine}
    </div>
    <div class="logo-row">
      <div style="width:64px;height:64px;border:2px solid #000;display:flex;align-items:center;justify-content:center;font-size:9px;text-align:center;padding:4px">HOSPITAL<br>LOGO</div>
      <div style="text-align:center;flex:1;line-height:1.6">
        <div style="font-size:13px">सफदरजंग अस्पताल, नई दिल्ली</div>
        <div style="font-size:14px;font-weight:bold">SAFDARJUNG HOSPITAL, NEW DELHI</div>
        <div style="font-size:13px">रक्त कोष विभाग</div>
        <div style="font-size:14px;font-weight:bold">BLOOD BANK DEPARTMENT</div>
        <div style="font-size:12px">संचारण के लिए रक्त और रक्त घटक</div>
      </div>
      <div style="text-align:right;font-size:12px;white-space:nowrap">
        <div><strong>Annexure G</strong></div>
        <div style="margin-top:8px">Form No. S.J.H.- 471</div>
      </div>
    </div>
    <div style="font-size:12px;margin:6px 0"><strong>DEMAND FORM:</strong> Whole Blood/Packed RBC/Platelet Conc. /PRP/Fresh Frozen Plasma/Single Donor Plateletpheresis.</div>
    <div style="font-size:12px;margin:5px 0">सेवा में, To,</div>
    <div style="font-size:12px;margin:2px 0">मुख्य चिकित्सा अधिकारी प्रभारी</div>
    <div style="font-size:12px;margin:2px 0 6px">The OIC/CMO Blood Bank</div>
    <div class="field-row" style="align-items:center">
      <span class="field-label" style="white-space:nowrap">मांग प्रकार :</span>
      <span class="demand-type">तुरंत<br>Immediate</span>
      <span class="demand-type selected-demand" style="text-decoration:line-through;color:#aaa;background:#fff;color:#000">तुरंत</span>
      <span class="demand-type selected-demand">Urgent</span>
      <span class="demand-type">सामान्य<br>Routine</span>
      <span class="field-label" style="white-space:nowrap;margin-left:10px">रक्त का न्यादर्श लेने वाले डाक्टर का नाम</span>
    </div>
    <div style="font-size:12px;margin:4px 0">
      <strong>Demand Type:</strong> &nbsp; Immediate &nbsp;
      <span style="border:2px solid #000;padding:2px 8px;font-weight:bold">Urgent</span>
      &nbsp; Routine &nbsp;&nbsp;&nbsp;&nbsp;
      Blood Sample Drawn By: Dr. <span style="display:inline-block;border-bottom:1px solid #000;min-width:180px;vertical-align:bottom">&nbsp;${user.name}&nbsp;</span>
      &nbsp;Sign &amp; Stamp............
    </div>
    <div style="font-size:12px;margin:5px 0">
      <span style="font-size:11px">दिनांक (जब प्रपत्र भेजा गया)</span>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
      <span style="font-size:11px">प्रार्थना–पत्र का समय</span>
    </div>
    <div style="font-size:12px;margin:3px 0">
      Date (on which demand form sent)......<strong>${date}</strong>..............................Time of request...........<strong>${time}</strong>...............MRD......<strong>${patient.mrd}</strong>......................
    </div>
    <div style="font-size:12px;margin:3px 0">
      <span style="font-size:11px">दिनांक</span>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
      <span style="font-size:11px">अपेक्षित बोतलों की सं</span>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
      <span style="font-size:11px">वार्ड/शय्यागार में</span>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
      <span style="font-size:11px">चिकित्सा अधिकारी प्रभारी</span>
    </div>
    <div style="font-size:12px;margin:3px 0">
      Date of Requirement......<strong>${date}</strong>...............No. of Units required......<strong>${unitNotes[type]}</strong>......In wards/OT..........<strong>${patient.ward}</strong>..........Unit Head: <strong>${user.unitHead || user.name}</strong>
    </div>
    <div class="box" style="margin:8px 0">
      <div style="font-size:12px;margin-bottom:4px">
        <span style="font-size:11px">रोगी का नाम &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; आयु &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; लिगं &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; वार्ड सं. &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; शय्या सं.</span>
      </div>
      <div style="font-size:12px;margin-bottom:6px">
        Patient's Name:.....<strong>${patient.name}</strong>.....................................Age:......<strong>${patient.age}</strong>......Sex:...<strong>${patient.sex}</strong>...DOA........<strong>${patient.doa || fmtDate(patient.admissionDate)}</strong>............Ward............<strong>${patient.ward}</strong>............Bed..........<strong>${patient.bed || "-"}</strong>..........Hb.........BP................
      </div>
      <div style="font-size:11px;margin-bottom:3px">निदान तथा संक्षिप शयनिक ब्यौरा</div>
      <div style="font-size:12px">
        Diagnosis &amp; brief clinical details......................................................................<strong>${patient.diagnosis}</strong>..............................................................................................................
      </div>
    </div>
    <div class="box" style="margin:8px 0">
      <div style="font-size:11px;margin-bottom:4px">पूर्व रक्त संचारण का इतिहास</div>
      <div style="font-size:12px;margin-bottom:4px">History of Previous BT (with ABO, Rh &amp; Bag No.)..................................................................................................................................................................................<strong>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</strong></div>
      <div style="font-size:12px;margin-bottom:4px">When given.......................................................................................Quantity.......................................Any Reactions.............................................</div>
      <div style="font-size:11px;margin-bottom:3px">महिला रोगियों के लिए &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; शोणपक रोग सहित नवजात बच्चों की संख्या (यदि कोई है)</div>
      <div style="font-size:12px">For Female Patients: ANC blood group (if known).....................GPAL...........................................No. of children with HDN (if any)...................................</div>
    </div>
    <div style="font-size:11px;margin:6px 0;line-height:1.5">{CERTIFIED THAT I HAVE READ THE INSTRUCTION GIVEN &amp; TAKEN CONSENT FOR BLODD TRANSFUSION FROM THE PATIENT/RELATIVE}<br>
    प्रमाणित किया जाता है कि मैंने भाग पर दिये गए अनुदेशों को पढ़ लिया है और रोगी / रोगी की देखभाल करने वाले रक्त आधान की सहमति ली गई हैं</div>
    <div class="sign-row" style="margin-top:16px">
      <div style="font-size:12px">
        <div style="font-size:11px">दिनांक</div>
        <div>Date:......<strong>${date}</strong>.................</div>
      </div>
      <div class="sign-block">
        <div class="sign-line"></div>
        <div style="font-size:12px"><strong>FULL NAME &amp; SIGNATURE OF DOCTOR (WITH STAMP)</strong></div>
      </div>
    </div>
    <div class="box" style="margin-top:14px">
      <div style="text-align:center;font-size:13px;margin-bottom:6px"><strong>(SPACE FOR BLOOD BANK OFFICIALS ONLY)</strong></div>
      <div style="font-size:12px;margin-bottom:6px">Patients ABO, Rh....................................Grouped By................................Date &amp; Time.........................................SPECIMEN No................................</div>
      <table>
        <tr>
          <th>X Matched<br>Bag No.</th>
          <th>ABO<br>Rh</th>
          <th>COMPONENT<br>TYPE.</th>
          <th>TTI-Report<br>Bag No. &amp; Sign</th>
          <th>Issued Bag<br>No</th>
          <th>Issued<br>ABO Rh</th>
          <th>Time of<br>Issue</th>
          <th>Issued by</th>
          <th>Issued Sl.<br>No.</th>
        </tr>
        ${[1,2,3,4,5,6].map(() => `<tr><td style="height:22px">&nbsp;</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join("")}
      </table>
      <div style="font-size:12px;margin-top:4px">X Matched by/ S. No.</div>
    </div>
  </div>`;

  // Sanction Cum Receipt Slip — SJH-1 gets Annexure-I, SJH-12 gets Annexure-M
  const buildSlip = (slipLabel, annexure) => `
    <div style="border:1px solid #000;padding:14px;flex:1;font-family:'Times New Roman',serif;font-size:12px">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px">
        <div style="font-size:11px;line-height:1.5">
          सफदरजंग अस्पताल, नई दिल्ली<br>
          <strong>SAFDARJUNG HOSPITAL, NEW DELHI</strong><br>
          रक्त कोष विभाग<br>
          <strong>BLOOD BANK DEPARTMENT</strong>
        </div>
        <div style="text-align:right;font-size:11px">
          <strong>${slipLabel}</strong><br>
          ${annexure}
        </div>
      </div>
      <div style="text-align:center;margin:8px 0;font-size:13px"><strong><u>SANCTION CUM RECIEPT SLIP</u></strong></div>
      <div style="margin:3px 0">Patient's Name.....<strong>${patient.name}</strong>.....................................................................</div>
      <div style="margin:3px 0">Ward............<strong>${patient.ward}</strong>............ Bed.............................</div>
      <div style="margin:3px 0">Blood Group............<strong>${patient.bloodGroup}</strong>............... MRD.....<strong>${patient.mrd}</strong>.......................</div>
      <div style="margin:3px 0">Diagnosis..........<strong>${patient.diagnosis}</strong></div>
      <div style="margin:3px 0">.........................................................................................</div>
      <table style="width:100%;border-collapse:collapse;margin:8px 0">
        <tr>
          ${["WB", "PRBC", "PRP", "FFP", "SDAP"].map(t => {
            const isSelected = t === type;
            return `<td style="border:1px solid #000;padding:4px 6px;text-align:center;${isSelected ? "border:2px solid #000;font-weight:bold" : ""}">${t}</td>`;
          }).join("")}
        </tr>
      </table>
      <div style="margin:4px 0">No. of Units &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: &nbsp;<strong>${unitNotes[type]}</strong></div>
      <div style="margin:4px 0">Against Donor Card &nbsp;: &nbsp;<strong>${isDonorCard ? "✓" : ""}</strong></div>
      <div style="margin:4px 0">Against Life Saving &nbsp;: &nbsp;<strong>${isLifeSaving ? "✓" : ""}</strong></div>
      <div style="margin:4px 0">Date : <strong>${date}</strong></div>
      <div style="margin-top:36px;border-top:1px solid #000;text-align:center;padding-top:4px;font-size:11px">(Full Name of Doctor with Sign &amp; Stamp)</div>
      <div style="margin-top:10px;font-size:11px;font-style:italic">(SPACE FOR BLOOD BANK OFFICIALS USE ONLY)</div>
      <div style="font-size:11px;margin-top:6px">No. of Units sanctioned against Life Saving demand...............</div>
      <div style="font-size:11px;margin-top:4px">Due For.................................................................................................</div>
      <div style="margin-top:20px;display:flex;justify-content:space-between;font-size:11px">
        <span>Date:</span>
        <span>(Blood Bank Officials)</span>
      </div>
    </div>`;

  const slipPage = `<div class="form-page">
    <div style="display:flex;gap:16px">
      ${buildSlip("SJH-1", "Annexure-I")}
      ${buildSlip("SJH-12", "Annexure-M")}
    </div>
  </div>`;

  return demandPage + slipPage;
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [screen, setScreen] = useState("signin"); // signin | signup | dashboard | patient | wallet | recharge | admit
  const [authStep, setAuthStep] = useState(1); // 1=contact, 2=otp, 3=profile
  const [contact, setContact] = useState("");
  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [isNewUser, setIsNewUser] = useState(false);
  const [profileForm, setProfileForm] = useState({ prefix: "Dr.", name: "", department: "", unitHead: "", ward: "" });

  const [user, setUser] = useState(null);
  const [coins, setCoins] = useState(0);
  const [txns, setTxns] = useState([]);
  const [patients, setPatients] = useState(DEMO_PATIENTS);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const [modal, setModal] = useState(null); // null | "investigation" | "blood"
  const [selectedItems, setSelectedItems] = useState([]);
  const [toasts, setToasts] = useState([]);

  const [admitForm, setAdmitForm] = useState({ name: "", age: "", sex: "Male", bloodGroup: "", mrd: "", diagnosis: "", ward: "", bed: "", doa: "" });
  const [rechargeAmt, setRechargeAmt] = useState("");

  const addToast = (msg, type = "success") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  };

  const deductCoins = (amount, label) => {
    setCoins(c => c - amount);
    setTxns(t => [{ id: uid(), type: "debit", amount, label, date: now() }, ...t]);
  };
  const addCoins = (amount, label) => {
    setCoins(c => c + amount);
    setTxns(t => [{ id: uid(), type: "credit", amount, label, date: now() }, ...t]);
  };

  // ── Auth ──────────────────────────────────────────────────────────────────
  const handleSendOtp = () => {
    if (!contact.trim()) return addToast("Enter mobile or email", "error");
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    // Simulate: check if returning user (demo: "+919999" is known)
    setIsNewUser(contact !== "+919999999999" && contact !== "demo@hospital.in");
    setAuthStep(2);
    addToast(`OTP sent: ${code}`, "warn"); // show in demo
  };

  const handleVerifyOtp = () => {
    if (otp !== generatedOtp) return addToast("Invalid OTP", "error");
    if (isNewUser) {
      setAuthStep(3);
    } else {
      // Returning user
      const u = { prefix: "Dr.", name: "Demo Doctor", department: "Hematology", unitHead: "Prof. A.K. Sharma", ward: "7B", contact };
      setUser(u);
      setCoins(150);
      setTxns([{ id: uid(), type: "credit", amount: 100, label: "Welcome bonus", date: now() }]);
      setScreen("dashboard");
    }
  };

  const handleCompleteProfile = () => {
    if (!profileForm.name || !profileForm.department) return addToast("Fill required fields", "error");
    const u = { ...profileForm, contact };
    setUser(u);
    setCoins(100);
    setTxns([{ id: uid(), type: "credit", amount: 100, label: "Welcome bonus – new user", date: new Date() }]);
    addToast("Welcome! 100 free coins added 🎉");
    setScreen("dashboard");
  };

  // ── Print ─────────────────────────────────────────────────────────────────
  const handlePrint = () => {
    if (!selectedItems.length) return addToast("Select at least one item", "warn");
    const totalCost = selectedItems.reduce((s, i) => s + i.cost, 0);
    if (coins < totalCost) return addToast("Insufficient coins! Please recharge.", "error");

    selectedItems.forEach(item => {
      let html = "";
      if (modal === "investigation") {
        html = buildInvestigationForm(selectedPatient, user, item.form);
        printHTML(html, `${item.label} – ${selectedPatient.name}`);
      } else {
        html = buildBloodDemandForm(selectedPatient, user, item.id);
        printHTML(html, `Blood Demand (${item.id}) – ${selectedPatient.name}`);
      }
      deductCoins(item.cost, `${modal === "investigation" ? "Investigation" : "Blood Demand"}: ${item.label} – ${selectedPatient.name}`);
    });

    addToast(`Printed ${selectedItems.length} form(s). ${totalCost} coin(s) deducted.`);
    setModal(null);
    setSelectedItems([]);
  };

  const toggleItem = (item) => {
    setSelectedItems(s => s.find(x => x.id === item.id) ? s.filter(x => x.id !== item.id) : [...s, item]);
  };

  // ── Recharge ──────────────────────────────────────────────────────────────
  const handleManualRecharge = () => {
    const amt = parseInt(rechargeAmt);
    if (!amt || amt < 10) return addToast("Minimum recharge is ₹10", "error");
    addCoins(amt, `Manual recharge ₹${amt}`);
    addToast(`₹${amt} recharged → ${amt} coins added!`);
    setRechargeAmt("");
  };

  const handlePackRecharge = (pack) => {
    addCoins(pack.coins, `Pack: ${pack.label} (₹${pack.price})`);
    addToast(`${pack.coins} coins added via ${pack.label} pack!`);
  };

  // ── Admit Patient ─────────────────────────────────────────────────────────
  const handleAdmitPatient = () => {
    if (!admitForm.name || !admitForm.mrd) return addToast("Name and MRD are required", "error");
    const p = { ...admitForm, id: "P" + uid(), doa: admitForm.doa || fmtDate(now()) };
    setPatients(ps => [p, ...ps]);
    addToast(`Patient ${p.name} admitted successfully`);
    setAdmitForm({ name: "", age: "", sex: "Male", bloodGroup: "", mrd: "", diagnosis: "", ward: user?.ward || "", bed: "", doa: "" });
    setScreen("dashboard");
  };

  // ── Styles ────────────────────────────────────────────────────────────────
  const S = {
    app: { minHeight: "100vh", background: "#0a0f1a", color: "#e8eaf6", fontFamily: "'Georgia', serif" },
    card: { background: "rgba(255,255,255,0.05)", borderRadius: 16, padding: 24, border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(10px)" },
    input: { width: "100%", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 10, padding: "12px 16px", color: "#e8eaf6", fontSize: 15, outline: "none", fontFamily: "inherit", boxSizing: "border-box" },
    btn: (color = "#4f8ef7") => ({ background: color, color: "#fff", border: "none", borderRadius: 10, padding: "12px 24px", fontSize: 15, cursor: "pointer", fontFamily: "inherit", fontWeight: 600, transition: "opacity 0.2s" }),
    btnSm: (color = "#4f8ef7") => ({ background: color, color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 13, cursor: "pointer", fontFamily: "inherit", fontWeight: 600 }),
    label: { fontSize: 12, color: "#94a3b8", marginBottom: 4, display: "block" },
    nav: { background: "rgba(15,20,35,0.95)", borderBottom: "1px solid rgba(255,255,255,0.07)", padding: "0 24px", display: "flex", alignItems: "center", height: 60, position: "sticky", top: 0, zIndex: 100 },
    badge: (color) => ({ background: color, borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 700 }),
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // SCREENS
  // ═══════════════════════════════════════════════════════════════════════════

  if (screen === "signin" || screen === "signup") {
    return (
      <div style={{ ...S.app, display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <style>{`@keyframes slideIn{from{transform:translateX(30px);opacity:0}to{transform:translateX(0);opacity:1}}`}</style>
        <Toast toasts={toasts} />
        <div style={{ width: "100%", maxWidth: 420, padding: "0 20px" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>🏥</div>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: "#e8eaf6", letterSpacing: 1 }}>MedReq</h1>
            <p style={{ color: "#64748b", margin: "6px 0 0", fontSize: 14 }}>Safdarjung Hospital — Requisition Portal</p>
          </div>

          <div style={S.card}>
            {authStep === 1 && (
              <>
                <h2 style={{ margin: "0 0 20px", fontSize: 20 }}>Sign In / Register</h2>
                <label style={S.label}>Mobile Number or Email</label>
                <input style={S.input} placeholder="+91XXXXXXXXXX or email@hospital.in" value={contact} onChange={e => setContact(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSendOtp()} />
                <button style={{ ...S.btn(), marginTop: 16, width: "100%" }} onClick={handleSendOtp}>Send OTP →</button>
                <p style={{ fontSize: 11, color: "#475569", textAlign: "center", marginTop: 12 }}>Demo: use "+919999999999" as returning user</p>
              </>
            )}
            {authStep === 2 && (
              <>
                <h2 style={{ margin: "0 0 6px", fontSize: 20 }}>Verify OTP</h2>
                <p style={{ color: "#64748b", fontSize: 13, margin: "0 0 20px" }}>Sent to: {contact}</p>
                <label style={S.label}>Enter 6-digit OTP</label>
                <input style={{ ...S.input, letterSpacing: 8, textAlign: "center", fontSize: 22 }} maxLength={6} placeholder="------" value={otp} onChange={e => setOtp(e.target.value)} onKeyDown={e => e.key === "Enter" && handleVerifyOtp()} />
                <button style={{ ...S.btn(), marginTop: 16, width: "100%" }} onClick={handleVerifyOtp}>Verify →</button>
                <button style={{ ...S.btn("transparent"), marginTop: 8, width: "100%", color: "#64748b", border: "1px solid rgba(255,255,255,0.1)" }} onClick={() => setAuthStep(1)}>← Back</button>
              </>
            )}
            {authStep === 3 && (
              <>
                <h2 style={{ margin: "0 0 6px", fontSize: 20 }}>Complete Profile</h2>
                <p style={{ color: "#4ade80", fontSize: 13, margin: "0 0 20px" }}>🎁 You'll receive 100 free coins!</p>
                {[
                  { key: "prefix", label: "Prefix", type: "select", opts: ["Dr.", "Prof.", "Mr.", "Ms."] },
                  { key: "name", label: "Full Name *", placeholder: "Your name" },
                  { key: "department", label: "Department *", placeholder: "e.g. Hematology" },
                  { key: "unitHead", label: "Unit Head Name", placeholder: "e.g. Prof. A.K. Sharma" },
                  { key: "ward", label: "Ward / OPD", placeholder: "e.g. 7B" },
                ].map(f => (
                  <div key={f.key} style={{ marginBottom: 14 }}>
                    <label style={S.label}>{f.label}</label>
                    {f.type === "select"
                      ? <select style={S.input} value={profileForm[f.key]} onChange={e => setProfileForm(p => ({ ...p, [f.key]: e.target.value }))}>
                          {f.opts.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                      : <input style={S.input} placeholder={f.placeholder} value={profileForm[f.key]} onChange={e => setProfileForm(p => ({ ...p, [f.key]: e.target.value }))} />
                    }
                  </div>
                ))}
                <button style={{ ...S.btn("#22c55e"), width: "100%", marginTop: 4 }} onClick={handleCompleteProfile}>Create Account →</button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── NAV ────────────────────────────────────────────────────────────────────
  const Nav = () => (
    <div style={S.nav}>
      <span style={{ fontSize: 20, marginRight: 8 }}>🏥</span>
      <span style={{ fontWeight: 700, fontSize: 16, flex: 1 }}>MedReq</span>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        {["dashboard", "wallet", "recharge"].map(s => (
          <button key={s} onClick={() => setScreen(s)} style={{ ...S.btnSm(screen === s ? "#4f8ef7" : "transparent"), border: screen === s ? "none" : "1px solid rgba(255,255,255,0.12)", textTransform: "capitalize" }}>
            {s === "dashboard" ? "🏠 Home" : s === "wallet" ? "👛 Wallet" : "⚡ Recharge"}
          </button>
        ))}
        <div style={{ background: "rgba(255,215,0,0.15)", border: "1px solid rgba(255,215,0,0.3)", borderRadius: 20, padding: "6px 14px", fontSize: 14, fontWeight: 700, color: "#fbbf24" }}>
          🪙 {coins}
        </div>
        <button onClick={() => { setUser(null); setScreen("signin"); setAuthStep(1); setOtp(""); setContact(""); }} style={{ ...S.btnSm("#ef4444") }}>Logout</button>
      </div>
    </div>
  );

  // ── DASHBOARD ──────────────────────────────────────────────────────────────
  if (screen === "dashboard") {
    return (
      <div style={S.app}>
        <style>{`@keyframes slideIn{from{transform:translateX(30px);opacity:0}to{transform:translateX(0);opacity:1}}*{box-sizing:border-box}`}</style>
        <Nav />
        <Toast toasts={toasts} />
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 20px" }}>
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 22 }}>Welcome, {user.prefix} {user.name}</h2>
              <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: 13 }}>{user.department} · Ward {user.ward}</p>
            </div>
            <button style={S.btn("#22c55e")} onClick={() => setScreen("admit")}>+ Admit Patient</button>
          </div>

          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 28 }}>
            {[
              { label: "Total Patients", value: patients.length, icon: "👥", color: "#4f8ef7" },
              { label: "Coin Balance", value: coins, icon: "🪙", color: "#fbbf24" },
              { label: "Transactions", value: txns.length, icon: "📋", color: "#a78bfa" },
            ].map(s => (
              <div key={s.label} style={{ ...S.card, textAlign: "center" }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>{s.icon}</div>
                <div style={{ fontSize: 32, fontWeight: 700, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 13, color: "#94a3b8" }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Patient list */}
          <div style={S.card}>
            <h3 style={{ margin: "0 0 16px", fontSize: 16 }}>Patient List</h3>
            {patients.length === 0 && <p style={{ color: "#475569", textAlign: "center" }}>No patients admitted yet.</p>}
            {patients.map(p => (
              <div key={p.id} onClick={() => { setSelectedPatient(p); setScreen("patient"); }}
                style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 16px", borderRadius: 12, cursor: "pointer", marginBottom: 8, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", transition: "background 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(79,142,247,0.1)"}
                onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.03)"}
              >
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#1e3a5f", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                  {p.sex === "Female" ? "👩" : "👨"}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{p.name}</div>
                  <div style={{ color: "#64748b", fontSize: 12 }}>{p.diagnosis} · MRD: {p.mrd}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ ...S.badge("#1e3a5f"), color: "#93c5fd" }}>{p.bloodGroup}</div>
                  <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>Ward {p.ward} · Age {p.age}</div>
                </div>
                <span style={{ color: "#4f8ef7", fontSize: 18 }}>›</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── PATIENT DETAIL ─────────────────────────────────────────────────────────
  if (screen === "patient" && selectedPatient) {
    const p = selectedPatient;
    const lowBalance = coins < 10;
    return (
      <div style={S.app}>
        <style>{`@keyframes slideIn{from{transform:translateX(30px);opacity:0}to{transform:translateX(0);opacity:1}}*{box-sizing:border-box}`}</style>
        <Nav />
        <Toast toasts={toasts} />

        {/* Investigation Modal */}
        {modal === "investigation" && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ ...S.card, width: "100%", maxWidth: 500, maxHeight: "80vh", overflowY: "auto" }}>
              <h3 style={{ margin: "0 0 16px" }}>🧪 Select Investigations</h3>
              {INVESTIGATIONS.map(item => {
                const sel = selectedItems.find(x => x.id === item.id);
                return (
                  <div key={item.id} onClick={() => toggleItem(item)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 10, cursor: "pointer", marginBottom: 8, background: sel ? "rgba(79,142,247,0.15)" : "rgba(255,255,255,0.04)", border: `1px solid ${sel ? "#4f8ef7" : "rgba(255,255,255,0.08)"}` }}>
                    <span style={{ fontSize: 18 }}>{sel ? "☑" : "☐"}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{item.label}</div>
                    </div>
                    <span style={{ ...S.badge("#1e3a5f"), color: "#fbbf24" }}>🪙 {item.cost}</span>
                  </div>
                );
              })}
              <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 16, marginTop: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>Total: <strong style={{ color: "#fbbf24" }}>🪙 {selectedItems.reduce((s, i) => s + i.cost, 0)}</strong></div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button style={S.btnSm("#475569")} onClick={() => { setModal(null); setSelectedItems([]); }}>Cancel</button>
                  <button style={S.btnSm("#4f8ef7")} onClick={handlePrint}>🖨 Print Selected</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Blood Demand Modal */}
        {modal === "blood" && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ ...S.card, width: "100%", maxWidth: 500 }}>
              <h3 style={{ margin: "0 0 16px" }}>🩸 Select Blood Component</h3>
              {BLOOD_DEMANDS.map(item => {
                const sel = selectedItems.find(x => x.id === item.id);
                return (
                  <div key={item.id} onClick={() => toggleItem(item)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 10, cursor: "pointer", marginBottom: 8, background: sel ? "rgba(239,68,68,0.12)" : "rgba(255,255,255,0.04)", border: `1px solid ${sel ? "#ef4444" : "rgba(255,255,255,0.08)"}` }}>
                    <span style={{ fontSize: 18 }}>{sel ? "☑" : "☐"}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{item.label}</div>
                    </div>
                    <span style={{ ...S.badge("#3b0f0f"), color: "#fca5a5" }}>🪙 {item.cost}</span>
                  </div>
                );
              })}
              <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 16, marginTop: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>Total: <strong style={{ color: "#fbbf24" }}>🪙 {selectedItems.reduce((s, i) => s + i.cost, 0)}</strong></div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button style={S.btnSm("#475569")} onClick={() => { setModal(null); setSelectedItems([]); }}>Cancel</button>
                  <button style={S.btnSm("#ef4444")} onClick={handlePrint}>🖨 Print Selected</button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div style={{ maxWidth: 900, margin: "0 auto", padding: "24px 20px" }}>
          <button style={{ ...S.btnSm("#475569"), marginBottom: 20 }} onClick={() => setScreen("dashboard")}>← Back</button>

          {lowBalance && (
            <div style={{ background: "rgba(239,68,68,0.15)", border: "1px solid #ef4444", borderRadius: 12, padding: "12px 16px", marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>⚠️ Low balance: only <strong>{coins} coins</strong> remaining!</span>
              <button style={S.btnSm("#f59e0b")} onClick={() => setScreen("recharge")}>Recharge Now</button>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
            <div style={S.card}>
              <h3 style={{ margin: "0 0 16px", fontSize: 16, borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: 10 }}>Patient Information</h3>
              {[
                ["Name", p.name], ["Age", p.age], ["Sex", p.sex],
                ["Blood Group", p.bloodGroup], ["MRD No.", p.mrd],
                ["Diagnosis", p.diagnosis], ["Ward", p.ward],
                ["Bed", p.bed || "—"], ["DOA", p.doa || fmtDate(p.admissionDate)],
              ].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid rgba(255,255,255,0.04)", fontSize: 14 }}>
                  <span style={{ color: "#94a3b8" }}>{k}</span>
                  <span style={{ fontWeight: 600 }}>{v}</span>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ ...S.card, textAlign: "center" }}>
                <div style={{ fontSize: 40, marginBottom: 4 }}>🪙</div>
                <div style={{ fontSize: 36, fontWeight: 700, color: "#fbbf24" }}>{coins}</div>
                <div style={{ fontSize: 13, color: "#94a3b8" }}>Coin Balance</div>
              </div>
              <div style={S.card}>
                <h4 style={{ margin: "0 0 14px", fontSize: 14, color: "#94a3b8" }}>Generate Requisitions</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <button style={{ ...S.btn("#1d4ed8"), width: "100%", opacity: coins === 0 ? 0.4 : 1 }}
                    disabled={coins === 0}
                    onClick={() => { setModal("investigation"); setSelectedItems([]); }}>
                    🧪 Investigation Requisition
                  </button>
                  <button style={{ ...S.btn("#b91c1c"), width: "100%", opacity: coins < 3 ? 0.4 : 1 }}
                    disabled={coins < 3}
                    onClick={() => { setModal("blood"); setSelectedItems([]); }}>
                    🩸 Blood Demand Form
                  </button>
                  {coins === 0 && <p style={{ textAlign: "center", color: "#ef4444", fontSize: 12, margin: 0 }}>No coins — please recharge first</p>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── ADMIT PATIENT ──────────────────────────────────────────────────────────
  if (screen === "admit") {
    const fields = [
      { key: "name", label: "Patient Name *", placeholder: "Full name" },
      { key: "age", label: "Age *", placeholder: "e.g. 35" },
      { key: "sex", label: "Sex", type: "select", opts: ["Male", "Female", "Other"] },
      { key: "bloodGroup", label: "Blood Group", type: "select", opts: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] },
      { key: "mrd", label: "MRD Number *", placeholder: "e.g. MRD-XXXXX" },
      { key: "diagnosis", label: "Diagnosis", placeholder: "Primary diagnosis" },
      { key: "ward", label: "Ward/OPD", placeholder: "e.g. 7B" },
      { key: "bed", label: "Bed No.", placeholder: "e.g. 12" },
      { key: "doa", label: "Date of Admission", placeholder: "e.g. 13-May-2025" },
    ];
    return (
      <div style={S.app}>
        <Nav />
        <Toast toasts={toasts} />
        <div style={{ maxWidth: 600, margin: "0 auto", padding: "24px 20px" }}>
          <button style={{ ...S.btnSm("#475569"), marginBottom: 20 }} onClick={() => setScreen("dashboard")}>← Back</button>
          <div style={S.card}>
            <h2 style={{ margin: "0 0 20px" }}>Admit New Patient</h2>
            {fields.map(f => (
              <div key={f.key} style={{ marginBottom: 16 }}>
                <label style={S.label}>{f.label}</label>
                {f.type === "select"
                  ? <select style={S.input} value={admitForm[f.key]} onChange={e => setAdmitForm(p => ({ ...p, [f.key]: e.target.value }))}>
                      {f.opts.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  : <input style={S.input} placeholder={f.placeholder} value={admitForm[f.key]} onChange={e => setAdmitForm(p => ({ ...p, [f.key]: e.target.value }))} />
                }
              </div>
            ))}
            <button style={{ ...S.btn("#22c55e"), width: "100%", marginTop: 8 }} onClick={handleAdmitPatient}>Admit Patient</button>
          </div>
        </div>
      </div>
    );
  }

  // ── WALLET ─────────────────────────────────────────────────────────────────
  if (screen === "wallet") {
    return (
      <div style={S.app}>
        <Nav />
        <Toast toasts={toasts} />
        <div style={{ maxWidth: 700, margin: "0 auto", padding: "24px 20px" }}>
          <h2 style={{ margin: "0 0 20px" }}>👛 Wallet</h2>
          <div style={{ ...S.card, textAlign: "center", marginBottom: 24 }}>
            <div style={{ fontSize: 52, marginBottom: 4 }}>🪙</div>
            <div style={{ fontSize: 52, fontWeight: 700, color: "#fbbf24" }}>{coins}</div>
            <div style={{ color: "#94a3b8" }}>Available Coins</div>
            <button style={{ ...S.btn("#f59e0b"), marginTop: 16 }} onClick={() => setScreen("recharge")}>⚡ Recharge</button>
          </div>
          <div style={S.card}>
            <h3 style={{ margin: "0 0 16px", fontSize: 16 }}>Transaction History</h3>
            {txns.length === 0 && <p style={{ color: "#475569", textAlign: "center" }}>No transactions yet.</p>}
            {txns.map(t => (
              <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{t.label}</div>
                  <div style={{ fontSize: 11, color: "#475569" }}>{fmtDateTime(t.date)}</div>
                </div>
                <div style={{ fontWeight: 700, color: t.type === "credit" ? "#4ade80" : "#ef4444", fontSize: 16 }}>
                  {t.type === "credit" ? "+" : "−"}{t.amount} 🪙
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── RECHARGE ───────────────────────────────────────────────────────────────
  if (screen === "recharge") {
    return (
      <div style={S.app}>
        <Nav />
        <Toast toasts={toasts} />
        <div style={{ maxWidth: 700, margin: "0 auto", padding: "24px 20px" }}>
          <h2 style={{ margin: "0 0 20px" }}>⚡ Recharge Coins</h2>

          <div style={S.card}>
            <h3 style={{ margin: "0 0 16px", fontSize: 16 }}>Custom Amount</h3>
            <p style={{ color: "#64748b", fontSize: 13, margin: "0 0 12px" }}>Minimum ₹10 · 1 Rupee = 1 Coin</p>
            <div style={{ display: "flex", gap: 10 }}>
              <input style={{ ...S.input, flex: 1 }} type="number" min="10" placeholder="Enter amount (₹)" value={rechargeAmt} onChange={e => setRechargeAmt(e.target.value)} onKeyDown={e => e.key === "Enter" && handleManualRecharge()} />
              <button style={S.btn("#22c55e")} onClick={handleManualRecharge}>Add Coins</button>
            </div>
          </div>

          <div style={{ ...S.card, marginTop: 20 }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 16 }}>Coin Packs</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 14 }}>
              {COIN_PACKS.map(pack => (
                <div key={pack.id} style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${pack.color}33`, borderRadius: 14, padding: 18, textAlign: "center" }}>
                  <div style={{ fontSize: 28, fontWeight: 700, color: pack.color }}>{pack.coins}</div>
                  <div style={{ color: "#94a3b8", fontSize: 12, marginBottom: 4 }}>coins</div>
                  <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 12 }}>{pack.label}</div>
                  <div style={{ color: "#94a3b8", fontSize: 12, marginBottom: 12 }}>₹{pack.price}</div>
                  <button style={{ ...S.btnSm(pack.color), width: "100%" }} onClick={() => handlePackRecharge(pack)}>Buy</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
