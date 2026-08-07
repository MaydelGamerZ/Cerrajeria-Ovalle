"use client";

import type { Review } from "@/data/reviews";
import {
  isDuplicateSubmissionError,
  reportSubmissionEvent,
} from "@/lib/submissionErrors";
import { createClient } from "@/lib/supabase/client";
import { getReviewImageUrl, hasSupabaseEnv } from "@/lib/supabase/env";
import { validateReview } from "@/lib/validation";
import { RequestTimeoutError, withTimeout } from "@/lib/withTimeout";
import { ImagePlus, Star, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const MAX_NAME_LENGTH = 80;
const MAX_COMMENT_LENGTH = 500;
const REVIEWS_REQUEST_TIMEOUT = 10000;
const REVIEW_UPLOAD_TIMEOUT = 15000;
const REVIEW_CLEANUP_TIMEOUT = 5000;
type FormErrors = Partial<
  Record<"name" | "rating" | "comment" | "image", string>
>;

type ReviewRow = {
  id: string;
  name: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  image_path: string | null;
  created_at: string;
};

function toReview(row: ReviewRow): Review {
  return {
    id: row.id,
    name: row.name,
    rating: row.rating,
    date: new Intl.DateTimeFormat("es-AR", {
      dateStyle: "medium",
    }).format(new Date(row.created_at)),
    comment: row.comment,
    image: getReviewImageUrl(row.image_path),
    imageAlt: `Imagen de ${row.name}`,
  };
}

function Stars({ rating, label }: { rating: number; label: string }) {
  return (
    <span className="stars" aria-label={label}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={`star-${index + 1}`}
          size={15}
          fill={index < rating ? "currentColor" : "none"}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

function ReviewImage({
  image,
  imageAlt,
}: { image?: string; imageAlt?: string }) {
  const [hasError, setHasError] = useState(false);

  if (!image || hasError) {
    return (
      <span className="review-image review-image-fallback" aria-hidden="true">
        <ImagePlus size={18} />
      </span>
    );
  }

  return (
    <img
      className="review-image"
      src={image}
      alt={imageAlt ?? "Imagen de la persona que dejó la reseña"}
      width={40}
      height={40}
      onError={() => setHasError(true)}
    />
  );
}

export default function ReviewsSection() {
  const [reviewList, setReviewList] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [publicationNotice, setPublicationNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState("");
  const [image, setImage] = useState<File>();
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [errors, setErrors] = useState<FormErrors>({});
  const submissionIdRef = useRef(crypto.randomUUID());
  const triggerRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDialogElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | undefined>(undefined);
  const isMountedRef = useRef(true);

  const loadReviews = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    if (!hasSupabaseEnv()) {
      setIsLoading(false);
      setLoadError(
        "Las reseñas estarán disponibles cuando la conexión esté configurada.",
      );
      return;
    }

    try {
      const { data, error } = await withTimeout(
        createClient()
          .from("reviews")
          .select("id, name, rating, comment, image_path, created_at")
          .order("created_at", { ascending: false }),
        REVIEWS_REQUEST_TIMEOUT,
        "La carga de reseñas tardó demasiado.",
      );
      if (error) throw error;
      if (isMountedRef.current)
        setReviewList((data as ReviewRow[]).map(toReview));
    } catch (error) {
      console.error("Review loading failed", error);
      if (isMountedRef.current)
        setLoadError(
          "No pudimos cargar las reseñas. Revisá tu conexión e intentá nuevamente.",
        );
    } finally {
      if (isMountedRef.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    void loadReviews();
    return () => {
      isMountedRef.current = false;
    };
  }, [loadReviews]);

  const uploadReviewImage = async (
    supabase: ReturnType<typeof createClient>,
    file: File,
  ) => {
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
    const path = `reviews/${submissionIdRef.current}.${extension}`;
    try {
      const upload = await withTimeout(
        supabase.storage.from("review-images").upload(path, file, {
          cacheControl: "3600",
          contentType: file.type,
          // The submission id makes retries converge on one bounded path.
          upsert: true,
        }),
        REVIEW_UPLOAD_TIMEOUT,
        "La carga de la imagen tardó demasiado.",
      );
      if (upload.error) throw upload.error;
      return {
        imagePath: path,
        path,
      };
    } catch (error) {
      console.error("Review image upload failed", error);
      // Upload cancellation is not available for this client operation. The
      // deterministic path and upsert make a late completion converge with a
      // retry; the review is deliberately not inserted until upload succeeds.
      throw error;
    }
  };

  const cleanupUploadedReviewImage = async (
    supabase: ReturnType<typeof createClient>,
    path: string,
  ) => {
    try {
      const { error } = await withTimeout(
        supabase.storage.from("review-images").remove([path]),
        REVIEW_CLEANUP_TIMEOUT,
        "La limpieza de la imagen tardó demasiado.",
      );
      if (error) console.warn("Review image cleanup was not permitted", error);
    } catch (cleanupError) {
      // The public Storage policy may deny deletion; never hide the insert error.
      console.warn("Review image cleanup failed", cleanupError);
    }
  };

  const resetForm = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrlRef.current = undefined;
    setName("");
    setRating(0);
    setComment("");
    setImage(undefined);
    setPreviewUrl(undefined);
    setErrors({});
    setSubmitError("");
  };

  useEffect(() => {
    if (!isModalOpen) return;
    nameInputRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const getFocusable = () =>
      Array.from(
        modalRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = getFocusable();
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const containFocus = () => {
      const dialog = modalRef.current;
      if (dialog && !dialog.contains(document.activeElement)) {
        nameInputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("focusin", containFocus, true);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("focusin", containFocus, true);
      document.body.style.overflow = previousOverflow;
    };
  }, [isModalOpen]);

  useEffect(() => {
    previewUrlRef.current = previewUrl;
  }, [previewUrl]);

  useEffect(
    () => () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    },
    [],
  );

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextImage = event.target.files?.[0];
    if (!nextImage) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImage(nextImage);
    const imageError = validateReview({
      name,
      rating,
      comment,
      image: nextImage,
    }).image;
    if (imageError) {
      previewUrlRef.current = undefined;
      setPreviewUrl(undefined);
      setErrors((current) => ({ ...current, image: imageError }));
      return;
    }
    const nextPreviewUrl = URL.createObjectURL(nextImage);
    previewUrlRef.current = nextPreviewUrl;
    setPreviewUrl(nextPreviewUrl);
    setErrors((current) => ({ ...current, image: undefined }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateReview({
      name,
      rating,
      comment,
      image,
      website,
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    setSubmitError("");
    let uploadedImagePath: string | undefined;
    let imageUploadTimedOut = false;
    let supabase: ReturnType<typeof createClient> | undefined;
    try {
      supabase = createClient();
      const client = supabase;
      let imagePath: string | null = null;
      if (image) {
        let uploadResult: Awaited<ReturnType<typeof uploadReviewImage>>;
        try {
          uploadResult = await uploadReviewImage(client, image);
        } catch (error) {
          imageUploadTimedOut = error instanceof RequestTimeoutError;
          throw error;
        }
        uploadedImagePath = uploadResult.path;
        imagePath = uploadResult.imagePath;
      }
      const { data, error } = await withTimeout(
        (signal) =>
          client
            .from("reviews")
            .insert({
              name: name.trim(),
              rating,
              comment: comment.trim(),
              image_path: imagePath,
              image_url: null,
              submission_id: submissionIdRef.current,
              website: "",
            })
            .select("id, name, rating, comment, image_path, created_at")
            .abortSignal(signal)
            .single(),
        REVIEWS_REQUEST_TIMEOUT,
        "La publicación de la reseña tardó demasiado.",
      );
      if (error) throw error;
      setPublicationNotice("Reseña publicada correctamente.");
      setReviewList((current) => [toReview(data as ReviewRow), ...current]);
      submissionIdRef.current = crypto.randomUUID();
      setIsModalOpen(false);
      resetForm();
      requestAnimationFrame(() => triggerRef.current?.focus());
    } catch (error) {
      const isDuplicateSubmission = isDuplicateSubmissionError(error);
      reportSubmissionEvent(
        isDuplicateSubmission
          ? "duplicate"
          : error instanceof RequestTimeoutError
            ? "timeout"
            : "failure",
        {
          form: "review",
          reconciliation: isDuplicateSubmission
            ? "already-received"
            : imageUploadTimedOut
              ? "same-image-path-retry"
              : error instanceof RequestTimeoutError
                ? "same-submission-id-retry"
                : undefined,
        },
        error,
      );
      if (
        uploadedImagePath &&
        !isDuplicateSubmission &&
        !(error instanceof RequestTimeoutError)
      ) {
        if (supabase) {
          await cleanupUploadedReviewImage(supabase, uploadedImagePath);
        }
      }
      if (isDuplicateSubmission) {
        setPublicationNotice("La reseña ya había sido recibida correctamente.");
        setIsModalOpen(false);
        resetForm();
        await loadReviews();
        requestAnimationFrame(() => triggerRef.current?.focus());
        return;
      }
      if (imageUploadTimedOut) {
        setSubmitError(
          "No pudimos guardar la imagen y la reseña no se publicó. Podés intentar nuevamente con estos mismos datos.",
        );
        return;
      }
      if (error instanceof RequestTimeoutError) {
        setSubmitError(
          "La reseña puede haber sido recibida. No la reenviaremos automáticamente; podés intentar nuevamente con estos mismos datos.",
        );
        return;
      }
      setSubmitError(
        "No pudimos publicar la reseña. Tus datos siguen en el formulario; intentá nuevamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasReviews = reviewList.length > 0;
  return (
    <section
      id="resenas"
      className="section reviews-section"
      aria-labelledby="reviews-title"
    >
      <div className="container">
        <div className="reviews-heading">
          <div>
            <p className="eyebrow">Experiencias reales</p>
            <h2 id="reviews-title">Compartí tu experiencia</h2>
            <p className="section-lead">
              Tus comentarios ayudan a otras personas a elegir un servicio de
              cerrajería de confianza.
            </p>
          </div>
          <button
            ref={triggerRef}
            className="button button-primary"
            type="button"
            onClick={() => setIsModalOpen(true)}
          >
            Crear reseña
          </button>
        </div>
        {publicationNotice ? (
          <output className="form-notice" aria-live="polite">
            {publicationNotice}
          </output>
        ) : null}

        {isLoading ? (
          <output className="reviews-empty" aria-live="polite">
            Cargando reseñas…
          </output>
        ) : loadError ? (
          <output className="reviews-empty field-error" aria-live="assertive">
            <span>{loadError}</span>
            <button
              className="button button-secondary"
              type="button"
              onClick={() => void loadReviews()}
              disabled={isLoading}
            >
              Reintentar carga
            </button>
          </output>
        ) : hasReviews ? (
          <div className="reviews-grid" aria-live="polite">
            {reviewList.map((review) => (
              <article className="review-card" key={review.id}>
                <div className="review-card-top">
                  <ReviewImage
                    image={review.image}
                    imageAlt={review.imageAlt}
                  />
                  <Stars
                    rating={review.rating}
                    label={`Calificación de ${review.rating} de 5`}
                  />
                </div>
                <p className="review-comment">“{review.comment}”</p>
                <div className="review-meta">
                  <strong>{review.name}</strong>
                  <span>{review.date}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <output className="reviews-empty" aria-live="polite">
            <span
              className="review-image review-image-fallback"
              aria-hidden="true"
            >
              <ImagePlus size={18} />
            </span>
            <h3>Todavía no hay reseñas</h3>
            <p>Sé el primero en compartir tu experiencia.</p>
          </output>
        )}
      </div>

      {isModalOpen ? (
        <div
          className="review-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <dialog
            open
            ref={modalRef}
            className="review-modal"
            aria-modal="true"
            aria-labelledby="review-modal-title"
          >
            <button
              className="panel-close"
              type="button"
              aria-label="Cerrar formulario de reseña"
              onClick={closeModal}
            >
              <X />
            </button>
            <p className="eyebrow">Experiencias reales</p>
            <h2 id="review-modal-title">Crear reseña</h2>
            <form className="review-form" onSubmit={handleSubmit} noValidate>
              <label className="visually-hidden" htmlFor="review-website">
                Website
              </label>
              <input
                className="visually-hidden"
                id="review-website"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
              {submitError ? (
                <p className="field-error" role="alert">
                  {submitError}
                </p>
              ) : null}
              <div className="form-field">
                <label htmlFor="review-name">Nombre</label>
                <input
                  ref={nameInputRef}
                  id="review-name"
                  name="name"
                  value={name}
                  maxLength={MAX_NAME_LENGTH}
                  autoComplete="name"
                  required
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? "review-name-error" : undefined
                  }
                  onChange={(event) => setName(event.target.value)}
                />
                {errors.name ? (
                  <p id="review-name-error" className="field-error">
                    {errors.name}
                  </p>
                ) : null}
              </div>
              <fieldset
                className="form-field rating-field"
                aria-describedby={
                  errors.rating ? "review-rating-error" : undefined
                }
              >
                <legend>Calificación</legend>
                <div className="rating-options">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      className={`rating-option${value <= rating ? " selected" : ""}`}
                      type="button"
                      key={value}
                      aria-label={`${value} de 5 estrellas`}
                      aria-pressed={rating === value}
                      onClick={() => setRating(value)}
                    >
                      <Star
                        size={22}
                        fill={value <= rating ? "currentColor" : "none"}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
                {errors.rating ? (
                  <p id="review-rating-error" className="field-error">
                    {errors.rating}
                  </p>
                ) : null}
              </fieldset>
              <div className="form-field">
                <label htmlFor="review-comment">Comentario</label>
                <textarea
                  id="review-comment"
                  name="comment"
                  value={comment}
                  maxLength={MAX_COMMENT_LENGTH}
                  rows={5}
                  required
                  aria-invalid={Boolean(errors.comment)}
                  aria-describedby={
                    errors.comment ? "review-comment-error" : undefined
                  }
                  onChange={(event) => setComment(event.target.value)}
                />
                <span className="field-hint">
                  {comment.length}/{MAX_COMMENT_LENGTH}
                </span>
                {errors.comment ? (
                  <p id="review-comment-error" className="field-error">
                    {errors.comment}
                  </p>
                ) : null}
              </div>
              <div className="form-field">
                <span className="form-label">Imagen (opcional)</span>
                <label className="review-image-dropzone" htmlFor="review-image">
                  <span
                    className="review-image-dropzone-icon"
                    aria-hidden="true"
                  >
                    <ImagePlus size={22} />
                  </span>
                  <span className="review-image-dropzone-copy">
                    <strong>{image ? image.name : "Elegí una imagen"}</strong>
                    <span>
                      {image
                        ? "Imagen seleccionada. Podés reemplazarla cuando quieras."
                        : "JPG, PNG, WebP o GIF · hasta 5 MB"}
                    </span>
                  </span>
                  <span className="button button-secondary review-image-select">
                    {image ? "Cambiar imagen" : "Seleccionar imagen"}
                  </span>
                  <input
                    id="review-image"
                    name="image"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
                    aria-describedby={
                      errors.image ? "review-image-error" : "review-image-hint"
                    }
                    aria-invalid={Boolean(errors.image)}
                    onChange={handleImageChange}
                  />
                </label>
                <span id="review-image-hint" className="field-hint">
                  El archivo se previsualiza antes de publicar.
                </span>
                {previewUrl ? (
                  <img
                    className="review-image-preview"
                    src={previewUrl}
                    alt="Previsualización de la imagen"
                  />
                ) : null}
                {errors.image ? (
                  <p id="review-image-error" className="field-error">
                    {errors.image}
                  </p>
                ) : null}
              </div>
              <button
                className="button button-primary"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Publicando…" : "Publicar reseña"}
              </button>
            </form>
          </dialog>
        </div>
      ) : null}
    </section>
  );
}
