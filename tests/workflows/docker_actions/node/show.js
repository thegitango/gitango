const fs = require('fs')
const os = require('os')

const system = fs.readFileSync('/etc/os-release', 'utf8').match(/^ID=(.*)$/m)[1]

console.log(`${system} ${process.versions.node.split('.')[0]} ${os.hostname() !== ''}`)
