const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

const upload = multer({
  dest: "uploads/",
});

// ================= MACHINE DATA =================

let machineData = {
  temperature: 25,
  vibration: 9.81,
  load: 0,
};

let currentFault = null;

let alertHistory = [];

// ================= SENSOR ENDPOINT =================

app.post("/sensor", (req, res) => {
  const data = req.body;

  machineData = data;

  if (data.faultDetected === true) {
    currentFault = {
      type: data.faultType,
      component: data.faultComponent,
      part: data.faultPart,
      severity: data.faultSeverity,
      message: data.faultMessage,
      time: new Date().toLocaleTimeString(),
    };

    const lastAlert =
      alertHistory.length > 0 ? alertHistory[alertHistory.length - 1] : null;

    if (
      !lastAlert ||
      lastAlert.type !== currentFault.type ||
      lastAlert.part !== currentFault.part
    ) {
      alertHistory.push(currentFault);
    }

    console.log("FAULT DETECTED:", currentFault);
  } else {
    currentFault = null;
  }

  io.emit("machineData", {
    temperature: machineData.temperature,
    vibration: machineData.vibration,
    load: machineData.load,
    fault: currentFault,
    alertHistory,
  });

  res.status(200).json({
    success: true,
  });
});

// ================= ROBOFLOW DETECTION =================

app.post("/detect-fault", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "No image uploaded",
      });
    }

    console.log("Image received:", req.file.originalname);

    const imagePath = req.file.path;

    const formData = new FormData();

    formData.append("file", fs.createReadStream(imagePath));

    const response = await axios.post(
      "https://detect.roboflow.com/my-first-project-pmpuu/1?api_key=bx1xM7n6b6a9jujzPoP8",
      formData,
      {
        headers: formData.getHeaders(),
        maxBodyLength: Infinity,
      },
    );

    console.log("Roboflow Result:", response.data);

    // Delete uploaded temp file

    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    res.json(response.data);
  } catch (error) {
    console.log("Roboflow Error:");

    if (error.response) {
      console.log(error.response.data);
    } else {
      console.log(error.message);
    }

    res.status(500).json({
      error: "Detection failed",
    });
  }
});

// ================= SOCKET =================

io.on("connection", (socket) => {
  console.log("Client Connected");

  socket.emit("machineData", {
    temperature: machineData.temperature,
    vibration: machineData.vibration,
    load: machineData.load,
    fault: currentFault,
    alertHistory,
  });

  socket.on("disconnect", () => {
    console.log("Client Disconnected");
  });
});

// ================= TEST ROUTE =================

app.get("/", (req, res) => {
  res.send("Industrial AI Dashboard Backend Running");
});

// ================= START SERVER =================

server.listen(3000, () => {
  console.log("Server running on port 3000");
});
