import assert from 'node:assert/strict'
import {once} from 'node:events'
import vm from 'node:vm'
process.env.DB_FILE=':memory:'
process.env.PORT='0'
const {server}=await import('./server.js')
if(!server.listening)await once(server,'listening')
const base='http://localhost:'+server.address().port+'/'
const post=async(path,data)=>(await fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})).json()
try{
 const dom={}
 const element=id=>dom[id]??={innerHTML:''}
 const ctx={document:{getElementById:element,querySelector:s=>element(s.slice(1))},location:{search:''},URLSearchParams}
 for(const file of ['art','app'])vm.runInNewContext(await (await fetch(base+file+'.js')).text(),ctx)
 assert.match(dom.scene.innerHTML,/rabbit/)
 assert.match(dom.copy.innerHTML,/Create my tree/)
 const {id,code}=await post('create',{name:'Lily'})
 assert.ok(id&&code)
 assert.ok((await post('gift',{id,sender:'Sam',wrap:1,message:'Secret'})).ok)
 const {opens}=await post('tree',{code})
 for(const offset of [-1,0]){
 Date.now=()=>opens+offset
 const visitor=await post('tree',{id})
 assert.deepEqual(visitor.gifts,[{sender:'Sam',wrap:1}])
 const owner=await post('tree',{code})
 assert.equal(owner.gifts[0].message,offset===0?'Secret':undefined)
 }
 assert.ok((await post('tree',{code:'invalid'})).error)
 console.log('Homepage and gift access tests passed')
}finally{server.close()}
