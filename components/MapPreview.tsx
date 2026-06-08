"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { 
  Maximize, Minimize, TrendingUp, Users, Globe, 
  ZoomIn, ZoomOut, Download, Award, Zap, RotateCw,
  RefreshCw
} from 'lucide-react';

// ==================== 城市数据（15个核心城市）====================
interface CityData {
  name: string;
  value: number;
  interest: string;
  users: number;
  growth: number;
  hotScore: number;
  color: string;
  lng: number;
  lat: number;
  description: string;
  tags: string[];
}

const CITIES: CityData[] = [
  { name: '北京', value: 98, interest: '数码', users: 23400, growth: 18, hotScore: 96, color: '#ff3366', lng: 116.4074, lat: 39.9042, description: '中国科技创新中心', tags: ['数码', '科技'] },
  { name: '上海', value: 96, interest: '美妆', users: 18700, growth: 22, hotScore: 94, color: '#ff6633', lng: 121.4737, lat: 31.2304, description: '时尚之都', tags: ['美妆', '时尚'] },
  { name: '广州', value: 94, interest: '美食', users: 15600, growth: 15, hotScore: 91, color: '#ff9933', lng: 113.2644, lat: 23.1291, description: '美食天堂', tags: ['美食', '餐饮'] },
  { name: '深圳', value: 95, interest: '科技', users: 19800, growth: 28, hotScore: 93, color: '#33ff66', lng: 114.0579, lat: 22.5431, description: '科技之都', tags: ['科技', '数码'] },
  { name: '成都', value: 92, interest: '穿搭', users: 12300, growth: 20, hotScore: 88, color: '#9966ff', lng: 104.0668, lat: 30.5728, description: '时尚潮流之都', tags: ['穿搭', '时尚'] },
  { name: '杭州', value: 93, interest: '家居', users: 11200, growth: 16, hotScore: 89, color: '#aa66ff', lng: 120.1551, lat: 30.2741, description: '电商之都', tags: ['家居', '电商'] },
  { name: '武汉', value: 89, interest: '数码', users: 9800, growth: 14, hotScore: 85, color: '#3399ff', lng: 114.3055, lat: 30.5931, description: '大学之城', tags: ['数码', '教育'] },
  { name: '西安', value: 87, interest: '美食', users: 8700, growth: 12, hotScore: 82, color: '#ffaa33', lng: 108.9402, lat: 34.3416, description: '历史古都', tags: ['美食', '历史'] },
  { name: '重庆', value: 86, interest: '美食', users: 10500, growth: 19, hotScore: 81, color: '#ffcc44', lng: 106.5044, lat: 29.5582, description: '火锅之都', tags: ['美食', '旅游'] },
  { name: '南京', value: 88, interest: '科技', users: 9200, growth: 17, hotScore: 83, color: '#33ff88', lng: 118.7674, lat: 32.0415, description: '科教重镇', tags: ['科技', '教育'] },
  { name: '长沙', value: 88, interest: '美食', users: 9500, growth: 24, hotScore: 84, color: '#ffaa55', lng: 112.9388, lat: 28.2282, description: '娱乐之都', tags: ['美食', '娱乐'] },
  { name: '昆明', value: 83, interest: '旅行', users: 7500, growth: 17, hotScore: 76, color: '#33cccc', lng: 102.8320, lat: 24.8801, description: '春城花都', tags: ['旅行', '花卉'] },
  { name: '哈尔滨', value: 79, interest: '旅行', users: 6500, growth: 11, hotScore: 70, color: '#3399ff', lng: 126.6424, lat: 45.7567, description: '冰雪之都', tags: ['旅行', '冰雪'] },
  { name: '郑州', value: 84, interest: '数码', users: 8900, growth: 18, hotScore: 80, color: '#44aaff', lng: 113.6253, lat: 34.7466, description: '中原中心', tags: ['数码', '消费'] },
  { name: '乌鲁木齐', value: 76, interest: '旅行', users: 5500, growth: 10, hotScore: 68, color: '#66cc88', lng: 87.6168, lat: 43.8256, description: '丝路明珠', tags: ['旅行', '西域'] }
];

const INTEREST_COLORS: Record<string, string> = {
  数码: '#3b82f6', 美妆: '#ec4899', 美食: '#f59e0b', 科技: '#10b981',
  穿搭: '#8b5cf6', 家居: '#a855f7', 旅行: '#06b6d4', 户外: '#84cc16',
};

// 经纬度转3D坐标
const lngLatToVector = (lng: number, lat: number, radius: number): THREE.Vector3 => {
  const phi = (90 - lat) * Math.PI / 180;
  const theta = lng * Math.PI / 180;
  return new THREE.Vector3(
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
};

export const MapPreview = () => {
  const [selectedCity, setSelectedCity] = useState<CityData | null>(null);
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const labelRendererRef = useRef<CSS2DRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const animationRef = useRef<number>();
  const cityPointsRef = useRef<THREE.Points | null>(null);
  const flowParticlesRef = useRef<THREE.Points | null>(null);
  const flowVelocitiesRef = useRef<{ x: number; y: number; z: number }[]>([]);
  const starsRef = useRef<THREE.Points | null>(null);

  const totalUsers = CITIES.reduce((sum, city) => sum + city.users, 0);
  const avgHotScore = Math.round(CITIES.reduce((sum, city) => sum + city.hotScore, 0) / CITIES.length);
  const topCity = [...CITIES].sort((a, b) => b.value - a.value)[0];
  const fastestGrowing = [...CITIES].sort((a, b) => b.growth - a.growth)[0];

  // 创建地球纹理
  const createEarthTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 4096;
    canvas.height = 2048;
    const ctx = canvas.getContext('2d')!;
    
    ctx.fillStyle = '#0a1030';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 经纬网格
    ctx.strokeStyle = 'rgba(59,130,246,0.12)';
    ctx.lineWidth = 1;
    for (let lat = -80; lat <= 80; lat += 15) {
      const y = ((lat + 90) / 180) * canvas.height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
    for (let lng = -180; lng <= 180; lng += 15) {
      const x = ((lng + 180) / 360) * canvas.width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    
    // 中国区域光点
    for (let i = 0; i < 2000; i++) {
      const lng = 70 + Math.random() * 65;
      const lat = 15 + Math.random() * 40;
      const x = ((lng + 180) / 360) * canvas.width;
      const y = ((90 - lat) / 180) * canvas.height;
      ctx.fillStyle = `rgba(139,92,246,${0.1 + Math.random() * 0.2})`;
      ctx.fillRect(x, y, 2, 2);
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    return texture;
  };

  // 创建发光的城市点
  const createCityPoints = () => {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(CITIES.length * 3);
    const colors = new Float32Array(CITIES.length * 3);
    
    CITIES.forEach((city, i) => {
      const pos = lngLatToVector(city.lng, city.lat, 5.08);
      positions[i * 3] = pos.x;
      positions[i * 3 + 1] = pos.y;
      positions[i * 3 + 2] = pos.z;
      
      const color = new THREE.Color(city.color);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    });
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    const material = new THREE.PointsMaterial({
      size: 0.08,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending
    });
    
    return new THREE.Points(geometry, material);
  };

  // 创建流动线条
  const createFlowLines = () => {
    const connections = [
      ['北京', '上海'], ['北京', '深圳'], ['上海', '广州'], 
      ['深圳', '成都'], ['北京', '成都'], ['成都', '重庆'],
      ['上海', '杭州'], ['北京', '郑州'], ['广州', '深圳']
    ];
    
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.4 });
    const lines: THREE.Line[] = [];
    
    connections.forEach(conn => {
      const fromCity = CITIES.find(c => c.name === conn[0]);
      const toCity = CITIES.find(c => c.name === conn[1]);
      if (fromCity && toCity) {
        const from = lngLatToVector(fromCity.lng, fromCity.lat, 5.09);
        const to = lngLatToVector(toCity.lng, toCity.lat, 5.09);
        
        const points = [];
        const midDir = from.clone().add(to).normalize();
        const mid = midDir.multiplyScalar(5.2);
        
        for (let t = 0; t <= 1; t += 0.05) {
          const x = Math.pow(1-t, 2) * from.x + 2 * (1-t) * t * mid.x + Math.pow(t, 2) * to.x;
          const y = Math.pow(1-t, 2) * from.y + 2 * (1-t) * t * mid.y + Math.pow(t, 2) * to.y;
          const z = Math.pow(1-t, 2) * from.z + 2 * (1-t) * t * mid.z + Math.pow(t, 2) * to.z;
          points.push(new THREE.Vector3(x, y, z));
        }
        
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        lines.push(new THREE.Line(geometry, lineMaterial));
      }
    });
    
    return lines;
  };

  // 创建流动粒子
  const createFlowParticles = () => {
    const connections = [
      ['北京', '上海'], ['北京', '深圳'], ['上海', '广州'], 
      ['深圳', '成都'], ['北京', '成都'], ['成都', '重庆'],
      ['上海', '杭州'], ['北京', '郑州'], ['广州', '深圳']
    ];
    
    const particleCount = 500;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities: { x: number; y: number; z: number }[] = [];
    
    for (let i = 0; i < particleCount; i++) {
      const conn = connections[Math.floor(Math.random() * connections.length)];
      const fromCity = CITIES.find(c => c.name === conn[0]);
      const toCity = CITIES.find(c => c.name === conn[1]);
      
      if (fromCity && toCity) {
        const from = lngLatToVector(fromCity.lng, fromCity.lat, 5.09);
        const to = lngLatToVector(toCity.lng, toCity.lat, 5.09);
        
        const midDir = from.clone().add(to).normalize();
        const mid = midDir.multiplyScalar(5.2);
        
        const t = Math.random();
        const x = Math.pow(1-t, 2) * from.x + 2 * (1-t) * t * mid.x + Math.pow(t, 2) * to.x;
        const y = Math.pow(1-t, 2) * from.y + 2 * (1-t) * t * mid.y + Math.pow(t, 2) * to.y;
        const z = Math.pow(1-t, 2) * from.z + 2 * (1-t) * t * mid.z + Math.pow(t, 2) * to.z;
        
        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
        
        velocities.push({
          x: (to.x - from.x) / 300,
          y: (to.y - from.y) / 300,
          z: (to.z - from.z) / 300
        });
      }
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const material = new THREE.PointsMaterial({
      color: 0xffaa66,
      size: 0.012,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    
    return { particles: new THREE.Points(geometry, material), velocities };
  };

  // 创建CSS2D文字标签
  const createLabel = (city: CityData) => {
    const div = document.createElement('div');
    const isHovered = hoveredCity === city.name;
    div.innerHTML = `
      <div style="
        background: ${isHovered ? `linear-gradient(135deg, ${city.color}30, ${city.color}50)` : 'rgba(0,0,0,0.7)'};
        backdrop-filter: blur(${isHovered ? '12px' : '8px'});
        padding: 5px 14px;
        border-radius: 30px;
        border: 1px solid ${city.color}aa;
        font-size: ${isHovered ? '12px' : '11px'};
        font-weight: bold;
        color: white;
        white-space: nowrap;
        font-family: system-ui;
        box-shadow: ${isHovered ? `0 0 20px ${city.color}` : '0 2px 8px rgba(0,0,0,0.3)'};
        transition: all 0.2s ease;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
      ">
        <span>📍</span>
        <span>${city.name}</span>
        <span style="color: ${city.color};">${city.value}°</span>
      </div>
    `;
    
    div.addEventListener('click', (e) => {
      e.stopPropagation();
      setSelectedCity(city);
    });
    
    div.addEventListener('mouseenter', () => setHoveredCity(city.name));
    div.addEventListener('mouseleave', () => setHoveredCity(null));
    
    const label = new CSS2DObject(div);
    const pos = lngLatToVector(city.lng, city.lat, 5.15);
    label.position.copy(pos);
    return label;
  };

  // 创建星空背景
  const createStarfield = () => {
    const geometry = new THREE.BufferGeometry();
    const count = 2000;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 400;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 250;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 200 - 60;
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({ color: 0xffffff, size: 0.05, transparent: true, opacity: 0.5 });
    return new THREE.Points(geometry, material);
  };

  // 创建悬浮粒子云
  const createParticleCloud = () => {
    const geometry = new THREE.BufferGeometry();
    const count = 800;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const lng = -180 + Math.random() * 360;
      const lat = -80 + Math.random() * 160;
      const pos = lngLatToVector(lng, lat, 5.1);
      positions[i * 3] = pos.x + (Math.random() - 0.5) * 0.5;
      positions[i * 3 + 1] = pos.y + (Math.random() - 0.5) * 0.5;
      positions[i * 3 + 2] = pos.z + (Math.random() - 0.5) * 0.5;
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({ color: 0x8b5cf6, size: 0.006, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending });
    return new THREE.Points(geometry, material);
  };

  // 初始化3D场景
  const initScene = useCallback(() => {
    if (!containerRef.current) return;
    
    // 场景
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020210);
    scene.fog = new THREE.FogExp2(0x020210, 0.0015);
    sceneRef.current = scene;
    
    // 相机
    const camera = new THREE.PerspectiveCamera(45, containerRef.current.clientWidth / containerRef.current.clientHeight, 0.1, 1000);
    camera.position.set(5, 3, 12);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;
    
    // 渲染器
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;
    
    // CSS2渲染器（文字）
    const labelRenderer = new CSS2DRenderer();
    labelRenderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    labelRenderer.domElement.style.position = 'absolute';
    labelRenderer.domElement.style.top = '0px';
    labelRenderer.domElement.style.left = '0px';
    labelRenderer.domElement.style.pointerEvents = 'auto';
    containerRef.current.appendChild(labelRenderer.domElement);
    labelRendererRef.current = labelRenderer;
    
    // OrbitControls - 支持自由旋转/缩放/平移
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;      // 惯性效果
    controls.dampingFactor = 0.05;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.0;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.zoomSpeed = 1.2;
    controls.rotateSpeed = 1.0;
    controls.panSpeed = 0.8;
    controls.target.set(0, 0, 0);
    controlsRef.current = controls;
    
    // 光照系统
    const ambientLight = new THREE.AmbientLight(0x1a1a3a);
    scene.add(ambientLight);
    
    const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
    mainLight.position.set(5, 10, 7);
    mainLight.castShadow = true;
    scene.add(mainLight);
    
    const backLight = new THREE.PointLight(0xffaa66, 0.4);
    backLight.position.set(-2, 1, -5);
    scene.add(backLight);
    
    const fillLight = new THREE.PointLight(0x6688ff, 0.3);
    fillLight.position.set(2, 2, 3);
    scene.add(fillLight);
    
    // 地球球体
    const earthGeometry = new THREE.SphereGeometry(5, 256, 256);
    const earthTexture = createEarthTexture();
    const earthMaterial = new THREE.MeshStandardMaterial({
      map: earthTexture,
      roughness: 0.4,
      metalness: 0.1,
      emissive: new THREE.Color(0x0a1030),
      emissiveIntensity: 0.25
    });
    const earth = new THREE.Mesh(earthGeometry, earthMaterial);
    earth.castShadow = true;
    scene.add(earth);
    
    // 大气层
    const atmosphereGeometry = new THREE.SphereGeometry(5.03, 128, 128);
    const atmosphereMaterial = new THREE.MeshPhongMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.06,
      side: THREE.BackSide
    });
    const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    scene.add(atmosphere);
    
    // 城市发光点
    const cityPoints = createCityPoints();
    scene.add(cityPoints);
    cityPointsRef.current = cityPoints;
    
    // 城市标签
    CITIES.forEach(city => {
      const label = createLabel(city);
      scene.add(label);
    });
    
    // 流动线条
    const flowLines = createFlowLines();
    flowLines.forEach(line => scene.add(line));
    
    // 流动粒子
    const { particles, velocities } = createFlowParticles();
    scene.add(particles);
    flowParticlesRef.current = particles;
    flowVelocitiesRef.current = velocities;
    
    // 星空
    const stars = createStarfield();
    scene.add(stars);
    starsRef.current = stars;
    
    // 粒子云
    const particleCloud = createParticleCloud();
    scene.add(particleCloud);
    
    // 动画循环
    let time = 0;
    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);
      time += 0.016;
      
      // 更新控制器（必须调用）
      controls.update();
      
      // 流动粒子动画
      if (flowParticlesRef.current && flowVelocitiesRef.current.length > 0) {
        const positionsAttr = (flowParticlesRef.current.geometry as THREE.BufferGeometry).attributes.position;
        if (positionsAttr) {
          const posArray = positionsAttr.array as Float32Array;
          for (let i = 0; i < flowVelocitiesRef.current.length; i++) {
            posArray[i * 3] += flowVelocitiesRef.current[i].x;
            posArray[i * 3 + 1] += flowVelocitiesRef.current[i].y;
            posArray[i * 3 + 2] += flowVelocitiesRef.current[i].z;
            
            if (Math.abs(posArray[i * 3]) > 6.5 || Math.abs(posArray[i * 3 + 1]) > 6.5 || Math.abs(posArray[i * 3 + 2]) > 6.5) {
              const connList = [['北京', '上海'], ['北京', '深圳'], ['上海', '广州'], ['深圳', '成都']];
              const randConn = connList[Math.floor(Math.random() * connList.length)];
              const fromCity = CITIES.find(c => c.name === randConn[0]);
              const toCity = CITIES.find(c => c.name === randConn[1]);
              if (fromCity && toCity) {
                const from = lngLatToVector(fromCity.lng, fromCity.lat, 5.09);
                const to = lngLatToVector(toCity.lng, toCity.lat, 5.09);
                const midDir = from.clone().add(to).normalize();
                const mid = midDir.multiplyScalar(5.2);
                posArray[i * 3] = from.x;
                posArray[i * 3 + 1] = from.y;
                posArray[i * 3 + 2] = from.z;
                flowVelocitiesRef.current[i] = {
                  x: (to.x - from.x) / 300,
                  y: (to.y - from.y) / 300,
                  z: (to.z - from.z) / 300
                };
              }
            }
          }
          positionsAttr.needsUpdate = true;
        }
      }
      
      // 城市点脉冲效果
      if (cityPointsRef.current) {
        const intensity = 0.7 + Math.sin(time * 5) * 0.3;
        (cityPointsRef.current.material as THREE.PointsMaterial).opacity = intensity;
      }
      
      // 星空缓慢自转
      if (starsRef.current) {
        starsRef.current.rotation.y += 0.0002;
      }
      
      renderer.render(scene, camera);
      labelRenderer.render(scene, camera);
    };
    
    animate();
    setLoading(false);
    
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      renderer.dispose();
      labelRenderer.domElement.remove();
    };
  }, [autoRotate]);

  // 窗口适配
  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current || !cameraRef.current || !rendererRef.current || !labelRendererRef.current) return;
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      cameraRef.current.aspect = width / height;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(width, height);
      labelRendererRef.current.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 初始化
  useEffect(() => {
    const timer = setTimeout(() => initScene(), 100);
    return () => {
      clearTimeout(timer);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (rendererRef.current && containerRef.current) {
        containerRef.current.removeChild(rendererRef.current.domElement);
      }
      if (labelRendererRef.current && containerRef.current) {
        containerRef.current.removeChild(labelRendererRef.current.domElement);
      }
    };
  }, [initScene]);

  // 自动旋转
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // 时间更新
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // 全屏
  const toggleFullscreen = () => {
    const container = containerRef.current;
    if (!container) return;
    if (!isFullscreen) {
      container.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const downloadChart = () => {
    if (!rendererRef.current) return;
    const canvas = rendererRef.current.domElement;
    const link = document.createElement('a');
    link.download = `china_3d_map_${Date.now()}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  const toggleAutoRotate = () => setAutoRotate(prev => !prev);

  const resetView = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(5, 3, 12);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  const getHeatColor = (value: number) => {
    if (value >= 90) return '#ff4444';
    if (value >= 80) return '#ff8844';
    if (value >= 70) return '#ffcc44';
    if (value >= 60) return '#88ff88';
    return '#44aaff';
  };

  return (
    <div className="relative w-full overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 shadow-2xl border border-purple-500/30" style={{ height: '650px' }}>
      {loading && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 backdrop-blur-md">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-purple-400 text-lg font-medium">加载 3D 地球中...</p>
          </div>
        </div>
      )}
      
      {/* 顶部状态栏 */}
      <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-start flex-wrap gap-2">
        <div className="flex items-center gap-3 bg-black/50 backdrop-blur-md rounded-xl px-4 py-2.5 border border-purple-500/30 shadow-lg">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-sm font-bold text-white">3D 中国兴趣热力分布图</div>
            <div className="text-[10px] text-purple-300">
              {CITIES.length} 个城市 · {Math.floor(totalUsers / 1000)}万+ 活跃用户 · {currentTime.toLocaleTimeString()}
            </div>
          </div>
        </div>
        
        <div className="flex gap-2">
          <div className="bg-black/50 backdrop-blur-md rounded-xl px-3 py-2 border border-purple-500/30">
            <div className="flex items-center gap-2"><TrendingUp className="w-4 h-4 text-emerald-400" /><span className="text-xs text-white">平均热度 <span className="font-bold text-emerald-400">{avgHotScore}%</span></span></div>
          </div>
          <div className="bg-black/50 backdrop-blur-md rounded-xl px-3 py-2 border border-purple-500/30">
            <div className="flex items-center gap-2"><Award className="w-4 h-4 text-yellow-400" /><span className="text-xs text-white">最高热度 <span className="font-bold text-yellow-400">{topCity?.name}({topCity?.value}%)</span></span></div>
          </div>
          <div className="bg-black/50 backdrop-blur-md rounded-xl px-3 py-2 border border-purple-500/30">
            <div className="flex items-center gap-2"><Zap className="w-4 h-4 text-orange-400" /><span className="text-xs text-white">增长最快 <span className="font-bold text-orange-400">{fastestGrowing?.name}(+{fastestGrowing?.growth}%)</span></span></div>
          </div>
        </div>
      </div>
      
      {/* 3D 容器 */}
      <div ref={containerRef} className="w-full h-full bg-transparent" />
      
      {/* 城市详情卡片 */}
      <AnimatePresence>
        {selectedCity && (
          <motion.div
            initial={{ opacity: 0, x: 30, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 30, scale: 0.9 }}
            className="absolute bottom-28 right-4 z-20 w-80 bg-gradient-to-br from-black/95 to-purple-900/70 backdrop-blur-xl rounded-xl border-l-4 shadow-2xl overflow-hidden"
            style={{ borderLeftColor: selectedCity.color }}
          >
            <div className="relative h-20 bg-gradient-to-r from-purple-600/40 to-pink-600/40">
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" />
              <div className="absolute bottom-2 left-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full animate-pulse" style={{ backgroundColor: selectedCity.color, boxShadow: `0 0 8px ${selectedCity.color}` }} />
                  <span className="text-xl font-bold text-white">{selectedCity.name}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/50 text-purple-200">{selectedCity.interest}</span>
                </div>
              </div>
            </div>
            <div className="p-4">
              <div className="mb-3">
                <div className="flex justify-between text-xs mb-1"><span className="text-gray-400">热度指数</span><span className="text-white font-bold">{selectedCity.value}%</span></div>
                <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${selectedCity.value}%`, backgroundColor: getHeatColor(selectedCity.value) }} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white/5 rounded-lg p-2"><div className="text-gray-400">活跃用户</div><div className="text-white font-bold">{selectedCity.users.toLocaleString()}</div></div>
                <div className="bg-white/5 rounded-lg p-2"><div className="text-gray-400">增长趋势</div><div className="text-emerald-400 font-bold">+{selectedCity.growth}%</div></div>
                <div className="bg-white/5 rounded-lg p-2"><div className="text-gray-400">热度评分</div><div className="text-yellow-400 font-bold">{selectedCity.hotScore}</div></div>
                <div className="bg-white/5 rounded-lg p-2"><div className="text-gray-400">兴趣标签</div><div className="flex gap-1 mt-1 flex-wrap">{selectedCity.tags.map(tag => <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded-full bg-purple-500/30 text-purple-300">{tag}</span>)}</div></div>
              </div>
              <button onClick={() => setSelectedCity(null)} className="absolute top-2 right-2 text-gray-400 hover:text-white">✕</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* 控制面板 */}
      <div className="absolute bottom-4 right-4 z-20 flex flex-col gap-2">
        <div className="bg-black/60 backdrop-blur-md rounded-xl p-2 border border-purple-500/30">
          <button onClick={downloadChart} className="p-2 rounded-lg text-gray-400 hover:bg-white/10 transition-all w-full" title="截图">
            <Download className="w-4 h-4 mx-auto" />
          </button>
        </div>
      </div>
      
      {/* 底部控制栏 */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20 flex gap-2 bg-black/60 backdrop-blur-md rounded-full px-4 py-2 border border-purple-500/30">
        <button onClick={toggleAutoRotate} className={`p-1.5 rounded-full transition-all ${autoRotate ? 'bg-purple-500/50 text-purple-300' : 'text-white hover:bg-white/20'}`} title="自动旋转">
          <RotateCw className="w-4 h-4" />
        </button>
        <button onClick={resetView} className="p-1.5 rounded-full text-white hover:bg-white/20" title="重置视角">
          <RefreshCw className="w-4 h-4" />
        </button>
        <button onClick={toggleFullscreen} className="p-1.5 rounded-full text-white hover:bg-white/20" title="全屏">
          {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
        </button>
      </div>
      
      {/* 操作提示 */}
      <div className="absolute bottom-4 left-4 z-20 text-[8px] text-white/40 bg-black/30 backdrop-blur-sm px-3 py-1 rounded-full">
        🖱️ 鼠标拖拽旋转 | 右键平移 | 滚轮缩放 | 点击城市查看详情
      </div>
      
      {/* 图例 */}
      <div className="absolute top-28 right-4 z-20 bg-black/60 backdrop-blur-md rounded-xl p-2 border border-purple-500/30">
        <div className="text-[9px] text-white/70 mb-1 px-2 text-center">热度等级</div>
        {[
          { min: 90, label: '超高热度', color: '#ff4444' },
          { min: 80, label: '高热度', color: '#ff8844' },
          { min: 70, label: '中等热度', color: '#ffcc44' },
          { min: 60, label: '一般热度', color: '#88ff88' },
          { min: 0, label: '较低热度', color: '#44aaff' },
        ].map(grade => (
          <div key={grade.min} className="flex items-center gap-2 px-2 py-1">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: grade.color, boxShadow: `0 0 4px ${grade.color}` }} />
            <span className="text-[8px] text-white/60">{grade.label}</span>
          </div>
        ))}
      </div>
      
      {/* 兴趣分类图例 */}
      <div className="absolute top-28 left-4 z-20 bg-black/60 backdrop-blur-md rounded-xl p-2 border border-purple-500/30">
        <div className="text-[9px] text-white/70 mb-1 px-2 text-center">兴趣分类</div>
        {Object.entries(INTEREST_COLORS).slice(0, 6).map(([interest, color]) => (
          <div key={interest} className="flex items-center gap-2 px-2 py-1">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color, boxShadow: `0 0 4px ${color}` }} />
            <span className="text-[8px] text-white/60">{interest}</span>
          </div>
        ))}
      </div>
    </div>
  );
};