/** Apply camera orientation before the server strips EXIF; keep the sent image upright. */
export async function prepareChatImage(file: File): Promise<File> {
  if (file.type !== "image/jpeg" || typeof createImageBitmap === "undefined") return file
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
  try {
    if (bitmap.width * bitmap.height > 24_000_000) throw new Error("Choose a picture of 24 megapixels or smaller.")
    const canvas = document.createElement("canvas")
    canvas.width = bitmap.width; canvas.height = bitmap.height
    const context = canvas.getContext("2d")
    if (!context) throw new Error("Couldn’t prepare this image. Please try another picture.")
    context.drawImage(bitmap, 0, 0)
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error("Couldn’t prepare this picture.")), "image/jpeg", .92))
    return new File([blob], file.name, { type: "image/jpeg" })
  } finally { bitmap.close() }
}
