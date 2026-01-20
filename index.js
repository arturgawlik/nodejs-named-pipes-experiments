import { spawn, spawnSync } from "node:child_process";
import { createWriteStream } from "node:fs";

// generates some random path in /tmp catalog
// there is also `mkdtempSync` in `node:fs` but we do not want to create actual files, but only genereates it's uniq names
const socketPath1 = spawnSync('mktemp', ['-u']).stdout.toString();
const socketPath2 = spawnSync('mktemp', ['-u']).stdout.toString();

// creates linux named pipes
spawnSync('mkfifo', [socketPath1]);
spawnSync('mkfifo', [socketPath2]);

const socketPath1Stream = createWriteStream(socketPath1);
const socketPath2Stream = createWriteStream(socketPath2);

// spawn some processes that writes data to created previously named pipes
const echo1 = spawn('echo', ['"helloooo"']);
echo1.stdout.pipe(socketPath1Stream);
const echo2 = spawn('echo', ['"hi"']);
echo2.stdout.pipe(socketPath2Stream);

// spawn process that read data from named pipes
spawn('git', ['diff', socketPath1, socketPath2], {
    stdio: 'inherit'
});
