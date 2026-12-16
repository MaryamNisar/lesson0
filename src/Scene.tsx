import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox, Sparkles } from "@react-three/drei";
import { useRef, useMemo, useEffect } from "react";
import { Group, MathUtils, CanvasTexture, SRGBColorSpace } from "three";
function Sculpture({ open }: { open: boolean }) {
  const paper = useMemo(() => {
    const el = document.createElement("canvas");
    el.width = 512;
    el.height = 668;
    const ctx = el.getContext("2d")!;
    const gradient = ctx.createLinearGradient(0, 0, 512, 0);
    gradient.addColorStop(0, "#b68d55");
    gradient.addColorStop(0.09, "#f7ebd0");
    gradient.addColorStop(0.92, "#fff8e1");
    gradient.addColorStop(1, "#f5d9a5");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 668);
    ctx.strokeStyle = "#b18940";
    ctx.lineWidth = 2;
    for (const i of [21, 28]) ctx.strokeRect(i, i, 512 - 2 * i, 668 - 2 * i);
    ctx.fillStyle = "#876631";
    ctx.textAlign = "center";
    ctx.font = "34px serif";
    ctx.fillText("✧   ❦   ✧", 256, 85);
    ctx.fillStyle = "#77563070";
    for (let y = 118; y < 606; y += 13)
      for (let x = 58; x < 430; x += 38)
        ctx.fillRect(x, y, 21 + Math.random() * 13, 3);
    const t = new CanvasTexture(el);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => paper.dispose(), [paper]);
  const orbit = useRef<Group>(null!),
    book = useRef<Group>(null!),
    cover = useRef<Group>(null!),
    leaf = useRef<Group>(null!);
  useFrame(({ clock, camera, pointer }, dt) => {
    const t = clock.elapsedTime;
    camera.position.x = MathUtils.damp(
      camera.position.x,
      pointer.x * 0.36,
      4,
      dt,
    );
    camera.position.y = MathUtils.damp(
      camera.position.y,
      pointer.y * 0.27,
      4,
      dt,
    );
    camera.lookAt(0, 0, 0);
    orbit.current.rotation.z = t * 0.34;
    book.current.rotation.set(
      -0.25 + 0.08 * Math.sin(t),
      -0.12 + pointer.x * 0.17,
      0.09,
    );
    book.current.position.y = 0.12 * Math.sin(t * 1.4);
    cover.current.rotation.y = MathUtils.damp(
      cover.current.rotation.y,
      open ? -2.88 : 0,
      4,
      dt,
    );
    leaf.current.rotation.y = -1.5 + 1.4 * Math.cos(t * 1.35);
  });
  return (
    <>
      <ambientLight intensity={1.65} />
      <directionalLight position={[-3, 4, 5]} intensity={3} />
      <group visible={!open}>
        <group position={[0, 1.32, 0]} rotation={[1.28, 0, -0.13]}>
          <group ref={orbit}>
            <mesh>
              <torusGeometry args={[1.89, 0.005, 6, 128]} />
              <meshBasicMaterial color="#dbad53" transparent opacity={0.65} />
            </mesh>
            {[0, 2, 4].map((a, i) => (
              <mesh
                key={a}
                position={[1.89 * Math.cos(a), 1.89 * Math.sin(a), 0]}
              >
                <sphereGeometry args={[0.065 - i * 0.013, 18, 14]} />
                <meshStandardMaterial
                  color="#efb644"
                  metalness={0.42}
                  roughness={0.28}
                />
              </mesh>
            ))}
          </group>
        </group>
        <Sparkles
          count={64}
          size={5}
          scale={[7, 4.6, 1]}
          color="#ebb449"
          speed={0.46}
        />
      </group>
      <group visible={open} ref={book}>
        {[1, -1].map((side) => (
          <group key={side} rotation-y={side === 1 ? 0 : Math.PI}>
            <RoundedBox
              args={[3, 3.9, 0.16]}
              radius={0.07}
              position={[1.5, 0, -0.36 * side]}
            >
              <meshStandardMaterial color="#054130" />
            </RoundedBox>
            <RoundedBox
              args={[2.93, 3.78, 0.31]}
              radius={0.06}
              position={[1.48, 0, -0.14 * side]}
            >
              <meshStandardMaterial map={paper} />
            </RoundedBox>
          </group>
        ))}
        <group ref={cover}>
          <RoundedBox
            args={[2.92, 3.78, 0.04]}
            radius={0.019}
            position={[1.46, 0, 0.055]}
          >
            <meshStandardMaterial map={paper} />
          </RoundedBox>
        </group>
        <group ref={leaf}>
          <mesh position={[1.45, 0, 0.08]}>
            <boxGeometry args={[2.9, 3.76, 0.015]} />
            <meshStandardMaterial map={paper} />
          </mesh>
        </group>
      </group>
    </>
  );
}
export default function Scene({ open }: { open: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 36 }}
      dpr={[1, 1.4]}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
    >
      <Sculpture open={open} />
    </Canvas>
  );
}
