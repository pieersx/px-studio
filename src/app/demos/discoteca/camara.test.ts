// Qué le dice el Modo puerta al portero cuando la cámara no abre, sin navegador: error del navegador -> motivo y mensaje.

import { describe, expect, test } from "bun:test";
import { codigoDelQr, mensajeDeFalla, motivoDeFalla } from "./camara";

const error = (name: string) => Object.assign(new Error(name), { name });

describe("motivoDeFalla", () => {
  test("distingue permiso negado, sin cámara, cámara ocupada y navegador sin soporte", () => {
    expect(motivoDeFalla(error("NotAllowedError"))).toBe("permiso");
    expect(motivoDeFalla(error("SecurityError"))).toBe("permiso");
    expect(motivoDeFalla(error("NotFoundError"))).toBe("sinCamara");
    expect(motivoDeFalla(error("OverconstrainedError"))).toBe("sinCamara");
    expect(motivoDeFalla(error("NotReadableError"))).toBe("ocupada");
    expect(motivoDeFalla(error("TypeError"))).toBe("sinSoporte");
  });

  test("cualquier otra cosa cae en un motivo genérico", () => {
    expect(motivoDeFalla("boom")).toBe("otra");
    expect(motivoDeFalla(undefined)).toBe("otra");
  });
});

describe("mensajeDeFalla", () => {
  test("cada motivo termina mandando al portero a escribir el código", () => {
    for (const m of ["permiso", "sinCamara", "ocupada", "sinSoporte", "otra"] as const) {
      expect(mensajeDeFalla(m)).toContain("escribe el código");
    }
    expect(mensajeDeFalla("permiso")).toContain("permiso");
  });
});

describe("codigoDelQr", () => {
  test("devuelve el texto del QR sin espacios de más", () => {
    expect(codigoDelQr("ORB-AB12C")).toBe("ORB-AB12C");
    expect(codigoDelQr("  ORB-AB12C\n")).toBe("ORB-AB12C");
  });
  test("un QR vacío no es un código", () => {
    expect(codigoDelQr("")).toBeNull();
    expect(codigoDelQr("   ")).toBeNull();
  });
});
