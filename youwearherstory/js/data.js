/* a photograph for the place behind you in the mirror, one per era: 'assets/scenes/1.webp' … ; empty = your own room */
const SCENES=[1,2,3,4,5].map(n=>`assets/scenes/${n}.webp`);   // the coffee house, the styling room, the office, Ross’s place, the purple apartment
const SCENES_V=[1,2,3,4,5].map(n=>`assets/video/scene${n}.mp4`);   // and the same places as films, with her in them
const SCENES_X=[.355,.78,.465,.38,.49];   // the middle of what a narrow mirror shows, so she stands beside you and not behind you
/* where each kind of picture lives */
const VER='1798818061';
const prop=k=>`assets/props/${k}.webp`;
const logo=br=>`assets/logos/${LKEY[br]}.png`;
const $=id=>document.getElementById(id);
const tok=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

const ERAS=[
 {ss:'SEASONS 1–2',nm:'The One Where She’s on Her Own',c:tok('--era-1')},
 {ss:'SEASONS 3–4',nm:'The One Where Rachel Quits',c:tok('--era-2')},
 {ss:'SEASONS 5–7',nm:'The One at Ralph Lauren',c:tok('--era-3')},
 {ss:'SEASONS 8–9',nm:'The One Where She Has It All',c:tok('--era-4')},
 {ss:'SEASON 10',nm:'The One Where She Got Off the Plane',c:tok('--era-5')}
];
const RL='Ralph Lauren', BL='Bloomingdale’s', LV='Louis Vuitton', ZA='Zara', HM='H&M', LE='Levi’s', MA='Mango';
const LKEY={[RL]:'rl',[BL]:'bl',[LV]:'lv',[ZA]:'za',[HM]:'hm',[LE]:'le',[MA]:'ma'};
const TALL=new Set([RL,LV,LE]);
const URL={[RL]:q=>'https://www.ralphlauren.com/search?q='+q,[BL]:q=>'https://www.bloomingdales.com/shop/search?keyword='+q,[ZA]:q=>'https://www.zara.com/il/en/search?searchTerm='+q,[HM]:q=>'https://www2.hm.com/en_gb/search-results.html?q='+q,[LV]:q=>'https://us.louisvuitton.com/eng-us/search/'+q,[LE]:q=>'https://www.levi.com/US/en_US/search/'+q,[MA]:q=>'https://shop.mango.com/us/en/search?kw='+q};
const WORKED=new Set([RL,BL,LV]);
// specific products, closest match by description: 'look:item index' -> product page
const PROD={
 '01:0':'https://www.zara.com/us/en/striped-polo-sweater-p03519104.html',
 '01:1':'https://www.levi.com/US/en_US/clothing/women/jeans/straight/501-original-fit-womens-jeans/p/125010438',
 '01:2':'https://www.zara.com/us/en/medium-suede-shoulder-bag-p16291710.html',
 '01:3':'https://www.zara.com/us/en/leather-heeled-ankle-boots-p11147810.html',
 '09:0':'https://www2.hm.com/en_us/productpage.1176748002.html',
 '09:1':'https://shop.mango.com/gb/en/p/women/skirts/short/pleated-check-skirt_77094021',
 '09:2':'https://www2.hm.com/en_gb/productpage.0402752001.html',
 '09:3':'https://www.zara.com/es/en/faux-patent-mary-jane-shoes-p11229610.html',
 '18:0':'https://www.zara.com/us/en/flowy-mock-neck-top-p00085016.html',
 '18:1':'https://shop.mango.com/au/women/skirts-midi/checked-midi-skirt_67042905.html',
 '18:2':'https://www.zara.com/uk/en/flat-knee-high-leather-boots-p13028810.html',
 '19:0':'https://www2.hm.com/en_us/productpage.0882925001.html',
 '19:2':'https://www.zara.com/us/en/leather-shoulder-bag-p16330810.html',
 '19:3':'https://www.zara.com/uk/en/flat-knee-high-leather-boots-p13028810.html',
 '21:2':'https://www.zara.com/us/en/leather-penny-loafers-p12649820.html',
 '22:0':'https://www.zara.com/us/en/open-back-halter-top-p01131330.html',
 '22:1':'https://www.levi.com/US/en_US/clothing/women/jeans/wide-leg/ribcage-wide-leg-womens-jeans/p/791120012',
 '23:0':'https://www2.hm.com/en_us/productpage.0996369006.html',
 '24:1':'https://www.levi.com/US/en_US/clothing/women/jeans/721-high-rise-skinny-womens-jeans/p/188820024',
 '25:2':'https://www2.hm.com/en_gb/productpage.0402752001.html',
 '26:0':'https://www2.hm.com/en_us/productpage.1150469006.html',
 '26:1':'https://www.zara.com/us/en/long-denim-overalls-p08614548.html'
};
// [image, era, [[item, brand, search, y(0-1), side]]]
const LOOKS=[
 ['01',0,[['סריג פולו בפסים',ZA,'striped polo knit',.14,'r'],['ג׳ינס ישר',LE,'straight jeans',.45,'l'],['תיק זמש חום',ZA,'suede shoulder bag',.4,'r'],['מגפוני עקב',ZA,'heeled ankle boots',.95,'l']]],
 ['09',0,[['גולף לבן',HM,'turtleneck',.14,'r'],['מיני משובצת אדומה',MA,'tartan mini skirt',.42,'l'],['גרביים עד הברך',HM,'knee socks',.72,'r'],['נעלי מרי ג׳יין',ZA,'mary jane shoes',.96,'l']]],
 ['18',0,[['גולף ירוק בלי שרוולים',ZA,'sleeveless mock neck',.12,'r'],['חצאית עיפרון משובצת',MA,'plaid pencil skirt',.42,'l'],['מגפיים גבוהים',ZA,'knee high boots',.86,'r']]],
 ['19',0,[['גופייה שחורה',HM,'black tank top',.12,'r'],['מיני משובצת בהירה',MA,'check mini skirt',.36,'l'],['תיק כתף',ZA,'shoulder bag',.3,'r'],['מגפיים גבוהים',ZA,'knee high boots',.86,'l']]],
 ['08',1,[['סט סריג זית',BL,'cardigan set',.15,'l'],['מיני שחורה',MA,'black mini skirt',.42,'l'],['תיק כתף שחור',BL,'leather shoulder bag',.3,'r'],['מרי ג׳יין עם עקב',ZA,'mary jane heels',.95,'r']]],
 ['05',1,[['טי לבנה',ZA,'white t-shirt',.1,'l'],['מיני מעטפת',BL,'wrap mini skirt',.32,'l'],['תיק ידית במבוק',BL,'bamboo handle bag',.3,'r'],['מגפיים גבוהים',ZA,'knee high boots',.82,'r']]],
 ['15',1,[['שמלת מעטפת אפורה',BL,'grey sheath dress',.3,'l'],['תיק כתף',ZA,'shoulder bag',.38,'r'],['סנדלי עקב',ZA,'heeled sandals',.95,'l']]],
 ['20',1,[['סוודר וי חום',BL,'v-neck sweater',.2,'l'],['חולצה לבנה',ZA,'poplin shirt',.05,'r'],['מיני שחורה',MA,'black mini skirt',.47,'r'],['מגפיים גבוהים',ZA,'knee high boots',.86,'l']]],
 ['17',1,[['גופייה זית',ZA,'olive tank top',.15,'l'],['מכנסיים לבנים רחבים',BL,'wide leg trousers',.6,'l'],['תיק שרשרת',BL,'chain pouch bag',.42,'r'],['סנדלי זהב',ZA,'metallic sandals',.97,'r']]],
 ['10',2,[['חולצת פסים מכופתרת',RL,'striped cotton shirt',.15,'l'],['מיני שחורה',RL,'mini skirt',.42,'r'],['גרביונים',RL,'tights',.68,'l'],['מגפוני עקב',RL,'ankle boots',.95,'r']]],
 ['06',2,[['גולף חרדל בלי שרוולים',RL,'sleeveless turtleneck',.14,'l'],['חצאית בלקווץ׳',RL,'plaid pencil skirt',.45,'l'],['תיק עור',RL,'leather tote',.35,'r'],['סנדלי עקב',RL,'sandals',.95,'r']]],
 ['13',2,[['בלייזר אפור',RL,'wool blazer',.15,'l'],['טי שחורה',RL,'crewneck tee',.08,'r'],['מכנסי חליפה',RL,'wool trousers',.6,'r'],['מוקסינים',RL,'penny loafers',.96,'l']]],
 ['02',3,[['חולצת תחרה',BL,'lace shirt',.18,'r'],['מכנסיים שחורים',MA,'black trousers',.58,'l'],['בלרינות',ZA,'ballet flats',.97,'r']]],
 ['03',3,[['קרדיגן עם חגורה',BL,'belted cardigan',.2,'l'],['ג׳ינס',LE,'straight jeans',.62,'l'],['תיק טוט עור',BL,'leather tote',.55,'r'],['מוקסינים',ZA,'loafers',.97,'r']]],
 ['11',3,[['בלייזר עור בורדו',RL,'leather blazer',.2,'l'],['ג׳ינס',LE,'straight jeans',.58,'l'],['תיק כתף',ZA,'shoulder bag',.32,'r'],['מוקסינים',ZA,'loafers',.97,'r']]],
 ['16',3,[['סריג צווארון קצר',ZA,'mock neck knit',.12,'l'],['מכנסיים חומים רחבים',BL,'wide leg trousers',.5,'l'],['תיק יד חום',BL,'leather handbag',.5,'r'],['סנדלים',ZA,'heeled sandals',.97,'r']]],
 ['04',4,[['מעיל צמר בהיר',LV,'wool coat',.28,'l'],['שמלה עם צווארון',BL,'collared dress',.12,'r'],['קלאץ׳ נחש',ZA,'snake print clutch',.45,'r'],['נעלי סלינג',ZA,'slingback heels',.96,'l']]],
 ['07',4,[['סריג שחור',ZA,'black knit sweater',.13,'l'],['מיני קפלים אפורה',MA,'pleated mini skirt',.43,'r'],['חגורת עור',ZA,'leather belt',.33,'l'],['מגפיים גבוהים',BL,'knee high boots',.86,'r']]],
 ['12',4,[['חולצת מעטפת לבנה',ZA,'wrap shirt',.13,'l'],['חצאית סאטן',BL,'satin midi skirt',.58,'l'],['קלאץ׳',LV,'clutch bag',.33,'r'],['סלינג לק',ZA,'patent slingback',.97,'r']]],
 ['14',4,[['מעיל עור ארוך',LV,'leather trench coat',.28,'l'],['שמלה שחורה',BL,'black dress',.12,'r'],['תיק באולינג',LV,'bowling bag',.55,'r'],['מגפיים גבוהים',BL,'knee high boots',.88,'l']]],
 ['21',0,[['טי קרופ עם הדפס',HM,'graphic baby tee',.12,'r'],['מיני ג׳ינס זית',MA,'denim mini skirt',.42,'l'],['מוקסינים חומים',ZA,'penny loafers',.96,'l']]],
 ['22',0,[['גופיית הולטר צהובה',ZA,'halter top',.14,'r'],['ג׳ינס רחב',LE,'wide leg jeans',.55,'l'],['סנדלים',ZA,'leather sandals',.97,'r']]],
 ['23',0,[['חולצה משובצת',HM,'flannel shirt',.15,'r'],['מכנסי טרנינג',HM,'sweatpants',.6,'l'],['סניקרס',ZA,'canvas sneakers',.97,'r']]],
 ['24',0,[['טי ראגלן 77',HM,'raglan tee',.15,'r'],['ג׳ינס שחור צמוד',LE,'black skinny jeans',.6,'l'],['סניקרס שחורות',ZA,'black sneakers',.97,'r']]],
 ['25',0,[['גופיית ריב לבנה',HM,'rib mock neck top',.08,'r'],['שמלת אוברול קורדרוי',BL,'corduroy pinafore dress',.3,'l'],['גרביים עד הברך',HM,'knee socks',.72,'r'],['מוקסינים',ZA,'penny loafers',.96,'l']]],
 ['26',0,[['טי פסים',HM,'striped tee',.08,'r'],['אוברול ג׳ינס שחור',ZA,'denim overalls',.45,'l'],['סניקרס לבנות',ZA,'white sneakers',.97,'r']]],
 ['29',1,[['פולו רוכסן שחור',BL,'zip polo top',.15,'l'],['ג׳ינס ישר',LE,'straight jeans',.6,'r'],['מגפוני עקב',ZA,'ankle boots',.96,'l']]],
 ['30',1,[['קרדיגן לילך',BL,'cropped cardigan',.12,'l'],['שמלת סליפ פרחונית',BL,'floral slip dress',.5,'r'],['סנדלי עקב',ZA,'strappy heels',.97,'l']]],
 ['35',1,[['טי פסים בשרוול',ZA,'striped sleeve top',.13,'l'],['חגורת עור',BL,'leather belt',.3,'r'],['ג׳ינס כהה',LE,'straight jeans',.6,'r'],['מגפונים',ZA,'ankle boots',.96,'l']]],
 ['38',1,[['קרדיגן אדום',BL,'cardigan',.15,'l'],['ג׳ינס כהה',LE,'straight jeans',.6,'r'],['מגפוני עור חומים',BL,'leather ankle boots',.96,'l']]],
 ['31',2,[['שמלת מעטפת מנומרת',RL,'leopard print dress',.35,'l'],['גרביונים',RL,'tights',.8,'r'],['נעלי עקב',RL,'mary jane pumps',.96,'l']]],
 ['34',2,[['גולף בלי שרוולים',RL,'sleeveless mock neck',.12,'l'],['מכנסיים רחבים אפורים',RL,'wide leg trousers',.6,'l'],['תיק עור',RL,'leather tote',.5,'r'],['עגילי חישוק',RL,'hoop earrings',.03,'r']]],
 ['39',2,[['סריג שרוול קצר',RL,'short sleeve sweater',.12,'l'],['סוודר על המותניים',RL,'cable knit sweater',.38,'r'],['מכנסי צמר חומים',RL,'wool trousers',.65,'l'],['נעלי עור',RL,'leather shoes',.97,'r']]],
 ['40',2,[['קרדיגן מעטפת',RL,'wrap cardigan',.15,'l'],['מכנסיים רחבים',RL,'wide leg trousers',.6,'r'],['נעלי עור',RL,'loafers',.97,'l']]],
 ['27',3,[['חולצת רקמה לבנה',BL,'eyelet top',.08,'l'],['אוברול ג׳ינס',ZA,'denim overalls',.5,'l'],['סוודר על המותניים',BL,'navy sweater',.35,'r'],['תיק כתף חום',BL,'leather saddle bag',.3,'r'],['מגפונים חומים',ZA,'brown boots',.95,'l']]],
 ['28',3,[['ז׳קט צמר',BL,'wool jacket',.15,'l'],['חצאית מידי חומה',MA,'midi skirt',.55,'l'],['תיק כתף',BL,'leather crossbody',.35,'r'],['מגפוני עקב',ZA,'ankle boots',.96,'r']]],
 ['33',3,[['גופייה צהובה',ZA,'rib tank top',.12,'l'],['מכנסי דגמ״ח',HM,'cargo pants',.6,'r'],['סנדלים',ZA,'leather sandals',.97,'l']]],
 ['36',3,[['קרדיגן חלודה',BL,'cardigan',.15,'l'],['שמלת סריג בפסים',BL,'striped knit dress',.6,'r'],['סנדלים',ZA,'block heel sandals',.97,'l']]],
 ['37',4,[['מעיל עור שחור',LV,'leather coat',.3,'l'],['שמלת גולף בורדו',BL,'ribbed turtleneck dress',.15,'r'],['נעלי עקב',ZA,'pointed pumps',.97,'l']]],
 ['46',1,[['שמלת סליפ שחורה',BL,'slip dress',.45,'r'],['חולצת רשת חומה',ZA,'mesh top',.15,'l'],['מגפוני עקב',ZA,'ankle boots',.97,'l']]],
 ['57',1,[['חולצה ורודה',BL,'pink shirt',.15,'l'],['מכנסיים אפורים',MA,'grey trousers',.6,'r'],['נעלי עקב',ZA,'pumps',.97,'l']]],
 ['58',1,[['סריג חשוף כתפיים',ZA,'off shoulder sweater',.12,'l'],['חצאית בת ים',BL,'mermaid skirt',.6,'r'],['תיק כחול',BL,'blue shoulder bag',.45,'l']]],
 ['59',1,[['חולצה תפוחה',ZA,'puff sleeve blouse',.12,'l'],['ג׳ינס',LE,'straight jeans',.6,'r'],['נעליים חומות',ZA,'loafers',.97,'l']]],
 ['43',2,[['בלייזר זמש',RL,'suede blazer',.18,'l'],['מכנסיים שחורים',RL,'slim trousers',.62,'r'],['תיק עור',RL,'leather bag',.38,'r']]],
 ['45',2,[['בלייזר כפתורים כפול',RL,'double breasted blazer',.18,'l'],['מיני שחורה',RL,'mini skirt',.55,'r'],['נעלי עקב',RL,'pumps',.97,'l']]],
 ['48',2,[['בלייזר עור',RL,'leather blazer',.18,'l'],['מכנסיים שחורים',RL,'wide leg trousers',.65,'r'],['תיק טוט',RL,'tote bag',.5,'r']]],
 ['62',2,[['חולצה לבנה מכופתרת',RL,'white button down shirt',.15,'l'],['מיני שחורה',RL,'mini skirt',.48,'r'],['מגפיים גבוהים',RL,'riding boots',.9,'l']]],
 ['50',3,[['בלייזר זמש חלודה',BL,'suede blazer',.18,'l'],['מכנסיים שחורים',MA,'slim trousers',.62,'r'],['מגפוני עקב',ZA,'ankle boots',.97,'l']]],
 ['52',3,[['חליפת חצאית בורדו',RL,'skirt suit',.25,'l'],['נעלי עקב',BL,'pumps',.97,'r']]],
 ['53',3,[['גולף בורדו',RL,'turtleneck sweater',.12,'l'],['מכנסי קאמל',BL,'pleated trousers',.6,'r'],['נעלי עקב',ZA,'pumps',.97,'l']]],
 ['55',3,[['טי לבנה',HM,'white tee',.1,'l'],['חצאית מעטפת אפורה',BL,'wrap midi skirt',.5,'r'],['מגפוני קאמל',ZA,'tan boots',.97,'l']]],
 ['61',3,[['גולף שחור',RL,'turtleneck',.15,'l'],['מיני צמר חומה',BL,'wool mini skirt',.48,'r'],['מגפיים גבוהים',ZA,'knee high boots',.9,'l']]],
 ['41',4,[['שמלת מקסי שסע',BL,'slit maxi dress',.4,'l'],['תיק עור',LV,'leather shoulder bag',.35,'r'],['נעלי עקב',ZA,'pumps',.97,'r']]],
 ['44',4,[['מעיל עור ארוך',LV,'long leather coat',.3,'l'],['מגפיים גבוהים',ZA,'knee high boots',.9,'r']]],
 ['47',4,[['טי שחורה',HM,'black tee',.12,'l'],['חצאית שקופה',MA,'sheer skirt',.6,'r'],['נעלי עקב',ZA,'pumps',.97,'l']]],
 ['49',4,[['גולף שחור',BL,'turtleneck',.15,'l'],['חצאית עור מידי',BL,'leather midi skirt',.6,'r'],['נעלי עקב',ZA,'pumps',.97,'l']]],
 ['54',4,[['מעיל קטיפה סגול',LV,'velvet coat',.3,'l'],['חצאית סאטן',MA,'satin skirt',.75,'r'],['נעלי עקב',ZA,'pumps',.97,'l']]],
 ['56',4,[['קרדיגן כחול',ZA,'blue cardigan',.15,'l'],['מיני שחורה',HM,'mini skirt',.45,'r'],['מגפי קרוקו',BL,'croc boots',.9,'l']]]
];

/* what hangs from the rod in the opening of every era, each at its real size next to Rachel (about .55vh for every cm)
   [picture, centre vw, height vh, how it hangs, where it holds on (share of the width), what it does when you touch it]
   how: 'hook' sits over the rod, 'drape' lies over it (r = where the rod crosses the picture) */
const HANG=[
 [['h-mug',23,8.8,'drape',.502,'spill',.1088],['pad-l',30.5,25,'hook',.537,'tear'],['h-scissors',38.5,14,'hook',.46,'cut'],['h-cookies',48,17,'hook',.5,'swing']],
 [['h-newspaper',10.5,22,'drape',.5,'drape',.0527],['tag-l',22,33,'hook',.498,'turn'],['h-resume',34.5,19,'hook',.5,'fall'],['h-garment',50,57.1,'drape',.46,'swing',.0178]],
 [['sk-line',14.5,19.4,'hook',.5,'sheets'],['h-phone',29.5,44,'hook',.25,'ring'],['tape-l',40,39.7,'drape',.5,'tape',.021],['h-nameplate',52,15.4,'hook',.5,'plate']],
 [['h-blanket',11,26,'drape',.5,'slip',.075],['e4b',26.5,27,'hook',.5,'turn'],['booties-l',55.5,25,'hook',.505,'kick']],
 [['h-beret',8,20,'drape',.492,'swing',.0473],['camera',17.5,33,'drape',.5,'swing',.0366],['h-machine',27.5,18,'hook',.09,'beep'],['h-scarf',39,32,'drape',.5,'drape',.0245],['h-pass',49,6.2,'hook',.5,'hand']]];
/* the rod is not the same rod in every era: café wood, store chrome, Ralph Lauren brass, a painted nursery rail, black steel */
const ROD=[['#9a6a48','#5e3a22','#2e1a0e'],['#ffffff','#c3c9cf','#5f666e'],['#f3d27a','#e2b33c','#a87b1c'],['#ffffff','#efe5df','#b5a39c'],['#6a6a6e','#26262a','#050505']];
/* one thing stands on the floor of every era, just after Rachel: [picture, height vh, width / height, its own left in vw] */
const FLOOR=[['sofa',47,1.645],['h-box',27,1.174],['table',39,.597],['horse',42,1.201],['suit',29,1.29,85]];
/* and something of the era comes in among the clothes: [picture, era, height vh, width / height, after which look, how much of the rail it takes, how it comes] */
const MID=[
 ['guitar',0,58,.358,1,.8,'stand'],
 ['sk-3',2,24,.583,2,.8,'leaf'],['sk-2',2,25,.580,5,.8,'leaf'],
 ['pram',3,55,.84,3,1.4,'roll'],
 ['plane',4,8,2.03,2,.8,'fly']];
/* what hangs on the rod, with the same swing as the clothes: [picture, era, height vh, settings, on a phone: [centre vw, height vh]]
   at: its place in the opening, in vw; after: on the rail itself, after that look. flex = how much it bends, soft = how lazily, flutter */
const THINGS=[
 ['apron',0,45.8,{at:10.8,flex:.8,soft:1},[14,24]],
 ['veil',0,48,{at:59.5,flex:1.5,soft:.42,flutter:3.2},[86,23]],
 ['sweater',3,36,{at:41.2,flex:.8,soft:1},[14,24]],
 ['body',3,20.7,{after:6,room:.62,flex:.7,soft:1.6},[85,15]],
 ...[12,16.5,9.5,18.5,14,10.8].map((h,i)=>['key'+(i+1),4,h,{after:10,room:.17,pad:i?0:.45,flex:0,soft:1.25+i*.12,ring:1}]),
 ['hanger',4,15,{at:74,end:1,flex:0,soft:1.5},[70,8]]
];
// where the hanger body starts under its hook, as a share of the picture height
const HG={"01": 0.051, "02": 0.0516, "03": 0.0516, "04": 0.0573, "05": 0.0499, "06": 0.0423, "07": 0.0529, "08": 0.0536, "09": 0.0463, "10": 0.0496, "11": 0.052, "12": 0.0498, "13": 0.0481, "14": 0.0473, "15": 0.0486, "16": 0.0497, "17": 0.0451, "18": 0.0434, "19": 0.0514, "20": 0.0481, "21": 0.0551, "22": 0.0524, "23": 0.0501, "24": 0.0513, "25": 0.0491, "26": 0.0484, "27": 0.0488, "28": 0.048, "29": 0.0491, "30": 0.0514, "31": 0.0497, "32": 0.052, "33": 0.0479, "34": 0.0508, "35": 0.0506, "36": 0.0551, "37": 0.0515, "38": 0.0479, "39": 0.0518, "40": 0.053, "41": 0.0539, "43": 0.0492, "44": 0.0517, "45": 0.0518, "46": 0.0497, "47": 0.0437, "48": 0.0435, "49": 0.0475, "50": 0.0534, "52": 0.0515, "53": 0.0481, "54": 0.0492, "55": 0.0499, "56": 0.0543, "57": 0.0532, "58": 0.054, "59": 0.0505, "61": 0.0478, "62": 0.0535};
const onRail=k=>`assets/looks-h/${k}.webp?v=${VER}`;   // the same looks, on the hanger of their era
// Rachel in her best-known look of each era: [image, left vw, top vh, height vh]
const HER=[['rachel-era1',67.99,1.22,97.44],['rachel-era2',59.03,0,97.44],['rachel-era3',60.42,1.22,97.44],['rachel-era4',60.83,0,97.44],['rachel-era5',57.64,2.56,97.44]];
// poster titles: [small line, big line, left vw, top vh]
const PT=[['The One Where','She’s On Her Own',5.07,68.56],['The One Where','Rachel Quits',5.9,68.56],['The One At','Ralph Lauren',5.49,68.56],['The One Where','She Has It All',5.07,68.67],['The One Where','She Got<br class="w"> Off The Plane',4.17,55.33]];


// general poster objects: [image, left vw, top vh, width vh, rotate]
const HZ=[['sofa',34.44,60.33,59.44,0],['lamp',72.5,42.89,13.11,0]];   // general poster, as in Figma

/* one ticket: closed it is only the shop's logo, open it is the item, and where to get it */
function makeTag(id,[it,br,q],k,side){
  const t=document.createElement('div'), href=PROD[id+':'+k]||URL[br](encodeURIComponent(q)); t.className='tag '+side+(WORKED.has(br)?' worked':'');
  const note=WORKED.has(br)?`<span class="w">${br===LV?'Her Paris job offer':'Rachel worked here'}</span>`:'';
  t.innerHTML=`<span class="str"></span><span class="tk"><img class="lg${TALL.has(br)?' tall':''}" src="${logo(br)}" alt="${br}"><span class="more"><span class="it">${q}</span>${note}<a class="go" href="${href}" target="_blank" rel="noopener">${PROD[id+':'+k]?'Shop it':'Find it'} at ${br} →</a></span></span>`;
  return t;
}

// Rachel on the era posters: which look she wears, and where each item is on her [x, y, side], as a share of her picture
const HERLOOK=[
 ['21',[[.4,.34,'l'],[.36,.52,'l'],[.4,.92,'l']]],
 ['08',[[.36,.42,'l'],[.37,.56,'l'],[.68,.52,'r'],[.5,.93,'l']]],
 ['62',[[.37,.31,'l'],[.37,.54,'l'],[.43,.82,'l']]],
 ['27',[[.38,.33,'l'],[.35,.72,'l'],[.36,.5,'l'],[.73,.53,'r'],[.32,.93,'l']]],
 ['07',[[.4,.31,'l'],[.35,.56,'l'],[.43,.425,'l'],[.44,.82,'l']]]];
