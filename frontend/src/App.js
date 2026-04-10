import React, { useState } from "react";
import axios from "axios";
import * as pdfjsLib from "pdfjs-dist";

// 📊 Chart imports
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

// 🔥 Use LOCAL worker
pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";

function App() {
  const [file, setFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // 📸 PDF → Image
  const generatePreview = async (file) => {
    const reader = new FileReader();

    reader.onload = async function () {
      const typedarray = new Uint8Array(this.result);

      const pdf = await pdfjsLib.getDocument(typedarray).promise;
      const page = await pdf.getPage(1);

      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({
        canvasContext: context,
        viewport: viewport,
      }).promise;

      const image = canvas.toDataURL("image/png");
      setPreviewImage(image);
    };

    reader.readAsArrayBuffer(file);
  };

  // 🔄 Preview toggle
  const handlePreview = async () => {
    if (!file) {
      alert("Select file first");
      return;
    }

    if (showPreview) {
      setShowPreview(false);
    } else {
      await generatePreview(file);
      setShowPreview(true);
    }
  };

  // 📊 Analyze
  const handleUpload = async () => {
    if (!file || !jobDesc) {
      alert("Upload file and enter job description");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("job_description", jobDesc);

      const res = await axios.post(
        "http://localhost:8000/api/resume/upload",
        formData,
      );

      setResult(res.data);
    } catch (err) {
      console.error(err);
      alert("Error uploading!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">Resume Analyzer</h2>

      {/* Upload */}
      <input
        type="file"
        accept=".pdf"
        className="form-control mb-3"
        onChange={(e) => {
          setFile(e.target.files[0]);
          setPreviewImage(null);
          setShowPreview(false);
          setResult(null);
        }}
      />

      {/* Job Description */}
      <textarea
        className="form-control mb-3"
        rows="4"
        placeholder="Enter Job Description"
        value={jobDesc}
        onChange={(e) => setJobDesc(e.target.value)}
      />

      {/* Buttons */}
      <div className="d-flex gap-2">
        <button
          className="btn btn-secondary"
          onClick={handlePreview}
          disabled={!file}
        >
          {showPreview ? "Hide Preview" : "Show Preview"}
        </button>

        <button
          className="btn btn-primary"
          onClick={handleUpload}
          disabled={!file || !jobDesc || loading}
        >
          {loading ? "Analyzing..." : "Analyze Resume"}
        </button>
      </div>

      {/* 📸 Preview */}
      {showPreview && previewImage && (
        <div className="mt-4">
          <h4>📸 Resume Preview</h4>
          <img
            src={previewImage}
            alt="Preview"
            style={{
              width: "100%",
              border: "1px solid #ccc",
              borderRadius: "10px",
            }}
          />
        </div>
      )}

      {/* ================= RESULT DASHBOARD ================= */}
      {result && (
        <div className="mt-5 mb-3 p-4 border rounded shadow">
          <div className="row">
            {/* ================= LEFT BOX: CHART ================= */}
            <div className="col-md-6 mb-3">
              <div className="p-4 border rounded shadow-sm text-center h-100">
                <h4>📊 Score</h4>

                <div style={{ width: "250px", margin: "auto" }}>
                  <Doughnut
                    data={{
                      labels: ["Matched", "Remaining"],
                      datasets: [
                        {
                          data: [result.score, 100 - result.score],
                          backgroundColor: ["#28a745", "#e0e0e0"],
                        },
                      ],
                    }}
                    options={{
                      cutout: "70%",
                    }}
                  />
                </div>

                <h3 className="mt-3 text-success">
                  {result.score.toFixed(2)}%
                </h3>
              </div>
            </div>

            {/* ================= RIGHT BOX: DETAILS ================= */}
            <div className="col-md-6 mb-3">
              <div className="p-4 border rounded shadow-sm h-100">
                {/* ❌ Missing Skills */}
                <div className="mb-4">
                  <h5 className="text-danger">❌ Missing Skills</h5>
                  {result.missing_skills.length > 0 ? (
                    <ul>
                      {result.missing_skills.map((s, i) => (
                        <li key={i}>
                          {s}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-success">No missing skills 🎉</p>
                  )}
                </div>

                {/* 💡 Suggestions */}
                <div className="mb-4">
                  <h5 className="text-primary">💡 Suggestions</h5>
                  <ul className="list-group">
                    {result.suggestions.map((s, i) => (
                      <li key={i} className="list-group-item">
                        {s.split(":")[0]}:<b>{s.split(":")[1]}</b>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* ✅ Skills */}
                <div>
                  <h5 className="text-success">✅ Skills</h5>
                  <div className="d-flex flex-wrap gap-2 mt-3">
                    {result.skills.map((s, i) => (
                      <span key={i} className="badge bg-success p-2">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



export default App;
