from pathlib import Path
import base64, re

root = Path(__file__).resolve().parents[1]
html = (root / "index-source.html").read_text(encoding="utf-8")
def read(path):
    return (root / path).read_text(encoding="utf-8")
def b64(path):
    return base64.b64encode((root / path).read_bytes()).decode("ascii")
def script(source):
    # Protect the enclosing HTML script element from a closing-tag sequence.
    return "<script>\n" + re.sub(r"</script", r"<\\/script", source, flags=re.I) + "\n</script>"

html = html.replace('<link rel="stylesheet" href="css/resort.css">', "<style>\n"+read("css/resort.css")+"\n</style>")
runtime = read("vendor/aframe.min.js")
license_text = read("vendor/AFRAME-LICENSE.txt")
html = html.replace('<script src="vendor/aframe.min.js"></script>', script(runtime+"\n/*\n"+license_text+"\n*/"))
html = html.replace('<script src="js/components.js"></script>', script(read("js/components.js") + """
AFRAME.registerComponent('cove-inline-model', {
  init() {
    const raw = atob(window.COVE_MODEL_BASE64);
    const bytes = Uint8Array.from(raw, ch => ch.charCodeAt(0));
    new AFRAME.THREE.GLTFLoader().parse(bytes.buffer, '', model => {
      this.el.setObject3D('mesh', model.scene);
      this.el.emit('model-loaded', {format:'gltf', model:model.scene});
    }, error => console.error('Could not load the embedded sculpture', error));
  }
});
"""))
for name in ["sky", "limestone", "teak", "garden", "water"]:
    html = html.replace('src="assets/'+name+'.webp"', 'src="data:image/webp;base64,'+b64("assets/"+name+".webp")+'"')
html = re.sub(r'\s*<a-asset-item id="sculpture-model"[^>]*></a-asset-item>', '', html)
html = html.replace('<script defer src="js/resort.js"></script>', '')
scene = read("js/resort.js").replace("'gltf-model':'#sculpture-model'", "'cove-inline-model':''")
html = html.replace("</body>", script("window.COVE_MODEL_BASE64='"+b64("assets/cove-sculpture.glb")+"';\n"+scene)+"\n</body>")
(root / "index.html").write_text(html, encoding="utf-8")
