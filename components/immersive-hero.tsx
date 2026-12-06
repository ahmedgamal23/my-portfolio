"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useReducedMotion } from "framer-motion";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, AudioLines, Compass, Volume2, VolumeX, X } from "lucide-react";

type Language = "en" | "ar";
type GatewayId = "about" | "projects" | "tamyinni" | "rafiq" | "skills" | "experience" | "engineering" | "contact";
type Gateway = { id: GatewayId; label: string; sub: string; destination: string; camera: [number, number, number]; target: [number, number, number] };
type DestinationPanel = { eyebrow: string; title: string; body: string; tags: readonly string[] };

const gateways: Gateway[] = [
  { id: "about", label: "ABOUT", sub: "The engineer behind the systems", destination: "#about", camera: [-3.9, .5, 1.9], target: [-4.0, .3, -4.0] },
  { id: "projects", label: "PROJECTS", sub: "Two systems · two case studies", destination: "#projects", camera: [0, 1.2, 2.4], target: [0, .8, -6.2] },
  { id: "tamyinni", label: "TAMYINNI", sub: "Nursery operations platform", destination: "/projects/tamyinni", camera: [-2.65, -1.0, 1.4], target: [-2.65, -.7, -4.5] },
  { id: "rafiq", label: "RAFIQ", sub: "Clinic management system", destination: "/projects/rafiq", camera: [2.65, -1.0, 1.4], target: [2.65, -.7, -4.5] },
  { id: "skills", label: "STACK", sub: ".NET · SQL · Architecture", destination: "#skills", camera: [4.05, .6, 1.4], target: [4.0, .4, -7.0] },
  { id: "experience", label: "JOURNEY", sub: "Experience across real products", destination: "#experience", camera: [-3.65, -1.75, 1.7], target: [-3.6, -1.6, -8.1] },
  { id: "engineering", label: "ENGINEERING", sub: "Decisions · notes · trade-offs", destination: "#engineering", camera: [-.2, -1.8, 1.8], target: [-.2, -1.7, -9.4] },
  { id: "contact", label: "CONTACT", sub: "Start a conversation", destination: "#contact", camera: [3.65, -1.75, 1.8], target: [3.6, -1.6, -10.0] },
];

const words = {
  en: { hint: "MOVE TO EXPLORE · SELECT A GATEWAY TO ENTER", role: "SOFTWARE ENGINEER  /  BACKEND & SYSTEMS ARCHITECTURE", intro: "I design dependable software for real operational workflows.", enter: "ENTER THE SYSTEM", scroll: "SCROLL TO DESCEND", soundOn: "Sound on", soundOff: "Sound off", transition: "ENTERING", status: "SYSTEM ONLINE", location: "CAIRO, EGYPT", skip: "Skip 3D intro", continue: "CONTINUE TO SECTION", open: "OPEN CASE STUDY", back: "BACK TO UNIVERSE", close: "Close destination preview" },
  ar: { hint: "حرّك المؤشر للاستكشاف · اختر بوابة للدخول", role: "مهندس برمجيات  /  الأنظمة الخلفية ومعمارية الأنظمة", intro: "أصمم برمجيات موثوقة لمسارات العمل الواقعية.", enter: "استكشف المشاريع", scroll: "مرّر للتعمق", soundOn: "تشغيل الصوت", soundOff: "كتم الصوت", transition: "جارٍ الدخول إلى", status: "النظام يعمل", location: "القاهرة، مصر", skip: "تخطي المقدمة ثلاثية الأبعاد", continue: "متابعة إلى القسم", open: "فتح دراسة الحالة", back: "العودة إلى العالم", close: "إغلاق معاينة الوجهة" },
};

const destinationPanels = {
  en: {
    about: { eyebrow: "ABOUT / THE ENGINEER", title: "Engineering with context.", body: "Ahmed Gamal · Software Engineer based in Cairo. Focused on backend systems, APIs, and dependable business software.", tags: ["Cairo, Egypt", ".NET · C#", "B.Sc. Computer Science · 2024"] },
    projects: { eyebrow: "PROJECTS / SYSTEM MAP", title: "Two systems. Two real workflows.", body: "Choose a system to see its architecture, engineering decisions, supplied media, and implementation notes.", tags: ["Tamyinni · Nursery operations", "Rafiq · Clinic management"] },
    tamyinni: { eyebrow: "PROJECT / 01", title: "Tamyinni", body: "A multi-tenant nursery operations platform connecting staff workflows with family-facing updates.", tags: ["ASP.NET Core Web API", "SQL Server", "Angular", "SignalR"] },
    rafiq: { eyebrow: "PROJECT / 02", title: "Rafiq", body: "Clinic management software spanning patient records, appointments, clinical workflows, and billing.", tags: ["ASP.NET Core 9", "SQL Server", "Angular"] },
    skills: { eyebrow: "TECHNICAL SKILLS / TOOLKIT", title: "The tools behind the systems.", body: "A practical stack shaped by the projects and professional work shown in this portfolio.", tags: ["C# · ASP.NET Core", "EF Core · SQL Server", "Angular · TypeScript", "Docker · Git"] },
    experience: { eyebrow: "EXPERIENCE / JOURNEY", title: "Built across teams and products.", body: "Work includes DMS, Impact Service International, OGTech, and Beta Electronics, across backend, full-stack, and desktop software roles.", tags: ["DMS · .NET Developer", "Impact Service · Full Stack", "OGTech · Backend Intern", "Beta Electronics · Desktop"] },
    engineering: { eyebrow: "ENGINEERING / NOTES", title: "Decisions made visible.", body: "Notes on tenant boundaries, clinic installation isolation, and the operational rules behind appointments and billing.", tags: ["Security boundaries", "Data isolation", "Operational invariants"] },
    contact: { eyebrow: "CONTACT / START HERE", title: "Let’s build something useful.", body: "For software engineering opportunities, product work, or questions about these systems.", tags: ["ahmedgamal52001@gmail.com", "LinkedIn", "GitHub"] },
  },
  ar: {
    about: { eyebrow: "نبذة / المهندس", title: "هندسة تفهم السياق.", body: "أحمد جمال · مهندس برمجيات من القاهرة، أركز على الأنظمة الخلفية وواجهات API وبرمجيات الأعمال الموثوقة.", tags: ["القاهرة، مصر", ".NET · C#", "علوم الحاسب · 2024"] },
    projects: { eyebrow: "المشاريع / خريطة الأنظمة", title: "نظامان لمساري عمل حقيقيين.", body: "اختر نظامًا لاستكشاف معماريته وقراراته الهندسية والوسائط وملاحظات التنفيذ.", tags: ["Tamyinni · إدارة الحضانات", "Rafiq · إدارة العيادات"] },
    tamyinni: { eyebrow: "المشروع / 01", title: "Tamyinni", body: "منصة متعددة المستأجرين لإدارة الحضانات، تربط إجراءات الموظفين بالتحديثات الموجهة للأسر.", tags: ["ASP.NET Core Web API", "SQL Server", "Angular", "SignalR"] },
    rafiq: { eyebrow: "المشروع / 02", title: "Rafiq", body: "نظام لإدارة العيادات يشمل ملفات المرضى والمواعيد والإجراءات الطبية والفوترة.", tags: ["ASP.NET Core 9", "SQL Server", "Angular"] },
    skills: { eyebrow: "المهارات التقنية / الأدوات", title: "الأدوات وراء الأنظمة.", body: "مجموعة عملية من التقنيات المستخدمة في المشاريع والخبرات المعروضة هنا.", tags: ["C# · ASP.NET Core", "EF Core · SQL Server", "Angular · TypeScript", "Docker · Git"] },
    experience: { eyebrow: "الخبرة / الرحلة", title: "خبرة عبر فرق ومنتجات مختلفة.", body: "تشمل الخبرات DMS وImpact Service International وOGTech وBeta Electronics في تطوير الأنظمة الخلفية والتطبيقات المكتبية والمتكاملة.", tags: ["DMS · .NET", "Impact Service · Full Stack", "OGTech · تدريب خلفي", "Beta Electronics · Desktop"] },
    engineering: { eyebrow: "هندسة البرمجيات / ملاحظات", title: "قرارات هندسية واضحة.", body: "ملاحظات عن عزل المستأجرين، وقواعد بيانات تثبيت العيادات، وثوابت التشغيل للمواعيد والفوترة.", tags: ["حدود الأمان", "عزل البيانات", "ثوابت التشغيل"] },
    contact: { eyebrow: "التواصل / ابدأ هنا", title: "لنبنِ شيئًا مفيدًا.", body: "للفرص المهنية أو العمل على المنتجات أو الاستفسار عن الأنظمة المعروضة.", tags: ["ahmedgamal52001@gmail.com", "LinkedIn", "GitHub"] },
  },
} satisfies Record<Language, Record<GatewayId, DestinationPanel>>;

export default function ImmersiveHero({ lang = "en", theme = "light" }: { lang?: Language; theme?: "light" | "dark" }) {
  const router = useRouter();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);
  const focusRef = useRef<{ gateway: Gateway; started: number } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const enterRef = useRef<(gateway: Gateway) => void>(() => {});
  const audioRef = useRef<AudioContext | null>(null);
  const themeRef = useRef(theme);
  const rendererRef = useRef<import("three").WebGLRenderer | null>(null);
  const sceneRef = useRef<import("three").Scene | null>(null);
  const cameraRef = useRef<import("three").PerspectiveCamera | null>(null);
  const hoveredRef = useRef<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<Gateway | null>(null);
  const [transitioning, setTransitioning] = useState(false);
  const [sound, setSound] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const t = words[lang];
  themeRef.current = theme;
  hoveredRef.current = hovered;

  useEffect(() => {
    let alive = true;
    let frame = 0;
    let resizeObserver: ResizeObserver | undefined;
    let viewObserver: IntersectionObserver | undefined;
    let renderer: import("three").WebGLRenderer | undefined;
    let disposeScene: (() => void) | undefined;
    let onPointerMove: ((event: PointerEvent) => void) | undefined;
    let onPointerLeave: (() => void) | undefined;
    let onPointerDown: ((event: PointerEvent) => void) | undefined;
    let onScroll: (() => void) | undefined;
    let onVisibility: (() => void) | undefined;
    let clickable: import("three").Mesh[] = [];

    const sceneElement = canvasRef.current;
    if (!sceneElement) return;

    void import("three").then((THREE) => {
      if (!alive || !canvasRef.current) return;
      try {
        const canvas = canvasRef.current;
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: window.devicePixelRatio <= 1.5,
          alpha: false,
          powerPreference: "high-performance",
        });
        const pixelRatio = Math.min(Math.max(window.devicePixelRatio || 1, 1), 1.5);
        renderer.setPixelRatio(pixelRatio);
        const backgroundColor = themeRef.current === "light" ? 0xece5d9 : 0x03060c;
        renderer.setClearColor(backgroundColor, 1);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.18;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(backgroundColor);
        sceneRef.current = scene;
        disposeScene = () => {
          const geometries = new Set<import("three").BufferGeometry>();
          const materials = new Set<import("three").Material>();
          scene.traverse((object) => {
            const item = object as import("three").Mesh;
            if (item.geometry) geometries.add(item.geometry);
            const list = Array.isArray(item.material) ? item.material : item.material ? [item.material] : [];
            list.forEach((material) => materials.add(material));
          });
          geometries.forEach((geometry) => geometry.dispose());
          materials.forEach((material) => material.dispose());
        };
        scene.fog = new THREE.FogExp2(backgroundColor, 0.018);
        const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 110);
        cameraRef.current = camera;
        rendererRef.current = renderer;
        camera.position.set(0, 0.12, 11.7);
        const world = new THREE.Group();
        scene.add(world);

        scene.add(new THREE.HemisphereLight(0x8ca9d0, 0x15101a, 1.0));
        const keyLight = new THREE.PointLight(0x4c8cff, 42, 34, 1.8);
        keyLight.position.set(-5, 4, 1);
        scene.add(keyLight);
        const warmLight = new THREE.PointLight(0xffbf77, 26, 25, 1.8);
        warmLight.position.set(5, 1, -2);
        scene.add(warmLight);
        const deepLight = new THREE.PointLight(0x3766ff, 30, 28, 2);
        deepLight.position.set(0, -4, -9);
        scene.add(deepLight);

        const gold = new THREE.MeshStandardMaterial({ color: 0xc99c61, emissive: 0x915c29, emissiveIntensity: 1.15, metalness: .72, roughness: .26 });
        const cool = new THREE.MeshStandardMaterial({ color: 0x91bde9, emissive: 0x386ca9, emissiveIntensity: 1.05, metalness: .55, roughness: .3 });
        const darkMetal = new THREE.MeshStandardMaterial({ color: 0x16253c, emissive: 0x10284d, emissiveIntensity: .55, metalness: .82, roughness: .3 });
        const glass = new THREE.MeshBasicMaterial({ color: 0x315486, transparent: true, opacity: .105, side: THREE.DoubleSide, depthWrite: false });

        const archGeometry = new THREE.TorusGeometry(1.18, .038, 10, 72, Math.PI);
        const glowGeometry = new THREE.TorusGeometry(1.18, .085, 8, 72, Math.PI);
        const pillarGeometry = new THREE.BoxGeometry(.075, 2.45, .12);
        const beamGeometry = new THREE.BoxGeometry(2.36, .07, .13);
        const gatewayMaterial = new THREE.MeshStandardMaterial({ color: 0x91bde9, emissive: 0x28578c, emissiveIntensity: 1.55, metalness: .58, roughness: .24 });
        const glowMaterial = new THREE.MeshBasicMaterial({ color: 0x74a8eb, transparent: true, opacity: .12, side: THREE.DoubleSide, depthWrite: false });

        const createGateway = (gateway: Gateway, index: number) => {
          const group = new THREE.Group();
          group.position.set(gateway.target[0], gateway.target[1], gateway.target[2]);
          group.userData.gateway = gateway.id;
          const size = index === 0 ? 1.35 : 1;
          group.scale.setScalar(size);
          const left = new THREE.Mesh(pillarGeometry, index % 2 ? gold : gatewayMaterial);
          left.position.set(-1.15, -.48, 0);
          const right = left.clone();
          right.position.x = 1.15;
          const arch = new THREE.Mesh(archGeometry, index % 2 ? gold : gatewayMaterial);
          arch.position.y = .73;
          arch.rotation.z = Math.PI;
          const archGlow = new THREE.Mesh(glowGeometry, glowMaterial);
          archGlow.position.copy(arch.position);
          archGlow.rotation.copy(arch.rotation);
          const lintel = new THREE.Mesh(beamGeometry, darkMetal);
          lintel.position.set(0, .68, -.055);
          const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 2.9), glass);
          pane.position.set(0, -.24, -.12);
          const innerLine = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 2.5), new THREE.MeshBasicMaterial({ color: index % 2 ? 0xd2a060 : 0x6c9ed7, wireframe: true, transparent: true, opacity: .22, depthWrite: false }));
          innerLine.position.set(0, -.2, -.08);
          const base = new THREE.Mesh(new THREE.BoxGeometry(2.52, .09, .34), darkMetal);
          base.position.y = -1.75;
          const hitArea = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 3.05), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
          hitArea.position.z = .18;
          hitArea.userData.gateway = gateway;
          group.add(left, right, arch, archGlow, lintel, pane, innerLine, base, hitArea);

          for (let i = 0; i < 5; i++) {
            const pin = new THREE.Mesh(new THREE.SphereGeometry(.035 + i * .004, 10, 8), i % 2 ? gold : cool);
            pin.position.set(-.62 + i * .31, -.35 + (i % 2) * .2, .08);
            group.add(pin);
          }
          world.add(group);
          clickable.push(hitArea);
          return group;
        };

        const gateways3d = gateways.map(createGateway);
        const centerCore = new THREE.Group();
        centerCore.position.set(0, 0, -2.45);
        const core = new THREE.Mesh(new THREE.IcosahedronGeometry(.82, 1), new THREE.MeshStandardMaterial({ color: 0x162b48, emissive: 0x21487a, emissiveIntensity: 1.3, metalness: .78, roughness: .2, wireframe: true }));
        const coreInner = new THREE.Mesh(new THREE.IcosahedronGeometry(.43, 2), new THREE.MeshStandardMaterial({ color: 0xd0a36a, emissive: 0xa86b33, emissiveIntensity: 1.5, metalness: .52, roughness: .25, wireframe: true }));
        const coreHalo = new THREE.Mesh(new THREE.TorusGeometry(1.22, .012, 8, 100), gold);
        centerCore.add(core, coreInner, coreHalo);
        world.add(centerCore);

        const grid = new THREE.GridHelper(44, 54, 0x3b6593, 0x172b48);
        grid.position.set(0, -2.28, -13);
        const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material];
        gridMaterials.forEach((material) => { material.transparent = true; material.opacity = .36; });
        world.add(grid);

        const particlesCount = window.innerWidth < 700 ? 240 : 520;
        const positions = new Float32Array(particlesCount * 3);
        const colors = new Float32Array(particlesCount * 3);
        for (let i = 0; i < particlesCount; i++) {
          positions[i * 3] = (Math.random() - .5) * 33;
          positions[i * 3 + 1] = (Math.random() - .5) * 20;
          positions[i * 3 + 2] = -Math.random() * 42 + 3;
          const warmth = Math.random();
          colors[i * 3] = warmth > .82 ? 1 : .48;
          colors[i * 3 + 1] = warmth > .82 ? .68 : .68;
          colors[i * 3 + 2] = warmth > .82 ? .38 : .88;
        }
        const particleGeometry = new THREE.BufferGeometry();
        particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        particleGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        const particleMaterial = new THREE.PointsMaterial({ size: .027, vertexColors: true, transparent: true, opacity: .68, sizeAttenuation: true, depthWrite: false });
        const particles = new THREE.Points(particleGeometry, particleMaterial);
        world.add(particles);

        const structures: import("three").Object3D[] = [];
        const structureGeometries = [new THREE.BoxGeometry(.24, 1.7, .24), new THREE.OctahedronGeometry(.3, 0), new THREE.TorusKnotGeometry(.28, .055, 54, 8)];
        for (let i = 0; i < 14; i++) {
          const geometry = structureGeometries[i % structureGeometries.length];
          const mesh = new THREE.Mesh(geometry, i % 3 === 0 ? gold : i % 3 === 1 ? cool : darkMetal);
          const angle = (i / 14) * Math.PI * 2;
          const radius = 5.5 + (i % 3) * 1.1;
          mesh.position.set(Math.cos(angle) * radius, Math.sin(angle * 1.6) * 2.2, -4 - (i % 5) * 2.1);
          if (i % 3 === 0) mesh.scale.y = .45 + (i % 4) * .3;
          structures.push(mesh);
          world.add(mesh);
        }

        const routePoints = [
          new THREE.Vector3(0, 0, -2.4),
          ...gateways.map((gateway) => new THREE.Vector3(gateway.target[0], gateway.target[1], gateway.target[2])),
        ];
        const routePositions: number[] = [];
        gateways.forEach((gateway, index) => {
          const start = routePoints[0];
          const end = routePoints[index + 1];
          const middle = new THREE.Vector3((start.x + end.x) * .48, (start.y + end.y) * .48 + (index % 2 ? .34 : -.34), (start.z + end.z) * .52);
          const curve = new THREE.QuadraticBezierCurve3(start, middle, end);
          const points = curve.getPoints(18);
          for (let i = 0; i < points.length - 1; i++) routePositions.push(points[i].x, points[i].y, points[i].z, points[i + 1].x, points[i + 1].y, points[i + 1].z);
        });
        const routeGeometry = new THREE.BufferGeometry();
        routeGeometry.setAttribute("position", new THREE.Float32BufferAttribute(routePositions, 3));
        const routes = new THREE.LineSegments(routeGeometry, new THREE.LineBasicMaterial({ color: 0x5b82b1, transparent: true, opacity: .39 }));
        world.add(routes);

        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        const bounds = () => canvas.getBoundingClientRect();
        const updatePointer = (event: PointerEvent) => {
          const rect = bounds();
          pointerRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
          pointerRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
          pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
          raycaster.setFromCamera(pointer, camera);
          const hit = raycaster.intersectObjects(clickable, false)[0]?.object;
          const gateway = hit?.userData.gateway as Gateway | undefined;
          canvas.style.cursor = gateway ? "pointer" : "grab";
          if (gateway?.id !== hoveredRef.current) setHovered(gateway?.id ?? null);
        };
        onPointerMove = updatePointer;
        onPointerLeave = () => { pointerRef.current = { x: 0, y: 0 }; canvas.style.cursor = "grab"; setHovered(null); };
        onPointerDown = (event) => {
          const rect = bounds();
          pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
          raycaster.setFromCamera(pointer, camera);
          const gateway = raycaster.intersectObjects(clickable, false)[0]?.object.userData.gateway as Gateway | undefined;
          if (gateway) window.dispatchEvent(new CustomEvent("portfolio:enter-gateway", { detail: gateway.id }));
        };
        canvas.addEventListener("pointermove", onPointerMove);
        canvas.addEventListener("pointerleave", onPointerLeave);
        canvas.addEventListener("pointerdown", onPointerDown);

        onScroll = () => {
          const stage = stageRef.current;
          if (!stage || prefersReducedMotion) return;
          const scrollRange = Math.max(1, stage.offsetHeight - window.innerHeight);
          scrollRef.current = THREE.MathUtils.clamp((window.scrollY - stage.offsetTop) / scrollRange, 0, 1);
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();

        const resize = () => {
          const { width, height } = canvas.getBoundingClientRect();
          if (!width || !height || !renderer) return;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.fov = width < 640 ? 56 : 43;
          camera.updateProjectionMatrix();
          if (prefersReducedMotion) renderer.render(scene, camera);
        };
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(canvas);
        resize();

        const desiredPosition = new THREE.Vector3();
        const desiredTarget = new THREE.Vector3();
        const lookTarget = new THREE.Vector3();
        const cameraPosition = new THREE.Vector3();
        const cameraTarget = new THREE.Vector3();
        const gatewayScaleTarget = new THREE.Vector3();
        const sceneStartedAt = performance.now();
        let lastRenderedAt = 0;
        let inViewport = true;
        const tick = (now: number) => {
          frame = 0;
          if (!alive || !renderer || !inViewport || document.visibilityState === "hidden") return;
          if (!prefersReducedMotion && now - lastRenderedAt < 1000 / 30) {
            frame = window.requestAnimationFrame(tick);
            return;
          }
          lastRenderedAt = now;
          const elapsed = (now - sceneStartedAt) / 1000;
          const progress = prefersReducedMotion ? 0 : scrollRef.current;
          const pointerX = prefersReducedMotion ? 0 : pointerRef.current.x;
          const pointerY = prefersReducedMotion ? 0 : pointerRef.current.y;
          desiredPosition.set(pointerX * .72, .12 + pointerY * .31 - progress * .2, 11.7 - progress * 8.2);
          desiredTarget.set(pointerX * .28, pointerY * .13, -2.45 - progress * 5.2);
          const focus = focusRef.current;
          if (focus) {
            const mix = prefersReducedMotion ? 1 : Math.min((performance.now() - focus.started) / 1050, 1);
            const smooth = mix * mix * (3 - 2 * mix);
            cameraPosition.set(...focus.gateway.camera);
            cameraTarget.set(...focus.gateway.target);
            desiredPosition.lerp(cameraPosition, smooth);
            desiredTarget.lerp(cameraTarget, smooth);
          }
          camera.position.lerp(desiredPosition, prefersReducedMotion ? 1 : .095);
          lookTarget.lerp(desiredTarget, prefersReducedMotion ? 1 : .11);
          camera.lookAt(lookTarget);
          world.rotation.y += ((pointerX * .032) - world.rotation.y) * .018;
          world.rotation.x += ((-pointerY * .015) - world.rotation.x) * .018;
          centerCore.rotation.x = prefersReducedMotion ? 0 : elapsed * .12;
          centerCore.rotation.y = prefersReducedMotion ? 0 : elapsed * .19;
          particles.rotation.y = prefersReducedMotion ? 0 : elapsed * .003;
          structures.forEach((mesh, index) => {
            if (!prefersReducedMotion) {
              mesh.rotation.y += .0014 + (index % 3) * .00045;
              mesh.position.y += Math.sin(elapsed * .42 + index * 1.7) * .0007;
            }
          });
          gateways3d.forEach((gateway, index) => {
            const targetScale = hoveredRef.current === gateways[index].id ? 1.025 : 1;
            const baseScale = index === 0 ? 1.35 : 1;
            const scalar = baseScale * targetScale + (prefersReducedMotion ? 0 : Math.sin(elapsed * .55 + index) * .003);
            gatewayScaleTarget.setScalar(scalar);
            gateway.scale.lerp(gatewayScaleTarget, .08);
          });
          renderer.render(scene, camera);
          if (!prefersReducedMotion) frame = window.requestAnimationFrame(tick);
        };

        const startRendering = () => {
          if (alive && inViewport && document.visibilityState !== "hidden" && frame === 0) frame = window.requestAnimationFrame(tick);
        };
        viewObserver = new IntersectionObserver(([entry]) => {
          inViewport = entry.isIntersecting;
          if (inViewport) startRendering();
          else { window.cancelAnimationFrame(frame); frame = 0; }
        }, { threshold: 0 });
        viewObserver.observe(sceneElement);
        const onVisibilityChange = () => {
          if (document.visibilityState === "hidden") { window.cancelAnimationFrame(frame); frame = 0; }
          else startRendering();
        };
        onVisibility = onVisibilityChange;
        document.addEventListener("visibilitychange", onVisibilityChange);
        startRendering();
      } catch {
        setWebglError(true);
      }
    }).catch(() => setWebglError(true));

    return () => {
      alive = false;
      window.cancelAnimationFrame(frame);
      if (renderer) {
        const canvas = renderer.domElement;
        if (onPointerMove) canvas.removeEventListener("pointermove", onPointerMove);
        if (onPointerLeave) canvas.removeEventListener("pointerleave", onPointerLeave);
        if (onPointerDown) canvas.removeEventListener("pointerdown", onPointerDown);
        renderer.dispose();
      }
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
      disposeScene?.();
      resizeObserver?.disconnect();
      viewObserver?.disconnect();
      if (onScroll) window.removeEventListener("scroll", onScroll);
      if (onVisibility) document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    const enterGateway = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      const gateway = gateways.find((item) => item.id === id);
      if (gateway) enterRef.current(gateway);
    };
    const returnHome = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setSelected(null);
      setTransitioning(false);
      focusRef.current = null;
    };
    window.addEventListener("portfolio:enter-gateway", enterGateway);
    window.addEventListener("portfolio:return-home", returnHome);
    return () => {
      window.removeEventListener("portfolio:enter-gateway", enterGateway);
      window.removeEventListener("portfolio:return-home", returnHome);
    };
  }, []);

  useEffect(() => {
    const color = theme === "light" ? 0xece5d9 : 0x03060c;
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    const camera = cameraRef.current;
    if (!scene || !renderer || !camera) return;
    renderer.setClearColor(color, 1);
    if (scene.background instanceof Object && "set" in scene.background) scene.background.set(color);
    if (scene.fog && "color" in scene.fog) scene.fog.color.set(color);
    if (prefersReducedMotion) renderer.render(scene, camera);
  }, [theme, prefersReducedMotion]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    void audioRef.current?.close();
  }, []);

  function playChime() {
    if (!sound) return;
    try {
      const AudioContextClass = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      audioRef.current ??= new AudioContextClass();
      const context = audioRef.current;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(620, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(930, context.currentTime + .16);
      gain.gain.setValueAtTime(.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(.08, context.currentTime + .035);
      gain.gain.exponentialRampToValueAtTime(.0001, context.currentTime + .32);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + .33);
    } catch { /* Audio is an optional enhancement. */ }
  }

  function enter(gateway: Gateway) {
    if (timerRef.current) clearTimeout(timerRef.current);
    setSelected(gateway);
    setTransitioning(true);
    focusRef.current = { gateway, started: performance.now() };
    playChime();
    timerRef.current = setTimeout(() => setTransitioning(false), prefersReducedMotion ? 0 : 780);
  }
  enterRef.current = enter;

  function returnToUniverse() {
    if (timerRef.current) clearTimeout(timerRef.current);
    setSelected(null);
    setTransitioning(false);
    focusRef.current = null;
  }

  function continueToDestination() {
    if (!selected) return;
    const destination = selected.destination;
    returnToUniverse();
    if (destination.startsWith("/")) router.push(destination);
    else document.querySelector(destination)?.scrollIntoView({ behavior: prefersReducedMotion ? "instant" : "smooth", block: "start" });
  }

  const hoverGateway = gateways.find((gateway) => gateway.id === hovered);
  const selectedPanel = selected ? destinationPanels[lang][selected.id] : null;

  return (
    <div className="immersive-stage" ref={stageRef}>
      <section className={`immersive-hero immersive-theme-${theme}${webglError ? " immersive-fallback" : ""}`} id="home" aria-label="Immersive portfolio introduction">
        <canvas ref={canvasRef} className="immersive-canvas" aria-hidden="true" />
        <div className="immersive-vignette" aria-hidden="true" />
        <div className="immersive-grain" aria-hidden="true" />
        <div className="scene-readout scene-readout-left"><AudioLines size={13} /><span>{t.status}</span><b>AG / 01</b></div>
        <div className="scene-readout scene-readout-right"><span>{t.location}</span><b>3D · REALTIME</b></div>
        <div className="immersive-center" aria-live="polite">
          <p className="immersive-kicker"><i /> PORTFOLIO / 2026 <i /></p>
          <h1><span>AHMED</span><em>GAMAL</em></h1>
          <p className="immersive-role">{t.role}</p>
          <p className="immersive-intro">{t.intro}</p>
          <div className="immersive-socials"><a href="https://github.com/ahmedgamal23" target="_blank" rel="noreferrer">GITHUB <ArrowUpRight size={11}/></a><a href="https://www.linkedin.com/in/ahmed-gamal-667a061a3/" target="_blank" rel="noreferrer">LINKEDIN <ArrowUpRight size={11}/></a></div>
          <a className="immersive-enter" href="#projects" onClick={(event) => { event.preventDefault(); enter(gateways.find((gateway) => gateway.id === "projects")!); }}>
            <span>{t.enter}</span><ArrowUpRight size={15} />
          </a>
        </div>
        <div className="immersive-instruction"><Compass size={14} /><span>{hoverGateway ? `${hoverGateway.label} · ${hoverGateway.sub}` : t.hint}</span></div>
        <div className="gateway-dock" aria-label="Explore portfolio destinations">
          {gateways.map((gateway, index) => (
            <button className={`gateway-chip${hovered === gateway.id ? " gateway-chip-active" : ""}`} key={gateway.id} onClick={() => enter(gateway)} onMouseEnter={() => setHovered(gateway.id)} onMouseLeave={() => setHovered(null)} aria-label={`${gateway.label}: ${gateway.sub}`}>
              <span className="gateway-index">0{index + 1}</span><span className="gateway-label">{gateway.label}</span><ArrowUpRight size={12} />
            </button>
          ))}
        </div>
        <button className="sound-control" onClick={() => setSound((value) => !value)} aria-label={sound ? t.soundOff : t.soundOn} aria-pressed={sound}>
          {sound ? <Volume2 size={14} /> : <VolumeX size={14} />}<span>{sound ? t.soundOn : t.soundOff}</span>
        </button>
        <a className="scroll-cue" href="#about" onClick={(event) => { event.preventDefault(); enter(gateways.find((gateway) => gateway.id === "about")!); }}>
          <span>{t.scroll}</span><ArrowDown size={14} />
        </a>
        <span className="sr-only">{t.skip}</span>
        {selected && transitioning && <div className="scene-arrival" role="status"><span>{t.transition}</span><strong>{selected.label}</strong><i /></div>}
        {selected && !transitioning && selectedPanel && (
          <aside className="destination-panel" aria-live="polite" aria-label={selectedPanel.title}>
            <button className="destination-close" onClick={returnToUniverse} aria-label={t.close}><X size={15} /></button>
            <span className="destination-eyebrow">{selectedPanel.eyebrow}</span>
            <h2>{selectedPanel.title}</h2>
            <p>{selectedPanel.body}</p>
            <div className="destination-tags">{selectedPanel.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
            {selected.id === "projects" ? (
              <div className="destination-project-links">
                <Link href="/projects/tamyinni">Tamyinni <ArrowUpRight size={13} /></Link>
                <Link href="/projects/rafiq">Rafiq <ArrowUpRight size={13} /></Link>
              </div>
            ) : selected.id === "contact" ? (
              <a className="destination-primary" href="mailto:ahmedgamal52001@gmail.com">{lang === "ar" ? "راسلني بالبريد" : "EMAIL AHMED"}<ArrowUpRight size={13} /></a>
            ) : (
              <button className="destination-primary" onClick={continueToDestination}>
                {selected.destination.startsWith("/") ? t.open : t.continue}<ArrowRight size={13} />
              </button>
            )}
            <button className="destination-return" onClick={returnToUniverse}>{t.back}</button>
          </aside>
        )}
      </section>
    </div>
  );
}
