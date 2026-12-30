export const MAX_IMAGE_MB = 5
const MAX_SIDE = 1000

/**
 * Read a JPG/PNG file and return a small JPEG data URL.
 * Images are kept in localStorage (about 5 MB in total), so they must be scaled down.
 * Throws an Error whose message is an English i18n key.
 */
export async function fileToCampaignImage(file) {
  if (!['image/jpeg', 'image/png'].includes(file.type)) throw new Error('Only JPG or PNG images are supported')
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) throw new Error('Image must be 5 MB or smaller')
  let bmp
  try { bmp = await createImageBitmap(file) } catch { throw new Error('This image could not be read') }
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bmp.width * scale))
  canvas.height = Math.max(1, Math.round(bmp.height * scale))
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff' // transparent PNGs would turn black as JPEG
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  bmp.close()
  return canvas.toDataURL('image/jpeg', 0.8)
}
