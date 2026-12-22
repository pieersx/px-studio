// La escena 3D del Plano (decisión 141): el local de noche, sin React. Solo se descarga al acercarse al Plano (plano-3d.tsx).
// Usa la misma rejilla que el Plano dibujado: gx es x y gy es z. La altura (y) va en las mismas unidades.
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  CapsuleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Fog,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  type Material,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Raycaster,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { niveles, plano, type Box, type Noche, type Encuadre, type Zona } from "./data";
import { ESTADOS_CON_COLOR, type EstadoBox } from "./plano";

export type VistaDelPlano = Encuadre | Box;
export type EscenaDelPlano = {
  ver: (vista: VistaDelPlano) => void;
  poner: (estados: Record<string, EstadoBox>, elegido: string | null) => void;
  noche: (n: Noche) => void;
  girar: (radianes: number) => void;
  /** El Box que está bajo ese punto del lienzo (de -1 a 1), si hay uno. */
  boxEn: (x: number, y: number) => Box | null;
  medir: (ancho: number, alto: number) => void;
  andar: (si: boolean) => void;
  cerrar: () => void;
};

const ALTURA: Record<Zona, number> = { pista: 0, mezzanine: 0.95, terraza: 0 };
/** Centro y radio de lo que muestra cada vista. */
const VISTAS: Record<Encuadre, [number, number, number, number]> = {
  todo: [5.9, 0.7, 5.7, 7.1],
  pista: [5, 0.5, 5, 4.7],
  mezzanine: [10.4, 1, 5.2, 4.2],
  terraza: [5, 0.3, 10.5, 3.6],
};
const GIRO = 0.62; // ángulo de partida, desde el frente de la cabina
const GIRO_MAX = 0.85;
const ALZADA = 0.62;
const FOV = 30;

/** Números al azar pero siempre iguales: el público no cambia de sitio en cada visita. */
function azar(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function lienzo(w: number, h: number, pintar: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  pintar(el.getContext("2d")!);
  const t = new CanvasTexture(el);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function crearEscena(
  canvas: HTMLCanvasElement,
  opciones: {
    fuente: string;
    /** Posición en pantalla (px) de la etiqueta de cada Box, en cada cuadro. */
    alPintar: (id: string, x: number, y: number) => void;
    /** El equipo no llega a un movimiento fluido ni bajando la calidad. */
    alIrLento: () => void;
  },
): EscenaDelPlano {
  // Con gráficos por software el 3D iría a tirones: ahí no se crea y se queda el Plano dibujado.
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  let calidad = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(calidad);

  const scene = new Scene();
  scene.background = new Color("#000000");
  scene.fog = new Fog("#000000", 30, 62);
  const camera = new PerspectiveCamera(FOV, 1, 0.5, 120);

  const acento = new Color("#FF2E93");
  const banda = new Color("#FFE600");

  // ---------- Materiales y piezas ----------
  const mate = (color: string, roughness = 0.75, metalness = 0.1) => new MeshStandardMaterial({ color, roughness, metalness });
  const luz = (color: Color | string, fuerza = 1) => {
    const m = new MeshBasicMaterial({ toneMapped: false });
    m.color.set(color).multiplyScalar(fuerza);
    return m;
  };
  function pieza(
    geo: BoxGeometry | CylinderGeometry | SphereGeometry | PlaneGeometry | IcosahedronGeometry,
    m: Material,
    x: number,
    y: number,
    z: number,
    padre: Object3D = scene,
  ) {
    const o = new Mesh(geo, m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = !(m instanceof MeshBasicMaterial);
    padre.add(o);
    return o;
  }
  const caja = (w: number, h: number, d: number, m: Material, x: number, y: number, z: number, padre?: Object3D) =>
    pieza(new BoxGeometry(w, h, d), m, x, y, z, padre);
  const suave = (w: number, h: number, d: number, m: Material, x: number, y: number, z: number, padre?: Object3D) =>
    pieza(new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * 0.32), m, x, y, z, padre);

  const negro = mate("#15131a", 0.55, 0.25);
  const muro = mate("#1d1822", 0.9, 0);
  const metal = mate("#8d8a96", 0.3, 0.9);
  const linea = luz(acento, 1.6);

  /** Resplandor suave: hace de «bloom» sin un segundo pase de pintado, que en celular cuesta caro. */
  const halo = lienzo(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,0.85)");
    g.addColorStop(0.35, "rgba(255,255,255,0.28)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const brillo = (color: Color | string, opacity: number) =>
    new MeshBasicMaterial({
      map: halo,
      color,
      opacity,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
  function charco(m: Material, w: number, d: number, x: number, y: number, z: number) {
    const o = pieza(new PlaneGeometry(w, d), m, x, y, z);
    o.rotation.x = -Math.PI / 2;
    return o;
  }

  function letrero(texto: string, color: string, alto: number) {
    const t = lienzo(1024, 160, (c) => {
      c.font = `120px ${opciones.fuente}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.shadowColor = color;
      c.shadowBlur = 26;
      c.fillStyle = color;
      c.fillText(texto, 512, 84);
      c.shadowBlur = 0;
      c.fillText(texto, 512, 84);
    });
    const m = new MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false });
    return new Mesh(new PlaneGeometry(alto * 6.4, alto), m);
  }

  // ---------- El local ----------
  scene.add(new HemisphereLight("#b9a8ff", "#241018", 0.75));
  const luna = new DirectionalLight("#cfd6ff", 1.5);
  luna.position.set(15, 17, 14);
  luna.target.position.set(6, 0, 6);
  luna.castShadow = true;
  luna.shadow.mapSize.set(2048, 2048);
  luna.shadow.radius = 4;
  luna.shadow.bias = -0.0006;
  luna.shadow.normalBias = 0.03;
  Object.assign(luna.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 4, far: 46 });
  scene.add(luna, luna.target);

  const foco = (color: Color | string, fuerza: number, alcance: number, x: number, y: number, z: number) => {
    const p = new PointLight(color, fuerza, alcance, 1.6);
    p.position.set(x, y, z);
    scene.add(p);
    return p;
  };
  const focoPista = foco(acento, 60, 11, 5, 3.2, 5);
  const focoPantalla = foco(acento, 26, 8, 5, 2.1, 1.7);
  const focoBanda = foco(banda, 16, 8, 2, 2.6, 7);
  foco("#ffb35c", 16, 7, 5, 1.7, 8.2);
  foco("#ffc861", 26, 8, 10.4, 3, 5.2);
  foco("#ffcf8a", 20, 8, 5, 2.4, 11);

  caja(8.6, 0.24, 8.8, mate("#17141c", 0.35, 0.45), 4.9, -0.12, 4.4);
  caja(8.6, 0.05, 0.05, linea, 4.9, 0.02, 0.2);
  // Muros solo atrás y a la izquierda: el local se ve por dentro, como una maqueta.
  caja(8.6, 3.5, 0.18, muro, 4.9, 1.75, -0.05);
  caja(0.18, 2.5, 8.8, muro, 0.6, 1.25, 4.4);
  for (const y of [0.7, 1.3, 1.9]) caja(0.04, 0.045, 7.6, linea, 0.71, y, 4.6);
  const nombre = letrero("ÓRBITA", "#ffffff", 0.95);
  nombre.position.set(0.78, 2.08, 6.6);
  nombre.rotation.y = Math.PI / 2;

  // Pantalla LED: muestra el Flyer del Evento elegido.
  caja(4.7, 2.62, 0.12, negro, 5, 2.05, 0.1);
  const pantalla = new MeshBasicMaterial({ color: "#ffffff", toneMapped: false });
  const placa = pieza(new PlaneGeometry(4.5, 2.44), pantalla, 5, 2.05, 0.17);
  placa.visible = false;
  const brilloPantalla = brillo(acento, 0.5);
  pieza(new PlaneGeometry(8.4, 5.2), brilloPantalla, 5, 2.05, 0.06);
  for (const x of [1.75, 8.25]) {
    for (let i = 0; i < 3; i++) {
      suave(0.95, 0.78, 0.7, negro, x, 0.4 + i * 0.8, 0.6);
      const cono = pieza(new CylinderGeometry(0.27, 0.27, 0.03, 24), metal, x, 0.4 + i * 0.8, 0.96);
      cono.rotation.x = Math.PI / 2;
      const centro = pieza(new CylinderGeometry(0.2, 0.2, 0.05, 24), negro, x, 0.4 + i * 0.8, 0.965);
      centro.rotation.x = Math.PI / 2;
    }
  }

  // Cabina
  caja(3.6, 0.22, 1.3, negro, 5, 0.11, 0.95);
  suave(2.7, 0.66, 0.5, mate("#221d29", 0.4, 0.4), 5, 0.52, 1.28);
  caja(2.5, 0.05, 0.02, linea, 5, 0.42, 1.54);
  caja(2.5, 0.05, 0.02, linea, 5, 0.62, 1.54);
  for (const x of [4.3, 5.7]) {
    pieza(new CylinderGeometry(0.19, 0.19, 0.05, 28), metal, x, 0.88, 1.28);
    pieza(new CylinderGeometry(0.06, 0.06, 0.06, 16), linea, x, 0.89, 1.28);
  }
  caja(0.5, 0.07, 0.34, mate("#0c0b0f", 0.4, 0.3), 5, 0.88, 1.28);

  // Pista de baldosas encendidas
  const COL = 7;
  const FIL = 11;
  const paso = 0.5;
  const baldosas = new InstancedMesh(
    new BoxGeometry(paso * 0.92, 0.05, paso * 0.92),
    new MeshBasicMaterial({ toneMapped: false }),
    COL * FIL,
  );
  const aux = new Object3D();
  for (let i = 0; i < COL * FIL; i++) {
    aux.position.set(5 + ((i % COL) - (COL - 1) / 2) * paso, 0.02, 4.75 + (Math.floor(i / COL) - (FIL - 1) / 2) * paso);
    aux.updateMatrix();
    baldosas.setMatrixAt(i, aux.matrix);
  }
  scene.add(baldosas);
  const brilloPista = brillo(acento, 0.55);
  charco(brilloPista, 7.4, 9, 5, 0.06, 4.75);

  // Público: cuerpo, cabeza y brazos en alto. Una sola pieza repetida por parte.
  const alguien = azar(77);
  const gente = Array.from({ length: 44 }, (_, i) => ({
    x: 3.45 + alguien() * 3.1,
    z: 2.35 + alguien() * 4.9,
    talla: 0.9 + alguien() * 0.25,
    fase: alguien() * 6.28,
    mira: Math.PI + (alguien() - 0.5) * 1.4,
    arriba: i % 5 < 3,
  }));
  const ropa = ["#2b2230", "#3b2a3f", "#e9e2ee", "#51243d", "#1f2536", "#7a5b2f"];
  const pieles = ["#8d5a3c", "#b87f58", "#6b4029", "#c99470"];
  const cuerpos = new InstancedMesh(new CapsuleGeometry(0.105, 0.36, 4, 12), mate("#ffffff", 0.8, 0), gente.length);
  const cabezas = new InstancedMesh(new SphereGeometry(0.088, 14, 12), mate("#ffffff", 0.7, 0), gente.length);
  const brazos = new InstancedMesh(new CapsuleGeometry(0.03, 0.3, 3, 8), mate("#ffffff", 0.7, 0), gente.length * 2);
  gente.forEach((_, i) => {
    cuerpos.setColorAt(i, new Color(ropa[i % ropa.length]));
    const piel = new Color(pieles[i % pieles.length]);
    cabezas.setColorAt(i, piel);
    brazos.setColorAt(i * 2, piel);
    brazos.setColorAt(i * 2 + 1, piel);
  });
  scene.add(cuerpos, cabezas, brazos);

  function bailar(t: number) {
    gente.forEach((g, i) => {
      const salto = Math.abs(Math.sin(t * 3.1 + g.fase)) * 0.07;
      const vaiven = Math.sin(t * 3.1 + g.fase) * 0.09;
      aux.scale.setScalar(g.talla);
      aux.rotation.set(0, g.mira, vaiven);
      aux.position.set(g.x, 0.33 * g.talla + salto, g.z);
      aux.updateMatrix();
      cuerpos.setMatrixAt(i, aux.matrix);
      aux.position.set(g.x - vaiven * 0.35, 0.71 * g.talla + salto, g.z);
      aux.updateMatrix();
      cabezas.setMatrixAt(i, aux.matrix);
      for (const lado of [0, 1]) {
        const s = lado ? 1 : -1;
        const cx = Math.cos(g.mira);
        const cz = -Math.sin(g.mira);
        aux.rotation.set(0, g.mira, g.arriba ? s * -0.35 + vaiven : s * 0.45);
        aux.position.set(g.x + cx * s * 0.17, (g.arriba ? 0.74 : 0.42) * g.talla + salto, g.z + cz * s * 0.17);
        aux.updateMatrix();
        brazos.setMatrixAt(i * 2 + lado, aux.matrix);
      }
    });
    for (const m of [cuerpos, cabezas, brazos]) m.instanceMatrix.needsUpdate = true;
  }

  // Estructura con luces y haces
  // La de atrás va pegada al muro y más alta, para no tapar la pantalla.
  const ESTRUCTURAS = [
    { z: 0.75, y: 4.1 },
    { z: 6.2, y: 3.68 },
  ];
  for (const { z, y } of ESTRUCTURAS) {
    caja(7.4, 0.07, 0.07, metal, 5, y + 0.22, z);
    caja(7.4, 0.07, 0.07, metal, 5, y, z);
  }
  const degradado = lienzo(4, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.5, "#4a4a4a");
    g.addColorStop(1, "#000000");
    c.fillStyle = g;
    c.fillRect(0, 0, 4, 128);
  });
  const cono = new ConeGeometry(0.72, 4.1, 28, 1, true).translate(0, -2.05, 0);
  const matHaz = [acento, banda].map(
    (color) =>
      new MeshBasicMaterial({
        color,
        alphaMap: degradado,
        opacity: 0.36,
        transparent: true,
        blending: AdditiveBlending,
        depthWrite: false,
        side: DoubleSide,
        toneMapped: false,
      }),
  );
  const haces = ESTRUCTURAS.flatMap(({ z, y }, f) =>
    [2.5, 4.2, 5.8, 7.5].map((x, i) => {
      caja(0.2, 0.24, 0.2, negro, x, y - 0.16, z);
      const h = new Mesh(cono, matHaz[(i + f) % 2]);
      h.position.set(x, y - 0.23, z);
      scene.add(h);
      return { h, fase: i * 1.3 + f * 2.1, hacia: (5 - x) * 0.12, frente: f ? 0 : -0.5 };
    }),
  );
  const bola = pieza(
    new IcosahedronGeometry(0.4, 3),
    new MeshStandardMaterial({ color: "#ffffff", metalness: 0.55, roughness: 0.2, flatShading: true }),
    5,
    3.15,
    4.25,
  );
  caja(0.02, 0.5, 0.02, metal, 5, 3.6, 4.25);

  // Barra, con botellas iluminadas
  suave(3, 0.62, 0.42, mate("#2a1d17", 0.4, 0.2), 5, 0.31, 8.35);
  caja(3.1, 0.05, 0.5, mate("#c9a27a", 0.3, 0.3), 5, 0.64, 8.35);
  caja(2.8, 0.05, 0.02, luz("#ff9a3d", 1.7), 5, 0.14, 8.13);
  const botella = new CylinderGeometry(0.035, 0.045, 0.24, 8);
  ["#ffb84d", "#8be28b", "#ffffff", "#ff7d5c", "#ffd98a", "#9ed8ff"].forEach((color, i) =>
    pieza(botella, luz(color, 0.95), 4.05 + i * 0.16, 0.78, 8.42),
  );

  // Mezzanine, con baranda y escalera
  const madera = mate("#3a2a1d", 0.6, 0.1);
  caja(2.5, 0.95, 8, mate("#1f1a22", 0.7, 0.2), 10.55, 0.47, 5.2);
  caja(2.5, 0.04, 8, madera, 10.55, 0.965, 5.2);
  caja(0.03, 0.05, 8, luz("#ffc24d", 1.6), 9.29, 0.86, 5.2);
  caja(2.5, 0.05, 0.03, luz("#ffc24d", 1.6), 10.55, 0.86, 9.21);
  caja(0.04, 0.04, 6.7, metal, 9.36, 1.42, 4.55);
  for (let z = 1.3; z < 8; z += 0.82) caja(0.03, 0.46, 0.03, metal, 9.36, 1.19, z);
  for (let i = 0; i < 5; i++) caja(0.24, 0.19 * (i + 1), 0.95, negro, 8.1 + i * 0.24, 0.095 * (i + 1), 8.65);
  const rotuloMezzanine = letrero("MEZZANINE VIP", "#ffcf5a", 0.5);
  rotuloMezzanine.position.set(10.55, 0.44, 9.23);

  // Terraza de madera, con plantas y luces colgadas
  caja(8.6, 0.16, 3.3, madera, 4.9, -0.08, 10.65);
  for (let z = 9.2; z < 12.2; z += 0.3) caja(8.6, 0.012, 0.02, negro, 4.9, 0.004, z);
  const hojas = mate("#2f8f4e", 0.9, 0);
  for (const [x, z] of [
    [1, 9.6],
    [1, 11.8],
    [8.8, 9.7],
    [8.8, 11.8],
    [5, 9.7],
  ]) {
    pieza(new CylinderGeometry(0.2, 0.15, 0.34, 14), mate("#c7bcb0", 0.8, 0), x, 0.17, z);
    for (let i = 0; i < 5; i++) {
      const h = pieza(
        new IcosahedronGeometry(0.17 + alguien() * 0.09, 1),
        hojas,
        x + (alguien() - 0.5) * 0.3,
        0.46 + alguien() * 0.3,
        z + (alguien() - 0.5) * 0.3,
      );
      h.rotation.set(alguien() * 3, alguien() * 3, 0);
    }
  }
  for (const x of [1.1, 8.7]) for (const z of [9.3, 12.1]) caja(0.05, 1.9, 0.05, metal, x, 0.95, z);
  const foquito = new SphereGeometry(0.05, 10, 8);
  const luzCalida = luz("#ffd59a", 1.6);
  for (const z of [9.3, 12.1])
    for (let i = 0; i <= 12; i++) pieza(foquito, luzCalida, 1.1 + (7.6 * i) / 12, 1.88 - Math.sin((Math.PI * i) / 12) * 0.38, z);
  const rotuloTerraza = letrero("TERRAZA", "#ffd59a", 0.5);
  rotuloTerraza.rotation.x = -Math.PI / 2;
  rotuloTerraza.position.set(5, 0.03, 11.9);
  scene.add(nombre, rotuloMezzanine, rotuloTerraza);

  // ---------- Boxes: sofá en U, mesa con botella y, si está separado, su grupo ----------
  const vestido = ropa.map((c) => mate(c, 0.8, 0));
  const piel = pieles.map((c) => mate(c, 0.7, 0));
  const puestos = plano.map((box, n) => {
    const g = new Group();
    const escala = box.nivel === "black" ? 1.22 : box.nivel === "gold" ? 0.98 : 1;
    g.position.set(box.gx, ALTURA[box.zona], box.gy);
    // El sofá da la espalda al muro y mira a la pista; en la terraza, mira al frente.
    g.rotation.y = box.zona === "terraza" ? -Math.PI / 2 : box.gx > 5 ? Math.PI : 0;
    g.scale.setScalar(escala);
    const tela = new MeshStandardMaterial({ roughness: 0.62, metalness: 0.08 });
    const borde = new MeshBasicMaterial({ toneMapped: false });
    const suelo = brillo("#ffffff", 0.5);
    suave(1.62, 0.1, 1.62, negro, 0, 0.05, 0, g);
    caja(1.66, 0.035, 1.66, borde, 0, 0.025, 0, g);
    const aura = pieza(new PlaneGeometry(3, 3), suelo, 0, 0.012, 0, g);
    aura.rotation.x = -Math.PI / 2;
    suave(0.42, 0.26, 1.36, tela, -0.46, 0.25, 0, g);
    suave(0.18, 0.56, 1.5, tela, -0.68, 0.42, 0, g);
    for (const s of [-1, 1]) {
      suave(0.86, 0.26, 0.4, tela, 0.1, 0.25, s * 0.5, g);
      suave(1.2, 0.46, 0.16, tela, -0.06, 0.37, s * 0.7, g);
    }
    pieza(new CylinderGeometry(0.24, 0.24, 0.035, 26), metal, 0.2, 0.4, 0, g);
    pieza(new CylinderGeometry(0.04, 0.09, 0.3, 12), metal, 0.2, 0.24, 0, g);
    const vidrio = mate(box.nivel === "black" ? "#f2d27a" : "#2f7d4a", 0.15, 0.3);
    pieza(new CylinderGeometry(0.045, 0.045, 0.2, 12), vidrio, 0.16, 0.52, 0.03, g);
    pieza(new CylinderGeometry(0.016, 0.03, 0.12, 10), vidrio, 0.16, 0.67, 0.03, g);
    for (const a of [0.4, 2.2, 4.4])
      pieza(new CylinderGeometry(0.024, 0.02, 0.07, 10), metal, 0.2 + Math.cos(a) * 0.16, 0.455, Math.sin(a) * 0.16, g);
    const grupo = new Group();
    for (const [i, [x, z]] of [
      [-0.44, -0.32],
      [-0.44, 0.3],
      [0.14, 0.52],
      [0.1, -0.52],
    ].entries()) {
      const cuerpo = new Mesh(cuerpos.geometry, vestido[(i + n) % vestido.length]);
      cuerpo.position.set(x, 0.56, z);
      cuerpo.scale.set(1, 0.78, 1);
      const cabeza = new Mesh(cabezas.geometry, piel[(i + n) % piel.length]);
      cabeza.position.set(x, 0.89, z);
      cuerpo.castShadow = cabeza.castShadow = true;
      grupo.add(cuerpo, cabeza);
    }
    g.add(grupo);
    // Caja invisible para tocar el Box entero, no solo sus piezas.
    const toque = pieza(new BoxGeometry(1.6, 0.9, 1.6), new MeshBasicMaterial({ visible: false }), 0, 0.45, 0, g);
    toque.userData.box = box;
    scene.add(g);
    return { box, g, escala, tela, borde, suelo, grupo, toque, estado: "libre" as EstadoBox, elegido: false };
  });

  function pintarBoxes() {
    for (const p of puestos) {
      const color =
        p.estado === "ocupado"
          ? ESTADOS_CON_COLOR.ocupado.color
          : p.elegido
            ? acento
            : p.estado === "apartado"
              ? ESTADOS_CON_COLOR.apartado.color
              : niveles[p.box.nivel].color;
      p.tela.color.set(color).multiplyScalar(p.estado === "ocupado" ? 0.6 : 0.85);
      p.borde.color.set(color).multiplyScalar(p.estado === "ocupado" ? 0.35 : 1.4);
      p.suelo.color.set(color);
      p.suelo.opacity = p.estado === "ocupado" ? 0 : p.elegido ? 0.95 : 0.42;
      p.grupo.visible = p.estado === "ocupado";
    }
    renderer.shadowMap.needsUpdate = true;
  }

  // ---------- Cámara ----------
  const meta = { centro: new Vector3(...VISTAS.todo.slice(0, 3)), radio: VISTAS.todo[3], giro: GIRO, alzada: ALZADA };
  const ahora = { centro: meta.centro.clone(), radio: meta.radio * 1.25, giro: GIRO + 0.45, alzada: ALZADA + 0.12 };
  let ancho = 1;
  let alto = 1;
  function acomodar(dt: number) {
    const k = 1 - Math.exp(-dt * 4.2);
    ahora.centro.lerp(meta.centro, k);
    ahora.radio += (meta.radio - ahora.radio) * k;
    ahora.giro += (meta.giro - ahora.giro) * k;
    ahora.alzada += (meta.alzada - ahora.alzada) * k;
    // La distancia sale del lado más angosto, así todo cabe en un celular y en una PC.
    const medio = MathUtils.degToRad(FOV / 2);
    const horizontal = Math.atan(Math.tan(medio) * camera.aspect);
    const d = ahora.radio / Math.sin(Math.min(horizontal, medio * 1.28));
    camera.position.set(
      ahora.centro.x + Math.sin(ahora.giro) * Math.cos(ahora.alzada) * d,
      ahora.centro.y + Math.sin(ahora.alzada) * d,
      ahora.centro.z + Math.cos(ahora.giro) * Math.cos(ahora.alzada) * d,
    );
    camera.lookAt(ahora.centro);
  }

  // ---------- Pintado ----------
  const punto = new Vector3();
  const tono = new Color();
  function pintar(t: number, dt: number) {
    acomodar(dt);
    bailar(t);
    for (let i = 0; i < COL * FIL; i++) {
      const onda = 0.5 + 0.5 * Math.sin(t * 1.7 + (i % COL) * 0.9 + Math.floor(i / COL) * 0.6);
      const clara = (i + Math.floor(i / COL)) % 2 === 0;
      // Casi todas del color del Evento; una que otra, del segundo color.
      if (i % 11 === 4) tono.copy(banda).multiplyScalar(0.15 + onda * 0.75);
      else tono.copy(acento).multiplyScalar(clara ? 0.3 + onda * 0.95 : 0.06 + onda * 0.18);
      baldosas.setColorAt(i, tono);
    }
    baldosas.instanceColor!.needsUpdate = true;
    for (const { h, fase, hacia, frente } of haces)
      h.rotation.set(frente + Math.sin(t * 0.7 + fase) * 0.32, 0, hacia + Math.sin(t * 0.5 + fase) * 0.3);
    bola.rotation.y = t * 0.5;
    focoPista.intensity = 52 + Math.sin(t * 3.1) * 12;
    for (const p of puestos) {
      if (p.estado === "apartado") p.borde.color.set(ESTADOS_CON_COLOR.apartado.color).multiplyScalar(0.8 + Math.sin(t * 5) * 0.6);
      punto.set(p.box.gx, ALTURA[p.box.zona] + 1.02 * p.escala, p.box.gy).project(camera);
      opciones.alPintar(p.box.id, ((punto.x + 1) / 2) * ancho, ((1 - punto.y) / 2) * alto);
    }
    renderer.render(scene, camera);
  }

  let cuadro = 0;
  let previo = 0;
  let tiempo = 0;
  let lentos = 0;
  let contados = 0;
  function cuadroSiguiente(ms: number) {
    cuadro = requestAnimationFrame(cuadroSiguiente);
    const dt = previo ? (ms - previo) / 1000 : 0.016;
    previo = ms;
    tiempo += Math.min(dt, 0.05);
    pintar(tiempo, Math.min(dt, 0.05));
    // Cada 60 cuadros: si la mayoría va lenta, baja la definición; si ya no puede bajar, avisa.
    contados++;
    if (dt > 0.042) lentos++;
    if (contados < 60) return;
    if (lentos > 35) {
      if (calidad > 1) {
        calidad = Math.max(1, calidad - 0.5);
        renderer.setPixelRatio(calidad);
        renderer.setSize(ancho, alto, false);
      } else opciones.alIrLento();
    }
    contados = lentos = 0;
  }

  const cargador = new TextureLoader();
  let foto: Texture | null = null;
  let pedida = "";
  const rayo = new Raycaster();
  pintarBoxes();

  return {
    ver(vista) {
      const esBox = typeof vista === "object";
      const [x, y, z, r] = esBox ? [vista.gx, ALTURA[vista.zona] + 0.4, vista.gy, 2.1] : VISTAS[vista];
      meta.centro.set(x, y, z);
      meta.radio = r;
      meta.alzada = esBox ? 0.5 : ALZADA;
      meta.giro = GIRO;
    },
    poner(estados, elegido) {
      for (const p of puestos) {
        p.estado = estados[p.box.id] ?? "libre";
        p.elegido = p.box.id === elegido;
      }
      pintarBoxes();
    },
    noche(n) {
      acento.set(n.tinta.titulo);
      banda.set(n.tinta.banda);
      linea.color.copy(acento).multiplyScalar(1.6);
      for (const m of [brilloPista, brilloPantalla, matHaz[0]]) m.color.copy(acento);
      matHaz[1].color.copy(banda);
      focoPista.color.copy(acento);
      focoPantalla.color.copy(acento);
      focoBanda.color.copy(banda);
      pintarBoxes();
      pedida = n.foto;
      cargador.load(n.foto, (t) => {
        if (pedida !== n.foto) return t.dispose();
        // El Flyer es 4:5 y la pantalla, apaisada: se ve la franja con la cara y el nombre.
        t.colorSpace = SRGBColorSpace;
        t.repeat.set(1, 0.434);
        t.offset.set(0, 0.3);
        t.anisotropy = 4;
        foto?.dispose();
        foto = pantalla.map = t;
        pantalla.needsUpdate = true;
        placa.visible = true;
      });
    },
    girar(radianes) {
      meta.giro = MathUtils.clamp(meta.giro + radianes, GIRO - GIRO_MAX, GIRO + GIRO_MAX);
    },
    boxEn(x, y) {
      rayo.setFromCamera(new Vector2(x, y), camera);
      return (rayo.intersectObjects(puestos.map((p) => p.toque))[0]?.object.userData.box as Box | undefined) ?? null;
    },
    medir(w, h) {
      if (!w || !h) return;
      ancho = w;
      alto = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      pintar(tiempo, 0);
    },
    andar(si) {
      cancelAnimationFrame(cuadro);
      previo = contados = lentos = 0;
      if (si) cuadro = requestAnimationFrame(cuadroSiguiente);
    },
    cerrar() {
      cancelAnimationFrame(cuadro);
      pedida = "";
      scene.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat() as MeshBasicMaterial[]) {
          m.map?.dispose();
          m.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
