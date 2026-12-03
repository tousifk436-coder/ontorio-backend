import logot from "./logot.png";

const sans = "Arial, Helvetica, sans-serif";
const serif = "'Times New Roman', Times, serif";
const B = "4px solid #111";
const b = "1px solid #000";

// Applied bold weight to match the printed style
const tiny = {
  fontSize: 9,
  fontFamily: sans,
  color: "#111",
  fontWeight: 400,
};
const val = {
  fontSize: 14,
  fontFamily: serif,
  color: "#000",
  fontWeight: 400,
};
const cell = (extra) => ({ position: "absolute", ...extra });

// Function to calculate course dates based on date of issue
function calculateCourseDates(dateOfIssue) {
  // Parse date format DD/MM/YYYY
  const [day, month, year] = dateOfIssue.split('/').map(num => parseInt(num));
  
  function getDateMonthsBack(monthsBack) {
    const date = new Date(year, month - 1); // month is 0-indexed
    date.setMonth(date.getMonth() - monthsBack);
    return {
      y: date.getFullYear(),
      m: String(date.getMonth() + 1).padStart(2, '0')
    };
  }

  return [
    { ...getDateMonthsBack(9), lvl: 1, title: "English as a Second Language,ESL Level1", code: "ESLAO", pct: 92 },
    { ...getDateMonthsBack(6), lvl: 2, title: "English as a Second Language,ESL Level 2", code: "ESLBO", pct: 93 },
    { ...getDateMonthsBack(3), lvl: 3, title: "English as a Second Language,ESL Level 3", code: "ESLCO", pct: 90 },
    { ...getDateMonthsBack(0), lvl: 4, title: "English as a Second Language,ESL Level 4", code: "ESLDO", pct: 91 }
  ];
}

// column x-positions inside the main table (relative to table left)
const cols = [
  { k: "date", x: 0, w: 105 },
  { k: "lvl", x: 105, w: 70 },
  { k: "title", x: 175, w: 540 },
  { k: "code", x: 715, w: 85 },
  { k: "pct", x: 800, w: 48 },
  { k: "credit", x: 848, w: 70 },
  { k: "comp", x: 918, w: 80 },
  { k: "note", x: 998, w: 84 },
];

const Checkbox = ({ checked, style }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      width: 14,
      height: 14,
      border: b,
      fontSize: 10,
      lineHeight: 1,
      verticalAlign: "middle",
      marginRight: 6,
      fontWeight: 400,
      ...style,
    }}
  >
    {checked ? "✕" : ""}
  </span>
);

export default function Transcript({
  surname = "KAMAL",
  givenName = "SAYED",
  oenMin = "858-970-155",
  studentNumber = "AIC-314",
  gender = "M",
  dateOfIssue = "15/01/2026",
  dob = { year: "1994", month: "03", day: "18" }
}) {
  // Calculate rows based on date of issue
  const rows = calculateCourseDates(dateOfIssue);
  
  // Date of Entry = first (earliest) course date
  const dateOfEntry = rows.length > 0 ? rows[0] : { y: 2025, m: '04' };
  
  // Ensure student number has AIC- prefix
  const formattedStudentNumber = studentNumber.startsWith('AIC') ? studentNumber : `AIC-${studentNumber}`;
  return (
    <div
      style={{
        background: "#e5e7eb",
        padding: 24,
        minHeight: "100vh",
        overflow: "auto",
      }}
    >
      {/* Removed outer border, added subtle shadow, adjusted height to 790 */}
      <div
        style={{
          position: "relative",
          width: 1122,
          height: 850,
          background: "#fff",
          margin: "0 auto",
          fontFamily: sans,
          boxSizing: "border-box",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 420,
            width: "100%",
            textAlign: "center",
            fontSize: 48,
            fontWeight: 700,
            color: "#999",
            opacity: 0.45,
            transform: "rotate(-20deg)",
            pointerEvents: "none",
            zIndex: 10,
          }}
        ></div>
        {/* Header */}
        <div
          style={cell({
            left: 38,
            top: 20,
            display: "flex",
            alignItems: "center",
            gap: 8,
          })}
        >
          <img
            src={logot}
            alt="Logo"
            style={{
              width: 80,
              height: 30,
              objectFit: "contain",
            }}
          />
          <span style={{ fontSize: 11, fontWeight: 400 }}>
            Ministry of Education
          </span>
        </div>
        <div
          style={cell({
            left: 200,
            width: 650,
            top: 28,
            textAlign: "center",
            fontWeight: 700,
            fontSize: 18,
          })}
        >
          ONTARIO STUDENT TRANSCRIPT
        </div>
        <div
          style={cell({
            left: 895,
            top: 25,
            height: 34,
            width: 1,
            backgroundColor: "#000",
            zIndex: 2,
          })}
        />

        <div
          style={cell({ left: 716, top: 40, fontSize: 13, fontWeight: 400 })}
        >
          Date of issue -{" "}
          <span style={{ fontFamily: serif, color: "#000" }}>{dateOfIssue}</span>
        </div>
        <div
          style={cell({
            left: 895,
            top: 28,
            height: 32,
            borderLeft: "1px solid #000",
          })}
        />
        <div style={cell({ left: 920, top: 37, ...tiny, fontSize: 10 })}>
          Page
        </div>
        <div style={cell({ left: 990, top: 50, ...tiny, fontSize: 10 })}>
          1&nbsp;&nbsp;&nbsp;&nbsp;of&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;1
        </div>

        {/* Student box */}
        <div
          style={cell({
            left: 34,
            top: 66,
            width: 1068,
            height: 52,
            border: B,
          })}
        >
          <div style={cell({ left: 24, top: 3, ...tiny, fontWeight: 700 })}>
            Surname
          </div>
          <div style={cell({ left: 12, top: 20, ...val, fontWeight: 700 })}>
            {surname.toUpperCase()}
          </div>
          <div style={cell({ left: 240, top: 3, ...tiny })}>Given Name</div>
          <div
            style={cell({
              left: 233,
              top: 18,
              ...val,
              fontFamily: sans,
              fontWeight: 700,
              fontSize: 12,
            })}
          >
            {givenName.toUpperCase()}
          </div>
          <div style={cell({ left: 496, top: 3, ...tiny, fontWeight: 700 })}>
            OEN/MIN
          </div>
          <div
            style={cell({
              left: 467,
              top: 18,
              ...val,
              fontWeight: 700,
              fontSize: 17,
            })}
          >
            {oenMin}
          </div>
          <div style={cell({ left: 673, top: 3, ...tiny })}>Student Number</div>
          <div
            style={cell({
              left: 672,
              top: 20,
              ...val,
              fontWeight: 700,
              fontSize: 16,
            })}
          >
            {formattedStudentNumber}
          </div>
          <div style={cell({ left: 850, top: 3, ...tiny })}>Gender</div>
          <div style={cell({ left: 857, top: 24, ...val, fontWeight: 700 })}>
            {gender}
          </div>
          <div style={cell({ left: 895, top: 3, ...tiny, fontWeight: 700 })}>
            Date of Birth
          </div>
          <div style={cell({ left: 905, top: 12, ...tiny, fontSize: 8 })}>
            Year
          </div>
          <div
            style={cell({
              left: 897,
              top: 25,
              ...val,
              fontWeight: 700,
              fontSize: 16,
            })}
          >
            {dob.year}
          </div>
          <div style={cell({ left: 975, top: 12, ...tiny, fontSize: 8 })}>
            Month
          </div>
          <div
            style={cell({
              left: 975,
              top: 25,
              ...val,
              fontWeight: 700,
              fontSize: 16,
            })}
          >
            {dob.month}
          </div>
          <div style={cell({ left: 1030, top: 12, ...tiny, fontSize: 8 })}>
            Day
          </div>
          <div
            style={cell({
              left: 1030,
              top: 25,
              ...val,
              fontWeight: 700,
              fontSize: 16,
            })}
          >
            {dob.day}
          </div>
        </div>

        {/* School box */}
        <div
          style={cell({
            left: 34,
            top: 118,
            width: 1068,
            height: 50,
            border: B,
            borderTop: "none",
          })}
        >
          <div style={cell({ left: 20, top: 10, ...tiny })}>
            Name of District School Board / School Authority
          </div>
          <div
            style={cell({
              left: 22,
              top: 22,
              fontSize: 13,
              fontWeight: 400,
            })}
          >
            Ottawa District School Board
          </div>
          <div style={cell({ left: 372, top: 8, ...tiny, fontWeight: 700 })}>
            Number
          </div>
          <div
            style={cell({
              left: 372,
              top: 22,
              fontSize: 13,
              fontWeight: 400,
            })}
          >
            BSID 667900
          </div>
          <div style={cell({ left: 490, top: 8, ...tiny })}>Name of School</div>
          <div
            style={cell({
              left: 497,
              top: 24,
              fontSize: 13,
              fontWeight: 400,
            })}
          >
            Ashwood International Collegiate School
          </div>
          <div style={cell({ left: 890, top: 8, ...tiny })}>Date of Entry</div>
          <div style={cell({ left: 910, top: 17, ...tiny, fontSize: 8 })}>
            Year
          </div>
          <div
            style={cell({
              left: 910,
              top: 28,
              fontSize: 13,
              fontWeight: "normal",
            })}
          >
            {dateOfEntry.y}
          </div>
          <div style={cell({ left: 978, top: 17, ...tiny, fontSize: 8 })}>
            Month
          </div>
          <div
            style={cell({
              left: 978,
              top: 28,
              fontSize: 13,
              fontWeight: 400,
            })}
          >
            {dateOfEntry.m}
          </div>
          <div style={cell({ left: 1030, top: 17, ...tiny, fontSize: 8 })}>
            Day
          </div>
          <div
            style={cell({
              left: 1030,
              top: 28,
              fontSize: 13,
              fontWeight: 400,
            })}
          >
            01
          </div>
        </div>

        {/* Main table - height reduced to 430 */}
        <div
          style={cell({
            left: 34,
            top: 168,
            width: 1068,
            height: 490,
            border: B,
          })}
        >
          <div
            style={cell({
              left: 0,
              top: 0,
              width: "100%",
              height: 44,
              borderBottom: B,
            })}
          />
          {cols.slice(1).map((c) => (
            <div
              key={c.k}
              style={cell({ left: c.x, top: 0, height: "100%", borderLeft: B })}
            />
          ))}

          {/* Centered Header Texts */}
          <div
            style={cell({
              left: 0,
              width: 105,
              top: 2,
              textAlign: "center",
              ...tiny,
            })}
          >
            Date
          </div>
          <div
            style={cell({
              left: 0,
              width: 105,
              top: 18,
              display: "flex",
              justifyContent: "center",
              gap: 20,
              ...tiny,
            })}
          >
            <span>Year</span>
            <span>Month</span>
          </div>

          <div
            style={cell({
              left: 105,
              width: 70,
              top: 2,
              textAlign: "center",
              ...tiny,
            })}
          >
            Course
          </div>
          <div
            style={cell({
              left: 105,
              width: 70,
              top: 16,
              textAlign: "center",
              ...tiny,
            })}
          >
            Grade/Level
          </div>

          <div
            style={cell({
              left: 175,
              width: 540,
              top: 20,
              textAlign: "center",
              ...tiny,
            })}
          >
            Course Title
          </div>

          <div
            style={cell({
              left: 715,
              width: 85,
              top: 22,
              textAlign: "center",
              ...tiny,
            })}
          >
            Course Code
          </div>

          <div
            style={cell({
              left: 800,
              width: 48,
              top: 14,
              textAlign: "center",
              ...tiny,
              fontSize: 8,
              lineHeight: "9px",
            })}
          >
            Percentage
            <br />
            Grade
          </div>

          <div
            style={cell({
              left: 848,
              width: 70,
              top: 22,
              textAlign: "center",
              ...tiny,
            })}
          >
            Credit
          </div>

          <div
            style={cell({
              left: 918,
              width: 80,
              top: 22,
              textAlign: "center",
              ...tiny,
            })}
          >
            Compulsory
          </div>

          <div
            style={cell({
              left: 998,
              width: 84,
              top: 24,
              textAlign: "center",
              ...tiny,
            })}
          >
            Note
          </div>

          {/* Course Rows */}
          {rows.map((r, i) => {
            const t = 56 + i * 28;
            return (
              <div key={r.code}>
                <div style={cell({ left: 12, top: t, ...val })}>{r.y}</div>
                <div style={cell({ left: 78, top: t, ...val })}>{r.m}</div>
                <div
                  style={cell({
                    left: 105,
                    width: 70,
                    top: t + 2,
                    textAlign: "center",
                    fontSize: 11,
                    fontWeight: 400,
                  })}
                >
                  {r.lvl}
                </div>
                <div
                  style={cell({
                    left: 188,
                    top: t + 2,
                    fontSize: 11,
                    fontWeight: 400,
                  })}
                >
                  {r.title}
                </div>
                <div
                  style={cell({
                    left: 715,
                    width: 85,
                    top: t + 2,
                    textAlign: "center",
                    fontSize: 11,
                    fontWeight: 400,
                  })}
                >
                  {r.code}
                </div>
                <div
                  style={cell({
                    left: 800,
                    width: 48,
                    top: t + 2,
                    textAlign: "center",
                    ...val,
                    color: "#000",
                    fontSize: 12,
                  })}
                >
                  {r.pct}
                </div>
                <div
                  style={cell({
                    left: 848,
                    width: 70,
                    top: t + 2,
                    textAlign: "center",
                    fontSize: 11,
                    fontWeight: 400,
                  })}
                >
                  1.00
                </div>
                <div
                  style={cell({
                    left: 918,
                    width: 80,
                    top: t + 2,
                    textAlign: "center",
                    fontSize: 12,
                    fontWeight: 400,
                  })}
                >
                  X
                </div>
              </div>
            );
          })}
          <div
            style={cell({
              left: 175,
              width: 540,
              top: 320,
              textAlign: "center",
              fontSize: 11,
              fontWeight: 400,
            })}
          >
            *** Last Official Entry / Fin du relevé de notes ***
          </div>
        </div>

        {/* Summary row */}
        <div
          style={cell({
            left: 34,
            top: 658,
            width: 1068,
            height: 30,
            border: B,
            borderTop: "none",
          })}
        >
          <div
            style={cell({
              left: 665,
              width: 183,
              top: 8,
              fontSize: 10,
              fontWeight: 700,
              textAlign: "right",
            })}
          >
            SUMMARY OF CREDITS &rarr;
          </div>
          <div
            style={cell({ left: 848, top: 0, height: "100%", borderLeft: B })}
          />
          <div
            style={cell({ left: 918, top: 0, height: "100%", borderLeft: B })}
          />
          <div
            style={cell({ left: 998, top: 0, height: "100%", borderLeft: B })}
          />
          <div
            style={cell({
              left: 860,
              top: 8,
              fontSize: 11,
              fontWeight: 400,
            })}
          >
            4.00
          </div>
          <div
            style={cell({
              left: 935,
              top: 8,
              fontSize: 11,
              fontWeight: 400,
            })}
          >
            4.00
          </div>
        </div>

        {/* Requirements row */}
        <div
          style={cell({
            left: 34,
            top: 688,
            width: 1068,
            height: 44,
            border: B,
          })}
        >
          <div
            style={cell({
              left: 0,
              width: 205,
              top: 4,
              textAlign: "center",
              fontSize: 11,
              fontWeight: 400,
            })}
          >
            Community Involvement
          </div>
          <div
            style={cell({
              left: 20,
              top: 20,
              display: "flex",
              alignItems: "center",
              fontSize: 11,
              fontWeight: 400,
            })}
          >
            <Checkbox checked={false} />{" "}
            <span style={{ marginRight: 15 }}>Completed</span>
            <Checkbox checked={true} /> N/A
          </div>
          <div
            style={cell({ left: 205, top: 0, height: "100%", borderLeft: B })}
          />

          <div
            style={cell({
              left: 205,
              width: 267,
              top: 4,
              textAlign: "center",
              fontSize: 11,
              fontWeight: 400,
            })}
          >
            Provincial Secondary School Literacy Requirement
          </div>
          <div
            style={cell({
              left: 225,
              top: 22,
              fontSize: 11,
              fontWeight: 400,
            })}
          >
            Successfully Completed
          </div>
          <div
            style={cell({
              left: 385,
              top: 20,
              display: "flex",
              alignItems: "center",
              fontSize: 11,
              fontWeight: 400,
            })}
          >
            <Checkbox checked={true} /> N/A
          </div>
          <div
            style={cell({ left: 472, top: 0, height: "100%", borderLeft: B })}
          />

          <div
            style={cell({
              left: 472,
              width: 280,
              top: 4,
              textAlign: "center",
              fontSize: 11,
              fontWeight: 400,
            })}
          >
            Secondary School Online Learning Requirement
          </div>
          <div
            style={cell({
              left: 492,
              top: 22,
              fontSize: 11,
              fontWeight: 400,
            })}
          >
            Successfully Completed
          </div>
          <div
            style={cell({
              left: 660,
              top: 20,
              display: "flex",
              alignItems: "center",
              fontSize: 11,
              fontWeight: 400,
            })}
          >
            <Checkbox checked={true} /> N/A
          </div>
          <div
            style={cell({ left: 752, top: 0, height: "100%", borderLeft: B })}
          />

          <div
            style={cell({
              left: 752,
              width: 316,
              top: 18,
              textAlign: "center",
              fontSize: 11,
              fontWeight: 400,
            })}
          >
            Specialized Program
          </div>
        </div>

        {/* Diploma row */}
        <div
          style={cell({
            left: 34,
            top: 732,
            width: 1068,
            height: 42,
            border: B,
            borderTop: "none",
          })}
        >
          <div style={cell({ left: 14, top: 7, fontSize: 11, fontWeight: 400 })}
          >
            Diploma or Certificate
          </div>
          <div
            style={cell({
              left: 14,
              top: 24,
              fontSize: 12,
              fontWeight: 400,
            })}
          >
            Ontario Secondary School Diploma
          </div>
          <div style={cell({ left: 562, top: 7, ...tiny, fontSize: 8 })}>
            Date of Issue
          </div>

          <div style={cell({ left: 570, top: 17, ...tiny, fontSize: 8 })}>
            Year
          </div>

          <div
            style={cell({
              left: 566,
              top: 28,
              fontSize: 11,
              fontWeight: 400,
            })}
          >
            2026
          </div>

          <div style={cell({ left: 618, top: 17, ...tiny, fontSize: 8 })}>
            Month
          </div>

          <div
            style={cell({
              left: 618,
              top: 28,
              fontSize: 12,
              fontWeight: 400,
            })}
          >
            01
          </div>

          <div
            style={cell({
              left: 666,
              top: 4,
              bottom: 0,
              borderLeft: B,
            })}
          />
          <div
            style={cell({
              left: 678,
              top: 6,
              fontSize: 11,
              fontWeight: 400,
            })}
          >
            Authorization
          </div>
          <div
            style={cell({
              left: 780,
              top: 16,
              fontSize: 13,
              fontWeight: 400,
            })}
          >
            Dr. Rashida Suleman
          </div>
        </div>

        {/* Footer text - properly contained */}
        <div
          style={cell({
            left: 38,
            top: 782,
            width: 1050,
            fontSize: 10,
            lineHeight: "12px",
            fontFamily: sans,
            color: "#111",
          })}
        >
          The collection and maintenance of this information are authorized
          under the Education Act, R.S.O., 1990, c. E.2, s. 266. Users of this
          information are supervisory officers and the principal and teachers of
          the school. This is the official record of the student's educational
          history. The contact person regarding the collection of this
          information is the principal of the school.
          <br />
          07-0297E (2013/09) © Queen's Printer for Ontario, 2013
        </div>
      </div>
    </div>
  );
}
