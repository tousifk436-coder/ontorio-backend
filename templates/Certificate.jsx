import logo from "./logo.png";
import signatureImg from "./signature.png";

const fontCss = `
@import url('https://fonts.googleapis.com/css2?family=Noto+Serif:wght@400;500&family=Inter:wght@400;500&family=Dancing+Script&family=Great+Vibes&display=swap');
`;

const serif = "'Noto Serif', Georgia, 'Times New Roman', serif";
const sans = "'Inter', Arial, sans-serif";
const times = "'Times New Roman', Times, serif";

/* Absolute x-positions for the four benchmark columns (matches the screenshot) */
const columns = [
  { left: 133, width: 163 },
  { left: 367, width: 158 },
  { left: 627, width: 145 },
  { left: 860, width: 142 },
];

export default function Certificate({
  name = "ABDUL BASHIR ARIA",
  listening = 4,
  speaking = 4,
  reading = 4,
  writing = 4,
  school = "Ashwood International Collegiate",
  bsid = "667900",
  address = "1893 Baseline Road, Ottawa, ON, K2C 0C7.",
  course = "ESLDO",
  code = "AIC312",
  principal = "Rashida Suleman",
  completionDate = "15/01/2026",
}) {
  const benchmarks = [
    { label: "Listening", level: listening },
    { label: "Speaking", level: speaking },
    { label: "Reading", level: reading },
    { label: "Writing", level: writing },
  ];

  return (
    <div style={styles.page}>
      <style>{fontCss}</style>

      <div style={styles.sheet}>
        {/* Header */}
        <div style={styles.logoBlock}>
          <div style={styles.logoRow}>
            <img
              src={logo}
              alt="Ashwood International Collegiate"
              style={styles.logo}
            />
            <span style={styles.esl}>ESL</span>
          </div>
          <div style={styles.eslCaption}>English as a Second Language</div>
        </div>

        <div style={styles.header}>
          <h1 style={styles.school}>{school}</h1>
          <div style={styles.bsid}>BSID# {bsid}.</div>
          <div style={styles.address}>{address}</div>
        </div>

        {/* Presented to */}
        <div style={styles.presented}>PROUDLY PRESENTED TO</div>
        <div style={styles.name}>{name.toUpperCase()}</div>

        <p style={styles.description}>
          Through participation in language training, this person has
          demonstrated achievement of these Canadian Language Benchmarks:
        </p>

        {/* Benchmarks */}
        <div style={styles.benchmarks}>
          {benchmarks.map((b, i) => (
            <div key={b.label} style={{ ...styles.benchmark, ...columns[i] }}>
              <div style={styles.level}>{b.level}</div>
              <div style={styles.levelLine} />
              <div style={styles.levelLabel}>{b.label}</div>
            </div>
          ))}
        </div>

        {/* Course info */}
        <div style={styles.classes}>
          Classes provided by Ashwood International Collegiate Ottawa.
          <span style={{ marginLeft: 22 }}>Course : {course}</span>
        </div>
        <div style={styles.code}>Code: {code}</div>

        {/* Footer */}
        <img
          src={signatureImg}
          alt={`${principal} signature`}
          style={styles.signature}
        />
        <div style={styles.principalLabel}>PRINCIPAL</div>

        <div style={styles.date}>{completionDate}</div>
        <div style={styles.dateLabel}>COMPLETION DATE</div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#e5e7eb",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "center",
    padding: 24,
    overflow: "auto",
  },
  sheet: {
    position: "relative",
    width: 1123,
    height: 854,
    flexShrink: 0,
    background: "#fff",
    color: "#111",
    borderTop: "3px solid #2b2b2b",
    borderLeft: "4px solid #2b2b2b",
    borderBottom: "3px solid #2b2b2b",
    boxSizing: "border-box",
    fontFamily: serif,
  },

  /* Header */
  logoBlock: { position: "absolute", left: 62, top: 80, width: 290 },
  logoRow: { display: "flex", alignItems: "flex-end", gap: -5 },
  logo: { width: 120, height: "auto", display: "block" },
  esl: {
    fontFamily: serif,
    fontSize: 72,
    fontWeight: 100,
    lineHeight: 1,
    letterSpacing: 1,
    color: "#1a1a1a",
  },
  eslCaption: {
    fontFamily: serif,
    fontSize: 17,
    marginTop: 2,
    marginLeft: 14,
    color: "#222",
  },
  header: {
    position: "absolute",
    left: 340,
    top: 50,
    width: 610,
    textAlign: "center",
  },
  school: {
    margin: 0,
    fontFamily: serif,
    fontWeight: 400,
    fontSize: 38,
    lineHeight: 1.2,
    color: "#1f1f1f",
  },
  bsid: { fontFamily: serif, fontSize: 23, marginTop: 20, color: "#222" },
  address: { fontFamily: serif, fontSize: 21, marginTop: 8, color: "#222" },

  /* Body */
  presented: {
    position: "absolute",
    left: 382,
    top: 210,
    fontFamily: times,
    fontSize: 30,
    letterSpacing: 0.5,
    color: "#111",
  },
  name: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 290,
    textAlign: "center",
    fontFamily: serif,
    fontWeight: 700,
    fontSize: 30,
    color: "#000",
  },
  description: {
    position: "absolute",
    left: 202,
    top: 358,
    width: 800,
    margin: 0,
    fontFamily: sans,
    fontSize: 22,
    lineHeight: "29px",
    color: "#1c1c1c",
  },

  /* Benchmarks */
  benchmarks: { position: "absolute", left: 0, top: 440, width: "100%" },
  benchmark: { position: "absolute", textAlign: "center" },
  level: { fontFamily: serif, fontSize: 30, lineHeight: "34px", color: "#222" },
  levelLine: { height: 3, background: "#222" },
  levelLabel: { fontFamily: serif, fontSize: 24, marginTop: 4, color: "#222" },

  /* Course info */
  classes: {
    position: "absolute",
    left: 108,
    top: 540,
    fontFamily: serif,
    fontSize: 22,
    color: "#1c1c1c",
    whiteSpace: "nowrap",
  },
  code: {
    position: "absolute",
    left: 108,
    top: 602,
    fontFamily: serif,
    fontSize: 24,
    color: "#1c1c1c",
  },

  /* Footer */
  signature: {
    position: "absolute",
    left: 104,
    top: 668,
    width: 190,
    height: "auto",
    display: "block",
  },
  principalLabel: {
    position: "absolute",
    left: 138,
    top: 721,
    fontFamily: serif,
    fontSize: 16,
    letterSpacing: 0.5,
    color: "#222",
  },
  date: {
    position: "absolute",
    left: 830,
    top: 662,
    fontFamily: sans,
    fontSize: 24,
    color: "#1c1c1c",
  },
  dateLabel: {
    position: "absolute",
    left: 812,
    top: 721,
    fontFamily: serif,
    fontSize: 16,
    letterSpacing: 0.5,
    color: "#222",
  },
};
