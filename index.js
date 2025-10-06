const axios = require('axios');
const cheerio = require('cheerio');
const fsPromises = require('node:fs/promises');
const fs = require('fs');
const archiver = require('archiver');

async function zipFolder(sourceFolder, outputZip) {
    const output = fs.createWriteStream(outputZip);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => {
        console.log(`✅ Arquivo ZIP criado: ${outputZip} (${archive.pointer()} bytes)`);
    });

    archive.on('error', (err) => {
        throw err;
    });

    archive.pipe(output);

    archive.directory(sourceFolder, false);

    await archive.finalize();
}

async function getAll() {
    const page = await axios.get('https://omnissolucoes.com/teste3/')
    const $ = cheerio.load(page.data)
    const urls = []
    $('a').each((i, el) => {
        urls.push('https://omnissolucoes.com/teste3/' + $(el).attr('href'))
    })
    let i = 1;
    if (!fs.existsSync('./download')) {
        fs.mkdirSync('download', { recursive: true });
        console.log('✅ Folder created:', './download');
    } else {
        console.log('ℹ️ Folder already exists:');
    }
    for (const url of urls) {
        i++;
        try {
            const { data } = await axios.get(url, {
                responseType: 'arraybuffer',
            })
            if (data) {
                await fsPromises.writeFile(`./download/${i}.pdf`, data);
            }
        } catch (e) {
            console.log(e)
        }
    }
    await zipFolder('./download', './downloads.zip');
}


getAll().then(data => {
    console.log(data)
});