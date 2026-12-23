const fs = require('node:fs');
const { deleteFoldersRecursive, buildReact, npmInstall } = require('@iobroker/build-tools');

function clean() {
    deleteFoldersRecursive(`${__dirname}/admin/custom`);
    deleteFoldersRecursive(`${__dirname}/src-admin/build`);
}

function copyAllFiles() {
    fs.mkdirSync(`${__dirname}/admin/custom`, { recursive: true });
    fs.cpSync(`${__dirname}/src-admin/build`, `${__dirname}/admin/custom`, {
        recursive: true,
        filter: src => !src.endsWith('index.html'),
    });
}

if (process.argv.includes('--0-clean')) {
    clean();
} else if (process.argv.includes('--1-npm')) {
    npmInstall(`${__dirname}/src-admin`).catch(e => {
        console.error(e);
        process.exit(1);
    });
} else if (process.argv.includes('--2-build')) {
    buildReact(`${__dirname}/src-admin`, { rootDir: `${__dirname}/src-admin`, vite: true }).catch(e => {
        console.error(e);
        process.exit(1);
    });
} else if (process.argv.includes('--3-copy')) {
    copyAllFiles();
} else {
    clean();
    npmInstall(`${__dirname}/src-admin`)
        .then(() => buildReact(`${__dirname}/src-admin`, { rootDir: `${__dirname}/src-admin`, vite: true }))
        .then(() => copyAllFiles())
        .catch(e => {
            console.error(e);
            process.exit(1);
        });
}
