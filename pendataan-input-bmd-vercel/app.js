const KEY='pendataan-input-bmd-v1';
let status={};
try{status=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){status={}}
let filter='semua';
const openKec=new Set();
function save(){localStorage.setItem(KEY,JSON.stringify(status))}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function showTab(t){
  document.getElementById('view-progress').hidden=t!=='progress';
  document.getElementById('view-form').hidden=t!=='form';
  document.getElementById('tab-progress').classList.toggle('active',t==='progress');
  document.getElementById('tab-form').classList.toggle('active',t==='form');
}
function setFilter(f,el){filter=f;document.querySelectorAll('.filter').forEach(b=>b.classList.toggle('active',b===el));render()}
function toggleKec(k){openKec.has(k)?openKec.delete(k):openKec.add(k);render()}
function tandai(npsn,sudah){
  if(sudah){status[npsn]={sudah:true,waktu:new Date().toISOString(),penginput:'',catatan:''}}
  else{delete status[npsn]}
  save();render();
}
function tandaiSemua(kec,sudah){
  DATA_SEKOLAH.filter(s=>s.kecamatan===kec).forEach(s=>{
    if(sudah){if(!status[s.npsn])status[s.npsn]={sudah:true,waktu:new Date().toISOString(),penginput:'',catatan:''}}
    else{delete status[s.npsn]}
  });
  save();render();
}
function fmtWaktu(iso){if(!iso)return'';const d=new Date(iso);return d.toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})+', '+d.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})}
function render(){
  const total=DATA_SEKOLAH.length;
  const done=DATA_SEKOLAH.filter(s=>status[s.npsn]).length;
  const pct=total?Math.round(done/total*100):0;
  document.getElementById('progress-text').textContent=done.toLocaleString('id-ID')+' dari '+total.toLocaleString('id-ID')+' sekolah sudah input ('+pct+'%)';
  document.getElementById('progress-fill').style.width=pct+'%';
  document.querySelector('[data-f=semua]').textContent='Semua ('+total.toLocaleString('id-ID')+')';
  document.querySelector('[data-f=sudah]').textContent='Sudah Input ('+done.toLocaleString('id-ID')+')';
  document.querySelector('[data-f=belum]').textContent='Belum Input ('+(total-done).toLocaleString('id-ID')+')';
  const q=(document.getElementById('search').value||'').toLowerCase();
  const byKec={};
  DATA_SEKOLAH.forEach(s=>{(byKec[s.kecamatan]=byKec[s.kecamatan]||[]).push(s)});
  let html='';
  Object.keys(byKec).sort().forEach(kec=>{
    const all=byKec[kec];
    const d=all.filter(s=>status[s.npsn]).length;
    const rows=all.filter(s=>{
      const st=!!status[s.npsn];
      if(filter==='sudah'&&!st)return false;
      if(filter==='belum'&&st)return false;
      if(q&&!(s.nama.toLowerCase().includes(q)||s.kecamatan.toLowerCase().includes(q)||s.npsn.includes(q)))return false;
      return true;
    });
    if(!rows.length)return;
    const isOpen=openKec.has(kec)||!!q;
    const badge=d===all.length?'<span class="badge sudah">Selesai</span>':(d>0?'<span class="badge sebagian">Sebagian</span>':'<span class="badge belum">Belum Input</span>');
    html+='<div class="kec"><div class="kec-head" onclick="toggleKec(\''+esc(kec)+'\')"><b>'+esc(kec)+'</b>'
      +'<span class="mini-bar"><span class="mini-fill" style="display:block;width:'+Math.round(d/all.length*100)+'%"></span></span>'
      +'<span class="kec-prog">'+d+'/'+all.length+' sekolah</span>'+badge+'<span>'+(isOpen?'▾':'▸')+'</span></div>';
    if(isOpen){
      html+='<div class="kec-actions"><button onclick="tandaiSemua(\''+esc(kec)+'\',true)">Tandai Semua Sudah Input</button>'
        +'<button onclick="tandaiSemua(\''+esc(kec)+'\',false)">Reset Kecamatan Ini</button></div>';
      rows.forEach(s=>{
        const st=status[s.npsn];
        html+='<div class="sekolah"><div class="info">'+esc(s.nama)+'<small>NPSN '+esc(s.npsn)+(st&&st.waktu?' · '+fmtWaktu(st.waktu):'')+(st&&st.penginput?' · oleh '+esc(st.penginput):'')+'</small></div>'
          +(st?'<span class="badge sudah">Sudah Input</span><button class="btn-belum" onclick="tandai(\''+s.npsn+'\',false)">Batalkan</button>'
              :'<span class="badge belum">Belum Input</span><button class="btn-sudah" onclick="tandai(\''+s.npsn+'\',true)">Tandai Sudah</button>')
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
    o.textContent=s.nama+' ('+s.npsn+')'+(status[s.npsn]?' — sudah input':'');
    sel.appendChild(o);
  });
}
document.getElementById('form-isi').addEventListener('submit',e=>{
  e.preventDefault();
  const npsn=document.getElementById('f-sekolah').value;
  const nama=document.getElementById('f-nama').value.trim();
  const catatan=document.getElementById('f-catatan').value.trim();
  if(!npsn||!nama)return;
  status[npsn]={sudah:true,waktu:new Date().toISOString(),penginput:nama,catatan:catatan};
  save();render();fillSekolah();
  const s=DATA_SEKOLAH.find(x=>x.npsn===npsn);
  document.getElementById('form-msg').textContent='Tersimpan: '+(s?s.nama:npsn)+' ditandai Sudah Input.';
});
function downloadCSV(){
  const lines=[['Kecamatan','Nama Sekolah','NPSN','Status','Waktu Input','Penginput','Catatan'].join(';')];
  DATA_SEKOLAH.forEach(s=>{
    const st=status[s.npsn];
    lines.push([s.kecamatan,s.nama,s.npsn,st?'Sudah Input':'Belum Input',st?fmtWaktu(st.waktu):'',st?st.penginput||'':'',st?st.catatan||'':'']
      .map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';'));
  });
  const blob=new Blob(['\ufeff'+lines.join('\n')],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='rekap-pendataan-input-bmd.csv';a.click();URL.revokeObjectURL(a.href);
}
fillKecamatan();
render();
