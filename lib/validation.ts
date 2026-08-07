export const MAX_NAME_LENGTH = 80;
export const MAX_PHONE_LENGTH = 40;
export const MAX_SERVICE_LENGTH = 1000;
export const MAX_COMMENT_LENGTH = 500;
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

const phonePattern = /^\+?[\d\s()\-]{8,}$/;

export type QuoteValues = {
  name: string;
  phone: string;
  service: string;
  website?: string;
};

export type ReviewValues = {
  name: string;
  rating: number;
  comment: string;
  image?: Pick<File, "type" | "size">;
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

export function validateReview(values: ReviewValues): ValidationErrors {
  const name = values.name.trim();
  const comment = values.comment.trim();
  const errors: ValidationErrors = {};

  if (values.website?.trim()) errors.form = "No se pudo enviar el formulario.";

  if (!name) errors.name = "Ingresá tu nombre.";
  else if (name.length > MAX_NAME_LENGTH)
    errors.name = `El nombre no puede superar los ${MAX_NAME_LENGTH} caracteres.`;
  if (
    !Number.isInteger(values.rating) ||
    values.rating < 1 ||
    values.rating > 5
  )
    errors.rating = "Elegí una calificación del 1 al 5.";
  if (!comment) errors.comment = "Escribí un comentario.";
  else if (comment.length > MAX_COMMENT_LENGTH)
    errors.comment = `El comentario no puede superar los ${MAX_COMMENT_LENGTH} caracteres.`;
  if (
    values.image &&
    !ALLOWED_IMAGE_TYPES.includes(
      values.image.type as (typeof ALLOWED_IMAGE_TYPES)[number],
    )
  )
    errors.image = "Elegí un archivo JPG, PNG, WebP o GIF válido.";
  else if (values.image && values.image.size > MAX_IMAGE_SIZE)
    errors.image = "La imagen no puede superar los 5 MB.";

  return errors;
}
