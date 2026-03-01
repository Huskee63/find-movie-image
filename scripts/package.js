const { spawn } = require('child_process')
const fs = require('fs')
const path = require('path')
const archiver = require('archiver')

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: 'inherit', shell: true, ...opts })
    p.on('close', code => (code === 0 ? resolve() : reject(new Error(`${cmd} ${args.join(' ')} exited ${code}`))))
  })
}

async function main() {
  const root = process.cwd()
  const clientDir = path.join(root, 'client')
  const serverDir = path.join(root, 'server')

  if (!fs.existsSync(clientDir) || !fs.existsSync(serverDir)) {
    console.error('client or server folder not found; run this from project root')
    process.exit(1)
  }

  try {
    console.log('Installing client dependencies...')
    await run('npm', ['install'], { cwd: clientDir })

    console.log('Building client...')
    await run('npm', ['run', 'build'], { cwd: clientDir })

    const publicDir = path.join(serverDir, 'public')
    if (fs.existsSync(publicDir)) {
      console.log('Removing existing server/public...')
      await fs.promises.rm(publicDir, { recursive: true, force: true })
    }
    await fs.promises.mkdir(publicDir, { recursive: true })

    console.log('Copying client/dist to server/public...')
    // Node 16.7+ supports fs.cp; use recursive copy via promises
    const distDir = path.join(clientDir, 'dist')
    await fs.promises.cp(distDir, publicDir, { recursive: true })

    console.log('Installing server production dependencies...')
    await run('npm', ['ci', '--production'], { cwd: serverDir })

    const outZip = path.join(root, 'find-movie-image-server.zip')
    if (fs.existsSync(outZip)) await fs.promises.rm(outZip)

    console.log('Creating zip package:', outZip)
    const output = fs.createWriteStream(outZip)
    const archive = archiver('zip', { zlib: { level: 9 } })
    archive.pipe(output)
    // include the server folder contents under 'server/' in the zip
    archive.directory(serverDir, 'server')
    await archive.finalize()
    await new Promise((res, rej) => output.on('close', res).on('error', rej))

    console.log('\nPackaging complete. Output:', outZip)
    console.log("On the target machine: unzip the archive, set TMDB_API_KEY in server/.env, then: cd server && npm start")
  } catch (err) {
    console.error('Packaging failed:', err)
    process.exit(1)
  }
}

main()
