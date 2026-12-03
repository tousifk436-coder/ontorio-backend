import puppeteer from "puppeteer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Find Chrome/Chromium executable across different OS
function findChromePath() {
  const candidates = [];

  // Add env var paths as candidates (verified below, NOT trusted blindly)
  if (process.env.CHROME_BIN) candidates.push(process.env.CHROME_BIN);
  if (process.env.PUPPETEER_EXECUTABLE_PATH)
    candidates.push(process.env.PUPPETEER_EXECUTABLE_PATH);

  // Add OS-specific paths
  if (process.platform === "win32") {
    const localAppData = process.env.LOCALAPPDATA || "";
    const programFiles = process.env.PROGRAMFILES || "";
    const programFilesX86 = process.env["PROGRAMFILES(X86)"] || "";
    candidates.push(
      localAppData + "\\Google\\Chrome\\Application\\chrome.exe",
      programFiles + "\\Google\\Chrome\\Application\\chrome.exe",
      programFilesX86 + "\\Google\\Chrome\\Application\\chrome.exe",
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
      "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    );
  } else if (process.platform === "darwin") {
    candidates.push(
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Chromium.app/Contents/MacOS/Chromium",
    );
  } else {
    candidates.push(
      "/usr/bin/chromium",
      "/usr/bin/chromium-browser",
      "/usr/bin/google-chrome",
      "/usr/bin/google-chrome-stable",
    );
  }

  // Return first path that ACTUALLY EXISTS on disk
  for (const p of candidates) {
    try {
      if (p && p.length > 0 && fs.existsSync(p)) {
        console.log("Found Chrome at:", p);
        return p;
      }
    } catch (e) {}
  }

  console.log("No Chrome found, letting Puppeteer use bundled browser");
  return undefined;
}

async function launchBrowser() {
  return puppeteer.launch({
    headless: "new",
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-accelerated-2d-canvas",
      "--no-first-run",
      "--no-zygote",
      "--disable-gpu",
    ],
    executablePath: findChromePath(),
  });
}

export async function generateCertificatePDF(data) {
  const browser = await launchBrowser();

  try {
    const page = await browser.newPage();

    // Set viewport to match certificate dimensions
    await page.setViewport({
      width: 1200,
      height: 900,
      deviceScaleFactor: 2,
    });

    // Try multiple possible paths for images (checks backend-local paths first for standalone deployment)
    const possibleLogoPaths = [
      path.join(__dirname, "images", "logo.png"), // backend/images/logo.png (standalone)
      path.join(__dirname, "assets", "logo.png"), // backend/assets/logo.png (standalone)
      path.join(__dirname, "logo.png"), // backend/logo.png (standalone)
      path.join(__dirname, "..", "src", "logo.png"), // ../src/logo.png (monorepo)
      path.join(__dirname, "templates", "logo.png"), // backend/templates/logo.png
    ];

    const possibleSignaturePaths = [
      path.join(__dirname, "images", "signature.png"), // backend/images/signature.png (standalone)
      path.join(__dirname, "assets", "signature.png"), // backend/assets/signature.png (standalone)
      path.join(__dirname, "signature.png"), // backend/signature.png (standalone)
      path.join(__dirname, "..", "src", "signature.png"), // ../src/signature.png (monorepo)
      path.join(__dirname, "templates", "signature.png"), // backend/templates/signature.png
    ];

    let logoBase64 = "";
    let signatureBase64 = "";

    // Find and load logo
    const logoPath = possibleLogoPaths.find((p) => fs.existsSync(p));
    if (logoPath) {
      const logoBuffer = fs.readFileSync(logoPath);
      logoBase64 = `data:image/png;base64,${logoBuffer.toString("base64")}`;
    }

    // Find and load signature
    const signaturePath = possibleSignaturePaths.find((p) => fs.existsSync(p));
    if (signaturePath) {
      const signatureBuffer = fs.readFileSync(signaturePath);
      signatureBase64 = `data:image/png;base64,${signatureBuffer.toString("base64")}`;
    }

    // Generate HTML from your Certificate template
    const html = generateCertificateHTML(data, logoBase64, signatureBase64);

    await page.setContent(html, {
      waitUntil: "domcontentloaded", // Faster than networkidle0
      timeout: 60000, // Increase timeout to 60 seconds for slow servers
    });

    // Wait for fonts to load
    await page.waitForTimeout(2000);

    // Generate PDF with exact dimensions, no margins
    const pdf = await page.pdf({
      width: "1123px",
      height: "854px",
      printBackground: true,
      margin: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
      },
      preferCSSPageSize: false,
    });

    return pdf;
  } catch (error) {
    console.error("Error generating certificate PDF:", error);
    throw error;
  } finally {
    await browser.close();
  }
}

export async function generateTranscriptPDF(data) {
  const browser = await launchBrowser();

  try {
    const page = await browser.newPage();

    // Set viewport to match transcript dimensions
    await page.setViewport({
      width: 1200,
      height: 950,
      deviceScaleFactor: 2,
    });

    // Try multiple possible paths for transcript logo (checks backend-local paths first for standalone deployment)
    const possibleLogotPaths = [
      path.join(__dirname, "images", "logot.png"), // backend/images/logot.png (standalone)
      path.join(__dirname, "assets", "logot.png"), // backend/assets/logot.png (standalone)
      path.join(__dirname, "logot.png"), // backend/logot.png (standalone)
      path.join(__dirname, "..", "src", "logot.png"), // ../src/logot.png (monorepo)
      path.join(__dirname, "templates", "logot.png"), // backend/templates/logot.png
    ];

    let logotBase64 = "";

    const logotPath = possibleLogotPaths.find((p) => fs.existsSync(p));
    if (logotPath) {
      logotBase64 = `data:image/png;base64,${fs.readFileSync(logotPath).toString("base64")}`;
    }

    // Generate HTML from your Transcript template
    const html = generateTranscriptHTML(data, logotBase64);

    await page.setContent(html, {
      waitUntil: "domcontentloaded", // Faster than networkidle0
      timeout: 60000, // Increase timeout to 60 seconds for slow servers
    });

    // Wait for fonts to load
    await page.waitForTimeout(2000);

    // Generate PDF with exact dimensions, no margins
    const pdf = await page.pdf({
      width: "1122px",
      height: "850px",
      printBackground: true,
      margin: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
      },
      preferCSSPageSize: false,
    });

    return pdf;
  } finally {
    await browser.close();
  }
}

function generateCertificateHTML(data, logoBase64, signatureBase64) {
  const {
    name = "ABDUL BASHIR ARIA",
    listening = 4,
    speaking = 4,
    reading = 4,
    writing = 4,
    code = "AIC312",
    completionDate = "15/01/2026",
  } = data;

  // Ensure base64 images have proper data URI prefix
  const logoSrc = logoBase64 || "";
  const signatureSrc = signatureBase64 || "";

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Serif:wght@400;500;700&family=Inter:wght@400;500&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background: white;
      margin: 0;
      padding: 0;
      font-family: 'Noto Serif', Georgia, 'Times New Roman', serif;
    }
    .sheet {
      position: relative;
      width: 1123px;
      height: 854px;
      background: #fff;
      color: #111;
      border-top: 3px solid #2b2b2b;
      border-left: 4px solid #2b2b2b;
      border-bottom: 3px solid #2b2b2b;
      margin: 0;
      padding: 0;
    }
    .logo-block { position: absolute; left: 62px; top: 80px; width: 290px; }
    .logo-row { display: flex; align-items: center; gap: 6px; }
    .logo { width: 110px; height: auto; display: block; }
    .esl { font-size: 92px; font-weight: 400; line-height: 1; letter-spacing: 1px; color: #1a1a1a; }
    .esl-caption { font-size: 19px; margin-top: 2px; margin-left: 16px; color: #222; }
    .header { position: absolute; left: 340px; top: 50px; width: 610px; text-align: center; }
    .school { margin: 0; font-weight: 400; font-size: 38px; line-height: 1.2; color: #1f1f1f; }
    .bsid { font-size: 23px; margin-top: 20px; color: #222; }
    .address { font-size: 21px; margin-top: 8px; color: #222; }
    .presented { position: absolute; left: 382px; top: 210px; font-family: 'Times New Roman', Times, serif; font-size: 30px; letter-spacing: 0.5px; color: #111; }
    .name { position: absolute; left: 0; right: 0; top: 290px; text-align: center; font-weight: 700; font-size: 30px; color: #000; }
    .description { position: absolute; left: 202px; top: 358px; width: 800px; font-family: 'Inter', Arial, sans-serif; font-size: 22px; line-height: 29px; color: #1c1c1c; }
    .benchmarks { position: absolute; left: 0; top: 440px; width: 100%; }
    .benchmark { position: absolute; text-align: center; }
    .level { font-size: 30px; line-height: 34px; color: #222; }
    .level-line { height: 3px; background: #222; }
    .level-label { font-size: 24px; margin-top: 4px; color: #222; }
    .classes { position: absolute; left: 108px; top: 540px; font-size: 22px; color: #1c1c1c; white-space: nowrap; }
    .code { position: absolute; left: 108px; top: 602px; font-size: 24px; color: #1c1c1c; }
    .signature { position: absolute; left: 104px; top: 668px; width: 190px; height: auto; display: block; }
    .principal-label { position: absolute; left: 138px; top: 721px; font-size: 16px; letter-spacing: 0.5px; color: #222; }
    .date { position: absolute; left: 830px; top: 662px; font-family: 'Inter', Arial, sans-serif; font-size: 24px; color: #1c1c1c; }
    .date-label { position: absolute; left: 812px; top: 721px; font-size: 16px; letter-spacing: 0.5px; color: #222; }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="logo-block">
      <div class="logo-row">
        ${logoSrc ? `<img src="${logoSrc}" alt="Logo" class="logo">` : ""}
        <span class="esl">ESL</span>
      </div>
      <div class="esl-caption">English as a Second Language</div>
    </div>

    <div class="header">
      <h1 class="school">Ashwood International Collegiate</h1>
      <div class="bsid">BSID# 667900.</div>
      <div class="address">1893 Baseline Road, Ottawa, ON, K2C 0C7.</div>
    </div>

    <div class="presented">PROUDLY PRESENTED TO</div>
    <div class="name">${name.toUpperCase()}</div>

    <p class="description">
      Through participation in language training, this person has
      demonstrated achievement of these Canadian Language Benchmarks:
    </p>

    <div class="benchmarks">
      <div class="benchmark" style="left: 133px; width: 163px;">
        <div class="level">${listening}</div>
        <div class="level-line"></div>
        <div class="level-label">Listening</div>
      </div>
      <div class="benchmark" style="left: 367px; width: 158px;">
        <div class="level">${speaking}</div>
        <div class="level-line"></div>
        <div class="level-label">Speaking</div>
      </div>
      <div class="benchmark" style="left: 627px; width: 145px;">
        <div class="level">${reading}</div>
        <div class="level-line"></div>
        <div class="level-label">Reading</div>
      </div>
      <div class="benchmark" style="left: 860px; width: 142px;">
        <div class="level">${writing}</div>
        <div class="level-line"></div>
        <div class="level-label">Writing</div>
      </div>
    </div>

    <div class="classes">
      Classes provided by Ashwood International Collegiate Ottawa.
      <span style="margin-left: 22px;">Course : ESLDO</span>
    </div>
    <div class="code">Code: ${code}</div>

    ${signatureSrc ? `<img src="${signatureSrc}" alt="Signature" class="signature">` : ""}
    <div class="principal-label">PRINCIPAL</div>

    <div class="date">${completionDate}</div>
    <div class="date-label">COMPLETION DATE</div>
  </div>
</body>
</html>
  `;
}

export async function generateOntarioTranscriptPDF(data) {
  const browser = await launchBrowser();

  try {
    const page = await browser.newPage();

    await page.setViewport({
      width: 1200,
      height: 950,
      deviceScaleFactor: 2,
    });

    const possibleLogotPaths = [
      path.join(__dirname, "images", "logot.png"),
      path.join(__dirname, "assets", "logot.png"),
      path.join(__dirname, "logot.png"),
      path.join(__dirname, "..", "src", "logot.png"),
      path.join(__dirname, "templates", "logot.png"),
    ];

    let logotBase64 = "";
    const logotPath = possibleLogotPaths.find((p) => fs.existsSync(p));
    if (logotPath) {
      logotBase64 = `data:image/png;base64,${fs.readFileSync(logotPath).toString("base64")}`;
    }

    const html = generateOntarioTranscriptHTML(data, logotBase64);

    await page.setContent(html, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });

    await page.waitForTimeout(2000);

    const pdf = await page.pdf({
      width: "1122px",
      height: "850px",
      printBackground: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
      preferCSSPageSize: false,
    });

    return pdf;
  } finally {
    await browser.close();
  }
}

function generateOntarioTranscriptHTML(data, logotBase64) {
  const {
    surname = "HASHIMI",
    givenName = "SAYED HILAL",
    oenMin = "269-022-588",
    studentNumber = "AIC30",
    gender = "M",
    dateOfIssue = "11/09/2026",
    dob = { year: "1999", month: "08", day: "07" },
    dateOfEntry = { year: "2024", month: "11", day: "14" },
    courses = [],
  } = data;

  // Ensure student number has AIC- prefix
  const formattedStudentNumber = studentNumber.startsWith('AIC') ? studentNumber : `AIC-${studentNumber}`;

  // Parse date of issue (DD/MM/YYYY)
  const [issueDay, issueMonth, issueYear] = dateOfIssue
    .split("/")
    .map((num) => parseInt(num));

  // Auto-generate course dates: 1-month gap descending from date of issue
  // Auto-generate marks: random in range 86-92
  function seededRandom(seed) {
    let x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }

  function calculateCourseDate(monthsBack) {
    const date = new Date(issueYear, issueMonth - 1);
    date.setMonth(date.getMonth() - monthsBack);
    return {
      year: date.getFullYear(),
      month: String(date.getMonth() + 1).padStart(2, "0"),
    };
  }

  // Build course rows with auto-generated dates and marks (2-month gap between courses)
  const courseRows = courses.map((course, index) => {
    const monthsBack = (courses.length - 1 - index) * 2;
    const dateInfo = calculateCourseDate(monthsBack);
    const seed = course.subjectCode
      ? course.subjectCode.charCodeAt(0) +
        course.subjectCode.charCodeAt(1) +
        index
      : index * 7;
    const mark = Math.floor(seededRandom(seed) * 7) + 86; // 86-92

    return {
      year: dateInfo.year,
      month: dateInfo.month,
      level: course.level || "12",
      title: course.subjectName || course.title || "",
      code: course.subjectCode || course.code || "",
      pct: mark,
      credit: 1,
      compulsory: ["ENG3U", "ENG4U", "SPH3U", "OLC4O"].includes(
        course.subjectCode || course.code,
      )
        ? "X"
        : "",
    };
  });

  // If no courses provided, use default 11 courses
  const defaultCourses = [
    { title: "English", code: "ENG3U", level: "11" },
    { title: "Chemistry", code: "SCH3U", level: "11" },
    { title: "Functions", code: "MCR3U", level: "11" },
    { title: "Physics", code: "SPH3U", level: "11" },
    { title: "Ontario Secondary School Literacy", code: "OLC4O", level: "12" },
    { title: "Chemistry", code: "SCH4U", level: "12" },
    { title: "English", code: "ENG4U", level: "12" },
    { title: "Physics", code: "SPH4U", level: "12" },
    { title: "Advanced Functions", code: "MHF4U", level: "12" },
    { title: "Calculus and Vectors", code: "MCV4U", level: "12" },
    { title: "Computer Science", code: "ICS4U", level: "12" },
  ];

  const finalCourses =
    courseRows.length > 0
      ? courseRows
      : defaultCourses.map((course, index) => {
          const monthsBack = (defaultCourses.length - 1 - index) * 2;
          const dateInfo = calculateCourseDate(monthsBack);
          const seed =
            course.code.charCodeAt(0) + course.code.charCodeAt(1) + index;
          const mark = Math.floor(seededRandom(seed) * 7) + 86;
          return {
            year: dateInfo.year,
            month: dateInfo.month,
            level: course.level,
            title: course.title,
            code: course.code,
            pct: mark,
            credit: 1,
            compulsory: ["ENG3U", "ENG4U", "SPH3U", "OLC4O"].includes(
              course.code,
            )
              ? "X"
              : "",
          };
        });

  // Calculate totals
  const totalCredits = 20 + finalCourses.length; // 20 equivalent + course credits
  const compulsoryCourseCredits = finalCourses.filter(
    (c) => c.compulsory === "X",
  ).length;
  const totalCompulsory = 13 + compulsoryCourseCredits; // 13 equivalent compulsory + course compulsory

  // Date of Entry = first (earliest) course date
  const entryYear =
    finalCourses.length > 0
      ? String(finalCourses[finalCourses.length - 1].year)
      : dateOfEntry?.year || "2024";
  const entryMonth =
    finalCourses.length > 0
      ? finalCourses[finalCourses.length - 1].month
      : dateOfEntry?.month || "11";
  const entryDay = dateOfEntry?.day || "01";

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background: white;
      padding: 0;
      margin: 0;
      font-family: Arial, Helvetica, sans-serif;
    }
    .sheet {
      position: relative;
      width: 1122px;
      height: 850px;
      background: #fff;
      margin: 0;
      box-shadow: none;
    }
    .cell { position: absolute; }
    .tiny { font-size: 9px; color: #111; font-weight: 400; }
    .val { font-size: 14px; font-family: 'Times New Roman', Times, serif; color: #000; font-weight: 400; }
    .B { border: 4px solid #111; }
    .b { border: 1px solid #000; }
    .logo { width: 80px; height: 30px; object-fit: contain; }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="cell" style="left: 38px; top: 20px; display: flex; align-items: center; gap: 8px;">
      <img src="${logotBase64}" alt="Logo" class="logo">
      <span style="font-size: 11px; font-weight: 400;">Ministry of Education</span>
    </div>

    <div class="cell" style="left: 200px; width: 650px; top: 28px; text-align: center; font-weight: 700; font-size: 18px;">
      ONTARIO STUDENT TRANSCRIPT
    </div>

    <div class="cell" style="left: 895px; top: 25px; height: 34px; width: 1px; background-color: #000; z-index: 2;"></div>

    <div class="cell" style="left: 716px; top: 40px; font-size: 13px; font-weight: 400;">
      Date of issue - <span style="font-family: 'Times New Roman', Times, serif; color: #000;">${dateOfIssue}</span>
    </div>

    <div class="cell" style="left: 920px; top: 37px; font-size: 10px;">Page</div>
    <div class="cell" style="left: 990px; top: 50px; font-size: 10px;">1&nbsp;&nbsp;&nbsp;&nbsp;of&nbsp;&nbsp;&nbsp;&nbsp;1</div>

    <!-- Student box -->
    <div class="cell B" style="left: 34px; top: 66px; width: 1068px; height: 52px;">
      <div class="cell tiny" style="left: 24px; top: 3px; font-weight: 700;">Surname</div>
      <div class="cell val" style="left: 12px; top: 20px; font-weight: 700;">${surname.toUpperCase()}</div>

      <div class="cell tiny" style="left: 240px; top: 3px;">Given Name</div>
      <div class="cell" style="left: 233px; top: 18px; font-family: Arial, sans-serif; font-weight: 700; font-size: 12px;">${givenName.toUpperCase()}</div>

      <div class="cell tiny" style="left: 496px; top: 3px; font-weight: 700;">OEN/MIN</div>
      <div class="cell val" style="left: 467px; top: 18px; font-weight: 700; font-size: 17px;">${oenMin}</div>

      <div class="cell tiny" style="left: 673px; top: 3px;">Student Number</div>
      <div class="cell val" style="left: 672px; top: 20px; font-weight: 700; font-size: 16px;">${formattedStudentNumber}</div>

      <div class="cell tiny" style="left: 850px; top: 3px;">Gender</div>
      <div class="cell val" style="left: 857px; top: 24px; font-weight: 700;">${gender}</div>

      <div class="cell tiny" style="left: 895px; top: 3px; font-weight: 700;">Date of Birth</div>
      <div class="cell tiny" style="left: 905px; top: 12px; font-size: 8px;">Year</div>
      <div class="cell val" style="left: 897px; top: 25px; font-weight: 700; font-size: 16px;">${dob.year}</div>
      <div class="cell tiny" style="left: 975px; top: 12px; font-size: 8px;">Month</div>
      <div class="cell val" style="left: 975px; top: 25px; font-weight: 700; font-size: 16px;">${dob.month}</div>
      <div class="cell tiny" style="left: 1030px; top: 12px; font-size: 8px;">Day</div>
      <div class="cell val" style="left: 1030px; top: 25px; font-weight: 700; font-size: 16px;">${dob.day}</div>
    </div>

    <!-- School box -->
    <div class="cell B" style="left: 34px; top: 118px; width: 1068px; height: 50px; border-top: none;">
      <div class="cell tiny" style="left: 20px; top: 10px;">Name of District School Board / School Authority</div>
      <div class="cell" style="left: 22px; top: 22px; font-size: 13px; font-weight: 400;">Ottawa District School Board</div>

      <div class="cell tiny" style="left: 372px; top: 8px; font-weight: 700;">Number</div>
      <div class="cell" style="left: 372px; top: 22px; font-size: 13px; font-weight: 400;">BSID 667900</div>

      <div class="cell tiny" style="left: 490px; top: 8px;">Name of School</div>
      <div class="cell" style="left: 497px; top: 24px; font-size: 13px; font-weight: 400;">Ashwood International Collegiate School</div>

      <div class="cell tiny" style="left: 890px; top: 8px;">Date of Entry</div>
      <div class="cell tiny" style="left: 910px; top: 17px; font-size: 8px;">Year</div>
      <div class="cell" style="left: 910px; top: 28px; font-size: 13px; font-weight: normal;">${entryYear}</div>
      <div class="cell tiny" style="left: 978px; top: 12px; font-size: 8px;">Month</div>
      <div class="cell" style="left: 978px; top: 22px; font-size: 13px; font-weight: 400;">${entryMonth}</div>
      <div class="cell tiny" style="left: 1030px; top: 17px; font-size: 8px;">Day</div>
      <div class="cell" style="left: 1030px; top: 22px; font-size: 13px; font-weight: 400;">${entryDay}</div>
    </div>

    <!-- Main table -->
    <div class="cell B" style="left: 34px; top: 168px; width: 1068px; height: 490px;">
      <!-- Table headers -->
      <div class="cell" style="left: 0; top: 0; width: 100%; height: 44px; border-bottom: 4px solid #111;"></div>

      <!-- Column dividers -->
      <div class="cell" style="left: 105px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 175px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 715px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 800px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 848px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 918px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 998px; top: 0; height: 100%; border-left: 4px solid #111;"></div>

      <!-- Header texts -->
      <div class="cell tiny" style="left: 0; width: 105px; top: 2px; text-align: center;">Date</div>
      <div class="cell" style="left: 0; width: 105px; top: 18px; display: flex; justify-content: center; gap: 20px; font-size: 9px;">
        <span>Year</span><span>Month</span>
      </div>
      <div class="cell tiny" style="left: 105px; width: 70px; top: 2px; text-align: center;">Course</div>
      <div class="cell tiny" style="left: 105px; width: 70px; top: 16px; text-align: center;">Grade/Level</div>
      <div class="cell tiny" style="left: 175px; width: 540px; top: 20px; text-align: center;">Course Title</div>
      <div class="cell tiny" style="left: 715px; width: 85px; top: 22px; text-align: center;">Course Code</div>
      <div class="cell tiny" style="left: 800px; width: 48px; top: 14px; text-align: center; font-size: 8px; line-height: 9px;">Percentage<br>Grade</div>
      <div class="cell tiny" style="left: 848px; width: 70px; top: 22px; text-align: center;">Credit</div>
      <div class="cell tiny" style="left: 918px; width: 80px; top: 22px; text-align: center;">Compulsory</div>
      <div class="cell tiny" style="left: 998px; width: 84px; top: 24px; text-align: center;">Note</div>

      <!-- Equivalent Credits Row (no date) -->
      <div class="cell" style="left: 188px; top: 58px; font-size: 11px; font-weight: 400;">Total Equivalent Credits</div>
      <div class="cell" style="left: 848px; width: 70px; top: 58px; text-align: center; font-size: 11px; font-weight: 400;">20.00</div>
      <div class="cell" style="left: 918px; width: 80px; top: 58px; text-align: center; font-size: 12px; font-weight: 400;">13.00</div>

      <!-- Course rows -->
      ${finalCourses
        .map((r, i) => {
          const t = 84 + i * 28;
          return `
          <div class="cell val" style="left: 12px; top: ${t}px;">${r.year}</div>
          <div class="cell val" style="left: 78px; top: ${t}px;">${r.month}</div>
          <div class="cell" style="left: 105px; width: 70px; top: ${t + 2}px; text-align: center; font-size: 11px; font-weight: 400;">${r.level}</div>
          <div class="cell" style="left: 188px; top: ${t + 2}px; font-size: 11px; font-weight: 400;">${r.title}</div>
          <div class="cell" style="left: 715px; width: 85px; top: ${t + 2}px; text-align: center; font-size: 11px; font-weight: 400;">${r.code}</div>
          <div class="cell val" style="left: 800px; width: 48px; top: ${t + 2}px; text-align: center; color: #000; font-size: 12px;">${r.pct}</div>
          <div class="cell" style="left: 848px; width: 70px; top: ${t + 2}px; text-align: center; font-size: 11px; font-weight: 400;">1.00</div>
          <div class="cell" style="left: 918px; width: 80px; top: ${t + 2}px; text-align: center; font-size: 12px; font-weight: 400;">${r.compulsory}</div>
        `;
        })
        .join("")}

      <div class="cell" style="left: 175px; width: 540px; top: ${84 + (finalCourses.length + 1) * 28}px; text-align: center; font-size: 11px; font-weight: 400;">
        *** Last Official Entry / Fin du relev&eacute; de notes ***
      </div>
    </div>

    <!-- Summary row -->
    <div class="cell B" style="left: 34px; top: 658px; width: 1068px; height: 30px; border-top: none;">
      <div class="cell" style="left: 665px; width: 183px; top: 8px; font-size: 10px; font-weight: 700; text-align: right;">SUMMARY OF CREDITS &rarr;</div>
      <div class="cell" style="left: 848px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 918px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 998px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 860px; top: 8px; font-size: 11px; font-weight: 400;">${totalCredits}.00</div>
      <div class="cell" style="left: 935px; top: 8px; font-size: 11px; font-weight: 400;">${totalCompulsory}.00</div>
    </div>

    <!-- Requirements row -->
    <div class="cell B" style="left: 34px; top: 688px; width: 1068px; height: 44px;">
      <div class="cell" style="left: 0; width: 205px; top: 4px; text-align: center; font-size: 11px; font-weight: 400;">Community Involvement</div>
      <div class="cell" style="left: 20px; top: 20px; font-size: 11px; font-weight: 400;">
        <span style="display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; border: 1px solid #000; font-size: 10px; margin-right: 6px;">&#10005;</span>
        <span style="margin-right: 15px;">Completed</span>
        <span style="display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; border: 1px solid #000; font-size: 10px; margin-right: 6px;"></span>
        N/A
      </div>
      <div class="cell" style="left: 205px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 205px; width: 267px; top: 4px; text-align: center; font-size: 11px; font-weight: 400;">Provincial Secondary School Literacy Requirement</div>
      <div class="cell" style="left: 225px; top: 22px; font-size: 11px; font-weight: 400;">
        <span style="display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; border: 1px solid #000; font-size: 10px; margin-right: 6px;">&#10005;</span>
        Successfully Completed
      </div>
      <div class="cell" style="left: 385px; top: 20px; font-size: 11px; font-weight: 400;">
        <span style="display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; border: 1px solid #000; font-size: 10px; margin-right: 6px;"></span>
        N/A
      </div>
      <div class="cell" style="left: 472px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 472px; width: 280px; top: 4px; text-align: center; font-size: 11px; font-weight: 400;">Secondary School Online Learning Requirement</div>
      <div class="cell" style="left: 492px; top: 22px; font-size: 11px; font-weight: 400;">
        <span style="display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; border: 1px solid #000; font-size: 10px; margin-right: 6px;">&#10005;</span>
        Successfully Completed
      </div>
      <div class="cell" style="left: 660px; top: 20px; font-size: 11px; font-weight: 400;">
        <span style="display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; border: 1px solid #000; font-size: 10px; margin-right: 6px;"></span>
        N/A
      </div>
      <div class="cell" style="left: 752px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 752px; width: 316px; top: 18px; text-align: center; font-size: 11px; font-weight: 400;">Specialized Program</div>
    </div>

    <!-- Diploma row -->
    <div class="cell B" style="left: 34px; top: 732px; width: 1068px; height: 42px; border-top: none;">
      <div class="cell" style="left: 14px; top: 7px; font-size: 11px; font-weight: 400;">Diploma or Certificate</div>
      <div class="cell" style="left: 14px; top: 24px; font-size: 12px; font-weight: 400;">Ontario Secondary School Diploma</div>
      <div class="cell tiny" style="left: 562px; top: 7px; font-size: 8px;">Date of Issue</div>
      <div class="cell tiny" style="left: 570px; top: 17px; font-size: 8px;">Year</div>
      <div class="cell" style="left: 566px; top: 28px; font-size: 11px; font-weight: 400;">${issueYear}</div>
      <div class="cell tiny" style="left: 618px; top: 17px; font-size: 8px;">Month</div>
      <div class="cell" style="left: 618px; top: 28px; font-size: 12px; font-weight: 400;">${String(issueMonth).padStart(2, "0")}</div>
      <div class="cell" style="left: 666px; top: 4px; bottom: 0; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 678px; top: 6px; font-size: 11px; font-weight: 400;">Authorization</div>
      <div class="cell" style="left: 780px; top: 16px; font-size: 13px; font-weight: 400;">Dr. Rashida Suleman</div>
    </div>

    <!-- Footer -->
    <div class="cell" style="left: 38px; top: 782px; width: 1050px; font-size: 10px; line-height: 12px; color: #111;">
      The collection and maintenance of this information are authorized under the Education Act, R.S.O., 1990, c. E.2, s. 266.
      Users of this information are supervisory officers and the principal and teachers of the school.
      This is the official record of the student's educational history.
      The contact person regarding the collection of this information is the principal of the school.<br>
      07-0297E (2013/09) &copy; Queen's Printer for Ontario, 2013
    </div>
  </div>
</body>
</html>
  `;
}

function generateTranscriptHTML(data, logotBase64) {
  const {
    surname = "KAMAL",
    givenName = "SAYED",
    oenMin = "858-970-155",
    studentNumber = "AIC-314",
    gender = "M",
    dateOfIssue = "15/01/2026",
    dob = { year: "1994", month: "03", day: "18" },
  } = data;

  // Ensure student number has AIC- prefix
  const formattedStudentNumber = studentNumber.startsWith('AIC') ? studentNumber : `AIC-${studentNumber}`;

  // Calculate course dates based on date of issue (DD/MM/YYYY)
  const [day, month, year] = dateOfIssue.split("/").map((num) => parseInt(num));

  function calculateCourseDate(monthsBack) {
    const date = new Date(year, month - 1); // month is 0-indexed in JS Date
    date.setMonth(date.getMonth() - monthsBack);
    return {
      year: date.getFullYear(),
      month: String(date.getMonth() + 1).padStart(2, "0"),
    };
  }

  const courseRows = [
    {
      ...calculateCourseDate(9),
      lvl: 1,
      title: "English as a Second Language,ESL Level1",
      code: "ESLAO",
      pct: 92,
    },
    {
      ...calculateCourseDate(6),
      lvl: 2,
      title: "English as a Second Language,ESL Level 2",
      code: "ESLBO",
      pct: 93,
    },
    {
      ...calculateCourseDate(3),
      lvl: 3,
      title: "English as a Second Language,ESL Level 3",
      code: "ESLCO",
      pct: 90,
    },
    {
      ...calculateCourseDate(0),
      lvl: 4,
      title: "English as a Second Language,ESL Level 4",
      code: "ESLDO",
      pct: 91,
    },
  ];

  // Date of Entry = first (earliest) course date
  const dateOfEntry = courseRows.length > 0 ? courseRows[0] : { year: 2025, month: '04' };

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background: white;
      padding: 0;
      margin: 0;
      font-family: Arial, Helvetica, sans-serif;
    }
    .sheet {
      position: relative;
      width: 1122px;
      height: 850px;
      background: #fff;
      margin: 0;
      box-shadow: none;
    }
    .cell { position: absolute; }
    .tiny { font-size: 9px; color: #111; font-weight: 400; }
    .val { font-size: 14px; font-family: 'Times New Roman', Times, serif; color: #000; font-weight: 400; }
    .B { border: 4px solid #111; }
    .b { border: 1px solid #000; }
    .logo { width: 80px; height: 30px; object-fit: contain; }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="cell" style="left: 38px; top: 20px; display: flex; align-items: center; gap: 8px;">
      <img src="${logotBase64}" alt="Logo" class="logo">
      <span style="font-size: 11px; font-weight: 400;">Ministry of Education</span>
    </div>
    
    <div class="cell" style="left: 200px; width: 650px; top: 28px; text-align: center; font-weight: 700; font-size: 18px;">
      ONTARIO STUDENT TRANSCRIPT
    </div>
    
    <div class="cell" style="left: 895px; top: 25px; height: 34px; width: 1px; background-color: #000; z-index: 2;"></div>
    
    <div class="cell" style="left: 716px; top: 40px; font-size: 13px; font-weight: 400;">
      Date of issue - <span style="font-family: 'Times New Roman', Times, serif; color: #000;">${dateOfIssue}</span>
    </div>
    
    <div class="cell" style="left: 920px; top: 37px; font-size: 10px;" class="tiny">Page</div>
    <div class="cell" style="left: 990px; top: 50px; font-size: 10px;" class="tiny">1&nbsp;&nbsp;&nbsp;&nbsp;of&nbsp;&nbsp;&nbsp;&nbsp;1</div>

    <!-- Student box -->
    <div class="cell B" style="left: 34px; top: 66px; width: 1068px; height: 52px;">
      <div class="cell tiny" style="left: 24px; top: 3px; font-weight: 700;">Surname</div>
      <div class="cell val" style="left: 12px; top: 20px; font-weight: 700;">${surname.toUpperCase()}</div>
      
      <div class="cell tiny" style="left: 240px; top: 3px;">Given Name</div>
      <div class="cell" style="left: 233px; top: 18px; font-family: Arial, sans-serif; font-weight: 700; font-size: 12px;">${givenName.toUpperCase()}</div>
      
      <div class="cell tiny" style="left: 496px; top: 3px; font-weight: 700;">OEN/MIN</div>
      <div class="cell val" style="left: 467px; top: 18px; font-weight: 700; font-size: 17px;">${oenMin}</div>
      
      <div class="cell tiny" style="left: 673px; top: 3px;">Student Number</div>
      <div class="cell val" style="left: 672px; top: 20px; font-weight: 700; font-size: 16px;">${formattedStudentNumber}</div>
      
      <div class="cell tiny" style="left: 850px; top: 3px;">Gender</div>
      <div class="cell val" style="left: 857px; top: 24px; font-weight: 700;">${gender}</div>
      
      <div class="cell tiny" style="left: 895px; top: 3px; font-weight: 700;">Date of Birth</div>
      <div class="cell tiny" style="left: 905px; top: 12px; font-size: 8px;">Year</div>
      <div class="cell val" style="left: 897px; top: 25px; font-weight: 700; font-size: 16px;">${dob.year}</div>
      <div class="cell tiny" style="left: 975px; top: 12px; font-size: 8px;">Month</div>
      <div class="cell val" style="left: 975px; top: 25px; font-weight: 700; font-size: 16px;">${dob.month}</div>
      <div class="cell tiny" style="left: 1030px; top: 12px; font-size: 8px;">Day</div>
      <div class="cell val" style="left: 1030px; top: 25px; font-weight: 700; font-size: 16px;">${dob.day}</div>
    </div>

    <!-- School box -->
    <div class="cell B" style="left: 34px; top: 118px; width: 1068px; height: 50px; border-top: none;">
      <div class="cell tiny" style="left: 20px; top: 10px;">Name of District School Board / School Authority</div>
      <div class="cell" style="left: 22px; top: 22px; font-size: 13px; font-weight: 400;">Ottawa District School Board</div>
      
      <div class="cell tiny" style="left: 372px; top: 8px; font-weight: 700;">Number</div>
      <div class="cell" style="left: 372px; top: 22px; font-size: 13px; font-weight: 400;">BSID 667900</div>
      
      <div class="cell tiny" style="left: 490px; top: 8px;">Name of School</div>
      <div class="cell" style="left: 497px; top: 24px; font-size: 13px; font-weight: 400;">Ashwood International Collegiate School</div>
      
      <div class="cell tiny" style="left: 890px; top: 8px;">Date of Entry</div>
      <div class="cell tiny" style="left: 910px; top: 17px; font-size: 8px;">Year</div>
      <div class="cell" style="left: 910px; top: 28px; font-size: 13px; font-weight: normal;">${dateOfEntry.year}</div>
      <div class="cell tiny" style="left: 978px; top: 17px; font-size: 8px;">Month</div>
      <div class="cell" style="left: 978px; top: 28px; font-size: 13px; font-weight: 400;">${dateOfEntry.month}</div>
      <div class="cell tiny" style="left: 1030px; top: 17px; font-size: 8px;">Day</div>
      <div class="cell" style="left: 1030px; top: 28px; font-size: 13px; font-weight: 400;">01</div>
    </div>

    <!-- Main table -->
    <div class="cell B" style="left: 34px; top: 168px; width: 1068px; height: 490px;">
      <!-- Table headers -->
      <div class="cell" style="left: 0; top: 0; width: 100%; height: 44px; border-bottom: 4px solid #111;"></div>
      
      <!-- Column dividers -->
      <div class="cell" style="left: 105px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 175px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 715px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 800px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 848px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 918px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 998px; top: 0; height: 100%; border-left: 4px solid #111;"></div>

      <!-- Header texts -->
      <div class="cell tiny" style="left: 0; width: 105px; top: 2px; text-align: center;">Date</div>
      <div class="cell" style="left: 0; width: 105px; top: 18px; display: flex; justify-content: center; gap: 20px; font-size: 9px;">
        <span>Year</span><span>Month</span>
      </div>
      <div class="cell tiny" style="left: 105px; width: 70px; top: 2px; text-align: center;">Course</div>
      <div class="cell tiny" style="left: 105px; width: 70px; top: 16px; text-align: center;">Grade/Level</div>
      <div class="cell tiny" style="left: 175px; width: 540px; top: 20px; text-align: center;">Course Title</div>
      <div class="cell tiny" style="left: 715px; width: 85px; top: 22px; text-align: center;">Course Code</div>
      <div class="cell tiny" style="left: 800px; width: 48px; top: 14px; text-align: center; font-size: 8px; line-height: 9px;">Percentage<br>Grade</div>
      <div class="cell tiny" style="left: 848px; width: 70px; top: 22px; text-align: center;">Credit</div>
      <div class="cell tiny" style="left: 918px; width: 80px; top: 22px; text-align: center;">Compulsory</div>
      <div class="cell tiny" style="left: 998px; width: 84px; top: 24px; text-align: center;">Note</div>

      <!-- Course rows -->
      ${courseRows
        .map((r, i) => {
          const t = 56 + i * 28;
          return `
          <div class="cell val" style="left: 12px; top: ${t}px;">${r.year}</div>
          <div class="cell val" style="left: 78px; top: ${t}px;">${r.month}</div>
          <div class="cell" style="left: 105px; width: 70px; top: ${t + 2}px; text-align: center; font-size: 11px; font-weight: 400;">${r.lvl}</div>
          <div class="cell" style="left: 188px; top: ${t + 2}px; font-size: 11px; font-weight: 400;">${r.title}</div>
          <div class="cell" style="left: 715px; width: 85px; top: ${t + 2}px; text-align: center; font-size: 11px; font-weight: 400;">${r.code}</div>
          <div class="cell val" style="left: 800px; width: 48px; top: ${t + 2}px; text-align: center; color: #000; font-size: 12px;">${r.pct}</div>
          <div class="cell" style="left: 848px; width: 70px; top: ${t + 2}px; text-align: center; font-size: 11px; font-weight: 400;">1.00</div>
          <div class="cell" style="left: 918px; width: 80px; top: ${t + 2}px; text-align: center; font-size: 12px; font-weight: 400;">X</div>
        `;
        })
        .join("")}
      
      <div class="cell" style="left: 175px; width: 540px; top: 320px; text-align: center; font-size: 11px; font-weight: 400;">
        *** Last Official Entry / Fin du relevé de notes ***
      </div>
    </div>

    <!-- Summary row -->
    <div class="cell B" style="left: 34px; top: 658px; width: 1068px; height: 30px; border-top: none;">
      <div class="cell" style="left: 665px; width: 183px; top: 8px; font-size: 10px; font-weight: 700; text-align: right;">SUMMARY OF CREDITS &rarr;</div>
      <div class="cell" style="left: 848px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 918px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 998px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 860px; top: 8px; font-size: 11px; font-weight: 400;">4.00</div>
      <div class="cell" style="left: 935px; top: 8px; font-size: 11px; font-weight: 400;">4.00</div>
    </div>

    <!-- Requirements row -->
    <div class="cell B" style="left: 34px; top: 688px; width: 1068px; height: 44px;">
      <div class="cell" style="left: 0; width: 205px; top: 4px; text-align: center; font-size: 11px; font-weight: 400;">Community Involvement</div>
      <div class="cell" style="left: 20px; top: 20px; font-size: 11px; font-weight: 400;">
        <span style="display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; border: 1px solid #000; font-size: 10px; margin-right: 6px;"></span>
        <span style="margin-right: 15px;">Completed</span>
        <span style="display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; border: 1px solid #000; font-size: 10px; margin-right: 6px;">✕</span>
        N/A
      </div>
      <div class="cell" style="left: 205px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 205px; width: 267px; top: 4px; text-align: center; font-size: 11px; font-weight: 400;">Provincial Secondary School Literacy Requirement</div>
      <div class="cell" style="left: 225px; top: 22px; font-size: 11px; font-weight: 400;">Successfully Completed</div>
      <div class="cell" style="left: 385px; top: 20px; font-size: 11px; font-weight: 400;">
        <span style="display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; border: 1px solid #000; font-size: 10px; margin-right: 6px;">✕</span>
        N/A
      </div>
      <div class="cell" style="left: 472px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 472px; width: 280px; top: 4px; text-align: center; font-size: 11px; font-weight: 400;">Secondary School Online Learning Requirement</div>
      <div class="cell" style="left: 492px; top: 22px; font-size: 11px; font-weight: 400;">Successfully Completed</div>
      <div class="cell" style="left: 660px; top: 20px; font-size: 11px; font-weight: 400;">
        <span style="display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; border: 1px solid #000; font-size: 10px; margin-right: 6px;">✕</span>
        N/A
      </div>
      <div class="cell" style="left: 752px; top: 0; height: 100%; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 752px; width: 316px; top: 18px; text-align: center; font-size: 11px; font-weight: 400;">Specialized Program</div>
    </div>

    <!-- Diploma row -->
    <div class="cell B" style="left: 34px; top: 732px; width: 1068px; height: 42px; border-top: none;">
      <div class="cell" style="left: 14px; top: 7px; font-size: 11px; font-weight: 400;">Diploma or Certificate</div>
      <div class="cell" style="left: 14px; top: 24px; font-size: 12px; font-weight: 400;">Ontario Secondary School Diploma</div>
      <div class="cell tiny" style="left: 562px; top: 7px; font-size: 8px;">Date of Issue</div>
      <div class="cell tiny" style="left: 570px; top: 17px; font-size: 8px;">Year</div>
      <div class="cell" style="left: 566px; top: 28px; font-size: 11px; font-weight: 400;">${year}</div>
      <div class="cell tiny" style="left: 618px; top: 17px; font-size: 8px;">Month</div>
      <div class="cell" style="left: 618px; top: 28px; font-size: 12px; font-weight: 400;">${String(month).padStart(2, "0")}</div>
      <div class="cell" style="left: 666px; top: 4px; bottom: 0; border-left: 4px solid #111;"></div>
      <div class="cell" style="left: 678px; top: 6px; font-size: 11px; font-weight: 400;">Authorization</div>
      <div class="cell" style="left: 780px; top: 16px; font-size: 13px; font-weight: 400;">Dr. Rashida Suleman</div>
    </div>

    <!-- Footer -->
    <div class="cell" style="left: 38px; top: 782px; width: 1050px; font-size: 10px; line-height: 12px; color: #111;">
      The collection and maintenance of this information are authorized under the Education Act, R.S.O., 1990, c. E.2, s. 266. 
      Users of this information are supervisory officers and the principal and teachers of the school. 
      This is the official record of the student's educational history. 
      The contact person regarding the collection of this information is the principal of the school.<br>
      07-0297E (2013/09) © Queen's Printer for Ontario, 2013
    </div>
  </div>
</body>
</html>
  `;
}
