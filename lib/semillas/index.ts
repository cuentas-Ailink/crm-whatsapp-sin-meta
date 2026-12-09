// El generador de ejemplos de cada sector. Nada de este archivo se usa al cargarlo: forma un ciclo con
// lib/semilla.ts (que llama a `generadorDe`) y los generadores (que usan su motor), así que la elección
// se hace dentro de la función, nunca en una tabla al cargar el módulo.
//
// Un negocio de negocios/ usa los ejemplos de su base, salvo que traiga los suyos: se eligen por su
// perfil (la línea 1 de sus instrucciones, que no cambia nunca), no por el nombre que se ve en Ajustes.

import type { SectorPreset } from "../configuracion";
import { generarClinica } from "./clinica";
import { generarClinicaCapilar, PERFIL_CLINICA_CAPILAR } from "./clinica-capilar";
import { generarGenerico } from "./generico";
import { generarInmobiliaria } from "./inmobiliaria";
import { generarReformas } from "./reformas";
import type { GeneradorSemilla } from "./tipos";

export { crearSemilla, OPCIONES_POR_DEFECTO } from "../semilla";

export function generadorDe(base: SectorPreset, perfil?: string): GeneradorSemilla {
  // Los ejemplos propios solo valen sobre la base para la que se escribieron (sus campos y su agenda).
  if (perfil === PERFIL_CLINICA_CAPILAR && base === "clinica") return generarClinicaCapilar;
  switch (base) {
    case "inmobiliaria":
      return generarInmobiliaria;
    case "clinica":
      return generarClinica;
    case "generico":
      return generarGenerico;
    case "reformas":
    default:
      return generarReformas;
  }
}
