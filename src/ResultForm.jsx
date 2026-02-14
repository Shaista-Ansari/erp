import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./form.css";
import { databases } from "./appwriteConfig.jsx";
import { DATABASE_ID,RESULTS_COLLECTION_ID as COLLECTION_ID } from "./appwriteConfig.jsx";
import { ID } from "appwrite";
const ResultForm = ({data}) => {
  const navigate = useNavigate();

 const [formData, setFormData] = useState({
  rollNo: data?.rollNo || "",
  name: data?.name || "",
  semester: data?.semester || "",
  subjects: data?.subjects
    ? JSON.parse(data.subjects)
    : [
        { name: "", marks: "" },
        { name: "", marks: "" },
        { name: "", marks: "" },
        { name: "", marks: "" },
        { name: "", marks: "" },
        { name: "", marks: "" },
      ],
});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubjectChange = (index, field, value) => {
    const updatedSubjects = [...formData.subjects];
    updatedSubjects[index][field] = value;
    setFormData({ ...formData, subjects: updatedSubjects });
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

  const totalMarks = formData.subjects.reduce(
    (sum, sub) => sum + Number(sub.marks || 0),
    0
  );

  const maxMarks = formData.subjects.length * 100;

  const percentage = Number(
    ((totalMarks / maxMarks) * 100).toFixed(2)
  );

  const dataToSave = {
    rollNo: formData.rollNo,
    name: formData.name,
    semester: formData.semester,
    subjects: JSON.stringify(formData.subjects),
    percentage,
  };

  try {
    if (data?.$id) {
      // UPDATE
      await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_ID,
        data.$id,
        dataToSave
      );
      alert("Student result updated!");
    } else {
      // CREATE
      await databases.createDocument(
        DATABASE_ID,
        COLLECTION_ID,
        ID.unique(),
        dataToSave
      );
      alert("Student result added!");
    }

    navigate("/dashboard");
  } catch (error) {
    console.error(error);
    alert("Error saving data");
  }
};

  return (
    <div className="form-container">
      <h2>Add Student Result</h2>
      <form onSubmit={handleSubmit}>
        <label>Roll Number:</label>
        <input
          type="text"
          name="rollNo"
          value={formData.rollNo}
          onChange={handleChange}
          required
        />

        <label>Student Name:</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <label>Semester:</label>
        <select
          name="semester"
          value={formData.semester}
          onChange={handleChange}
          required
        >
          <option value="">--Select Semester--</option>
          <option value="1">Semester 1</option>
          <option value="2">Semester 2</option>
          <option value="3">Semester 3</option>
          <option value="4">Semester 4</option>
          <option value="5">Semester 5</option>
          <option value="6">Semester 6</option>
        </select>

        <h3>Subjects & Marks</h3>
        {formData.subjects.map((subject, index) => (
          <div className="subject-row" key={index}>
            <input
              type="text"
              placeholder={`Subject ${index + 1} Name`}
              value={subject.name}
              onChange={(e) =>
                handleSubjectChange(index, "name", e.target.value)
              }
              required
            />
            <input
              type="number"
              placeholder="Marks"
              value={subject.marks}
              onChange={(e) =>
                handleSubjectChange(index, "marks", e.target.value)
              }
              required
            />
          </div>
        ))}

        <div className="form-buttons">
          <button type="button" onClick={() => navigate("/dashboard")}>
            Cancel
          </button>
          <button type="submit">Submit</button>
        </div>
      </form>
    </div>
  );
};

export default ResultForm;