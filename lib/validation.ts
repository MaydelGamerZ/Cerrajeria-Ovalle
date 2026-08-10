export const MAX_NAME_LENGTH = 80;
export const MAX_PHONE_LENGTH = 40;
export const MAX_SERVICE_LENGTH = 1000;

const phonePattern = /^\+?[\d\s()\-]{8,}$/;

export type QuoteValues = {
  name: string;
  phone: string;
  service: string;
  website?: string;
};

export type ValidationErrors = Record<string, string>;

export function validateQuote(values: QuoteValues): ValidationErrors {
  const name = values.name.trim();
  const phone = values.phone.trim();
  const service = values.service.trim();
  const errors: ValidationErrors = {};

  if (values.website?.trim()) errors.form = "No se pudo enviar el formulario.";

  if (!name) errors.name = "Escribe tu nombre.";
  else if (name.length > MAX_NAME_LENGTH)
    errors.name = `El nombre no puede superar los ${MAX_NAME_LENGTH} caracteres.`;
  if (!phone) errors.phone = "Escribe tu teléfono.";
  else if (phone.length > MAX_PHONE_LENGTH)
    errors.phone = `El teléfono no puede superar los ${MAX_PHONE_LENGTH} caracteres.`;
  else if (!phonePattern.test(phone) || phone.replace(/\D/g, "").length < 8)
    errors.phone = "Escribe un teléfono válido.";
  if (!service) errors.service = "Describe el servicio que necesitas.";
  else if (service.length > MAX_SERVICE_LENGTH)
    errors.service = `La descripción no puede superar los ${MAX_SERVICE_LENGTH} caracteres.`;

  return errors;
}
