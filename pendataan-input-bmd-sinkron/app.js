const KEY='pendataan-input-bmd-v1';
const SB_URL=(window.SUPABASE_URL||'').replace(/\/$/,'');
const SB_KEY=window.SUPABASE_ANON_KEY||'';
const SINKRON=!!(SB_URL&&SB_KEY);
let status={};
if(!SINKRON){try{status=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){status={}}
Object.keys(status).forEach(n=>{const s=status[n];if(s&&s.sudah&&!s.kibB&&!s.kibE){status[n]={kibB:s,kibE:s}}});}
let filter='semua';
const openKec=new Set();
function save(){if(!SINKRON)localStorage.setItem(KEY,JSON.stringify(status))}
function syncMsg(t){const el=document.getElementById('sync-msg');if(el)el.textContent=t}
function sbHeaders(extra){return Object.assign({'apikey':SB_KEY,'Authorization':'Bearer '+SB_KEY,'Content-Type':'application/json'},extra||{})}
async function sbFetch(path,opts){
  const r=await fetch(SB_URL+'/rest/v1/'+path,Object.assign({headers:sbHeaders(opts&&opts.headers)},opts||{}));
  if(!r.ok)throw new Error('Supabase '+r.status+': '+(await r.text()));
  return r;
}
async function muatStatus(){
  if(!SINKRON){syncMsg('Mode lokal: status hanya tersimpan di browser ini. Isi config.js agar tersinkron untuk semua orang.');render();return}
  try{
    const r=await sbFetch('status_input_bmd?select=npsn,kib,sudah,waktu,penginput,catatan');
    const rows=await r.json();status={};
    rows.forEach(x=>{if(x.sudah){status[x.npsn]=status[x.npsn]||{};status[x.npsn][x.kib==='E'?'kibE':'kibB']={sudah:true,waktu:x.waktu,penginput:x.penginput||'',catatan:x.catatan||''}}});
    syncMsg('Status per KIB tersinkron untuk semua pengguna.');
  }catch(e){syncMsg('Gagal memuat status sinkron. Cek config.js dan tabel Supabase (jalankan supabase.sql versi per KIB), lalu refresh.')}
  render();
}
async function simpanSatu(npsn,kib){
  if(!SINKRON){save();return}
  const st=status[npsn]&&status[npsn][kib];
  const k=kib==='kibE'?'E':'B';
  if(st){
    await sbFetch('status_input_bmd',{method:'POST',headers:{'Prefer':'resolution=merge-duplicates'},body:JSON.stringify([{npsn:npsn,kib:k,sudah:true,waktu:st.waktu,penginput:st.penginput||'',catatan:st.catatan||''}])});
  }else{
    await sbFetch('status_input_bmd?npsn=eq.'+encodeURIComponent(npsn)+'&kib=eq.'+k,{method:'DELETE'});
  }
}
async function simpanBanyak(npsnList,kib,sudah){
  if(!SINKRON){save();return}
  const k=kib==='kibE'?'E':'B';
  if(sudah){
    const rows=npsnList.filter(npsn=>status[npsn]&&status[npsn][kib]).map(npsn=>({npsn:npsn,kib:k,sudah:true,waktu:status[npsn][kib].waktu,penginput:status[npsn][kib].penginput||'',catatan:status[npsn][kib].catatan||''}));
    if(rows.length)await sbFetch('status_input_bmd',{method:'POST',headers:{'Prefer':'resolution=merge-duplicates'},body:JSON.stringify(rows)});
  }else if(npsnList.length){
    await sbFetch('status_input_bmd?npsn=in.('+npsnList.map(encodeURIComponent).join(',')+')&kib=eq.'+k,{method:'DELETE'});
  }
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function showTab(t){
  document.getElementById('view-progress').hidden=t!=='progress';
  document.getElementById('view-form').hidden=t!=='form';
  document.getElementById('tab-progress').classList.toggle('active',t==='progress');
  document.getElementById('tab-form').classList.toggle('active',t==='form');
}
function setFilter(f,el){filter=f;document.querySelectorAll('.filter').forEach(b=>b.classList.toggle('active',b===el));render()}
function toggleKec(k){openKec.has(k)?openKec.delete(k):openKec.add(k);render()}
async function tandai(npsn,kib,sudah){
  status[npsn]=status[npsn]||{};
  if(sudah){status[npsn][kib]={sudah:true,waktu:new Date().toISOString(),penginput:'',catatan:''}}
  else{delete status[npsn][kib]}
  if(!status[npsn].kibB&&!status[npsn].kibE)delete status[npsn];
  render();
  try{await simpanSatu(npsn,kib);if(SINKRON)syncMsg('Status tersinkron untuk semua pengguna.')}catch(e){syncMsg('Gagal menyimpan ke database. Coba lagi.');await muatStatus()}
}
function stKib(s,kib){return status[s.npsn]&&status[s.npsn][kib]}
async function tandaiSemua(kec,kib,sudah){
  DATA_SEKOLAH.filter(s=>s.kecamatan===kec).forEach(s=>{
    status[s.npsn]=status[s.npsn]||{};
    if(sudah){if(!status[s.npsn][kib])status[s.npsn][kib]={sudah:true,waktu:new Date().toISOString(),penginput:'',catatan:''}}
    else{delete status[s.npsn][kib]}
    if(!status[s.npsn].kibB&&!status[s.npsn].kibE)delete status[s.npsn];
  });
  render();
  try{await simpanBanyak(DATA_SEKOLAH.filter(s=>s.kecamatan===kec).map(s=>s.npsn),kib,sudah);if(SINKRON)syncMsg('Status tersinkron untuk semua pengguna.')}catch(e){syncMsg('Gagal menyimpan ke database. Coba lagi.');await muatStatus()}
}
function fmtWaktu(iso){if(!iso)return'';const d=new Date(iso);return d.toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})+', '+d.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})}
function render(){
  const total=DATA_SEKOLAH.length;
  const doneB=DATA_SEKOLAH.filter(s=>stKib(s,'kibB')).length;const doneE=DATA_SEKOLAH.filter(s=>stKib(s,'kibE')).length;const done=doneB+doneE;const totalKib=total*2;
  const pct=totalKib?Math.round(done/totalKib*100):0;
  document.getElementById('progress-text').textContent='KIB B: '+doneB.toLocaleString('id-ID')+'/'+total.toLocaleString('id-ID')+' · KIB E: '+doneE.toLocaleString('id-ID')+'/'+total.toLocaleString('id-ID')+' sekolah sudah input ('+pct+'%)';
  document.getElementById('progress-fill').style.width=pct+'%';
  document.querySelector('[data-f=semua]').textContent='Semua ('+total.toLocaleString('id-ID')+')';
  document.querySelector('[data-f=sudah]').textContent='KIB B Sudah ('+doneB.toLocaleString('id-ID')+')';document.querySelector('[data-f=sudahE]').textContent='KIB E Sudah ('+doneE.toLocaleString('id-ID')+')';
  document.querySelector('[data-f=belum]').textContent='Belum Lengkap ('+DATA_SEKOLAH.filter(s=>!(stKib(s,'kibB')&&stKib(s,'kibE'))).length.toLocaleString('id-ID')+')';
  const q=(document.getElementById('search').value||'').toLowerCase();
  const byKec={};
  DATA_SEKOLAH.forEach(s=>{(byKec[s.kecamatan]=byKec[s.kecamatan]||[]).push(s)});
  let html='';
  Object.keys(byKec).sort().forEach(kec=>{
    const all=byKec[kec];
    const dB=all.filter(s=>stKib(s,'kibB')).length;const dE=all.filter(s=>stKib(s,'kibE')).length;const d=dB+dE;
    const rows=all.filter(s=>{
      if(filter==='sudah'&&!stKib(s,'kibB'))return false;
      if(filter==='sudahE'&&!stKib(s,'kibE'))return false;
      if(filter==='belum'&&(stKib(s,'kibB')&&stKib(s,'kibE')))return false;
      if(q&&!(s.nama.toLowerCase().includes(q)||s.kecamatan.toLowerCase().includes(q)||s.npsn.includes(q)))return false;
      return true;
    });
    if(!rows.length)return;
    const isOpen=openKec.has(kec)||!!q;
    const badge=d===all.length*2?'<span class="badge sudah">Selesai</span>':(d>0?'<span class="badge sebagian">Sebagian</span>':'<span class="badge belum">Belum Input</span>');
    html+='<div class="kec"><div class="kec-head" onclick="toggleKec(\''+esc(kec)+'\')"><b>'+esc(kec)+'</b>'
      +'<span class="mini-bar"><span class="mini-fill" style="display:block;width:'+Math.round(d/(all.length*2)*100)+'%"></span></span>'
      +'<span class="kec-prog">B '+dB+'/'+all.length+' · E '+dE+'/'+all.length+'</span>'+badge+'<span>'+(isOpen?'▾':'▸')+'</span></div>';
    if(isOpen){
      html+='<div class="kec-actions"><button onclick="tandaiSemua(\''+esc(kec)+'\',\'kibB\',true)">Tandai Semua KIB B</button>'
        +'<button onclick="tandaiSemua(\''+esc(kec)+'\',\'kibE\',true)">Tandai Semua KIB E</button>'
        +'<button onclick="tandaiSemua(\''+esc(kec)+'\',\'kibB\',false);tandaiSemua(\''+esc(kec)+'\',\'kibE\',false)">Reset Kecamatan Ini</button></div>';
      rows.forEach(s=>{
        const b=stKib(s,'kibB'),e=stKib(s,'kibE');
        const info=x=>x&&x.waktu?' · '+fmtWaktu(x.waktu)+(x.penginput?' · oleh '+esc(x.penginput):''):'';
        html+='<div class="sekolah"><div class="info">'+esc(s.nama)+'<small>NPSN '+esc(s.npsn)+'</small>'
          +'<small>KIB B: '+(b?'Sudah Input'+info(b):'Belum Input')+'</small>'
          +'<small>KIB E: '+(e?'Sudah Input'+info(e):'Belum Input')+'</small></div>'
          +(b?'<span class="badge sudah">KIB B Sudah</span><button class="btn-belum" onclick="tandai(\''+s.npsn+'\',\'kibB\',false)">Batal B</button>'
             :'<span class="badge belum">KIB B Belum</span><button class="btn-sudah" onclick="tandai(\''+s.npsn+'\',\'kibB\',true)">Tandai B</button>')
          +(e?'<span class="badge sudah">KIB E Sudah</span><button class="btn-belum" onclick="tandai(\''+s.npsn+'\',\'kibE\',false)">Batal E</button>'
             :'<span class="badge belum">KIB E Belum</span><button class="btn-sudah" onclick="tandai(\''+s.npsn+'\',\'kibE\',true)">Tandai E</button>')
          +'</div>';
      });
    }
    html+='</div>';
  });
  document.getElementById('list').innerHTML=html||'<div class="card">Tidak ada sekolah yang cocok.</div>';
}
function fillKecamatan(){
  const sel=document.getElementById('f-kecamatan');
  [...new Set(DATA_SEKOLAH.map(s=>s.kecamatan))].sort().forEach(k=>{
    const o=document.createElement('option');o.value=k;o.textContent=k;sel.appendChild(o);
  });
}
function fillSekolah(){
  const kec=document.getElementById('f-kecamatan').value;
  const sel=document.getElementById('f-sekolah');
  sel.innerHTML='<option value="">— Pilih Sekolah —</option>';
  DATA_SEKOLAH.filter(s=>s.kecamatan===kec).forEach(s=>{
    const o=document.createElement('option');o.value=s.npsn;
    o.textContent=s.nama+' ('+s.npsn+') — B:'+(stKib(s,'kibB')?'sudah':'belum')+' E:'+(stKib(s,'kibE')?'sudah':'belum');
    sel.appendChild(o);
  });
}
document.getElementById('form-isi').addEventListener('submit',async e=>{
  e.preventDefault();
  const npsn=document.getElementById('f-sekolah').value;
  const nama=document.getElementById('f-nama').value.trim();
  const catatan=document.getElementById('f-catatan').value.trim();
  if(!npsn||!nama)return;
  const kib=document.getElementById('f-kib').value;
  status[npsn]=status[npsn]||{};
  status[npsn][kib]={sudah:true,waktu:new Date().toISOString(),penginput:nama,catatan:catatan};
  render();fillSekolah();
  try{await simpanSatu(npsn,kib)}catch(err){document.getElementById('form-msg').textContent='Gagal menyimpan ke database. Coba lagi.';await muatStatus();fillSekolah();return}
  const s=DATA_SEKOLAH.find(x=>x.npsn===npsn);
  document.getElementById('form-msg').textContent='Tersimpan: '+(s?s.nama:npsn)+' '+(kib==='kibB'?'KIB B':'KIB E')+' ditandai Sudah Input.';
});
function downloadCSV(){
  const lines=[['Kecamatan','Nama Sekolah','NPSN','Status KIB B','Status KIB E','Waktu KIB B','Penginput KIB B','Waktu KIB E','Penginput KIB E'].join(';')];
  DATA_SEKOLAH.forEach(s=>{
    const b=stKib(s,'kibB'),e=stKib(s,'kibE');
    lines.push([s.kecamatan,s.nama,s.npsn,b?'Sudah Input':'Belum Input',e?'Sudah Input':'Belum Input',b?fmtWaktu(b.waktu):'',b?b.penginput||'':'',e?fmtWaktu(e.waktu):'',e?e.penginput||'':'']
      .map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';'));
  });
  const blob=new Blob(['\ufeff'+lines.join('\n')],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='rekap-pendataan-input-bmd.csv';a.click();URL.revokeObjectURL(a.href);
}
fillKecamatan();
render();
muatStatus();
if(SINKRON)setInterval(muatStatus,15000);
