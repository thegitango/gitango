const fs = require('fs')
const os = require('os')

const { env } = process
const system = fs.readFileSync('/etc/os-release', 'utf8').match(/^ID=(.*)$/m)[1]

console.log(`${system} ${process.versions.node.split('.')[0]} ${os.hostname() !== ''}`)
console.log(`${env['INPUT_FIRST-WORD']} ${env["INPUT_IT'S"]}`)
console.log(Object.keys(env).filter((name) => name.startsWith('TANGO_RENAMED')).length)
