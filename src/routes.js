// Hash routes work on static hosting and under GitHub Pages project paths.
export function parseRoute(hash){
  if(typeof hash!=="string")return null;
  const m=/^#(project|note|file|demo|tutorial)\/([a-z0-9-]+)$/i.exec(hash);
  return m?{kind:m[1].toLowerCase(),id:m[2].toLowerCase(),key:m[1].toLowerCase()+"/"+m[2].toLowerCase()}:null;
}
