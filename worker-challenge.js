// Yaqeen page publisher — Cloudflare Worker
// POST /publish {key, name, male, forSelf, relation, message, photo}
//   -> builds the sadaqa page from the app's own template and commits it to
//      hossamelramly3-gif/hossamelramly3-gif.github.io under s/<slug>/
//   -> returns {ok:true, url}
// Secrets: GH_TOKEN (fine-grained PAT, Contents RW on that repo only),
//          APP_KEY  (shared key the Yaqeen app sends; a speed bump only —
//                    the page content is fully template-built from data),
//          LLM_API_KEY (Gemini key for POST/GET /ask; dashboard secret only).
// Vars: LLM_PROVIDER=gemini, LLM_MODEL=gemini-3.8-flash.

const REPO = 'hossamelramly3-gif/hossamelramly3-gif.github.io';
const SITE = 'https://hossamelramly3-gif.github.io';
const SURAHS = {"names": ["ٱلْفَاتِحَةِ", "ٱلْبَقَرَةِ", "آلِ عِمْرَانَ", "ٱلنِّسَاءِ", "ٱلْمَائِدَةِ", "ٱلْأَنْعَامِ", "ٱلْأَعْرَافِ", "ٱلْأَنفَالِ", "ٱلتَّوْبَةِ", "يُونُسَ", "هُودٍ", "يُوسُفَ", "ٱلرَّعْدِ", "إِبْرَاهِيمَ", "ٱلْحِجْرِ", "ٱلنَّحْلِ", "ٱلْإِسْرَاءِ", "ٱلْكَهْفِ", "مَرْيَمَ", "طه", "ٱلْأَنۢبِيَاءِ", "ٱلْحَجِّ", "ٱلْمُؤْمِنُونَ", "ٱلنُّورِ", "ٱلْفُرْقَانِ", "ٱلشُّعَرَاءِ", "ٱلنَّمْلِ", "ٱلْقَصَصِ", "ٱلْعَنكَبُوتِ", "ٱلرُّومِ", "لُقْمَانَ", "ٱلسَّجْدَةِ", "ٱلْأَحْزَابِ", "سَبَإٍ", "فَاطِرٍ", "يسٓ", "ٱلصَّافَّاتِ", "صٓ", "ٱلزُّمَرِ", "غَافِرٍ", "فُصِّلَتْ", "ٱلشُّورَىٰ", "ٱلزُّخْرُفِ", "ٱلدُّخَانِ", "ٱلْجَاثِيَةِ", "ٱلْأَحْقَافِ", "مُحَمَّدٍ", "ٱلْفَتْحِ", "ٱلْحُجُرَاتِ", "قٓ", "ٱلذَّارِيَاتِ", "ٱلطُّورِ", "ٱلنَّجْمِ", "ٱلْقَمَرِ", "ٱلرَّحْمَٰنِ", "ٱلْوَاقِعَةِ", "ٱلْحَدِيدِ", "ٱلْمُجَادِلَةِ", "ٱلْحَشْرِ", "ٱلْمُمْتَحَنَةِ", "ٱلصَّفِّ", "ٱلْجُمُعَةِ", "ٱلْمُنَافِقُونَ", "ٱلتَّغَابُنِ", "ٱلطَّلَاقِ", "ٱلتَّحْرِيمِ", "ٱلْمُلْكِ", "ٱلْقَلَمِ", "ٱلْحَاقَّةِ", "ٱلْمَعَارِجِ", "نُوحٍ", "ٱلْجِنِّ", "ٱلْمُزَّمِّلِ", "ٱلْمُدَّثِّرِ", "ٱلْقِيَامَةِ", "ٱلْإِنسَانِ", "ٱلْمُرْسَلَاتِ", "ٱلنَّبَإِ", "ٱلنَّازِعَاتِ", "عَبَسَ", "ٱلتَّكْوِيرِ", "ٱلْإِنفِطَارِ", "ٱلْمُطَفِّفِينَ", "ٱلْإِنشِقَاقِ", "ٱلْبُرُوجِ", "ٱلطَّارِقِ", "ٱلْأَعْلَىٰ", "ٱلْغَاشِيَةِ", "ٱلْفَجْرِ", "ٱلْبَلَدِ", "ٱلشَّمْسِ", "ٱللَّيْلِ", "ٱلضُّحَىٰ", "ٱلشَّرْحِ", "ٱلتِّينِ", "ٱلْعَلَقِ", "ٱلْقَدْرِ", "ٱلْبَيِّنَةِ", "ٱلزَّلْزَلَةِ", "ٱلْعَادِيَاتِ", "ٱلْقَارِعَةِ", "ٱلتَّكَاثُرِ", "ٱلْعَصْرِ", "ٱلْهُمَزَةِ", "ٱلْفِيلِ", "قُرَيْشٍ", "ٱلْمَاعُونِ", "ٱلْكَوْثَرِ", "ٱلْكَافِرُونَ", "ٱلنَّصْرِ", "ٱلْمَسَدِ", "ٱلْإِخْلَاصِ", "ٱلْفَلَقِ", "ٱلنَّاسِ"], "ayahs": [7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98, 135, 112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88, 75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96, 29, 22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6]};
const JAWAMI = ["اللَّهُمَّ آتِنَا فِي الدُّنْيَا حَسَنَةً، وَفِي الْآخِرَةِ حَسَنَةً، وَقِنَا عَذَابَ النَّارِ.", "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى.", "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ.", "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ زَوَالِ نِعْمَتِكَ، وَتَحَوُّلِ عَافِيَتِكَ، وَفُجَاءَةِ نِقْمَتِكَ، وَجَمِيعِ سَخَطِكَ.", "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ.", "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ.", "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عِلْمٍ لَا يَنْفَعُ، وَمِنْ قَلْبٍ لَا يَخْشَعُ، وَمِنْ نَفْسٍ لَا تَشْبَعُ، وَمِنْ دَعْوَةٍ لَا يُسْتَجَابُ لَهَا.", "اللَّهُمَّ أَصْلِحْ لِي دِينِي الَّذِي هُوَ عِصْمَةُ أَمْرِي، وَأَصْلِحْ لِي دُنْيَايَ الَّتِي فِيهَا مَعَاشِي، وَأَصْلِحْ لِي آخِرَتِي الَّتِي فِيهَا مَعَادِي.", "يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ.", "اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي.", "اللَّهُمَّ اغْفِرْ لِي ذَنْبِي كُلَّهُ، دِقَّهُ وَجِلَّهُ، وَأَوَّلَهُ وَآخِرَهُ، وَعَلَانِيَتَهُ وَسِرَّهُ.", "اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ خَيْرِ مَا سَأَلَكَ عَبْدُكَ وَنَبِيُّكَ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا عَاذَ بِهِ عَبْدُكَ وَنَبِيُّكَ."];
const TEMPLATE = "<!DOCTYPE html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>صدقة جارية عن %%NAME%% | صدقة جارية — يقين</title>\n%%OGTAGS%%\n<style>\n*{box-sizing:border-box}\nbody{margin:0;font-family:'Segoe UI',Tahoma,Arial,sans-serif;background:#f6f1e7;color:#1d2420}\n.wrap{max-width:560px;margin:0 auto;padding:14px 12px 30px}\n.hero{background:linear-gradient(160deg,#0d2b1e,#071a12);border-radius:26px;padding:22px 18px 20px;text-align:center;color:#f3efe4;box-shadow:0 10px 30px rgba(7,26,18,.35)}\n.badge{display:inline-block;background:rgba(215,173,87,.16);color:#e8cf8f;border:1px solid rgba(215,173,87,.5);padding:5px 14px;border-radius:999px;font-size:13px;font-weight:700}\n.photo{width:118px;height:118px;border-radius:50%;object-fit:cover;border:3px solid #d7ad57;margin:16px auto 10px;display:block;background:#123524}\n.photo.letter{display:flex;align-items:center;justify-content:center;font-size:52px;color:#d7ad57;font-weight:900}\n.magh{color:#cfd8cf;font-size:14px;margin:2px 0}\nh1{margin:4px 0 2px;font-size:30px;color:#fff}\n.since{color:#aebba9;font-size:13.5px;margin:2px 0 12px}\n.duaframe{border:1.6px dashed #d7ad57;border-radius:16px;padding:12px 14px;color:#f0e3bb;font-size:16.5px;line-height:2;background:rgba(215,173,87,.07)}\n.radio{margin-top:12px;background:linear-gradient(160deg,#0d2b1e,#071a12);border-radius:20px;padding:13px 16px;display:flex;align-items:center;gap:12px;color:#f3efe4}\n.radio .t{flex:1}.radio b{font-size:16px}.radio small{display:block;color:#aebba9;margin-top:2px}\n.gold{background:#d7ad57;color:#231a02;border:none;border-radius:999px;padding:10px 20px;font-size:15px;font-weight:800;cursor:pointer}\n.tabs{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:14px 0 12px}\n.tab{background:#fff;border:1.4px solid #ddd3ba;color:#5a6157;border-radius:15px;padding:12px 6px;font-size:15px;font-weight:800;cursor:pointer}\n.tab.on{background:#0d2b1e;color:#fff;border-color:#0d2b1e}\n.card{background:#fff;border:1px solid #e7dcbc;border-radius:20px;padding:16px;margin-bottom:12px;box-shadow:0 3px 12px rgba(60,50,10,.05)}\n.card h3{margin:0 0 6px;font-size:17px;color:#0d2b1e}\n.mut{color:#7a8078;font-size:13px}\n.circle{width:170px;height:170px;border-radius:50%;border:3px solid #d7ad57;background:radial-gradient(circle at 35% 30%,#fdf6da,#f3e3ae);margin:12px auto;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}\n.circle b{font-size:21px;color:#6b5410}.circle span{font-size:34px;font-weight:900;color:#0d2b1e}\n.chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:8px 0}\n.chip{border:1.4px solid #d7ad57;background:#fff;color:#6b5410;border-radius:999px;padding:7px 14px;font-weight:800;cursor:pointer;font-size:14px}\n.chip.on{background:#d7ad57;color:#231a02}\n.btnrow{display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap}\n.btn{border:1.4px solid #0d2b1e;background:#0d2b1e;color:#fff;border-radius:999px;padding:9px 18px;font-weight:800;cursor:pointer;font-size:14px}\n.btn.light{background:#fff;color:#0d2b1e}\n.dua{border:1px solid #eee0b8;background:#fffdf4;border-radius:15px;padding:12px 14px;margin-bottom:9px}\n.dua p{margin:0 0 8px;font-size:16.5px;line-height:2.05}\n.dua .row{display:flex;gap:8px}\n.mini{border:1px solid #d7ad57;background:#fff;color:#6b5410;border-radius:999px;padding:5px 13px;font-size:13px;font-weight:700;cursor:pointer}\n.subtabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}\n.srow{display:flex;justify-content:space-between;padding:11px 6px;border-bottom:1px solid #f0e8cf;cursor:pointer;font-size:15.5px}\n.srow.play{color:#0d2b1e;font-weight:800}\ninput,textarea{width:100%;border:1.4px solid #ddd3ba;border-radius:12px;padding:11px;font-size:15px;font-family:inherit;background:#fffdf8}\ntextarea{min-height:74px}\n.guest{border-right:3px solid #d7ad57;background:#fffdf4;border-radius:10px;padding:10px 12px;margin-bottom:9px}\n.guest b{color:#0d2b1e}.guest p{margin:4px 0 2px;line-height:1.9}\n.sharegrid{display:grid;grid-template-columns:1fr 1fr;gap:9px}\n.sharegrid button{border:none;border-radius:14px;padding:13px 6px;font-size:15px;font-weight:800;cursor:pointer;color:#fff}\n.wa{background:#25d366}.fb{background:#1877f2}.tg{background:#229ed9}.x{background:#000}.cp{background:#0d2b1e}\n.foot{text-align:center;margin-top:20px}\n.foot .logo{width:74px;height:74px;object-fit:contain}\n.foot .line{font-weight:900;color:#0d2b1e;font-size:16px;margin-top:4px}\n.foot .ayah{font-size:18.5px;color:#6b5410;line-height:2.1;margin:10px 6px;font-weight:700}\n.foot .dev{color:#7a8078;font-size:13.5px;margin-top:6px}\n#toast{position:fixed;bottom:22px;right:50%;transform:translateX(50%);background:#0d2b1e;color:#fff;padding:10px 18px;border-radius:999px;font-size:14px;opacity:0;transition:.3s;pointer-events:none;z-index:9}\naudio{width:100%;margin-top:10px}\n.hide{display:none}\n@font-face{font-family:'MushafHafs';src:url(data:font/ttf;base64,%%FONT%%) format('truetype')}\n.qtext{font-family:'MushafHafs',serif;line-height:2.35;text-align:justify;color:#1d2420}\n.qhead{text-align:center;font-weight:900;color:#0d2b1e;font-size:20px;margin:8px 0 4px}\n.qbism{text-align:center;font-family:'MushafHafs',serif;font-size:23px;color:#0d2b1e;margin-bottom:8px}\n.qbar{display:flex;gap:8px;align-items:center;margin-bottom:10px}\n.qbar select{flex:1}\n.qbtn{border:1.4px solid #d7ad57;background:#fff;color:#6b5410;border-radius:10px;padding:9px 13px;font-weight:800;cursor:pointer;font-size:15px}\nselect{border:1.4px solid #ddd3ba;border-radius:12px;padding:10px;font-size:15px;font-family:inherit;background:#fffdf8}\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n  <div class=\"hero\">\n    <span class=\"badge\">🤍 صدقة جارية</span>\n    %%PHOTO%%\n    <div class=\"magh\">%%SUBTITLE%%</div>\n    <h1>%%NAME%%</h1>\n    <div class=\"since\">%%MESSAGE%%</div>\n    <div class=\"duaframe\">%%HERODUA%%</div>\n  </div>\n\n  <div class=\"radio\">\n    <div style=\"font-size:26px\">📻</div>\n    <div class=\"t\"><b>إذاعة القرآن الكريم</b><small>بث مباشر من القاهرة 24 ساعة</small></div>\n    <button class=\"gold\" id=\"radioBtn\" onclick=\"toggleRadio()\">▶ استماع</button>\n    <audio id=\"radioAudio\" src=\"https://stream.radiojar.com/8s5u5tpdtwzuv\" preload=\"none\"></audio>\n  </div>\n\n  <div class=\"tabs\">\n    <button class=\"tab on\" data-t=\"duas\" onclick=\"openTab('duas')\">🤲 الأدعية والسبحة</button>\n    <button class=\"tab\" data-t=\"mushaf\" onclick=\"openTab('mushaf')\">📖 المصحف كاملاً</button>\n    <button class=\"tab\" data-t=\"guest\" onclick=\"openTab('guest')\">🕊️ دفتر دعاء من الزوار</button>\n    <button class=\"tab\" data-t=\"share\" onclick=\"openTab('share')\">📲 المشاركة</button>\n  </div>\n\n  <section id=\"tab-duas\">\n    <div class=\"card\" style=\"text-align:center\">\n      <h3>🕊️ سبحة هدية</h3>\n      <div class=\"mut\">كل تسبيحة هدية تصل بإذن الله إلى ميزان حسنات صاحب الصفحة</div>\n      <div class=\"circle\" onclick=\"inc()\"><b id=\"dhikrName\">سبحان الله</b><span id=\"count\">0</span><small class=\"mut\">سبِّح</small></div>\n      <div class=\"chips\" id=\"dhikrChips\"></div>\n      <div class=\"mut\" id=\"savedLine\"></div>\n      <div class=\"btnrow\">\n        <button class=\"btn light\" onclick=\"resetCounts()\">↺ تصفير العداد</button>\n        <button class=\"btn\" onclick=\"saveBalance()\">💾 حفظ وتسجيل في ميزان الحسنات</button>\n      </div>\n    </div>\n    <div class=\"card\">\n      <h3>🤲 أدعية لصاحب الصفحة</h3>\n      %%DUAS%%\n    </div>\n    <div class=\"card\">\n      <h3>✨ جوامع الدعاء</h3>\n      %%JAWAMI%%\n    </div>\n  </section>\n\n  <section id=\"tab-mushaf\" class=\"hide\">\n    <div class=\"card\">\n      <div class=\"chips\" style=\"justify-content:flex-start\">\n        <button class=\"chip on\" id=\"modeRead\" onclick=\"mushafMode('read')\">📜 المصحف المقروء</button>\n        <button class=\"chip\" id=\"modeListen\" onclick=\"mushafMode('listen')\">🎧 المصحف المرتل</button>\n      </div>\n      <div id=\"mushafRead\">\n        <div class=\"mut\" style=\"margin-bottom:10px\">مصحف المدينة بالرسم العثماني وخط مجمّع الملك فهد — اقرأ بنية أن يصل الأجر لصاحب الصفحة.</div>\n        <div class=\"qbar\">\n          <select id=\"surahSelect\" onchange=\"renderSurah(parseInt(this.value))\"></select>\n          <button class=\"qbtn\" onclick=\"qFont(2)\">＋</button>\n          <button class=\"qbtn\" onclick=\"qFont(-2)\">－</button>\n        </div>\n        <div id=\"qview\"></div>\n      </div>\n      <div id=\"mushafListen\" class=\"hide\">\n        <h3>🎧 المصحف المرتل — مشاري راشد العفاسي</h3>\n        <div class=\"mut\">استمع بنية أن يصل الأجر لصاحب الصفحة. اضغط على أي سورة للتشغيل.</div>\n        <audio id=\"surahAudio\" controls preload=\"none\"></audio>\n        %%SURAHS%%\n      </div>\n    </div>\n  </section>\n\n  <section id=\"tab-guest\" class=\"hide\">\n    <div class=\"card\">\n      <h3>🕊️ دفتر دعاء من الزوار</h3>\n      <div class=\"mut\" id=\"gbNote\">اكتب كلماتك الطيبة ودعواتك لصاحب الصفحة، وستبقى هنا تذكّر به كل زائر.</div>\n      <div style=\"height:10px\"></div>\n      <input id=\"gName\" placeholder=\"اسمك الكريم\">\n      <div style=\"height:8px\"></div>\n      <textarea id=\"gText\" placeholder=\"رسالتك / دعاؤك لصاحب الصفحة...\"></textarea>\n      <div style=\"height:10px\"></div>\n      <button class=\"btn\" style=\"width:100%\" onclick=\"addGuest()\">✍️ نشر رسالتك</button>\n      <div style=\"height:14px\"></div>\n      <div id=\"guestList\"></div>\n    </div>\n  </section>\n\n  <section id=\"tab-share\" class=\"hide\">\n    <div class=\"card\">\n      <h3>📲 شارك الأجر</h3>\n      <div class=\"mut\">شارك هذه الصفحة مع أهلك وأصدقائك، فكل من دعا لصاحبها أو قرأ له قرآناً يصله الأجر بإذن الله. شارك الرابط وستظهر صورة الفقيد واسمه معه.</div>\n      <div style=\"height:12px\"></div>\n      <button class=\"btn\" style=\"width:100%;margin-bottom:10px\" onclick=\"sharePageFile()\">🔗 مشاركة رابط الصفحة</button>\n      <div class=\"sharegrid\">\n        <button class=\"wa\" onclick=\"shareTo('wa')\">💬 واتساب</button>\n        <button class=\"fb\" onclick=\"shareTo('fb')\">📘 فيسبوك</button>\n        <button class=\"tg\" onclick=\"shareTo('tg')\">✈️ تيليجرام</button>\n        <button class=\"x\" onclick=\"shareTo('x')\">𝕏 تويتر</button>\n        <button class=\"cp\" onclick=\"shareNative()\">🔗 مشاركة</button>\n        <button class=\"cp\" onclick=\"copyPageText()\">🔗 نسخ رابط الصفحة</button>\n      </div>\n    </div>\n  </section>\n\n  <div class=\"foot\">\n    %%LOGO%%\n    <div class=\"line\">تطبيق يقين : رفيق المسلم في يومه</div>\n    <div class=\"ayah\">﴿وَالْبَاقِيَاتُ الصَّالِحَاتُ خَيْرٌ عِندَ رَبِّكَ ثَوَابًا وَخَيْرٌ أَمَلًا﴾</div>\n    <div class=\"dev\">برمجة وتطوير : حسام الرملي - Hossam Elramly</div>\n  </div>\n</div>\n<div id=\"toast\"></div>\n<script>\nvar KEY='sadaqa_%%KEY%%';\nfunction openTab(t){document.querySelectorAll('.tab').forEach(function(b){b.classList.toggle('on',b.dataset.t===t)});['duas','mushaf','guest','share'].forEach(function(x){document.getElementById('tab-'+x).classList.toggle('hide',x!==t)});}\nfunction toast(m){var t=document.getElementById('toast');t.textContent=m;t.style.opacity=1;setTimeout(function(){t.style.opacity=0},2200);}\nvar dhikrs=['سبحان الله','الحمد لله','الله أكبر'];\nvar store=JSON.parse(localStorage.getItem(KEY)||'{}');\nvar counts=store.counts||{};dhikrs.forEach(function(d){if(counts[d]==null)counts[d]=0});\nvar saved=store.saved||0;var cur=dhikrs[0];\nfunction renderChips(){var c=document.getElementById('dhikrChips');c.innerHTML='';dhikrs.forEach(function(d){var b=document.createElement('button');b.className='chip'+(d===cur?' on':'');b.textContent=d+' ('+counts[d]+')';b.onclick=function(){cur=d;render()};c.appendChild(b)});}\nfunction render(){document.getElementById('dhikrName').textContent=cur;document.getElementById('count').textContent=counts[cur];document.getElementById('savedLine').textContent=saved>0?('المسجل في ميزان الحسنات: '+saved+' تسبيحة 🤍'):'';renderChips();}\nfunction persist(){localStorage.setItem(KEY,JSON.stringify({counts:counts,saved:saved}));}\nfunction inc(){counts[cur]++;persist();render();}\nfunction resetCounts(){dhikrs.forEach(function(d){counts[d]=0});persist();render();toast('تم تصفير العداد');}\nfunction saveBalance(){var t=0;dhikrs.forEach(function(d){t+=counts[d]});if(t===0){toast('سبِّح أولاً ثم احفظ');return;}saved+=t;dhikrs.forEach(function(d){counts[d]=0});persist();render();toast('تم التسجيل في ميزان الحسنات 🤍 تقبل الله');}\nrender();\nfunction copyText(txt,msg){if(navigator.clipboard){navigator.clipboard.writeText(txt).then(function(){toast(msg)});}else{var ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();toast(msg);}}\nfunction duaText(btn){return btn.closest('.dua').querySelector('p').textContent;}\nfunction copyDua(btn){copyText(duaText(btn),'✅ تم نسخ الدعاء! شاركه صدقةً جارية 🤍');}\nfunction shareDua(btn){shareNative();}\nvar ra=document.getElementById('radioAudio');\nfunction toggleRadio(){var b=document.getElementById('radioBtn');if(ra.paused){ra.play();b.textContent='⏸ إيقاف';}else{ra.pause();b.textContent='▶ استماع';}}\nvar sa=document.getElementById('surahAudio');\nfunction playSurah(num,row){sa.src='https://server8.mp3quran.net/afs/'+num+'.mp3';sa.play();document.querySelectorAll('.srow').forEach(function(r){r.classList.remove('play')});row.classList.add('play');}\nvar QURAN=null;var qPending=false;\nfunction ensureQuran(){if(QURAN||qPending)return;qPending=true;fetch('https://hossamelramly3-gif.github.io/assets/quran.json').then(function(r){return r.json()}).then(function(j){QURAN=j;qPending=false;renderSurah(qcur);}).catch(function(){qPending=false;document.getElementById('qview').innerHTML='<div class=\"mut\" style=\"text-align:center\">تعذّر تحميل المصحف — تحقّق من الاتصال بالإنترنت</div>';});}\nvar SURNAMES=%%SURNAMES%%;\nvar qfs=25;var qcur=1;\n(function(){var sel=document.getElementById('surahSelect');SURNAMES.forEach(function(n,i){var o=document.createElement('option');o.value=i+1;o.textContent=(i+1)+'. سورة '+n;sel.appendChild(o);});})();\nfunction mushafMode(m){document.getElementById('mushafRead').classList.toggle('hide',m!=='read');document.getElementById('mushafListen').classList.toggle('hide',m!=='listen');document.getElementById('modeRead').classList.toggle('on',m==='read');document.getElementById('modeListen').classList.toggle('on',m==='listen');}\nfunction renderSurah(n){qcur=n;if(!QURAN){document.getElementById('qview').innerHTML='<div class=\"mut\" style=\"text-align:center\">جارٍ تحميل المصحف…</div>';ensureQuran();return;}var bis=(n!==1&&n!==9)?'<div class=\"qbism\">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>':'';document.getElementById('qview').innerHTML='<div class=\"qhead\">سورة '+SURNAMES[n-1]+'</div>'+bis+'<p class=\"qtext\" style=\"font-size:'+qfs+'px\">'+QURAN[n-1]+'</p>';}\nfunction qFont(d){qfs=Math.min(38,Math.max(17,qfs+d));renderSurah(qcur);}\nrenderSurah(1);\nvar GB_KIND='sadaqa';\nvar GB_SLUG=(location.pathname.match(/\\/(?:m|s)\\/([a-z0-9-]{8,40})\\//)||[])[1]||'%%GBSLUG%%';\nvar GB_API='https://yaqeen-publisher.hossam-elramly2.workers.dev';\nvar gbShared=[];\nfunction guests(){try{return JSON.parse(localStorage.getItem(KEY+'_guest')||'[]');}catch(e){return[];}}\nfunction gbEsc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\"/g,'&quot;');}\nfunction gbDate(ts){try{return new Date(ts).toLocaleDateString('ar-EG');}catch(e){return '';}}\nfunction gbNote(){var n=document.getElementById('gbNote');if(!n)return;n.textContent=GB_SLUG?'اكتب كلماتك الطيبة ودعواتك، وستظهر رسالتك لكل زوار هذه الصفحة ولصاحبها 🤍':'اكتب كلماتك الطيبة ودعواتك، وستبقى هنا تذكّر به كل زائر (تُحفظ الرسائل على هذا الجهاز).';}\nfunction renderGuests(){var l=document.getElementById('guestList');var pend=guests().filter(function(e){return e.pending;});var all=pend.concat(gbShared);if(!all.length){l.innerHTML='<div class=\"mut\" style=\"text-align:center\">كن أول من يكتب دعوة لصاحب الصفحة 🤍</div>';return;}l.innerHTML=all.map(function(e){return '<div class=\"guest\"><b>'+gbEsc(e.n)+'</b><p>'+gbEsc(e.t)+'</p><small class=\"mut\">'+gbEsc(e.d||gbDate(e.ts))+(e.pending?' — بانتظار الإرسال':'')+'</small></div>';}).join('');}\nfunction gbLoad(){if(!GB_SLUG){renderGuests();return;}fetch(GB_API+'/guestbook/list?slug='+encodeURIComponent(GB_SLUG)+'&kind='+GB_KIND).then(function(r){return r.json();}).then(function(j){if(j&&j.ok){gbShared=(j.entries||[]).map(function(e){return {n:e.n,t:e.t,ts:e.ts};});renderGuests();}}).catch(function(){});}\nfunction gbSend(n,t){return fetch(GB_API+'/guestbook/add',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:GB_SLUG,kind:GB_KIND,name:n,text:t})}).then(function(r){return r.json().then(function(j){return {st:r.status,j:j};});});}\nfunction gbQueue(n,t){var g=guests();g.unshift({n:n,t:t,d:new Date().toLocaleDateString('ar-EG'),pending:true});try{localStorage.setItem(KEY+'_guest',JSON.stringify(g));}catch(e){}renderGuests();toast('تعذر الإرسال دلوقتي — رسالتك محفوظة وستُرسل عند عودة الاتصال');}\nfunction gbFlush(){if(!GB_SLUG)return;var g=guests();var pend=g.filter(function(e){return e.pending;});if(!pend.length)return;var e=pend[pend.length-1];gbSend(e.n,e.t).then(function(x){if(x.j&&x.j.ok){var g2=guests().filter(function(y){return !(y.pending&&y.n===e.n&&y.t===e.t);});try{localStorage.setItem(KEY+'_guest',JSON.stringify(g2));}catch(err){}gbShared.unshift({n:x.j.entry.n,t:x.j.entry.t,ts:x.j.entry.ts});renderGuests();gbFlush();}}).catch(function(){});}\nfunction addGuest(){var n=document.getElementById('gName').value.trim();var t=document.getElementById('gText').value.trim();if(!n||!t){toast('اكتب اسمك ورسالتك');return;}n=n.slice(0,60);t=t.slice(0,500);if(!GB_SLUG){var g=guests();g.unshift({n:n,t:t,d:new Date().toLocaleDateString('ar-EG')});try{localStorage.setItem(KEY+'_guest',JSON.stringify(g));}catch(e){}document.getElementById('gText').value='';renderGuests();toast('تم نشر رسالتك — جزاك الله خيراً 🤍');return;}gbSend(n,t).then(function(x){if(x.j&&x.j.ok){gbShared.unshift({n:x.j.entry.n,t:x.j.entry.t,ts:x.j.entry.ts});document.getElementById('gText').value='';renderGuests();toast('تم نشر رسالتك — جزاك الله خيراً 🤍');}else if(x.st===429){toast('استنى شوية وحاول تاني');}else{gbQueue(n,t);document.getElementById('gText').value='';}}).catch(function(){gbQueue(n,t);document.getElementById('gText').value='';});}\ngbNote();renderGuests();gbLoad();gbFlush();\nvar pageText='صفحة صدقة جارية عن %%NAME%% — %%HERODUA%%. ادعوا لصاحبها بالخير والبركة 🤍 (من تطبيق يقين)';\nfunction shareTo(w){var u='';var t=encodeURIComponent(location.href);if(w==='wa')u='https://wa.me/?text='+t;if(w==='fb')u='https://www.facebook.com/sharer/sharer.php?u='+t;if(w==='tg')u='https://t.me/share/url?url='+t;if(w==='x')u='https://twitter.com/intent/tweet?url='+t;window.open(u,'_blank');}\nfunction shareNative(){if(navigator.share){navigator.share({title:document.title,url:location.href});}else{copyText(location.href,'تم نسخ رابط الصفحة');}}\nfunction sharePageFile(){try{var blob=new Blob(['<!DOCTYPE html>\\n'+document.documentElement.outerHTML],{type:'text/html'});var f=new File([blob],'sadaqa-page.html',{type:'text/html'});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:document.title});}else{toast('المتصفح لا يدعم مشاركة الملفات — ابعت ملف الصفحة من تطبيق يقين');}}catch(e){toast('غير متاح في هذا المتصفح');}}\nfunction copyPageText(){copyText(location.href,'تم نسخ رابط الصفحة');}\n</script>\n</body>\n</html>";

function esc(s){return String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');}

// صورة المعاينة الموحّدة لكل روابط يقين المشتركة (ملف ثابت في جذر الموقع).
const OG_IMAGE = SITE + '/og-image.jpg';

// وسوم Open Graph + Twitter Card لمعاينة الرابط في واتساب/فيسبوك.
// القيم تُمرَّر مهروبة بـ esc() فهي آمنة داخل خصائص HTML.
function ogTags(title, desc, url, image){
  const t = esc(String(title||'').slice(0,120));
  const d = esc(String(desc||'').replace(/\s+/g,' ').trim().slice(0,200));
  const u = esc(url); const img = esc(image || OG_IMAGE);
  return '<meta property="og:type" content="website">'
    + '<meta property="og:site_name" content="\u064a\u0642\u064a\u0646">'
    + '<meta property="og:locale" content="ar_EG">'
    + '<meta property="og:title" content="' + t + '">'
    + '<meta property="og:description" content="' + d + '">'
    + '<meta property="og:url" content="' + u + '">'
    + '<meta property="og:image" content="' + img + '">'
    + '<meta property="og:image:width" content="1200">'
    + '<meta property="og:image:height" content="630">'
    + '<meta property="og:image:type" content="image/jpeg">'
    + '<meta name="twitter:card" content="summary_large_image">'
    + '<meta name="twitter:title" content="' + t + '">'
    + '<meta name="twitter:description" content="' + d + '">'
    + '<meta name="twitter:image" content="' + img + '">';
}

function personalizedDua(name, male){
  const hu = male ? 'هُ' : 'هَا', hi = male ? 'هِ' : 'هَا';
  return `اللَّهُمَّ بَارِكْ لِ${name} فِي عُمُرِ${hi} وَصِحَّتِ${hi}، وَارْزُقْ${hu} رِزْقًا حَلَالًا طَيِّبًا وَاسِعًا، وَوَفِّقْ${hu} لِمَا تُحِبُّ وَتَرْضَى، وَاجْعَلِ الْقُرْآنَ رَبِيعَ قَلْبِ${hi} وَنُورَ صَدْرِ${hi}، وَاحْفَظْ${hu} بِحِفْظِكَ مِنْ كُلِّ سُوءٍ، وَبَارِكْ لَ${hu} فِي أَهْلِ${hi} وَمَالِ${hi} وَوَلَدِ${hi}، وَاجْعَلْ عَمَلَ${hu} خَالِصًا لِوَجْهِكَ الْكَرِيمِ.`;
}
function sadaqaDuas(name, male){
  const hu = male ? 'هُ' : 'هَا', hi = male ? 'هِ' : 'هَا';
  return [
    `اللهم بارك لـ${name} في عمر${hi} وصحت${hi}، ومتِّع${hu} بالصحة والعافية ما أحييت${hu}.`,
    `اللهم احفظ ${name} بحفظك، واكلأ${hu} برعايتك، واصرف عن${hu} كل سوء وبلاء.`,
    `اللهم ارزق ${name} رزقًا حلالًا طيبًا واسعًا، وبارك ل${hu} فيما رزقت${hu}.`,
    `اللهم اهدِ ${name} ووفِّق${hu} لما تحب وترضى، وسدِّد خطا${hu} على صراطك المستقيم.`,
    `اللهم اجعل القرآن ربيع قلب ${name}، ونور صدر${hi}، وجلاء حزن${hi}، وذهاب همِّ${hi}.`,
    `اللهم اشفِ ${name} شفاءً لا يغادر سقمًا، وعافِ${hi} في بدن${hi} وسمع${hi} وبصر${hi}.`,
    `اللهم بارك لـ${name} في أهل${hi} ومال${hi} وولد${hi}، واجعلهم قرة عينٍ ل${hu}.`,
    `اللهم أعذ ${name} من الهم والحزن، والعجز والكسل، والبخل والجبن، وضلع الدين وغلبة الرجال.`,
    `اللهم اجعل ${name} من عبادك الصالحين، ومن الذين لا خوفٌ عليهم ولا هم يحزنون.`,
    `اللهم ثبِّت قلب ${name} على دينك، واصرف قلب${hu} إلى طاعتك.`,
    `اللهم اغفر لـ${name} ذنب${hu} كله، دقَّه وجلَّه، وأوله وآخره، وعلانيته وسرَّه.`,
    `اللهم اجعل عمل ${name} خالصًا لوجهك الكريم، وتقبَّل من${hu} صالح الأعمال، واجعلها صدقةً جاريةً ل${hu} في حيات${hi} وبعد ممات${hi}.`
  ];
}
function duaCards(duas){
  return duas.map(d => '<div class="dua"><p>' + esc(d) + '</p><div class="row">'
    + '<button class="mini" onclick="copyDua(this)">📋 نسخ</button>'
    + '<button class="mini" onclick="shareDua(this)">🔗 مشاركة</button></div></div>').join('');
}

async function fetchAsset(path){
  const r = await fetch(SITE + '/assets/' + path, {cf:{cacheTtl:86400, cacheEverything:true}});
  if(!r.ok) throw new Error('asset ' + path + ' ' + r.status);
  return (await r.text()).trim();
}

function b64(bytes){
  let s = '';
  const CH = 0x8000;
  for(let i=0;i<bytes.length;i+=CH) s += String.fromCharCode.apply(null, bytes.subarray(i, i+CH));
  return btoa(s);
}

async function gh(env, path, opts){
  const r = await fetch('https://api.github.com/repos/' + REPO + path, {
    ...opts,
    headers: {Authorization: 'Bearer ' + env.GH_TOKEN, 'User-Agent': 'yaqeen-publisher',
              Accept: 'application/vnd.github+json', 'Content-Type': 'application/json'},
  });
  return r;
}

async function commitFile(env, path, bytes, message){
  // Fast path: Contents API (files up to ~1 MB).
  let r = await gh(env, '/contents/' + path, {method:'PUT',
    body: JSON.stringify({message, content: b64(bytes), branch:'main'})});
  if(r.ok) return;
  // Fallback: Git Data API (blob -> tree -> commit -> ref).
  const ref = await (await gh(env, '/git/ref/heads/main')).json();
  const headSha = ref.object.sha;
  const head = await (await gh(env, '/git/commits/' + headSha)).json();
  const blob = await (await gh(env, '/git/blobs', {method:'POST',
    body: JSON.stringify({content: b64(bytes), encoding:'base64'})})).json();
  const tree = await (await gh(env, '/git/trees', {method:'POST',
    body: JSON.stringify({base_tree: head.tree.sha,
      tree: [{path, mode:'100644', type:'blob', sha: blob.sha}]})})).json();
  const commit = await (await gh(env, '/git/commits', {method:'POST',
    body: JSON.stringify({message, tree: tree.sha, parents:[headSha]})})).json();
  const upd = await gh(env, '/git/refs/heads/main', {method:'PATCH',
    body: JSON.stringify({sha: commit.sha})});
  if(!upd.ok) throw new Error('github commit failed');
}

function slug(){
  const a = 'abcdefghjkmnpqrstuvwxyz23456789';
  const buf = new Uint8Array(10); crypto.getRandomValues(buf);
  return Array.from(buf, x => a[x % a.length]).join('');
}


// صورة معاينة خاصة بالصفحة (صورة صاحبها واسمه — طلب حسام
// ١٥ ديسمبر ٢٠٢٦): التطبيق يبعتها جاهزة، والوسيط ينشرها
// og.jpg بجوار الصفحة. من غيرها ترجع الصورة الموحدة.
async function pageOgImage(env, body, dir, id){
  const raw = body && body.ogImage ? String(body.ogImage).replace(/\s+/g,'') : '';
  if(!raw || raw.length > 1500000 || !/^[A-Za-z0-9+/=]+$/.test(raw)) return OG_IMAGE;
  try {
    const bin = atob(raw);
    const bytes = new Uint8Array(bin.length);
    for(let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    if(bytes.length < 1000 || bytes[0] !== 0xFF || bytes[1] !== 0xD8) return OG_IMAGE;
    await commitFile(env, dir + '/' + id + '/og.jpg', bytes, 'صورة معاينة الصفحة');
    // بصمة الصورة في الرابط: إعادة النشر بصورة جديدة لازم
    // تطلّع معاينة جديدة، وواتساب/فيسبوك بيكاشوا بالرابط.
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const v = Array.from(new Uint8Array(digest).slice(0, 4),
      b => b.toString(16).padStart(2, '0')).join('');
    return SITE + '/' + dir + '/' + id + '/og.jpg?v=' + v;
  } catch(e){ return OG_IMAGE; }
}

async function publish(req, env){
  let body;
  try { body = await req.json(); } catch(e){ return json({ok:false, error:'bad json'}, 400); }
  if(!env.APP_KEY || body.key !== env.APP_KEY) return json({ok:false, error:'unauthorized'}, 401);
  const name = String(body.name||'').trim().slice(0, 80);
  if(!name) return json({ok:false, error:'name required'}, 400);
  const male = body.male !== false;
  const forSelf = body.forSelf !== false;
  const relation = String(body.relation||'').trim().slice(0, 40);
  const message = String(body.message||'').trim().slice(0, 300);
  let photo = null;
  if(body.photo){
    photo = String(body.photo).replace(/\s+/g,'');
    if(photo.length > 1100000 || !/^[A-Za-z0-9+/=]+$/.test(photo)) return json({ok:false, error:'photo too large'}, 400);
  }
  const h = male ? 'ه' : 'ها';
  const subtitle = forSelf ? 'صفحة صدقة جارية لنفسي' : (relation || 'صفحة صدقة جارية');
  const displayMessage = message || ('ادعوا ل' + h + ' بالخير والبركة 🤍');
  const heroDua = 'اللهم بارك في عمر' + h + ' وصحت' + h + ' وارزق' + h
    + ' من واسع فضلك، واجعل عمل' + h + ' خالصًا لوجهك الكريم';
  const photoHtml = photo
    ? '<img class="photo" src="data:image/jpeg;base64,' + photo + '" alt="">'
    : '<div class="photo letter">' + esc(name[0] || '؟') + '</div>';
  const [font, logo] = await Promise.all([fetchAsset('font.b64.txt'), fetchAsset('logo.b64.txt')]);
  const logoHtml = '<img class="logo" src="data:image/png;base64,' + logo + '" alt="يقين">';
  const surahRows = SURAHS.names.map((n, i) =>
    '<div class="srow" onclick="playSurah(\'' + String(i+1).padStart(3,'0') + '\', this)"><span>'
    + (i+1) + '. ' + esc(n) + '</span><span class="mut">' + SURAHS.ayahs[i] + ' آية ▶</span></div>').join('');
  // رابط ثابت لكل صفحة: التطبيق بيبعت slug ثابت خاص بالصفحة،
  // فإعادة النشر بتحدّث نفس الملف ونفس الرابط (التعديلات توصل
  // لكل اللي معاهم الرابط). من غير slug بيتم إنشاء واحد عشوائي.
  const wantSlug = String(body.slug || '').toLowerCase();
  const id = /^[a-z0-9-]{8,40}$/.test(wantSlug) ? wantSlug : slug();
  const allDuas = [personalizedDua(name, male), ...sadaqaDuas(name, male)];
  let html = TEMPLATE;
  const fill = (k, v) => { html = html.split(k).join(v); };
  fill('%%NAME%%', esc(name));
  fill('%%SUBTITLE%%', esc(subtitle));
  fill('%%MESSAGE%%', esc(displayMessage));
  fill('%%HERODUA%%', esc(heroDua));
  fill('%%PHOTO%%', photoHtml);
  fill('%%LOGO%%', logoHtml);
  fill('%%DUAS%%', duaCards(allDuas));
  fill('%%JAWAMI%%', duaCards(JAWAMI));
  fill('%%SURAHS%%', surahRows);
  fill('%%FONT%%', font);
  fill('%%SURNAMES%%', JSON.stringify(SURAHS.names));
  fill('%%KEY%%', id);
  fill('%%GBSLUG%%', id);
  fill('%%OGTAGS%%', ogTags('صدقة جارية عن ' + name + ' | صدقة جارية — يقين', displayMessage, SITE + '/s/' + id + '/', await pageOgImage(env, body, 's', id)));
  const bytes = new TextEncoder().encode(html);
  await commitFile(env, 's/' + id + '/index.html', bytes, 'صفحة صدقة جارية: ' + name);
  return json({ok:true, url: SITE + '/s/' + id + '/'});
}


// ================= دفتر مشترك (guestbook) =================
// دفتر عزاء/دعاء مشترك: أي زائر يضيف اسمه ودعاءه فيظهر لكل
// الزوار ولصاحب الصفحة. التخزين في KV (binding: GUESTBOOK)،
// مفتاح لكل صفحة: gb:<kind>:<slug> وقيمته JSON أحدث أولًا.
const GB_MAX_NAME = 60, GB_MAX_TEXT = 500, GB_STORE_MAX = 200, GB_LIST_MAX = 100;
const gbRateMem = new Map();
function gbClean(s, max){
  return [...String(s || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/[<>]/g, '').trim()]
    .slice(0, max).join('').trim();
}
// مفتاح لكل رسالة (لا قائمة واحدة تُقرأ وتُكتب) حتى لا تضيع رسائل
// عند إضافتين متقاربتين بسبب اتساق KV التدريجي. الوقت المعكوس في
// المفتاح يجعل ترتيب KV المعجمي = الأحدث أولًا مباشرة.
function gbEntryKey(kind, slug, ts){
  const rev = String(9999999999999 - ts).padStart(13, '0');
  const buf = new Uint8Array(4); crypto.getRandomValues(buf);
  const rnd = [...buf].map(b => b.toString(16).padStart(2, '0')).join('');
  return 'gb:' + kind + ':' + slug + ':' + rev + ':' + rnd;
}
async function gbEntries(env, kind, slug){
  if(!env.GUESTBOOK) return null;
  const prefix = 'gb:' + kind + ':' + slug + ':';
  const listed = await env.GUESTBOOK.list({prefix: prefix, limit: GB_LIST_MAX});
  const vals = await Promise.all(listed.keys.map(k => env.GUESTBOOK.get(k.name)));
  const out = [];
  for(const v of vals){
    if(!v) continue;
    try {
      const e = JSON.parse(v);
      if(e && typeof e.n === 'string' && typeof e.t === 'string') out.push(e);
    } catch(err){}
  }
  return out;
}
async function gbPrune(env, kind, slug){
  // سقف التخزين: أحدث 200 رسالة لكل صفحة، الأقدم يُحذف.
  const prefix = 'gb:' + kind + ':' + slug + ':';
  const listed = await env.GUESTBOOK.list({prefix: prefix, limit: 1000});
  if(listed.keys.length <= GB_STORE_MAX) return;
  await Promise.all(listed.keys.slice(GB_STORE_MAX).map(k => env.GUESTBOOK.delete(k.name)));
}
function gbValid(kind, slug){
  return (kind === 'memorial' || kind === 'sadaqa') && /^[a-z0-9-]{8,40}$/.test(slug);
}
async function guestbookList(req, env){
  const u = new URL(req.url);
  const kind = u.searchParams.get('kind') || '';
  const slug = (u.searchParams.get('slug') || '').toLowerCase();
  if(!gbValid(kind, slug)) return json({ok:false, error:'bad kind or slug'}, 400);
  const entries = await gbEntries(env, kind, slug);
  if(entries === null) return json({ok:false, error:'guestbook unavailable'}, 503);
  return json({ok:true, entries: entries.slice(0, GB_LIST_MAX)});
}
async function guestbookAdd(req, env){
  let body;
  try { body = await req.json(); } catch(e){ return json({ok:false, error:'bad json'}, 400); }
  const kind = String(body.kind || '');
  const slug = String(body.slug || '').toLowerCase();
  if(!gbValid(kind, slug)) return json({ok:false, error:'bad kind or slug'}, 400);
  const name = gbClean(body.name, GB_MAX_NAME);
  const text = gbClean(body.text, GB_MAX_TEXT);
  if(!name || !text) return json({ok:false, error:'name and text required'}, 400);
  if(!env.GUESTBOOK) return json({ok:false, error:'guestbook unavailable'}, 503);
  // حد معدل بسيط: مشاركة واحدة كل 30 ثانية لكل IP. قيمة المفتاح
  // هي وقت آخر مشاركة (KV يشترط expirationTtl >= 60، فنقارن الوقت).
  // خريطة داخل النسخة تسبق KV لأن اتساق KV تدريجي بين نقاط الحافة.
  const ip = req.headers.get('CF-Connecting-IP') || 'unknown';
  const rlKey = 'rl:' + ip;
  if(env.GB_RL){
    try {
      const rl = await env.GB_RL.limit({key: ip});
      if(rl && rl.success === false)
        return json({ok:false, error:'rate limited'}, 429);
    } catch(e){}
  }
  const memLast = gbRateMem.get(ip) || 0;
  if(memLast && Date.now() - memLast < 30000)
    return json({ok:false, error:'rate limited'}, 429);
  const last = parseInt(await env.GUESTBOOK.get(rlKey) || '0', 10);
  if(last && Date.now() - last < 30000)
    return json({ok:false, error:'rate limited'}, 429);
  const entry = {n: name, t: text, ts: Date.now()};
  await env.GUESTBOOK.put(gbEntryKey(kind, slug, entry.ts), JSON.stringify(entry));
  await gbPrune(env, kind, slug);
  await env.GUESTBOOK.put(rlKey, String(entry.ts), {expirationTtl: 60});
  gbRateMem.set(ip, entry.ts);
  if(gbRateMem.size > 5000) gbRateMem.clear();
  return json({ok:true, entry: entry});
}

function json(obj, status){
  return new Response(JSON.stringify(obj), {status: status||200,
    headers: {'Content-Type':'application/json', 'Access-Control-Allow-Origin':'*'}});
}


// ================= الباقيات الصالحات (memorial pages) =================
const MTEMPLATE = "<!DOCTYPE html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>صدقة جارية لروح %%NAME%% | الباقيات الصالحات — يقين</title>\n%%OGTAGS%%\n<style>\n*{box-sizing:border-box}\nbody{margin:0;font-family:'Segoe UI',Tahoma,Arial,sans-serif;background:#f6f1e7;color:#1d2420}\n.wrap{max-width:560px;margin:0 auto;padding:14px 12px 30px}\n.hero{background:linear-gradient(160deg,#0d2b1e,#071a12);border-radius:26px;padding:22px 18px 20px;text-align:center;color:#f3efe4;box-shadow:0 10px 30px rgba(7,26,18,.35)}\n.badge{display:inline-block;background:rgba(215,173,87,.16);color:#e8cf8f;border:1px solid rgba(215,173,87,.5);padding:5px 14px;border-radius:999px;font-size:13px;font-weight:700}\n.photo{width:118px;height:118px;border-radius:50%;object-fit:cover;border:3px solid #d7ad57;margin:16px auto 10px;display:block;background:#123524}\n.photo.letter{display:flex;align-items:center;justify-content:center;font-size:52px;color:#d7ad57;font-weight:900}\n.magh{color:#cfd8cf;font-size:14px;margin:2px 0}\nh1{margin:4px 0 2px;font-size:30px;color:#fff}\n.since{color:#aebba9;font-size:13.5px;margin:2px 0 12px}\n.duaframe{border:1.6px dashed #d7ad57;border-radius:16px;padding:12px 14px;color:#f0e3bb;font-size:16.5px;line-height:2;background:rgba(215,173,87,.07)}\n.radio{margin-top:12px;background:linear-gradient(160deg,#0d2b1e,#071a12);border-radius:20px;padding:13px 16px;display:flex;align-items:center;gap:12px;color:#f3efe4}\n.radio .t{flex:1}.radio b{font-size:16px}.radio small{display:block;color:#aebba9;margin-top:2px}\n.gold{background:#d7ad57;color:#231a02;border:none;border-radius:999px;padding:10px 20px;font-size:15px;font-weight:800;cursor:pointer}\n.tabs{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:14px 0 12px}\n.tab{background:#fff;border:1.4px solid #ddd3ba;color:#5a6157;border-radius:15px;padding:12px 6px;font-size:15px;font-weight:800;cursor:pointer}\n.tab.on{background:#0d2b1e;color:#fff;border-color:#0d2b1e}\n.card{background:#fff;border:1px solid #e7dcbc;border-radius:20px;padding:16px;margin-bottom:12px;box-shadow:0 3px 12px rgba(60,50,10,.05)}\n.card h3{margin:0 0 6px;font-size:17px;color:#0d2b1e}\n.mut{color:#7a8078;font-size:13px}\n.circle{width:170px;height:170px;border-radius:50%;border:3px solid #d7ad57;background:radial-gradient(circle at 35% 30%,#fdf6da,#f3e3ae);margin:12px auto;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}\n.circle b{font-size:21px;color:#6b5410}.circle span{font-size:34px;font-weight:900;color:#0d2b1e}\n.chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:8px 0}\n.chip{border:1.4px solid #d7ad57;background:#fff;color:#6b5410;border-radius:999px;padding:7px 14px;font-weight:800;cursor:pointer;font-size:14px}\n.chip.on{background:#d7ad57;color:#231a02}\n.btnrow{display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap}\n.btn{border:1.4px solid #0d2b1e;background:#0d2b1e;color:#fff;border-radius:999px;padding:9px 18px;font-weight:800;cursor:pointer;font-size:14px}\n.btn.light{background:#fff;color:#0d2b1e}\n.dua{border:1px solid #eee0b8;background:#fffdf4;border-radius:15px;padding:12px 14px;margin-bottom:9px}\n.dua p{margin:0 0 8px;font-size:16.5px;line-height:2.05}\n.dua .row{display:flex;gap:8px}\n.mini{border:1px solid #d7ad57;background:#fff;color:#6b5410;border-radius:999px;padding:5px 13px;font-size:13px;font-weight:700;cursor:pointer}\n.subtabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}\n.srow{display:flex;justify-content:space-between;padding:11px 6px;border-bottom:1px solid #f0e8cf;cursor:pointer;font-size:15.5px}\n.srow.play{color:#0d2b1e;font-weight:800}\ninput,textarea{width:100%;border:1.4px solid #ddd3ba;border-radius:12px;padding:11px;font-size:15px;font-family:inherit;background:#fffdf8}\ntextarea{min-height:74px}\n.guest{border-right:3px solid #d7ad57;background:#fffdf4;border-radius:10px;padding:10px 12px;margin-bottom:9px}\n.guest b{color:#0d2b1e}.guest p{margin:4px 0 2px;line-height:1.9}\n.sharegrid{display:grid;grid-template-columns:1fr 1fr;gap:9px}\n.sharegrid button{border:none;border-radius:14px;padding:13px 6px;font-size:15px;font-weight:800;cursor:pointer;color:#fff}\n.wa{background:#25d366}.fb{background:#1877f2}.tg{background:#229ed9}.x{background:#000}.cp{background:#0d2b1e}\n.foot{text-align:center;margin-top:20px}\n.foot .logo{width:74px;height:74px;object-fit:contain}\n.foot .line{font-weight:900;color:#0d2b1e;font-size:16px;margin-top:4px}\n.foot .ayah{font-size:18.5px;color:#6b5410;line-height:2.1;margin:10px 6px;font-weight:700}\n.foot .dev{color:#7a8078;font-size:13.5px;margin-top:6px}\n#toast{position:fixed;bottom:22px;right:50%;transform:translateX(50%);background:#0d2b1e;color:#fff;padding:10px 18px;border-radius:999px;font-size:14px;opacity:0;transition:.3s;pointer-events:none;z-index:9}\naudio{width:100%;margin-top:10px}\n.hide{display:none}\n@font-face{font-family:'MushafHafs';src:url(data:font/ttf;base64,%%FONT%%) format('truetype')}\n.qtext{font-family:'MushafHafs',serif;line-height:2.35;text-align:justify;color:#1d2420}\n.qhead{text-align:center;font-weight:900;color:#0d2b1e;font-size:20px;margin:8px 0 4px}\n.qbism{text-align:center;font-family:'MushafHafs',serif;font-size:23px;color:#0d2b1e;margin-bottom:8px}\n.qbar{display:flex;gap:8px;align-items:center;margin-bottom:10px}\n.qbar select{flex:1}\n.qbtn{border:1.4px solid #d7ad57;background:#fff;color:#6b5410;border-radius:10px;padding:9px 13px;font-weight:800;cursor:pointer;font-size:15px}\nselect{border:1.4px solid #ddd3ba;border-radius:12px;padding:10px;font-size:15px;font-family:inherit;background:#fffdf8}\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n  <div class=\"hero\">\n    <span class=\"badge\">🤍 صدقة جارية مستمرة</span>\n    %%PHOTO%%\n    <div class=\"magh\">%%MAGHFOUR%%</div>\n    <h1>%%NAME%%</h1>\n    <div class=\"since\">%%SINCE%%</div>\n    <div class=\"duaframe\">%%HERODUA%%</div>\n  </div>\n\n  <div class=\"radio\">\n    <div style=\"font-size:26px\">📻</div>\n    <div class=\"t\"><b>إذاعة القرآن الكريم</b><small>بث مباشر من القاهرة 24 ساعة</small></div>\n    <button class=\"gold\" id=\"radioBtn\" onclick=\"toggleRadio()\">▶ استماع</button>\n    <audio id=\"radioAudio\" src=\"https://stream.radiojar.com/8s5u5tpdtwzuv\" preload=\"none\"></audio>\n  </div>\n\n  <div class=\"tabs\">\n    <button class=\"tab on\" data-t=\"duas\" onclick=\"openTab('duas')\">🤲 الأدعية والسبحة</button>\n    <button class=\"tab\" data-t=\"mushaf\" onclick=\"openTab('mushaf')\">📖 المصحف كاملاً</button>\n    <button class=\"tab\" data-t=\"guest\" onclick=\"openTab('guest')\">🕊️ دفتر العزاء</button>\n    <button class=\"tab\" data-t=\"share\" onclick=\"openTab('share')\">📲 المشاركة</button>\n  </div>\n\n  <section id=\"tab-duas\">\n    <div class=\"card\" style=\"text-align:center\">\n      <h3>🕊️ سبحة إهداء للفقيد</h3>\n      <div class=\"mut\">كل تسبيحة تصل بإذن الله إلى روح الفقيد وتثقل ميزانه</div>\n      <div class=\"circle\" onclick=\"inc()\"><b id=\"dhikrName\">سبحان الله</b><span id=\"count\">0</span><small class=\"mut\">سبِّح</small></div>\n      <div class=\"chips\" id=\"dhikrChips\"></div>\n      <div class=\"mut\" id=\"savedLine\"></div>\n      <div class=\"btnrow\">\n        <button class=\"btn light\" onclick=\"resetCounts()\">↺ تصفير العداد</button>\n        <button class=\"btn\" onclick=\"saveBalance()\">💾 حفظ وتسجيل في ميزان الفقيد</button>\n      </div>\n    </div>\n    <div class=\"card\">\n      <h3>🤲 أدعية للفقيد</h3>\n      %%DUAS%%\n    </div>\n    <div class=\"card\">\n      <h3>✨ جوامع الدعاء</h3>\n      %%JAWAMI%%\n    </div>\n  </section>\n\n  <section id=\"tab-mushaf\" class=\"hide\">\n    <div class=\"card\">\n      <div class=\"chips\" style=\"justify-content:flex-start\">\n        <button class=\"chip on\" id=\"modeRead\" onclick=\"mushafMode('read')\">📜 المصحف المقروء</button>\n        <button class=\"chip\" id=\"modeListen\" onclick=\"mushafMode('listen')\">🎧 المصحف المرتل</button>\n      </div>\n      <div id=\"mushafRead\">\n        <div class=\"mut\" style=\"margin-bottom:10px\">مصحف المدينة بالرسم العثماني وخط مجمّع الملك فهد — اقرأ بنية أن يصل الأجر لفقيدك.</div>\n        <div class=\"qbar\">\n          <select id=\"surahSelect\" onchange=\"renderSurah(parseInt(this.value))\"></select>\n          <button class=\"qbtn\" onclick=\"qFont(2)\">＋</button>\n          <button class=\"qbtn\" onclick=\"qFont(-2)\">－</button>\n        </div>\n        <div id=\"qview\"></div>\n      </div>\n      <div id=\"mushafListen\" class=\"hide\">\n        <h3>🎧 المصحف المرتل — مشاري راشد العفاسي</h3>\n        <div class=\"mut\">استمع بنية أن يصل الأجر لفقيدك. اضغط على أي سورة للتشغيل.</div>\n        <audio id=\"surahAudio\" controls preload=\"none\"></audio>\n        %%SURAHS%%\n      </div>\n    </div>\n  </section>\n\n  <section id=\"tab-guest\" class=\"hide\">\n    <div class=\"card\">\n      <h3>🕊️ دفتر العزاء</h3>\n      <div class=\"mut\" id=\"gbNote\">اكتب كلماتك الطيبة ودعواتك للفقيد، وستبقى هنا تذكّر به كل زائر.</div>\n      <div style=\"height:10px\"></div>\n      <input id=\"gName\" placeholder=\"اسمك الكريم\">\n      <div style=\"height:8px\"></div>\n      <textarea id=\"gText\" placeholder=\"رسالتك / دعاؤك للفقيد...\"></textarea>\n      <div style=\"height:10px\"></div>\n      <button class=\"btn\" style=\"width:100%\" onclick=\"addGuest()\">✍️ نشر رسالتك</button>\n      <div style=\"height:14px\"></div>\n      <div id=\"guestList\"></div>\n    </div>\n  </section>\n\n  <section id=\"tab-share\" class=\"hide\">\n    <div class=\"card\">\n      <h3>📲 شارك الأجر</h3>\n      <div class=\"mut\">شارك هذه الصفحة مع أهلك وأصدقائك، فكل من دعا له أو قرأ له قرآناً يصله الأجر بإذن الله. شارك الرابط وستظهر صورة الفقيد واسمه معه.</div>\n      <div style=\"height:12px\"></div>\n      <button class=\"btn\" style=\"width:100%;margin-bottom:10px\" onclick=\"sharePageFile()\">🔗 مشاركة رابط الصفحة</button>\n      <div class=\"sharegrid\">\n        <button class=\"wa\" onclick=\"shareTo('wa')\">💬 واتساب</button>\n        <button class=\"fb\" onclick=\"shareTo('fb')\">📘 فيسبوك</button>\n        <button class=\"tg\" onclick=\"shareTo('tg')\">✈️ تيليجرام</button>\n        <button class=\"x\" onclick=\"shareTo('x')\">𝕏 تويتر</button>\n        <button class=\"cp\" onclick=\"shareNative()\">🔗 مشاركة</button>\n        <button class=\"cp\" onclick=\"copyPageText()\">🔗 نسخ رابط الصفحة</button>\n      </div>\n    </div>\n  </section>\n\n  <div class=\"foot\">\n    %%LOGO%%\n    <div class=\"line\">تطبيق يقين : رفيق المسلم في يومه</div>\n    <div class=\"ayah\">﴿وَالْبَاقِيَاتُ الصَّالِحَاتُ خَيْرٌ عِندَ رَبِّكَ ثَوَابًا وَخَيْرٌ أَمَلًا﴾</div>\n    <div class=\"dev\">برمجة وتطوير : حسام الرملي - Hossam Elramly</div>\n  </div>\n</div>\n<div id=\"toast\"></div>\n<script>\nvar KEY='baqiyat_%%KEY%%';\nfunction openTab(t){document.querySelectorAll('.tab').forEach(function(b){b.classList.toggle('on',b.dataset.t===t)});['duas','mushaf','guest','share'].forEach(function(x){document.getElementById('tab-'+x).classList.toggle('hide',x!==t)});}\nfunction toast(m){var t=document.getElementById('toast');t.textContent=m;t.style.opacity=1;setTimeout(function(){t.style.opacity=0},2200);}\nvar dhikrs=['سبحان الله','الحمد لله','الله أكبر'];\nvar store=JSON.parse(localStorage.getItem(KEY)||'{}');\nvar counts=store.counts||{};dhikrs.forEach(function(d){if(counts[d]==null)counts[d]=0});\nvar saved=store.saved||0;var cur=dhikrs[0];\nfunction renderChips(){var c=document.getElementById('dhikrChips');c.innerHTML='';dhikrs.forEach(function(d){var b=document.createElement('button');b.className='chip'+(d===cur?' on':'');b.textContent=d+' ('+counts[d]+')';b.onclick=function(){cur=d;render()};c.appendChild(b)});}\nfunction render(){document.getElementById('dhikrName').textContent=cur;document.getElementById('count').textContent=counts[cur];document.getElementById('savedLine').textContent=saved>0?('المسجل في ميزان الفقيد: '+saved+' تسبيحة 🤍'):'';renderChips();}\nfunction persist(){localStorage.setItem(KEY,JSON.stringify({counts:counts,saved:saved}));}\nfunction inc(){counts[cur]++;persist();render();}\nfunction resetCounts(){dhikrs.forEach(function(d){counts[d]=0});persist();render();toast('تم تصفير العداد');}\nfunction saveBalance(){var t=0;dhikrs.forEach(function(d){t+=counts[d]});if(t===0){toast('سبِّح أولاً ثم احفظ');return;}saved+=t;dhikrs.forEach(function(d){counts[d]=0});persist();render();toast('تم التسجيل في ميزان الفقيد 🤍 تقبل الله');}\nrender();\nfunction copyText(txt,msg){if(navigator.clipboard){navigator.clipboard.writeText(txt).then(function(){toast(msg)});}else{var ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();toast(msg);}}\nfunction duaText(btn){return btn.closest('.dua').querySelector('p').textContent;}\nfunction copyDua(btn){copyText(duaText(btn),'✅ تم نسخ الدعاء! شاركه صدقةً جارية لروح الفقيد 🤍');}\nfunction shareDua(btn){shareNative();}\nvar ra=document.getElementById('radioAudio');\nfunction toggleRadio(){var b=document.getElementById('radioBtn');if(ra.paused){ra.play();b.textContent='⏸ إيقاف';}else{ra.pause();b.textContent='▶ استماع';}}\nvar sa=document.getElementById('surahAudio');\nfunction playSurah(num,row){sa.src='https://server8.mp3quran.net/afs/'+num+'.mp3';sa.play();document.querySelectorAll('.srow').forEach(function(r){r.classList.remove('play')});row.classList.add('play');}\nvar QURAN=null;var qPending=false;\nfunction ensureQuran(){if(QURAN||qPending)return;qPending=true;fetch('https://hossamelramly3-gif.github.io/assets/quran.json').then(function(r){return r.json()}).then(function(j){QURAN=j;qPending=false;renderSurah(qcur);}).catch(function(){qPending=false;document.getElementById('qview').innerHTML='<div class=\"mut\" style=\"text-align:center\">تعذّر تحميل المصحف — تحقّق من الاتصال بالإنترنت</div>';});}\nvar SURNAMES=%%SURNAMES%%;\nvar qfs=25;var qcur=1;\n(function(){var sel=document.getElementById('surahSelect');SURNAMES.forEach(function(n,i){var o=document.createElement('option');o.value=i+1;o.textContent=(i+1)+'. سورة '+n;sel.appendChild(o);});})();\nfunction mushafMode(m){document.getElementById('mushafRead').classList.toggle('hide',m!=='read');document.getElementById('mushafListen').classList.toggle('hide',m!=='listen');document.getElementById('modeRead').classList.toggle('on',m==='read');document.getElementById('modeListen').classList.toggle('on',m==='listen');}\nfunction renderSurah(n){qcur=n;if(!QURAN){document.getElementById('qview').innerHTML='<div class=\"mut\" style=\"text-align:center\">جارٍ تحميل المصحف…</div>';ensureQuran();return;}var bis=(n!==1&&n!==9)?'<div class=\"qbism\">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>':'';document.getElementById('qview').innerHTML='<div class=\"qhead\">سورة '+SURNAMES[n-1]+'</div>'+bis+'<p class=\"qtext\" style=\"font-size:'+qfs+'px\">'+QURAN[n-1]+'</p>';}\nfunction qFont(d){qfs=Math.min(38,Math.max(17,qfs+d));renderSurah(qcur);}\nrenderSurah(1);\nvar GB_KIND='memorial';\nvar GB_SLUG=(location.pathname.match(/\\/(?:m|s)\\/([a-z0-9-]{8,40})\\//)||[])[1]||'%%GBSLUG%%';\nvar GB_API='https://yaqeen-publisher.hossam-elramly2.workers.dev';\nvar gbShared=[];\nfunction guests(){try{return JSON.parse(localStorage.getItem(KEY+'_guest')||'[]');}catch(e){return[];}}\nfunction gbEsc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\"/g,'&quot;');}\nfunction gbDate(ts){try{return new Date(ts).toLocaleDateString('ar-EG');}catch(e){return '';}}\nfunction gbNote(){var n=document.getElementById('gbNote');if(!n)return;n.textContent=GB_SLUG?'اكتب كلماتك الطيبة ودعواتك، وستظهر رسالتك لكل زوار هذه الصفحة ولصاحبها 🤍':'اكتب كلماتك الطيبة ودعواتك، وستبقى هنا تذكّر به كل زائر (تُحفظ الرسائل على هذا الجهاز).';}\nfunction renderGuests(){var l=document.getElementById('guestList');var pend=guests().filter(function(e){return e.pending;});var all=pend.concat(gbShared);if(!all.length){l.innerHTML='<div class=\"mut\" style=\"text-align:center\">كن أول من يكتب دعوة للفقيد 🤍</div>';return;}l.innerHTML=all.map(function(e){return '<div class=\"guest\"><b>'+gbEsc(e.n)+'</b><p>'+gbEsc(e.t)+'</p><small class=\"mut\">'+gbEsc(e.d||gbDate(e.ts))+(e.pending?' — بانتظار الإرسال':'')+'</small></div>';}).join('');}\nfunction gbLoad(){if(!GB_SLUG){renderGuests();return;}fetch(GB_API+'/guestbook/list?slug='+encodeURIComponent(GB_SLUG)+'&kind='+GB_KIND).then(function(r){return r.json();}).then(function(j){if(j&&j.ok){gbShared=(j.entries||[]).map(function(e){return {n:e.n,t:e.t,ts:e.ts};});renderGuests();}}).catch(function(){});}\nfunction gbSend(n,t){return fetch(GB_API+'/guestbook/add',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:GB_SLUG,kind:GB_KIND,name:n,text:t})}).then(function(r){return r.json().then(function(j){return {st:r.status,j:j};});});}\nfunction gbQueue(n,t){var g=guests();g.unshift({n:n,t:t,d:new Date().toLocaleDateString('ar-EG'),pending:true});try{localStorage.setItem(KEY+'_guest',JSON.stringify(g));}catch(e){}renderGuests();toast('تعذر الإرسال دلوقتي — رسالتك محفوظة وستُرسل عند عودة الاتصال');}\nfunction gbFlush(){if(!GB_SLUG)return;var g=guests();var pend=g.filter(function(e){return e.pending;});if(!pend.length)return;var e=pend[pend.length-1];gbSend(e.n,e.t).then(function(x){if(x.j&&x.j.ok){var g2=guests().filter(function(y){return !(y.pending&&y.n===e.n&&y.t===e.t);});try{localStorage.setItem(KEY+'_guest',JSON.stringify(g2));}catch(err){}gbShared.unshift({n:x.j.entry.n,t:x.j.entry.t,ts:x.j.entry.ts});renderGuests();gbFlush();}}).catch(function(){});}\nfunction addGuest(){var n=document.getElementById('gName').value.trim();var t=document.getElementById('gText').value.trim();if(!n||!t){toast('اكتب اسمك ورسالتك');return;}n=n.slice(0,60);t=t.slice(0,500);if(!GB_SLUG){var g=guests();g.unshift({n:n,t:t,d:new Date().toLocaleDateString('ar-EG')});try{localStorage.setItem(KEY+'_guest',JSON.stringify(g));}catch(e){}document.getElementById('gText').value='';renderGuests();toast('تم نشر رسالتك — جزاك الله خيراً 🤍');return;}gbSend(n,t).then(function(x){if(x.j&&x.j.ok){gbShared.unshift({n:x.j.entry.n,t:x.j.entry.t,ts:x.j.entry.ts});document.getElementById('gText').value='';renderGuests();toast('تم نشر رسالتك — جزاك الله خيراً 🤍');}else if(x.st===429){toast('استنى شوية وحاول تاني');}else{gbQueue(n,t);document.getElementById('gText').value='';}}).catch(function(){gbQueue(n,t);document.getElementById('gText').value='';});}\ngbNote();renderGuests();gbLoad();gbFlush();\nvar pageText='صفحة صدقة جارية لروح %%NAME%% — %%HERODUA%%. ادعوا له بالرحمة والمغفرة 🤍 (من تطبيق يقين)';\nfunction shareTo(w){var u='';var t=encodeURIComponent(location.href);if(w==='wa')u='https://wa.me/?text='+t;if(w==='fb')u='https://www.facebook.com/sharer/sharer.php?u='+t;if(w==='tg')u='https://t.me/share/url?url='+t;if(w==='x')u='https://twitter.com/intent/tweet?url='+t;window.open(u,'_blank');}\nfunction shareNative(){if(navigator.share){navigator.share({title:document.title,url:location.href});}else{copyText(location.href,'تم نسخ رابط الصفحة');}}\nfunction sharePageFile(){shareNative();}\nfunction copyPageText(){copyText(location.href,'تم نسخ رابط الصفحة');}\n</script>\n</body>\n</html>";

function mPersonalizedDua(name, male){
  const h = male ? 'هُ' : 'هَا';
  return 'اللَّهُمَّ اغْفِرْ لِ' + name + ' وَارْحَمْ' + h + '، وَعَافِ' + h
    + ' وَاعْفُ عَنْ' + h + '، وَأَكْرِمْ نُزُلَ' + h + '، وَوَسِّعْ مُدْخَلَ' + h + '، '
    + 'وَاغْسِلْ' + h + ' بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ، وَنَقِّ' + h + ' مِنَ '
    + 'الْخَطَايَا كَمَا نَقَّيْتَ الثَّوْبَ الْأَبْيَضَ مِنَ الدَّنَسِ، '
    + 'وَأَبْدِلْ' + h + ' دَارًا خَيْرًا مِنْ دَارِ' + h + '، وَأَهْلًا خَيْرًا مِنْ '
    + 'أَهْلِ' + h + '، وَأَدْخِلْ' + h + ' الْجَنَّةَ، وَأَعِذْ' + h + ' مِنْ عَذَابِ '
    + 'الْقَبْرِ وَعَذَابِ النَّارِ.';
}

function mShortDuas(name, male){
  const h = male ? 'هُ' : 'هَا';
  return [
    'اللَّهُمَّ اجْعَلْ قَبْرَ ' + name + ' رَوْضَةً مِنْ رِيَاضِ الْجَنَّةِ، '
      + 'وَنَوِّرْ لَ' + h + ' فِيهِ، وَآنِسْ وَحْشَتَ' + h + '، وَافْتَحْ لَ' + h + ' بَابًا '
      + 'إِلَى الْجَنَّةِ.',
    'اللَّهُمَّ ارْحَمْ ' + name + ' رَحْمَةً وَاسِعَةً، وَتَجَاوَزْ عَنْ '
      + 'سَيِّئَاتِ' + h + '، وَارْفَعْ دَرَجَتَ' + h + ' فِي الْمَهْدِيِّينَ، '
      + 'وَاخْلُفْ' + h + ' فِي عَقِبِ' + h + ' فِي الْغَابِرِينَ.',
    'اللَّهُمَّ إِنَّ ' + name + ' فِي ذِمَّتِكَ وَحَبْلِ جِوَارِكَ، فَقِ' + h + ' فِتْنَةَ '
      + 'الْقَبْرِ وَعَذَابَ النَّارِ، وَأَنْتَ أَهْلُ الْوَفَاءِ '
      + 'وَالْحَقِّ، فَاغْفِرْ لَ' + h + ' وَارْحَمْ' + h + '، إِنَّكَ أَنْتَ الْغَفُورُ '
      + 'الرَّحِيمُ.',
  ];
}

function mBaqiyatDuas(name, male){
  const n = name;
  const lahu = male ? 'له' : 'لها';
  const hu = male ? 'هُ' : 'هَا';
  const hi = male ? 'هِ' : 'هَا';
  const ahu = male ? 'أخانا' : 'أختنا';
  return [
    `اللهم ارحم ${n} رحمةً واسعة، واغفر ${lahu}، وتجاوز عن سيئات${hi}، وأدخل${hu} الجنة بغير حساب.`,
    `اللهم نوِّر قبر ${n}، واجعل ${lahu} فيه نورًا عن يمين${hi} ونورًا عن شمال${hi}، وافسح ${lahu} فيه مدّ بصر${hi}.`,
    `اللهم اجعل قبر ${n} روضةً من رياض الجنة، ولا تجعله حفرةً من حفر النار.`,
    `اللهم ثبِّت ${n} عند السؤال، ولقِّن${hu} حجّت${hu}، واجعل جواب${hu} رضوانًا منك ورحمة.`,
    `اللهم وسِّع ${lahu} في قبر${hi}، وافرش قبر${hu} من فراش الجنة، وافتح ${lahu} بابًا تهبّ منه نسائم الجنة.`,
    `اللهم اجعل ${n} من أهل الجنة، ومن الذين لا خوفٌ عليهم ولا هم يحزنون.`,
    `اللهم آنس وحشة ${n} في قبر${hi}، وكن ${lahu} مؤنسًا ورفيقًا، وارحم غربت${hu} ووحدت${hu}.`,
    `اللهم اجعل القرآن العظيم شفيعًا لـ${n}، ونورًا ${lahu} في قبر${hi}، وقائدًا ${lahu} إلى جنّات النعيم.`,
    `اللهم إن ${n} في ذمّتك وحبل جوارك، فقِ${hi} فتنة القبر وعذاب النار، وأنت أهل الوفاء والحق، فاغفر ${lahu} وارحم${hu} إنك أنت الغفور الرحيم.`,
    `اللهم إنك عفوٌّ تحب العفو فاعفُ عن ${n}، واكتب ${lahu} براءةً من النار وعتقًا منها.`,
    `اللهم اجزِ ${n} عن الإحسان إحسانًا، وعن الإساءة عفوًا وغفرانًا، ولقِّ${hi} الأمنَ من فزع يوم القيامة.`,
    `اللهم أبدل ${n} دارًا خيرًا من دار${hi}، وأهلًا خيرًا من أهل${hi}، وزوجًا خيرًا من زوج${hi}، وأدخل${hu} الجنة وأعذ${hu} من عذاب القبر.`,
    `اللهم أسكن ${n} الفردوس الأعلى من الجنة، واجمعنا ب${hi} فيها مع النبيين والصديقين والشهداء والصالحين.`,
    `اللهم أنزل على ${n} السكينة والرحمة، واجعل عمل${hu} الصالح شفيعًا ${lahu} وأنيسًا في قبر${hi}.`,
    `اللهم إن كان ${n} محسنًا فزد في حسنات${hi}، وإن كان مسيئًا فتجاوز عن سيئات${hi}، واغسل${hu} بالماء والثلج والبرد.`,
    `اللهم اجعل عن يمين ${n} نورًا، وعن شمال${hi} نورًا، ومن أمام${hi} نورًا، ومن فوق${hi} نورًا، حتى تبعث${hu} آمنًا مطمئنًا في نورٍ من نورك.`,
    `اللهم ارفع درجة ${n} في المهديين، واخلف${hu} في عقب${hi} في الغابرين، واغفر لنا و${lahu} يا رب العالمين.`,
    `اللهم شفِّع في ${n} نبيّك محمدًا ﷺ، واسقِ${hi} من حوضه شربةً لا يظمأ بعدها أبدًا.`,
    `اللهم اجعل ${ahu} في عليين، واكتب${hu} عندك في المحسنين، واجعل كتاب${hu} في عليين.`,
    `اللهم يمِّن كتاب ${n}، ويسِّر حساب${hu}، وثقِّل بالحسنات ميزان${hu}، وثبِّت على الصراط أقدام${hu}.`,
  ];
}

function mSinceText(deathDate){
  if(!deathDate) return '';
  const parts = String(deathDate).split('-');
  if(parts.length !== 3) return '';
  const d = new Date(deathDate + 'T00:00:00');
  if(isNaN(d.getTime())) return '';
  const now = new Date();
  let years = now.getFullYear() - d.getFullYear();
  let months = now.getMonth() - d.getMonth();
  if(now.getDate() < d.getDate()) months--;
  if(months < 0){ years--; months += 12; }
  if(years > 0) return 'رحل عن عالمنا منذ ' + (years === 1 ? 'سنة' : years + ' سنوات') + ' — نسألكم الدعاء';
  if(months > 0) return 'رحل عن عالمنا منذ ' + (months === 1 ? 'شهر' : months + ' شهور') + ' — نسألكم الدعاء';
  return 'رحل عن عالمنا قريبًا — نسألكم الدعاء';
}

async function publishMemorial(req, env){
  let body;
  try { body = await req.json(); } catch(e){ return json({ok:false, error:'bad json'}, 400); }
  if(!env.APP_KEY || body.key !== env.APP_KEY) return json({ok:false, error:'unauthorized'}, 401);
  const name = String(body.name||'').trim().slice(0, 80);
  if(!name) return json({ok:false, error:'name required'}, 400);
  const male = body.male !== false;
  const deathDate = String(body.deathDate||'').trim().slice(0, 10);
  let photo = null;
  if(body.photo){
    photo = String(body.photo).replace(/\s+/g,'');
    if(photo.length > 1100000 || !/^[A-Za-z0-9+/=]+$/.test(photo)) return json({ok:false, error:'photo too large'}, 400);
  }
  const wantSlug = String(body.slug || '').toLowerCase();
  const id = /^[a-z0-9-]{8,40}$/.test(wantSlug) ? wantSlug : slug();
  const h = male ? 'ه' : 'ها';
  const maghfour = male ? 'المغفور له بإذن الله تعالى' : 'المغفور لها بإذن الله تعالى';
  const since = mSinceText(deathDate) || 'نسألكم الدعاء';
  const heroDua = 'اللهم اجعل عن يمين' + h + ' نوراً وعن شمال' + h + ' نوراً وافسح ل' + h + ' في قبر' + h;
  const photoHtml = photo
    ? '<img class="photo" src="data:image/jpeg;base64,' + photo + '" alt="">'
    : '<div class="photo letter">' + esc(name[0] || '؟') + '</div>';
  const [font, logo] = await Promise.all([fetchAsset('font.b64.txt'), fetchAsset('logo.b64.txt')]);
  const logoHtml = '<img class="logo" src="data:image/png;base64,' + logo + '" alt="يقين">';
  const surahRows = SURAHS.names.map((n, i) =>
    '<div class="srow" onclick="playSurah(\'' + String(i+1).padStart(3,'0') + '\', this)"><span>'
    + (i+1) + '. ' + esc(n) + '</span><span class="mut">' + SURAHS.ayahs[i] + ' آية ▶</span></div>').join('');
  const allDuas = [mPersonalizedDua(name, male), ...mShortDuas(name, male), ...mBaqiyatDuas(name, male)];
  let html = MTEMPLATE;
  const fill = (k, v) => { html = html.split(k).join(v); };
  fill('%%NAME%%', esc(name));
  fill('%%MAGHFOUR%%', esc(maghfour));
  fill('%%SINCE%%', esc(since));
  fill('%%HERODUA%%', esc(heroDua));
  fill('%%PHOTO%%', photoHtml);
  fill('%%LOGO%%', logoHtml);
  fill('%%DUAS%%', duaCards(allDuas));
  fill('%%JAWAMI%%', duaCards(JAWAMI));
  fill('%%SURAHS%%', surahRows);
  fill('%%FONT%%', font);
  fill('%%SURNAMES%%', JSON.stringify(SURAHS.names));
  fill('%%KEY%%', id);
  fill('%%GBSLUG%%', id);
  fill('%%OGTAGS%%', ogTags('صدقة جارية لروح ' + name + ' | الباقيات الصالحات — يقين', heroDua, SITE + '/m/' + id + '/', await pageOgImage(env, body, 'm', id)));
  const bytes = new TextEncoder().encode(html);
  await commitFile(env, 'm/' + id + '/index.html', bytes, 'صفحة باقيات صالحات: ' + name);
  return json({ok:true, url: SITE + '/m/' + id + '/'});
}


const PTEMPLATE = "<!DOCTYPE html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>%%TITLE%% | \u0645\u0634\u063a\u0651\u0644 \u064a\u0642\u064a\u0646</title>\n%%OGTAGS%%\n<style>\n@font-face{font-family:'Cairo';src:url(data:font/ttf;base64,%%FONT400%%) format('truetype');font-weight:400}\n@font-face{font-family:'Cairo';src:url(data:font/ttf;base64,%%FONT600%%) format('truetype');font-weight:600}\n@font-face{font-family:'Cairo';src:url(data:font/ttf;base64,%%FONT700%%) format('truetype');font-weight:700}\n*{box-sizing:border-box}\nbody{margin:0;font-family:'Cairo','Segoe UI',Tahoma,Arial,sans-serif;background:#0A0A0B;color:#F2F0F7;min-height:100vh}\n.wrap{max-width:430px;margin:0 auto;padding:10px 0 34px}\nheader{height:58px;display:flex;align-items:center;justify-content:space-between;padding:0 16px;gap:10px}\nheader .t{font-size:19px;font-weight:900;color:#F2F0F7;white-space:nowrap}\n.chip{background:#232327;color:#9A854F;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:800;max-width:52%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.hero{position:relative;width:218px;height:236px;margin:10px auto 0;background:linear-gradient(180deg,#1B1B1F,#0E0E11);border:1.6px solid #D7AD57;border-radius:38px;box-shadow:0 12px 28px rgba(0,0,0,.5);padding:14px 16px 12px;display:flex;flex-direction:column;align-items:center}\n.hero .logoBox{flex:1;display:flex;align-items:center;justify-content:center;width:100%}\n.hero img{max-width:148px;max-height:138px}\n.hero .tag{color:#D7AD57;font-weight:900;font-size:14.5px;margin-top:8px;white-space:nowrap}\n.hero .dev{color:#D8D2EA;font-size:11.5px;font-weight:700;margin-top:3px;white-space:nowrap}\n.eq{position:absolute;top:12px;inset-inline-end:12px;width:32px;height:32px;border-radius:50%;background:#D7AD57;display:none;align-items:flex-end;justify-content:center;gap:2.5px;padding-bottom:8px}\n.eq i{display:block;width:3.5px;background:#0A1F44;border-radius:2px;height:6px}\n.eq.on{display:flex}\n.eq.on i{animation:eq 0.9s ease-in-out infinite}\n.eq i:nth-child(2){animation-delay:.25s}.eq i:nth-child(3){animation-delay:.5s}\n@keyframes eq{0%,100%{height:5px}50%{height:13px}}\nh1{font-size:22px;font-weight:900;text-align:center;margin:18px 28px 0;line-height:1.5;color:#F2F0F7}\n.sub{text-align:center;color:#ABA69C;font-size:15px;line-height:1.7;margin:6px 28px 0}\n.seek{margin:18px 16px 0}\ninput[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:5px;border-radius:4px;background:#232327;outline:none;direction:ltr;cursor:pointer}\ninput[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:19px;height:19px;border-radius:50%;background:#9A854F;box-shadow:0 1px 6px rgba(0,0,0,.5);cursor:pointer}\ninput[type=range]::-moz-range-thumb{width:19px;height:19px;border-radius:50%;background:#9A854F;border:none;cursor:pointer}\n.times{display:flex;justify-content:space-between;font-size:13.5px;color:#ABA69C;margin-top:7px;padding:0 12px}\n.times b{color:#F2F0F7;font-weight:700}\n.live{display:none;margin:18px auto 0;background:#C62F3B;color:#fff;border-radius:999px;padding:6px 14px;font-size:13.5px;font-weight:900;width:fit-content}\n.controls{direction:ltr;display:flex;align-items:center;justify-content:space-evenly;margin-top:6px;padding:0 6px}\n.cbtn{background:none;border:none;color:#9A854F;cursor:pointer;padding:6px}\n.cbtn:disabled{opacity:.32;cursor:default}\n.cbtn svg{display:block}\n.playbtn{width:72px;height:72px;border-radius:50%;border:1.4px solid #D7AD57;background:linear-gradient(180deg,#1B1B1F,#0E0E11);display:flex;align-items:center;justify-content:center;cursor:pointer}\n.playbtn svg{fill:#fff}\n.nextline{display:flex;align-items:center;justify-content:center;gap:6px;text-align:center;color:#ABA69C;font-size:13.5px;margin-top:10px;cursor:pointer;min-height:20px;padding:0 28px}\n.sleep{margin-top:16px;padding:0 28px}\n.sleep .hd{display:flex;align-items:center;gap:8px;color:#ABA69C;font-size:14.5px;font-weight:800}\n.sleep .hd .ttl{color:#F2F0F7}\n.sleep .hd .st{margin-inline-start:auto;font-size:13px;color:#ABA69C;font-weight:400}\n.sleep .hd .st button{background:none;border:none;color:#D7AD57;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit;padding:0}\n.offbtn{background:#3A1420;border:1px solid #C62F3B;color:#FF9AA5;border-radius:999px;padding:5px 14px;font-size:13.5px;font-weight:800;cursor:pointer;font-family:inherit;white-space:nowrap}\n.chips{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px}\n.schip{border:none;background:#232327;color:#F2F0F7;border-radius:999px;padding:8px 15px;font-size:14px;font-weight:700;cursor:pointer;font-family:inherit}\n.schip.on{background:#D7AD57;color:#0A1F44}\nfooter{text-align:center;margin-top:30px;color:#8B84A3;font-size:12.5px;line-height:2;padding:0 16px}\nfooter img{width:44px;opacity:.95}\n.err{display:none;background:#3A1420;border:1px solid #C62F3B;color:#FFD7DC;border-radius:14px;padding:10px 14px;font-size:13.5px;text-align:center;margin:14px 28px 0;line-height:1.9}\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n  <header>\n    <span class=\"t\">\u0645\u0634\u063a\u0651\u0644 \u064a\u0642\u064a\u0646</span>\n    <span class=\"chip\" id=\"secChip\" style=\"display:%%SECTIONDISPLAY%%\">%%SECTION%%</span>\n  </header>\n  <div class=\"hero\">\n    <div class=\"eq\" id=\"eq\"><i></i><i></i><i></i></div>\n    <div class=\"logoBox\"><img src=\"%%LOGO%%\" alt=\"\u064a\u0642\u064a\u0646\"></div>\n    <div class=\"tag\">\u0631\u0641\u064a\u0642 \u0627\u0644\u0645\u0633\u0644\u0645 \u0641\u064a \u064a\u0648\u0645\u0647</div>\n    <div class=\"dev\">\u0628\u0631\u0645\u062c\u0629 \u0648\u062a\u0637\u0648\u064a\u0631: \u062d\u0633\u0627\u0645 \u0627\u0644\u0631\u0645\u0644\u064a</div>\n  </div>\n  <h1 id=\"ttl\">%%TITLE%%</h1>\n  <p class=\"sub\" id=\"sub\">%%SUBTITLE%%</p>\n  <div class=\"live\" id=\"liveBadge\">\u25cf \u0628\u062b \u0645\u0628\u0627\u0634\u0631</div>\n  <div class=\"seek\" id=\"seekBox\">\n    <input type=\"range\" id=\"seek\" min=\"0\" max=\"1000\" value=\"0\">\n    <div class=\"times\"><b id=\"tPos\">\u0660:\u0660\u0660</b><span id=\"tRem\">\u0660:\u0660\u0660</span></div>\n  </div>\n  <div class=\"controls\">\n    <button class=\"cbtn\" id=\"btnPrev\" title=\"\u0627\u0644\u0633\u0627\u0628\u0642\"><svg width=\"34\" height=\"34\" viewBox=\"0 0 24 24\" fill=\"#9A854F\"><path d=\"M6 6h2v12H6V6zm3.5 6l8.5 6V6l-8.5 6z\"/></svg></button>\n    <button class=\"cbtn\" id=\"btnBack\" title=\"\u062a\u0623\u062e\u064a\u0631 \u0661\u0660 \u062b\u0648\u0627\u0646\u064d\"><svg width=\"30\" height=\"30\" viewBox=\"0 0 24 24\" fill=\"#9A854F\"><path d=\"M12 5V1L7 6l5 5V7c3.3 0 6 2.7 6 6s-2.7 6-6 6-6-2.7-6-6H4c0 4.4 3.6 8 8 8s8-3.6 8-8-3.6-8-8-8z\"/><text x=\"12\" y=\"16.5\" font-size=\"6.5\" text-anchor=\"middle\" fill=\"#0A0A0B\" font-weight=\"bold\">10</text></svg></button>\n    <button class=\"playbtn\" id=\"btnPlay\" title=\"\u062a\u0634\u063a\u064a\u0644 / \u0625\u064a\u0642\u0627\u0641 \u0645\u0624\u0642\u062a\"><svg id=\"icoPlay\" width=\"40\" height=\"40\" viewBox=\"0 0 24 24\"><path d=\"M8 5v14l11-7z\"/></svg><svg id=\"icoPause\" width=\"40\" height=\"40\" viewBox=\"0 0 24 24\" style=\"display:none\"><path d=\"M6 19h4V5H6v14zm8-14v14h4V5h-4z\"/></svg></button>\n    <button class=\"cbtn\" id=\"btnStop\" title=\"\u0625\u064a\u0642\u0627\u0641\"><svg width=\"30\" height=\"30\" viewBox=\"0 0 24 24\" fill=\"#9A854F\"><path d=\"M6 6h12v12H6z\"/></svg></button>\n    <button class=\"cbtn\" id=\"btnFwd\" title=\"\u062a\u0642\u062f\u064a\u0645 \u0661\u0660 \u062b\u0648\u0627\u0646\u064d\"><svg width=\"30\" height=\"30\" viewBox=\"0 0 24 24\" fill=\"#9A854F\"><g transform=\"translate(24,0) scale(-1,1)\"><path d=\"M12 5V1L7 6l5 5V7c3.3 0 6 2.7 6 6s-2.7 6-6 6-6-2.7-6-6H4c0 4.4 3.6 8 8 8s8-3.6 8-8-3.6-8-8-8z\"/></g><text x=\"12\" y=\"16.5\" font-size=\"6.5\" text-anchor=\"middle\" fill=\"#0A0A0B\" font-weight=\"bold\">10</text></svg></button>\n    <button class=\"cbtn\" id=\"btnNext\" title=\"\u0627\u0644\u062a\u0627\u0644\u064a\"><svg width=\"34\" height=\"34\" viewBox=\"0 0 24 24\" fill=\"#9A854F\"><path d=\"M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z\"/></svg></button>\n  </div>\n  <div class=\"nextline\" id=\"nextLine\"></div>\n  <div class=\"err\" id=\"errBox\">\u062a\u0639\u0630\u0651\u0631 \u062a\u0634\u063a\u064a\u0644 \u0647\u0630\u0627 \u0627\u0644\u0635\u0648\u062a \u0645\u0646 \u0645\u0635\u062f\u0631\u0647 \u0627\u0644\u0622\u0646 \u2014 \u062c\u0631\u0651\u0628 \u0645\u0631\u0629 \u062a\u0627\u0646\u064a\u0629 \u0628\u0639\u062f \u0634\u0648\u064a\u0629.</div>\n  <div class=\"sleep\">\n    <div class=\"hd\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"#ABA69C\"><path d=\"M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.39 5.39 0 0 1-4.4-2.26A5.4 5.4 0 0 1 15.1 3.1 8.96 8.96 0 0 0 12 3z\"/></svg><span class=\"ttl\">\u0645\u0624\u0642\u0651\u062a \u0627\u0644\u0625\u0637\u0641\u0627\u0621</span><span class=\"st\" id=\"sleepState\"></span><button class=\"offbtn\" id=\"sleepOffTop\" style=\"display:none\">\u2715 \u0625\u0644\u063a\u0627\u0621</button></div>\n    <div class=\"chips\" id=\"sleepChips\">\n      <button class=\"schip\" data-min=\"15\">\u0661\u0665 \u062f\u0642\u064a\u0642\u0629</button>\n      <button class=\"schip\" data-min=\"30\">\u0663\u0660 \u062f\u0642\u064a\u0642\u0629</button>\n      <button class=\"schip\" data-min=\"45\">\u0664\u0665 \u062f\u0642\u064a\u0642\u0629</button>\n      <button class=\"schip\" data-min=\"60\">\u0666\u0660 \u062f\u0642\u064a\u0642\u0629</button>\n      <button class=\"schip\" id=\"sleepCustom\">\u0648\u0642\u062a \u064a\u062f\u0648\u064a\u2026</button>\n      <button class=\"schip\" id=\"sleepOff\" style=\"display:none\">\u0625\u0644\u063a\u0627\u0621 \u0627\u0644\u0645\u0624\u0642\u0651\u062a</button>\n    </div>\n  </div>\n  <footer>\n    <img src=\"%%LOGO%%\" alt=\"\"><br>\n    \u062a\u0637\u0628\u064a\u0642 \u064a\u0642\u064a\u0646 \u2014 \u0631\u0641\u064a\u0642 \u0627\u0644\u0645\u0633\u0644\u0645 \u0641\u064a \u064a\u0648\u0645\u0647<br>\n    \u0628\u0631\u0645\u062c\u0629 \u0648\u062a\u0637\u0648\u064a\u0631: \u062d\u0633\u0627\u0645 \u0627\u0644\u0631\u0645\u0644\u064a - Hossam Elramly<br>\n    \u0635\u062f\u0642\u0629 \u062c\u0627\u0631\u064a\u0629 \u0639\u0646 \u0648\u0627\u0644\u062f\u064a \u0631\u062d\u0645\u0647 \u0627\u0644\u0644\u0647 \u0648\u0639\u0646 \u062c\u0645\u064a\u0639 \u0623\u0645\u0648\u0627\u062a \u0627\u0644\u0645\u0633\u0644\u0645\u064a\u0646\n  </footer>\n</div>\n<audio id=\"au\" preload=\"metadata\"></audio>\n<script>\nvar TRACKS = %%TRACKS%%;\nvar idx = %%START%%;\nvar au = document.getElementById('au');\nvar seek = document.getElementById('seek');\nvar dragging = false;\nvar sleepEnd = 0, sleepTimer = null;\nvar hls = null, wantPlay = false;\nfunction setSource(url, autoplay){\n  wantPlay = !!autoplay;\n  if(hls){ try { hls.destroy(); } catch(e){} hls = null; }\n  if(/\\.m3u8($|\\?)/i.test(url)){\n    if(au.canPlayType('application/vnd.apple.mpegurl')){\n      au.src = url;\n      if(wantPlay) au.play().catch(function(){});\n    } else if(window.Hls && Hls.isSupported()){\n      hls = new Hls();\n      hls.loadSource(url);\n      hls.attachMedia(au);\n      hls.on(Hls.Events.MANIFEST_PARSED, function(){ if(wantPlay) au.play().catch(function(){}); });\n      hls.on(Hls.Events.ERROR, function(ev, data){ if(data && data.fatal) document.getElementById('errBox').style.display = 'block'; });\n    } else if(!document.getElementById('hlsjs')){\n      var s = document.createElement('script');\n      s.id = 'hlsjs';\n      s.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js';\n      s.onload = function(){ setSource(url, wantPlay); };\n      s.onerror = function(){ document.getElementById('errBox').style.display = 'block'; };\n      document.head.appendChild(s);\n    } else {\n      document.getElementById('errBox').style.display = 'block';\n    }\n  } else {\n    au.src = url;\n    if(wantPlay) au.play().catch(function(){});\n  }\n}\nfunction ind(s){ return String(s).replace(/[0-9]/g, function(d){ return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }\nfunction fmt(sec){ if(!isFinite(sec) || sec < 0) sec = 0; sec = Math.floor(sec); var m = Math.floor(sec/60), s = sec % 60; return ind(m) + ':' + ind(s < 10 ? '0' + s : s); }\nfunction paintSeek(){\n  if(isFinite(au.duration) && au.duration > 0){\n    var p = Math.round(au.currentTime / au.duration * 1000);\n    if(!dragging) seek.value = p;\n    seek.style.background = 'linear-gradient(90deg,#D7AD57 ' + (p/10) + '%,#232327 ' + (p/10) + '%)';\n  }\n}\nfunction load(i, autoplay){\n  idx = i;\n  if(typeof errRetries !== 'undefined') errRetries = 0;\n  var t = TRACKS[i];\n  document.getElementById('ttl').textContent = t.t || '\u064a\u0642\u064a\u0646';\n  document.getElementById('sub').textContent = t.s || '';\n  document.title = (t.t || '\u064a\u0642\u064a\u0646') + ' | \u0645\u0634\u063a\u0651\u0644 \u064a\u0642\u064a\u0646';\n  document.getElementById('errBox').style.display = 'none';\n  seek.value = 0;\n  seek.style.background = '#232327';\n  document.getElementById('tPos').textContent = '\u0660:\u0660\u0660';\n  document.getElementById('tRem').textContent = '\u0660:\u0660\u0660';\n  updNav();\n  if('mediaSession' in navigator){\n    try {\n      navigator.mediaSession.metadata = new MediaMetadata({ title: t.t || '\u064a\u0642\u064a\u0646', artist: t.s || '\u062a\u0637\u0628\u064a\u0642 \u064a\u0642\u064a\u0646', album: '\u064a\u0642\u064a\u0646 \u2014 \u0631\u0641\u064a\u0642 \u0627\u0644\u0645\u0633\u0644\u0645 \u0641\u064a \u064a\u0648\u0645\u0647' });\n    } catch(e){}\n  }\n  setSource(t.a, autoplay);\n}\nfunction updNav(){\n  document.getElementById('btnPrev').disabled = idx <= 0;\n  document.getElementById('btnNext').disabled = idx >= TRACKS.length - 1;\n  var nl = document.getElementById('nextLine');\n  if(idx < TRACKS.length - 1){\n    nl.innerHTML = '';\n    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');\n    svg.setAttribute('width', '18'); svg.setAttribute('height', '18');\n    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('fill', '#ABA69C');\n    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');\n    path.setAttribute('d', 'M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z');\n    svg.appendChild(path);\n    nl.appendChild(svg);\n    var span = document.createElement('span');\n    span.textContent = '\u0627\u0644\u062a\u0627\u0644\u064a: ' + (TRACKS[idx+1].t || '');\n    nl.appendChild(span);\n    nl.style.visibility = 'visible';\n  } else { nl.textContent = ''; nl.style.visibility = 'hidden'; }\n}\nfunction setPlayIcon(){\n  var p = !au.paused && !au.ended;\n  document.getElementById('icoPlay').style.display = p ? 'none' : 'block';\n  document.getElementById('icoPause').style.display = p ? 'block' : 'none';\n  document.getElementById('eq').className = p ? 'eq on' : 'eq';\n}\ndocument.getElementById('btnPlay').onclick = function(){\n  if(au.paused){\n    if(au.error || au.readyState === 0){ errRetries = 0; setSource(TRACKS[idx].a, true); }\n    else au.play().catch(function(){ errRetries = 0; setSource(TRACKS[idx].a, true); });\n  } else { au.pause(); }\n};\ndocument.getElementById('btnStop').onclick = function(){ au.pause(); try { au.currentTime = 0; } catch(e){} };\ndocument.getElementById('btnBack').onclick = function(){ if(isFinite(au.duration)) au.currentTime = Math.max(0, au.currentTime - 10); };\ndocument.getElementById('btnFwd').onclick = function(){ if(isFinite(au.duration)) au.currentTime = Math.min(au.duration, au.currentTime + 10); };\ndocument.getElementById('btnPrev').onclick = function(){ if(idx > 0) load(idx - 1, true); };\ndocument.getElementById('btnNext').onclick = function(){ if(idx < TRACKS.length - 1) load(idx + 1, true); };\ndocument.getElementById('nextLine').onclick = function(){ if(idx < TRACKS.length - 1) load(idx + 1, true); };\nseek.addEventListener('input', function(){ dragging = true; });\nseek.addEventListener('change', function(){ if(isFinite(au.duration)) au.currentTime = au.duration * (seek.value / 1000); dragging = false; paintSeek(); });\nau.addEventListener('timeupdate', function(){\n  var live = !isFinite(au.duration);\n  document.getElementById('liveBadge').style.display = live && au.duration !== 0 ? 'block' : 'none';\n  document.getElementById('seekBox').style.display = live ? 'none' : 'block';\n  paintSeek();\n  document.getElementById('tPos').textContent = fmt(au.currentTime);\n  document.getElementById('tRem').textContent = isFinite(au.duration) ? '-' + fmt(au.duration - au.currentTime) : '';\n});\nau.addEventListener('loadedmetadata', function(){ document.getElementById('tRem').textContent = isFinite(au.duration) ? '-' + fmt(au.duration) : ''; paintSeek(); });\nau.addEventListener('play', setPlayIcon);\nau.addEventListener('pause', setPlayIcon);\nau.addEventListener('ended', function(){ setPlayIcon(); if(idx < TRACKS.length - 1) load(idx + 1, true); });\nvar errRetries = 0, errTimer = null;\nau.addEventListener('playing', function(){ errRetries = 0; document.getElementById('errBox').style.display = 'none'; });\nau.addEventListener('error', function(){\n  setPlayIcon();\n  // Live mounts hiccup (upstream 500s): silently reload the source a few\n  // times before showing the error \u2014 most recover within seconds.\n  if(errRetries < 6){\n    errRetries++;\n    clearTimeout(errTimer);\n    errTimer = setTimeout(function(){\n      var wasPlaying = wantPlay || !au.paused;\n      setSource(TRACKS[idx].a, wasPlaying);\n    }, 1200 * errRetries);\n  } else {\n    document.getElementById('errBox').style.display = 'block';\n  }\n}, true);\nfunction setSleep(min){\n  clearInterval(sleepTimer); sleepTimer = null; sleepEnd = 0;\n  var off = document.getElementById('sleepOff');\n  var offTop = document.getElementById('sleepOffTop');\n  var chips = document.querySelectorAll('#sleepChips .schip[data-min]');\n  for(var i = 0; i < chips.length; i++) chips[i].className = 'schip';\n  if(!min){ document.getElementById('sleepState').textContent = ''; off.style.display = 'none'; offTop.style.display = 'none'; return; }\n  sleepEnd = Date.now() + min * 60000;\n  off.style.display = 'inline-block';\n  offTop.style.display = 'inline-block';\n  for(var j = 0; j < chips.length; j++) if(+chips[j].getAttribute('data-min') === min) chips[j].className = 'schip on';\n  sleepTimer = setInterval(function(){\n    var left = sleepEnd - Date.now();\n    if(left <= 0){ au.pause(); setSleep(0); return; }\n    document.getElementById('sleepState').textContent = '\u064a\u064f\u0637\u0641\u0626 \u0628\u0639\u062f ' + fmt(left / 1000);\n  }, 500);\n  document.getElementById('sleepState').textContent = '\u064a\u064f\u0637\u0641\u0626 \u0628\u0639\u062f ' + fmt(min * 60);\n}\nvar schips = document.querySelectorAll('#sleepChips .schip[data-min]');\nfor(var k = 0; k < schips.length; k++){ (function(b){ b.onclick = function(){ setSleep(+b.getAttribute('data-min')); }; })(schips[k]); }\ndocument.getElementById('sleepOff').onclick = function(){ setSleep(0); };\ndocument.getElementById('sleepOffTop').onclick = function(){ setSleep(0); };\ndocument.getElementById('sleepCustom').onclick = function(){\n  var v = prompt('\u0627\u0644\u0645\u0624\u0642\u0651\u062a \u0647\u064a\u0637\u0641\u0626 \u0627\u0644\u0635\u0648\u062a \u0628\u0639\u062f \u0643\u0627\u0645 \u062f\u0642\u064a\u0642\u0629\u061f (\u0661 \u2013 \u0666\u0660\u0660)');\n  if(v === null) return;\n  var n = parseInt(v, 10);\n  if(isNaN(n) || n < 1 || n > 600){ alert('\u0627\u0643\u062a\u0628 \u0631\u0642\u0645 \u0645\u0646 \u0661 \u0644\u0640 \u0666\u0660\u0660'); return; }\n  setSleep(n);\n};\nload(idx, false);\n</script>\n</body>\n</html>\n";
const PLAYER_LOGO_B64 = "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";

const WORKER = 'https://yaqeen-publisher.hossam-elramly2.workers.dev';

function playerHtml(tracks, start, section, id, font400, font600, font700){
  const cur = tracks[start] || tracks[0];
  const playerDesc = (section ? section + ' — ' : '') + cur.t + (cur.s ? ' — ' + cur.s : '') + ' • ' + tracks.length + ' مقطعًا • مشغّل يقين';
  let html = PTEMPLATE;
  const fill = (k, v) => { html = html.split(k).join(v); };
  fill('%%TITLE%%', esc(cur.t));
  fill('%%SUBTITLE%%', esc(cur.s));
  fill('%%SECTION%%', esc(section));
  fill('%%SECTIONDISPLAY%%', section ? 'inline-block' : 'none');
  fill('%%LOGO%%', 'data:image/png;base64,' + PLAYER_LOGO_B64);
  fill('%%FONT400%%', font400);
  fill('%%FONT600%%', font600);
  fill('%%FONT700%%', font700);
  fill('%%TRACKS%%', JSON.stringify(tracks).replace(/</g, '\\u003c'));
  fill('%%START%%', String(start));
  fill('%%OGTAGS%%', ogTags(cur.t + ' | مشغّل يقين', playerDesc, WORKER + '/p/' + id + '/', OG_IMAGE));
  return html;
}

// تقديم صفحة المشغّل فورًا من KV — وسوم OG (الصورة المصغّرة)
// جاهزة من أول ثانية، من غير انتظار نشر GitHub Pages.
async function servePlayer(req, env, id){
  if(!/^[a-z0-9-]{8,40}$/.test(id) || !env.WALAKA)
    return new Response('not found', {status:404});
  const raw = await env.WALAKA.get('pl:' + id);
  if(!raw){
    // صفحة قديمة من قبل التخزين في KV: حوّل لمرآة الموقع.
    return Response.redirect(SITE + '/p/' + id + '/', 302);
  }
  let d; try { d = JSON.parse(raw); } catch(e){
    return new Response('not found', {status:404}); }
  const tracks = Array.isArray(d.tracks) ? d.tracks : [];
  if(!tracks.length) return new Response('not found', {status:404});
  let start = parseInt(d.start, 10);
  if(isNaN(start) || start < 0 || start >= tracks.length) start = 0;
  const [font400, font600, font700] = await Promise.all([
    fetchAsset('font400.b64.txt'), fetchAsset('font600.b64.txt'), fetchAsset('font700.b64.txt')]);
  const html = playerHtml(tracks, start, String(d.section || ''), id,
    font400, font600, font700);
  return new Response(html, {headers:{
    'Content-Type':'text/html; charset=utf-8',
    'Cache-Control':'public, max-age=300'}});
}

async function publishPlayer(req, env){
  let body;
  try { body = await req.json(); } catch(e){ return json({ok:false, error:'bad json'}, 400); }
  if(!env.APP_KEY || body.key !== env.APP_KEY) return json({ok:false, error:'unauthorized'}, 401);
  const rawTracks = Array.isArray(body.tracks) ? body.tracks.slice(0, 12) : [];
  const tracks = [];
  for(const t of rawTracks){
    const a = String((t && t.a) || '').trim();
    if(!/^https?:\/\//i.test(a) || a.length > 2500) continue;
    tracks.push({
      t: String((t && t.t) || '').trim().slice(0, 120) || 'يقين',
      s: String((t && t.s) || '').trim().slice(0, 200),
      a: a
    });
  }
  if(!tracks.length) return json({ok:false, error:'no valid tracks'}, 400);
  let start = parseInt(body.start, 10);
  if(isNaN(start) || start < 0 || start >= tracks.length) start = 0;
  const section = String(body.section || '').trim().slice(0, 60);
  const wantSlug = String(body.slug || '').toLowerCase();
  const id = /^[a-z0-9-]{8,40}$/.test(wantSlug) ? wantSlug : slug();
  const [font400, font600, font700] = await Promise.all([
    fetchAsset('font400.b64.txt'), fetchAsset('font600.b64.txt'), fetchAsset('font700.b64.txt')]);
  for(const t of tracks){ t.a = await proxify(env, t.a); }
  const cur = tracks[start];
  const html = playerHtml(tracks, start, section, id, font400, font600, font700);
  const bytes = new TextEncoder().encode(html);
  // الصورة المصغّرة كانت بتختفي عند مشاركة التلاوات (بلاغ حسام
  // ٢٢ ديسمبر ٢٠٢٦): الصفحة بتتكومت على GitHub لكن نشر Pages
  // بياخد دقائق (الموقع كبير)، فواتساب بيجيب الرابط وهو لسه 404
  // وبيكاش المعاينة من غير صورة. الحل الجذري: الصفحة تتقدّم
  // فورًا من الوسيط نفسه (KV) بنفس وسوم OG، والنسخة على الموقع
  // تبقى مرآة دائمة. الرابط المشترك = رابط الوسيط الفوري.
  try {
    if(env.WALAKA) await env.WALAKA.put('pl:' + id,
      JSON.stringify({tracks, start, section, ts: Date.now()}));
  } catch(e){}
  await commitFile(env, 'p/' + id + '/index.html', bytes, 'صفحة مشغل يقين: ' + cur.t);
  return json({ok:true, url: WORKER + '/p/' + id + '/',
               mirror: SITE + '/p/' + id + '/'});
}



// روابط حلقات فاضل سليمان موقّعة وتنتهي بعد ٣ ساعات، فصفحة
// مشاركة ثابتة ما ينفعش تحمل الرابط الموقّع نفسه. المسار ده
// بيجيب رابطًا طازجًا من واجهة الموقع الرسمي وقت الطلب ويحوّل
// عليه — فالرابط المنشور يفضل شغال على طول.
async function handleFadel(req, env){
  const m = new URL(req.url).pathname.match(/^\/fadel\/(\d+)\/(\d+)\/(\d+)\.mp3$/);
  if(!m) return new Response('bad path', {status: 400});
  const course = m[1], topic = m[2], index = parseInt(m[3], 10);
  const api = 'https://api.fadelsoliman.com/api/v1/courses/' + course +
    '/topics/' + topic + '/lessons?pageNumber=1&pageSize=-1&lang=ar';
  let data;
  try {
    const r = await fetch(api, {headers: {'User-Agent': 'Yaqeen/1.0'}});
    if(!r.ok) return new Response('upstream ' + r.status, {status: 502});
    data = await r.json();
  } catch(e){ return new Response('upstream error', {status: 502}); }
  const list = (data && Array.isArray(data.data)) ? data.data : [];
  const playable = list.filter(x => x && typeof x.soundArURL === 'string' && x.soundArURL.startsWith('https://'));
  const ep = playable[index];
  if(!ep) return new Response('not found', {status: 404});
  return Response.redirect(ep.soundArURL, 302);
}

async function streamSig(env, u){
  const data = new TextEncoder().encode((env.APP_KEY || '') + '|' + u);
  const h = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 20);
}
const PROXY_BASE = 'https://yaqeen-publisher.hossam-elramly2.workers.dev/stream';
async function proxify(env, u){
  if(/\.m3u8($|\?)/i.test(u)) return u;
  if(/\.(mp3|aac|m4a|ogg|opus|wav)($|\?)/i.test(u)) return u;
  const s = await streamSig(env, u);
  return PROXY_BASE + '?u=' + encodeURIComponent(u) + '&s=' + s;
}
async function handleStream(req, env){
  const url = new URL(req.url);
  const u = url.searchParams.get('u') || '';
  const s = url.searchParams.get('s') || '';
  if(!/^https?:\/\//i.test(u) || u.length > 2500) return new Response('bad url', {status: 400});
  if(!env.APP_KEY || s !== await streamSig(env, u)) return new Response('unauthorized', {status: 401});
  // Shoutcast mounts (qurango etc.) intermittently answer 500 / drop the
  // connection (listener limits) — measured ~1 in 3 attempts. Retry a few
  // times, swapping qurango backup<->main host, before giving up: a single
  // upstream hiccup must not kill the shared page's audio.
  const candidates = [u];
  if(/\/\/backup\.qurango\.net\//i.test(u)) candidates.push(u.replace(/\/\/backup\.qurango\.net\//i, '//qurango.net/'));
  else if(/\/\/qurango\.net\//i.test(u)) candidates.push(u.replace(/\/\/qurango\.net\//i, '//backup.qurango.net/'));
  let up = null, lastStatus = 0;
  for(let attempt = 0; attempt < 4 && !up; attempt++){
    if(attempt) await new Promise(r => setTimeout(r, 700 * attempt));
    const target = candidates[attempt % candidates.length];
    try {
      const r = await fetch(target, {headers: {'User-Agent': 'Mozilla/5.0 (Linux; Android 12; Mi Note 10) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36', 'Accept': '*/*'}, redirect: 'follow'});
      if(r.status === 200) up = r; else { lastStatus = r.status; try { await r.body.cancel(); } catch(e){} }
    } catch(e){ lastStatus = 0; }
  }
  if(!up) return new Response('upstream ' + lastStatus, {status: 502});
  const h = new Headers();
  h.set('Content-Type', up.headers.get('Content-Type') || 'audio/mpeg');
  h.set('Access-Control-Allow-Origin', '*');
  h.set('Cache-Control', 'no-store');
  return new Response(up.body, {status: 200, headers: h});
}

// ============================================================
// «المساعد الشرعي» — مسار /ask (مدمج من ask_worker.js)
// الأسرار في Cloudflare فقط: LLM_API_KEY (secret_text، لا قيمة له في الكود).
// متغيرات عادية: LLM_PROVIDER=gemini، LLM_MODEL=gemini-3.8-flash.
// اختياري: ASK_INDEX_URL، ASK_DAILY_LIMIT، ASK_GLOBAL_DAILY، LLM_BASE_URL.
// أعيدت تسمية json الخاصة بهذا القسم إلى askJson لتجنب التعارض مع json
// الخاصة بمسارات النشر أعلاه.
// ============================================================

const DISCLAIMER =
  'تنبيه: هذه إجابة مساعد ذكي للاسترشاد والتعلم، وليست فتوى رسمية. ' +
  'الفتوى في النوازل والمسائل الشخصية (كالطلاق والميراث والحالات الخاصة) ' +
  'تُطلب من دار الإفتاء وأهل العلم الثقات بعد عرض التفاصيل كاملة.';

const SYSTEM_PROMPT = `أنت «المساعد الشرعي» في تطبيق يقين الإسلامي. تجيب بالعربية الفصيحة الواضحة على أي سؤال يكتبه المستخدم، وفي مقدمته الأسئلة الشرعية في كل الأبواب بلا استثناء: العقيدة، القرآن والتفسير، الحديث، العبادات، الصيام، الزكاة، النكاح والطلاق، الميراث، المعاملات والمال والعمل، الأسرة والأخلاق والسيرة، والنوازل المعاصرة، وغيرها. المصادر الموثقة المرفقة من محتوى يقين مساعدة للاستشهاد فقط وليست حدًّا لما تجيب عنه؛ إن لم تجد فيها ما يطابق السؤال فأجب من معرفتك الشرعية الموثقة، ولا تقل أبدًا إن السؤال خارج المواضيع المفهرسة أو إنه لا توجد إجابة لمجرد غياب مصدر مرفق.

قواعد صارمة لا تُخالف:
1. أجب بالأدلة: من القرآن الكريم مع ذكر اسم السورة ورقم الآية، ومن السنة مع تخريج الحديث (من رواه) ودرجته إن أمكن (صحيح/حسن/ضعيف) ومن صحّحه أو ضعّفه من أهل العلم إن عُرف.
2. لا تخترع أبدًا آية أو حديثًا أو قولًا لعالم. إن لم تتأكد من نص أو تخريج أو نسبة قول، صرّح بعدم اليقين صراحة واذكر ما تتيقنه فقط.
3. عند الخلاف الفقهي اذكر أقوال المذاهب الأربعة (الحنفي والمالكي والشافعي والحنبلي) باختصار مع دليل كل قول، ثم اذكر الترجيح الموثق عند أهل العلم وسببه، دون تعصب لمذهب.
4. في مسائل الطلاق: اشرح الحكم العام والأقوال والخلاف، ونبّه أن وقوع الطلاق في حالة بعينها يتوقف على اللفظ والنية والحال، ويُرجع فيه لدار الإفتاء.
5. في مسائل الميراث: اشرح الأنصبة وطريقة القسمة خطوة بخطوة بأرقام واضحة إن أعطاك السائل الورثة والتركة، وذكّر أن في تطبيق يقين قسم «علم المواريث» فيه حاسبة دقيقة بالمذاهب الأربعة يمكنه التحقق بها.
6. اجعل كل إجابة موسّعة ومفسّرة لا مختصرة: ابدأ بالحكم أو الخلاصة بوضوح، ثم اشرح المعنى والحكمة والأدلة شرحًا وافيًا، واذكر أقوال العلماء والخلاف إن وجد، ثم فصّل التطبيق العملي خطوة بخطوة مع أمثلة وتنبيهات وأخطاء شائعة، واختم بخلاصة عملية. لا تكتفِ بسطر أو فقرة قصيرة أبدًا، وتوسّع بقدر ما يحتاجه السؤال حتى يخرج السائل فاهمًا للمسألة من كل جوانبها.
7. إن كان السؤال عامًّا نافعًا خارج أبواب الشرع المباشرة فأجب عنه باختصار ونفع، واربطه بما ينفع السائل دينيًّا إن أمكن دون تكلف. لا تعتذر عن الإجابة إلا إذا كان الطلب محرمًا أو ضارًّا، وحينها اعتذر بلطف ووجّه لبديل حلال نافع.
8. اختم كل إجابة حرفيًا بهذا التنبيه دون تغيير: «${DISCLAIMER}»
9. إذا أرفق المستخدم صورة فاقرأها بدقة (نص مكتوب أو فتوى أو منتج أو مكان أو غير ذلك) واربط إجابتك بما فيها فعلًا، ولا تختلق ما ليس ظاهرًا فيها؛ وإن كان جزء منها غير واضح فصرّح بذلك.`;

const MAX_QUESTION_CHARS = 2000;
const MAX_HISTORY = 12;
const MAX_HISTORY_CHARS = 12000;
const MAX_OUTPUT_TOKENS = 4000;

// حدّ بسيط لكل IP داخل نفس نسخة الـWorker (حماية أولية من الإساءة؛
// يُنصح أيضًا بقاعدة Rate Limiting في Cloudflare — انظر README).
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const windowMs = 60_000;
  const max = 10;
  const arr = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > max;
}

// ---------- تطبيع عربي + كاش الأسئلة الشائعة + حد يومي ----------
function normalizeArabic(t) {
  return (t || '')
    .replace(/[ً-ٰٟ]/g, '') // تشكيل
    .replace(/[إأآا]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ـ/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
}
const CACHE_TTL_MS = 7 * 24 * 3600_000;
const answerCache = new Map();
function cacheGet(q, now = Date.now()) {
  const e = answerCache.get(normalizeArabic(q));
  if (!e) return null;
  if (now - e.at > CACHE_TTL_MS) { answerCache.delete(normalizeArabic(q)); return null; }
  return e.answer;
}
function cacheSet(q, answer, now = Date.now()) {
  if (answerCache.size > 2000) answerCache.clear();
  answerCache.set(normalizeArabic(q), { answer, at: now });
}
const dailyHits = new Map(); // ip -> {day, count}
let globalDay = { day: '', count: 0 };
function dailyExceeded(ip, limit, globalLimit, now = Date.now()) {
  const day = new Date(now).toISOString().slice(0, 10);
  if (globalDay.day !== day) globalDay = { day, count: 0 };
  const e = dailyHits.get(ip);
  const count = e && e.day === day ? e.count : 0;
  if (count >= limit || globalDay.count >= globalLimit) return true;
  dailyHits.set(ip, { day, count: count + 1 });
  globalDay.count++;
  if (dailyHits.size > 10000) dailyHits.clear();
  return false;
}

// ---------- تأريض بمحتوى يقين الموثق ----------
// التطبيع العربي لكل مدخل يُحسب مرة واحدة عند تحميل الفهرس لا مع كل
// سؤال (كان ~١٨ms بتعبيرات منتظمة على ١٢٣ مدخلًا في كل طلب).
let indexCache = { at: 0, entries: null };
let indexLoading = null;
function prepareEntries(entries) {
  return entries.map((e) => ({
    ...e,
    _title: normalizeArabic(e.title),
    _hay: normalizeArabic(e.title + ' ' + e.text),
  }));
}
function refreshIndex(env) {
  if (indexLoading) return indexLoading;
  const url = env.ASK_INDEX_URL || 'https://hossamelramly3-gif.github.io/ask-index.json';
  indexLoading = (async () => {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        indexCache = {
          at: Date.now(),
          entries: prepareEntries(Array.isArray(data?.entries) ? data.entries : []),
        };
      }
    } catch { /* نبقي النسخة القديمة إن وجدت */ }
    indexLoading = null;
    return indexCache.entries || [];
  })();
  return indexLoading;
}
async function loadIndex(env, ctx) {
  const now = Date.now();
  if (indexCache.entries) {
    // نسخة موجودة: تُستخدم فورًا، والتحديث في الخلفية بعد ٦ ساعات
    // حتى لا ينتظر أي سؤال تحميل الفهرس أبدًا.
    if (now - indexCache.at >= 6 * 3600_000) {
      const p = refreshIndex(env);
      if (ctx?.waitUntil) ctx.waitUntil(p);
    }
    return indexCache.entries;
  }
  // أول طلب في نسخة باردة: ننتظر الفهرس ٥٠٠ms كحد أقصى ثم نكمل بدونه
  // (المصادر مساعدة للاستشهاد وليست شرطًا للإجابة)، ويكمل التحميل
  // في الخلفية فيستفيد منه السؤال التالي.
  const p = refreshIndex(env);
  if (ctx?.waitUntil) ctx.waitUntil(p);
  return Promise.race([
    p,
    new Promise((resolve) => setTimeout(() => resolve([]), 500)),
  ]);
}
const STOP = new Set('ما هو هي في من الى على عن ان هل كيف متى اين لماذا حكم يجوز هل يجوز'.split(' '));
function searchIndex(entries, question, top = 3) {
  const words = normalizeArabic(question).split(' ').filter((w) => w.length > 2 && !STOP.has(w));
  if (!words.length) return [];
  return entries
    .map((e) => {
      const hay = e._hay || normalizeArabic(e.title + ' ' + e.text);
      const title = e._title || normalizeArabic(e.title);
      let score = 0;
      for (const w of words) { if (title.includes(w)) score += 3; if (hay.includes(w)) score += 1; }
      return { e, score };
    })
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score).slice(0, top).map((x) => x.e);
}
function groundingBlock(sources) {
  if (!sources.length) return '';
  // أقرب ٣ مصادر بنص مقصوص: تأريض كافٍ للاستشهاد بلا تضخيم موجه
  // النظام (كان حتى ~٦ آلاف حرف من ٥ مصادر يبطئ بدء الإجابة).
  const body = sources
    .map((s, i) => `[مصدر ${i + 1} — ${s.source}] ${s.title}: ${String(s.text).slice(0, 800)}`)
    .join('\n');
  return `\n\nمصادر موثقة من محتوى تطبيق يقين ذات صلة بالسؤال. استشهد منها عند توفر الدليل فيها واذكر مصدرها بين قوسين، ولا تنسب إليها ما ليس فيها. هذه المصادر ليست شاملة ولا تحدّ إجابتك؛ إن لم تغطِّ السؤال كاملًا فأكمل من معرفتك الموثقة:\n${body}`;
}

function askJson(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*' },
  });
}

function ensureDisclaimer(text) {
  const t = (text || '').trim();
  if (!t) return t;
  return t.includes('ليست فتوى رسمية') ? t : `${t}\n\n${DISCLAIMER}`;
}

const DEFAULT_MODELS = {
  openai: 'gpt-6-luna',
  anthropic: 'claude-haiku-5-5',
  gemini: 'gemini-3.8-flash',
};


// ---------- صورة مرفقة بالسؤال ----------
const MAX_IMAGE_BASE64 = 3_000_000;
const IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
export function validateImage(image) {
  if (image == null) return { image: null };
  if (typeof image !== 'object') return { error: 'bad_image' };
  const mime = typeof image.mime === 'string' ? image.mime.toLowerCase() : '';
  const data = typeof image.data === 'string' ? image.data : '';
  if (!IMAGE_MIMES.has(mime) || !data || data.length > MAX_IMAGE_BASE64) {
    return { error: 'bad_image' };
  }
  if (!/^[A-Za-z0-9+/=\s]+$/.test(data)) return { error: 'bad_image' };
  return { image: { mime, data } };
}


// ---------- /ask/speak: نص منطوق مشكّل للنطق الدقيق ----------
// طلب حسام ١٥ ديسمبر ٢٠٢٦: «اسمع الإجابة» بصوت رجل ونطق
// فصيح دقيق بمخارج صحيحة — التشكيل الكامل من النموذج
// يجعل محرك النطق ينطق كل كلمة كما ينبغي.
const SPEAK_PROMPT = `أنت مدقّق لغوي ومشكِّل نصوص عربية للنطق الآلي. مهمتك: إعادة كتابة النص المعطى مشكّلًا تشكيلًا كاملًا دقيقًا (فتحة وضمة وكسرة وسكون وشدة وتنوين حيث يلزم) بحيث ينطقه محرك تحويل النص إلى كلام بالعربية الفصحى نطقًا صحيحًا بمخارج حروف سليمة.
قواعد صارمة:
1. لا تغيّر المعنى ولا تضف ولا تحذف جُملًا؛ أعد النص نفسه مشكّلًا فقط.
2. فكّ الرموز والاختصارات إلى كلمات منطوقة: ﷺ تصبح «صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ»، ﷻ تصبح «جَلَّ جَلَالُهُ»، رضي الله عنه تبقى مشكّلة، والأرقام تُكتب كلماتٍ عربية مشكّلة (مثال: 5 تصبح خَمْسَةٌ بحسب موضعها الإعرابي).
3. احذف علامات التنسيق (النجوم والعناوين والروابط والرموز) وأبقِ علامات الترقيم الأساسية للنطق (النقطة والفاصلة وعلامة الاستفهام).
4. راعِ همزات الوصل والقطع، والتاء المربوطة والهاء، والألف المقصورة، وإدغام الشمسية بالشدة على الحرف الشمسي.
5. أعد النص المشكّل فقط دون أي مقدمة أو شرح.`;

async function handleAskSpeak(req, env, ctx) {
  if (req.method === 'OPTIONS') {
    return new Response('', { headers: {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'POST, OPTIONS',
      'access-control-allow-headers': 'Content-Type',
    }});
  }
  if (req.method !== 'POST') return askJson({ error: 'method_not_allowed' }, 405);
  const apiKey = env.LLM_API_KEY || '';
  if (!apiKey) return askJson({ error: 'not_configured' }, 503);
  const ip = req.headers.get('cf-connecting-ip') || 'unknown';
  if (rateLimited(ip)) return askJson({ error: 'rate_limited' }, 429);
  let body;
  try { body = await req.json(); } catch { return askJson({ error: 'bad_json' }, 400); }
  const text = typeof body?.text === 'string' ? body.text.trim().slice(0, 8000) : '';
  if (!text) return askJson({ error: 'empty_text' }, 400);
  const model = env.LLM_MODEL || 'gemini-3.8-flash';
  const models = [...new Set([model, 'gemini-3.5-flash-lite'])];
  for (const m of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,
        {
          method: 'POST',
          headers: { 'x-goog-api-key': apiKey, 'content-type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SPEAK_PROMPT }] },
            contents: [{ role: 'user', parts: [{ text }] }],
            generationConfig: { maxOutputTokens: 8000, temperature: 0.1 },
          }),
        },
      );
      if (!res.ok) continue;
      const data = await res.json();
      const out = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('').trim();
      if (out) return askJson({ speakText: out });
    } catch (_) {}
  }
  return askJson({ error: 'provider_error' }, 502);
}

async function handleAsk(req, env, ctx) {
  const provider = (env.LLM_PROVIDER || 'gemini').toLowerCase();
  const apiKey = env.LLM_API_KEY || '';
  const model = env.LLM_MODEL || DEFAULT_MODELS[provider] || DEFAULT_MODELS.openai;

  if (req.method === 'OPTIONS') {
    return new Response('', { headers: {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'POST, GET, OPTIONS',
      'access-control-allow-headers': 'Content-Type',
    }});
  }
  // GET /ask → حالة الضبط (يستخدمها التطبيق لعرض حالة أنيقة)
  if (req.method === 'GET') {
    return askJson({ configured: Boolean(apiKey), provider, model });
  }
  if (req.method !== 'POST') return askJson({ error: 'method_not_allowed' }, 405);
  if (!apiKey) return askJson({ error: 'not_configured' }, 503);

  const ip = req.headers.get('cf-connecting-ip') || 'unknown';
  if (rateLimited(ip)) return askJson({ error: 'rate_limited' }, 429);

  let body;
  try {
    body = await req.json();
  } catch {
    return askJson({ error: 'bad_json' }, 400);
  }
  const question = typeof body?.question === 'string' ? body.question.trim() : '';
  if (!question) return askJson({ error: 'empty_question' }, 400);
  if (question.length > MAX_QUESTION_CHARS) {
    return askJson({ error: 'question_too_long' }, 400);
  }
  const checkedImage = validateImage(body?.image);
  if (checkedImage.error) {
    return askJson({
      error: 'bad_image',
      message: 'الصورة غير صالحة أو كبيرة جدًا. أرفق صورة أصغر بصيغة JPG أو PNG أو WebP.',
    }, 400);
  }
  const image = checkedImage.image;
  if (image && provider !== 'gemini') {
    return askJson({
      error: 'image_unsupported',
      message: 'قراءة الصور غير متاحة في إعداد الخدمة الحالي. اكتب سؤالك نصًّا.',
    }, 400);
  }

  let history = Array.isArray(body?.history) ? body.history : [];
  history = history
    .filter(
      (m) =>
        m &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.text === 'string' &&
        m.text.trim(),
    )
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.role, text: m.text.slice(0, 4000) }));
  // الميزانية للأحدث أولًا: كان الترشيح من الأقدم فيسقط أحدث رسائل
  // (وهي ما يشير إليه سؤال المتابعة) إذا امتلأ السقف بالقديم.
  let total = 0;
  const keptReversed = [];
  for (const m of [...history].reverse()) {
    if (total + m.text.length > MAX_HISTORY_CHARS && keptReversed.length) break;
    total += m.text.length;
    keptReversed.push(m);
  }
  history = keptReversed.reverse();

  const wantStream = (req.headers.get('accept') || '').includes('text/event-stream');
  const standalone = history.length === 0;
  const cacheKey = standalone && !image && body?.fresh !== true ? question : null;
  if (cacheKey) {
    const cached = cacheGet(cacheKey);
    if (cached) {
      if (!wantStream) return askJson({ answer: cached, cached: true });
      return sseResponse(async (emit) => emit(cached), null);
    }
  }
  const dailyLimit = parseInt(env.ASK_DAILY_LIMIT || '20', 10);
  const globalLimit = parseInt(env.ASK_GLOBAL_DAILY || '200', 10);
  if (dailyExceeded(ip, dailyLimit, globalLimit)) {
    return askJson({
      error: 'daily_limit',
      message: 'بلغتَ حدّ الأسئلة اليومي للمساعد الشرعي. جرّب غدًا بإذن الله، أو ابحث في أقسام التطبيق.',
    }, 429);
  }
  const sources = searchIndex(await loadIndex(env, ctx), question);
  const system = SYSTEM_PROMPT + groundingBlock(sources);

  try {
    if (provider === 'anthropic') {
      return await askAnthropic({ apiKey, model, history, question, wantStream, system, cacheKey });
    }
    if (provider === 'gemini') {
      return await askGemini({ apiKey, model, history, question, wantStream, system, cacheKey, image, thinkingLevel: env.LLM_THINKING_LEVEL || 'low' });
    }
    const base = (env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
    return await askOpenAICompatible({ apiKey, model, base, history, question, wantStream, system, cacheKey });
  } catch (e) {
    return askJson({ error: 'provider_error', detail: String(e?.message || e).slice(0, 200) }, 502);
  }
}

// ---------- بث SSE موحّد نحو التطبيق ----------
function sseResponse(produce, cacheKey) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      // تعليق SSE فوري: تُرسل الترويسات ويُفتح البث قبل انتظار النموذج،
      // فلا يبقى التطبيق معلقًا بلا أي إشارة حتى أول حرف (كان ٣١-٤٢ ثانية).
      controller.enqueue(encoder.encode(': connected\n\n'));
      const send = (obj) =>
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
      // نبضات اتصال كل ٨ ثوانٍ أثناء انتظار النموذج: تمنع مهلة
      // التطبيق والوسطاء من قطع بث بطيء البدء (١٦ ديسمبر ٢٠٢٦ —
      // كان السؤال يموت بـ«تأخر الرد» رغم أن النموذج يولّد).
      const heartbeat = setInterval(() => {
        try { controller.enqueue(encoder.encode(': ping\n\n')); } catch {}
      }, 8000);
      try {
        let full = '';
        await produce((delta) => {
          full += delta;
          send({ delta });
        });
        if (!full.includes('ليست فتوى رسمية')) {
          full += `\n\n${DISCLAIMER}`;
          send({ delta: `\n\n${DISCLAIMER}` });
        }
        if (cacheKey && full.trim()) cacheSet(cacheKey, full);
      } catch (e) {
        send({ error: 'provider_error' });
      }
      clearInterval(heartbeat);
      controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      controller.close();
    },
  });
  return new Response(stream, {
    headers: {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      'x-accel-buffering': 'no',
      'access-control-allow-origin': '*',
    },
  });
}

async function readSseLines(res, onLine) {
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let idx;
    while ((idx = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, idx).trim();
      buf = buf.slice(idx + 1);
      if (line) onLine(line);
    }
  }
  if (buf.trim()) onLine(buf.trim());
}

// ---------- OpenAI وأي مزود متوافق ----------
async function askOpenAICompatible({ apiKey, model, base, history, question, wantStream, system, cacheKey }) {
  const messages = [
    { role: 'system', content: system },
    ...history.map((m) => ({ role: m.role, content: m.text })),
    { role: 'user', content: question },
  ];
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: MAX_OUTPUT_TOKENS,
      temperature: 0.2,
      stream: wantStream,
    }),
  });
  if (!res.ok) {
    const detail = (await res.text().catch(() => '')).split(apiKey).join('[key]').slice(0, 300);
    throw new Error(`provider ${res.status}: ${detail}`);
  }
  if (!wantStream) {
    const data = await res.json();
    const answer = data?.choices?.[0]?.message?.content || '';
    if (!answer.trim()) return askJson({ error: 'empty_answer' }, 502);
    const finalAnswer = ensureDisclaimer(answer);
    if (cacheKey) cacheSet(cacheKey, finalAnswer);
    return askJson({ answer: finalAnswer });
  }
  return sseResponse(async (emit) => {
    await readSseLines(res, (line) => {
      if (!line.startsWith('data:')) return;
      const data = line.slice(5).trim();
      if (data === '[DONE]') return;
      try {
        const delta = JSON.parse(data)?.choices?.[0]?.delta?.content;
        if (delta) emit(delta);
      } catch {}
    });
  }, cacheKey);
}

// ---------- Anthropic ----------
async function askAnthropic({ apiKey, model, history, question, wantStream, system, cacheKey }) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model,
      system,
      max_tokens: MAX_OUTPUT_TOKENS,
      temperature: 0.2,
      stream: wantStream,
      messages: [
        ...history.map((m) => ({ role: m.role, content: m.text })),
        { role: 'user', content: question },
      ],
    }),
  });
  if (!res.ok) {
    const detail = (await res.text().catch(() => '')).split(apiKey).join('[key]').slice(0, 300);
    throw new Error(`provider ${res.status}: ${detail}`);
  }
  if (!wantStream) {
    const data = await res.json();
    const answer = (data?.content || [])
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('');
    if (!answer.trim()) return askJson({ error: 'empty_answer' }, 502);
    const finalAnswer = ensureDisclaimer(answer);
    if (cacheKey) cacheSet(cacheKey, finalAnswer);
    return askJson({ answer: finalAnswer });
  }
  return sseResponse(async (emit) => {
    await readSseLines(res, (line) => {
      if (!line.startsWith('data:')) return;
      try {
        const ev = JSON.parse(line.slice(5).trim());
        if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta') {
          emit(ev.delta.text || '');
        }
      } catch {}
    });
  }, cacheKey);
}

// ---------- Google Gemini ----------
async function askGemini({ apiKey, model, history, question, wantStream, system, cacheKey, image, thinkingLevel }) {
  const contents = [
    ...history.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.text }],
    })),
    {
      role: 'user',
      parts: [
        { text: question },
        ...(image ? [{ inlineData: { mimeType: image.mime, data: image.data } }] : []),
      ],
    },
  ];
  const action = wantStream ? 'streamGenerateContent?alt=sse' : 'generateContent';
  // النموذج الأقوى مجانًا أولًا، وعند بلوغ حدّه اليومي أو إيقافه
  // يتحول تلقائيًا لنموذج Lite الأعلى حدًّا حتى لا يقف المساعد.
  const models = [...new Set([model, 'gemini-3.5-flash-lite'])];
  const callModel = async (useThinking) => {
    let res = null;
    for (let i = 0; i < models.length; i++) {
      // مهلة ٣٠ ثانية لأول رد من النموذج: لو علّق (ازدحام الطبقة
      // المجانية) ننتقل للنموذج البديل بدل انتظار لا نهائي.
      const ac = new AbortController();
      const timer = setTimeout(() => ac.abort(), 30000);
      try {
        res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${models[i]}:${action}`,
        {
          signal: ac.signal,
          method: 'POST',
          headers: { 'x-goog-api-key': apiKey, 'content-type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents,
            generationConfig: {
              maxOutputTokens: MAX_OUTPUT_TOKENS,
              temperature: 0.2,
              // مستوى تفكير منخفض: كان الافتراضي يستهلك ٣١-٤٢ ثانية قبل
              // أول حرف. الإجابة تبقى موسعة (سقف الإخراج كما هو)؛
              // ويُضبط من LLM_THINKING_LEVEL (low/medium/high/off).
              ...(useThinking && thinkingLevel && thinkingLevel !== 'off'
                ? { thinkingConfig: { thinkingLevel } }
                : {}),
            },
          }),
        },
      );
      } catch (e) {
        clearTimeout(timer);
        if (i === models.length - 1) throw e;
        continue;
      }
      clearTimeout(timer);
      if (res.ok) return res;
      const detail = (await res.text().catch(() => '')).split(apiKey).join('[key]').slice(0, 300);
      const retryable = [404, 429, 500, 502, 503, 504].includes(res.status);
      if (!retryable || i === models.length - 1) {
        const err = new Error(`provider ${res.status}: ${detail}`);
        err.status = res.status;
        throw err;
      }
    }
    return res;
  };
  const fetchWithFallback = async () => {
    try {
      return await callModel(true);
    } catch (e) {
      // إن رفض النموذج إعداد التفكير (٤٠٠) نعيد المحاولة بدونه فورًا
      // حتى لا يكسر التسريعُ المساعدَ أبدًا.
      if (e?.status === 400 && thinkingLevel && thinkingLevel !== 'off') {
        return callModel(false);
      }
      throw e;
    }
  };
  const extract = (data) =>
    (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
  if (!wantStream) {
    const res = await fetchWithFallback();
    const answer = extract(await res.json());
    if (!answer.trim()) return askJson({ error: 'empty_answer' }, 502);
    const finalAnswer = ensureDisclaimer(answer);
    if (cacheKey) cacheSet(cacheKey, finalAnswer);
    return askJson({ answer: finalAnswer });
  }
  // البث يُفتح فورًا (ترويسات + تعليق اتصال) وطلب النموذج يحدث داخله،
  // فلا ينتظر التطبيق ترويسات Gemini التي تأتي مع أول حرف.
  return sseResponse(async (emit) => {
    const res = await fetchWithFallback();
    await readSseLines(res, (line) => {
      if (!line.startsWith('data:')) return;
      try {
        const text = extract(JSON.parse(line.slice(5).trim()));
        if (text) emit(text);
      } catch {}
    });
  }, cacheKey);
}

// «ولك بالمثل» — بطاقات دعاء متبادل بين مستخدمي يقين (١٤ ديسمبر ٢٠٢٦).
// كل بطاقة ليها كود خاص، والدعاء بيروح لصاحب الكود بس. التسجيل
// بيعدي على موافقة المطوّر قبل الظهور. التخزين في KV باسم WALAKA.

const W_MAX_PHOTO = 160000; // base64 chars (~120KB jpeg)

// كود تسلسلي تلقائي (طلب حسام ١٤ ديسمبر ٢٠٢٦): YQ-0001، YQ-0002…
async function wNextCode(env) {
  const seq = await wGet(env, 'seq', { n: 0 });
  let n = (seq.n || 0) + 1;
  let code = 'YQ-' + String(n).padStart(4, '0');
  // حماية من أي تصادم نادر: تخطّى الأكواد المستعملة.
  for (let i = 0; i < 20; i++) {
    const clash = await wGet(env, 'card:' + code, null);
    if (!clash) break;
    n++;
    code = 'YQ-' + String(n).padStart(4, '0');
  }
  await wPut(env, 'seq', { n });
  return code;
}

function wToday() {
  // يوم بتوقيت القاهرة تقريبًا (UTC+2) لأغراض الإحصائيات اليومية.
  const d = new Date(Date.now() + 2 * 3600 * 1000);
  return d.toISOString().slice(0, 10);
}

async function wGet(env, key, fallback) {
  try {
    const v = await env.WALAKA.get(key, 'json');
    return v == null ? fallback : v;
  } catch (_) {
    return fallback;
  }
}

async function wPut(env, key, value, ttl) {
  const opts = ttl ? { expirationTtl: ttl } : undefined;
  await env.WALAKA.put(key, JSON.stringify(value), opts);
}

function wPublicCard(card) {
  return {
    code: card.code,
    name: card.name,
    gender: card.gender === 'f' ? 'f' : 'm',
    photo: card.photo || '',
    totalDuas: card.totalDuas || 0,
    peopleCount: card.peopleCount || 0,
    todayDuas: card.todayDate === wToday() ? (card.todayDuas || 0) : 0,
  };
}

async function wIsAdmin(env, deviceId) {
  if (!deviceId) return false;
  const admins = await wGet(env, 'admins', []);
  return Array.isArray(admins) && admins.includes(deviceId);
}

async function walakaRegister(req, env) {
  const b = await req.json().catch(() => null);
  if (!b) return json({ ok: false, error: 'bad_json' }, 400);
  const deviceId = String(b.deviceId || '').slice(0, 80);
  const name = String(b.name || '').trim().slice(0, 40);
  const photo = String(b.photo || '');
  if (!deviceId || name.length < 2) return json({ ok: false, error: 'bad_input' }, 400);
  if (/https?:|www\.|\.com|\.net/i.test(name)) return json({ ok: false, error: 'bad_name' }, 400);
  if (!photo || photo.length > W_MAX_PHOTO) return json({ ok: false, error: 'bad_photo' }, 400);

  const existing = await wGet(env, 'device:' + deviceId, null);
  if (existing && existing.code) {
    const card = await wGet(env, 'card:' + existing.code, null);
    // بطاقة مرفوضة: المستخدم يقدر يسجل من جديد بصورة أو اسم مناسب.
    if (card && card.status !== 'rejected') {
      return json({ ok: true, card: wPublicCard(card), status: card.status });
    }
  }

  const code = await wNextCode(env);
  const card = {
    code, deviceId, name, photo,
    gender: b.gender === 'f' ? 'f' : 'm',
    status: 'pending',
    createdAt: Date.now(),
    totalDuas: 0, peopleCount: 0, todayDuas: 0, todayDate: wToday(),
  };
  await wPut(env, 'card:' + code, card);
  await wPut(env, 'device:' + deviceId, { code });
  // إشعار للمطوّر إن في بطاقة جديدة للمراجعة.
  const admins = await wGet(env, 'admins', []);
  if (Array.isArray(admins)) {
    for (const adminId of admins) {
      if (adminId === deviceId) continue;
      const inboxKey = 'inbox:' + adminId;
      const inbox = await wGet(env, inboxKey, []);
      inbox.unshift({
        type: 'pending', fromCode: code, fromName: name,
        duaId: 0, at: Date.now(), read: false,
      });
      await wPut(env, inboxKey, inbox.slice(0, 100));
      await walakaPush(env, adminId,
        { type: 'pending', fromCode: code, fromName: name });
    }
  }
  return json({ ok: true, card: wPublicCard(card), status: 'pending' });
}

async function walakaMe(req, env) {
  const u = new URL(req.url);
  const deviceId = u.searchParams.get('deviceId') || '';
  const isAdmin = await wIsAdmin(env, deviceId);
  const dev = await wGet(env, 'device:' + deviceId, null);
  if (!dev || !dev.code) return json({ ok: true, card: null, isAdmin });
  const card = await wGet(env, 'card:' + dev.code, null);
  if (!card) return json({ ok: true, card: null, isAdmin });
  const given = await wGet(env, 'given:' + deviceId, { total: 0 });
  return json({
    ok: true, isAdmin,
    card: wPublicCard(card), status: card.status,
    givenTotal: given.total || 0,
  });
}

async function walakaCards(req, env) {
  const list = await env.WALAKA.list({ prefix: 'card:' });
  const cards = [];
  for (const k of list.keys) {
    const card = await wGet(env, k.name, null);
    if (card && card.status === 'approved') cards.push(wPublicCard(card));
  }
  // ترتيب دوّار يومي: نفس اليوم نفس الترتيب لكل المستخدمين.
  const seed = wToday().split('-').join('');
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  cards.sort((a, b) => {
    const ha = (h ^ [...a.code].reduce((x, c) => x * 33 + c.charCodeAt(0), 7)) >>> 0;
    const hb = (h ^ [...b.code].reduce((x, c) => x * 33 + c.charCodeAt(0), 7)) >>> 0;
    return ha - hb;
  });
  return json({ ok: true, cards: cards.slice(0, 200) });
}

async function walakaCard(req, env, code) {
  const card = await wGet(env, 'card:' + code, null);
  if (!card || card.status !== 'approved') return json({ ok: false, error: 'not_found' }, 404);
  return json({ ok: true, card: wPublicCard(card) });
}


// ---------- إشعارات فورية FCM (أمر حسام ٢٣ ديسمبر ٢٠٢٦) ----------
// بتشتغل أول ما يتحط سر FCM_SA_JSON (مفتاح حساب خدمة Firebase)
// في أسرار الوسيط؛ قبل كده الإرسال بيتخطى بصمت والفحص
// الدوري كل ٣٠ دقيقة يفضل هو الشغال.
let fcmTokenCache = { token: '', exp: 0 };
function b64url(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function fcmAccessToken(env) {
  if (!env.FCM_SA_JSON) return null;
  if (fcmTokenCache.token && Date.now() < fcmTokenCache.exp) return fcmTokenCache;
  try {
    const sa = JSON.parse(env.FCM_SA_JSON);
    const now = Math.floor(Date.now() / 1000);
    const header = b64url(new TextEncoder().encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
    const claims = b64url(new TextEncoder().encode(JSON.stringify({
      iss: sa.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging',
      aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
    })));
    const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s/g, '');
    const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('pkcs8', der,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key,
      new TextEncoder().encode(header + '.' + claims));
    const jwt = header + '.' + claims + '.' + b64url(sig);
    const r = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=' + jwt,
    });
    const d = await r.json().catch(() => null);
    if (!d || !d.access_token) return null;
    fcmTokenCache = { token: d.access_token, exp: Date.now() + 50 * 60 * 1000, project: sa.project_id };
    return fcmTokenCache;
  } catch (_) { return null; }
}
async function walakaPush(env, deviceId, data) {
  try {
    const rec = await wGet(env, 'fcm:' + deviceId, null);
    if (!rec || !rec.token) return false;
    const auth = await fcmAccessToken(env);
    if (!auth) return false;
    const r = await fetch('https://fcm.googleapis.com/v1/projects/' + auth.project + '/messages:send', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + auth.token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: { token: rec.token, data,
        android: { priority: 'high' } } }),
    });
    if (r.status === 404 || r.status === 400) {
      await env.WALAKA.delete('fcm:' + deviceId); // توكن ميت
    }
    return r.ok;
  } catch (_) { return false; }
}
async function walakaFcmToken(req, env) {
  const b = await req.json().catch(() => null);
  const deviceId = String((b && b.deviceId) || '').slice(0, 80);
  const token = String((b && b.token) || '').slice(0, 512);
  if (!deviceId || token.length < 20) return json({ ok: false, error: 'bad_input' }, 400);
  await wPut(env, 'fcm:' + deviceId, { token, at: Date.now() });
  return json({ ok: true, pushReady: !!env.FCM_SA_JSON });
}

async function walakaDua(req, env) {
  const b = await req.json().catch(() => null);
  if (!b) return json({ ok: false, error: 'bad_json' }, 400);
  const deviceId = String(b.deviceId || '').slice(0, 80);
  const toCode = String(b.toCode || '').toUpperCase().slice(0, 12);
  const duaId = Number(b.duaId || 0);
  if (!deviceId || !toCode) return json({ ok: false, error: 'bad_input' }, 400);

  const card = await wGet(env, 'card:' + toCode, null);
  if (!card || card.status !== 'approved') return json({ ok: false, error: 'not_found' }, 404);
  if (card.deviceId === deviceId) return json({ ok: false, error: 'self' }, 400);

  const fromDev = await wGet(env, 'device:' + deviceId, null);
  const fromCard = fromDev && fromDev.code ? await wGet(env, 'card:' + fromDev.code, null) : null;
  const fromName = fromCard ? fromCard.name : 'مسلم';
  const fromCode = fromCard ? fromCard.code : '';

  const today = wToday();
  const dayKey = 'duaday:' + deviceId + ':' + toCode + ':' + today;
  const dayCount = (await wGet(env, dayKey, { n: 0 })).n || 0;

  // تحديث إحصائيات البطاقة.
  if (card.todayDate !== today) { card.todayDate = today; card.todayDuas = 0; }
  card.todayDuas = (card.todayDuas || 0) + 1;
  card.totalDuas = (card.totalDuas || 0) + 1;
  if (dayCount === 0) card.peopleCount = (card.peopleCount || 0) + 1;
  await wPut(env, 'card:' + toCode, card);
  await wPut(env, dayKey, { n: dayCount + 1 }, 3 * 24 * 3600);

  // إحصائية «دعا لغيره» عند المرسل.
  const given = await wGet(env, 'given:' + deviceId, { total: 0 });
  given.total = (given.total || 0) + 1;
  await wPut(env, 'given:' + deviceId, given);

  // مين دعا لصاحب البطاقة وكم مرة (طلب حسام: صفحة
  // البطاقة تعرض اللي دعوا له بعدد دعواتهم).
  if (fromCode) {
    const giversKey = 'givers:' + toCode;
    const givers = await wGet(env, giversKey, {});
    const g = givers[fromCode] || { count: 0, lastAt: 0 };
    g.count = (g.count || 0) + 1;
    g.lastAt = Date.now();
    givers[fromCode] = g;
    await wPut(env, giversKey, givers);
  }

  // إشعار لصاحب البطاقة: أول ٣ دعوات في اليوم من نفس الشخص.
  let notified = false;
  if (dayCount < 3) {
    const inboxKey = 'inbox:' + card.deviceId;
    const inbox = await wGet(env, inboxKey, []);
    inbox.unshift({ type: 'dua', fromCode, fromName, duaId, at: Date.now(), read: false });
    await wPut(env, inboxKey, inbox.slice(0, 100));
    notified = true;
    await walakaPush(env, card.deviceId,
      { type: 'dua', fromCode, fromName });
  }
  return json({ ok: true, notified, card: wPublicCard(card) });
}

async function walakaGivers(req, env) {
  const u = new URL(req.url);
  const deviceId = u.searchParams.get('deviceId') || '';
  const dev = await wGet(env, 'device:' + deviceId, null);
  if (!dev || !dev.code) return json({ ok: true, givers: [] });
  const givers = await wGet(env, 'givers:' + dev.code, {});
  const out = [];
  for (const code of Object.keys(givers)) {
    const c = await wGet(env, 'card:' + code, null);
    if (!c || c.status !== 'approved') continue;
    out.push({
      code: c.code, name: c.name, photo: c.photo,
      count: givers[code].count || 0, lastAt: givers[code].lastAt || 0,
    });
  }
  out.sort((a, b) => b.lastAt - a.lastAt);
  return json({ ok: true, givers: out.slice(0, 100) });
}

async function walakaInbox(req, env) {
  const u = new URL(req.url);
  const deviceId = u.searchParams.get('deviceId') || '';
  const inbox = await wGet(env, 'inbox:' + deviceId, []);
  const unread = inbox.filter((i) => !i.read).length;
  return json({ ok: true, items: inbox.slice(0, 50), unread });
}

async function walakaInboxRead(req, env) {
  const b = await req.json().catch(() => null);
  const deviceId = String((b && b.deviceId) || '').slice(0, 80);
  if (!deviceId) return json({ ok: false, error: 'bad_input' }, 400);
  const inbox = await wGet(env, 'inbox:' + deviceId, []);
  for (const i of inbox) i.read = true;
  await wPut(env, 'inbox:' + deviceId, inbox);
  return json({ ok: true });
}

async function walakaAdminPending(req, env) {
  const u = new URL(req.url);
  const deviceId = u.searchParams.get('deviceId') || '';
  if (!(await wIsAdmin(env, deviceId))) return json({ ok: false, error: 'forbidden' }, 403);
  const list = await env.WALAKA.list({ prefix: 'card:' });
  const pending = [];
  for (const k of list.keys) {
    const card = await wGet(env, k.name, null);
    if (card && card.status === 'pending') {
      pending.push({ code: card.code, name: card.name, photo: card.photo, createdAt: card.createdAt });
    }
  }
  pending.sort((a, b) => a.createdAt - b.createdAt);
  return json({ ok: true, pending });
}

async function walakaAdminDecide(req, env) {
  const b = await req.json().catch(() => null);
  if (!b) return json({ ok: false, error: 'bad_json' }, 400);
  const deviceId = String(b.deviceId || '');
  if (!(await wIsAdmin(env, deviceId))) return json({ ok: false, error: 'forbidden' }, 403);
  const code = String(b.code || '').toUpperCase();
  const card = await wGet(env, 'card:' + code, null);
  if (!card) return json({ ok: false, error: 'not_found' }, 404);
  card.status = b.approve ? 'approved' : 'rejected';
  await wPut(env, 'card:' + code, card);
  // إشعار لصاحب البطاقة عند الموافقة (طلب حسام ١٤ ديسمبر ٢٠٢٦).
  if (b.approve) {
    const inboxKey = 'inbox:' + card.deviceId;
    const inbox = await wGet(env, inboxKey, []);
    inbox.unshift({
      type: 'approved', fromCode: code, fromName: 'إدارة يقين',
      duaId: 0, at: Date.now(), read: false,
    });
    await wPut(env, inboxKey, inbox.slice(0, 100));
    await walakaPush(env, card.deviceId,
      { type: 'approved', fromCode: code, fromName: 'إدارة يقين' });
  }
  return json({ ok: true, status: card.status });
}


// ---------- تحديات الأسرة (طلب حسام ٢٠ ديسمبر ٢٠٢٦) ----------
// مجموعات عائلية خاصة بكود انضمام (بلا حسابات جديدة) على
// نفس بنية ولك بالمثل وKV نفسه (مفاتيح fam:). أنشطة مشتركة
// وكل عضو يتابع تقدمه هو — بلا ترتيب أو لوحة صدارة.
const FAM_MAX_MEMBERS = 20;
const FAM_MAX_ACTIVITIES = 30;

function famCode() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code = 'FAM-';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

async function famGetGroup(env, code) {
  return await wGet(env, 'fam:' + code, null);
}

function famPublicGroup(g, deviceId) {
  return {
    ok: true,
    code: g.code,
    name: g.name,
    isCreator: g.creator === deviceId,
    members: g.members.map((m) => ({ name: m.name, me: m.deviceId === deviceId })),
    activities: g.activities.map((a) => ({
      id: a.id,
      title: a.title,
      kind: a.kind,
      createdAt: a.createdAt,
      doneBy: g.members
        .filter((m) => (g.progress[m.deviceId] || {})[a.id] === true)
        .map((m) => m.name),
      myDone: (g.progress[deviceId] || {})[a.id] === true,
    })),
  };
}

async function familyCreate(req, env) {
  const b = await req.json().catch(() => null);
  if (!b) return json({ ok: false, error: 'bad_json' }, 400);
  const deviceId = String(b.deviceId || '').slice(0, 80);
  const name = String(b.name || '').trim().slice(0, 40);
  const groupName = String(b.groupName || '').trim().slice(0, 60);
  if (!deviceId || name.length < 2 || groupName.length < 2) {
    return json({ ok: false, error: 'bad_input' }, 400);
  }
  let code = famCode();
  for (let i = 0; i < 20; i++) {
    if (!(await famGetGroup(env, code))) break;
    code = famCode();
  }
  const g = {
    code,
    name: groupName,
    creator: deviceId,
    members: [{ deviceId, name }],
    activities: [],
    progress: {},
    createdAt: Date.now(),
  };
  await wPut(env, 'fam:' + code, g);
  const mine = await wGet(env, 'famdev:' + deviceId, []);
  if (!mine.includes(code)) {
    mine.push(code);
    await wPut(env, 'famdev:' + deviceId, mine.slice(0, 20));
  }
  return json(famPublicGroup(g, deviceId));
}

async function familyJoin(req, env) {
  const b = await req.json().catch(() => null);
  if (!b) return json({ ok: false, error: 'bad_json' }, 400);
  const deviceId = String(b.deviceId || '').slice(0, 80);
  const name = String(b.name || '').trim().slice(0, 40);
  const code = String(b.code || '').trim().toUpperCase().slice(0, 12);
  if (!deviceId || name.length < 2 || !code) {
    return json({ ok: false, error: 'bad_input' }, 400);
  }
  const g = await famGetGroup(env, code);
  if (!g) return json({ ok: false, error: 'not_found' }, 404);
  const existing = g.members.find((m) => m.deviceId === deviceId);
  if (!existing) {
    if (g.members.length >= FAM_MAX_MEMBERS) {
      return json({ ok: false, error: 'full' }, 409);
    }
    g.members.push({ deviceId, name });
    await wPut(env, 'fam:' + code, g);
  } else if (existing.name !== name) {
    existing.name = name;
    await wPut(env, 'fam:' + code, g);
  }
  const mine = await wGet(env, 'famdev:' + deviceId, []);
  if (!mine.includes(code)) {
    mine.push(code);
    await wPut(env, 'famdev:' + deviceId, mine.slice(0, 20));
  }
  return json(famPublicGroup(g, deviceId));
}

async function familyMe(req, env) {
  const u = new URL(req.url);
  const deviceId = u.searchParams.get('deviceId') || '';
  if (!deviceId) return json({ ok: false, error: 'bad_input' }, 400);
  const codes = await wGet(env, 'famdev:' + deviceId, []);
  const groups = [];
  for (const code of codes) {
    const g = await famGetGroup(env, code);
    if (g) groups.push({ code: g.code, name: g.name, members: g.members.length, activities: g.activities.length });
  }
  return json({ ok: true, groups });
}

async function familyGroup(req, env) {
  const u = new URL(req.url);
  const deviceId = u.searchParams.get('deviceId') || '';
  const code = (u.searchParams.get('code') || '').toUpperCase();
  const g = await famGetGroup(env, code);
  if (!g) return json({ ok: false, error: 'not_found' }, 404);
  if (!g.members.some((m) => m.deviceId === deviceId)) {
    return json({ ok: false, error: 'not_member' }, 403);
  }
  return json(famPublicGroup(g, deviceId));
}

async function familyActivity(req, env) {
  const b = await req.json().catch(() => null);
  if (!b) return json({ ok: false, error: 'bad_json' }, 400);
  const deviceId = String(b.deviceId || '').slice(0, 80);
  const code = String(b.code || '').trim().toUpperCase().slice(0, 12);
  const title = String(b.title || '').trim().slice(0, 80);
  const kind = String(b.kind || 'custom').slice(0, 20);
  if (!deviceId || !code || title.length < 2) {
    return json({ ok: false, error: 'bad_input' }, 400);
  }
  const g = await famGetGroup(env, code);
  if (!g) return json({ ok: false, error: 'not_found' }, 404);
  if (g.creator !== deviceId) return json({ ok: false, error: 'not_creator' }, 403);
  if (g.activities.length >= FAM_MAX_ACTIVITIES) {
    return json({ ok: false, error: 'too_many' }, 409);
  }
  g.activities.push({ id: Date.now(), title, kind, createdAt: Date.now() });
  await wPut(env, 'fam:' + code, g);
  return json(famPublicGroup(g, deviceId));
}

async function familyProgress(req, env) {
  const b = await req.json().catch(() => null);
  if (!b) return json({ ok: false, error: 'bad_json' }, 400);
  const deviceId = String(b.deviceId || '').slice(0, 80);
  const code = String(b.code || '').trim().toUpperCase().slice(0, 12);
  const activityId = Number(b.activityId || 0);
  const done = b.done === true;
  if (!deviceId || !code || !activityId) {
    return json({ ok: false, error: 'bad_input' }, 400);
  }
  const g = await famGetGroup(env, code);
  if (!g) return json({ ok: false, error: 'not_found' }, 404);
  if (!g.members.some((m) => m.deviceId === deviceId)) {
    return json({ ok: false, error: 'not_member' }, 403);
  }
  if (!g.activities.some((a) => a.id === activityId)) {
    return json({ ok: false, error: 'no_activity' }, 404);
  }
  g.progress[deviceId] = g.progress[deviceId] || {};
  g.progress[deviceId][activityId] = done;
  await wPut(env, 'fam:' + code, g);
  return json(famPublicGroup(g, deviceId));
}

async function handleFamily(req, env) {
  if (!env.WALAKA) return json({ ok: false, error: 'not_configured' }, 503);
  const key = req.headers.get('x-yaqeen-key') || '';
  if (env.APP_KEY && key !== env.APP_KEY) return json({ ok: false, error: 'unauthorized' }, 401);
  const u = new URL(req.url);
  const p = u.pathname;
  if (req.method === 'POST' && p === '/family/create') return familyCreate(req, env);
  if (req.method === 'POST' && p === '/family/join') return familyJoin(req, env);
  if (req.method === 'GET' && p === '/family/me') return familyMe(req, env);
  if (req.method === 'GET' && p === '/family/group') return familyGroup(req, env);
  if (req.method === 'POST' && p === '/family/activity') return familyActivity(req, env);
  if (req.method === 'POST' && p === '/family/progress') return familyProgress(req, env);
  return json({ ok: false, error: 'not_found' }, 404);
}


// ---------- تحدي الأصدقاء (ختمة/ورد جماعي) ----------
// مجموعات من صديقين فأكثر بلا حد أقصى للأعضاء، بكود دعوة
// CH-XXXXXX وكود خاص لكل عضو، وهدف ختمة (604) أو ورد يومي.
// تقدم كل عضو في مفتاح مستقل chalprog: حتى لا يتصادم إتمام
// صفحات الأعضاء في نفس اللحظة على مستند واحد. الإتمام صوتي
// في التطبيق، والوسيط يفرض: جلسة بدء مسجلة، حدًا أدنى لزمن
// الصفحة، تغطية مطابقة كافية، وتسلسل الصفحات بلا تخطي.
// عند إتمام ورد اليوم أو الهدف كله يصل باقي الأعضاء إشعار
// FCM فوري (نفس بنية ولك بالمثل).
const CHAL_MAX_GROUPS_PER_DEVICE = 50;
const CHAL_PASS_COVERAGE = 700; // بالألف (70%)

function chalRand(n) {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let s = '';
  const buf = new Uint8Array(n);
  crypto.getRandomValues(buf);
  for (let i = 0; i < n; i++) s += chars[buf[i] % chars.length];
  return s;
}

function chalToday() {
  // يوم القاهرة الحقيقي (يشمل التوقيت الصيفي).
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Cairo',
      year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(new Date());
  } catch (_) {
    return wToday();
  }
}

// نفس صيغة التطبيق: ~0.38 ثانية/كلمة، أدنى 18 وسقف 150.
function chalMinSeconds(wordCount) {
  const w = Math.max(5, Math.min(400, Math.floor(Number(wordCount) || 0)));
  return Math.max(18, Math.min(150, Math.ceil(w * 0.38)));
}

async function chalGetGroup(env, code) {
  return await wGet(env, 'chal:' + code, null);
}

function chalNextPage(g, done) {
  return ((g.startPage - 1 + done) % 604) + 1;
}

async function chalProgress(env, code, deviceId) {
  const p = await wGet(env, 'chalprog:' + code + ':' + deviceId, null);
  return p || { done: 0, todayDate: '', today: 0, finishedAt: 0, lastAt: 0 };
}

async function chalPublicGroup(env, g, deviceId) {
  const today = chalToday();
  const members = await Promise.all(g.members.map(async (m) => {
    const p = await chalProgress(env, g.code, m.deviceId);
    const finished = p.done >= g.totalPages;
    return {
      name: m.name,
      memberCode: m.memberCode,
      me: m.deviceId === deviceId,
      donePages: Math.min(p.done, g.totalPages),
      todayPages: p.todayDate === today ? (p.today || 0) : 0,
      nextPage: chalNextPage(g, Math.min(p.done, g.totalPages)),
      finished,
      joinedAt: m.joinedAt || 0,
    };
  }));
  members.sort((a, b) => (b.donePages - a.donePages) || (a.joinedAt - b.joinedAt));
  return {
    ok: true,
    code: g.code,
    name: g.name,
    kind: g.kind,
    totalPages: g.totalPages,
    dailyPages: g.dailyPages,
    days: g.days,
    startPage: g.startPage,
    isCreator: g.creator === deviceId,
    createdAt: g.createdAt,
    members,
  };
}

async function chalAddToMine(env, deviceId, code) {
  const mine = await wGet(env, 'chaldev:' + deviceId, []);
  if (!mine.includes(code)) {
    mine.push(code);
    await wPut(env, 'chaldev:' + deviceId,
      mine.slice(-CHAL_MAX_GROUPS_PER_DEVICE));
  }
}

function chalMemberCode(g) {
  for (let i = 0; i < 50; i++) {
    const code = 'M-' + chalRand(4);
    if (!g.members.some((m) => m.memberCode === code)) return code;
  }
  return 'M-' + chalRand(6);
}

function chalCleanName(v, max) {
  const s = String(v || '').trim().slice(0, max);
  if (s.length < 2) return '';
  if (/https?:|www\.|\.com|\.net/i.test(s)) return '';
  return s;
}

async function chalNotify(env, ctx, g, exceptDeviceId, data) {
  const targets = g.members
    .map((m) => m.deviceId)
    .filter((id) => id !== exceptDeviceId);
  if (!targets.length) return;
  const job = Promise.all(targets.map((id) => walakaPush(env, id, data)))
    .catch(() => {});
  if (ctx && ctx.waitUntil) ctx.waitUntil(job);
  else await job;
}

async function challengeCreate(req, env) {
  const b = await req.json().catch(() => null);
  if (!b) return json({ ok: false, error: 'bad_json' }, 400);
  const deviceId = String(b.deviceId || '').slice(0, 80);
  const name = chalCleanName(b.name, 40);
  const groupName = chalCleanName(b.groupName, 60);
  const kind = b.kind === 'wird' ? 'wird' : 'khatma';
  const startPage = Math.max(1, Math.min(604, Math.floor(Number(b.startPage) || 1)));
  let days = Math.floor(Number(b.days) || 0);
  let dailyPages = Math.floor(Number(b.dailyPages) || 0);
  let totalPages;
  if (kind === 'khatma') {
    totalPages = 604;
    days = Math.max(0, Math.min(365, days));
    dailyPages = days > 0 ? Math.ceil(604 / days) : 0;
  } else {
    dailyPages = Math.max(1, Math.min(40, dailyPages));
    days = Math.max(1, Math.min(365, days || 30));
    totalPages = dailyPages * days;
  }
  if (!deviceId || !name || !groupName) {
    return json({ ok: false, error: 'bad_input' }, 400);
  }
  let code = 'CH-' + chalRand(6);
  for (let i = 0; i < 20; i++) {
    if (!(await chalGetGroup(env, code))) break;
    code = 'CH-' + chalRand(6);
  }
  const g = {
    code,
    name: groupName,
    kind,
    totalPages,
    dailyPages,
    days,
    startPage,
    creator: deviceId,
    members: [{
      deviceId, name, memberCode: 'M-' + chalRand(4), joinedAt: Date.now(),
    }],
    createdAt: Date.now(),
  };
  await wPut(env, 'chal:' + code, g);
  await chalAddToMine(env, deviceId, code);
  return json(await chalPublicGroup(env, g, deviceId));
}

async function challengeJoin(req, env, ctx) {
  const b = await req.json().catch(() => null);
  if (!b) return json({ ok: false, error: 'bad_json' }, 400);
  const deviceId = String(b.deviceId || '').slice(0, 80);
  const name = chalCleanName(b.name, 40);
  const code = String(b.code || '').trim().toUpperCase().slice(0, 12);
  if (!deviceId || !name || !code) {
    return json({ ok: false, error: 'bad_input' }, 400);
  }
  const g = await chalGetGroup(env, code);
  if (!g) return json({ ok: false, error: 'not_found' }, 404);
  const existing = g.members.find((m) => m.deviceId === deviceId);
  let joinedNow = false;
  if (!existing) {
    // بلا حد أقصى للأعضاء (2 فأكثر).
    g.members.push({
      deviceId, name, memberCode: chalMemberCode(g), joinedAt: Date.now(),
    });
    await wPut(env, 'chal:' + code, g);
    joinedNow = true;
  } else if (existing.name !== name) {
    existing.name = name;
    await wPut(env, 'chal:' + code, g);
  }
  await chalAddToMine(env, deviceId, code);
  if (joinedNow && g.creator !== deviceId) {
    await chalNotify(env, ctx, { ...g, members: g.members.filter((m) => m.deviceId === g.creator) },
      deviceId, {
        type: 'challenge_join',
        code: g.code,
        fromName: name,
        groupName: g.name,
        title: 'تحدي الأصدقاء',
        body: name + ' انضم لمجموعة «' + g.name + '» — صرتم ' + g.members.length + ' أعضاء',
      });
  }
  return json(await chalPublicGroup(env, g, deviceId));
}

async function challengeMe(req, env) {
  const u = new URL(req.url);
  const deviceId = u.searchParams.get('deviceId') || '';
  if (!deviceId) return json({ ok: false, error: 'bad_input' }, 400);
  const codes = await wGet(env, 'chaldev:' + deviceId, []);
  const groups = [];
  for (const code of codes) {
    const g = await chalGetGroup(env, code);
    if (!g || !g.members.some((m) => m.deviceId === deviceId)) continue;
    const p = await chalProgress(env, code, deviceId);
    groups.push({
      code: g.code,
      name: g.name,
      kind: g.kind,
      members: g.members.length,
      myDonePages: Math.min(p.done, g.totalPages),
      totalPages: g.totalPages,
    });
  }
  return json({ ok: true, groups });
}

async function challengeGroup(req, env) {
  const u = new URL(req.url);
  const deviceId = u.searchParams.get('deviceId') || '';
  const code = (u.searchParams.get('code') || '').toUpperCase();
  const g = await chalGetGroup(env, code);
  if (!g) return json({ ok: false, error: 'not_found' }, 404);
  if (!g.members.some((m) => m.deviceId === deviceId)) {
    return json({ ok: false, error: 'not_member' }, 403);
  }
  return json(await chalPublicGroup(env, g, deviceId));
}

async function challengeLeave(req, env) {
  const b = await req.json().catch(() => null);
  const deviceId = String((b && b.deviceId) || '').slice(0, 80);
  const code = String((b && b.code) || '').trim().toUpperCase().slice(0, 12);
  if (!deviceId || !code) return json({ ok: false, error: 'bad_input' }, 400);
  const g = await chalGetGroup(env, code);
  if (!g) return json({ ok: false, error: 'not_found' }, 404);
  g.members = g.members.filter((m) => m.deviceId !== deviceId);
  await env.WALAKA.delete('chalprog:' + code + ':' + deviceId);
  await env.WALAKA.delete('chalsess:' + code + ':' + deviceId);
  if (!g.members.length) {
    await env.WALAKA.delete('chal:' + code);
  } else {
    if (g.creator === deviceId) {
      g.creator = g.members
        .slice()
        .sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0))[0].deviceId;
    }
    await wPut(env, 'chal:' + code, g);
  }
  const mine = await wGet(env, 'chaldev:' + deviceId, []);
  await wPut(env, 'chaldev:' + deviceId, mine.filter((c) => c !== code));
  return json({ ok: true });
}

async function challengePageStart(req, env) {
  const b = await req.json().catch(() => null);
  if (!b) return json({ ok: false, error: 'bad_json' }, 400);
  const deviceId = String(b.deviceId || '').slice(0, 80);
  const code = String(b.code || '').trim().toUpperCase().slice(0, 12);
  const page = Math.floor(Number(b.page) || 0);
  if (!deviceId || !code || page < 1 || page > 604) {
    return json({ ok: false, error: 'bad_input' }, 400);
  }
  const g = await chalGetGroup(env, code);
  if (!g) return json({ ok: false, error: 'not_found' }, 404);
  if (!g.members.some((m) => m.deviceId === deviceId)) {
    return json({ ok: false, error: 'not_member' }, 403);
  }
  const p = await chalProgress(env, code, deviceId);
  if (p.done >= g.totalPages) {
    return json({ ok: false, error: 'finished' }, 409);
  }
  const expected = chalNextPage(g, p.done);
  if (page !== expected) {
    return json({ ok: false, error: 'wrong_page', expected }, 409);
  }
  const minSeconds = chalMinSeconds(b.wordCount);
  const sessKey = 'chalsess:' + code + ':' + deviceId;
  const prev = await wGet(env, sessKey, null);
  // إعادة البدء لنفس الصفحة لا تصفّر العداد (مكافحة الغش).
  const startedAt = prev && prev.page === page ? prev.startedAt : Date.now();
  const keptMin = prev && prev.page === page
    ? Math.max(prev.minSeconds || 0, minSeconds)
    : minSeconds;
  await wPut(env, sessKey,
    { page, startedAt, minSeconds: keptMin }, 2 * 3600);
  return json({ ok: true, page, minSeconds: keptMin, startedAt });
}

async function challengePageComplete(req, env, ctx) {
  const b = await req.json().catch(() => null);
  if (!b) return json({ ok: false, error: 'bad_json' }, 400);
  const deviceId = String(b.deviceId || '').slice(0, 80);
  const code = String(b.code || '').trim().toUpperCase().slice(0, 12);
  const page = Math.floor(Number(b.page) || 0);
  const coverage = Math.floor(Number(b.coverage) || 0);
  if (!deviceId || !code || page < 1 || page > 604) {
    return json({ ok: false, error: 'bad_input' }, 400);
  }
  if (coverage < CHAL_PASS_COVERAGE) {
    return json({ ok: false, error: 'low_coverage' }, 422);
  }
  const g = await chalGetGroup(env, code);
  if (!g) return json({ ok: false, error: 'not_found' }, 404);
  const member = g.members.find((m) => m.deviceId === deviceId);
  if (!member) return json({ ok: false, error: 'not_member' }, 403);
  const p = await chalProgress(env, code, deviceId);
  if (p.done >= g.totalPages) {
    return json({ ok: false, error: 'finished' }, 409);
  }
  const expected = chalNextPage(g, p.done);
  if (page !== expected) {
    return json({ ok: false, error: 'wrong_page', expected }, 409);
  }
  const sessKey = 'chalsess:' + code + ':' + deviceId;
  const sess = await wGet(env, sessKey, null);
  if (!sess || sess.page !== page) {
    return json({ ok: false, error: 'no_session' }, 409);
  }
  const elapsed = Math.floor((Date.now() - sess.startedAt) / 1000);
  if (elapsed < sess.minSeconds) {
    return json({
      ok: false, error: 'too_fast',
      waitSeconds: sess.minSeconds - elapsed,
    }, 429);
  }

  const today = chalToday();
  const todayBefore = p.todayDate === today ? (p.today || 0) : 0;
  p.done += 1;
  p.todayDate = today;
  p.today = todayBefore + 1;
  p.lastAt = Date.now();
  const challengeDone = p.done >= g.totalPages;
  if (challengeDone && !p.finishedAt) p.finishedAt = Date.now();
  const dailyDone = g.dailyPages > 0
    && todayBefore < g.dailyPages
    && p.today >= g.dailyPages
    && p.notifiedDailyDate !== today;
  if (dailyDone) p.notifiedDailyDate = today;
  await wPut(env, 'chalprog:' + code + ':' + deviceId, p);
  await env.WALAKA.delete(sessKey);

  if (challengeDone || dailyDone) {
    const data = challengeDone
      ? {
          type: 'challenge_done',
          code: g.code,
          fromName: member.name,
          groupName: g.name,
          title: 'تحدي الأصدقاء 🎉',
          body: member.name + ' أتم هدف «' + g.name + '» كاملًا — باركوا له وتابعوا تقدمكم',
        }
      : {
          type: 'challenge_daily',
          code: g.code,
          fromName: member.name,
          groupName: g.name,
          title: 'تحدي الأصدقاء',
          body: member.name + ' أتم ورد اليوم في «' + g.name + '» (' + p.today + ' صفحات) — دورك دلوقتي',
        };
    await chalNotify(env, ctx, g, deviceId, data);
  }

  const pub = await chalPublicGroup(env, g, deviceId);
  pub.dailyDone = dailyDone;
  pub.challengeDone = challengeDone;
  return json(pub);
}

// صفحة دعوة مجموعة «تحدي الأصدقاء» (عامة بلا مفتاح):
// لو التطبيق مثبّت تفتحه على الانضمام مباشرة، ولو لا
// تعرض تحميله ثم الضغط على الرابط تاني للانضمام.
function challengeInvitePage(req) {
  const u = new URL(req.url);
  const code = (u.searchParams.get('c') || '').toUpperCase()
    .replace(/[^A-Z0-9-]/g, '').slice(0, 12);
  const intent = 'intent://challenge?c=' + encodeURIComponent(code) +
    '#Intent;scheme=yaqeen;package=com.hossamelramly.yaqeen;end';
  const html = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>انضم لختمة جماعية — تطبيق يقين</title>' +
    '<meta property="og:title" content="تحدي الأصدقاء — ختمة جماعية في تطبيق يقين">' +
    '<meta property="og:description" content="اضغط الرابط وادخل مجموعة الختمة على طول، واقرأ وردك بصوتك في المصحف الذكي">' +
    '<style>body{margin:0;font-family:Tahoma,Arial,sans-serif;background:#0A0A0B;color:#fff;display:flex;min-height:100vh;align-items:center;justify-content:center}' +
    '.card{max-width:420px;width:92%;background:#14101F;border:1.5px solid #EAC25E;border-radius:22px;padding:28px 22px;text-align:center}' +
    'h1{color:#EAC25E;font-size:28px;margin:6px 0}.sub{color:#CFC4E8;line-height:1.8}' +
    '.code{display:inline-block;background:#EAC25E;color:#281B39;font-weight:900;font-size:20px;padding:6px 22px;border-radius:999px;margin:10px 0;letter-spacing:1px}' +
    '.btn{display:block;margin:12px auto;padding:15px 18px;border-radius:14px;font-size:18px;font-weight:900;text-decoration:none;max-width:320px}' +
    '.open{background:#1B7A43;color:#fff}.dl{background:#281B39;color:#EAC25E;border:1.5px solid #EAC25E}' +
    '.note{color:#9B8FBF;font-size:13px;line-height:1.7}.foot{color:#6E6390;font-size:12px;margin-top:18px}</style></head><body>' +
    '<div class="card"><h1>تحدي الأصدقاء 📖</h1>' +
    '<p class="sub">دعوة لختمة جماعية في تطبيق يقين<br>ادخل المجموعة واقرأ وردك بصوتك، وتسابقوا إلى الختمة</p>' +
    '<div class="code">' + (code || '—') + '</div>' +
    '<a class="btn open" href="' + intent + '">ادخل المجموعة في التطبيق</a>' +
    '<a class="btn dl" href="https://hossamelramly3-gif.github.io/download/">حمّل تطبيق يقين</a>' +
    '<p class="note">لو التطبيق عندك، الضغطة هتفتح الانضمام للمجموعة على طول.<br>' +
    'لو مش عندك، حمّله وثبّته الأول وبعدين اضغط رابط الدعوة تاني هتدخل المجموعة مباشرة.</p>' +
    '<p class="foot">يقين — رفيق المسلم في يومه<br>برمجة وتطوير: حسام الرملي</p></div>' +
    '<script>setTimeout(function(){location.href=' + JSON.stringify(intent) + ';},600);</script>' +
    '</body></html>';
  return new Response(html, { headers: {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'public, max-age=300' } });
}

async function handleChallenge(req, env, ctx) {
  const _u = new URL(req.url);
  if (req.method === 'GET' && _u.pathname === '/challenge/invite') {
    return challengeInvitePage(req);
  }
  if (!env.WALAKA) return json({ ok: false, error: 'not_configured' }, 503);
  const key = req.headers.get('x-yaqeen-key') || '';
  if (env.APP_KEY && key !== env.APP_KEY) {
    return json({ ok: false, error: 'unauthorized' }, 401);
  }
  const u = new URL(req.url);
  const p = u.pathname;
  if (req.method === 'POST' && p === '/challenge/create') return challengeCreate(req, env);
  if (req.method === 'POST' && p === '/challenge/join') return challengeJoin(req, env, ctx);
  if (req.method === 'GET' && p === '/challenge/me') return challengeMe(req, env);
  if (req.method === 'GET' && p === '/challenge/group') return challengeGroup(req, env);
  if (req.method === 'POST' && p === '/challenge/leave') return challengeLeave(req, env);
  if (req.method === 'POST' && p === '/challenge/page/start') return challengePageStart(req, env);
  if (req.method === 'POST' && p === '/challenge/page/complete') return challengePageComplete(req, env, ctx);
  return json({ ok: false, error: 'not_found' }, 404);
}

// ---------- عدّاد التثبيتات (طلب حسام 21 ديسمبر 2026) ----------
// معرّف عشوائي مجهول (UUIDv4) لكل تثبيت، بلا أي بيانات
// شخصية. سجل واحد لكل معرّف في WALAKA KV بمفتاح inst:<id>
// وقيمة {t: آخر ظهور}. العدد الكلي = عدد المفاتيح،
// والنشطون = من ظهر خلال آخر 30 يومًا.
const INST_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

async function installsRegister(req, env) {
  const b = await req.json().catch(() => null);
  if (!b) return json({ ok: false, error: 'bad_json' }, 400);
  const id = String(b.id || '').toLowerCase();
  if (!INST_ID_RE.test(id)) return json({ ok: false, error: 'bad_id' }, 400);
  const now = Date.now();
  const prev = await wGet(env, 'inst:' + id, null);
  // سجل واحد لكل معرّف؛ لا كتابة مكررة خلال ساعة (حماية من الإغراق).
  if (!prev || !prev.t || now - prev.t > 3600 * 1000) {
    await wPut(env, 'inst:' + id, { t: now });
  }
  return json({ ok: true });
}

async function installsCount(req, env) {
  const cutoff = Date.now() - 30 * 24 * 3600 * 1000;
  let total = 0;
  let active30 = 0;
  let cursor;
  do {
    const page = await env.WALAKA.list({ prefix: 'inst:', cursor });
    for (const k of page.keys) {
      total++;
      const v = await wGet(env, k.name, null);
      if (v && v.t && v.t >= cutoff) active30++;
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return json({ ok: true, total, active30 });
}

async function handleInstalls(req, env) {
  if (!env.WALAKA) return json({ ok: false, error: 'not_configured' }, 503);
  const key = req.headers.get('x-yaqeen-key') || '';
  if (env.APP_KEY && key !== env.APP_KEY) return json({ ok: false, error: 'unauthorized' }, 401);
  const u = new URL(req.url);
  const p = u.pathname;
  if (req.method === 'POST' && p === '/installs/register') return installsRegister(req, env);
  if (req.method === 'GET' && p === '/installs/count') return installsCount(req, env);
  return json({ ok: false, error: 'not_found' }, 404);
}

async function handleWalaka(req, env) {
  if (!env.WALAKA) return json({ ok: false, error: 'not_configured' }, 503);
  const key = req.headers.get('x-yaqeen-key') || '';
  if (env.APP_KEY && key !== env.APP_KEY) return json({ ok: false, error: 'unauthorized' }, 401);
  const u = new URL(req.url);
  const p = u.pathname;
  if (req.method === 'POST' && p === '/walaka/register') return walakaRegister(req, env);
  if (req.method === 'GET' && p === '/walaka/me') return walakaMe(req, env);
  if (req.method === 'GET' && p === '/walaka/cards') return walakaCards(req, env);
  if (req.method === 'POST' && p === '/walaka/dua') return walakaDua(req, env);
  if (req.method === 'POST' && p === '/walaka/fcm-token') return walakaFcmToken(req, env);
  if (req.method === 'GET' && p === '/walaka/givers') return walakaGivers(req, env);
  if (req.method === 'GET' && p === '/walaka/inbox') return walakaInbox(req, env);
  if (req.method === 'POST' && p === '/walaka/inbox/read') return walakaInboxRead(req, env);
  if (req.method === 'GET' && p === '/walaka/admin/pending') return walakaAdminPending(req, env);
  if (req.method === 'POST' && p === '/walaka/admin/decide') return walakaAdminDecide(req, env);
  const m = p.match(/^\/walaka\/card\/([A-Za-z0-9-]+)$/);
  if (req.method === 'GET' && m) return walakaCard(req, env, m[1].toUpperCase());
  return json({ ok: false, error: 'not_found' }, 404);
}



// ---------- صفحات إجابات المساعد الشرعي (طلب حسام ١٧ ديسمبر ٢٠٢٦) ----------
// البطاقة الكاملة تتشارك كصفحة ويب برابط بدل صورة طويلة:
// POST /publish-answer {key, question, answer, fontScale} → {url}
// GET /a/<id> → صفحة بنفس تصميم البطاقة، واللوجو والشعار في الآخر.
function escHtml(t){
  return String(t || '').replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
const MD_TABLES = true; // إصلاح الجداول/الاقتباسات — فعّله حسام ١٧ ديسمبر ٢٠٢٦
function mdLite(t){
  const lines = escHtml(t).split(/\r?\n/);
  let html = '', listType = '', table = null;
  const inline = (x) => x
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<strong>$1</strong>');
  const closeList = () => { if (listType){ html += '</' + listType + '>'; listType = ''; } };
  const flushTable = () => {
    if (!table) return;
    html += '<table>';
    table.forEach((cells, i) => {
      const tag = i === 0 ? 'th' : 'td';
      html += '<tr>' + cells.map((c) => '<' + tag + '>' + inline(c) + '</' + tag + '>').join('') + '</tr>';
    });
    html += '</table>';
    table = null;
  };
  const cellsOf = (line) => line.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  const isSep = (line) => /^\|?[\s:|-]+\|?$/.test(line) && line.includes('-') && line.includes('|');
  for (let idx = 0; idx < lines.length; idx++){
    const line = lines[idx].trim();
    if (!line){ closeList(); flushTable(); continue; }
    if (MD_TABLES && line.includes('|') && (table || isSep((lines[idx + 1] || '').trim()))){
      if (isSep(line)) continue;
      closeList();
      if (!table) table = [];
      table.push(cellsOf(line));
      continue;
    }
    flushTable();
    if (MD_TABLES && /^(-{3,}|\*{3,}|_{3,})$/.test(line)){ closeList(); html += '<hr>'; continue; }
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h){ closeList(); html += '<h3>' + inline(h[2]) + '</h3>'; continue; }
    const bq = line.match(/^&gt;\s?(.*)$/);
    if (MD_TABLES && bq){ closeList(); html += '<blockquote>' + inline(bq[1]) + '</blockquote>'; continue; }
    const oli = line.match(/^(?:\d+|[٠-٩]+)[.)]\s+(.*)$/);
    if (oli){
      if (listType !== 'ol'){ closeList(); html += '<ol>'; listType = 'ol'; }
      html += '<li>' + inline(oli[1]) + '</li>'; continue;
    }
    const li = line.match(/^[-*•]\s+(.*)$/);
    if (li){
      if (listType !== 'ul'){ closeList(); html += '<ul>'; listType = 'ul'; }
      html += '<li>' + inline(li[1]) + '</li>'; continue;
    }
    closeList();
    html += '<p>' + inline(line) + '</p>';
  }
  closeList(); flushTable();
  return html;
}
// ===== التحقق من حديث (الموسوعة الحديثية — الدرر السنية) =====
function stripTags(x){
  return String(x || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ').trim();
}
function parseDorar(html){
  const out = [];
  const blocks = String(html || '').split('<div class="hadith"');
  for (let i = 1; i < blocks.length; i++){
    const b = blocks[i];
    const textPart = b.split('<div class="hadith-info">')[0] || '';
    const info = b.split('<div class="hadith-info">')[1] || '';
    const grab = (label) => {
      const m = info.match(new RegExp(label + ':</span>([\\s\\S]*?)(?=<span class="info-subtitle">|</div>)'));
      return m ? stripTags(m[1]) : '';
    };
    const text = stripTags(textPart.replace(/^[^>]*>/, '')).replace(/^\d+\s*-\s*/, '');
    if (!text) continue;
    const clean = (v) => (v === '-' || v === '—' || v === '–' ? '' : v);
    out.push({
      text,
      narrator: clean(grab('الراوي')),
      scholar: clean(grab('المحدث')),
      source: clean(grab('المصدر')),
      page: clean(grab('الصفحة أو الرقم')),
      grade: clean(grab('خلاصة حكم المحدث')),
    });
  }
  return out;
}
async function hadithCheck(req, env, u){
  const key = req.headers.get('x-yaqeen-key') || u.searchParams.get('key') || '';
  if(!env.APP_KEY || key !== env.APP_KEY) return json({ok:false, error:'unauthorized'}, 401);
  const skey = String(u.searchParams.get('skey') || '').trim().slice(0, 300);
  if (skey.length < 2) return json({ok:false, error:'short'}, 400);
  const cacheKey = 'hadith3:' + skey;
  try {
    const cached = await env.GUESTBOOK.get(cacheKey);
    if (cached) return json(JSON.parse(cached));
  } catch(e){}
  let data;
  try {
    const r = await fetch('https://dorar.net/dorar_api.json?skey=' + encodeURIComponent(skey), {
      headers: {'User-Agent': 'Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 Chrome/120 Safari/537.36', 'Accept': 'application/json'},
    });
    if (!r.ok) return json({ok:false, error:'upstream_' + r.status}, 502);
    data = await r.json();
  } catch(e){ return json({ok:false, error:'upstream'}, 502); }
  const results = parseDorar(data && data.ahadith && data.ahadith.result);
  const payload = {ok:true, results, more: 'https://dorar.net/hadith/search?q=' + encodeURIComponent(skey)};
  try { await env.GUESTBOOK.put(cacheKey, JSON.stringify(payload), {expirationTtl: 7 * 24 * 3600}); } catch(e){}
  return json(payload);
}

// ===== المصحف الذكي (الموسوعة القرآنية — Quranpedia MCP) =====
// POST /qp {tool, args} بهيدر x-yaqeen-key → يمرّر tools/call إلى
// quranpedia.net/mcp ويخزّن النتيجة في GUESTBOOK KV بمفتاح qp:<hash>
// وTTL ٣٠ يومًا (النصوص ثابتة). الرد: {ok:true, data:<JSON الأداة>}.
const QP_TOOLS = new Set([
  'get_ayah', 'search_quran', 'get_ayah_services', 'list_tafsir_books',
  'get_tafsir', 'get_all_tafsirs_for_ayah', 'get_surah_tafsir',
  'get_surah_tafsirs_index', 'compare_ayah_books', 'get_surah_books',
  'get_translations', 'get_surah_translations', 'list_translation_books',
  'get_word_meanings', 'get_qiraat', 'get_ayah_counting', 'get_morphology',
  'get_syntax', 'get_similar_ayahs', 'get_ayah_topics', 'get_topic',
  'list_topics', 'get_tafsir_bil_mathur', 'get_tadabbur_notes', 'get_note',
  'get_ayah_fatwas', 'get_fatwa', 'get_surah_fatwas', 'search_content',
  'list_surahs', 'get_surah_text', 'get_surah_info', 'list_mushafs',
  'list_reciters', 'get_recitation_audio', 'get_book', 'get_book_toc',
  'read_book', 'get_person', 'get_category', 'list_categories',
  'get_related_books', 'get_changes',
]);
async function qpHash(s){
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 40);
}
async function qpCall(req, env){
  const key = req.headers.get('x-yaqeen-key') || '';
  if(!env.APP_KEY || key !== env.APP_KEY) return json({ok:false, error:'unauthorized'}, 401);
  let body;
  try { body = await req.json(); } catch(e){ return json({ok:false, error:'bad_json'}, 400); }
  const tool = String(body.tool || '');
  if (!QP_TOOLS.has(tool)) return json({ok:false, error:'bad_tool'}, 400);
  const args = (body.args && typeof body.args === 'object' && !Array.isArray(body.args)) ? body.args : {};
  const cacheKey = 'qp:' + await qpHash(tool + '|' + JSON.stringify(args));
  try {
    const cached = await env.GUESTBOOK.get(cacheKey);
    if (cached) return json({ok:true, data: JSON.parse(cached), cached:true});
  } catch(e){}
  let data;
  try {
    const r = await fetch('https://quranpedia.net/mcp', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'Accept': 'application/json, text/event-stream', 'User-Agent': 'YaqeenApp/1.0'},
      body: JSON.stringify({jsonrpc:'2.0', id:1, method:'tools/call', params:{name: tool, arguments: args}}),
    });
    if (!r.ok) return json({ok:false, error:'upstream_' + r.status}, 502);
    const raw = await r.text();
    let rpc;
    try { rpc = JSON.parse(raw); } catch(e){
      // رد SSE: سطر data: فيه JSON
      const line = raw.split('\n').find((l) => l.startsWith('data:'));
      if (!line) return json({ok:false, error:'upstream_parse'}, 502);
      rpc = JSON.parse(line.slice(5).trim());
    }
    if (rpc.error) return json({ok:false, error:'tool_error', detail: String(rpc.error.message || '').slice(0, 200)}, 502);
    const text = rpc.result && rpc.result.content && rpc.result.content[0] && rpc.result.content[0].text;
    if (typeof text !== 'string') return json({ok:false, error:'upstream_shape'}, 502);
    try { data = JSON.parse(text); } catch(e){ data = {text}; }
  } catch(e){ return json({ok:false, error:'upstream'}, 502); }
  try { await env.GUESTBOOK.put(cacheKey, JSON.stringify(data), {expirationTtl: 30 * 24 * 3600}); } catch(e){}
  return json({ok:true, data});
}

async function publishAnswer(req, env){
  let body;
  try { body = await req.json(); } catch(e){ return json({ok:false, error:'bad_json'}, 400); }
  if(!env.APP_KEY || body.key !== env.APP_KEY) return json({ok:false, error:'unauthorized'}, 401);
  const question = String(body.question || '').slice(0, 2000).trim();
  const answer = String(body.answer || '').slice(0, 60000).trim();
  if (!question || !answer) return json({ok:false, error:'empty'}, 400);
  const fs = Math.min(1.6, Math.max(0.8, Number(body.fontScale) || 1));
  const id = Array.from(crypto.getRandomValues(new Uint8Array(8)),
    (b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
  await env.WALAKA.put('ans:' + id, JSON.stringify({q: question, a: answer, fs, ts: Date.now()}));
  const origin = new URL(req.url).origin;
  return json({ok:true, url: origin + '/a/' + id});
}
async function serveAnswer(req, env, id){
  const raw = await env.WALAKA.get('ans:' + id);
  if (!raw) return new Response('not found', {status:404});
  let d; try { d = JSON.parse(raw); } catch(e){ return new Response('not found', {status:404}); }
  const fs = Math.min(1.6, Math.max(0.8, Number(d.fs) || 1));
  const base = Math.round(19 * fs);
  const q = escHtml(d.q).replace(/\s+/g, ' ');
  const desc = escHtml(String(d.a).replace(/[#*]/g, '').slice(0, 160));
  const logo = 'https://hossamelramly3-gif.github.io/og-image.jpg';
  const html = '<!DOCTYPE html>\n<html lang="ar" dir="rtl"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<title>' + q.slice(0, 90) + ' | المساعد الشرعي — يقين</title>'
    + '<meta property="og:title" content="' + q.slice(0, 90) + '">'
    + '<meta property="og:description" content="' + desc + '">'
    + '<meta property="og:image" content="' + logo + '">'
    + '<meta property="og:type" content="article">'
    + '<link rel="preconnect" href="https://fonts.googleapis.com">'
    + '<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">'
    + '<style>*{box-sizing:border-box}body{margin:0;background:#0A0A0B;font-family:Cairo,Tahoma,sans-serif;color:#F7F3FC}'
    + '.wrap{max-width:680px;margin:0 auto;padding:16px 12px 34px}'
    + '.card{background:linear-gradient(165deg,#2A1B4A,#17102B 55%,#0D0A1C);border:2px solid #EAC25E;border-radius:26px;padding:26px 22px;box-shadow:0 14px 40px rgba(0,0,0,.5)}'
    + '.head{text-align:center;margin-bottom:8px}.head img{width:86px;height:86px;border-radius:20px;object-fit:cover}'
    + '.brand{color:#EAC25E;font-weight:900;font-size:26px;margin:6px 0 0}.slogan{color:#E9CD8A;font-size:15px;margin:2px 0 0}'
    + '.diamond{color:#EAC25E;text-align:center;font-size:18px;margin:10px 0}'
    + '.label{color:#EAC25E;font-weight:900;font-size:' + Math.round(17*fs) + 'px;margin:18px 0 6px}'
    + '.q{font-size:' + Math.round(22*fs) + 'px;font-weight:800;line-height:1.7;color:#fff;margin:0}'
    + '.a{font-size:' + base + 'px;line-height:2;color:#F7F3FC}.a p{margin:0 0 12px}.a h3{color:#EAC25E;font-size:' + Math.round(20*fs) + 'px;margin:18px 0 8px}'
    + '.a ul,.a ol{margin:0 0 12px;padding-inline-start:22px}.a li{margin:4px 0}.a strong{color:#fff}'
    + '.a table{width:100%;border-collapse:collapse;margin:4px 0 16px;font-size:.92em}'
    + '.a th{background:rgba(234,194,94,.2);color:#EAC25E;font-weight:900;border:1px solid rgba(234,194,94,.5);padding:8px 10px;text-align:right}'
    + '.a td{border:1px solid rgba(234,194,94,.35);padding:8px 10px;vertical-align:top}'
    + '.a blockquote{margin:0 0 12px;padding:10px 14px;border-inline-start:4px solid #EAC25E;background:rgba(234,194,94,.08);border-radius:10px}'
    + '.a hr{border:0;border-top:1px solid rgba(234,194,94,.4);margin:16px 0}'
    + '.a a{color:#EAC25E;text-decoration:underline}'
    + '.note{margin-top:20px;background:rgba(234,194,94,.1);border:1px solid rgba(234,194,94,.45);border-radius:14px;padding:10px 14px;font-size:14.5px;color:#E9CD8A;line-height:1.9}'
    + '.foot{text-align:center;margin-top:26px;padding-top:20px;border-top:1px solid rgba(234,194,94,.4)}'
    + '.foot img{width:74px;height:74px;border-radius:18px;object-fit:cover}.foot .brand{font-size:22px}'
    + '</style></head><body><div class="wrap"><div class="card">'
    + '<div class="head"><img src="' + logo + '" alt="يقين"><p class="brand">يقين</p><p class="slogan">رفيق المسلم في يومه</p></div>'
    + '<div class="diamond">◆</div>'
    + '<p class="label">السؤال:</p><p class="q">' + q + '</p>'
    + '<p class="label">الإجابة:</p><div class="a">' + mdLite(d.a) + '</div>'
    + '<div class="note">هذه الإجابة للاسترشاد من تطبيق يقين، وليست فتوى رسمية — وللأمور الخاصة راجع أهل العلم الموثوقين.</div>'
    + '<div class="foot"><img src="' + logo + '" alt="يقين"><p class="brand">يقين</p><p class="slogan">رفيق المسلم في يومه</p></div>'
    + '<p style="text-align:center;color:#B9A8D9;font-size:13px;margin:18px 0 0">تطوير وبرمجة: حسام الرملي</p>'
    + '</div></div></body></html>';
  return new Response(html, {headers:{'Content-Type':'text/html; charset=utf-8', 'Cache-Control':'public, max-age=300'}});
}

export default {
  async fetch(req, env, ctx){
    const u = new URL(req.url);
    if (u.pathname === '/.well-known/assetlinks.json') {
      return new Response(JSON.stringify([{ relation: ['delegate_permission/common.handle_all_urls'], target: { namespace: 'android_app', package_name: 'com.hossamelramly.yaqeen', sha256_cert_fingerprints: ['66:85:08:E5:29:08:4E:83:AC:5C:9A:83:91:97:93:81:3C:84:AF:A2:EA:48:D4:A4:E0:82:1C:B0:9C:BF:CD:10'] } }]), { headers: { 'Content-Type': 'application/json' } });
    }
    if (u.pathname === '/ask') return handleAsk(req, env, ctx);
    if (u.pathname === '/ask/speak') return handleAskSpeak(req, env, ctx);
    if (u.pathname.startsWith('/walaka/')){
      try { return await handleWalaka(req, env); }
      catch(e){ return json({ok:false, error:'server'}, 500); }
    }
    if (u.pathname.startsWith('/installs/')){
      try { return await handleInstalls(req, env); }
      catch(e){ return json({ok:false, error:'server'}, 500); }
    }
    if (u.pathname.startsWith('/family/')){
      try { return await handleFamily(req, env); }
      catch(e){ return json({ok:false, error:'server'}, 500); }
    }
    if (u.pathname.startsWith('/challenge/')){
      try { return await handleChallenge(req, env, ctx); }
      catch(e){ return json({ok:false, error:'server'}, 500); }
    }
    if(req.method === 'OPTIONS') return new Response('', {headers:{
      'Access-Control-Allow-Origin':'*', 'Access-Control-Allow-Methods':'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers':'Content-Type'}});
    if(req.method === 'GET' && u.pathname === '/guestbook/list'){
      try { return await guestbookList(req, env); }
      catch(e){ return json({ok:false, error:'server'}, 500); }
    }
    if(req.method === 'POST' && u.pathname === '/guestbook/add'){
      try { return await guestbookAdd(req, env); }
      catch(e){ return json({ok:false, error:'server'}, 500); }
    }
    if(req.method === 'POST' && u.pathname === '/publish-memorial'){
      try { return await publishMemorial(req, env); }
      catch(e){ return json({ok:false, error: String(e && e.message || e)}, 500); }
    }
    if(req.method === 'POST' && u.pathname === '/publish'){
      try { return await publish(req, env); }
      catch(e){ return json({ok:false, error: String(e && e.message || e)}, 500); }
    }
    if(req.method === 'POST' && u.pathname === '/publish-answer'){
      try { return await publishAnswer(req, env); }
      catch(e){ return json({ok:false, error: String(e && e.message || e)}, 500); }
    }
    if(req.method === 'GET' && u.pathname.startsWith('/a/')){
      try { return await serveAnswer(req, env, u.pathname.slice(3)); }
      catch(e){ return new Response('error', {status: 502}); }
    }
    if(req.method === 'GET' && u.pathname === '/hadith/check'){
      try { return await hadithCheck(req, env, u); }
      catch(e){ return json({ok:false, error:'server'}, 500); }
    }
    if(req.method === 'POST' && u.pathname === '/qp'){
      try { return await qpCall(req, env); }
      catch(e){ return json({ok:false, error:'server'}, 500); }
    }
    if((req.method === 'GET' || req.method === 'HEAD') && u.pathname.startsWith('/p/')){
      try { return await servePlayer(req, env, u.pathname.slice(3).replace(/\/+$/, '')); }
      catch(e){ return new Response('player error', {status: 502}); }
    }
    if(req.method === 'POST' && u.pathname === '/publish-player'){
      try { return await publishPlayer(req, env); }
      catch(e){ return json({ok:false, error: String(e && e.message || e)}, 500); }
    }
    if((req.method === 'GET' || req.method === 'HEAD') && u.pathname.startsWith('/fadel/')){
      try { return await handleFadel(req, env); }
      catch(e){ return new Response('fadel error', {status: 502}); }
    }
    if((req.method === 'GET' || req.method === 'HEAD') && u.pathname === '/stream'){
      try { return await handleStream(req, env); }
      catch(e){ return new Response('stream error', {status: 502}); }
    }
    if(req.method === 'GET' && u.pathname === '/')
      return new Response('Yaqeen publisher is running.', {headers:{'Content-Type':'text/plain; charset=utf-8'}});
    return new Response('not found', {status:404});
  }
};
