(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
let lang='ar';try{lang=localStorage.getItem('matudi-web-studio-lang')||'ar'}catch{}
function setLang(next){lang=next==='en'?'en':'ar';document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';$$('[data-ar][data-en]').forEach(el=>{const v=el.dataset[lang];if(v!==undefined)el.innerHTML=v});$$('.lang-toggle').forEach(b=>{b.textContent=lang==='ar'?'EN':'عربي';b.setAttribute('aria-label',lang==='ar'?'Switch to English':'التبديل إلى العربية')});const mb=$('.menu-toggle');if(mb){const ex=mb.getAttribute('aria-expanded')==='true';mb.setAttribute('aria-label',lang==='ar'?(ex?'إغلاق القائمة':'فتح القائمة'):(ex?'Close navigation':'Open navigation'))}try{localStorage.setItem('matudi-web-studio-lang',lang)}catch{}document.dispatchEvent(new Event('matudi:language'))}
$$('.lang-toggle').forEach(b=>b.addEventListener('click',()=>setLang(lang==='ar'?'en':'ar')));setLang(lang);
const menu=$('.menu-toggle'),nav=$('.main-nav');if(menu&&nav){menu.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',lang==='ar'?(open?'إغلاق القائمة':'فتح القائمة'):(open?'Close navigation':'Open navigation'));menu.textContent=open?'×':'☰'});$$('a',nav).forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');menu.textContent='☰'}))}
const phone='9647875660216',wa=(msg)=>'https://wa.me/'+phone+'?text='+encodeURIComponent(msg);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const volt=[
['Studio Headphones','سماعات ستوديو','Audio','صوت لاسلكي واضح','Wireless over-ear audio',89000,'audio'],
['Pulse Watch','ساعة Pulse','Wearables','شاشة AMOLED وتصميم يومي','AMOLED display, everyday fit',125000,'watch'],
['Arc Speaker','مكبر Arc','Audio','صوت متوازن بحجم صغير','Balanced sound, compact form',64000,'speaker'],
['Nova Phone','هاتف Nova','Phones','شاشة OLED وكاميرا متعددة','OLED display, multi-lens camera',385000,'phone'],
['Air Lite Buds','سماعات Air Lite','Audio','سماعات صغيرة لاسلكية','Compact wireless earbuds',52000,'audio'],
['Core Laptop 14','حاسوب Core 14','Computers','حاسوب محمول للاستخدام اليومي','Everyday productivity laptop',695000,'laptop'],
['ProBook 16','حاسوب ProBook 16','Computers','شاشة كبيرة وأداء متعدد المهام','Large display, multitasking',980000,'laptop'],
['GamePad X','يد تحكم GamePad','Gaming','تحكم مريح للألعاب','Comfortable gaming controller',68000,'gaming'],
['Mechanical Keys','لوحة مفاتيح ميكانيكية','Accessories','مفاتيح ميكانيكية مدمجة','Compact mechanical keyboard',95000,'gaming'],
['Charge Hub','محطة شحن','Accessories','شحن متعدد المنافذ','Multi-port charging station',42000,'accessory'],
['Fit Band','سوار Fit','Wearables','متابعة النشاط اليومي','Daily activity companion',48000,'watch'],
['Desk Soundbar','مكبر Desk','Audio','صوت مكتبي واضح','Clear desktop sound',76000,'speaker'],
['Smart Plug','قابس ذكي','Smart Home','تحكم منزلي متصل','Connected home control',28000,'accessory'],
['Webcam HD','كاميرا ويب','Accessories','كاميرا اجتماعات عالية الوضوح','HD video calls',59000,'accessory'],
['SSD Pocket 1TB','قرص SSD محمول','Accessories','تخزين سريع محمول','Portable fast storage',115000,'accessory'],
['Studio Monitor','شاشة Studio','Computers','شاشة عمل عالية الوضوح','High clarity work display',310000,'accessory']];
const saj=[
['Chicken Saj','صاج الدجاج','Saj & Wraps','دجاج متبّل وخضار وصوص البيت','Marinated chicken, greens and house sauce',8000],
['Salt Burger','برغر سولت','Burgers','لحم مشوي وجبن وبصل مكرمل','Grilled beef, cheese and caramelized onion',12000],
['Garden Salad','سلطة الحديقة','Salads','خضار موسمية وأعشاب وليمون','Seasonal greens, herbs and lemon',7000],
['House Cheesecake','تشيزكيك البيت','Desserts','قطعة يومية بلمسة فانيلا','Daily slice with vanilla',6000],
['Halloumi Saj','صاج حلوم','Saj & Wraps','جبن حلوم وخضار مشوية','Halloumi and grilled vegetables',8500],
['Spicy Chicken Wrap','راب الدجاج الحار','Saj & Wraps','دجاج حار وصلصة اللبن','Spiced chicken and yoghurt sauce',9000],
['Double Salt Burger','برغر سولت دبل','Burgers','قطعتا لحم وجبن','Double beef and cheese',16000],
['Crispy Chicken Meal','وجبة الدجاج المقرمش','Meals','دجاج مقرمش وبطاطا','Crispy chicken and fries',14000],
['Herb Fries','بطاطا بالأعشاب','Appetizers','بطاطا مع أعشاب وتوابل','Fries with herbs and seasoning',4500],
['Hummus Bowl','حمص','Appetizers','حمص ناعم وزيت زيتون','Creamy hummus and olive oil',5000],
['Seasonal Salad','سلطة موسمية','Salads','مكونات موسمية طازجة','Fresh seasonal ingredients',6500],
['Date Pudding','بودينغ التمر','Desserts','تمر وكراميل','Dates and caramel',6500],
['Iced Latte','آيس لاتيه','Drinks','قهوة وحليب بارد','Coffee and chilled milk',5500],
['Mint Lemonade','ليمون بالنعناع','Drinks','ليمون ونعناع طازج','Fresh lemon and mint',4500],
['Saj Breakfast','فطور صاج','Meals','بيض وجبن وخبز صاج','Eggs, cheese and saj bread',10000],
['Grilled Veg Saj','صاج الخضار المشوية','Saj & Wraps','خضار موسمية مشوية','Seasonal grilled vegetables',7500]];
const nor=[
['Everyday Overshirt','قميص خارجي يومي','Outerwear','قصة مريحة بطبقات خفيفة','Relaxed layered silhouette',48000,'shirt'],
['Soft Structure Tee','تيشيرت Soft Structure','T-Shirts','قطن ناعم وقصة مستقيمة','Soft cotton, straight fit',25000,'shirt'],
['Daily Form Trousers','بنطال Daily Form','Trousers','قصة واسعة بخطوط نظيفة','Relaxed fit, clean lines',56000,'trouser'],
['Essential Shirt','قميص أساسي','Shirts','قميص يومي بتفاصيل هادئة','Everyday shirt, quiet details',42000,'shirt'],
['Mono Hoodie','هودي Mono','Knitwear','طبقة مريحة بملمس ناعم','Soft-touch comfortable layer',52000,'shirt'],
['Studio Jacket','سترة Studio','Outerwear','سترة خفيفة بقصة هندسية','Light jacket, structured cut',78000,'outer'],
['Boxy Tee','تيشيرت Boxy','T-Shirts','قصة مربعة مع كتف منخفض','Boxy fit with dropped shoulder',29000,'shirt'],
['Wide Leg Pants','بنطال Wide Leg','Trousers','قصة واسعة وحركة مريحة','Wide leg, easy movement',59000,'trouser'],
['Rib Knit','قطعة محبوكة','Knitwear','نسيج محبوك ناعم','Soft rib-knit texture',46000,'shirt'],
['Minimal Cap','قبعة Minimal','Accessories','تصميم بسيط قابل للتنسيق','Minimal everyday accessory',22000,'accessory'],
['Longline Coat','معطف Longline','Outerwear','طبقات طويلة بخطوط واضحة','Long layers, defined lines',110000,'outer'],
['Heavy Cotton Tee','تيشيرت قطن ثقيل','T-Shirts','قماش قطني بوزن أعلى','Heavier-weight cotton',32000,'shirt'],
['Tailored Pants','بنطال مفصل','Trousers','تفاصيل خياطة نظيفة','Clean tailoring details',68000,'trouser'],
['Zip Knit','كنزة بسحاب','Knitwear','نسيج دافئ بسحاب أمامي','Warm knit with front zip',64000,'shirt'],
['Canvas Tote','حقيبة Canvas','Accessories','حقيبة يومية عملية','Practical everyday tote',26000,'accessory'],
['Utility Overshirt','قميص Utility','Shirts','جيوب عملية وقصة مستقيمة','Utility pockets, straight fit',51000,'shirt']];
function toolbar(container,categories,placeholder){const bar=document.createElement('div');bar.className='catalog-toolbar';const search=document.createElement('input');search.className='catalog-search';search.type='search';search.placeholder=placeholder;search.setAttribute('aria-label',placeholder);const filter=document.createElement('select');filter.className='catalog-filter';filter.setAttribute('aria-label',lang==='ar'?'تصفية حسب الفئة':'Filter by category');[['all',lang==='ar'?'كل الفئات':'All categories'],...categories.map(c=>[c,c])].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;filter.append(o)});const count=document.createElement('span');count.className='catalog-count';bar.append(search,filter,count);container.before(bar);return{search,filter,count}}
function renderCatalog(type,data){const grid=$(type==='volt'?'.product-grid':type==='nor'?'.nor-products':'.menu-list');if(!grid)return;grid.innerHTML='';grid.classList.add('catalog-grid');const cats=[...new Set(data.map(x=>x[2]))];const ui=toolbar(grid,cats,lang==='ar'?'ابحث في المجموعة…':'Search the collection…');function draw(){const q=ui.search.value.trim().toLowerCase(),cat=ui.filter.value;const items=data.filter(x=>(cat==='all'||x[2]===cat)&&x.slice(0,5).join(' ').toLowerCase().includes(q));grid.replaceChildren();if(!items.length){const e=document.createElement('p');e.className='catalog-empty';e.textContent=lang==='ar'?'لا توجد نتائج مطابقة. جرّب كلمة أو فئة أخرى.':'No matching items. Try another search or category.';grid.append(e)}items.forEach((x,i)=>{const card=document.createElement('article');card.className=type==='volt'?'product-card catalog-card':type==='nor'?'catalog-card':'catalog-card';const art=document.createElement('div');art.className='catalog-art';art.dataset.kind=x[6]||'food';const tag=document.createElement('span');tag.className='catalog-art-label';tag.textContent=type==='volt'?'VOLT / '+x[2].toUpperCase():type==='nor'?'NØR / '+x[2].toUpperCase():'SAJ & SALT / '+x[2].toUpperCase();art.append(tag);const meta=document.createElement('div');meta.className='catalog-meta';const info=document.createElement('div'),h=document.createElement('h3'),p=document.createElement('p'),price=document.createElement('b');h.textContent=lang==='ar'?x[1]:x[0];p.textContent=lang==='ar'?x[3]:x[4];price.className='catalog-price';price.textContent='IQD '+Number(x[5]).toLocaleString('en-US');info.append(h,p);meta.append(info,price);const action=document.createElement('a');action.className='catalog-action';action.href=wa((lang==='ar'?'مرحباً، أريد الاستفسار عن ':'Hello, I would like to enquire about ')+x[0]+(type==='nor'?' from NØR Studio.':type==='volt'?' from VOLT.':' من SAJ & SALT.'));action.target='_blank';action.rel='noopener noreferrer';action.textContent=lang==='ar'?'استفسر عبر واتساب ↗':'Enquire on WhatsApp ↗';card.append(art,meta,action);grid.append(card)});ui.count.textContent=items.length+' / '+data.length}ui.search.addEventListener('input',draw);ui.filter.addEventListener('change',draw);document.addEventListener('matudi:language',()=>{const selected=ui.filter.value;ui.filter.replaceChildren();[['all',lang==='ar'?'كل الفئات':'All categories'],...cats.map(c=>[c,c])].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;ui.filter.append(o)});ui.filter.value=cats.includes(selected)?selected:'all';ui.search.placeholder=lang==='ar'?'ابحث في المجموعة…':'Search the collection…';draw()});draw()}
if($('.product-grid'))renderCatalog('volt',volt);
if($('.nor-products'))renderCatalog('nor',nor);
if($('.menu-list'))renderCatalog('saj',saj);
$$('.wa-link').forEach(el=>{const message=el.dataset.message||'Hello, I would like to discuss a website.';el.href=wa(message);el.target='_blank';el.rel='noopener noreferrer'});
if($('.saj-order')){$('.saj-order').textContent=lang==='ar'?'ابدأ طلباً عبر واتساب ↗':'Start an order on WhatsApp ↗';$('.saj-order').setAttribute('href',wa(lang==='ar'?'مرحباً، أود الاستفسار عن قائمة SAJ & SALT التجريبية.':'Hello, I would like to enquire about the SAJ & SALT sample menu.'))}
})();