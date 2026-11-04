/**
 * Builds Spanish driving instructions from OSRM maneuvers.
 * openrouteservice already returns localized text, so this is only used
 * for OSRM-compatible engines.
 */

const MODIFIER: Record<string, string> = {
  uturn: "da vuelta en U",
  "sharp right": "gira cerrado a la derecha",
  right: "gira a la derecha",
  "slight right": "mantente ligeramente a la derecha",
  straight: "continúa de frente",
  "slight left": "mantente ligeramente a la izquierda",
  left: "gira a la izquierda",
  "sharp left": "gira cerrado a la izquierda",
};

const ORDINAL = ["primera", "segunda", "tercera", "cuarta", "quinta", "sexta"];

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

export function osrmInstruction(
  step: {
    name?: string;
    ref?: string;
    maneuver: { type: string; modifier?: string; exit?: number };
  },
  isLast: boolean,
): string {
  const { type, modifier, exit } = step.maneuver;
  const street = step.name || step.ref || "";
  const onto = street ? ` por ${street}` : "";
  const turn = modifier ? MODIFIER[modifier] : undefined;

  if (type === "depart") {
    return capitalize(`sal${onto || " hacia tu destino"}`);
  }
  if (type === "arrive" || isLast) {
    return "Llegas a Cerrajería Ovalle Automotriz";
  }
  if (type === "roundabout" || type === "rotary") {
    const nth = exit && exit <= ORDINAL.length ? ORDINAL[exit - 1] : null;
    return capitalize(
      `en la glorieta toma la ${nth ?? "salida indicada"}${nth ? " salida" : ""}${onto}`,
    );
  }
  if (type === "exit roundabout" || type === "exit rotary") {
    return capitalize(`sal de la glorieta${onto}`);
  }
  if (type === "merge") {
    return capitalize(`incorpórate${onto}`);
  }
  if (type === "on ramp") {
    return capitalize(`toma la rampa${onto}`);
  }
  if (type === "off ramp") {
    return capitalize(`toma la salida${onto}`);
  }
  if (type === "fork") {
    const side = modifier?.includes("left") ? "izquierda" : "derecha";
    return capitalize(`en la bifurcación mantente a la ${side}${onto}`);
  }
  if (type === "end of road") {
    return capitalize(`al final de la calle ${turn ?? "continúa"}${onto}`);
  }
  if (type === "continue" || type === "new name") {
    return capitalize(`continúa${onto}`);
  }
  return capitalize(`${turn ?? "continúa"}${onto}`);
}
