import { useState } from "react";
import axios from "axios";

function FaultDetector() {
  const [preview, setPreview] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(false);

  const uploadImage = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setLoading(true);

    // Clear previous prediction
    setPredictions([]);

    // Show preview
    setPreview(URL.createObjectURL(file));

    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await axios.post(
        "http://localhost:3000/detect-fault",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      console.log("Roboflow Response:", response.data);

      setPredictions(response.data.predictions || []);
    } catch (error) {
      console.error(error);
      alert("Detection Failed");
    }

    setLoading(false);

    // Allow selecting same image again
    e.target.value = "";
  };

  return (
    <div
      style={{
        background: "#6a81a6",
        padding: "20px",
        borderRadius: "15px",
        marginTop: "20px",
      }}
    >
      <h2>AI Mechanical Fault Detection</h2>

      <input type="file" accept="image/*" onChange={uploadImage} />

      <br />
      <br />

      {preview && (
        <img
          src={preview}
          alt="preview"
          style={{
            width: "300px",
            borderRadius: "10px",
          }}
        />
      )}

      <br />
      <br />

      {loading && <p>🔍 AI analyzing image...</p>}

      {!loading && predictions.length > 0 && (
        <div>
          <h3>Detected Faults</h3>

          {predictions.map((item, index) => (
            <div
              key={index}
              style={{
                background: "#6e8db9",
                padding: "10px",
                marginBottom: "10px",
                borderRadius: "8px",
              }}
            >
              <p>
                <strong>Fault:</strong> {item.class}
              </p>

              <p>
                <strong>Confidence:</strong>{" "}
                {(item.confidence * 100).toFixed(1)}%
              </p>
            </div>
          ))}
        </div>
      )}

      {!loading && preview && predictions.length === 0 && (
        <p>✅ No fault detected</p>
      )}
    </div>
  );
}

export default FaultDetector;
