import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import RoboticArm from "./RoboticArm";
import FaultDetector from "./FaultDetector";

const socket = io("http://localhost:3000");

function App() {
  const [data, setData] = useState({});
  const [fault, setFault] = useState(null);

  const [alertHistory, setAlertHistory] = useState([]);
  const [activeFault, setActiveFault] = useState(false);

  useEffect(() => {
    socket.on("machineData", (incoming) => {
      setData(incoming);
      setFault(incoming.fault);

      // New Fault
      if (incoming.fault && !activeFault) {
        setAlertHistory((prev) => [
          ...prev,
          {
            type: incoming.fault.type,
            component: incoming.fault.component,
            part: incoming.fault.part,
            started: new Date().toLocaleTimeString(),
            recovered: "-",
          },
        ]);

        setActiveFault(true);
      }

      // Fault Recovered
      if (!incoming.fault && activeFault) {
        setAlertHistory((prev) => {
          const updated = [...prev];

          for (let i = updated.length - 1; i >= 0; i--) {
            if (updated[i].recovered === "-") {
              updated[i].recovered = new Date().toLocaleTimeString();
              break;
            }
          }

          return updated;
        });

        setActiveFault(false);
      }
    });

    return () => {
      socket.off("machineData");
    };
  }, [activeFault]);

  return (
    <div
      style={{
        background: "#cbd3e4",
        minHeight: "100vh",
        color: "black",
        padding: "20px",
      }}
    >
      <h1>AI Industrial Digital Twin Dashboard</h1>

      <RoboticArm fault={fault} />

      {/* Sensor Data */}
      <div
        style={{
          background: "#a4c3f5",
          padding: "20px",
          borderRadius: "15px",
          marginTop: "20px",
        }}
      >
        <h2>Live Sensor Data</h2>

        <p>🌡 Temperature: {data.temperature}</p>
        <p>📳 Vibration: {data.vibration}</p>
        <p>⚙ Load: {data.load}</p>
      </div>

      {/* Current Fault */}
      <div
        style={{
          background: "#9fb8ef",
          padding: "20px",
          borderRadius: "15px",
          marginTop: "20px",
        }}
      >
        <h2>Current Fault</h2>

        {fault ? (
          <>
            <p>⚠ {fault.type}</p>
            <p>Component: {fault.component}</p>
            <p>Part: {fault.part}</p>
            <p>Message: {fault.message}</p>
            <p>Severity: {fault.severity}</p>
          </>
        ) : (
          <p>✅ Healthy System</p>
        )}
      </div>

      {/* Alert History */}
      <div
        style={{
          background: "#aec9f4",
          padding: "20px",
          borderRadius: "15px",
          marginTop: "20px",
        }}
      >
        <h2>Alert History</h2>

        {alertHistory.length === 0 ? (
          <p>No alerts yet</p>
        ) : (
          [...alertHistory].reverse().map((alert, index) => (
            <div
              key={index}
              style={{
                background: "#bdd2ef",
                padding: "15px",
                marginBottom: "10px",
                borderRadius: "10px",
              }}
            >
              <p>⚠ {alert.type}</p>
              <p>Component: {alert.component}</p>
              <p>Part: {alert.part}</p>
              <p>Started: {alert.started}</p>

              <p>
                Recovered:{" "}
                {alert.recovered === "-" ? "Active" : alert.recovered}
              </p>
            </div>
          ))
        )}
      </div>

      <FaultDetector />
    </div>
  );
}

export default App;
