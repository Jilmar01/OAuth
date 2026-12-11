const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const logDir = path.join(__dirname, '..', 'logs');
const logFiles = fs.readdirSync(logDir)
    .filter((file) => /^application-.*\.log(?:\.gz)?$/.test(file))
    .sort();

if (logFiles.length === 0) {
    console.error(`No se encontraron archivos de logs en ${logDir}`);
    process.exitCode = 1;
} else {
    const summary = {
        profile: 0,
        courses: 0,
        info: 0,
        error: 0,
    };

    for (const file of logFiles) {
        const filePath = path.join(logDir, file);
        const contents = fs.readFileSync(filePath);
        const text = file.endsWith('.gz')
            ? zlib.gunzipSync(contents).toString('utf8')
            : contents.toString('utf8');

        for (const line of text.split(/\r?\n/)) {
            if (line.includes('[INFO]:')) summary.info += 1;
            if (line.includes('[ERROR]:')) summary.error += 1;

            const request = line.match(/\[HTTP\]:\s+\S+\s+(\S+)/);
            if (!request) continue;

            const pathname = request[1].split('?')[0].replace(/\/+$/, '') || '/';
            if (pathname === '/profile') summary.profile += 1;
            if (pathname === '/courses') summary.courses += 1;
        }
    }

    console.log(`Accesos a profile: ${summary.profile}`);
    console.log(`Accesos a courses: ${summary.courses}`);
    console.log(`INFO: ${summary.info}`);
    console.log(`ERROR: ${summary.error}`);
}
