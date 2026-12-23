import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes,createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const db=new DatabaseSync(process.env.DB_FILE || 'trees.db')
db.exec(`CREATE TABLE IF NOT EXISTS trees(id TEXT PRIMARY KEY,code TEXT UNIQUE,name TEXT,opens INTEGER);
CREATE TABLE IF NOT EXISTS gifts(id TEXT, sender TEXT, message TEXT, wrap INTEGER);
CREATE INDEX IF NOT EXISTS byTree ON gifts(id)`)
const hash=s=>createHash('sha256').update(s).digest('hex')
const types={html:'text/html',css:'text/css',js:'text/javascript',ttf:'font/ttf',txt:'text/plain',svg:'image/svg+xml'}
function field(v,max){
 if(typeof v!=='string'||!v.trim()||v.length>max) throw Error()
 return v.trim()
}
export const server=createServer(async(req,res)=>{
 const send=(data,status=200)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
 try{
 const path=req.url.split('?')[0]
 if(req.method==='GET'){
 const file=path==='/'?'index.html':path.slice(1)
 if(!/^[\w-]+\.(html|css|js|ttf|txt|svg)$/.test(file))return send({},404)
 const data=readFileSync(new URL('./public/'+file,import.meta.url))
 res.setHeader('Content-Type',types[file.split('.')[1]])
 return res.end(data)
 }
 if(req.method!=='POST'||req.headers['content-type']!=='application/json')return send({},400)
 let raw=''
 req.setEncoding('utf8')
 for await(const part of req){raw+=part;if(raw.length>6000)throw Error()}
 const b=JSON.parse(raw)
 if(path==='/create'){
 const id=randomBytes(12).toString('hex'),code=randomBytes(10).toString('hex')
 const now=new Date(), year=now.getUTCFullYear()+(now.getUTCMonth()===11&&now.getUTCDate()>25?1:0)
 const opens=Date.UTC(year,11,25)
 db.prepare('INSERT INTO trees VALUES(?,?,?,?)').run(id,hash(code),field(b.name,24),opens)
 return send({id,code})
 }
 const tree=b.code?db.prepare('SELECT * FROM trees WHERE code=?').get(hash(b.code)):db.prepare('SELECT * FROM trees WHERE id=?').get(b.id)
 if(!tree)return send({error:'Tree not found. Check your link or private code.'},404)
 const owner=!!b.code,open=Date.now()>=tree.opens
 if(path==='/gift'){
 if(!Number.isInteger(b.wrap)||b.wrap<0||b.wrap>3)throw Error()
 if(db.prepare('SELECT COUNT(*) n FROM gifts WHERE id=?').get(tree.id).n>=300)return send({error:'This tree is full.'},409)
 db.prepare('INSERT INTO gifts VALUES(?,?,?,?)').run(tree.id,field(b.sender,24),field(b.message,600),b.wrap)
 return send({ok:true})
 }
 if(path!=='/tree')return send({},404)
 const gifts=db.prepare('SELECT sender,wrap'+(owner&&open?',message':'')+' FROM gifts WHERE id=? ORDER BY rowid').all(tree.id)
 send({id:tree.id,name:tree.name,opens:tree.opens,open,owner,gifts})
 }catch{send({error:'Please check your details and try again.'},400)}
}).listen(process.env.PORT||3000,()=>console.log('Merrypost is ready'))
