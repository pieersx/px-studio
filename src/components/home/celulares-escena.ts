// Los dos celulares de la portada en 3D (decisión 146), sin React ni DOM (corre en un worker): el del Usuario final delante y el del dueño detrás.
// Se modelan aquí con formas de three (sin archivo .glb que descargar) y la pantalla es la captura real de cada Demo.
import {
  ACESFilmicToneMapping,
  CircleGeometry,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  ImageBitmapLoader,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Demo } from "@/lib/catalog";

export type Pantallas = Demo["pantallas"];
/** El lienzo con su contexto ya abierto: así se sabe si hay tarjeta gráfica antes de descargar `three`. */
export type Lienzo = { canvas: OffscreenCanvas; context: WebGL2RenderingContext; densidad: number };
export type EscenaDeCelulares = {
  /** Cambia las capturas: los celulares dan una vuelta y vuelven con la pantalla nueva. */
  mostrar: (p: Pantallas) => Promise<void>;
  girar: (radianes: number) => void;
  soltar: () => void;
  mirar: (x: number, y: number) => void;
  medir: (ancho: number, alto: number) => void;
  andar: (si: boolean) => void;
};

const ANCHO = 3.6;
const ALTO = ANCHO * (844 / 390);
const GROSOR = 0.34;
const RADIO = 0.58;
const FOV = 26;
/** Unidades que caben a lo ancho: los dos celulares con su aire. */
const VISTA = 8.1;

function contorno(w: number, h: number, r: number) {
  const [x, y] = [-w / 2, -h / 2];
  const s = new Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Una cara plana con las coordenadas de la imagen de 0 a 1. */
function cara(w: number, h: number, r: number) {
  const g = new ShapeGeometry(contorno(w, h, r), 16);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

function celular(marco: MeshStandardMaterial) {
  const g = new Group();
  const bisel = 0.07;
  const cuerpo = new ExtrudeGeometry(contorno(ANCHO - bisel * 2, ALTO - bisel * 2, RADIO), {
    depth: GROSOR - bisel * 2,
    bevelSize: bisel,
    bevelThickness: bisel,
    bevelSegments: 6,
    curveSegments: 20,
  });
  cuerpo.translate(0, 0, -(GROSOR - bisel * 2) / 2);
  g.add(new Mesh(cuerpo, marco));

  const frente = GROSOR / 2;
  const negro = new MeshBasicMaterial({ color: "#050505" });
  const vidrio = new Mesh(cara(ANCHO - 0.1, ALTO - 0.1, RADIO), negro);
  vidrio.position.z = frente + 0.002;
  const pantalla = new Mesh(cara(ANCHO - 0.26, ALTO - 0.26, RADIO - 0.08), new MeshBasicMaterial({ color: "#050505", toneMapped: false }));
  pantalla.position.z = frente + 0.006;
  // El brillo del vidrio: solo refleja, no tapa la captura.
  const brillo = new Mesh(
    cara(ANCHO - 0.1, ALTO - 0.1, RADIO),
    new MeshPhysicalMaterial({ color: "#000000", roughness: 0.08, transparent: true, opacity: 0.1, envMapIntensity: 1.6 }),
  );
  brillo.position.z = frente + 0.01;

  // Espalda con sus dos cámaras: se ve cuando el celular da la vuelta.
  const espalda = new Mesh(
    cara(ANCHO - 0.16, ALTO - 0.16, RADIO),
    new MeshStandardMaterial({ color: "#1b1b1d", roughness: 0.32, metalness: 0.4 }),
  );
  espalda.rotation.y = Math.PI;
  espalda.position.z = -frente - 0.002;
  const isla = new Mesh(new RoundedBoxGeometry(1.35, 1.35, 0.12, 5, 0.06), marco);
  isla.position.set(0.95, ALTO / 2 - 1, -frente - 0.05);
  g.add(vidrio, pantalla, brillo, espalda, isla);
  for (const [x, y] of [
    [0.68, 0.27],
    [1.22, -0.27],
  ]) {
    const aro = new Mesh(new CylinderGeometry(0.27, 0.27, 0.12, 32), marco);
    aro.rotation.x = Math.PI / 2;
    aro.position.set(x, ALTO / 2 - 1 + y, -frente - 0.14);
    const lente = new Mesh(new CircleGeometry(0.2, 32), new MeshStandardMaterial({ color: "#04060a", roughness: 0.05, metalness: 0.9 }));
    lente.rotation.y = Math.PI;
    lente.position.set(x, ALTO / 2 - 1 + y, -frente - 0.205);
    g.add(aro, lente);
  }
  for (const [x, y, alto] of [
    [ANCHO / 2, 1.3, 0.95],
    [-ANCHO / 2, 1.7, 0.55],
    [-ANCHO / 2, 0.95, 0.55],
  ]) {
    const boton = new Mesh(new RoundedBoxGeometry(0.07, alto, 0.13, 3, 0.03), marco);
    boton.position.set(x, y, 0);
    g.add(boton);
  }
  return { grupo: g, pantalla: pantalla.material };
}

export async function crearEscena({ canvas, context, densidad }: Lienzo, primeras: Pantallas): Promise<EscenaDeCelulares> {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.setPixelRatio(Math.min(densidad, 2));

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const cuarto = new RoomEnvironment();
  const entorno = pmrem.fromScene(cuarto, 0.03);
  cuarto.dispose();
  pmrem.dispose();
  scene.environment = entorno.texture;
  const sol = new DirectionalLight("#ffffff", 2.2);
  sol.position.set(-4, 6, 8);
  scene.add(sol);
  const camera = new PerspectiveCamera(FOV, 1, 1, 80);

  const titanio = new MeshStandardMaterial({ color: "#8d8a85", metalness: 1, roughness: 0.28 });
  const grafito = new MeshStandardMaterial({ color: "#3a3a3d", metalness: 1, roughness: 0.32 });
  const usuario = celular(titanio);
  const dueno = celular(grafito);
  // De pie, uno delante del otro y apenas abiertos, como los sostendrías para enseñarlos.
  const poses = [
    { ...usuario, x: -1.75, y: 0, z: 0.9, giro: 0.3, ladeo: 0.045, atraso: 0 },
    { ...dueno, x: 2.05, y: -0.75, z: -0.9, giro: -0.36, ladeo: -0.05, atraso: 0.12 },
  ];
  for (const p of poses) scene.add(p.grupo);

  const cargador = new ImageBitmapLoader();
  // Una imagen ya decodificada no se puede voltear al subirla a la gráfica: se pide volteada.
  cargador.setOptions({ imageOrientation: "flipY" });
  const guardadas = new Map<string, Promise<Texture>>();
  const cargar = (src: string) => {
    let t = guardadas.get(src);
    if (!t) {
      const carga = cargador.loadAsync(src).then((imagen) => {
        const x = new Texture(imagen);
        x.flipY = false;
        x.needsUpdate = true;
        x.colorSpace = SRGBColorSpace;
        x.anisotropy = renderer.capabilities.getMaxAnisotropy();
        renderer.initTexture(x);
        return x;
      });
      // Una carga fallida no se recuerda: al volver a ese Rubro se intenta otra vez.
      carga.catch(() => guardadas.delete(src));
      t = carga;
      guardadas.set(src, t);
    }
    return t;
  };
  const poner = (m: MeshBasicMaterial, t: Texture) => {
    m.map = t;
    m.color.set("#ffffff");
    m.needsUpdate = true;
  };

  const inicio = await Promise.all([cargar(primeras.usuario), cargar(primeras.dueno)]);
  inicio.forEach((t, i) => poner(poses[i].pantalla, t));

  // ---------- Movimiento ----------
  let pedido = 0;
  let vuelta: { desde: number; nuevas: Texture[]; puestas: boolean[] } | null = null;
  let enCola: Texture[] | null = null;
  let arrastre = 0;
  let velocidad = 0;
  let suelto = true;
  const mira = { x: 0, y: 0 };
  const mirando = { x: 0, y: 0 };
  let activo = false;
  let raf = 0;
  let antes = 0;
  const DURA = 1.05;
  const curva = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

  function pintar() {
    raf = activo ? requestAnimationFrame(pintar) : 0;
    const t = performance.now() / 1000;
    const dt = Math.min(0.05, antes ? t - antes : 0.016);
    antes = t;
    if (suelto) {
      // Al soltarlo vuelve solo a su sitio, con un resorte.
      velocidad += (-arrastre * 26 - velocidad * 7) * dt;
      arrastre += velocidad * dt;
    }
    mirando.x = MathUtils.damp(mirando.x, mira.x, 5, dt);
    mirando.y = MathUtils.damp(mirando.y, mira.y, 5, dt);
    let acabo = true;
    poses.forEach((p, i) => {
      let extra = 0;
      if (vuelta) {
        const k = MathUtils.clamp((t - vuelta.desde - p.atraso) / DURA, 0, 1);
        extra = curva(k) * Math.PI * 2;
        // De espaldas nadie ve la pantalla: ahí se cambia la captura.
        if (k >= 0.5 && !vuelta.puestas[i]) {
          poner(p.pantalla, vuelta.nuevas[i]);
          vuelta.puestas[i] = true;
        }
        if (k < 1) acabo = false;
      }
      const vaiven = Math.sin(t * 0.8 + i * 1.7);
      p.grupo.position.set(p.x, p.y + vaiven * 0.07, p.z);
      p.grupo.rotation.set(mirando.y * 0.12 + vaiven * 0.012, p.giro + extra + arrastre + mirando.x * 0.22, p.ladeo);
    });
    if (acabo) {
      vuelta = enCola && { desde: t, nuevas: enCola, puestas: [false, false] };
      enCola = null;
    }
    renderer.render(scene, camera);
  }

  return {
    async mostrar(p) {
      const yo = ++pedido;
      const nuevas = await Promise.all([cargar(p.usuario), cargar(p.dueno)]);
      if (yo !== pedido) return;
      // Si ya están girando: antes de media vuelta se cambia el destino; después, dan otra al terminar.
      if (!vuelta) vuelta = { desde: performance.now() / 1000, nuevas, puestas: [false, false] };
      else if (vuelta.puestas.includes(true)) enCola = nuevas;
      else vuelta.nuevas = nuevas;
    },
    girar(r) {
      suelto = false;
      arrastre += r;
      velocidad = 0;
    },
    soltar() {
      // Se queda la vuelta más cercana: nunca desenrolla varias.
      arrastre = MathUtils.euclideanModulo(arrastre + Math.PI, Math.PI * 2) - Math.PI;
      suelto = true;
    },
    mirar(x, y) {
      mira.x = x;
      mira.y = y;
    },
    medir(ancho, alto) {
      if (!ancho || !alto) return;
      renderer.setSize(ancho, alto, false);
      camera.aspect = ancho / alto;
      const lejos = VISTA / 2 / (Math.tan(MathUtils.degToRad(FOV / 2)) * camera.aspect);
      const alcance = 2 * lejos * Math.tan(MathUtils.degToRad(FOV / 2));
      // Los celulares se alinean por arriba: lo que no cabe se corta por abajo, detrás de la sección siguiente.
      camera.position.set(0, ALTO / 2 + 0.55 - alcance / 2, lejos);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    },
    andar(si) {
      if (si === activo) return;
      activo = si;
      antes = 0;
      if (si) raf = requestAnimationFrame(pintar);
      else cancelAnimationFrame(raf);
    },
  };
}
