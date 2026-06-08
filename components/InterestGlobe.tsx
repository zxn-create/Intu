'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sphere, Html } from '@react-three/drei';

export function InterestGlobe() {
  const cities = [
    { id: "bj", name: "北京", lat: 39.9042, lng: 116.4074, intensity: 0.92, interest: "数码" },
    { id: "sh", name: "上海", lat: 31.2304, lng: 121.4737, intensity: 0.88, interest: "美妆" },
    { id: "gz", name: "广州", lat: 23.1291, lng: 113.2644, intensity: 0.80, interest: "美食" },
    { id: "sz", name: "深圳", lat: 22.5431, lng: 114.0579, intensity: 0.85, interest: "科技" },
    { id: "cd", name: "成都", lat: 30.5728, lng: 104.0668, intensity: 0.75, interest: "穿搭" },
    { id: "hz", name: "杭州", lat: 30.2741, lng: 120.1551, intensity: 0.78, interest: "家居" },
    { id: "wh", name: "武汉", lat: 30.5928, lng: 114.3055, intensity: 0.72, interest: "数码" },
    { id: "xa", name: "西安", lat: 34.3416, lng: 108.9402, intensity: 0.68, interest: "美食" },
  ];

  const latLngToVector = (lat: number, lng: number, radius: number) => {
    const phi = (90 - lat) * Math.PI / 180;
    const theta = lng * Math.PI / 180;
    const x = radius * Math.sin(phi) * Math.cos(theta);
    const y = radius * Math.cos(phi);
    const z = radius * Math.sin(phi) * Math.sin(theta);
    return [x, y, z];
  };

  const interestColor: Record<string, string> = {
    数码: "#3b82f6", 美妆: "#ec4899", 美食: "#f59e0b",
    科技: "#10b981", 穿搭: "#8b5cf6", 家居: "#a855f7"
  };

  return (
    <Canvas camera={{ position: [0, 0, 3.5] }} style={{ height: 500, background: 'transparent' }}>
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <Sphere args={[1.2, 128, 128]}>
        <meshStandardMaterial color="#1e1b4b" roughness={0.3} metalness={0.2} emissive="#1e1b4b" />
      </Sphere>
      <Sphere args={[1.21, 64, 64]}>
        <meshBasicMaterial color="#8b5cf6" wireframe transparent opacity={0.12} />
      </Sphere>
      {cities.map((city) => {
        const [x, y, z] = latLngToVector(city.lat, city.lng, 1.22);
        const color = interestColor[city.interest] || "#c084fc";
        const size = 0.025 + city.intensity * 0.035;
        return (
          <group key={city.id}>
            <mesh position={[x, y, z]}>
              <sphereGeometry args={[size, 24, 24]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
            </mesh>
            <Html distanceFactor={1.5} position={[x * 1.08, y * 1.08, z * 1.08]}>
              <div className="text-[10px] whitespace-nowrap bg-black/70 px-1.5 py-0.5 rounded-full text-white shadow-lg">
                {city.name}
              </div>
            </Html>
          </group>
        );
      })}
      <OrbitControls enableZoom enablePan autoRotate autoRotateSpeed={0.4} enableDamping dampingFactor={0.05} />
    </Canvas>
  );
}