import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { CONTENEDOR_WAHA, activarModoPrueba, borrarModoPrueba, carpetaWaha, guardarPermitidos, leerModoPrueba } from "./modo-prueba";
import { arrancarPuente, consultarInstalacion, consultarPuente, desvincularPuente, esperarPreparacion, prepararModoPrueba, quitarWaha } from "./modo-prueba-puente";

// De punta a punta con Docker y WAHA de verdad, solo si se pide (descarga la imagen, ~760 MB, y
// arranca el contenedor «crm-waha»): MODO_PRUEBA_DOCKER=1 PUERTO_WAHA=3100 pnpm exec vitest run lib/modo-prueba-docker.test.ts
// Sin red de WhatsApp (como en un contenedor de pruebas) llega hasta FAILED, con su error claro; con
// red, hasta el QR. Escanearlo con un móvil de verdad lo prueba el dueño.

const CON_DOCKER = process.env.MODO_PRUEBA_DOCKER === "1";

describe.skipIf(!CON_DOCKER)("WAHA de verdad en Docker", () => {
  let carpeta: string;

  beforeAll(() => {
    carpeta = mkdtempSync(path.join(os.tmpdir(), "crm-modo-prueba-docker-"));
    vi.stubEnv("DIR_MODO_PRUEBA", carpeta);
    vi.stubEnv("CRM_DOMINIO", "");
    vi.stubEnv("MODO_PRUEBA_FALSO", "");
    vi.stubEnv("PUERTO", process.env.PUERTO ?? "8150");
  });

  afterAll(async () => {
    await desvincularPuente().catch(() => undefined);
    await quitarWaha().catch(() => undefined);
    borrarModoPrueba();
    rmSync(carpeta, { recursive: true, force: true });
    vi.unstubAllEnvs();
  });

  it("arranca WAHA (GOWS) solo en 127.0.0.1, con su carpeta y su clave, y el puente habla con él", async () => {
    activarModoPrueba();
    guardarPermitidos(["34612345678"]);
    prepararModoPrueba({ arrancar: async () => {} });
    await esperarPreparacion();
    const { instalacion, waha } = await consultarInstalacion();
    expect(instalacion).toMatchObject({ fase: "preparada", error: null });
    expect(waha).toMatchObject({ version: "2026.11.1", motor: "GOWS" });

    const datos = JSON.parse(execFileSync("docker", ["container", "inspect", CONTENEDOR_WAHA], { encoding: "utf8" }))[0];
    expect(datos.HostConfig.RestartPolicy.Name).toBe("unless-stopped");
    expect(datos.HostConfig.PortBindings["3000/tcp"]).toEqual([{ HostIp: "127.0.0.1", HostPort: process.env.PUERTO_WAHA ?? "3000" }]);
    expect(datos.Mounts.find((m: { Destination: string }) => m.Destination === "/app/.sessions")?.Source).toBe(carpetaWaha());
    expect(datos.Config.Env).toContain("WHATSAPP_DEFAULT_ENGINE=GOWS");
    expect(JSON.stringify(datos.Args ?? [])).not.toContain(leerModoPrueba()!.claveWaha);

    // El puente: crea la sesión y, sin red de WhatsApp, cuenta el fallo; con red, saca el QR.
    await arrancarPuente();
    const hasta = Date.now() + 60_000;
    let puente = await consultarPuente();
    while (!["qr", "error"].includes(puente.fase) && Date.now() < hasta) {
      await new Promise((r) => setTimeout(r, 1_000));
      puente = await consultarPuente();
    }
    expect(["qr", "error"]).toContain(puente.fase);
    if (puente.fase === "error") expect(puente.error).toMatch(/WhatsApp no ha podido conectar|WhatsApp sigue sin conectar/);
    else expect(puente.qr).toMatch(/^\d@/);
    expect(existsSync(path.join(carpetaWaha(), "gows", "default"))).toBe(true);

    // Desvincular: WAHA borra la sesión; el contenedor sigue.
    await desvincularPuente();
    const sesion = await fetch(`http://127.0.0.1:${process.env.PUERTO_WAHA ?? "3000"}/api/sessions/default`, { headers: { "X-Api-Key": leerModoPrueba()!.claveWaha } });
    expect(sesion.status).toBe(404);
    expect(existsSync(path.join(carpetaWaha(), "gows", "default"))).toBe(false);

    // Volver a la vía oficial: el contenedor se quita; lo que guardaba, también.
    await quitarWaha();
    expect(() => execFileSync("docker", ["container", "inspect", CONTENEDOR_WAHA], { stdio: "ignore" })).toThrow();
    borrarModoPrueba();
    expect(existsSync(carpetaWaha())).toBe(false);
  }, 15 * 60_000);
});
