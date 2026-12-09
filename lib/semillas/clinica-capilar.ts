// Los ejemplos de la clínica capilar de negocios/clinica-capilar.json: un mes de una clínica de injerto
// capilar en Madrid, con valoraciones gratuitas (en la clínica o por videollamada) en una rejilla de una
// hora. 30 leads: 3 nuevos (añadidos a mano), 8 hablando con el asistente (uno pidió que no le
// escribieran), 7 con valoración, 10 con el equipo y 2 de publicidad. Cierres: dos «Ha dicho que sí»
// (un injerto con la señal pagada y otro sin pagar aún) y cinco «No sigue».
//
// Todos llegan por WhatsApp (o los añade el equipo a mano): con la conexión por QR (WAHA) no hay
// formulario ni mensaje de bienvenida aprobado. El barrio sale en la ficha solo cuando el paciente lo dice
// (`barrio_o_ciudad`: la base de datos ordena las claves por largo, y «Quiere» enseña las tres primeras).
//
// No son los de la clínica dental (base `clinica`): se eligen por el perfil del negocio
// (`PERFIL_CLINICA_CAPILAR`, lib/semillas/index.ts), así que solo salen con ese archivo aplicado.
//
// Datos de salud (RGPD, art. 9): los ejemplos solo dicen la zona a tratar, desde cuándo lo nota, si se
// ha hecho algún tratamiento antes (sí o no) y si prefiere la clínica o una videollamada. Ningún
// mensaje, nota, etiqueta o dato habla de enfermedades, medicación ni diagnósticos, y el asistente
// nunca promete resultados ni da precios: los importes los pone el equipo después de la valoración.
//
// Una de las valoraciones (Iván) se reserva siempre para el próximo viernes a las 17:00, sea cual sea
// el día en que se cargan los ejemplos: es la conversación que se enseña en el vídeo.

import { sumarDias } from "../agenda";
import { generarSector } from "../semilla";
import type { ReglasAgenda } from "../tipos";
import type { AnclaSemilla, ConversacionSemilla, DatosSemilla, MensajeGuion, OpcionesSemilla, SemillaGenerada } from "./tipos";

/** El perfil de «# Asistente de WhatsApp · Clínica Capilar Lumen». */
export const PERFIL_CLINICA_CAPILAR = "clinica-capilar-lumen";

type Extra = Omit<MensajeGuion, "de" | "texto">;

const c = (texto: string, extra: Extra = {}): MensajeGuion => ({ de: "cliente", texto, ...extra });
const a = (texto: string, extra: Extra = {}): MensajeGuion => ({ de: "agente", texto, ...extra });
/** Lo escribe el equipo desde el panel (el panel lo pinta «Tú»). */
const tu = (texto: string, extra: Extra = {}): MensajeGuion => ({ de: "agente", texto, manual: true, ...extra });

const visita = (od: number, hora: string): AnclaSemilla => ({ desde: "visita", od, hora });
const creacion = (od: number, hora: string): AnclaSemilla => ({ desde: "creacion", od, hora });
const dia = (d: number, hora: string): AnclaSemilla => ({ dia: d, hora });

const ZONA = "¿Qué zona te gustaría tratar: entradas, coronilla, toda la cabeza…?";
const DESDE = "¿Desde cuándo lo notas, más o menos?";
const PREVIO = "¿Te has hecho antes algún tratamiento capilar? Con un sí o un no me vale.";
const MODALIDAD = "¿Prefieres la valoración en la clínica o por videollamada?";
const OFERTA = "Te propongo el {hueco1} o el {hueco2}. ¿Cuál te va mejor?";
const CIERRE = "Si prefieres hablar con una persona, dímelo por aquí.";
const EN_CLINICA = `Hecho: valoración en la clínica el {hueco}. ${CIERRE}`;
const POR_VIDEO = `Hecho: valoración por videollamada el {hueco}. ${CIERRE}`;
const PASE = "te paso con el equipo de la clínica, que te escribe en cuanto pueda.";
const PRESUPUESTO_ENVIADO = "Presupuesto enviado el {fecha}";

// Rejilla de la clínica (índices de `horas`): 0 10:00 · 1 11:00 · 2 12:00 · 3 13:00 · 4 16:00 · 5 17:00 ·
// 6 18:00 · 7 19:00. Dos valoraciones son mañana (a las 13:00 y a las 18:00), para que Inicio las enseñe;
// ninguna ocupa mañana a las 10:00 ni a las 11:00: son los primeros huecos que ofrecería el asistente.

// Valores de ejemplo de un injerto en Madrid, coherentes entre sí para que la demo parezca real; no son
// una tarifa ni un precio de nadie. La señal es lo que se paga al reservar la fecha del injerto.
const IMPORTES = { fue: 3_900, dhi: 4_600, barba: 2_900, cejas: 2_400, otraClinica: 4_200, senal: 500 };

/** La conversación del vídeo: termina con la valoración reservada el viernes a las 17:00. */
const IVAN = "Iván";

export const CONVERSACIONES_CLINICA_CAPILAR: ConversacionSemilla[] = [
  // ---- Con el equipo tras la valoración (6) ----

  // Marta Jiménez: injerto FUE en las entradas; acepta y paga la señal.
  {
    canal: "whatsapp", estado: "persona", tipo: "Injerto capilar", variante: 1, nombre: "Marta Jiménez", dia: -27, hora: "21:40",
    datos: { zona_tratar: "Entradas", tiempo_caida: "Unos 3 años", tratamientos_previos: "Sin tratamientos previos", modalidad: "Presencial", barrio_o_ciudad: "Chamberí" }, etiquetas: ["injerto fue"], elige: 1,
    visita: { desde: "creacion", od: 2, hora: 1 }, cierre: { accion: "si", importe: IMPORTES.fue, cobrado: IMPORTES.senal },
    mensajes: [
      c("Hola, quería información del injerto capilar. Es para las entradas"),
      a("¡Hola! {presentacion}Claro. " + DESDE),
      c("Unos tres años"),
      a("Entendido. " + PREVIO),
      c("No, nunca"),
      a("Perfecto. " + MODALIDAD),
      c("En la clínica, vivo en Chamberí"),
      a(OFERTA),
      c("El primero"),
      a(EN_CLINICA),
      c("Gracias por la valoración de ayer, me quedó todo muy claro. ¿Me mandáis el presupuesto por escrito?", { en: visita(1, "10:20") }),
      tu("¡Claro, Marta! Te lo enviamos hoy por email."),
      c("Lo he revisado y me animo. ¿Cómo reservo la fecha?", { en: visita(4, "18:10") }),
      tu("¡Genial, Marta! Con una señal de 500 € te guardamos la fecha. Puedes pagarla por transferencia."),
      c("Hecha la transferencia 😊", { en: visita(5, "10:00") }),
    ],
    acciones: [
      { antes: 10, tipo: "persona" },
      { antes: 12, tipo: "ficha", presupuesto: IMPORTES.fue, etiquetas: ["injerto fue", "presupuesto enviado"], nota: PRESUPUESTO_ENVIADO, en: visita(1, "11:00") },
      { tipo: "cierre", en: visita(5, "10:30") },
      { tipo: "ficha", etiquetas: ["injerto fue", "señal pagada"] },
    ],
  },
  // Javier: coronilla, por videollamada; acepta el injerto DHI. Aún no ha pagado nada.
  {
    canal: "whatsapp", estado: "persona", tipo: "Injerto capilar", variante: 2, nombre: "Javier", dia: -13, hora: "11:15",
    datos: { zona_tratar: "Coronilla", tiempo_caida: "Unos 2 años", tratamientos_previos: "Con tratamientos previos", modalidad: "Videollamada" }, etiquetas: ["injerto dhi", "videollamada"], elige: 2,
    visita: { desde: "creacion", od: 3, hora: 4 }, cierre: { accion: "si", importe: IMPORTES.dhi },
    mensajes: [
      c("Buenos días, ¿hacéis valoración por videollamada? Trabajo fuera de Madrid entre semana"),
      a("¡Buenos días! {presentacion}Sí, la valoración se puede hacer por videollamada y es gratuita. " + ZONA),
      c("La coronilla"),
      a("Gracias. " + DESDE),
      c("Hará un par de años"),
      a(PREVIO),
      c("Sí, hace tiempo"),
      a("Perfecto. " + OFERTA),
      c("El segundo"),
      a(POR_VIDEO),
      c("Gracias por la videollamada. ¿Cuándo tendría el presupuesto?", { en: visita(0, "17:30") }),
      tu("Hola, Javier. Te lo mandamos mañana por la mañana."),
      c("Recibido. Adelante con el DHI, lo hago en marzo", { en: visita(3, "12:40") }),
      tu("¡Perfecto, Javier! Te escribimos para cerrar la fecha."),
    ],
    acciones: [
      { antes: 10, tipo: "persona" },
      { antes: 12, tipo: "ficha", presupuesto: IMPORTES.dhi, etiquetas: ["injerto dhi", "presupuesto enviado"], nota: PRESUPUESTO_ENVIADO, en: visita(1, "10:00") },
      { tipo: "cierre", en: visita(3, "13:00") },
    ],
  },
  // Alberto Cano: injerto de barba; se le va de precio.
  {
    canal: "whatsapp", estado: "persona", tipo: "Injerto de barba", variante: 1, nombre: "Alberto Cano", dia: -22, hora: "20:05",
    datos: { zona_tratar: "Barba", tratamientos_previos: "Sin tratamientos previos", modalidad: "Presencial", barrio_o_ciudad: "Retiro" }, etiquetas: ["barba"], elige: 1,
    visita: { desde: "creacion", od: 2, hora: 5 }, cierre: { accion: "no", motivo: "Precio" },
    mensajes: [
      c("Hola, me interesa el injerto de barba, tengo huecos en las mejillas"),
      a("¡Hola! {presentacion}Claro, también hacemos injerto de barba. " + PREVIO),
      c("No, nada"),
      a("Perfecto. " + MODALIDAD),
      c("Presencial, estoy en Retiro"),
      a(OFERTA),
      c("El primero"),
      a(EN_CLINICA),
      c("Gracias por la valoración. Es más de lo que pensaba", { en: visita(1, "12:10") }),
      tu("Lo entiendo, Alberto. Si te ayuda, se puede pagar en varios plazos."),
      c("Gracias, pero de momento lo dejo", { en: visita(2, "19:00") }),
    ],
    acciones: [
      { antes: 8, tipo: "persona" },
      { antes: 8, tipo: "ficha", presupuesto: IMPORTES.barba, etiquetas: ["barba", "presupuesto enviado"] },
      { tipo: "cierre" },
    ],
  },
  // Nacho: entradas; lo deja para más adelante.
  {
    canal: "whatsapp", estado: "persona", tipo: "Injerto capilar", variante: 3, nombre: "Nacho", dia: -20, hora: "19:30",
    datos: { zona_tratar: "Entradas", tiempo_caida: "Más de 5 años", tratamientos_previos: "Sin tratamientos previos", modalidad: "Presencial" }, etiquetas: ["injerto fue"], elige: 2,
    visita: { desde: "creacion", od: 2, hora: 6 }, cierre: { accion: "no", motivo: "Se lo ha pensado" },
    mensajes: [
      c("Buenas, quería pedir la valoración gratuita. Es por las entradas"),
      a("¡Buenas! {presentacion}Claro. " + DESDE),
      c("Más de cinco años"),
      a(PREVIO),
      c("No"),
      a("Gracias. " + MODALIDAD),
      c("En la clínica"),
      a("Perfecto. " + OFERTA),
      c("El segundo"),
      a(EN_CLINICA),
      c("Gracias por todo, me lo pienso con calma", { en: visita(0, "19:30") }),
      tu("Claro, Nacho. Cualquier duda, por aquí."),
      c("Al final lo dejo para después del verano", { en: visita(5, "10:40") }),
      tu("Entendido, Nacho. Cuando quieras retomarlo, aquí estamos."),
    ],
    acciones: [
      { antes: 10, tipo: "persona" },
      { antes: 12, tipo: "ficha", presupuesto: IMPORTES.fue },
      { tipo: "cierre" },
    ],
  },
  // Carlos Medina: toda la cabeza; elige otra clínica.
  {
    canal: "whatsapp", estado: "persona", tipo: "Injerto capilar", variante: 4, nombre: "Carlos Medina", dia: -18, hora: "20:50",
    datos: { zona_tratar: "Toda la cabeza", tiempo_caida: "Unos 4 años", tratamientos_previos: "Con tratamientos previos", modalidad: "Presencial", barrio_o_ciudad: "Salamanca" }, etiquetas: ["injerto fue"], elige: 1,
    visita: { desde: "creacion", od: 3, hora: 1 }, cierre: { accion: "no", motivo: "Ha elegido a otro" },
    mensajes: [
      c("Buenas, quería valorar un injerto. Lo noto en toda la cabeza"),
      a("¡Hola! {presentacion}Gracias por contarlo. " + DESDE),
      c("Unos cuatro años"),
      a(PREVIO),
      c("Sí"),
      a("Gracias. " + MODALIDAD),
      c("Prefiero ir a la clínica, trabajo en el barrio de Salamanca"),
      a("Perfecto. " + OFERTA),
      c("El primero"),
      a(EN_CLINICA),
      c("Gracias. Estoy comparando con otra clínica antes de decidir", { en: visita(1, "17:10") }),
      tu("Claro, Carlos. Si tienes cualquier duda del presupuesto, por aquí."),
      c("Al final lo hago en otra clínica más cerca de casa. ¡Gracias!", { en: visita(6, "12:00") }),
      tu("Gracias por avisar, Carlos. ¡Mucha suerte!"),
    ],
    acciones: [
      { antes: 10, tipo: "persona" },
      { antes: 10, tipo: "ficha", presupuesto: IMPORTES.otraClinica, etiquetas: ["injerto fue", "presupuesto enviado"] },
      { tipo: "cierre" },
    ],
  },
  // Elena: cejas, por videollamada; la valoración fue hace dos días abiertos y espera el presupuesto.
  {
    canal: "whatsapp", estado: "persona", tipo: "Injerto de cejas", variante: 1, nombre: "Elena", dia: -6, hora: "13:10",
    datos: { zona_tratar: "Cejas", tratamientos_previos: "Sin tratamientos previos", modalidad: "Videollamada" }, etiquetas: ["cejas", "videollamada"], elige: 1,
    visita: { od: -2, hora: 2 },
    mensajes: [
      c("Hola, ¿hacéis injerto de cejas?"),
      a("¡Hola! {presentacion}Sí, también hacemos injerto de cejas. " + PREVIO),
      c("No, nunca"),
      a("Perfecto. " + MODALIDAD),
      c("Por videollamada, que trabajo fuera"),
      a("Genial. " + OFERTA),
      c("El primero"),
      a(POR_VIDEO),
      c("Muchas gracias por la videollamada. ¿El presupuesto me lo mandáis por aquí?", { en: visita(0, "13:30") }),
      tu("Sí, Elena. Te lo mandamos por aquí mañana."),
      c("Perfecto, gracias"),
    ],
    acciones: [
      { antes: 8, tipo: "persona" },
      { tipo: "ficha", presupuesto: IMPORTES.cejas, etiquetas: ["cejas", "presupuesto enviado"], nota: PRESUPUESTO_ENVIADO, en: visita(1, "10:30") },
    ],
  },

  // ---- Pasados al equipo por el asistente (4) ----

  // Rocío Martín: pide un precio cerrado; se lo piensa.
  {
    canal: "whatsapp", estado: "persona", tipo: "Injerto capilar", variante: 5, nombre: "Rocío Martín", od: -14, hora: "21:30",
    datos: { zona_tratar: "Entradas" }, motivo: "Pide un precio cerrado", cierre: { accion: "no", motivo: "Se lo ha pensado" },
    mensajes: [
      c("Hola, buenas noches"),
      a("¡Hola! {presentacion}¿En qué te puedo ayudar?"),
      c("Es para mi pareja, por las entradas. ¿Me podéis dar un precio cerrado del injerto?"),
      a("Gracias por contarlo. El precio cerrado te lo da el equipo, porque depende de cada caso: " + PASE, { pase: true }),
      tu("Hola, Rocío, soy Laura, del equipo de Lumen. El precio depende de la zona y de los injertos; lo vemos en la valoración gratuita. ¿Os busco un hueco?"),
      c("Vale, lo hablo con él y os digo"),
    ],
    acciones: [{ tipo: "cierre", en: creacion(6, "10:00") }],
  },
  // Guillermo: pregunta por la financiación; quiere la valoración por videollamada.
  {
    canal: "whatsapp", estado: "persona", tipo: "Injerto capilar", variante: 6, nombre: "Guillermo", od: -3, hora: "12:20",
    datos: { modalidad: "Videollamada" }, motivo: "Pregunta por la financiación",
    mensajes: [
      c("Hola, buenas"),
      a("¡Hola! {presentacion}¿En qué te puedo ayudar?"),
      c("¿El injerto se puede financiar?"),
      a("Lo de la financiación lo lleva el equipo: " + PASE, { pase: true }),
      tu("Hola, Guillermo, soy Laura, del equipo de Lumen. Sí, se puede pagar en varios plazos; te lo explicamos con números en la valoración, que es gratuita. ¿Te va bien por videollamada?"),
      c("Sí, mejor por videollamada"),
    ],
  },
  // Teresa: prefiere hablar con una persona; después no contesta.
  {
    canal: "whatsapp", estado: "persona", tipo: "Injerto capilar", variante: 7, nombre: "Teresa", od: -12, hora: "10:40",
    datos: {}, motivo: "Pide hablar con una persona", cierre: { accion: "no", motivo: "No contesta" },
    mensajes: [
      c("Hola, quería información para mi hijo"),
      a("¡Hola! {presentacion}Claro. " + ZONA),
      c("Prefiero hablar con una persona, la verdad"),
      a("Claro, sin problema. Te paso con el equipo de la clínica, que te escribe en cuanto pueda.", { pase: true }),
      tu("Hola, Teresa, soy Laura, del equipo de Lumen. ¿Te va bien que hablemos ahora por aquí?"),
    ],
    acciones: [
      { tipo: "tarea", texto: "Llamar a Teresa: información para su hijo", en: creacion(1, "10:00"), hecha: creacion(2, "11:30") },
      { tipo: "cierre", en: creacion(5, "10:00") },
    ],
  },
  // Álvaro P.: molesto porque no le cogen el teléfono.
  {
    canal: "whatsapp", estado: "persona", tipo: "Injerto capilar", variante: 8, nombre: "Álvaro P.", od: -2, hora: "18:05",
    datos: {}, motivo: "Está molesto",
    mensajes: [
      c("Hola, ¿esto es la clínica?"),
      a("¡Hola! {presentacion}Sí. ¿En qué te puedo ayudar?"),
      c("Llevo dos días llamando para cambiar mi valoración y nadie coge el teléfono"),
      a("Perdona las molestias. Te paso con el equipo de la clínica, que te escribe en cuanto pueda.", { pase: true }),
      tu("Hola, Álvaro, soy Laura, del equipo de Lumen. Disculpa, estos días hemos tenido mucha llamada. ¿Para cuándo la tenías?"),
      c("Para el lunes, pero me viene mejor otro día"),
    ],
  },

  // ---- Hablando con el asistente (8) ----

  // Manolo: solo quería el precio y pide que no le escriban más.
  {
    canal: "whatsapp", estado: "conversacion", tipo: "Injerto capilar", variante: 9, nombre: "Manolo", dia: -21, hora: "12:30",
    datos: {},
    mensajes: [
      c("¿Cuánto cuesta un injerto?"),
      a("¡Hola! {presentacion}El precio depende de cada caso y se da después de la valoración, que es gratuita. " + ZONA),
      c("Solo quería el precio. No me escribáis más", { baja: true }),
      a("{baja}"),
    ],
  },
  {
    canal: "whatsapp", estado: "conversacion", tipo: "Injerto de cejas", variante: 2, nombre: "Irene Castro", dia: -26, hora: "22:15",
    datos: { zona_tratar: "Cejas", tratamientos_previos: "Sin tratamientos previos" },
    mensajes: [
      c("Hola, me interesa el injerto de cejas"),
      a("¡Hola! {presentacion}Claro, también hacemos injerto de cejas. " + PREVIO),
      c("No, nunca"),
      a("Gracias. " + MODALIDAD),
    ],
  },
  {
    canal: "whatsapp", estado: "conversacion", tipo: "Injerto capilar", variante: 10, nombre: "Rubén", dia: -23, hora: "10:05",
    datos: { zona_tratar: "Entradas" },
    mensajes: [
      c("Buenas, ¿abrís los sábados?"),
      a("¡Buenas! {presentacion}Abrimos de lunes a viernes, de 10:00 a 14:00 y de 16:00 a 20:00, y la valoración también se puede hacer por videollamada. " + ZONA),
      c("Las entradas, pero entre semana lo tengo complicado"),
      a("Entendido. Si algún día entre semana te va bien, aunque sea por videollamada, me escribes por aquí y te busco hueco."),
    ],
  },
  {
    canal: "whatsapp", estado: "conversacion", tipo: "Injerto capilar", variante: 11, nombre: "Hugo Serrano", dia: -16, hora: "21:20",
    datos: { zona_tratar: "Entradas y coronilla", tiempo_caida: "Unos 2 años" },
    mensajes: [
      c("Hola, quería la valoración gratuita. Entradas y coronilla"),
      a("¡Hola! {presentacion}Claro. " + DESDE),
      c("Unos dos años"),
      a("Gracias. " + MODALIDAD),
    ],
  },
  {
    canal: "whatsapp", estado: "conversacion", tipo: "Injerto capilar", variante: 12, nombre: "Fernando", dia: -11, hora: "17:45",
    datos: { zona_tratar: "Entradas" },
    mensajes: [
      c("Hola, ¿para la valoración hace falta mandar fotos?"),
      a("¡Hola! {presentacion}No hace falta para reservar. Si quieres, puedes mandar una foto de la zona por aquí; es opcional. " + ZONA),
      c("Las entradas. Luego os mando una foto"),
      a("Perfecto, sin prisa. " + DESDE),
    ],
  },
  {
    canal: "whatsapp", estado: "conversacion", tipo: "Injerto capilar", variante: 13, nombre: "Víctor", dia: -8, hora: "13:35",
    datos: { zona_tratar: "Coronilla", modalidad: "Videollamada" },
    mensajes: [
      c("Hola, ¿cuánto dura la valoración?"),
      a("¡Hola! {presentacion}Unos 30 minutos, y es gratuita. " + ZONA),
      c("La coronilla. Y mejor por videollamada"),
      a("Perfecto. Te propongo el {libre1} o el {libre2}. ¿Cuál te va mejor?"),
      c("Tengo que mirar mi turno y te digo"),
      a("Sin problema. Cuando lo sepas, me dices por aquí."),
    ],
  },
  {
    canal: "whatsapp", estado: "conversacion", tipo: "Injerto de barba", variante: 2, nombre: "Adrián López", dia: -5, hora: "20:10",
    datos: { zona_tratar: "Barba", modalidad: "Presencial", barrio_o_ciudad: "Tetuán" },
    mensajes: [
      c("Hola, quiero rellenar la barba"),
      a("¡Hola! {presentacion}Claro, también hacemos injerto de barba. " + MODALIDAD),
      c("En la clínica, estoy en Tetuán"),
      a("Perfecto. Te propongo el {libre1} o el {libre2}. ¿Cuál te va mejor?"),
    ],
  },
  // Sara Molina (ayer): contesta por la noche y vuelve hoy por la mañana.
  {
    canal: "whatsapp", estado: "conversacion", tipo: "Injerto capilar", variante: 14, nombre: "Sara Molina", dia: -1, hora: "21:00",
    datos: { zona_tratar: "Entradas", tiempo_caida: "Desde hace 1 año", modalidad: "Videollamada" }, acciones: [],
    mensajes: [
      c("Hola, es para mi hermano, por las entradas"),
      a("¡Hola! {presentacion}Claro. " + DESDE),
      c("Desde hace un año más o menos"),
      a("Gracias. " + MODALIDAD),
      c("Por videollamada, que vive en Toledo", { en: dia(0, "08:30") }),
      a("Perfecto. Te propongo el {libre1} o el {libre2}. ¿Cuál le va mejor?"),
    ],
  },

  // ---- Con valoración (7), en la rejilla de una hora ----

  // Iván: la del vídeo. La valoración cae el viernes a las 17:00 (la pone `conViernes`).
  {
    canal: "whatsapp", estado: "visita", tipo: "Injerto capilar", variante: 15, nombre: IVAN, minutosAntes: 95,
    datos: { zona_tratar: "Coronilla", tiempo_caida: "Unos 2 años", modalidad: "Presencial" }, elige: 1, parMismoDia: true, visita: { od: 2, hora: 5 }, acciones: [],
    mensajes: [
      c("¡Hola! Vi vuestro anuncio. ¿La valoración capilar es gratis?"),
      a("¡Hola! {presentacion}Sí, la valoración es gratuita y sin compromiso. " + ZONA),
      c("La coronilla, sobre todo"),
      a("Entendido. " + DESDE),
      c("Hace unos dos años que lo noto más"),
      a("Gracias. " + MODALIDAD),
      c("En la clínica. ¿Tenéis algo el viernes por la tarde?"),
      a(OFERTA),
      c("A las 17:00 perfecto"),
      a(EN_CLINICA),
    ],
  },
  {
    canal: "whatsapp", estado: "visita", tipo: "Injerto capilar", variante: 16, nombre: "Daniel Ortega", dia: -4, hora: "22:30",
    datos: { zona_tratar: "Entradas", tiempo_caida: "Unos 3 años", tratamientos_previos: "Sin tratamientos previos", modalidad: "Videollamada" }, etiquetas: ["videollamada"], elige: 1, visita: { od: 0, hora: 3 }, acciones: [],
    mensajes: [
      c("Buenas, quería pedir la valoración para las entradas"),
      a("¡Hola! {presentacion}Claro. " + DESDE),
      c("Unos tres años"),
      a(PREVIO),
      c("No"),
      a("Gracias. " + MODALIDAD),
      c("Por videollamada, si puede ser"),
      a("Perfecto. " + OFERTA),
      c("El primero"),
      a(POR_VIDEO),
    ],
  },
  {
    canal: "whatsapp", estado: "visita", tipo: "Injerto de barba", variante: 3, nombre: "Sergio", dia: -3, hora: "16:40",
    datos: { zona_tratar: "Barba", tratamientos_previos: "Sin tratamientos previos", modalidad: "Presencial", barrio_o_ciudad: "Arganzuela" }, etiquetas: ["barba"], elige: 2, visita: { od: 2, hora: 6 }, acciones: [],
    mensajes: [
      c("Hola, ¿hacéis injerto de barba?"),
      a("¡Hola! {presentacion}Sí, también hacemos injerto de barba. " + PREVIO),
      c("No, nunca"),
      a("Perfecto. " + MODALIDAD),
      c("En la clínica, por la tarde mejor. Vivo en Arganzuela"),
      a("Genial. " + OFERTA),
      c("El segundo"),
      a(EN_CLINICA),
    ],
  },
  {
    canal: "whatsapp", estado: "visita", tipo: "Injerto de cejas", variante: 3, nombre: "Lucía Fernández", dia: -2, hora: "21:50",
    datos: { zona_tratar: "Cejas", tratamientos_previos: "Sin tratamientos previos", modalidad: "Presencial", barrio_o_ciudad: "Hortaleza" }, elige: 1, visita: { od: 0, hora: 6 }, acciones: [],
    mensajes: [
      c("Hola, me gustaría informarme sobre el injerto de cejas"),
      a("¡Hola! {presentacion}Claro. " + PREVIO),
      c("No"),
      a("Gracias. " + MODALIDAD),
      c("En la clínica, voy desde Hortaleza"),
      a("Perfecto. " + OFERTA),
      c("El primero"),
      a(EN_CLINICA),
    ],
  },
  {
    canal: "whatsapp", estado: "visita", tipo: "Injerto capilar", variante: 17, nombre: "Andrés", dia: -1, hora: "12:15",
    datos: { zona_tratar: "Entradas y coronilla", tiempo_caida: "Más de 5 años", tratamientos_previos: "Con tratamientos previos", modalidad: "Videollamada" }, etiquetas: ["videollamada"], elige: 2, visita: { od: 4, hora: 4 }, acciones: [],
    mensajes: [
      c("Buenas, quería la valoración gratuita. Entradas y coronilla"),
      a("¡Buenas! {presentacion}Claro. " + DESDE),
      c("Más de cinco años"),
      a(PREVIO),
      c("Sí"),
      a("Gracias. " + MODALIDAD),
      c("Videollamada, porfa"),
      a("Perfecto. " + OFERTA),
      c("El segundo"),
      a(POR_VIDEO),
    ],
  },
  {
    canal: "whatsapp", estado: "visita", tipo: "Injerto capilar", variante: 18, nombre: "raúl domínguez", dia: -1, hora: "09:20",
    datos: { zona_tratar: "Toda la cabeza", tratamientos_previos: "Sin tratamientos previos", modalidad: "Presencial", barrio_o_ciudad: "Carabanchel" }, elige: 2, visita: { od: 6, hora: 7 }, acciones: [],
    mensajes: [
      c("hola, queria la valoracion, lo noto en toda la cabeza"),
      a("¡Hola! {presentacion}Claro. " + PREVIO),
      c("no"),
      a("Gracias. " + MODALIDAD),
      c("en la clinica, soy de carabanchel"),
      a("Perfecto. " + OFERTA),
      c("el segundo"),
      a(EN_CLINICA),
    ],
  },
  {
    canal: "whatsapp", estado: "visita", tipo: "Injerto capilar", variante: 19, nombre: "Paula Herrero", dia: -3, hora: "10:30",
    datos: { zona_tratar: "Entradas", tiempo_caida: "Unos 2 años", modalidad: "Videollamada" }, elige: 1, visita: { od: 5, hora: 1 }, acciones: [],
    mensajes: [
      c("Hola, quería pedir la valoración para mi marido, por las entradas"),
      a("¡Hola! {presentacion}Claro. ¿Desde cuándo lo nota, más o menos?"),
      c("Unos dos años"),
      a("Gracias. ¿Prefiere la valoración en la clínica o por videollamada?"),
      c("Por videollamada"),
      a("Perfecto. " + OFERTA),
      c("El primero"),
      a(POR_VIDEO),
    ],
  },

  // ---- Nuevos (3): añadidos a mano por el equipo ----

  {
    canal: "manual", estado: "nuevo", tipo: "Injerto capilar", variante: 20, nombre: "Emilio Sanz", dia: -7, hora: "11:00",
    datos: { zona_tratar: "Entradas" }, mensajes: [],
    acciones: [{ tipo: "nota", texto: "Ha llamado por teléfono: quiere la valoración gratuita de las entradas." }],
  },
  {
    canal: "manual", estado: "nuevo", tipo: "Injerto de barba", variante: 4, nombre: "Óscar Romero", dia: -4, hora: "12:00",
    datos: { zona_tratar: "Barba", barrio_o_ciudad: "Moncloa" }, mensajes: [],
    acciones: [{ tipo: "nota", texto: "Pasó por la clínica a preguntar por el injerto de barba. Vive en Moncloa." }],
  },
  {
    canal: "manual", estado: "nuevo", tipo: "Injerto capilar", variante: 21, nombre: "Jorge Vidal", dia: -2, hora: "17:00",
    datos: {}, mensajes: [],
    acciones: [{ tipo: "nota", texto: "Viene recomendado por Marta Jiménez. Prefiere que le escribamos por WhatsApp." }],
  },

  // ---- Publicidad (2) ----

  // Lo para el código (detectarSpam): enlace acortado y ganchos; sin respuesta.
  {
    canal: "whatsapp", estado: "spam", tipo: "spam", variante: 1, nombre: "Promo Equipos Estética", dia: -15, hora: "03:10",
    datos: {}, porRegla: true, motivo: "Enlace raro (tinyurl.com) y publicidad («pincha aqui», «oferta exclusiva»)",
    mensajes: [c("Oferta exclusiva para clínicas capilares: material a precio de fábrica. Pincha aquí: tinyurl.com/promo-capilar")],
  },
  // Un proveedor: el asistente contesta una vez y lo marca.
  {
    canal: "whatsapp", estado: "spam", tipo: "spam", variante: 2, nombre: "Distribuciones Medisur", dia: -10, hora: "10:25",
    datos: {}, motivo: "Proveedor ofreciendo material",
    mensajes: [
      c("Buenos días, somos distribuidores de material para clínicas capilares. ¿A quién le puedo enviar el catálogo?"),
      a("¡Hola! {presentacion}Gracias, pero ahora mismo no buscamos proveedores. ¡Que vaya bien!"),
    ],
  },
];

/** Los datos del sector: guiones, cuotas por etapa y lo que el motor necesita para completar. */
export const DATOS_CLINICA_CAPILAR: DatosSemilla = {
  semilla: 20_261_209,
  nombres: {
    formulario: ["Natalia Ríos", "Diego Navas", "Cristina Lago"],
    whatsapp: ["Toni", "Mario", "Bea", "Quique"],
  },
  // Sin formulario no hay zona del formulario: el barrio va en la ficha cuando lo dice el paciente.
  zonas: [],
  servicios: [
    { tipo: "Injerto capilar", etiqueta: "Injerto capilar", rango: [3_200, 5_400], datos: {} },
    { tipo: "Injerto de barba", etiqueta: "Injerto de barba", rango: [2_400, 3_400], datos: {} },
    { tipo: "Injerto de cejas", etiqueta: "Injerto de cejas", rango: [2_000, 3_000], datos: {} },
  ],
  conversaciones: CONVERSACIONES_CLINICA_CAPILAR,
  cuotas: { nuevo: 3, conversacion: 8, visita: 7, persona: 10, spam: 2 },
  tareas: [],
  notas: [],
  fuentes: { campana: "Valoración capilar Madrid", anuncio: "¿Notas las entradas? Valoración capilar gratuita" },
};

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

/** La fecha de hoy («AAAA-MM-DD») en la zona del negocio. */
function hoyEn(ahora: Date, zona: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: zona, year: "numeric", month: "2-digit", day: "2-digit" }).format(ahora);
  } catch {
    return ahora.toISOString().slice(0, 10);
  }
}

const diaSemana = (fecha: string) => new Date(`${fecha}T00:00:00Z`).getUTCDay();

/**
 * La valoración de Iván: el próximo viernes abierto a las 17:00 (si mañana es viernes, ese; si no se abre
 * los viernes o no hay 17:00, el tercer día abierto y la primera hora de la tarde). `od` cuenta los días
 * abiertos desde mañana, como las visitas futuras del motor. También pone el día en lo que pide Iván.
 */
export function visitaDeIvan(reglas: ReglasAgenda, ahora: Date): { od: number; hora: number; dia: string } {
  const abiertos = reglas.diasAbiertos ?? [];
  const cerrados = reglas.cerrados ?? [];
  const abierto = (f: string) => abiertos.includes(diaSemana(f)) && !cerrados.includes(f);
  const horas = reglas.horas ?? [];
  const tarde = horas.findIndex((h) => h >= "16:00");
  const cinco = horas.indexOf("17:00");
  let fecha = hoyEn(ahora, reglas.zona);
  let od = -1;
  for (let i = 0; i < 21; i++) {
    fecha = sumarDias(fecha, 1);
    if (!abierto(fecha)) continue;
    od++;
    if (diaSemana(fecha) === 5 && cinco >= 0) return { od, hora: cinco, dia: DIAS[5] };
  }
  // Sin viernes o sin 17:00: el tercer día abierto (el día lo dice el mensaje del cliente).
  let otro = hoyEn(ahora, reglas.zona);
  for (let k = 0; k < 3; ) {
    otro = sumarDias(otro, 1);
    if (abierto(otro) || abiertos.length === 0) k++;
  }
  return { od: 2, hora: tarde >= 0 ? tarde : 0, dia: DIAS[diaSemana(otro)] };
}

/** Los guiones con la valoración de Iván puesta en su viernes. */
function conViernes(reglas: ReglasAgenda, ahora: Date): ConversacionSemilla[] {
  const { od, hora, dia: nombreDia } = visitaDeIvan(reglas, ahora);
  return CONVERSACIONES_CLINICA_CAPILAR.map((conv) => {
    if (conv.nombre !== IVAN) return conv;
    const hh = reglas.horas?.[hora] ?? "17:00";
    return {
      ...conv,
      visita: { od, hora },
      mensajes: conv.mensajes.map((m) =>
        m.de !== "cliente" ? m : { ...m, texto: m.texto.replace("el viernes por la tarde", `el ${nombreDia} por la tarde`).replace("A las 17:00", `A las ${hh}`) },
      ),
    };
  });
}

/** El generador de la clínica capilar: los datos de arriba con el motor genérico. */
export function generarClinicaCapilar(o: OpcionesSemilla, ahora: Date): SemillaGenerada {
  return generarSector({ ...DATOS_CLINICA_CAPILAR, conversaciones: conViernes(o.reglas, ahora) }, o, ahora);
}
