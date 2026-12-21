(()=>{
'use strict';
const root = document.querySelector(".qr-tool");
const $ = id => root.querySelector("#"+id);
const dictionary={"Texto": "Text", "Wi-Fi": "Wi-Fi", "Contato": "Contact", "E-mail": "Email", "Localização": "Location", "Endereço do site": "Website address", "https://seudominio.com": "https://example.com", "Pode ser uma página, perfil ou catálogo.": "Use a page, profile or catalog.", "Seu texto": "Your text", "Escreva o conteúdo que deseja compartilhar": "Enter the content to share", "Número com DDI e DDD": "Phone number with country and area code", "Mensagem inicial (opcional)": "Initial message (optional)", "Olá! Gostaria de saber mais.": "Hello! I would like more information.", "Nome da rede": "Network name", "Minha rede Wi-Fi": "My Wi-Fi network", "Segurança": "Security", "WPA/WPA2/WPA3 (compatibilidade varia)": "WPA/WPA2/WPA3 (compatibility varies)", "Sem senha": "No password", "Senha": "Password", "Senha da rede": "Network password", "Rede oculta": "Hidden network", "Nome completo": "Full name", "Maria Silva": "Jane Smith", "Empresa (opcional)": "Company (optional)", "Minha empresa": "My company", "Telefone (opcional)": "Phone (optional)", "E-mail (opcional)": "Email (optional)", "Site (opcional)": "Website (optional)", "E-mail de destino": "Recipient email", "Assunto (opcional)": "Subject (optional)", "Solicitação de orçamento": "Request a quote", "Mensagem (opcional)": "Message (optional)", "Olá!": "Hello!", "Latitude": "Latitude", "Longitude": "Longitude", "Informe um endereço de site válido.": "Enter a valid website address.", "Informe um endereço HTTP ou HTTPS válido.": "Enter a valid HTTP or HTTPS address.", "Informe um número válido com DDI e DDD.": "Enter a valid phone number with country and area code.", "Informe um e-mail válido.": "Enter a valid email address.", "Informe a senha ou escolha uma rede sem senha.": "Enter the password or select a network without one.", "Informe coordenadas válidas. Use ponto decimal.": "Enter valid coordinates using a decimal point.", "O conteúdo é muito longo para um único QR Code. Reduza o texto.": "Too much content for a single QR Code. Shorten the text.", "O conteúdo é muito longo para a correção de erros selecionada. Reduza o texto ou use uma correção menor.": "Content is too long for the selected error correction. Shorten it or select a lower level.", "Escolha uma cor de código mais escura e um fundo claro para garantir contraste.": "Choose a darker code color and a light background for contrast.", "Código pronto. Recomendamos aumentar o contraste.": "Code ready. We recommend increasing contrast.", "Código pronto para baixar. Teste com a câmera antes de usar.": "Code ready to download. Test it with your camera before use.", "QR estático | sem validade": "Static QR | no expiration", " módulos | estático": " modules | static"};
const t=v=>root.dataset.english==="true"?(dictionary[v]??v):v;
const icons = {
 link:'<path d="M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2M14 11a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2"/>',
 text:'<path d="M4 5h16M4 11h16M4 17h10"/>',
 whatsapp:'<path d="M20 11a8 8 0 0 1-12 7l-5 2 1-5A8 8 0 1 1 20 11Z"/><path d="m9 7 1 3-1 1c1 2 2 3 4 4l1-1 3 1"/>',
 wifi:'<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="20" r=".8"/>',
 contact:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M5 16a4 4 0 0 1 8 0m2-7h3m-3 4h3"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 sms:'<path d="M4 4h16v13H9l-5 4V4Z"/><path d="M8 9h8m-8 4h6"/>',
 geo:'<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>'
};
const field=(id,label,placeholder='',type='text',hint='')=>({id,label,placeholder,type,hint});
const types={
 link:{label:'Link',fields:[field('url',t("Endereço do site"),t("https://seudominio.com"),'url',t("Pode ser uma página, perfil ou catálogo."))]},
 text:{label:t("Texto"),fields:[field('text',t("Seu texto"),t("Escreva o conteúdo que deseja compartilhar"),'textarea')]},
 whatsapp:{label:'WhatsApp',fields:[field('phone',t("Número com DDI e DDD"),'55 17 99999-9999','tel'),field('message',t("Mensagem inicial (opcional)"),t("Olá! Gostaria de saber mais."),'textarea')]},
 wifi:{label:t("Wi-Fi"),fields:[field('ssid',t("Nome da rede"),t("Minha rede Wi-Fi")),{id:'security',label:t("Segurança"),type:'select',options:[['WPA',t("WPA/WPA2/WPA3 (compatibilidade varia)")],['WEP','WEP'],['nopass',t("Sem senha")]]},field('password',t("Senha"),t("Senha da rede"),'password'),{id:'hidden',label:t("Rede oculta"),type:'checkbox'}]},
 contact:{label:t("Contato"),fields:[field('name',t("Nome completo"),t("Maria Silva")),field('company',t("Empresa (opcional)"),t("Minha empresa")),field('phone',t("Telefone (opcional)"),'+55 17 99999-9999','tel'),field('email',t("E-mail (opcional)"),'contato@empresa.com','email'),field('url',t("Site (opcional)"),'https://empresa.com','url')]},
 mail:{label:t("E-mail"),fields:[field('email',t("E-mail de destino"),'contato@empresa.com','email'),field('subject',t("Assunto (opcional)"),t("Solicitação de orçamento")),field('message',t("Mensagem (opcional)"),t("Olá!"),'textarea')]},
 sms:{label:'SMS',fields:[field('phone',t("Número com DDI e DDD"),'+55 17 99999-9999','tel'),field('message',t("Mensagem (opcional)"),t("Olá!"),'textarea')]},
 geo:{label:t("Localização"),fields:[field('lat',t("Latitude"),'-20.8113'),field('lng',t("Longitude"),'-49.3758')]}
};
let active='link', current=null, timer, values={};
const trim=v=>String(v??'').trim();
const wifiEscape=v=>String(v??'').replace(/[\\;,":]/g,'\\$&');
const cardEscape=v=>String(v??'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,'\\$&');
const urlOf=v=>{let s=trim(v);if(!s)return '';if(!/^[a-z][a-z\d+.-]*:\/\//i.test(s))s='https://'+s;let u;try{u=new URL(s)}catch{throw Error(t("Informe um endereço de site válido."))}if(!['http:','https:'].includes(u.protocol)||!u.hostname.includes('.')||u.username||u.password)throw Error(t("Informe um endereço HTTP ou HTTPS válido."));return u.href;};
const phoneOf=v=>{const p=trim(v).replace(/[\s()\-.+]/g,'');if(!/^\d{8,15}$/.test(p))throw Error(t("Informe um número válido com DDI e DDD."));return p;};
const emailOf=v=>{const e=trim(v);if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))throw Error(t("Informe um e-mail válido."));return e;};
function payload(type,v){
 switch(type){
 case 'link':return urlOf(v.url);
 case 'text':return trim(v.text)?v.text:'';
 case 'whatsapp':return trim(v.phone)?'https://wa.me/'+phoneOf(v.phone)+(trim(v.message)?'?text='+encodeURIComponent(v.message):''):'';
 case 'wifi':if(!trim(v.ssid))return '';if(v.security!=='nopass'&&!v.password)throw Error(t("Informe a senha ou escolha uma rede sem senha."));return 'WIFI:T:'+v.security+';S:'+wifiEscape(v.ssid)+';'+(v.security!=='nopass'?'P:'+wifiEscape(v.password)+';':'')+'H:'+(v.hidden?'true':'false')+';;';
 case 'contact':if(!trim(v.name))return '';return ['BEGIN:VCARD','VERSION:3.0','FN:'+cardEscape(v.name),'N:'+cardEscape(v.name)+';;;;',trim(v.company)?'ORG:'+cardEscape(v.company):'',trim(v.phone)?'TEL;TYPE=CELL:+'+phoneOf(v.phone):'',trim(v.email)?'EMAIL:'+emailOf(v.email):'',trim(v.url)?'URL:'+urlOf(v.url):'','END:VCARD'].filter(Boolean).join('\r\n');
 case 'mail':return trim(v.email)?'mailto:'+emailOf(v.email)+'?subject='+encodeURIComponent(v.subject??'')+'&body='+encodeURIComponent(v.message??''):'';
 case 'sms':return trim(v.phone)?'SMSTO:+'+phoneOf(v.phone)+':'+(v.message??''):'';
 case 'geo':if(!trim(v.lat)||!trim(v.lng))return '';const lat=Number(v.lat),lng=Number(v.lng);if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)throw Error(t("Informe coordenadas válidas. Use ponto decimal."));return 'geo:'+lat+','+lng;
 }
}
function makeQR(data,ecc){
 const bytes=new TextEncoder().encode(data);if(bytes.length>2953)throw Error(t("O conteúdo é muito longo para um único QR Code. Reduza o texto."));
 const q=new QREngine(-1,QRLevels[ecc]);q.addData(Array.from(bytes,b=>String.fromCharCode(b)).join(''));try{q.make()}catch(e){throw Error(t("O conteúdo é muito longo para a correção de erros selecionada. Reduza o texto ou use uma correção menor."))}return q;
}
function draw(q,canvas,size,fg,bg){const n=q.getModuleCount(),m=Math.max(1,Math.floor(size/(n+8))),w=(n+8)*m;canvas.width=canvas.height=w;const c=canvas.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,w,w);c.fillStyle=fg;for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))c.fillRect((x+4)*m,(y+4)*m,m,m);return w}
function svgOf(q,fg,bg){const n=q.getModuleCount(),w=n+8;let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+='M'+(x+4)+' '+(y+4)+'h1v1h-1z';return '<svg xmlns="http://www.w3.org/2000/svg" width="'+(w*10)+'" height="'+(w*10)+'" viewBox="0 0 '+w+' '+w+'" shape-rendering="crispEdges"><rect width="'+w+'" height="'+w+'" fill="'+bg+'"/><path d="'+d+'" fill="'+fg+'"/></svg>'}
function luminance(hex){let c=hex.match(/\w\w/g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function unavailable(message='',err=false){current=null;$('qr').hidden=true;$('placeholder').hidden=false;$('png').disabled=$('svg').disabled=true;$('status').textContent=message;$('status').className='status'+(err?' error':'');$('format').textContent='QR estático  | sem validade'}
function update(){clearTimeout(timer);$('fgHex').textContent=$('fg').value.toUpperCase();$('bgHex').textContent=$('bg').value.toUpperCase();try{const data=payload(active,values[active]);if(!data){unavailable();return}const fg=$('fg').value,bg=$('bg').value;const contrast=(luminance(bg)+.05)/(luminance(fg)+.05);if(contrast<3)throw Error(t("Escolha uma cor de código mais escura e um fundo claro para garantir contraste."));const q=makeQR(data,$('ecc').value);current={q,fg,bg};draw(q,$('qr'),250,fg,bg);$('qr').hidden=false;$('placeholder').hidden=true;$('png').disabled=$('svg').disabled=false;$('status').textContent=contrast<4.5?t("Código pronto. Recomendamos aumentar o contraste."):t("Código pronto para baixar. Teste com a câmera antes de usar.");$('status').className='status';$('format').textContent=q.getModuleCount()+' × '+q.getModuleCount()+' módulos  | estático';}catch(e){unavailable(e.message,true)}}
function schedule(){clearTimeout(timer);timer=setTimeout(update,140);current=null;$('png').disabled=$('svg').disabled=true}
function defaults(type){return Object.fromEntries(types[type].fields.map(f=>[f.id,f.type==='select'?f.options[0][0]:f.type==='checkbox'?false:'']))}
function selectType(type){active=type;values[type]??=defaults(type);root.querySelectorAll('.type').forEach(el=>{el.classList.toggle('active',el.dataset.type===type);el.setAttribute('aria-pressed',String(el.dataset.type===type))});$('fields').replaceChildren();for(const f of types[type].fields){const wrap=document.createElement('div');wrap.className='field';wrap.dataset.field=f.id;const label=document.createElement('label');label.htmlFor='f-'+f.id;label.textContent=f.label;const el=document.createElement(f.type==='textarea'?'textarea':f.type==='select'?'select':'input');el.id=label.htmlFor;if(f.type==='select'){for(const [v,l] of f.options){const option=document.createElement('option');option.value=v;option.textContent=l;el.append(option)}}else if(f.type!=='textarea'){el.type=f.type;}if(f.placeholder)el.placeholder=f.placeholder;if(f.type==='checkbox'){el.checked=values[type][f.id];label.className='checkbox';label.prepend(el);wrap.append(label)}else{el.value=values[type][f.id];wrap.append(label,el)}if(f.hint){const hint=document.createElement('p');hint.className='hint';hint.textContent=f.hint;wrap.append(hint)}el.addEventListener('input',()=>{values[type][f.id]=f.type==='checkbox'?el.checked:el.value;if(type==='wifi'&&f.id==='security')setWifi();schedule()});$('fields').append(wrap)}setWifi();update()}
function setWifi(){if(active==='wifi')root.querySelector('[data-field="password"]').hidden=values.wifi.security==='nopass'}
function download(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}
$('png').onclick=()=>{if(!current)return;const c=document.createElement('canvas');draw(current.q,c,Number($('size').value),current.fg,current.bg);c.toBlob(b=>{if(b)download(b,'avila-qrcode-'+active+'.png')},'image/png')};
$('svg').onclick=()=>{if(current)download(new Blob([svgOf(current.q,current.fg,current.bg)],{type:'image/svg+xml'}),'avila-qrcode-'+active+'.svg')};
for(const [type,config] of Object.entries(types)){const b=document.createElement('button');b.type='button';b.className='type';b.dataset.type=type;b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[type]+'</svg>'+config.label;b.onclick=()=>selectType(type);$('types').append(b)}
for(const id of ['fg','bg','ecc'])$(id).addEventListener('input',schedule);
$('reset').onclick=()=>{values={};$('fg').value='#0a2540';$('bg').value='#ffffff';$('ecc').value='M';$('size').value='1024';selectType('link')};
selectType('link');

})();
