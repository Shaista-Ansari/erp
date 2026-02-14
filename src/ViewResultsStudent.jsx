// import React, { useState } from "react";

// const ViewResultsStudent = () => {
//   const [rollNumber, setRollNumber] = useState("");
//   const [student, setStudent] = useState(null);

//   // Dummy data (replace with DB/API later)
//   const results = [
//     {
//       roll: "101",
//       name: "Shaista Ansari",
//       class: "10A",
//       subjects: [
//         { name: "Maths", marks: 85 },
//         { name: "Science", marks: 90 },
//         { name: "English", marks: 78 },
//         { name: "History", marks: 88 },
//       ],
//     },
//     {
//       roll: "102",
//       name: "Ali Khan",
//       class: "10A",
//       subjects: [
//         { name: "Maths", marks: 75 },
//         { name: "Science", marks: 80 },
//         { name: "English", marks: 70 },
//         { name: "History", marks: 82 },
//       ],
//     },
//   ];

//   const handleSearch = () => {
//     const found = results.find((s) => s.roll === rollNumber);
//     setStudent(found || null);
//   };

//   return (
//     <div style={{ padding: 20 }}>
//       <h2>🎓 Student Result Portal</h2>
//       <input
//         type="text"
//         placeholder="Enter Roll Number"
//         value={rollNumber}
//         onChange={(e) => setRollNumber(e.target.value)}
//         style={{ padding: "8px", marginRight: "10px" }}
//       />
//       <button onClick={handleSearch} style={{ padding: "8px 16px" }}>
//         Search
//       </button>

//       {student ? (
//         <div style={{ marginTop: 30, border: "1px solid #ccc", padding: 20, borderRadius: 8 }}>
//           <h3>Result for {student.name}</h3>
//           <p><b>Roll No:</b> {student.roll}</p>
//           <p><b>Class:</b> {student.class}</p>

//           <table border="1" cellPadding="10" style={{ marginTop: 20, borderCollapse: "collapse", width: "100%" }}>
//             <thead>
//               <tr style={{ background: "#f2f2f2" }}>
//                 <th>Subject</th>
//                 <th>Marks</th>
//               </tr>
//             </thead>
//             <tbody>
//               {student.subjects.map((subj, i) => (
//                 <tr key={i}>
//                   <td>{subj.name}</td>
//                   <td>{subj.marks}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>

//           <p style={{ marginTop: 20 }}>
//             <b>Total Marks:</b> {student.subjects.reduce((sum, s) => sum + s.marks, 0)} /{" "}
//             {student.subjects.length * 100}
//           </p>
//           <p>
//             <b>Percentage:</b>{" "}
//             {(
//               (student.subjects.reduce((sum, s) => sum + s.marks, 0) /
//                 (student.subjects.length * 100)) *
//               100
//             ).toFixed(2)}
//             %
//           </p>
//         </div>
//       ) : rollNumber !== "" ? (
//         <p style={{ marginTop: 20, color: "red" }}>⚠️ No result found!</p>
//       ) : null}
//     </div>
//   );
// };

// export default ViewResultsStudent;


import React, { useState } from "react";
import { databases } from "./appwriteConfig";
import { DATABASE_ID, RESULTS_COLLECTION_ID } from "./appwriteConfig";
import { Query } from "appwrite";

const ViewResultsStudent = () => {
  const [rollNumber, setRollNumber] = useState("");
  const [student, setStudent] = useState(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!rollNumber) return;

    try {
      const res = await databases.listDocuments(
        DATABASE_ID,
        RESULTS_COLLECTION_ID,
        [Query.equal("rollNo", rollNumber)]
      );

      if (res.documents.length === 0) {
        setStudent(null);
      } else {
        setStudent(res.documents[0]);
      }
      setSearched(true);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch result");
    }
  };

  // parse subjects from DB
  const subjects = student ? JSON.parse(student.subjects || "[]") : [];

  const totalMarks = subjects.reduce(
    (sum, s) => sum + Number(s.marks || 0),
    0
  );

  const maxMarks = subjects.length * 100;

  const percentage = subjects.length
    ? ((totalMarks / maxMarks) * 100).toFixed(2)
    : 0;

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>🎓 Student Result Portal</h2>

        <div style={styles.searchBox}>
          <input
            type="text"
            placeholder="Enter Roll Number"
            value={rollNumber}
            onChange={(e) => setRollNumber(e.target.value)}
            style={styles.input}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <button onClick={handleSearch} style={styles.button}>
            Search
          </button>
        </div>
      </div>

      {student && (
        <div style={styles.resultCard}>
          <h3 style={{ marginBottom: 10 }}>
            Result for {student.name}
          </h3>

          <p>
            <b>Roll No:</b> {student.rollNo}
          </p>
          <p>
            <b>Semester:</b> {student.semester}
          </p>

          <table style={styles.table}>
            <thead>
              <tr style={{ background: "#f3f4f6" }}>
                <th style={styles.th}>Subject</th>
                <th style={styles.th}>Marks</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((subj, i) => (
                <tr key={i}>
                  <td style={styles.td}>{subj.name}</td>
                  <td style={styles.td}>{subj.marks}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ marginTop: 20 }}>
            <p>
              <b>Total Marks:</b> {totalMarks} / {maxMarks}
            </p>
            <p>
              <b>Percentage:</b> {percentage}%
            </p>
          </div>
        </div>
      )}

      {!student && searched && (
        <div style={styles.notFound}>
          ⚠️ No result found for this roll number
        </div>
      )}
    </div>
  );
};

export default ViewResultsStudent;

const styles = {
  page: {
    padding: 24,
    background: "#f5f7fb",
    minHeight: "100vh",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    background: "#fff",
    padding: 20,
    borderRadius: 10,
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    maxWidth: 500,
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 600,
    marginBottom: 12,
  },
  searchBox: {
    display: "flex",
    gap: 10,
  },
  input: {
    flex: 1,
    padding: "10px 12px",
    borderRadius: 6,
    border: "1px solid #ccc",
  },
  button: {
    background: "#2563eb",
    color: "#fff",
    border: "none",
    padding: "10px 16px",
    borderRadius: 6,
    cursor: "pointer",
  },
  resultCard: {
    background: "#fff",
    padding: 20,
    borderRadius: 10,
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    maxWidth: 700,
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: 16,
  },
  th: {
    textAlign: "left",
    padding: 8,
    borderBottom: "1px solid #eee",
  },
  td: {
    padding: 8,
    borderBottom: "1px solid #f1f1f1",
  },
  notFound: {
    marginTop: 20,
    color: "#dc2626",
    fontWeight: 600,
  },
};