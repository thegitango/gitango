const fs = require('fs')
const path = require('path')

const root = process.env.TANGO_WORKSPACE
const folders = ['.', 'old', 'tools', 'ssh', 'modules']

for (const folder of folders) {
  const config = path.join(root, folder, '.git', 'config')

  if (fs.existsSync(config)) {
    const found = /extraheader|sshCommand/.test(fs.readFileSync(config, 'utf8'))

    console.log(`${folder} ${found ? 'signed in' : 'signed out'}`)
  }
}
