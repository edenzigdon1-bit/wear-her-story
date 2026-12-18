/* where each kind of picture lives */
const VER='1797599619';
const look=k=>`assets/looks/${k}.webp?v=${VER}`;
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
const FIT={"01": [0.48, 0.003, 0.753, 0.004, 0.86], "02": [0.501, 0.004, 0.793, 0.004, 0.86], "03": [0.436, 0.003, 0.721, 0.004, 0.86], "04": [0.479, 0.003, 0.694, 0.004, 0.86], "05": [0.471, 0.004, 0.806, 0.004, 0.86], "06": [0.349, 0.004, 0.588, 0.004, 0.86], "07": [0.499, 0.004, 0.817, 0.004, 0.86], "08": [0.475, 0.003, 0.776, 0.004, 0.86], "09": [0.501, 0.004, 0.793, 0.004, 0.86], "10": [0.499, 0.004, 0.779, 0.004, 0.86], "11": [0.458, 0.003, 0.738, 0.004, 0.86], "12": [0.485, 0.004, 0.75, 0.004, 0.86], "13": [0.499, 0.004, 0.805, 0.004, 0.86], "14": [0.423, 0.003, 0.65, 0.004, 0.86], "15": [0.397, 0.004, 0.744, 0.004, 0.86], "16": [0.414, 0.003, 0.752, 0.004, 0.86], "17": [0.403, 0.004, 0.588, 0.004, 0.86], "18": [0.504, 0.003, 0.804, 0.004, 0.86], "19": [0.427, 0.003, 0.639, 0.004, 0.86], "20": [0.499, 0.003, 0.805, 0.004, 0.86], "21": [0.498, 0.004, 0.863, 0.004, 0.86], "22": [0.499, 0.004, 0.611, 0.004, 0.8], "23": [0.498, 0.003, 0.776, 0.004, 0.86], "24": [0.501, 0.004, 0.828, 0.004, 0.86], "25": [0.496, 0.004, 0.795, 0.004, 0.86], "26": [0.5, 0.004, 0.834, 0.004, 0.86], "27": [0.428, 0.004, 0.674, 0.056, 0.86], "28": [0.46, 0.003, 0.665, 0.004, 0.86], "29": [0.5, 0.003, 0.835, 0.004, 0.86], "30": [0.502, 0.003, 0.847, 0.004, 0.86], "31": [0.507, 0.003, 0.814, 0.004, 0.86], "32": [0.498, 0.003, 0.837, 0.004, 0.86], "33": [0.5, 0.004, 0.701, 0.004, 0.86], "34": [0.36, 0.003, 0.512, 0.004, 0.86], "35": [0.502, 0.003, 0.859, 0.004, 0.86], "36": [0.501, 0.004, 0.86, 0.004, 0.86], "37": [0.5, 0.003, 0.748, 0.004, 0.86], "38": [0.503, 0.003, 0.841, 0.004, 0.86], "39": [0.5, 0.003, 0.895, 0.004, 0.86], "40": [0.502, 0.004, 0.83, 0.004, 0.86], "41": [0.407, 0.004, 0.726, 0.004, 0.86], "43": [0.449, 0.003, 0.734, 0.004, 0.86], "44": [0.469, 0.003, 0.705, 0.004, 0.86], "45": [0.501, 0.003, 0.741, 0.004, 0.86], "46": [0.5, 0.003, 0.846, 0.004, 0.86], "47": [0.497, 0.004, 0.9, 0.004, 0.86], "48": [0.454, 0.003, 0.726, 0.004, 0.86], "49": [0.499, 0.004, 0.792, 0.004, 0.86], "50": [0.451, 0.003, 0.733, 0.004, 0.86], "51": [0.48, 0.003, 0.753, 0.004, 0.86], "52": [0.5, 0.004, 0.799, 0.004, 0.86], "53": [0.499, 0.003, 0.796, 0.004, 0.86], "54": [0.5, 0.004, 0.781, 0.004, 0.86], "55": [0.499, 0.004, 0.874, 0.004, 0.86], "56": [0.445, 0.004, 0.699, 0.004, 0.86], "57": [0.499, 0.003, 0.817, 0.004, 0.86], "58": [0.464, 0.003, 0.775, 0.004, 0.86], "59": [0.5, 0.003, 0.928, 0.004, 0.86], "61": [0.5, 0.004, 0.788, 0.004, 0.86], "62": [0.499, 0.004, 0.713, 0.004, 0.86]};

const EAR=[ // poster objects per era, placed as in the Figma posters: [image, left vw, top vh, width vh, rotate]
 [['e1a',38.89,35.22,51.78,0],['e1b',14.76,11.11,16,24]],
 [['e2a',13.02,26.39,34,-4],['e2b',44.69,30,17,5]],
 [['e3a',13.92,24.94,36,-3],['e3b',48.82,33.94,14,7]],
 [['e4a',41.56,41,32,12],['e4b',18.06,24.72,18,0]],
 [['e5a',12.95,35.06,30,-5],['e5b',49.44,50.67,22,11]]];
// high or closed necklines: the hanger stays hidden inside, only the hook shows
const CLOSED=new Set(['02','06','09','16','18','22','25','34','37','39','48','49','53','58']);
const HF=new Set(['01','03','04','05','07','08','10','11','12','13','14','15','17','19','20','21','23','24','26','28','29','30','31','33','35','36','38','40','41','43','44','45','46','47','50','52','54','55','56','57','59','61','62']);   // looks whose neckline shows the hanger inside (assets/looks/hf)
// outfits photographed on their real hanger (rail only; the mirror keeps the plain photo): top of the hanger body, as a share of the picture height
const HG={"38": 0.0161, "28": 0.0101, "12": 0.0153, "41": 0.056, "48": 0.0439, "49": 0.0476, "50": 0.0166, "34": 0.0193, "45": 0.0147, "14": 0.0119, "29": 0.0151, "43": 0.0171, "21": 0.0591, "05": 0.0241, "09": 0.0081, "30": 0.0169, "35": 0.0403, "37": 0.0452, "54": 0.0163, "31": 0.0183, "01": 0.0543, "08": 0.0571, "40": 0.0161, "33": 0.0111, "47": 0.0153, "13": 0.0155, "07": 0.0148, "32": 0.0144, "46": 0.016, "16": 0.0187, "11": 0.019, "22": 0.0416, "36": 0.0575, "03": 0.017, "06": 0.0078, "44": 0.0181, "02": 0.0151, "15": 0.0133, "52": 0.0156, "10": 0.0127, "53": 0.0103, "04": 0.0211, "24": 0.0154, "23": 0.0262, "26": 0.0194, "25": 0.0107, "27": 0.0187, "62": 0.0276, "58": 0.0179, "20": 0.0143, "19": 0.0222, "56": 0.0203, "59": 0.0162, "39": 0.0135, "18": 0.0117, "57": 0.0134, "17": 0.0478, "55": 0.014, "61": 0.0199};
const onRail=k=>HG[k]!=null?`assets/looks/h/${k}.webp?v=${VER}`:look(k);
// Rachel in her best-known look of each era: [image, left vw, top vh, height vh]
const HER=[['rachel-era1',67.99,1.22,97.44],['rachel-era2',59.03,0,97.44],['rachel-era3',60.42,1.22,97.44],['rachel-era4',60.83,0,97.44],['rachel-era5',57.64,2.56,97.44]];
// poster titles: [small line, big line, left vw, top vh]
const PT=[['The One Where','She’s On Her Own',5.07,68.56],['The One Where','Rachel Quits',5.9,68.56],['The One At','Ralph Lauren',5.49,68.56],['The One Where','She Has It All',5.07,68.67],['The One Where','She Got<br>Off The Plane',4.17,55.33]];


// general poster objects: [image, left vw, top vh, width vh, rotate]
const HZ=[['sofa',34.44,60.33,59.44,0],['lamp',72.5,42.89,13.11,0]];   // general poster, as in Figma
