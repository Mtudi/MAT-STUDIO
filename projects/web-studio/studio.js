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
function toolbar(container,categories,placeholder){const catArabic={'Saj & Wraps':'صاج وراب','Burgers':'برغر','Meals':'وجبات','Appetizers':'مقبلات','Salads':'سلطات','Desserts':'حلويات','Drinks':'مشروبات','Phones':'هواتف','Audio':'صوتيات','Wearables':'أجهزة قابلة للارتداء','Computers':'حواسيب','Gaming':'ألعاب','Accessories':'إكسسوارات','Smart Home':'منزل ذكي','Outerwear':'ملابس خارجية','T-Shirts':'تيشيرتات','Trousers':'بناطيل','Shirts':'قمصان','Knitwear':'ملابس محبوكة'};const bar=document.createElement('div');bar.className='catalog-toolbar';const search=document.createElement('input');search.className='catalog-search';search.type='search';search.placeholder=placeholder;search.setAttribute('aria-label',placeholder);const filter=document.createElement('select');filter.className='catalog-filter';filter.setAttribute('aria-label',lang==='ar'?'تصفية حسب الفئة':'Filter by category');[['all',lang==='ar'?'كل الفئات':'All categories'],...categories.map(c=>[c,lang==='ar'?(catArabic[c]||c):c])].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;filter.append(o)});const count=document.createElement('span');count.className='catalog-count';bar.append(search,filter,count);container.before(bar);return{search,filter,count}}
function renderCatalog(type,data){
const grid=$(type==='volt'?'.product-grid':type==='nor'?'.nor-products':'.menu-list');if(!grid)return;
grid.replaceChildren();grid.classList.add('catalog-grid');
const cats=[...new Set(data.map(x=>x[2]))],ui=toolbar(grid,cats,lang==='ar'?'ابحث في المجموعة…':'Search the collection…');
const labels={'Saj & Wraps':'صاج وراب','Burgers':'برغر','Meals':'وجبات','Appetizers':'مقبلات','Salads':'سلطات','Desserts':'حلويات','Drinks':'مشروبات','Phones':'هواتف','Audio':'صوتيات','Wearables':'أجهزة قابلة للارتداء','Computers':'حواسيب','Gaming':'ألعاب','Accessories':'إكسسوارات','Smart Home':'منزل ذكي','Outerwear':'ملابس خارجية','T-Shirts':'تيشيرتات','Trousers':'بناطيل','Shirts':'قمصان','Knitwear':'ملابس محبوكة'};
const dialog=document.createElement('dialog');dialog.className='catalog-dialog';const dialogBody=document.createElement('div');dialogBody.className='catalog-dialog-body';dialog.append(dialogBody);document.body.append(dialog);
let cart=[];
function closeDialog(){if(dialog.open){if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open')}else dialog.removeAttribute('open')}
function showDialog(item){
dialogBody.replaceChildren();
const head=document.createElement('div');head.className='catalog-dialog-head';
const title=document.createElement('h2');title.id='catalog-dialog-title';title.textContent=lang==='ar'?item[1]:item[0];dialog.setAttribute('aria-labelledby',title.id);
const close=document.createElement('button');close.type='button';close.className='catalog-dialog-close';close.textContent='×';close.setAttribute('aria-label',lang==='ar'?'إغلاق':'Close');close.addEventListener('click',closeDialog);head.append(title,close);
const desc=document.createElement('p');desc.className='catalog-dialog-description';desc.textContent=lang==='ar'?item[3]:item[4];
const price=document.createElement('strong');price.className='catalog-dialog-price';price.textContent='IQD '+Number(item[5]).toLocaleString('en-US');
dialogBody.append(head,desc,price);
if(type==='nor'){
const sizeLabel=document.createElement('label');sizeLabel.textContent=lang==='ar'?'المقاس (اختيار توضيحي)':'Size (illustrative selection)';
const size=document.createElement('select');size.className='catalog-option';['S','M','L','XL'].forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;size.append(o)});sizeLabel.append(size);
const colorLabel=document.createElement('label');colorLabel.textContent=lang==='ar'?'اللون (اختيار توضيحي)':'Color (illustrative selection)';
const color=document.createElement('select');color.className='catalog-option';
[['Black','أسود'],['Bone','عاجي'],['Grey','رمادي']].forEach(v=>{const o=document.createElement('option');o.value=v[0];o.textContent=lang==='ar'?v[1]:v[0];color.append(o)});colorLabel.append(color);
const note=document.createElement('p');note.className='catalog-demo-note';note.textContent=lang==='ar'?'المقاسات والألوان للعرض فقط وليست تأكيداً للمخزون أو التوفر.':'Sizes and colors are illustrative and do not confirm stock or availability.';
const link=document.createElement('a');link.className='catalog-dialog-cta';link.target='_blank';link.rel='noopener noreferrer';link.textContent=lang==='ar'?'استفسر عن القطعة ↗':'Enquire about this piece ↗';
link.href=wa((lang==='ar'?'مرحباً، أستفسر عن ':'Hello, I would like to enquire about ')+item[0]+'. Size: '+size.value+'. Color: '+color.value+'.');
size.addEventListener('change',()=>link.href=wa((lang==='ar'?'مرحباً، أستفسر عن ':'Hello, I would like to enquire about ')+item[0]+'. Size: '+size.value+'. Color: '+color.value+'.'));
color.addEventListener('change',()=>link.href=wa((lang==='ar'?'مرحباً، أستفسر عن ':'Hello, I would like to enquire about ')+item[0]+'. Size: '+size.value+'. Color: '+color.value+'.'));
dialogBody.append(sizeLabel,colorLabel,note,link);
}else if(type==='saj'){
const add=document.createElement('button');add.type='button';add.className='catalog-dialog-cta';add.textContent=lang==='ar'?'أضف إلى الطلب':'Add to order';add.addEventListener('click',()=>{addToCart(item);closeDialog()});dialogBody.append(add);
}else{
const link=document.createElement('a');link.className='catalog-dialog-cta';link.target='_blank';link.rel='noopener noreferrer';link.href=wa((lang==='ar'?'مرحباً، أريد الاستفسار عن ':'Hello, I would like to enquire about ')+item[0]+' from VOLT.');link.textContent=lang==='ar'?'استفسر عبر واتساب ↗':'Enquire on WhatsApp ↗';dialogBody.append(link);
}
if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
}
function addToCart(item){const found=cart.find(v=>v.item[0]===item[0]);if(found)found.qty++;else cart.push({item:item,qty:1});renderCart()}
let cartSection=null;
function renderCart(){
if(type!=='saj')return;
if(!cartSection){cartSection=document.createElement('section');cartSection.className='saj-cart';cartSection.setAttribute('aria-labelledby','saj-cart-title');grid.after(cartSection)}
cartSection.replaceChildren();
const heading=document.createElement('h2');heading.id='saj-cart-title';heading.textContent=lang==='ar'?'طلبك':'Your order';
const list=document.createElement('div');list.className='saj-cart-list';
if(!cart.length){const empty=document.createElement('p');empty.className='saj-cart-empty';empty.textContent=lang==='ar'?'لم تضف أي صنف بعد. اختر ما ترغب به من القائمة.':'Your order is empty. Add an item from the menu.';list.append(empty)}
let total=0;
cart.forEach((entry,index)=>{total+=Number(entry.item[5])*entry.qty;const row=document.createElement('div');row.className='saj-cart-row';
const name=document.createElement('span');name.textContent=(lang==='ar'?entry.item[1]:entry.item[0])+' × '+entry.qty;
const subtotal=document.createElement('b');subtotal.textContent='IQD '+(Number(entry.item[5])*entry.qty).toLocaleString('en-US');
const controls=document.createElement('div');controls.className='saj-cart-controls';
[['−','decrease'],['+','increase'],[lang==='ar'?'حذف':'Remove','remove']].forEach(([label,action])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-label',action==='increase'?(lang==='ar'?'زيادة الكمية':'Increase quantity'):action==='decrease'?(lang==='ar'?'تقليل الكمية':'Decrease quantity'):(lang==='ar'?'حذف الصنف':'Remove item'));b.addEventListener('click',()=>{if(action==='increase')entry.qty++;if(action==='decrease')entry.qty--;if(action==='remove'||entry.qty<=0)cart.splice(index,1);renderCart()});controls.append(b)});
row.append(name,subtotal,controls);list.append(row)});
const footer=document.createElement('div');footer.className='saj-cart-footer';
const totalLabel=document.createElement('strong');totalLabel.textContent=(lang==='ar'?'المجموع التقديري: ':'Estimated total: ')+'IQD '+total.toLocaleString('en-US');
const checkout=document.createElement('a');checkout.className='catalog-dialog-cta';checkout.textContent=lang==='ar'?'إرسال الطلب عبر واتساب ↗':'Send order via WhatsApp ↗';checkout.target='_blank';checkout.rel='noopener noreferrer';
const lines=cart.map(v=>(lang==='ar'?v.item[1]:v.item[0])+' × '+v.qty+' = IQD '+(Number(v.item[5])*v.qty).toLocaleString('en-US'));
if(cart.length){checkout.href=wa((lang==='ar'?'مرحباً، أود طلب:\n':'Hello, I would like to order:\n')+lines.join('\n')+'\n'+(lang==='ar'?'المجموع التقديري: ':'Estimated total: ')+'IQD '+total.toLocaleString('en-US')+'\n'+(lang==='ar'?'هذه قائمة تجريبية؛ يرجى تأكيد التفاصيل والأسعار.':'This is a sample menu; please confirm details and prices.'));}else{checkout.removeAttribute('href');checkout.tabIndex=-1;checkout.classList.add('is-disabled');}
checkout.setAttribute('aria-disabled',String(!cart.length));
footer.append(totalLabel,checkout);cartSection.append(heading,list,footer);
}
function draw(){
const q=ui.search.value.trim().toLowerCase(),cat=ui.filter.value;
const items=data.filter(x=>(cat==='all'||x[2]===cat)&&x.slice(0,5).join(' ').toLowerCase().includes(q));
grid.replaceChildren();
if(!items.length){const empty=document.createElement('p');empty.className='catalog-empty';empty.textContent=lang==='ar'?'لا توجد نتائج مطابقة. جرّب كلمة أو فئة أخرى.':'No matching items. Try another search or category.';grid.append(empty)}
items.forEach(item=>{
const card=document.createElement('article');card.className=type==='volt'?'product-card catalog-card':'catalog-card';
const art=document.createElement('div');art.className='catalog-art';art.dataset.kind=item[6]||'food';
const photoSets={
volt:{
audio:'https://images.unsplash.com/photo-1641563786213-185d68345426?auto=format&fit=crop&w=1000&q=80',
phone:'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1000&q=80',
laptop:'https://images.unsplash.com/photo-1640551497504-ec05b9e50b50?auto=format&fit=crop&w=1000&q=80',
watch:'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1000&q=80',
speaker:'https://images.unsplash.com/photo-1641563786213-185d68345426?auto=format&fit=crop&w=1000&q=80',
gaming:'https://images.unsplash.com/photo-1640551497504-ec05b9e50b50?auto=format&fit=crop&w=1000&q=80',
accessory:'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1000&q=80'
},
saj:{
'Saj & Wraps':'https://images.unsplash.com/photo-1763647818263-62a9256f097c?auto=format&fit=crop&w=1000&q=80',
Burgers:'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1000&q=80',
Meals:'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1000&q=80',
Appetizers:'https://images.unsplash.com/photo-1697126248475-a537cc5cce28?auto=format&fit=crop&w=1000&q=80',
Salads:'https://images.unsplash.com/photo-1697126248475-a537cc5cce28?auto=format&fit=crop&w=1000&q=80',
Desserts:'https://images.unsplash.com/photo-1697126248475-a537cc5cce28?auto=format&fit=crop&w=1000&q=80',
Drinks:'https://images.unsplash.com/photo-1697126248475-a537cc5cce28?auto=format&fit=crop&w=1000&q=80'
},
nor:{
Outerwear:'https://images.unsplash.com/photo-1771072426459-1ab467cd80f0?auto=format&fit=crop&w=1000&q=80',
'T-Shirts':'https://images.unsplash.com/photo-1771012266254-9e58941dbb45?auto=format&fit=crop&w=1000&q=80',
Trousers:'https://images.unsplash.com/photo-1743751747067-49d618650353?auto=format&fit=crop&w=1000&q=80',
Shirts:'https://images.unsplash.com/photo-1771012266254-9e58941dbb45?auto=format&fit=crop&w=1000&q=80',
Knitwear:'https://images.unsplash.com/photo-1743751747067-49d618650353?auto=format&fit=crop&w=1000&q=80',
Accessories:'https://images.unsplash.com/photo-1771072426459-1ab467cd80f0?auto=format&fit=crop&w=1000&q=80'
}};
const photoUrl=type==='volt'?(photoSets.volt[item[6]]||photoSets.volt.accessory):photoSets[type]?.[item[2]];
if(photoUrl){const photo=document.createElement('img');photo.className='catalog-photo';photo.src=photoUrl;photo.alt=(lang==='ar'?'صورة توضيحية لفئة ':'Illustrative category photography: ')+(lang==='ar'?(labels[item[2]]||item[2]):item[2]);photo.loading='lazy';photo.decoding='async';photo.addEventListener('error',()=>{art.classList.remove('has-photo');photo.remove()},{once:true});photo.sizes='(max-width: 620px) 100vw, (max-width: 1000px) 50vw, 33vw';art.classList.add('has-photo');art.append(photo);}
const tag=document.createElement('span');tag.className='catalog-art-label';tag.textContent=(type==='volt'?'VOLT / ':type==='nor'?'NØR / ':'SAJ & SALT / ')+item[2].toUpperCase();art.append(tag);
const meta=document.createElement('div');meta.className='catalog-meta';
const info=document.createElement('div'),h=document.createElement('h3'),p=document.createElement('p'),price=document.createElement('b');
h.textContent=lang==='ar'?item[1]:item[0];p.textContent=lang==='ar'?item[3]:item[4];price.className='catalog-price';price.textContent='IQD '+Number(item[5]).toLocaleString('en-US');info.append(h,p);meta.append(info,price);
const action=document.createElement('button');action.type='button';action.className='catalog-action';action.textContent=type==='saj'?(lang==='ar'?'أضف للطلب +':'Add to order +'):(lang==='ar'?'التفاصيل ↗':'View details ↗');action.addEventListener('click',()=>type==='saj'?addToCart(item):showDialog(item));
const detail=document.createElement('button');detail.type='button';detail.className='catalog-secondary';detail.textContent=lang==='ar'?'عرض التفاصيل':'Details';detail.addEventListener('click',()=>showDialog(item));
card.append(art,meta,action);if(type==='saj')card.append(detail);grid.append(card);
});
ui.count.textContent=items.length+' / '+data.length;
}
ui.search.addEventListener('input',draw);ui.filter.addEventListener('change',draw);
document.addEventListener('matudi:language',()=>{
const selected=ui.filter.value;ui.filter.replaceChildren();
[['all',lang==='ar'?'كل الفئات':'All categories'],...cats.map(c=>[c,lang==='ar'?(labels[c]||c):c])].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;ui.filter.append(o)});
ui.filter.value=cats.includes(selected)?selected:'all';ui.search.placeholder=lang==='ar'?'ابحث في المجموعة…':'Search the collection…';ui.search.setAttribute('aria-label',ui.search.placeholder);ui.filter.setAttribute('aria-label',lang==='ar'?'تصفية حسب الفئة':'Filter by category');draw();renderCart();
});
draw();if(type==='saj')renderCart();
}
if($('.product-grid'))renderCatalog('volt',volt);
if($('.nor-products'))renderCatalog('nor',nor);
if($('.menu-list'))renderCatalog('saj',saj);
$$('.wa-link').forEach(el=>{const message=el.dataset.message||'Hello, I would like to discuss a website.';el.href=wa(message);el.target='_blank';el.rel='noopener noreferrer'});
if($('.saj-order')){$('.saj-order').textContent=lang==='ar'?'انتقل إلى سلة الطلب ↓':'Go to your order ↓';$('.saj-order').setAttribute('href','#saj-cart-title');}
document.addEventListener('matudi:language',()=>{if($('.saj-order'))$('.saj-order').textContent=lang==='ar'?'انتقل إلى سلة الطلب ↓':'Go to your order ↓'});
})();