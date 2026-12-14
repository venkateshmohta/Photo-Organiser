import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
export function inside(root,p){const r=path.relative(root,p);return r!==''&&!r.startsWith('..'+path.sep)&&r!=='..'&&!path.isAbsolute(r)}
export function folderName(s){const v=String(s).normalize('NFC').replace(/[\\/:*?"<>|\x00-\x1f]/g,'-').trim().replace(/^\.+|\.+$/g,'').slice(0,140);if(!v||v==='.'||v==='..')throw Error('Invalid folder name');return v}
export async function digest(p){const h=createHash('sha256');for await(const chunk of createReadStream(p))h.update(chunk);return h.digest('hex')}
export async function checkedFile(root,p){if(!inside(root,p))throw Error('Outside allowed root');const st=await fs.lstat(p);if(!st.isFile()||st.isSymbolicLink()||await fs.realpath(p)!==p)throw Error('Not a regular canonical file');return st}
export async function safeDir(root,name){const p=path.join(root,folderName(name));if(!inside(root,p))throw Error('Unsafe destination');await fs.mkdir(p,{recursive:true});if(await fs.realpath(p)!==p)throw Error('Symlink destination');return p}
export async function copyVerified(src,dst,hash){await fs.copyFile(src,dst,1);try{if(await digest(dst)!==hash||await digest(src)!==hash)throw Error('Content changed or copy verification failed')}catch(e){await fs.unlink(dst).catch(()=>{});throw e}}
