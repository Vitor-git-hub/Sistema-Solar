import React, { useRef, useMemo, useState, Suspense, Component, ErrorInfo, ReactNode, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Stars, Text, Ring, Html } from "@react-three/drei";
import * as THREE from "three";

// --- Error Boundary ---

interface Props {
  children: ReactNode;
  fallback: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}

// --- Constants & Types ---

interface MoonData {
  name: string;
  radius: number;
  distance: number;
  speed: number;
  color: string;
  textureUrl: string;
  description?: string;
  mass?: string;
  temp?: string;
  gravity?: string;
  axialTilt?: string;
  rotationPeriod?: string;
  type?: string;
}

interface PlanetData {
  name: string;
  radius: number;
  distance: number;
  speed: number;
  color: string;
  description: string;
  textureUrl: string;
  hasRings?: boolean;
  mass?: string;
  temp?: string;
  gravity?: string;
  axialTilt?: string;
  rotationPeriod?: string;
  type?: string;
  moons?: MoonData[];
}

// Using jsDelivr for better reliability and CORS handling
const BASE_URL = "https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/planets/";

const SUN_DATA: PlanetData = {
  name: "Sol",
  radius: 5,
  distance: 0,
  speed: 0,
  color: "#FFCC00",
  description: "A estrela central do nosso Sistema Solar, composta principalmente de hidrogénio e hélio.",
  // Sun texture is located in the lava folder
  textureUrl: "https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/lava/lavatile.jpg",
  mass: "1.989 × 10^30 kg",
  temp: "5,500 °C (Superfície)",
  gravity: "274 m/s²",
  axialTilt: "7.25°",
  rotationPeriod: "25-35 dias",
  type: "Estrela (Anã Amarela)"
};

const PLANETS: PlanetData[] = [
  { 
    name: "Mercúrio", 
    radius: 0.4, 
    distance: 10, 
    speed: 0.04, 
    color: "#A5A5A5", 
    description: "O menor planeta e o mais próximo do Sol. Não tem atmosfera para reter o calor.",
    textureUrl: "https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/planets/mercurymap.jpg",
    mass: "3.285 × 10^23 kg",
    temp: "-173 a 427 °C",
    gravity: "3.7 m/s²",
    axialTilt: "0.034°",
    rotationPeriod: "58.6 dias",
    type: "Planeta Rochoso"
  },
  { 
    name: "Vénus", 
    radius: 0.9, 
    distance: 15, 
    speed: 0.015, 
    color: "#E3BB76", 
    description: "O planeta mais quente do Sistema Solar devido ao seu intenso efeito de estufa.",
    textureUrl: `${BASE_URL}venus_surface.jpg`,
    mass: "4.867 × 10^24 kg",
    temp: "462 °C",
    gravity: "8.87 m/s²",
    axialTilt: "177.3°",
    rotationPeriod: "243 dias (retrógrada)",
    type: "Planeta Rochoso"
  },
  { 
    name: "Terra", 
    radius: 1.0, 
    distance: 20, 
    speed: 0.01, 
    color: "#2277FF", 
    description: "O nosso lar, o único planeta conhecido com vida e água líquida na superfície.",
    textureUrl: `${BASE_URL}earth_atmos_2048.jpg`,
    mass: "5.972 × 10^24 kg",
    temp: "-88 a 58 °C",
    gravity: "9.81 m/s²",
    axialTilt: "23.44°",
    rotationPeriod: "23.9 horas",
    type: "Planeta Rochoso",
    moons: [
      {
        name: "Lua",
        radius: 0.27,
        distance: 2.5,
        speed: 0.05,
        color: "#D6D6D6",
        textureUrl: `${BASE_URL}moon_1024.jpg`,
        description: "O único satélite natural da Terra e o quinto maior satélite do Sistema Solar.",
        mass: "7.342 × 10^22 kg",
        temp: "-173 a 127 °C",
        gravity: "1.62 m/s²",
        axialTilt: "6.68°",
        rotationPeriod: "27.3 dias",
        type: "Satélite Natural"
      }
    ]
  },
  { 
    name: "Marte", 
    radius: 0.5, 
    distance: 25, 
    speed: 0.008, 
    color: "#E27B58", 
    description: "O Planeta Vermelho, lar do Monte Olimpo, o maior vulcão do Sistema Solar.",
    textureUrl: `${BASE_URL}mars_1k_color.jpg`,
    mass: "6.39 × 10^23 kg",
    temp: "-153 a 20 °C",
    gravity: "3.71 m/s²",
    axialTilt: "25.19°",
    rotationPeriod: "24.6 horas",
    type: "Planeta Rochoso"
  },
  { 
    name: "Júpiter", 
    radius: 4.0, 
    distance: 40, 
    speed: 0.002, 
    color: "#D3A567", 
    description: "O maior planeta, um gigante gasoso com uma tempestade gigante chamada Grande Mancha Vermelha.",
    textureUrl: `${BASE_URL}jupiter_2k.jpg`,
    mass: "1.898 × 10^27 kg",
    temp: "-108 °C",
    gravity: "24.79 m/s²",
    axialTilt: "3.13°",
    rotationPeriod: "9.9 horas",
    type: "Gigante Gasoso"
  },
  { 
    name: "Saturno", 
    radius: 3.5, 
    distance: 55, 
    speed: 0.0009, 
    color: "#C5AB6E", 
    description: "Famoso pelos seus espetaculares anéis de gelo e rocha. É o planeta menos denso.", 
    hasRings: true,
    textureUrl: "https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/planets/saturn.png",
    mass: "5.683 × 10^26 kg",
    temp: "-138 °C",
    gravity: "10.44 m/s²",
    axialTilt: "26.73°",
    rotationPeriod: "10.7 horas",
    type: "Gigante Gasoso"
  },
  { 
    name: "Urano", 
    radius: 2.0, 
    distance: 70, 
    speed: 0.0004, 
    color: "#BBE1E4", 
    description: "Um gigante de gelo que orbita de lado, possivelmente devido a uma colisão antiga.",
    textureUrl: "https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/planets/uranus.jpg",
    mass: "8.681 × 10^25 kg",
    temp: "-195 °C",
    gravity: "8.69 m/s²",
    axialTilt: "97.77°",
    rotationPeriod: "17.2 horas (retrógrada)",
    type: "Gigante Gelado"
  },
  { 
    name: "Neptuno", 
    radius: 2.0, 
    distance: 85, 
    speed: 0.0001, 
    color: "#6081FF", 
    description: "O planeta mais distante, conhecido pelos seus ventos supersónicos e cor azul profunda.",
    textureUrl: "https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/planets/neptune.jpg",
    mass: "1.024 × 10^26 kg",
    temp: "-201 °C",
    gravity: "11.15 m/s²",
    axialTilt: "28.32°",
    rotationPeriod: "16.1 horas",
    type: "Gigante Gelado"
  },
  { 
    name: "Plutão", 
    radius: 0.7, 
    distance: 100, 
    speed: 0.00005, 
    color: "#9CA1A6", 
    description: "Anteriormente o nono planeta, agora classificado como o maior planeta anão da cintura de Kuiper.",
    textureUrl: "https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/planets/pluto.jpg",
    mass: "1.309 × 10^22 kg",
    temp: "-232 °C",
    gravity: "0.62 m/s²",
    axialTilt: "122.53°",
    rotationPeriod: "6.4 dias (retrógrada)",
    type: "Planeta Anão"
  },
];

const ASTEROID_BELT_DATA: PlanetData = {
  name: "Cintura de Asteroides",
  radius: 0,
  distance: 30,
  speed: 0,
  color: "#888888",
  description: "Uma região em forma de disco entre as órbitas de Marte e Júpiter, contendo milhões de asteroides rochosos.",
  textureUrl: "",
  mass: "2.39 × 10^21 kg (Total)",
  temp: "-73 °C (Média)",
  gravity: "N/A",
  type: "Cintura de Asteroides"
};

const KUIPER_BELT_DATA: PlanetData = {
  name: "Cintura de Kuiper",
  radius: 0,
  distance: 115,
  speed: 0,
  color: "#6699CC",
  description: "Uma vasta região além da órbita de Neptuno, repleta de objetos gelados e planetas anões como Plutão.",
  textureUrl: "",
  mass: "1.2 × 10^22 kg (Est.)",
  temp: "-220 °C (Média)",
  gravity: "N/A",
  type: "Cintura de Objetos Transneptunianos"
};

// --- Components ---

const Sun = ({ onSelect }: { onSelect: (data: PlanetData) => void }) => {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(
      SUN_DATA.textureUrl, 
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        setTexture(tex);
      },
      undefined,
      (err) => console.warn("Erro ao carregar textura do Sol, usando cor base.", err)
    );
  }, []);
  
  return (
    <mesh name="Sol" onClick={() => onSelect(SUN_DATA)}>
      <sphereGeometry args={[5, 64, 64]} />
      <meshStandardMaterial
        map={texture}
        color={texture ? "white" : "#FFCC00"}
        emissive="#FFCC00"
        emissiveIntensity={1.5}
        emissiveMap={texture || undefined}
      />
      <pointLight intensity={2000} distance={400} color="#FFCC00" />
    </mesh>
  );
};

const Moon = ({ data, speedMultiplier, onSelect }: { data: MoonData; speedMultiplier: number; onSelect: (data: any) => void }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(
      data.textureUrl, 
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        setTexture(tex);
      },
      undefined,
      (err) => console.warn(`Erro ao carregar textura da Lua (${data.name})`, err)
    );
  }, [data.textureUrl]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = time * data.speed * speedMultiplier;
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.02 * speedMultiplier;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh 
        ref={meshRef} 
        position={[data.distance, 0, 0]}
        onClick={(e) => { e.stopPropagation(); onSelect(data); }}
      >
        <sphereGeometry args={[data.radius, 32, 32]} />
        <meshStandardMaterial map={texture} color={texture ? "white" : data.color} />
      </mesh>
    </group>
  );
};

const Planet = ({ data, onSelect, speedMultiplier }: { data: PlanetData; onSelect: (data: any) => void; speedMultiplier: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(
      data.textureUrl, 
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        setTexture(tex);
      },
      undefined,
      (err) => console.warn(`Erro ao carregar textura de ${data.name}`, err)
    );
  }, [data.textureUrl]);

  // Random starting angle
  const initialAngle = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = (time * data.speed * speedMultiplier) + initialAngle;
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01 * speedMultiplier;
    }
  });

  return (
    <group ref={groupRef}>
      <group position={[data.distance, 0, 0]}>
        <mesh
          name={data.name}
          ref={meshRef}
          onClick={() => onSelect(data)}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <sphereGeometry args={[data.radius, 64, 64]} />
          <meshStandardMaterial 
            map={texture} 
            color={texture ? "white" : data.color}
            roughness={0.8} 
            metalness={0.2} 
          />
          
          {data.hasRings && (
            <Ring args={[data.radius * 1.4, data.radius * 2.5, 64]} rotation={[Math.PI / 2.2, 0, 0]}>
              <meshStandardMaterial color="#C5AB6E" transparent opacity={0.5} side={THREE.DoubleSide} />
            </Ring>
          )}

          {hovered && (
            <Text
              position={[0, data.radius + 1.5, 0]}
              fontSize={1.4}
              color="white"
              anchorX="center"
              anchorY="middle"
              font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff"
            >
              {data.name}
            </Text>
          )}
        </mesh>
        
        {data.moons && data.moons.map((moon) => (
          <Moon key={moon.name} data={moon} speedMultiplier={speedMultiplier} onSelect={onSelect} />
        ))}
      </group>
      
      {/* Orbit Line */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[data.distance - 0.05, data.distance + 0.05, 128]} />
        <meshBasicMaterial color="white" transparent opacity={0.1} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

const AsteroidBelt = ({ speedMultiplier, onSelect }: { speedMultiplier: number; onSelect: (data: PlanetData) => void }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 1200;

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.004 * speedMultiplier;
    }
  });

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 28 + Math.random() * 5;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = (Math.random() - 0.5) * 1.2;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
    }
    return pos;
  }, []);

  return (
    <group onClick={(e) => { e.stopPropagation(); onSelect(ASTEROID_BELT_DATA); }}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={count}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial size={0.2} color="#888888" transparent opacity={0.7} />
      </points>
      <Text
        position={[30, 2, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={1.2}
        color="white"
        fillOpacity={0.4}
        font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff"
      >
        Cintura de Asteroides
      </Text>
    </group>
  );
};

const KuiperBelt = ({ speedMultiplier, onSelect }: { speedMultiplier: number; onSelect: (data: PlanetData) => void }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 4000;

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.00005 * speedMultiplier;
    }
  });

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 100 + Math.random() * 30;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = (Math.random() - 0.5) * 6;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
    }
    return pos;
  }, []);

  return (
    <group onClick={(e) => { e.stopPropagation(); onSelect(KUIPER_BELT_DATA); }}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={count}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial size={0.25} color="#6699CC" transparent opacity={0.6} />
      </points>
      <Text
        position={[115, 5, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={3}
        color="#6699CC"
        fillOpacity={0.4}
        font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff"
      >
        Cintura de Kuiper
      </Text>
    </group>
  );
};

const CameraHandler = ({ selectedPlanet }: { selectedPlanet: any | null }) => {
  const { camera, scene } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const cameraTargetPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    // Check if controls exist before accessing target
    // @ts-ignore
    if (!state.controls) return;

    if (selectedPlanet) {
      const object = scene.getObjectByName(selectedPlanet.name === "O Sol" ? "Sol" : selectedPlanet.name);
      if (object) {
        object.getWorldPosition(targetPos);
        
        // Smoothly move the controls target to the planet
        // @ts-ignore - OrbitControls is added to state by the component
        state.controls.target.lerp(targetPos, 0.1);
      }
    } else {
      // @ts-ignore
      state.controls.target.lerp(new THREE.Vector3(0, 0, 0), 0.05);
    }
  });

  return <OrbitControls makeDefault minDistance={10} maxDistance={400} />;
};

const Loader = () => (
  <Html center>
    <div className="flex flex-col items-center justify-center text-white">
      <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-xs uppercase tracking-widest font-bold">A carregar sistema...</p>
    </div>
  </Html>
);

const ErrorFallback = () => (
  <Html center>
    <div className="flex flex-col items-center justify-center text-white text-center p-8 bg-black/80 backdrop-blur-md rounded-2xl border border-red-500/50">
      <h3 className="text-xl font-bold text-red-500 mb-2">Erro de Carregamento</h3>
      <p className="text-xs opacity-70 mb-4">Não foi possível carregar os componentes 3D.</p>
      <button 
        onClick={() => window.location.reload()}
        className="px-4 py-2 bg-white text-black text-[10px] font-bold uppercase rounded-full"
      >
        Recarregar Simulação
      </button>
    </div>
  </Html>
);

// --- Main App ---

export default function App() {
  const [selectedPlanet, setSelectedPlanet] = useState<any | null>(null);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);

  return (
    <div className="w-full h-screen bg-black overflow-hidden font-sans text-white relative">
      <Canvas camera={{ position: [0, 120, 220], fov: 45 }}>
        <color attach="background" args={["#020202"]} />
        <Stars radius={300} depth={60} count={20000} factor={7} saturation={0} fade speed={1} />
        <ambientLight intensity={0.3} />
        
        <ErrorBoundary fallback={<ErrorFallback />}>
          <Suspense fallback={<Loader />}>
            <CameraHandler selectedPlanet={selectedPlanet} />
            <Sun onSelect={setSelectedPlanet} />
            
            {PLANETS.map((planet) => (
              <Planet key={planet.name} data={planet} onSelect={setSelectedPlanet} speedMultiplier={speedMultiplier} />
            ))}
            
            <AsteroidBelt speedMultiplier={speedMultiplier} onSelect={setSelectedPlanet} />
            <KuiperBelt speedMultiplier={speedMultiplier} onSelect={setSelectedPlanet} />
          </Suspense>
        </ErrorBoundary>
      </Canvas>

      {/* UI Overlay */}
      <div className="absolute top-8 left-8 pointer-events-none">
        <h1 className="text-5xl font-light tracking-tighter uppercase leading-none">
          Sistema <br />
          <span className="font-bold text-yellow-500">Solar</span>
        </h1>
        <p className="mt-4 text-xs uppercase tracking-widest opacity-50">Exploração Interativa 3D</p>
      </div>

      {/* Speed Control */}
      <div className="absolute top-48 left-8 flex flex-col gap-2 pointer-events-auto">
        <p className="text-[10px] uppercase tracking-widest opacity-40">Velocidade do Tempo</p>
        <div className="flex items-center gap-2">
          {[1, 5, 20, 50].map((speed) => (
            <button
              key={speed}
              onClick={() => setSpeedMultiplier(speed)}
              className={`px-3 py-1 text-[10px] font-bold rounded-full border transition-all ${
                speedMultiplier === speed 
                  ? "bg-yellow-500 border-yellow-500 text-black" 
                  : "bg-transparent border-white/20 text-white hover:border-white/50"
              }`}
            >
              {speed}x
            </button>
          ))}
        </div>
      </div>

      {/* Planet Selection Menu */}
      <div className="absolute top-72 left-8 flex flex-col gap-1 pointer-events-auto max-h-[40vh] overflow-y-auto pr-4 custom-scrollbar">
        <p className="text-[10px] uppercase tracking-widest opacity-40 mb-2">Navegação Rápida</p>
        <button 
          onClick={() => setSelectedPlanet(SUN_DATA)}
          className="text-left text-[11px] uppercase tracking-wider py-1 hover:text-yellow-500 hover:pl-5 hover:scale-110 origin-left transition-all border-l border-white/10 pl-3"
        >
          O Sol
        </button>
        {PLANETS.map(p => (
          <button 
            key={p.name}
            onClick={() => setSelectedPlanet(p)}
            className="text-left text-[11px] uppercase tracking-wider py-1 hover:text-yellow-500 hover:pl-5 hover:scale-110 origin-left transition-all border-l border-white/10 pl-3"
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* Controls Guide */}
      <div className="absolute top-24 right-8 text-right hidden md:block">
        <div className="text-[10px] uppercase tracking-[0.2em] opacity-40 mb-2">Controlos</div>
        <div className="text-[10px] flex flex-col gap-1 opacity-70 uppercase tracking-widest">
          <p>Rodar: Botão Esquerdo</p>
          <p>Zoom: Scroll / Roda</p>
          <p>Mover: Botão Direito</p>
        </div>
      </div>

      <div className="absolute bottom-8 left-8 max-w-md bg-black/60 backdrop-blur-xl border border-white/10 p-6 rounded-2xl transition-all duration-500">
        {selectedPlanet ? (
          <div className="animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-3xl font-bold">{selectedPlanet.name}</h2>
              <span className="text-[10px] px-2 py-1 bg-white/10 rounded-full uppercase tracking-widest">{selectedPlanet.type}</span>
            </div>
            <p className="text-sm text-white/70 leading-relaxed mb-6">{selectedPlanet.description}</p>
            
            <div className="grid grid-cols-2 gap-y-4 gap-x-8 text-[10px] tracking-widest">
              <div>
                <p className="opacity-40 mb-1 uppercase">Massa</p>
                <p className="text-white font-bold text-sm">{selectedPlanet.mass || "N/A"}</p>
              </div>
              <div>
                <p className="opacity-40 mb-1 uppercase">Temperatura</p>
                <p className="text-white font-bold text-sm">{selectedPlanet.temp || "N/A"}</p>
              </div>
              <div>
                <p className="opacity-40 mb-1 uppercase">Gravidade</p>
                <p className="text-white font-bold text-sm">{selectedPlanet.gravity || "N/A"}</p>
              </div>
              <div>
                <p className="opacity-40 mb-1 uppercase">Distância ao Sol</p>
                <p className="text-white font-bold text-sm">{selectedPlanet.distance === 0 ? "Centro" : `${selectedPlanet.distance} UA (1 UA ≈ 149,6 milhões de km)`}</p>
              </div>
              <div>
                <p className="opacity-40 mb-1 uppercase">Inclinação Axial</p>
                <p className="text-white font-bold text-sm">{selectedPlanet.axialTilt || "N/A"}</p>
              </div>
              <div>
                <p className="opacity-40 mb-1 uppercase">Período de Rotação</p>
                <p className="text-white font-bold text-sm">{selectedPlanet.rotationPeriod || "N/A"}</p>
              </div>
            </div>

            <button 
              onClick={() => setSelectedPlanet(null)}
              className="mt-8 w-full py-3 bg-white text-black text-xs font-bold uppercase rounded-xl hover:bg-yellow-500 transition-colors pointer-events-auto"
            >
              Fechar Detalhes
            </button>
          </div>
        ) : (
          <p className="text-xs uppercase tracking-widest opacity-50">Clique num corpo celeste para ver detalhes</p>
        )}
      </div>

      <div className="absolute top-8 right-8 text-right">
        <div className="text-[10px] uppercase tracking-[0.2em] opacity-40 mb-2">Estado do Sistema</div>
        <div className="flex items-center justify-end gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <div className="text-xs font-mono">SIMULAÇÃO ATIVA</div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap');
        body { font-family: 'Inter', sans-serif; }
        .custom-scrollbar::-webkit-scrollbar { width: 2px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255,255,255,0.05); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); }
      `}} />
    </div>
  );
}


