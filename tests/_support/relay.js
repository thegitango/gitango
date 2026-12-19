// Forwards a port of the virtual machine of Docker Desktop to the same port of this
// computer. Docker runs in that machine, so its localhost isn't the one of the tests.
//
// Docker Desktop sometimes takes many seconds to connect, so a connection that isn't
// open in time is tried again.

const net = require('net');
const port = Number(process.argv[1]);

function forward(near) {
  const far = net.connect(port, 'host.docker.internal');
  const late = setTimeout(() => {
    far.destroy();
    forward(near);
  }, 500);

  far.on('connect', () => {
    clearTimeout(late);
    near.pipe(far).pipe(near);
  });
  far.on('error', () => {
    clearTimeout(late);
    near.destroy();
  });
  near.on('error', () => far.destroy());
}

net.createServer({ allowHalfOpen: true }, forward)
  .listen(port, () => console.log('ready'));
