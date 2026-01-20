import { spawn, spawnSync } from "node:child_process";
import { createWriteStream } from "node:fs";

const prefix = 'nodejs-named-pipe-experiments-';

// generates some random path in /tmp catalog
// there is `mkdtempSync` in `node:fs` but we do not want to create actuall files, but only genereates it's uniq names
const socketPath1 = spawnSync('mktemp', ['-u']).stdout.toString();
const socketPath2 = spawnSync('mktemp', ['-u']).stdout.toString();

// creates linux named pipes
spawnSync('mkfifo', [socketPath1]);
spawnSync('mkfifo', [socketPath2]);

const stream1 = createWriteStream(socketPath1);
const stream2 = createWriteStream(socketPath2);

// spawn some processes that writes data to created previously named pipes
const echo1 = spawn('echo', ['"helloooo"']);
echo1.stdout.pipe(stream1);
const echo2 = spawn('echo', ['"hi"']);
echo2.stdout.pipe(stream2);

// spawn process that read data from named pipes
spawn('git', ['diff', socketPath1, socketPath2], {
    stdio: 'inherit'
});
