/* Four invented clinics, each with the "classic" aesthetic-clinic look,
   and the Instagram feed Noa built for them. */
const GOLD=(id)=>`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9D3A0"/><stop offset=".38" stop-color="#C9A45C"/><stop offset=".55" stop-color="#9C7838"/><stop offset=".72" stop-color="#D8BC7E"/><stop offset="1" stop-color="#A88343"/></linearGradient></defs>`;
let gid=0;
const CLINICS = [
{
  key:'maya', handle:'dr.maya.alon', name:'ד״ר מאיה אלון', place:'רפואה אסתטית · תל אביב',
  bg:'#FFFFFF', ink:'#111111', acc:'#B08D4F', soft:'#EEEAE2', deep:'#111111', dark:0,
  logo:(c,s=1)=>{const g='g'+(gid++);return `<svg viewBox="0 0 200 200" style="width:${74*s}%">${GOLD(g)}
    <text x="100" y="98" text-anchor="middle" font-family="Playfair Display" font-weight="500" font-size="78" fill="url(#${g})" letter-spacing="-14">ma</text>
    <text x="100" y="138" text-anchor="middle" font-family="Cinzel" font-weight="600" font-size="15.5" letter-spacing="3" fill="url(#${g})">DR. MAYA ALON</text>
    <line x1="40" y1="152" x2="160" y2="152" stroke="#B08D4F" stroke-width=".7"/>
    <text x="100" y="172" text-anchor="middle" font-family="Frank Ruhl Libre" font-size="15" fill="${c.ink}">רפואה אסתטית</text></svg>`},
  bio:'רפואה אסתטית עדינה ומדויקת ✦<br>בוטוקס · חומצה היאלורונית · טיפולי עור<br>כיכר המדינה, תל אביב<br>לתיאום פגישת ייעוץ ⤵ <a>link.bio/drmaya</a>',
  stats:['218','12.4K','310'], hl:[['שאלות','?'],['לפני / אחרי','◐'],['הקליניקה','⌂'],['המלצות','♡']],
  story:{ t:'מאיה רצתה שיכירו אותה, לא רק את הטיפולים',
    p:['כשהתחלנו, הפיד היה מלא בתמונות מאגר של מזרקים ופנים חלקות. מטופלות סיפרו לה שהן הגיעו בזכות חברה, לא בזכות האינסטגרם.',
       'צילמנו את מאיה עונה על השאלות שהיא שומעת בכל ייעוץ, בגובה העיניים ובלי מונחים רפואיים. כל שבוע שאלה אחת.'],
    tags:['סדרת ״שואלות אותי״','צילום בקליניקה','ריל שבועי','הסברים לפני טיפול'] },
  posts:[
    {t:'reel',x:'״זה יכאב?״<br>השאלה שאני הכי שומעת'},
    {t:'quote',x:'פחות זה<br>הרבה יותר.'},
    {t:'ba',x:'קווי הבעה · 3 שבועות'},
    {t:'tip',x:'3 דברים<br>לעשות לפני<br>טיפול בוטוקס'},
    {t:'team',x:'ד״ר מאיה אלון',y:'15 שנה בקליניקה'},
    {t:'logo'},
    {t:'review',x:'״הסבירה לי כל שלב לפני שהתחילה. לראשונה הרגשתי רגועה.״',y:'— רותם, 41'},
    {t:'reel',x:'בוקר אחד<br>בקליניקה'},
    {t:'tip',x:'מה ההבדל<br>בין בוטוקס<br>לחומצה?'},
    {t:'quote',x:'טבעי<br>זה הכי יפה.'},
    {t:'ba',x:'עיבוי שפתיים עדין'},
    {t:'review',x:'״יצאתי ונראיתי כמו עצמי, רק ערנית.״',y:'— שירן, 36'}
  ]
},
{
  key:'velvet', handle:'velvet.skin.clinic', name:'Velvet Skin Clinic', place:'טיפולי עור ופנים · הרצליה פיתוח',
  bg:'#5A1F2B', ink:'#F4EFE4', acc:'#C9A45C', soft:'#7A3443', deep:'#3A121B', dark:1,
  logo:(c,s=1)=>{const g='g'+(gid++);return `<svg viewBox="0 0 200 200" style="width:${80*s}%">${GOLD(g)}
    <circle cx="100" cy="100" r="88" fill="#3A121B" stroke="url(#${g})" stroke-width="1.2"/>
    <text x="100" y="98" text-anchor="middle" font-family="Cinzel" font-weight="700" font-size="34" letter-spacing="2" fill="url(#${g})">VELVET</text>
    <line x1="42" y1="116" x2="70" y2="116" stroke="url(#${g})" stroke-width=".8"/><line x1="130" y1="116" x2="158" y2="116" stroke="url(#${g})" stroke-width=".8"/>
    <text x="100" y="120" text-anchor="middle" font-family="Cinzel" font-size="9.5" letter-spacing="3" fill="#E9D3A0">SKIN</text>
    <text x="100" y="140" text-anchor="middle" font-family="Cinzel" font-size="10" letter-spacing="5" fill="#E9D3A0">CLINIC</text></svg>`},
  bio:'✦ טיפולי עור ופנים ברמה של ספא<br>פילינג · מיקרונידלינג · לייזר<br>הרצליה פיתוח, מדינת היהודים 89<br><a>velvetskin.co.il</a>',
  stats:['164','8,920','201'], hl:[['טיפולים','✦'],['הצוות','◯'],['אחרי טיפול','☽'],['מבצעים','%']],
  story:{ t:'הקליניקה נראתה יוקרתית, אבל הפיד היה קר',
    p:['היו להם תמונות יפות של החדר ושל המוצרים, ואף אדם אחד בפריים. אנשים שמרו פוסטים אבל לא שלחו הודעות.',
       'הכנסנו את הצוות לתמונה והראינו את הטיפול מהצד של המטופלת: המגבת החמה, הריח, הדקה שאחרי. הצבעים נשארו, החום חזר.'],
    tags:['הצוות בפריים','חוויית טיפול','סטוריז מאחורי הקלעים','תוכן לפני ואחרי'] },
  posts:[
    {t:'logo'},
    {t:'reel',x:'60 שניות<br>של מיקרונידלינג'},
    {t:'quote',x:'העור שלך<br>זוכר כל לילה<br>שישנת.'},
    {t:'team',x:'הילה',y:'קוסמטיקאית ראשית'},
    {t:'ba',x:'פילינג · 4 טיפולים'},
    {t:'tip',x:'השגרה<br>של הערב<br>ב־4 שלבים'},
    {t:'reel',x:'הדקה<br>שאחרי הטיפול'},
    {t:'review',x:'״המגבת החמה בסוף שווה את כל הדרך מתל אביב.״',y:'— נועה, 33'},
    {t:'quote',x:'זמן<br>לעצמך.'},
    {t:'tip',x:'5 טעויות<br>עם קרם<br>הגנה'},
    {t:'team',x:'אורית',y:'מנהלת הקליניקה'},
    {t:'ba',x:'לייזר פיגמנטציה'}
  ]
},
{
  key:'elle', handle:'clinique.elle', name:'Clinique Élle', place:'קליניקת יופי בוטיק · תל אביב',
  bg:'#B8877C', ink:'#FFFFFF', acc:'#F3E3D6', soft:'#CFA59A', deep:'#8E5E54', dark:1,
  logo:(c,s=1)=>{const g='g'+(gid++);return `<svg viewBox="0 0 200 200" style="width:${84*s}%">${GOLD(g)}
    <text x="56" y="128" text-anchor="middle" font-family="Playfair Display" font-style="italic" font-size="104" fill="${c.acc}">É</text>
    <text x="120" y="118" text-anchor="middle" font-family="Cinzel" font-size="34" letter-spacing="4" fill="${c.ink}">LLE</text>
    <text x="122" y="142" text-anchor="middle" font-family="Assistant" font-size="13" letter-spacing="1.5" fill="${c.ink}">Esthetic Clinic</text></svg>`},
  bio:'קליניקת יופי בוטיק לנשים ✦<br>עיצוב גבות · הסרת שיער · טיפולי פנים<br>אבן גבירול 112, תל אביב<br>לקביעת תור בוואטסאפ ⤵',
  stats:['342','21.7K','498'], hl:[['גבות','✎'],['5 דקות','▷'],['טיפים','✦'],['ביקורות','★']],
  story:{ t:'אלה פונה לקהל צעיר, והתוכן נראה כמו של אמא שלו',
    p:['רוב הלקוחות של הקליניקה בנות 20 עד 30, והן מוצאות קליניקות בטיקטוק ובריילס. הפיד היה מלא בפוסטים סטטיים עם מבצעים.',
       'בנינו פורמט קבוע: ״5 דקות עם אלה״, ריל שבועי אחד שבו היא עובדת ומדברת. מסביבו טיפים קצרים שנוח לשמור ולשלוח לחברה.'],
    tags:['״5 דקות עם אלה״','טיפים לשמירה','טרנדים בגבות','שיתופי לקוחות'] },
  posts:[
    {t:'span',g:'word',k:0},{t:'span',g:'word',k:1},{t:'span',g:'word',k:2},
    {t:'reel',x:'5 דקות<br>עם אלה'},
    {t:'tip',x:'איך לבחור<br>צורת גבה<br>לפי הפנים'},
    {t:'review',x:'״אחרי שנתיים שאני מחפשת, סוף סוף גבות שנראות כמו שלי.״',y:'— מאי, 24'},
    {t:'span',g:'brow',k:0},{t:'span',g:'brow',k:1},{t:'span',g:'brow',k:2},
    {t:'ba',x:'עיצוב גבות · מפה'},
    {t:'reel',x:'מה יש<br>לי בתיק?'},
    {t:'tip',x:'4 דברים<br>שלא עושים<br>אחרי שעווה'}
  ]
},
{
  key:'shaked', handle:'shaked.clinic', name:'שקד · קליניקה לאסתטיקה', place:'אסתטיקה טבעית · ראשון לציון',
  bg:'#141414', ink:'#EFE9DC', acc:'#BE9B5C', soft:'#2A2925', deep:'#000000', dark:1,
  logo:(c,s=1)=>{const g='g'+(gid++);return `<svg viewBox="0 0 200 200" style="width:${74*s}%">${GOLD(g)}
    <path d="M100 26 C124 42 124 84 100 104 C76 84 76 42 100 26 Z" fill="url(#${g})"/>
    <path d="M100 34 L100 100" stroke="#141414" stroke-width="1.4"/>
    <text x="100" y="152" text-anchor="middle" font-family="Frank Ruhl Libre" font-weight="500" font-size="44" fill="url(#${g})">שקד</text>
    <line x1="38" y1="166" x2="64" y2="166" stroke="url(#${g})" stroke-width=".8"/><line x1="136" y1="166" x2="162" y2="166" stroke="url(#${g})" stroke-width=".8"/>
    <text x="100" y="170" text-anchor="middle" font-family="Assistant" font-size="11.5" letter-spacing="2" fill="${c.ink}">קליניקה לאסתטיקה</text></svg>`},
  bio:'אסתטיקה טבעית, בלי להגזים ✦<br>טיפולי פנים · מזותרפיה · ייעוץ עור<br>ראשון לציון · קביעת תור ⤵',
  stats:['127','4,380','256'], hl:[['מטופלות','♡'],['טיפולים','❀'],['שאלות','?'],['שקד','◡']],
  story:{ t:'שקד מקבלת את רוב המטופלות מהמלצות',
    p:['אין לה תקציב לפרסום ואין לה זמן לצלם. מה שיש לה זה מטופלות שחוזרות כבר שנים ומספרות עליה לחברות.',
       'הפכנו את ההמלצות לתוכן: מטופלות כותבות כמה מילים בכתב יד אחרי הטיפול, באישור שלהן, ואנחנו מצלמות את הפתק. הפיד נראה כמו הקליניקה, חם וקטן.'],
    tags:['פתקים בכתב יד','סיפורי מטופלות','תוכן ממה שכבר יש','תוכן בלי מצלמה'] },
  posts:[
    {t:'note',x:'שקד, תודה שהקשבת לי. העור שלי אף פעם לא היה ככה ♡',y:'דנה'},
    {t:'logo'},
    {t:'tip',x:'3 סימנים<br>שהעור שלך<br>צמא'},
    {t:'reel',x:'טיפול פנים<br>מלא בדקה'},
    {t:'note',x:'באתי לטיפול אחד ונשארתי כבר שלוש שנים',y:'מיכל'},
    {t:'quote',x:'יופי שקט.'},
    {t:'team',x:'שקד',y:'קוסמטיקאית רפואית'},
    {t:'ba',x:'טיפול באקנה · חודשיים'},
    {t:'note',x:'סוף סוף מישהי שלא מנסה למכור לי עוד ועוד',y:'רוני'},
    {t:'tip',x:'מתי<br>מזותרפיה<br>מתאימה?'},
    {t:'quote',x:'העור שלך,<br>רק<br>רגוע יותר.'},
    {t:'reel',x:'שאלות<br>ותשובות<br>עם שקד'}
  ]
}];

const SPANS={
  word:(c)=>`<svg viewBox="0 0 300 125" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block;background:${c.bg}">
     <text x="150" y="92" text-anchor="middle" font-family="Playfair Display" font-style="italic" font-size="96" fill="#fff">Élle</text>
     <text x="150" y="112" text-anchor="middle" font-family="Cinzel" font-size="7" letter-spacing="4" fill="#fff" opacity=".85">BEAUTY · BROWS · SKIN</text>
     <text x="286" y="18" text-anchor="end" font-family="Assistant" font-size="6.5" fill="#fff" opacity=".9">פתחנו סניף חדש באבן גבירול ✦</text></svg>`,
  brow:(c)=>`<svg viewBox="0 0 300 125" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block;background:#EFE2DA">
     <path d="M30 78 C 90 28, 150 30, 190 46 C 220 58, 250 66, 272 60" fill="none" stroke="${c.deep}" stroke-width="2.6" stroke-linecap="round"/>
     <path d="M30 78 C 90 34, 150 36, 190 50" fill="none" stroke="${c.deep}" stroke-width=".8" stroke-dasharray="2 3" opacity=".6"/>
     <circle cx="30" cy="78" r="2.4" fill="${c.bg}"/><circle cx="190" cy="46" r="2.4" fill="${c.bg}"/><circle cx="272" cy="60" r="2.4" fill="${c.bg}"/>
     <text x="275" y="100" text-anchor="end" font-family="Assistant" font-weight="700" font-size="14" fill="${c.deep}">גבות הן המסגרת של הפנים</text>
     <text x="275" y="114" text-anchor="end" font-family="Assistant" font-size="7.5" fill="${c.deep}">ככה אנחנו ממפות לפני כל עיצוב · החליקי לסרטון ←</text></svg>`
};
function postHTML(c, p, i){
  const d = `style="transition-delay:${.35 + i * .04}s;`;
  switch(p.t){
    case 'span': return `<div class="post" ${d}padding:0;display:block"><div style="position:absolute;top:0;bottom:0;width:300%;right:${-100*p.k}%">${SPANS[p.g](c)}</div></div>`;
    case 'logo': return `<div class="post" ${d}background:${c.bg}">${c.logo(c,.95)}</div>`;
    case 'quote': return `<div class="post" ${d}background:${i%2?c.soft:c.deep};color:${i%2?c.ink:c.acc}"><div style="font-family:'Frank Ruhl Libre';font-size:15cqw">${p.x}</div></div>`;
    case 'tip': return `<div class="post" ${d}background:${c.acc};color:#fff"><span class="ic">❐</span><div><div style="font-size:9cqw;letter-spacing:.1em;opacity:.8;margin-bottom:6%">טיפ</div><div style="font-weight:700;font-size:12.5cqw;line-height:1.1">${p.x}</div><div style="font-size:8cqw;margin-top:9%;opacity:.8">החליקי ←</div></div></div>`;
    case 'ba': return `<div class="post" ${d}background:${c.bg};color:${c.ink};padding:0;grid-template-rows:1fr auto">
       <div style="display:grid;grid-template-columns:1fr 1fr;width:100%;height:100%">
        <div style="background:radial-gradient(circle at 50% 55%,#cfa48c 0 32%,#b98a70 33% 37%,${c.soft} 38%);display:grid;align-items:end;font-size:8cqw;padding-bottom:6%;filter:saturate(.6) contrast(.9)">לפני</div>
        <div style="background:radial-gradient(circle at 50% 55%,#d9b59e 0 32%,#c99c84 33% 37%,${c.soft} 38%);display:grid;align-items:end;font-size:8cqw;padding-bottom:6%;filter:saturate(.7)">אחרי</div></div>
       <div style="font-size:8cqw;padding:5% 0;width:100%;background:${c.bg}">${p.x}</div></div>`;
    case 'reel': return `<div class="post" ${d}background:linear-gradient(160deg,${c.deep},${c.soft});color:#fff"><span class="ic">▶</span><div><div style="width:22cqw;height:22cqw;margin:0 auto 10%;border-radius:50%;border:1.5px solid #fff;display:grid;place-items:center;font-size:9cqw">▶</div><div style="font-weight:700;font-size:12cqw">${p.x}</div></div></div>`;
    case 'team': return `<div class="post" ${d}background:${c.soft};color:${c.ink};align-content:end;padding-bottom:10%">
       <div style="position:absolute;bottom:26%;left:50%;translate:-50% 0;width:56%;height:62%;border-radius:999px 999px 0 0;background:${c.bg};overflow:hidden">
         <div style="position:absolute;left:50%;top:22%;translate:-50% 0;width:42%;aspect-ratio:1;border-radius:50%;background:${c.acc};opacity:.55"></div>
         <div style="position:absolute;left:50%;bottom:-20%;translate:-50% 0;width:84%;height:52%;border-radius:50% 50% 0 0;background:${c.acc};opacity:.55"></div></div>
       <div style="position:relative;font-family:'Frank Ruhl Libre';font-size:12cqw">${p.x}</div><div style="position:relative;font-size:8cqw;opacity:.75">${p.y}</div></div>`;
    case 'review': return `<div class="post" ${d}background:${c.bg};color:${c.ink}"><div><div style="color:${c.acc};font-size:9cqw;letter-spacing:.2em">★★★★★</div><div style="font-size:10.5cqw;margin:8% 0;line-height:1.25">${p.x}</div><div style="font-size:8cqw;opacity:.7">${p.y}</div></div></div>`;
    case 'note': return `<div class="post" ${d}background:${c.soft}"><div style="background:#FBF8EE;width:86%;padding:9% 8%;rotate:${i%2?2:-2.5}deg;box-shadow:0 2px 6px rgba(0,0,0,.15);font-family:'Amatic SC';font-weight:700;font-size:13cqw;line-height:1.05;color:#33415c">${p.x}<div style="text-align:left;margin-top:6%">${p.y}</div></div></div>`;
  }
}

function igHTML(c){
  return `<div class="island"></div><div class="ig">
    <div class="bar"><span>≡</span><div>${c.handle} ˅</div><span>⊕</span></div>
    <div class="prof"><div class="avatar"><div style="background:${c.bg}">${c.logo(c,1.25)}</div></div>
      <div class="stats"><div><b>${c.stats[0]}</b>פוסטים</div><div><b>${c.stats[1]}</b>עוקבים</div><div><b>${c.stats[2]}</b>במעקב</div></div></div>
    <div class="bio"><b>${c.name}</b><div class="cat">${c.place.split('·')[0]}</div>${c.bio}</div>
    <div class="acts"><div class="fol">מעקב</div><div>הודעה</div><div>טלפון</div></div>
    <div class="hl">${c.hl.map(h=>`<div><i><span style="background:${c.soft};color:${c.ink}">${h[1]}</span></i>${h[0]}</div>`).join('')}</div>
    <div class="tabs"><div>▦</div><div>▷</div><div>◫</div></div>
    <div class="grid">${c.posts.map((p,i)=>postHTML(c,p,i)).join('')}</div></div>`;
}

function cardHTML(c, i){
  return `<button class="clinic reveal" data-i="${i}" style="background:${c.bg};color:${c.ink};transition-delay:${i*.08}s">
    <div class="logo-area">${c.logo(c)}</div>
    <div class="meta" style="background:${c.dark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.035)'};border-top:1px solid ${c.acc}55"><div><h3>${c.name}</h3><small>${c.place}</small></div><span class="open" style="background:${c.ink};color:${c.bg}">↗</span></div>
  </button>`;
}
