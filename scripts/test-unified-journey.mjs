import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

// The feature module imports a CDN-pinned Supabase client in browsers.
// This harness injects an owner-scoped fake so tests run without secrets or
// altering real user records.
const source=readFileSync('journey-unified-guide.mjs','utf8')
  .replace(/^import[^\n]*\n/,'');
const rows=new Map();
const clone=value=>JSON.parse(JSON.stringify(value));
const stable=value=>Array.isArray(value)?value.map(stable):
  value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort()
    .map(key=>[key,stable(value[key])])):value;
const recordKey=x=>[x.user_id,x.category,x.record_id].join('|');

function openDevice(userId,localData={}){
  const documentEvents=new Map();
  const document={
    hidden:false,
    getElementById:()=>null,
    querySelector:()=>null,
    addEventListener(name,fn){(documentEvents.get(name)||documentEvents.set(name,[]).get(name)).push(fn);},
    dispatchEvent(event){for(const fn of documentEvents.get(event.type)||[])fn(event);}
  };
  const window={addEventListener(){},confirm:()=>true};
  const localStorage={
    get length(){return Object.keys(localData).length;},
    key(index){return Object.keys(localData)[index]||null;},
    getItem(key){return Object.hasOwn(localData,key)?JSON.stringify(localData[key]):null;}
  };
  const account={get id(){return userId;},set id(value){userId=value;}};
  function chain(op='read',payload=null){
    const where=[], inFilters=[];
    const matches=row=>where.every(([k,v])=>row[k]===v)&&
      inFilters.every(([k,values])=>values.includes(row[k]));
    const query={
      eq(key,value){where.push([key,value]);return this;},
      in(key,values){inFilters.push([key,values]);return this;},
      order(){return this;},
      async range(begin,end){
        return {data:clone([...rows.values()].filter(row=>row.user_id===userId&&matches(row)).slice(begin,end+1)),error:null};
      },
      async select(){
        if(op==='update'){
          const affected=[...rows.values()].filter(row=>row.user_id===userId&&matches(row));
          for(const row of affected)Object.assign(row,clone(payload),{payload:stable(clone(payload.payload))});
          return {data:affected.map(x=>({record_id:x.record_id,version:x.version})),error:null};
        }
        if(op==='insert'){
          const row=clone(payload);
          if(row.user_id!==userId)return {data:null,error:{message:'owner denied'}};
          const key=recordKey(row);
          if(rows.has(key))return {data:null,error:{message:'duplicate row'}};
          row.payload=stable(row.payload);
          rows.set(key,row);
          return {data:[{record_id:row.record_id,version:row.version}],error:null};
        }
        if(op==='delete'){
          const affected=[...rows.values()].filter(row=>row.user_id===userId&&matches(row));
          for(const row of affected)rows.delete(recordKey(row));
          return {data:affected.map(x=>({record_id:x.record_id})),error:null};
        }
        return this;
      },
      then(resolve){
        const data=clone([...rows.values()].filter(row=>row.user_id===userId&&matches(row)));
        return Promise.resolve({data,error:null}).then(resolve);
      }
    };
    return query;
  }
  const client={
    auth:{
      getUser:async()=>({data:{user:userId?{id:userId,email:'test@example.org'}:null},error:null}),
      onAuthStateChange:()=>{}
    },
    from:()=>({
      select:()=>chain(),
      update:payload=>chain('update',payload),
      insert:payload=>chain('insert',payload),
      delete:()=>chain('delete'),
      async upsert(entries,{ignoreDuplicates}){
        for(const entry of entries){
          if(entry.user_id!==userId)return {error:{message:'owner denied'}};
          const key=recordKey(entry);
          if(!rows.has(key)||!ignoreDuplicates){
            rows.set(key,{...clone(entry),payload:stable(clone(entry.payload)),version:1,updated_at:new Date().toISOString()});
          }
        }
        return {error:null};
      }
    })
  };
  const env={
    journeyClient:client,window,document,localStorage,structuredClone:clone,console,
    setTimeout:()=>0,clearTimeout:()=>{},
    Blob:class{},URL:{createObjectURL:()=>'',revokeObjectURL:()=>{}},
    CustomEvent:class{constructor(type,init){this.type=type;this.detail=init?.detail;}}
  };
  vm.runInNewContext(source,env,{filename:'journey-unified-guide.mjs',timeout:1000});
  return {api:window.NLDG_UNIFIED_JOURNEY,account,localData};
}

async function main(){
  const browser={
    'nldg-favorites-v1':['mark','john'],
    'nldg-journey-reflections-v1':[{id:'r1',title:'A reflection',learned:'Grace'}],
    'nldg-book-acts':{completed:[1,2],updated:1234}
  };
  const first=openDevice('alice',browser),second=openDevice('alice'),outsider=openDevice('bob'),guest=openDevice(null);
  await first.api.refresh();
  assert.equal(first.api.getState().mode,'account');
  assert.equal(rows.size,0,'must never auto-upload browser records');
  assert(first.api.inventory().some(x=>x.category==='series_progress'&&x.entries[0].record_id==='nldg-book-acts'));
  await first.api.importSelected(['favorite']);
  assert.equal(rows.size,2);
  await second.api.refresh();
  assert.deepEqual(JSON.parse(JSON.stringify(second.api.getItems('favorite').map(x=>x.id).sort())),['john','mark']);
  await outsider.api.refresh();
  assert.equal(outsider.api.getState().records.length,0,'other owner isolation');

  // Postgres JSONB sorts keys: readback must compare structured data, not raw JSON string order.
  await first.api.saveRecord('reflection','new-reflection',{title:'Learning',response:'Act',learned:'Mercy'});
  await second.api.refresh();
  assert.equal(second.api.getItems('reflection')[0].learned,'Mercy');
  await first.api.saveRecord('reflection','new-reflection',{title:'Updated',response:'Act',learned:'Mercy'});
  await assert.rejects(
    ()=>second.api.saveRecord('reflection','new-reflection',{title:'Stale overwrite',response:'Act',learned:'Mercy'}),
    /changed on another device/
  );
  await second.api.refresh();
  assert.equal(second.api.getItems('reflection')[0].title,'Updated');
  await second.api.removeRecord('reflection','new-reflection');
  await first.api.refresh();
  assert.equal(first.api.getItems('reflection').length,0,'delete sync');

  const backup=JSON.stringify({format:'nldg-my-journey-backup-v1',categories:[
    {category:'reflection',records:[{category:'reflection',record_id:'from-file',payload:{sourceKey:'nldg-journey-reflections-v1',title:'Old note'}}]}
  ]});
  const reviewed=first.api.parseReviewedBackup(backup);
  assert.equal(reviewed[0].entries[0].record_id,'from-file');
  assert.equal(first.localData['nldg-favorites-v1'].length,2,'originals preserved');
  await assert.rejects(()=>guest.api.importSelected(['favorite']),/Sign in/);
  first.account.id='bob';await first.api.refresh();
  assert.equal(first.api.getState().records.length,0,'switching account cannot leak old records');

  console.log('Unified My Journey: account isolation, reviewed transfer, JSONB readback, stale-write rejection, cross-device deletion and guest mode PASS.');
}
await main();
