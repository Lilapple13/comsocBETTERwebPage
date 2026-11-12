"use client";

// Escena 3D del hero: dos manos low-poly al estilo de "La creación de Adán",
// con la forma exacta del boceto (scripts/manos/boceto.png).
//
// La escena la arma ./motorManos.ts (Three.js puro) a partir de
// ./manosMalla.json, que genera scripts/manos/generar_malla.py. Aquí solo se
// monta en react-three-fiber, se le pasa el scroll y el mouse, y se dibuja con
// un resplandor (bloom) de los addons de Three.js: no hace falta instalar nada.
//
//   · La mano que señala va a la izquierda; entre los índices late un punto de luz.
//   · Pulsos de energía recorren las manos hacia la yema; los nodos titilan y
//     se encienden por zonas; triángulos del borde se desprenden y suben.
//   · Scroll: se sueltan más fragmentos y las manos se acercan.
//   · Mouse: solo se iluminan las líneas por donde pasa (no mueve las manos).
//   · "Reducir movimiento": sin desplazamientos (ni balanceo, ni pulsos que
//     viajan, ni fragmentos); quedan el latido, los destellos y la estela.
//   · `pausada` detiene el dibujo cuando el hero no está en pantalla.
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { MotorManos } from "./motorManos";

// El lienzo es negro y se mezcla con la página en modo "screen": el negro
// desaparece y la luz se suma a los halos del hero, sin bordes rectos.
const FONDO = "#000000";
// Por si el resplandor llega a los bordes: el lienzo se funde en los cuatro lados.
const MASCARA =
  "linear-gradient(to right, transparent, #000 7%, #000 93%, transparent), " +
  "linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent)";

function crearResplandor(gl: THREE.WebGLRenderer, escena: THREE.Scene, camara: THREE.Camera, liviana: boolean) {
  const composer = new EffectComposer(gl);
  composer.addPass(new RenderPass(escena, camara));
  // fuerza, radio, umbral: solo brillan el contorno, los nodos y el punto de luz
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), liviana ? 0.75 : 0.9, 0, 0.3);
  // Pesos de los niveles de desenfoque: se apagan los más anchos para que el
  // resplandor quede pegado a las líneas y no vele todo el cuadro.
  bloom.compositeMaterial.uniforms.bloomFactors.value = [1.0, 0.75, 0.4, 0.12, 0.0];
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  return composer;
}

function Escena({ quieto, liviana }: { quieto: boolean; liviana: boolean }) {
  const gl = useThree((s) => s.gl);
  const escena = useThree((s) => s.scene);
  const camara = useThree((s) => s.camera);
  const ancho = useThree((s) => s.size.width);
  const alto = useThree((s) => s.size.height);
  const dpr = useThree((s) => s.viewport.dpr);

  const motor = useMemo(() => new MotorManos({ liviana }), [liviana]);
  const composer = useMemo(() => crearResplandor(gl, escena, camara, liviana), [gl, escena, camara, liviana]);

  useEffect(() => () => motor.liberar(), [motor]);
  useEffect(() => () => composer.dispose(), [composer]);
  useEffect(() => {
    composer.setPixelRatio(dpr);
    composer.setSize(ancho, alto);
  }, [composer, ancho, alto, dpr]);

  // Avance del scroll en los primeros ~700 px de la página (0..1)
  const scroll = useRef(0);
  useEffect(() => {
    const medir = () => {
      const tope = Math.min(window.innerHeight, 700);
      scroll.current = Math.min(Math.max(window.scrollY / tope, 0), 1);
    };
    medir();
    window.addEventListener("scroll", medir, { passive: true });
    return () => window.removeEventListener("scroll", medir);
  }, []);

  // ¿El mouse está sobre el lienzo?
  const encima = useRef(false);
  useEffect(() => {
    const lienzo = gl.domElement;
    const entra = () => (encima.current = true);
    const sale = () => (encima.current = false);
    lienzo.addEventListener("pointermove", entra);
    lienzo.addEventListener("pointerleave", sale);
    return () => {
      lienzo.removeEventListener("pointermove", entra);
      lienzo.removeEventListener("pointerleave", sale);
    };
  }, [gl]);

  // Prioridad 1: R3F deja de dibujar solo y lo hace el composer con el bloom.
  useFrame((estado, dt) => {
    motor.actualizar({
      dt,
      camara: estado.camera as THREE.PerspectiveCamera,
      ancho: estado.size.width,
      alto: estado.size.height,
      dpr: estado.viewport.dpr,
      puntero: encima.current ? estado.pointer : null,
      scroll: scroll.current,
      quieto,
    });
    composer.render(dt);
  }, 1);

  return <primitive object={motor.raiz} />;
}

export default function HeroManos({
  pausada,
  quieto,
  liviana,
}: {
  pausada: boolean;
  quieto: boolean;
  liviana: boolean;
}) {
  return (
    <Canvas
      dpr={[1, liviana ? 1.25 : 1.75]}
      camera={{ position: [0, 0, 6], fov: 32, near: 0.1, far: 60 }}
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
      flat
      // Con "reducir movimiento" sigue viva (latido, destellos), así que se
      // dibuja siempre que esté visible.
      frameloop={pausada ? "never" : "always"}
      style={{ mixBlendMode: "screen", maskImage: MASCARA, WebkitMaskImage: MASCARA, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}
      aria-hidden="true"
    >
      <color attach="background" args={[FONDO]} />
      <Escena quieto={quieto} liviana={liviana} />
    </Canvas>
  );
}
