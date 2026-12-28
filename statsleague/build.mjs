import { build } from 'esbuild'
import { mkdir, writeFile, readFile, cp } from 'node:fs/promises'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const out = '../../../resources/web-main/public/arcade/statsleague'
await mkdir(out, { recursive: true })
await build({
  absWorkingDir: process.cwd(),
  entryPoints: ['game.ts'],
  bundle: true,
  minify: true,
  outfile: out + '/game.js',
})
const page = await readFile('index.html', 'utf8')
await writeFile(out + '/index.html', page.replace('./game.js', '/arcade/statsleague/game.js'))
const js = await readFile(out + '/game.js', 'utf8')
await writeFile(
  out + '/play.html',
  page.replace('<script src="./game.js"></script>', () => '<script>' + js + '</script>')
)
const { outputFiles } = await build({
  absWorkingDir: process.cwd(),
  entryPoints: ['models.ts'],
  bundle: true,
  format: 'esm',
  write: false,
})
const { kart } = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64')
)
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer()
    this.onloadend?.()
  }
}
for (let i = 0; i < 6; i++) {
  const model = kart(i)
  const binary = await new GLTFExporter().parseAsync(model, { binary: true })
  await writeFile(out + '/kart-' + i + '.glb', new Uint8Array(binary))
}
await cp(out, '../site/web-main/public/arcade/statsleague', { recursive: true })
