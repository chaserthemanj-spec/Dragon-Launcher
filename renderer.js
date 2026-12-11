const pages=[...document.querySelectorAll('.page')];
function go(page){pages.forEach(p=>p.classList.toggle('hidden',p.id!==page));document.querySelectorAll('.nav').forEach(b=>b.classList.toggle('active',b.dataset.page===page));const titles={home:'The winter starts here.',mods:'Explore Modrinth mods.',shop:'The Dragon Shop.',friends:'Your crew.',locker:'Your locker.',settings:'Launcher settings.'};document.getElementById('pageTitle').textContent=titles[page]||'Dragon Launcher';}
document.querySelectorAll('.nav').forEach(b=>b.addEventListener('click',()=>go(b.dataset.page)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
const searchInput=document.getElementById('modSearch'),results=document.getElementById('modResults'),status=document.getElementById('modStatus');
async function searchMods(){const q=searchInput.value.trim();if(!q){status.textContent='Type a mod name to search Modrinth.';return;}const loader=document.getElementById('modLoader').value,version=document.getElementById('modVersion').value;status.textContent='Searching Modrinth…';results.replaceChildren();try{const facets=JSON.stringify([[`versions:${version}`],[`categories:${loader}`]]);const url=`https://api.modrinth.com/v2/search?query=${encodeURIComponent(q)}&facets=${encodeURIComponent(facets)}&limit=18&index=relevance`;const response=await fetch(url);if(!response.ok)throw new Error(`Modrinth returned ${response.status}`);const data=await response.json();status.textContent=`Found ${data.hits.length} projects on Modrinth.`;if(!data.hits.length){status.textContent='No matching projects found. Try another search or version.';return;}for(const mod of data.hits){const card=document.createElement('article');card.className='mod-card';const name=document.createElement('h3');name.textContent=mod.title;const desc=document.createElement('p');desc.textContent=mod.description;const link=document.createElement('a');link.href=mod.project_url;link.target='_blank';link.rel='noreferrer';link.textContent=`MODRINTH PAGE ↗ · ${Number(mod.downloads).toLocaleString()} downloads`;const install=document.createElement('button');install.className='primary install-btn';install.textContent='INSTALL MOD';install.addEventListener('click',async()=>{install.disabled=true;install.textContent='INSTALLING…';try{const result=await window.dragon.installMod(mod.project_id,loader,version);install.textContent='INSTALLED ✓';status.textContent=`Installed ${result.filename} to your Minecraft mods folder.`;}catch(error){install.disabled=false;install.textContent='INSTALL MOD';status.textContent=error.message;}});card.append(name,desc,link,install);results.append(card);}}catch(e){status.textContent=`Could not reach Modrinth: ${e.message}. Check your internet connection.`;}}
document.getElementById('searchBtn').addEventListener('click',searchMods);searchInput.addEventListener('keydown',e=>{if(e.key==='Enter')searchMods();});

const gameVersionSelect=document.getElementById('gameVersion');
const modVersionSelect=document.getElementById('modVersion');
const profileLoaderSelect=document.getElementById('profileLoader');
const activeProfile=document.getElementById('activeGameProfile');
let allMinecraftVersions=[];
function updateProfile(){
  const version=gameVersionSelect.value||'1.21.11';
  const loader=profileLoaderSelect.value||'vanilla';
  const loaderName=loader==='vanilla'?'Vanilla':loader[0].toUpperCase()+loader.slice(1);
  activeProfile.textContent=`Minecraft Java · ${version} · ${loaderName}`;
  // Mod browser only offers versions for which the selected project can be queried.
  modVersionSelect.value=version;
}
async function loadMinecraftVersions(){
  gameVersionSelect.innerHTML='<option>Loading Mojang version list…</option>';
  try{
    allMinecraftVersions=await window.dragon.listVersions();
    const preferred=localStorage.getItem('dragon.gameVersion')||'1.21.11';
    const typeNames={release:'Release',snapshot:'Snapshot',old_beta:'Old Beta',old_alpha:'Old Alpha'};
    gameVersionSelect.replaceChildren();
    for(const v of allMinecraftVersions){
      const option=document.createElement('option');
      option.value=v.id;
      option.textContent=`${v.id} · ${typeNames[v.type]||v.type}`;
      option.dataset.type=v.type;
      gameVersionSelect.append(option);
    }
    gameVersionSelect.value=allMinecraftVersions.some(v=>v.id===preferred)?preferred:(allMinecraftVersions[0]?.id||'');
    modVersionSelect.replaceChildren();
    for(const v of allMinecraftVersions.filter(v=>v.type==='release')){
      const option=document.createElement('option');option.value=v.id;option.textContent=v.id;modVersionSelect.append(option);
    }
    if([...modVersionSelect.options].some(o=>o.value===gameVersionSelect.value))modVersionSelect.value=gameVersionSelect.value;
    updateProfile();
  }catch(error){
    gameVersionSelect.innerHTML='<option value="1.21.11">1.21.11 · Offline fallback</option>';
    status.textContent=`Could not load Mojang versions: ${error.message}. Check your connection.`;
  }
}
gameVersionSelect.addEventListener('change',()=>{localStorage.setItem('dragon.gameVersion',gameVersionSelect.value);updateProfile();});
profileLoaderSelect.addEventListener('change',updateProfile);
loadMinecraftVersions();

document.getElementById('playBtn').addEventListener('click',()=>alert('Your selected version is saved in the launcher profile. Starting Minecraft and Microsoft sign-in are not implemented yet.'));

