import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {randomBytes,createHash} from 'node:crypto';
const release=process.argv[2];
const {default:gate}=await import(pathToFileURL(resolve(release,'_worker.js')));
const {HOST}=await import(pathToFileURL(resolve(release,'_release.js')));
const base='https://'+HOST;
const token=randomBytes(32).toString('base64url');
const config={digest:createHash('sha256').update(token).digest('base64url'),key:randomBytes(32).toString('base64url'),expires:new Date(Date.now()+3600000).toISOString()};
let calls=0;
const ASSETS={fetch(req){calls++;assert.equal(req.headers.get('Cookie'),null);return new Response(new Uint8Array(1024));}};
function call(path,settings,options){
 return gate.fetch(new Request(base+path,options),{PREVIEW_GATE:settings?JSON.stringify(settings):undefined,ASSETS});
}
for(const path of ['/','/assets/private.webp','/assets/private.mp4']){
 assert.equal((await call(path,config)).status,401);
 assert.equal((await call(path,null)).status,503);
}
assert.equal(calls,0);
assert.equal((await call('/healthz',{...config,expires:'2000-01-01T00:00:00Z'})).status,503);
const options={method:'POST',body:token,headers:{Origin:base,'Content-Length':'43'}};
assert.equal((await call('/session',config,{...options,headers:{...options.headers,Origin:'https://unrelated.invalid'}})).status,403);
assert.equal((await call('/session',config,{...options,body:randomBytes(32).toString('base64url')})).status,403);
const issued=await call('/session',config,options);
assert.equal(issued.status,204);
const set=issued.headers.get('Set-Cookie');
for(const flag of ['__Host-preview=','Secure','HttpOnly','SameSite=Lax','Path=/'])assert.ok(set.includes(flag));
const cookie=set.split(';')[0];
assert.equal((await call('/',config,{headers:{Cookie:cookie}})).status,200);
assert.equal((await call('/',{...config,key:randomBytes(32).toString('base64url')},{headers:{Cookie:cookie}})).status,401);
assert.equal((await call('/',{...config,expires:'2000-01-01T00:00:00Z'},{headers:{Cookie:cookie}})).status,503);
const media=await call('/assets/private.mp4',config,{headers:{Cookie:cookie,Range:'bytes=0-511'}});
assert.equal(media.status,206);
assert.equal((await media.arrayBuffer()).byteLength,512);
assert.equal((await call('/share',null)).status,200);
assert.equal((await call('/invite.js',null)).status,200);
assert.equal((await call('/quote',config,{method:'POST',headers:{Cookie:cookie}})).status,405);
console.log('Invitation validation, cookie flags, rotation, fail closed, protected ranges and public sharing passed.');

