// Run from this folder after installing the dependencies in package.json.
const fs = require('node:fs'), path = require('node:path');
const esbuild = require('esbuild');
process.chdir(__dirname);
const read = file => fs.readFileSync(file,'utf8');
const data = (file, type) => 'data:'+type+';base64,'+fs.readFileSync(file).toString('base64');
const js = esbuild.buildSync({
  absWorkingDir:__dirname, entryPoints:['main.js'], bundle:true, minify:true, write:false, target:'es2020',
  nodePaths:[path.resolve(path.dirname(require.resolve('esbuild/package.json')),'..')]
}).outputFiles[0].text;
const css = read('assets/arcade.css').replace(/url\(([\w-]+\.woff2)\)/g, (_, font) => 'url('+data('assets/'+font,'font/woff2')+')');
const html = read('template.html')
  .replace('<link rel="stylesheet" href="assets/arcade.css">',()=>'<style>'+css+'</style>')
  .replace('<script src="assets/arcade.js"></script>',()=>'<script>'+js.replaceAll('</script','<\\/script').replace('assets/miso.png',()=>data('assets/miso.png','image/png'))+'</script>');
if(html.includes('assets/miso.png')||!html.includes('data:image/png'))throw new Error('The sprite atlas was not bundled');
fs.writeFileSync('../Afterglow.html', html);
console.log('Built Afterglow.html', Buffer.byteLength(html),'bytes');

