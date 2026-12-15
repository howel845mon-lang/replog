(() => {
  const K='MOCKDB'; const load=()=>JSON.parse(localStorage.getItem(K)||'{}'); const put=(o)=>localStorage.setItem(K,JSON.stringify(o));
  const subs=[];
  const notify=()=>setTimeout(()=>subs.forEach(f=>f()),30);
  const snapDoc=(path)=>{const d=load()[path];return {id:path.split('/').pop(),exists:!!d,data:()=>d&&Object.freeze(JSON.parse(JSON.stringify(d))),metadata:{fromCache:false,hasPendingWrites:false}}};
  const docRef=(path)=>({path,id:path.split('/').pop(),
    set:async(o)=>{const a=load();a[path]=o;put(a);window.__writes=(window.__writes||0)+1;notify();},
    delete:async()=>{const a=load();delete a[path];put(a);notify();},
    get:async()=>snapDoc(path),
    onSnapshot(n){const f=()=>n(snapDoc(path));subs.push(f);setTimeout(f,50);return()=>{}},
    collection:(c)=>colRef(path+'/'+c)});
  const colRef=(path)=>({path,doc:(id)=>docRef(path+'/'+id),
    onSnapshot(n){const f=()=>{const a=load();const docs=Object.keys(a).filter(k=>k.startsWith(path+'/')&&k.split('/').length===path.split('/').length+1).map(snapDoc);n({docs,size:docs.length,empty:!docs.length,metadata:{fromCache:false,hasPendingWrites:false},docChanges:()=>[]})};subs.push(f);setTimeout(f,50);return()=>{}}});
  window.claude={use:async(n)=>n==='db'?{doc:docRef,collection:colRef}:n==='user'?{id:async()=>'u1'}:null};
})();
