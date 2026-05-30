import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { useEffect } from "react";

function Model({ fault }) {
  const { scene } = useGLTF("/models/robotic_arm.glb");

  const PARTS = {
    Base: ["base"],

    Bicep: ["Bicep"],

    Forearm: [
      "fore_arm_part_1",
      "fore_arm_part_3",
      "fore_arm_part_4",
      "fore_arm_part_5",
      "Fore_arm_part_2",
    ],

    Claw: [
      "claw_gripper_1",
      "claw_gripper_1001",
      "claw_holder",
      "claw_holder_2",
    ],
  };

  useEffect(() => {
    scene.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        obj.material = obj.material.clone();

        obj.material.emissive.set("#000000");
        obj.material.emissiveIntensity = 0;
      }
    });

    if (!fault) return;

    const targets = PARTS[fault.part];

    if (!targets) return;

    scene.traverse((obj) => {
      if (obj.isMesh && targets.includes(obj.name)) {
        obj.material = obj.material.clone();

        obj.material.emissive.set("#ff0000");
        obj.material.emissiveIntensity = 3;
      }
    });
  }, [fault, scene]);

  return <primitive object={scene} scale={1.5} position={[0, -1, 0]} />;
}

export default function RoboticArm({ fault }) {
  return (
    <div
      style={{
        height: "500px",
        background: "#f9fafc",
        borderRadius: "15px",
        marginTop: "20px",
      }}
    >
      <Canvas camera={{ position: [4, 3, 5] }}>
        <ambientLight intensity={2} />

        <directionalLight position={[5, 5, 5]} intensity={2} />

        <Model fault={fault} />

        <OrbitControls />
      </Canvas>
    </div>
  );
}
