/** Re-encodes an image to JPEG in the browser: smaller upload, and no camera or GPS metadata. */
export async function prepareImage(
  file: File,
  { maxSide = 1600, maxBytes = 1_200_000 }: { maxSide?: number; maxBytes?: number } = {},
) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * k);
  canvas.height = Math.round(bitmap.height * k);
  const ctx = canvas.getContext("2d")!;
  // Transparent PNG sketches would turn black in JPEG without a background.
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  for (const quality of [0.85, 0.7, 0.55, 0.4]) {
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
    if (blob && blob.size <= maxBytes) {
      const url = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
      return { base64: url.slice(url.indexOf(",") + 1), width: canvas.width, height: canvas.height };
    }
  }
  throw new Error("Фото слишком большое");
}
