// La clínica capilar de negocios/clinica-capilar.json: el archivo pasa «Comprobar» sin avisos, sus
// reglas de pase no confunden la caída del pelo con una urgencia, y sus ejemplos (los que se ven en el
// vídeo) solo llegan por WhatsApp, no hablan de salud y dejan a Iván con la valoración el viernes a las
// 17:00 cualquier día que se carguen. Las reglas comunes de los ejemplos están en lib/presets.test.ts.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { revisarReglas, sumarDias, textoHueco } from "../agenda";
import { opcionesSemilla, revisarCambios, revisarInstrucciones, type NegocioExportado, type ReglasAgente } from "../configuracion";
import { paseObligado } from "../guion";
import { leerTitulo } from "../negocio";
import { PRESETS, resolver } from "../presets";
import { crearSemilla } from "../semilla";
import type { Lead } from "../tipos";
import type { Vocabulario } from "../vocabulario";
import { generarClinica } from "./clinica";
import { generarClinicaCapilar, PERFIL_CLINICA_CAPILAR, visitaDeIvan } from "./clinica-capilar";
import { generarGenerico } from "./generico";
import { generadorDe } from "./index";

const TEXTO = readFileSync("negocios/clinica-capilar.json", "utf8");
const NEGOCIO = JSON.parse(TEXTO) as NegocioExportado;
const BASE = PRESETS.clinica;
// Miércoles 9 dic 2026, 10:00 en Madrid.
const AHORA = new Date("2026-12-09T09:00:00Z");

const config = resolver({
  perfil: { id: PERFIL_CLINICA_CAPILAR, nombre: NEGOCIO.nombre, hash: "" },
  guardada: {
    version: 1,
    rev: 0,
    perfiles: { [PERFIL_CLINICA_CAPILAR]: { sector: "personalizado", base: "clinica", ...NEGOCIO.configuracion, negocio: { ...NEGOCIO.configuracion.negocio, nombre: NEGOCIO.nombre } } },
    sistema: {},
  },
  entorno: {},
});
const o = opcionesSemilla(config);
const leads = (ahora: Date = AHORA): Lead[] => Object.values(crearSemilla(o.negocio, ahora, o).leads);

describe("negocio de la clínica capilar", () => {
  it("tiene la forma de un negocio exportado y su perfil es el de sus ejemplos", () => {
    expect(NEGOCIO).toMatchObject({ formato: "crm-whatsapp/negocio@1", nombre: "Clínica Capilar Lumen", base: "clinica" });
    expect(Object.keys(NEGOCIO.configuracion)).not.toContain("sector");
    expect(NEGOCIO.configuracion.negocio).not.toHaveProperty("nombre");
    expect(TEXTO).toBe(`${JSON.stringify(NEGOCIO, null, 2)}\n`);
    expect(leerTitulo(NEGOCIO.instrucciones).id).toBe(PERFIL_CLINICA_CAPILAR);
    expect(NEGOCIO.configuracion.web).toMatchObject({ entrada: "whatsapp" });
  });

  it("pasa la misma comprobación que «Comprobar» sin un solo aviso", () => {
    const r = revisarCambios(NEGOCIO.configuracion, { ahora: AHORA, vocabulario: BASE.vocabulario, calendario: BASE.calendario, regional: BASE.regional });
    expect("error" in r ? r : "ok").toBe("ok");
    const vocabulario = { ...BASE.vocabulario, ...NEGOCIO.configuracion.vocabulario } as Vocabulario;
    const agente = { ...BASE.agente, ...NEGOCIO.configuracion.agente, frases: { ...BASE.agente.frases, ...NEGOCIO.configuracion.agente?.frases } } as ReglasAgente;
    const revision = revisarInstrucciones(NEGOCIO.instrucciones, { perfilId: PERFIL_CLINICA_CAPILAR, vocabulario, agente, moneda: "EUR", negocio: NEGOCIO.nombre, plantilla: BASE.plantilla });
    expect(revision.error).toBeUndefined();
    expect(revision.avisos).toEqual([]);
    const reglas = revisarReglas({ ...BASE.calendario, ...NEGOCIO.configuracion.calendario }, BASE.calendario);
    expect("error" in reglas ? reglas : "ok").toBe("ok");
    for (const prohibido of ["hoy mismo", "día antes", "robot", "recordatorio", "garantiza"]) expect(NEGOCIO.instrucciones.toLowerCase()).not.toContain(prohibido);
  });

  it("la cita es la valoración y la ficha no guarda datos de salud", () => {
    expect(config.vocabulario.cita).toEqual({ singular: "valoración", plural: "valoraciones", genero: "f" });
    expect(config.vocabulario.zona).toBeNull();
    expect(config.campos.map((c) => c.clave)).toEqual(["zona_tratar", "tiempo_caida", "tratamientos_previos", "modalidad", "barrio_o_ciudad"]);
    expect(config.calendario.horas).toContain("17:00");
    expect(config.calendario.diasAbiertos).toContain(5);
  });

  it("pasa a una persona con un precio cerrado, la financiación o una pregunta médica, y la caída del pelo no es una urgencia", () => {
    const pase = (texto: string) => paseObligado(texto, NEGOCIO.instrucciones, { pasarSiempre: config.agente.pasarSiempre, excepciones: config.agente.excepciones, negociar: config.agente.negociar })?.motivo ?? null;
    expect(pase("¿Me podéis dar un precio cerrado?")).toBe("Pide un precio cerrado");
    expect(pase("¿Se puede financiar el injerto?")).toBe("Pregunta por la financiación");
    expect(pase("¿Lo puedo pagar a plazos?")).toBe("Pregunta por la financiación");
    expect(pase("¿Puedo hacérmelo si tomo medicación?")).toBe("Pregunta médica");
    expect(pase("Prefiero hablar con una persona")).toBe("Pide hablar con una persona");
    for (const normal of ["Se me ha caído mucho pelo este año", "¿Cuánto cuesta más o menos?", "La coronilla, desde hace dos años", "¿La valoración es gratis?"]) {
      expect(pase(normal), normal).toBeNull();
    }
    const medica = config.agente.pasarSiempre.find((r) => r.motivo === "Pregunta médica");
    expect(medica?.respuesta).toMatch(/te escribe en cuanto pueda\.$/);
  });
});

describe("ejemplos de la clínica capilar", () => {
  it("se eligen por el perfil, solo sobre la base clínica; la clínica dental no cambia", () => {
    expect(o.perfil).toBe(PERFIL_CLINICA_CAPILAR);
    expect(generadorDe("clinica", PERFIL_CLINICA_CAPILAR)).toBe(generarClinicaCapilar);
    expect(generadorDe("clinica")).toBe(generarClinica);
    expect(generadorDe("clinica", "clinica")).toBe(generarClinica);
    expect(generadorDe("generico", PERFIL_CLINICA_CAPILAR)).toBe(generarGenerico);
  });

  it("todos llegan por WhatsApp o los añade el equipo: sin formulario ni bienvenida aprobada", () => {
    const lista = leads();
    expect(lista).toHaveLength(30);
    for (const l of lista) {
      expect(["whatsapp", "manual"]).toContain(l.origen);
      expect(l.mensajes.some((m) => m.plantilla)).toBe(false);
      expect(l.zona).toBeUndefined();
    }
    expect(lista.filter((l) => l.datos.barrio_o_ciudad).length).toBeGreaterThanOrEqual(5);
  });

  it("sin datos de salud, diagnósticos ni promesas de resultados", () => {
    const SALUD = /medic|pastilla|enfermedad|alerg|diagn[oó]stic|tiroides|anemia|embaraz|minoxidil|finasterida|dolor|garantiz|resultado/i;
    for (const l of leads()) {
      const textos = [...l.mensajes.map((m) => m.texto), ...(l.notas ?? []).map((n) => n.texto), ...(l.etiquetas ?? []), ...Object.values(l.datos), ...(l.tareas ?? []).map((t) => t.texto)];
      for (const t of textos) expect(SALUD.test(t), `${l.nombre}: ${t}`).toBe(false);
      expect(["Con tratamientos previos", "Sin tratamientos previos", undefined]).toContain(l.datos.tratamientos_previos);
    }
  });

  it("Iván tiene la valoración el próximo viernes a las 17:00, en la clínica, cualquier día y a cualquier hora", () => {
    for (let d = 0; d < 21; d++) {
      const fecha = sumarDias("2026-12-07", d);
      for (const hora of ["06:30", "09:00", "13:00", "21:00"]) {
        const ahora = new Date(`${fecha}T${hora}:00Z`);
        const ivan = leads(ahora).find((l) => l.nombre === "Iván") as Lead;
        expect(ivan.estado, `${fecha} ${hora}`).toBe("visita");
        const id = ivan.visita?.id ?? "";
        expect(new Date(`${id.slice(0, 10)}T00:00:00Z`).getUTCDay(), `${fecha} ${hora}: ${id}`).toBe(5);
        expect(id.slice(11)).toBe("17:00");
        expect(id.slice(0, 10) > fecha).toBe(true);
        expect(ivan.mensajes.some((m) => m.de === "cliente" && m.texto.includes("el viernes por la tarde"))).toBe(true);
        expect(ivan.mensajes.at(-1)?.texto).toBe(`Hecho: valoración en la clínica el ${textoHueco(id)}. Si prefieres hablar con una persona, dímelo por aquí.`);
        expect(ivan.mensajes.at(-3)?.texto).toContain(textoHueco(id));
      }
    }
  });

  it("Inicio enseña valoraciones para mañana (el próximo día abierto)", () => {
    for (let d = 0; d < 14; d++) {
      const fecha = sumarDias("2026-12-07", d);
      let manana = sumarDias(fecha, 1);
      while (!config.calendario.diasAbiertos.includes(new Date(`${manana}T00:00:00Z`).getUTCDay())) manana = sumarDias(manana, 1);
      const deManana = leads(new Date(`${fecha}T09:00:00Z`)).filter((l) => l.estado === "visita" && l.visita?.id.startsWith(manana));
      expect(deManana.length, fecha).toBeGreaterThanOrEqual(2);
    }
  });

  it("sin viernes en la agenda, Iván pide el día que le toca", () => {
    const reglas = { ...config.calendario, diasAbiertos: [1, 2, 3, 4] };
    expect(visitaDeIvan(reglas, AHORA)).toEqual({ od: 2, hora: config.calendario.horas.indexOf("16:00"), dia: "martes" });
    const ivan = Object.values(generarClinicaCapilar({ ...o, reglas }, AHORA).leads).find((l) => l.nombre === "Iván") as Lead;
    expect(ivan.mensajes.some((m) => m.texto.includes("el martes por la tarde"))).toBe(true);
  });
});
