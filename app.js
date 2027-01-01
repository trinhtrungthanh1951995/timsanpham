const m=document.getElementById('m');let P=[],db,q='',shopSel=localStorage.getItem('sel')||'';
const h=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a)k.startsWith('on')?e[k]=a[k]:k in e&&k!=='list'?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...c.flat().filter(x=>x!=null&&x!==false));return e};
const btn=(t,f,c='')=>h('button',{className:c,onclick:f},t);
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
const money=g=>!g?'Không có giá bán':/^\d+(\.0+)?$/.test(g)?Number(g).toLocaleString('vi-VN')+' ₫':g;
const price=g=>h('div',{className:g?'gia':'mu'},money(g));
const thumb=u=>/^https?:\/\/[^\/]*(shopee|susercontent)[^\/]*\/file\/[^?#]+$/.test(u)&&!u.endsWith('_tn')?u+'_tn':u;
const pic=(u,c)=>{if(!u)return h('div',{className:'ph mu'},'Chưa có ảnh');const t=thumb(u);let full=t===u;
 return h('img',{src:t,className:c||'',loading:'lazy',alt:'',onerror(){if(!full){full=true;this.src=u}else this.replaceWith(h('div',{className:'ph mu'},'Lỗi ảnh'))}})};
let timer;const done=new Set();
function prefetch(list){clearTimeout(timer);timer=setTimeout(()=>{for(const p of list)for(const u of [p.img,...p.vars.map(v=>v.img)]){if(!u||u.startsWith('data:')||done.has(u))continue;done.add(u);const i=new Image();i.onerror=()=>{done.delete(u);if(thumb(u)!==u){const f=new Image();f.src=u}};i.src=thumb(u)}},400)}
const ls={get:k=>localStorage.getItem(k),set:(k,v)=>localStorage.setItem(k,v)};
const openDB=()=>new Promise((ok,no)=>{const r=indexedDB.open('timsp',1);r.onupgradeneeded=()=>r.result.createObjectStore('p',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=no});
const tx=f=>new Promise((ok,no)=>{const t=db.transaction('p','readwrite');f(t.objectStore('p'));t.oncomplete=ok;t.onerror=t.onabort=()=>{alert('Không lưu được. Kiểm tra dung lượng máy.');no(t.error)}});
const load=()=>new Promise(ok=>{const r=db.transaction('p').objectStore('p').getAll();r.onsuccess=()=>{P=r.result;P.forEach(key);ok()}});
function key(p){Object.defineProperty(p,'k',{value:norm(p.name+' '+p.shop),configurable:true,writable:true})}
function sheet(title,...c){const o=h('div',{className:'ov',onclick:e=>{if(e.target===o)o.remove()}},h('div',{className:'pn'},btn('Đóng',()=>o.remove(),'o'),h('h1',{},title),c));document.body.append(o);return o}
const zoom=u=>{if(!u)return;const z=h('div',{className:'z',onclick:()=>z.remove()},h('img',{src:u}));document.body.append(z)};
async function hash(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);const b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:100000},k,256);return btoa(String.fromCharCode(...new Uint8Array(b)))}
function login(){const a=JSON.parse(ls.get('acc')||'null');m.textContent='';
 const u=h('input',{placeholder:'Tên đăng nhập',autocapitalize:'off'}),p=h('input',{type:'password',placeholder:'Mật khẩu (ít nhất 6 ký tự)'});
 m.append(h('h1',{},'Tìm sản phẩm'),h('p',{},a?'Đăng nhập':'Tạo tài khoản lần đầu'),u,p,btn(a?'Đăng nhập':'Tạo tài khoản',async()=>{
  const n=u.value.trim();if(!n||p.value.length<6)return alert('Nhập tên và mật khẩu từ 6 ký tự.');
  if(!a){const s=String(Math.random());ls.set('acc',JSON.stringify({n,s,h:await hash(p.value,s)}))}else if(n!==a.n||await hash(p.value,a.s)!==a.h)return alert('Sai tên đăng nhập hoặc mật khẩu.');
  ls.set('in','1');home()}),
  a&&btn('Quên mật khẩu',async()=>{if(!confirm('Đặt lại sẽ XOÁ toàn bộ sản phẩm trên máy. Tiếp tục?'))return;await tx(s=>s.clear());P=[];localStorage.clear();login()},'r'))}
function home(){m.textContent='';const out=h('div');
 const s=h('input',{type:'search',placeholder:'Gõ tên sản phẩm hoặc shop',value:q,oninput(){q=this.value;list(out)}});
 const shops=[...new Set(P.map(p=>p.shop))].sort((a,b)=>a.localeCompare(b,'vi'));if(!shops.includes(shopSel))shopSel='';
 const sel=h('select',{onchange(){shopSel=this.value;localStorage.setItem('sel',shopSel);list(out)}},h('option',{value:''},'Tất cả shop'),shops.map(n=>h('option',{value:n},n)));sel.value=shopSel;
 m.append(h('h1',{},'Tìm sản phẩm'),sel,s,btn('Thêm sản phẩm',()=>edit()),btn('Nạp Shopee',()=>importUI(false),'o'),btn('Nạp TikTok',()=>importUI(true),'o'),btn('Cài đặt',settings,'o'),out);list(out)}
function list(out){const w=norm(q).split(/\s+/).filter(Boolean);out.textContent='';
 const r=P.filter(p=>(!shopSel||p.shop===shopSel)&&w.every(x=>p.k.includes(x)));
 if(w.length)prefetch(r.slice(0,5));else clearTimeout(timer);
 out.append(h('p',{className:'mu'},P.length?`${r.length} sản phẩm`+(r.length>30?', đang hiện 30. Gõ thêm để lọc.':''):'Chưa có sản phẩm. Bấm “Nạp Shopee” hoặc “Nạp TikTok” để bắt đầu.'),...r.slice(0,30).map(p=>h('div',{className:'it',onclick:()=>detail(p)},pic(p.img),h('div',{},p.name,h('div',{className:'mu'},`${p.shop} (${p.vars.length} phân loại)`)))))}
function detail(p){const tt=p.tt||/ibyteimg/.test(p.img);const o=sheet(p.name,h('p',{className:'mu'},'Shop: '+p.shop),p.img&&h('div',{onclick:()=>zoom(p.img)},pic(p.img,'big')),
 h('p',{},p.vars.length?'Phân loại':'Sản phẩm này không có phân loại.'),!tt&&!p.vars.length&&price(''),h('div',{className:'g'},p.vars.map(v=>h('div',{className:'v',onclick:()=>zoom(v.img)},pic(v.img),h('div',{},v.n),!tt&&price(v.g)))),
 btn('Sửa',()=>{o.remove();edit(p)}),btn('Xoá',async()=>{if(!confirm('Xoá sản phẩm này?'))return;await tx(s=>s.delete(p.id));P=P.filter(x=>x!==p);o.remove();home()},'r'))}
const shrink=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const r=Math.min(1,800/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*r;c.height=i.height*r;c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.8))};i.onerror=no;i.src=URL.createObjectURL(f)});
function imgField(val){const t=h('input',{placeholder:'Dán link ảnh, hoặc chọn ảnh bên dưới',value:val||''});
 const f=h('input',{type:'file',accept:'image/*',async onchange(){if(this.files[0])t.value=await shrink(this.files[0])}});return{el:h('div',{},t,f),get:()=>t.value.trim()}}
function edit(p){const shop=h('input',{placeholder:'Tên shop',value:p?p.shop:ls.get('shop')||''}),name=h('input',{placeholder:'Tên sản phẩm',value:p?p.name:''}),img=imgField(p&&p.img),box=h('div');let rows=[];
 const add=(v={n:'',img:'',g:''})=>{const g=h('input',{placeholder:'Giá bán',inputMode:'numeric',value:v.g||''});const n=h('input',{placeholder:'Tên phân loại',value:v.n}),i=imgField(v.img),r={n,i,g};r.el=h('div',{className:'e'},n,g,i.el,btn('Xoá phân loại',()=>{rows=rows.filter(x=>x!==r);r.el.remove()},'r'));rows.push(r);box.append(r.el)};
 (p?p.vars:[]).forEach(add);
 const o=sheet(p?'Sửa sản phẩm':'Thêm sản phẩm',shop,name,h('p',{},'Ảnh sản phẩm'),img.el,box,btn('Thêm phân loại',()=>add(),'o'),btn('Lưu',async()=>{
  if(!shop.value.trim()||!name.value.trim())return alert('Cần có tên shop và tên sản phẩm.');
  const x={id:p?p.id:'m'+Date.now(),shop:shop.value.trim(),name:name.value.trim(),img:img.get(),tt:p&&p.tt,vars:rows.map(r=>({n:r.n.value.trim(),img:r.i.get(),g:r.g.value.trim()})).filter(v=>v.n||v.img)};
  await tx(s=>s.put(x));ls.set('shop',x.shop);await load();o.remove();home()}))}
function parse(rows,shop){const head=rows[0].map(x=>String(x||'').trim()),out=[];
 const shopee=head.includes('et_title_product_id');
 const col=(...n)=>head.findIndex(x=>n.some(y=>norm(x)===norm(y)));
 const id=col('et_title_product_id','Mã sản phẩm'),nm=col('et_title_product_name','Tên sản phẩm'),im=col('ps_item_cover_image','Hình ảnh sản phẩm'),sh=col('Tên shop');
 if(nm<0)return null;
 const vs=[];for(let k=1;k<=50;k++){const a=shopee?col(`et_title_option_${k}_for_variation_1`):col(`Phân loại ${k}`),b=shopee?col(`et_title_option_image_${k}_for_variation_1`):col(`Hình ảnh ${k}`);if(a>=0)vs.push([a,b,shopee?col(`gia_phan_loai_${k}`,`Giá phân loại ${k}`):col(`Giá phân loại ${k}`)])}
 const s=(r,i)=>i<0?'':String(r[i]??'').trim();
 for(const r of rows.slice(1)){if(shopee&&!/^\d+$/.test(s(r,id)))continue;const name=s(r,nm);if(!name)continue;const sn=s(r,sh)||shop;
  out.push({id:sn+'|'+(s(r,id)||name),shop:sn,name,img:s(r,im),vars:vs.map(([a,b,c])=>({n:s(r,a),img:s(r,b),g:s(r,c)})).filter(v=>v.n||v.img)})}
 return out}
function parseTT(rows,shop){const H=rows[0].map(x=>String(x||'').trim()),id=H.indexOf('product_id'),nm=H.indexOf('product_name'),im=H.indexOf('main_image');
 if(id<0||nm<0||im<0)return null;const out=new Map(),s=(r,i)=>String(r[i]??'').trim();
 for(const r of rows.slice(1)){const k=s(r,id),name=s(r,nm);if(/^\d+$/.test(k)&&name)out.set(k,{id:shop+'|'+k,shop,name,img:s(r,im),vars:[],tt:1})}
 return[...out.values()]}
function fixRef(ws){const c=Object.keys(ws).filter(k=>k[0]!=='!').map(XLSX.utils.decode_cell);if(c.length)ws['!ref']=XLSX.utils.encode_range({s:{r:0,c:0},e:c.reduce((a,x)=>({r:Math.max(a.r,x.r),c:Math.max(a.c,x.c)}),{r:0,c:0})});return ws}
function importUI(tt){const shop=h('input',{placeholder:'Tên shop',value:ls.get('shop')||''}),info=h('div');
 const f=h('input',{type:'file',accept:'.xlsx,.xls,.csv',async onchange(){info.textContent='Đang đọc file…';try{
  if(!shop.value.trim()){info.textContent='Nhập tên shop trước, rồi chọn lại file.';this.value='';return}
  const wb=XLSX.read(await this.files[0].arrayBuffer()),d=(tt?parseTT:parse)(XLSX.utils.sheet_to_json(fixRef(wb.Sheets[wb.SheetNames[0]]),{header:1,defval:''}),shop.value.trim());
  if(!d||!d.length){info.textContent=tt?'Không tìm thấy sản phẩm. Hãy chọn đúng file thông tin hình ảnh xuất từ TikTok.':'Không tìm thấy sản phẩm. File cần có cột “Tên sản phẩm”.';return}
  info.textContent='';info.append(h('p',{},`Đọc được ${d.length} sản phẩm. Ví dụ: ${d[0].name}`),btn('Lưu vào máy',async()=>{await tx(s=>d.forEach(x=>s.put(x)));ls.set('shop',shop.value.trim());await load();o.remove();home()}))
 }catch(e){info.textContent='Không đọc được file này.'}}});
 const o=sheet(tt?'Nạp TikTok':'Nạp Shopee',shop,f,info,!tt&&btn('Tải file mẫu',()=>{const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.aoa_to_sheet([['Mã sản phẩm','Tên shop','Tên sản phẩm','Hình ảnh sản phẩm','Phân loại 1','Hình ảnh 1','Giá phân loại 1','Phân loại 2','Hình ảnh 2','Giá phân loại 2']]),'Mau');XLSX.writeFile(w,'mau-san-pham.xlsx')},'o'))}
function settings(){sheet('Cài đặt',h('p',{className:'mu'},'Hãy sao lưu thường xuyên vì dữ liệu chỉ nằm trên máy này.'),
 btn('Sao lưu',async()=>{const f=new File([JSON.stringify(P)],'sao-luu-tim-san-pham.json',{type:'application/json'});if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});h('a',{href:URL.createObjectURL(f),download:f.name}).click()}),
 h('p',{},'Khôi phục từ file sao lưu'),h('input',{type:'file',accept:'.json',async onchange(){try{const d=JSON.parse(await this.files[0].text());if(!d.every(x=>x.id&&x.name&&Array.isArray(x.vars)))throw 0;await tx(s=>d.forEach(x=>s.put(x)));await load();alert('Đã khôi phục.');location.reload()}catch(e){alert('File sao lưu không hợp lệ.')}}}),
 btn('Đăng xuất',()=>{localStorage.removeItem('in');location.reload()},'o'),
 btn('Xoá tất cả sản phẩm',async()=>{if(!confirm('Xoá toàn bộ sản phẩm?'))return;await tx(s=>s.clear());location.reload()},'r'))}
openDB().then(async d=>{db=d;await load();navigator.storage?.persist?.();ls.get('in')?home():login()});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
