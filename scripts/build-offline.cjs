const fs = require('fs')
// Имена файлов служат ключами для ссылок с атрибутом download.
const data = {}
for (const file of fs.readdirSync('downloads')) {
  data[file] =
    'data:image/' +
    (file.endsWith('svg') ? 'svg+xml' : 'png') +
    ';base64,' +
    fs.readFileSync('downloads/' + file).toString('base64')
}
for (const file of fs.readdirSync('fonts').filter((name) => /\.(otf|ttf)$/i.test(name))) {
  data[file] =
    'data:font/' + file.slice(-3) + ';base64,' + fs.readFileSync('fonts/' + file).toString('base64')
}
fs.writeFileSync(
  'scripts/offline.js',
  '// Копии файлов для браузеров, ограничивающих скачивание по file://.\nconst offlineFiles = ' +
    JSON.stringify(data, null, 2) +
    '\nfor (const a of document.querySelectorAll("a[download]")) {\n  const file = a.href.split("/").pop()\n  if (offlineFiles[file]) {\n    a.download = file\n    a.href = offlineFiles[file]\n  }\n}\n',
)
