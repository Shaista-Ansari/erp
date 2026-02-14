// import { useState } from "react";
// import { Pencil, Trash2 } from "lucide-react";

// const studentData = [
//   { rollNo: "CS2021001", name: "Shaista Ansari", semester: "Semester 6", percentage: 92.5 },
//   { rollNo: "CS2021002", name: "Swapnali", semester: "Semester 6", percentage: 87.8 },
//   { rollNo: "ME2021015", name: "Disha", semester: "Semester 4", percentage: 75.1 },
//   { rollNo: "ECE2021008", name: "Vaibhav", semester: "Semester 5", percentage: 89.2 },
//   { rollNo: "CE2021012", name: "Afsan", semester: "Semester 3", percentage: 68.4 },
// ];

// export default function ViewResults() {
//   const [search, setSearch] = useState("");
//   const [semester, setSemester] = useState("All Semesters");
//   const [branch, setBranch] = useState("All Branches");

//   const filteredData = studentData.filter(
//     (s) =>
//       (s.name.toLowerCase().includes(search.toLowerCase()) ||
//         s.rollNo.toLowerCase().includes(search.toLowerCase())) &&
//       (semester === "All Semesters" || s.semester === semester) &&
//       (branch === "All Branches" || s.rollNo.startsWith(branch))
//   );

//   return (
//     <div className="p-6 bg-gray-50 min-h-screen">
//       <h2 className="text-xl font-semibold">View Results</h2>
//       <p className="text-gray-500 mb-4">Manage and view student results</p>

//       <div className="bg-white shadow rounded-lg p-4 mb-6 flex flex-col md:flex-row gap-4 items-center">
//         <input
//           type="text"
//           placeholder="Enter name or roll number..."
//           value={search}
//           onChange={(e) => setSearch(e.target.value)}
//           className="border rounded p-2 flex-1"
//         />

//         <select
//           value={semester}
//           onChange={(e) => setSemester(e.target.value)}
//           className="border rounded p-2"
//         >
//           <option>All Semesters</option>
//           <option>Semester 3</option>
//           <option>Semester 4</option>
//           <option>Semester 5</option>
//           <option>Semester 6</option>
//         </select>

//         <select
//           value={branch}
//           onChange={(e) => setBranch(e.target.value)}
//           className="border rounded p-2"
//         >
//           <option>All Branches</option>
//           <option value="CS">CS</option>
//           <option value="ME">ME</option>
//           <option value="ECE">ECE</option>
//           <option value="CE">CE</option>
//         </select>

//         <button
//           onClick={() => {
//             setSearch("");
//             setSemester("All Semesters");
//             setBranch("All Branches");
//           }}
//           className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-100"
//         >
//           Reset Filters
//         </button>
//       </div>

//       <div className="bg-white shadow rounded-lg p-4">
//         <div className="flex justify-between items-center mb-4">
//           <p>
//             Showing {filteredData.length} of {studentData.length} results
//           </p>
//           <button className="px-4 py-2 bg-green-500 text-white rounded">
//             Export
//           </button>
//         </div>

//         <table className="w-full border-collapse">
//           <thead>
//             <tr className="bg-gray-100 text-left">
//               <th className="p-2">Roll No</th>
//               <th className="p-2">Name</th>
//               <th className="p-2">Semester</th>
//               <th className="p-2">Percentage</th>
//               <th className="p-2">Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {filteredData.map((student, i) => (
//               <tr key={i} className="border-b hover:bg-gray-50">
//                 <td className="p-2">{student.rollNo}</td>
//                 <td className="p-2 flex items-center gap-2">
//                   {student.name}
//                 </td>
//                 <td className="p-2">{student.semester}</td>
//                 <td className="p-2">
//                   <span
//                     className={`px-2 py-1 rounded text-white text-sm ${
//                       student.percentage >= 85
//                         ? "bg-green-500"
//                         : student.percentage >= 70
//                         ? "bg-yellow-500"
//                         : "bg-red-500"
//                     }`}
//                   >
//                     {student.percentage}%
//                   </span>
//                 </td>
//                 <td className="p-2 flex gap-2">
//                   <button className="p-2 border rounded hover:bg-gray-100">
//                     <Pencil size={16} />
//                   </button>
//                   <button className="p-2 border rounded hover:bg-gray-100">
//                     <Trash2 size={16} />
//                   </button>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>

//         <div className="flex justify-between items-center mt-4">
//           <p>Showing 1 to 5 of 45 results</p>
//           <div className="flex gap-2">
//             <button className="px-3 py-1 border rounded bg-blue-500 text-white">
//               1
//             </button>
//             <button className="px-3 py-1 border rounded">2</button>
//             <button className="px-3 py-1 border rounded">3</button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }



import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { databases } from "./appwriteConfig";
import { DATABASE_ID, RESULTS_COLLECTION_ID } from "./appwriteConfig";
import { Query } from "appwrite";
import { useNavigate } from "react-router-dom";

export default function ViewResults() {
  const [roll, setRoll] = useState("");
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const searchStudent = async () => {
    if (!roll) return;

    setLoading(true);
    setStudent(null);

    try {
      const res = await databases.listDocuments(
        DATABASE_ID,
        RESULTS_COLLECTION_ID,
        [Query.equal("rollNo", roll)]
      );

      if (res.documents.length === 0) {
        alert("No student found");
      } else {
        setStudent(res.documents[0]);
      }
    } catch (err) {
      console.error(err);
      alert("Search failed");
    }

    setLoading(false);
  };

  const handleDelete = async () => {
    if (!student) return;
    if (!confirm("Delete this result?")) return;

    try {
      await databases.deleteDocument(
        DATABASE_ID,
        RESULTS_COLLECTION_ID,
        student.$id
      );
      alert("Deleted");
      setStudent(null);
      setRoll("");
    } catch (err) {
      alert("Delete failed");
    }
  };

  const percentColor = (p) => {
    if (p >= 85) return "#16a34a";
    if (p >= 70) return "#eab308";
    return "#dc2626";
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>View Student Result</h2>
        <p style={styles.subtitle}>
          Enter roll number to view student result
        </p>

        <div style={styles.searchBox}>
          <input
            style={styles.input}
            placeholder="Enter Roll Number..."
            value={roll}
            onChange={(e) => setRoll(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && searchStudent()}
          />
          <button style={styles.searchBtn} onClick={searchStudent}>
            {loading ? "Searching..." : "Search"}
          </button>
        </div>
      </div>

      {student && (
        <div style={styles.resultCard}>
          <div style={styles.row}>
            <div>
              <div style={styles.label}>Roll No</div>
              <div style={styles.value}>{student.rollNo}</div>
            </div>
            <div>
              <div style={styles.label}>Name</div>
              <div style={styles.value}>{student.name}</div>
            </div>
            <div>
              <div style={styles.label}>Semester</div>
              <div style={styles.value}>{student.semester}</div>
            </div>
            <div>
              <div style={styles.label}>Percentage</div>
              <div
                style={{
                  ...styles.percentBadge,
                  background: percentColor(student.percentage),
                }}
              >
                {student.percentage}%
              </div>
            </div>
          </div>

          <h3 style={{ marginTop: 20 }}>Subjects</h3>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Subject</th>
                <th style={styles.th}>Marks</th>
              </tr>
            </thead>
            <tbody>
              {JSON.parse(student.subjects || "[]").map((s, i) => (
                <tr key={i}>
                  <td style={styles.td}>{s.name}</td>
                  <td style={styles.td}>{s.marks}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={styles.actions}>
            <button
              style={styles.editBtn}
              onClick={() => navigate(`/edit/${student.$id}`)}
            >
              <Pencil size={16} /> Edit
            </button>

            <button style={styles.deleteBtn} onClick={handleDelete}>
              <Trash2 size={16} /> Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    padding: 24,
    background: "#f5f7fb",
    minHeight: "100vh",
    fontFamily: "Inter, sans-serif",
  },
  card: {
    background: "#fff",
    padding: 20,
    borderRadius: 10,
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    maxWidth: 600,
    marginBottom: 20,
  },
  title: { fontSize: 22, fontWeight: 600 },
  subtitle: { color: "#6b7280", marginBottom: 16 },
  searchBox: { display: "flex", gap: 10 },
  input: {
    flex: 1,
    padding: "10px 12px",
    borderRadius: 6,
    border: "1px solid #d1d5db",
  },
  searchBtn: {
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
    maxWidth: 800,
  },
  row: {
    display: "grid",
    gridTemplateColumns: "repeat(4,1fr)",
    gap: 16,
  },
  label: { fontSize: 12, color: "#6b7280" },
  value: { fontWeight: 600 },
  percentBadge: {
    color: "#fff",
    padding: "4px 8px",
    borderRadius: 6,
    display: "inline-block",
    fontWeight: 600,
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: 10,
  },
  th: {
    textAlign: "left",
    padding: 8,
    borderBottom: "1px solid #eee",
    background: "#fafafa",
  },
  td: {
    padding: 8,
    borderBottom: "1px solid #f1f1f1",
  },
  actions: {
    display: "flex",
    gap: 10,
    marginTop: 20,
  },
  editBtn: {
    background: "#2563eb",
    color: "#fff",
    border: "none",
    padding: "8px 12px",
    borderRadius: 6,
    display: "flex",
    gap: 6,
    alignItems: "center",
    cursor: "pointer",
  },
  deleteBtn: {
    background: "#dc2626",
    color: "#fff",
    border: "none",
    padding: "8px 12px",
    borderRadius: 6,
    display: "flex",
    gap: 6,
    alignItems: "center",
    cursor: "pointer",
  },
};