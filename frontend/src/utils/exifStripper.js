const STRIPPABLE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/bmp',
])

/**
 * Load an image File into an ImageBitmap or HTMLImageElement so we can redraw
 * raw pixels onto a Canvas, permanently discarding all EXIF/GPS/XMP metadata.
 */
async function loadDrawableImage(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
      return {
        drawable: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close?.(),
      }
    } catch {
      // Fallback to HTMLImageElement below
    }
  }

  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = (err) => reject(err)
      el.src = objectUrl
    })
    return {
      drawable: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    }
  } catch (err) {
    URL.revokeObjectURL(objectUrl)
    throw err
  }
}

function resolveOutputMime(inputMime) {
  if (inputMime === 'image/jpeg' || inputMime === 'image/jpg') return 'image/jpeg'
  if (inputMime === 'image/webp') return 'image/webp'
  return 'image/png'
}

function replaceExtensionForMime(fileName, mimeType) {
  const ext = mimeType === 'image/jpeg' ? 'jpg' : mimeType === 'image/webp' ? 'webp' : 'png'
  const base = fileName.replace(/\.[^.]+$/, '') || 'evidence'
  return `${base}.${ext}`
}

/**
 * Strips EXIF, GPS, camera make/model, and embedded metadata from raster images
 * client-side before previewing or uploading to Supabase Storage.
 * Non-raster files (PDF, DOC, video, SVG, GIF) pass through untouched.
 */
export async function stripImageExif(file) {
  const mime = (file?.type || '').toLowerCase()
  if (!file || !STRIPPABLE_MIME_TYPES.has(mime)) {
    return {
      file,
      stripped: false,
      reason: 'non-raster-image',
    }
  }

  let loaded = null
  try {
    loaded = await loadDrawableImage(file)
    if (!loaded.width || !loaded.height) {
      return { file, stripped: false, reason: 'empty-dimensions' }
    }

    const canvas = document.createElement('canvas')
    canvas.width = loaded.width
    canvas.height = loaded.height
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return { file, stripped: false, reason: 'canvas-unavailable' }
    }

    ctx.drawImage(loaded.drawable, 0, 0, loaded.width, loaded.height)

    const outputMime = resolveOutputMime(mime)
    const quality = outputMime === 'image/png' ? undefined : 0.92

    const cleanedBlob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Canvas export failed'))),
        outputMime,
        quality,
      )
    })

    const outputName = replaceExtensionForMime(file.name, outputMime)
    const cleanedFile = new File([cleanedBlob], outputName, {
      type: outputMime,
      lastModified: Date.now(),
    })

    return {
      file: cleanedFile,
      stripped: true,
      originalSize: file.size,
      cleanedSize: cleanedFile.size,
    }
  } catch {
    return {
      file,
      stripped: false,
      reason: 'strip-fallback',
    }
  } finally {
    loaded?.cleanup?.()
  }
}

export function sanitizeStorageFileName(fileName) {
  const clean = (fileName || 'file')
    .normalize('NFKD')
    .replace(/[^\w.-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
  return clean || 'evidence_file'
}
