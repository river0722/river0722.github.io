export function saveImage(canvas: HTMLCanvasElement, name: string) {
  const link = document.createElement('a')
  link.download = name + '.png'
  link.href = canvas.toDataURL('image/png')
  document.body.appendChild(link)
  link.click()
  link.remove()
}

export function wallpaper(source: HTMLCanvasElement) {
  const canvas = document.createElement('canvas')
  const scale = Math.max(1, Math.min(8, Math.ceil(2300 / Math.max(source.width, source.height))))
  canvas.width = source.width * scale
  canvas.height = source.height * scale
  const context = canvas.getContext('2d')!
  context.imageSmoothingEnabled = false
  context.drawImage(source, 0, 0, canvas.width, canvas.height)
  saveImage(canvas, 'river-wallpaper')
}
