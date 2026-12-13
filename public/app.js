/* Tochen - UI */
(function () {
  const E = window.TOCHEN_ENGINE, C = window.TOCHEN_CATALOG, R3 = window.TOCHEN_R3D;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const fmt = (v, d = 0) => (v == null || isNaN(v)) ? '-' : (+v).toFixed(d);
  const f1 = v => (+v % 1 ? (+v).toFixed(1) : String(+v));

  /* ───────── i18n ───────── */
  const STR = {
    he: {
      tryDiagParked: 'ניסיון שיבוץ באלכסון', diagParkedOk: '%s רכיבים נכנסו באלכסון', diagParkedNo: 'גם באלכסון אין מקום - צריך להגדיל את המוצר או לבחור רכיב קטן יותר',
      rSketch: 'סקיצה', dupAdded: '%s כבר קיים במוצר - כעת יש %s עותקים. אם ההוספה שגויה, יש למחוק את העותק.', dupSkipped: 'לא הוספתי שוב רכיבים שכבר במוצר: %s', dupTitle: '%s מופיע %s פעמים', dupWhy: 'נראה כמו כפילות - בדרך כלל צריך רק אחד כזה. עותק מיותר תופס מקום ומשקל.', dupWhyOk: 'לפעמים צריך כמה (למשל כמה כפתורים או נורות). אם לא - הסירי את העותקים.', dupFix: 'השאירי רק אחד',
      shQBodies: 'מכמה חלקים המעטפת בנויה (תבניות)', shB2: '2 חלקים: בסיס + מכסה', shB3: '3 חלקים: בסיס + צינור + מכסה', shBodies: 'חלקי מעטפת', shQPosA: 'גובה החיבור בסיס-צינור', shQPosB: 'גובה החיבור צינור-מכסה', shLMid: 'צינור', shMidL: 'צינור', shMolds: 'חלקים לייצור והחיבור ביניהם', shHow: 'איך מתחבר', shShown: 'הפלסטיקה הפנימית מוצגת בהיטלים', tShellView: 'פלסטיקה פנימית', tShellViewT: 'הצגה/הסתרה של הפלסטיקה הפנימית בהיטלים', xShowShell: 'הצגת הפלסטיקה הפנימית בהיטלים', xShowShellD: 'לראות את הקליפה הפנימית לפני שמורידים',
      pShell: 'פלסטיקה פנימית', shLead: 'כאן מתכננים את הפלסטיקה שמחזיקה את הרכיבים בתוך המוצר: איפה המעטפת מתחלקת לשני חלקים, איך סוגרים אותה, ולכל רכיב - צלעות מיקום, עמודים, עריסות ופתחים. עני על השאלות, והכלי יתכנן לפי כללי תכן מקובלים לחלקי פלסטיק.', shNoParts: 'קודם הוסיפי רכיבים וסדרי אותם - הפלסטיקה הפנימית נבנית סביבם.',
      shQProc: 'איך המוצר ייוצר?', shProcIm: 'הזרקה לתבנית', shProcFdm: 'הדפסת תלת-ממד', shProcWhy: 'הזרקה - לייצור סדרתי: צריך שיפועי פירוק ולהימנע מבליטות שתוקעות את החלק בתבנית. הדפסה - לאב-טיפוס: אין מגבלות תבנית, אבל צלעות דקות מ-1 מ״מ לא יוצאות טוב.',
      shQMat: 'חומר', shMatWhy: 'ABS - הבחירה הנפוצה למוצרי צריכה. PC/ABS - חזק יותר במכה. PC - לחלקים שקופים או חזקים במיוחד. PP - גמיש ועמיד לכימיקלים.',
      shQSplit: 'איך המוצר נפתח (כיוון החלוקה)', shQPos: 'גובה קו החלוקה', shAuto: 'אוטומטי', shQBase: 'איזה חלק נושא את הרכיבים', shBaseAuto: 'שהכלי יחליט',
      shQJoin: 'איך סוגרים את שני החלקים', shJoinScrew: 'ברגים', shJoinSnap: 'תפסנים', shJoinBoth: 'משולב', shJoinWhy: 'ברגים - חזק, ואפשר לפתוח לתיקון. תפסנים - בלי ברגים והרכבה מהירה, אבל דורשים מנגנון בתבנית ופחות עמידים בפתיחות חוזרות.',
      shQScrew: 'קוטר בורג (בורג לפלסטיק, PT)', shRec: 'מומלץ', shRun: 'תכנני את הקליפה הפנימית', shRerun: 'עדכני את התכנון', shOff: 'הסתרת התכנון',
      shSteps: ['בודקת כיוון פירוק וקו חלוקה', 'ממקמת ברגים / תפסנים בלי לפגוע ברכיבים', 'מתכננת מושב לכל רכיב: צלעות, עמודים, עריסות', 'בודקת פתחים, עומקי הברגה ורכיבים מרחפים'],
      shSummary: 'הנתונים', shLayers: 'תצוגה', shLParts: 'רכיבים', shLInner: 'פלסטיקה פנימית', shLCover: 'מכסה', shLExplode: 'פיצוץ (מכסה מורם)',
      shWall: 'עובי דופן', shRib: 'צלע: עובי / גובה מרבי', shBoss: 'בליטת בורג', shScrews: 'ברגי סגירה', shSnaps: 'תפסנים', shSplit: 'קו חלוקה', shLip: 'שפה (lip)', shDraft: 'שיפוע פירוק', shMat: 'חומר',
      shFeats: 'מה תוכנן', shOpen: 'פתחים בדפנות', shIssues: 'לבדוק', shNotes: 'הערות תכנון', shDiag: 'חיסכון במקום - סידור באלכסון', shTryDiag: 'נסי באלכסון', shSources: 'על מה זה מבוסס', shNext: 'המשך לייצוא ושיתוף ←', shApx: 'ערכי הבורג לחומר הזה הם הערכה - לאמת מול יצרן הבורג.',
      shMoveSplit: 'הזיזי את קו החלוקה ל-%s mm', shRaise: 'הגביהי ב-%s mm', shBaseL: 'בסיס', shCoverL: 'מכסה', shStraddle: 'חוצה את קו החלוקה - בלי מנגנון צד', shSideAct: 'דורש מנגנון צד', shDone: 'הקליפה הפנימית מוכנה - המכסה מוסתר כדי לראות פנימה', shAutoMade: 'נבנתה פלסטיקה פנימית עם ההגדרות המומלצות',
      shNone: 'אין', shAllOk: 'לא נמצאו בעיות.', diagDone: 'הרכיב סובב באלכסון; המעטפת הודקה ב-%s mm', diagFail: 'אין מקום לסובב את הרכיב כאן', rotAngle: 'זווית (באלכסון)', rotAx: 'סביב', raised: 'הרכיב הוגבה', raiseFail: 'אין מקום להגביה',
      sides: { z: ['תחתון', 'עליון'], y: ['חזית', 'גב'], x: ['שמאל', 'ימין'] }, splitName: { z: 'עליון / תחתון', y: 'חזית / גב', x: 'ימין / שמאל' },
      xStlShell: 'STL - קליפת המוצר + פלסטיקה פנימית', xStlShellD: 'המעטפת חלולה ומחולקת לבסיס ומכסה, עם הצלעות והבליטות - בלי הרכיבים', xStlInner: 'STL - קליפה פנימית + רכיבים', xStlInnerD: 'הפלסטיקה הפנימית וכל הרכיבים - בלי הדפנות החיצוניות',
      xExplode: 'להרים את המכסה בקובץ (מבט מפוצץ)', xHollowNote: 'קבצי הרכיבים והמוצר נמצאים באותה מערכת צירים - בייבוא ל-SolidWorks הם מתיישבים זה בתוך זה.',
      rShell: 'פלסטיקה פנימית', srcOk: 'מידות מאומתות: %s', srcApx: 'מידות טיפוסיות - משתנות בין יצרנים, לאמת מול הדגם שתקני', srcTyp: 'מידות לפי דף נתונים נפוץ - לאמת מול הדגם שתקני',
      tagline: 'תכן פנימי ראשוני למעצבים', undo: 'ביטול (Ctrl+Z)', file: 'קובץ', new: 'פרויקט חדש', example: 'דוגמה', save: 'שמירה לקובץ', load: 'פתיחת קובץ', report: 'דו״ח לפגישה',
      disclaimer: '„Make it fit” הוא כלי מבוסס בינה מלאכותית ואינו גורם מקצוע מוסמך. המידות וההמלצות מבוססות על כללי תכן מקובלים ועל נתוני יצרנים טיפוסיים, ואינן מחליפות תכן הנדסי ובדיקה של מהנדס/ת.',
      tabBrief: 'בריף', tabLib: 'ספרייה', tabProduct: 'מוצר', tabPart: 'רכיב', tabBom: 'רכיבים', tabFeedback: 'משוב', tabInsights: 'תובנות',
      briefLead: 'העלי סקיצה, תארי את המוצר והזיני את מידותיו. הכלי יבחר רכיבים שמתאימים גם לתפקוד וגם לגודל, ויסדר אותם בפנים.',
      dropSketch: 'גררי לכאן סקיצה, או לחצי לבחירה', fDesc: 'מה המוצר ולמה הוא משמש?',
      phDesc: 'לדוגמה: מנורת שולחן עם טבעת אור, רמקול קטן וחיישן תנועה. נשלטת מאפליקציה, נטענת ב-USB-C…',
      fUsage: 'איך משתמשים בו', uDesk: 'עומד על שולחן', uHand: 'מוחזק ביד', uWear: 'לביש', uWall: 'תלוי על קיר', uFloor: 'עומד על הרצפה', uOut: 'בחוץ',
      fPower: 'מקור כוח', pAuto: 'שהכלי יחליט', pBat: 'סוללה נטענת', pUsb: 'מטען USB-C חיצוני', pMains: 'חשמל 230V בפנים',
      fSize: 'מידות חוץ של המוצר (mm)', W: 'רוחב', D: 'עומק', H: 'גובה', sBox: 'תיבה', sRounded: 'מעוגל', sCyl: 'גליל',
      lockDims: 'נעילת מידות', sizeHint: 'חובה. נעולות - הרכיבים יסודרו רק בתוך המידות האלה. לא נעולות - המוצר יוגדל אם צריך.',
      sizeMissing: 'יש להזין רוחב, עומק וגובה למוצר', fKnown: 'רכיבים שאת כבר יודעת שיהיו', addKnown: '+ הוספת רכיב ידוע', knownName: 'שם הרכיב',
      analyze: 'נתחי ובני תכן פנימי', analyzing: 'מנתחת את המוצר…', arranging: 'בוחרת רכיבים ומסדרת…',
      libSearch: 'חיפוש: סוללה, מסך, ESP32, מאוורר…', all: 'הכול', customPart: 'רכיב מותאם אישית', cName: 'שם', needsFace: 'צריך גישה לדופן?', add: 'הוספה',
      libNote: 'המאגר כולל רכיבים נפוצים בשוק במידות לפי נתוני יצרן. כרטיסים של יצרנים שונים יכולים להשתנות ב-1-3 מ״מ - בדקי מול הדגם שתקני. לרכיב שלא מופיע - הוסיפי רכיב מותאם.',
      shape: 'צורת המעטפת', fit: '⇲  התאם מעטפת לרכיבים', compact: '◎  הקטן לגודל המינימלי', arrange: '▦  סדר אוטומטית בתוך הגודל הנוכחי', minSize: 'חשב מה הגודל המינימלי',
      minSizeRes: 'הגודל המינימלי שבו הכול נכנס ונגיש: ', minSizeBad: 'גם בגודל מוגדל לא כל הרכיבים מסתדרים - כדאי לבחור רכיבים קטנים יותר.', applySize: 'החל את המידות האלה על המוצר',
      productHint: 'אפשר גם לגרור את הידיות בקצוות המעטפת בכל היטל (כשהמידות לא נעולות).', lockedOn: 'המידות נעולות', lockedHint: 'המידות נעולות - שחררי בלשונית "מוצר" כדי לשנות.',
      vFront: 'חזית', vTop: 'על', vSide: 'צד', vIso: 'תלת-ממד', vAll: 'הכול',
      tHug: 'מעטפת צמודה', snapped: '🧲 נצמד ל', snapWall: 'דופן', snapPart: 'רכיב', blocked: 'הרכיב נעצר - אין מקום לעבור (לא עולים על רכיב ולא יוצאים מהמעטפת)', noRoomSize: 'אין מקום לגודל הזה בתוך המוצר', noRoomRot: 'אין מקום לסובב את הרכיב כאן', noRoomAdd: 'אין מקום לרכיב במידות הנוכחיות - הוא נשמר ברשימת "לא נכנסו"', envBlocked: 'אי אפשר להקטין - הרכיבים לא ייכנסו. נסי "חשב גודל מינימלי".', envRearranged: 'הרכיבים סודרו מחדש כדי להיכנס בגודל החדש',
      parked: 'לא נכנסו למוצר', parkedTitle: (n) => `${n} רכיבים לא נכנסו במידות הנוכחיות`, parkedWhy: 'הרכיבים האלה לא מוצגים בתוך המוצר כי אין להם מקום. אפשר להגדיל את המוצר, לבחור רכיבים קטנים יותר, או למחוק אותם.', tryPlace: 'נסי למקם', applyMin: 'החל גודל מינימלי',
      qHead: 'כדי לבחור רכיבים נכון, חסרים לי כמה פרטים:', qContinue: 'המשך לניתוח', qSkip: 'דלגי - שהכלי יחליט', qAnswered: 'התשובות שלך', qChanged: 'שינית תשובה - לחצי שוב על "נתחי" כדי לעדכן.', qEdit: 'שינוי', qLess: 'סגירה', qNeed: 'עני על כל השאלות, או בחרי לדלג.',
      tHugT: 'המעטפת מתכווצת/מתרחבת לפי הרכיבים אחרי כל הזזה', fitView: 'מרכוז התצוגה',
      hintOrtho: 'לחיצה על רכיב = הרמה, לחיצה נוספת = הנחה · גרירה = הזזה · לחיצה על הגלגלת על רכיב נבחר = סיבוב · Shift/Ctrl + לחיצה = כמה רכיבים · גלגלת = זום',
      hintIso: 'לחיצה על רכיב = הרמה, לחיצה נוספת = הנחה · גרירה = הזזה · לחיצה על הגלגלת: על רכיב נבחר = סיבוב הרכיב, בלי בחירה = סיבוב התצוגה · גרירה ברקע = סיבוב התצוגה · כפתור ימני = הזזת התצוגה',
      feedback: 'משוב והמלצות', noParts: 'עוד אין רכיבים. התחילי בבריף, או הוסיפי רכיבים מהספרייה.', allGood: '✓ לא נמצאו בעיות בסידור הנוכחי',
      scoreLbl: 'ציון סידור', errs: 'שגיאות', warns: 'אזהרות', infos: 'הערות',
      scoreTxt: ['יש בעיות שחייבים לפתור', 'סידור סביר - יש מה לשפר', 'סידור טוב לנקודת פתיחה'],
      stSize: 'מידות חוץ', stVol: 'נפח', stFill: 'ניצול נפח', stWeight: 'משקל משוער', stPower: 'צריכה בפעולה', stHeat: 'חום', stBat: 'סוללה', stRun: 'פעולה רציפה', stCog: 'מרכז כובד',
      mains: 'חשמל', usb: 'USB', hrs: 'ש׳', min: 'דק׳',
      insSummary: 'הבנת המוצר', insCons: 'שיקולים לתכנון', insQs: 'שאלות טכניות', insNone: 'התובנות יופיעו אחרי ניתוח בבריף.',
      bomEmpty: 'הרכיבים שבמוצר יופיעו כאן ויתעדכנו בזמן אמת.', bomParts: 'רכיבים', totW: 'משקל', totP: 'צריכה', totV: 'נפח רכיבים',
      partEmpty: 'יש לבחור רכיב בהיטל או ברשימה לעריכה.\n\nגרירה בעכבר · חיצי המקלדת להזזה עדינה (Shift = 10 מ״מ) · R לסיבוב · Delete למחיקה.',
      size: 'מידות (mm)', pos: 'מיקום (mm)', rotZ: '↻ סיבוב אופקי', rotX: '⤾ הטיה קדימה', rotY: '⤿ הטיה לצד',
      faceReq: 'גישה לדופן', fNone: 'לא נדרש (פנימי)', fAny: 'כל דופן', fFront: 'חזית', fBack: 'גב', fTop: 'עליון', fBottom: 'תחתית', fLeft: 'שמאל', fRight: 'ימין',
      facing: 'פונה אל', facingNone: 'לא צמוד לדופן', lock: 'נעילת מיקום (לא יזוז בסידור אוטומטי)', dup: 'שכפול', del: 'מחיקה',
      spec: 'נתונים', weight: 'משקל', power: 'צריכה', heat: 'חום', antenna: 'אנטנה', yes: 'כן', volt: 'מתח',
      typicalNote: 'מידות לפי נתוני יצרן טיפוסיים.', apxNote: 'מידות משתנות בין יצרנים - בדקי מול הדגם המדויק.',
      alts: 'חלופות', altsNone: 'אין חלופות במאגר לרכיב הזה.', swap: 'החלפה', noFit: 'לא ייכנס', swapped: 'הוחלף ל: ',
      reportTitle: 'סיכום תהליך העבודה', copyText: 'העתקת טקסט', print: 'הדפסה / PDF',
      rDate: 'תאריך', rMode: 'מקור הניתוח', modeAI: 'ניתוח AI + חוקי תכן', modeOff: 'בחירה לפי תפקוד וגודל + חוקי תכן',
      rProduct: 'המוצר', rViews: 'היטלים', rBom: 'רשימת רכיבים', rIssues: 'משוב על הסידור', rCons: 'שיקולים', rQs: 'שאלות טכניות', rNotes: 'הערות',
      thPart: 'רכיב', thDims: 'מידות (mm)', thPos: 'מיקום', thW: 'משקל', thWhy: 'למה',
      added: 'נוסף: ', removed: 'נמחק', saved: 'הקובץ נשמר', copied: 'הועתק', loaded: 'הפרויקט נטען', noDesc: 'כתבי תיאור קצר או העלי סקיצה',
      aiOn: 'AI מחובר', aiOff: 'מצב בסיסי', aiFail: 'ה-AI לא זמין כרגע - בוצעה בחירה בסיסית. ', done: 'התכן הראשוני מוכן. גררי רכיבים וראי איך המשוב משתנה.',
      grew: 'הרכיבים לא נכנסו במידות שהוזנו, והמוצר הוגדל ל-', offlineNote: 'בחירת הרכיבים נעשתה לפי התיאור ולפי מידות המוצר. לניתוח של הסקיצה עצמה - הריצי את הכלי עם מפתח API.',
      notFit: 'לא כל הרכיבים נכנסים במידות הנעולות - ראי בלשונית "משוב".',
      fitDone: 'המעטפת הותאמה לרכיבים', compactDone: 'נמצא הגודל המינימלי שבו כל הרכיבים נכנסים ונגישים',
      confirmNew: 'להתחיל פרויקט חדש? הפרויקט הנוכחי יימחק מהדפדפן.', yesNew: 'כן, חדש', cancel: 'ביטול',
      printBlocked: 'ההדפסה חסומה בתצוגה הזו - השתמשי ב"העתקת טקסט" או פתחי את הקובץ בדפדפן.', dlBlocked: 'השמירה לא הושלמה בתצוגה הזו - פתחי את הכלי כקובץ בדפדפן ונסי שוב.',
      untitled: 'מוצר ללא שם', wall: 'דופן', radius: 'רדיוס', front: 'חזית', back: 'גב', cycled: 'נבחר: ', calc: 'מחשבת…',
      notice: '„Make it fit” הוא כלי מבוסס בינה מלאכותית ואינו גורם מקצוע מוסמך. ההמלצות מבוססות על כללי תכן מקובלים ועל נתוני יצרנים - יש לאמת אותן מול מהנדס/ת.',
      resetLayout: 'איפוס סידור החלונות', exportShare: 'ייצוא ושיתוף', minimize: 'מזעור לאייקון',
      pBrief: 'בריף והמלצות', pLib: 'ספריית רכיבים', pParts: 'רכיבים במוצר', pPart: 'רכיב נבחר', pProduct: 'מעטפת המוצר', pFb: 'משוב', pIns: 'תובנות', pExport: 'ייצוא ושיתוף',
      fForm: 'צורת המוצר', formDims: 'מידות', formStl: 'קובץ STL', dropStl: 'גררי לכאן קובץ STL של המוצר, או לחצי לבחירה',
      stlUnits: 'יחידות הקובץ', stlRot: 'סיבוב', stlRemove: 'הסרת הקובץ', stlInner: 'נפח פנימי שמיש', stlTris: 'משולשים', stlLocked: 'המידות נקבעות לפי קובץ המוצר. לשינוי המידות יש להעלות קובץ מעודכן או להחיל את ההמלצה לגודל המוצר.', stlLoading: 'קריאת הקובץ וחישוב הנפח…', stlBad: 'לא הצלחתי לקרוא את הקובץ. ודאי שזה STL תקין.', stlEmpty: 'לא נמצא נפח פנימי סגור בקובץ (אולי המודל פתוח?)', stlReupload: 'קובץ ה-STL לא נשמר בדפדפן (גדול מדי) - העלי אותו שוב.',
      sketchOpt: 'סקיצה (לא חובה)', recommend: 'קבלי המלצות לרכיבים',
      recsTitle: 'רכיבים מומלצים למוצר', recsHint: 'סמני את מה שמתאים לך והוסיפי למוצר. אפשר גם להוסיף רכיבים מהספרייה.', addSel: 'הוספת הנבחרים למוצר', addOne: 'הוספה', alreadyIn: 'כבר במוצר', recsDone: 'הרכיבים נוספו ומוקמו בתוך המוצר', recsReady: 'הנה ההמלצות שלי - בחרי מה להוסיף.',
      cShape: 'צורה', acGroup: 'קבוצה', acCustom: 'לא מה שחיפשת? הוסיפי "%s" כרכיב מותאם', acNone: 'לא נמצא במאגר', acHint: 'הקלידי שם של רכיב - אציע את האפשרויות שבמאגר',
      shapes: { block: 'קופסה', board: 'כרטיס אלקטרוני', cell: 'גליל (סוללה / מוט)', pouch: 'סוללה שטוחה', display: 'מסך', speaker: 'רמקול', motor: 'מנוע', tact: 'כפתור', fan: 'מאוורר', disc: 'דיסק / מגנט', led: 'נורית', pump: 'משאבה' },
      x3d: 'קבצי תלת-ממד', xStlAll: 'STL - המוצר עם הרכיבים', xStlAllD: 'המוצר חלול בעובי הדופן שנקבע, וכל הרכיבים במקומם לפי הסידור שנבחר - בקובץ אחד', xStlParts: 'STL - רכיבים', xStlPartsD: 'כל הרכיבים במיקום שלהם, בקובץ אחד', xStlEach: 'STL - כל רכיב בנפרד', xStlEachD: 'קובץ נפרד לכל רכיב, במיקום שלו במוצר. כל הקבצים יחד ב-ZIP, או רכיב בודד מהרשימה.', xStlBody: 'STL - המוצר בלבד', xStlBodyD: 'המוצר חלול בעובי הדופן שנקבע, בלי הרכיבים',
      xDoc: 'מסמכים', xPersonal: 'מה למדתי', xPersonalD: 'סיכום קצר של מה שחשוב לדעת', xReport: 'סיכום תהליך העבודה', xReportD: '', xHtml: 'שמירת הדו״ח כקובץ', xHtmlD: 'קובץ HTML שנפתח בכל דפדפן', xProjectD: 'קובץ פרויקט לפתיחה מחדש בכלי',
      xShare: 'שיתוף', sMail: 'מייל', sNative: 'שיתוף…', sCopy: 'העתקת סיכום', shareNote: 'וואטסאפ ומייל שולחים סיכום טקסט. כדי לצרף קבצים (STL / דו״ח) - שמרי אותם וצרפי, או השתמשי ב"שיתוף…" במכשיר שתומך בזה.',
      editHint: 'אפשר לערוך את הטקסט ישירות', downloaded: 'הקובץ נשמר: ', shareSubj: 'תכן פנימי ראשוני: ', noParts2: 'אין עדיין רכיבים במוצר', nativeNo: 'המכשיר לא תומך בשיתוף ישיר - הקובץ נשמר, צרפי אותו ידנית.'
    },
    en: {
      tryDiagParked: 'Try at an angle', diagParkedOk: '%s parts fit at an angle', diagParkedNo: 'No room even at an angle - enlarge the product or pick a smaller part',
      rSketch: 'Sketch', dupAdded: 'Note: %s is already in the product - now there are %s. If that was a mistake, delete the copy.', dupSkipped: 'Parts already in the product were not added again: %s', dupTitle: '%s appears %s times', dupWhy: 'Looks like a duplicate - usually only one is needed. An extra copy costs space and weight.', dupWhyOk: 'Sometimes several are wanted (buttons, lights). If not, remove the copies.', dupFix: 'Keep only one',
      shQBodies: 'How many shell parts (moulds)', shB2: '2 parts: base + cover', shB3: '3 parts: base + tube + cover', shBodies: 'Shell parts', shQPosA: 'Base-tube joint height', shQPosB: 'Tube-cover joint height', shLMid: 'Tube', shMidL: 'tube', shMolds: 'Parts to make and how they join', shHow: 'How it joins', shShown: 'Internal plastics are shown in the views', tShellView: 'Internal plastics', tShellViewT: 'Show/hide the internal plastics in the views', xShowShell: 'Show the internal plastics in the views', xShowShellD: 'See the inner shell before downloading',
      pShell: 'Internal plastics', shLead: 'Plan the plastics that hold the parts inside: where the shell splits in two, how it closes, and for every part its locating ribs, posts, cradles and openings. Answer the questions and the tool designs it with standard plastic-part rules.', shNoParts: 'Add and arrange parts first - the internal plastics are built around them.',
      shQProc: 'How will it be made?', shProcIm: 'Injection moulding', shProcFdm: '3D printing', shProcWhy: 'Moulding - for production: needs draft and no undercuts. Printing - for prototypes: no mould limits, but ribs under 1 mm print poorly.',
      shQMat: 'Material', shMatWhy: 'ABS - the common choice for consumer products. PC/ABS - tougher. PC - clear or very strong parts. PP - flexible, chemical resistant.',
      shQSplit: 'How it opens (split direction)', shQPos: 'Split height', shAuto: 'Auto', shQBase: 'Which half carries the parts', shBaseAuto: 'Let the tool decide',
      shQJoin: 'How the halves close', shJoinScrew: 'Screws', shJoinSnap: 'Snaps', shJoinBoth: 'Both', shJoinWhy: 'Screws - strong and serviceable. Snaps - no screws, fast assembly, but need mould actions and wear with repeated opening.',
      shQScrew: 'Screw size (PT plastic screw)', shRec: 'recommended', shRun: 'Design the inner shell', shRerun: 'Update the design', shOff: 'Hide the design',
      shSteps: ['Checking the mould pull and parting line', 'Placing screws / snaps clear of the parts', 'Designing a seat for every part: ribs, posts, cradles', 'Checking openings, thread depth and floating parts'],
      shSummary: 'Numbers', shLayers: 'Show', shLParts: 'Parts', shLInner: 'Internal plastics', shLCover: 'Cover', shLExplode: 'Exploded (cover lifted)',
      shWall: 'Wall', shRib: 'Rib: thickness / max height', shBoss: 'Screw boss', shScrews: 'Closing screws', shSnaps: 'Snaps', shSplit: 'Parting line', shLip: 'Lip', shDraft: 'Draft', shMat: 'Material',
      shFeats: 'What was designed', shOpen: 'Wall openings', shIssues: 'To check', shNotes: 'Design notes', shDiag: 'Save space - lay it at an angle', shTryDiag: 'Try at an angle', shSources: 'What it is based on', shNext: 'Continue to export & share →', shApx: 'Screw values for this material are estimates - confirm with the screw maker.',
      shMoveSplit: 'Move the split to %s mm', shRaise: 'Raise by %s mm', shBaseL: 'Base', shCoverL: 'Cover', shStraddle: 'straddles the split - no side action', shSideAct: 'needs a side action', shDone: 'The inner shell is ready - the cover is hidden so you can see inside', shAutoMade: 'Internal plastics were built with the recommended settings',
      shNone: 'None', shAllOk: 'No problems found.', diagDone: 'Part laid at an angle; the shell shrank by %s mm', diagFail: 'No room to turn the part here', rotAngle: 'Angle (diagonal)', rotAx: 'around', raised: 'Part raised', raiseFail: 'No room to raise it',
      sides: { z: ['bottom', 'top'], y: ['front', 'back'], x: ['left', 'right'] }, splitName: { z: 'top / bottom', y: 'front / back', x: 'left / right' },
      xStlShell: 'STL - shell + internal plastics', xStlShellD: 'Hollow shell split into base and cover, with ribs and bosses - no parts', xStlInner: 'STL - inner shell + parts', xStlInnerD: 'The internal plastics and all parts - without the outer walls',
      xExplode: 'Lift the cover in the file (exploded)', xHollowNote: 'The part files and the product share one coordinate frame - imported into SolidWorks they sit in place.',
      rShell: 'Internal plastics', srcOk: 'Verified dimensions: %s', srcApx: 'Typical dimensions - vary between makers, check the model you buy', srcTyp: 'Dimensions from a common datasheet - check the model you buy',
      tagline: 'First-pass internal layout for designers', undo: 'Undo (Ctrl+Z)', file: 'File', new: 'New project', example: 'Example', save: 'Save to file', load: 'Open file', report: 'Meeting report',
      disclaimer: '"Make it fit" is an AI-based tool, not a certified professional. Sizes and recommendations follow common design rules and typical manufacturer data and do not replace engineering design or an engineer\'s review.',
      tabBrief: 'Brief', tabLib: 'Library', tabProduct: 'Product', tabPart: 'Part', tabBom: 'Parts', tabFeedback: 'Feedback', tabInsights: 'Insights',
      briefLead: 'Upload a sketch, describe the product and enter its size. The tool picks parts that fit both the function and the size, and arranges them inside.',
      dropSketch: 'Drop a sketch here, or click to choose', fDesc: 'What is the product and what does it do?',
      phDesc: 'e.g. A desk lamp with a light ring, a small speaker and a motion sensor. App-controlled, charges over USB-C…',
      fUsage: 'How is it used', uDesk: 'Stands on a desk', uHand: 'Handheld', uWear: 'Wearable', uWall: 'Wall-mounted', uFloor: 'Stands on the floor', uOut: 'Outdoor',
      fPower: 'Power', pAuto: 'Let the tool decide', pBat: 'Rechargeable battery', pUsb: 'External USB-C charger', pMains: '230V mains inside',
      fSize: 'Outer size of the product (mm)', W: 'Width', D: 'Depth', H: 'Height', sBox: 'Box', sRounded: 'Rounded', sCyl: 'Cylinder',
      lockDims: 'Lock size', sizeHint: 'Required. Locked - parts are arranged only inside this size. Unlocked - the product grows if needed.',
      sizeMissing: 'Enter width, depth and height for the product', fKnown: 'Parts you already know you will use', addKnown: '+ Add a known part', knownName: 'Part name',
      analyze: 'Analyze & build layout', analyzing: 'Analyzing the product…', arranging: 'Picking parts and arranging…',
      libSearch: 'Search: battery, display, ESP32, fan…', all: 'All', customPart: 'Custom part', cName: 'Name', needsFace: 'Needs a wall opening?', add: 'Add',
      libNote: 'The library holds common market parts with manufacturer dimensions. Boards from different vendors can vary by 1-3 mm - check the exact model you buy. Missing a part? Add a custom one.',
      shape: 'Shell shape', fit: '⇲  Fit shell to parts', compact: '◎  Shrink to minimum size', arrange: '▦  Auto-arrange within current size', minSize: 'Calculate the minimum size',
      minSizeRes: 'Minimum size where everything fits and is accessible: ', minSizeBad: 'Even enlarged, not every part fits well - consider smaller parts.', applySize: 'Apply these dimensions to the product',
      productHint: 'You can also drag the handles on the shell edges in any view (when the size is unlocked).', lockedOn: 'Size locked', lockedHint: 'Size is locked - unlock it in the Product tab to change it.',
      vFront: 'Front', vTop: 'Top', vSide: 'Side', vIso: '3D', vAll: 'All',
      tHug: 'Hug shell', snapped: '🧲 Snapped to ', snapWall: 'wall', snapPart: 'part', blocked: 'The part stopped - no room to pass (parts never overlap or leave the shell)', noRoomSize: 'No room for that size inside the product', noRoomRot: 'No room to rotate the part here', noRoomAdd: 'No room for this part at the current size - it was kept in "Didn\'t fit"', envBlocked: "Can't shrink - the parts won't fit. Try 'Calculate the minimum size'.", envRearranged: 'Parts were rearranged to fit the new size',
      parked: "Didn't fit", parkedTitle: (n) => `${n} parts don't fit at the current size`, parkedWhy: 'These parts are kept out of the product because there is no room. Enlarge the product, pick smaller parts, or delete them.', tryPlace: 'Try to place', applyMin: 'Apply minimum size',
      qHead: 'To pick the right parts I need a few more details:', qContinue: 'Continue', qSkip: 'Skip - let the tool decide', qAnswered: 'Your answers', qChanged: 'You changed an answer - press Analyze again to update.', qEdit: 'Change', qLess: 'Close', qNeed: 'Answer every question, or choose to skip.',
      tHugT: 'The shell resizes around the parts after every move', fitView: 'Reset view',
      hintOrtho: 'Click a part = pick up, click again = put down · drag = move · wheel-press on a selected part = turn · Shift/Ctrl+click = several parts · wheel = zoom',
      hintIso: 'Click a part = pick up, click again = put down · drag = move · wheel-press: on a selected part = turn it, nothing selected = turn the view · drag background = turn the view · right button = pan',
      feedback: 'Feedback & recommendations', noParts: 'No parts yet. Start with the brief or add parts from the library.', allGood: '✓ No issues found in the current layout',
      scoreLbl: 'Layout score', errs: 'errors', warns: 'warnings', infos: 'notes',
      scoreTxt: ['There are issues you must fix', 'Reasonable layout - room to improve', 'Good starting layout'],
      stSize: 'Outer size', stVol: 'Volume', stFill: 'Volume used', stWeight: 'Est. weight', stPower: 'Draw while working', stHeat: 'Heat', stBat: 'Battery', stRun: 'Continuous run', stCog: 'Centre of gravity',
      mains: 'mains', usb: 'USB', hrs: 'h', min: 'min',
      insSummary: 'Product understanding', insCons: 'Design considerations', insQs: 'Technical questions', insNone: 'Insights appear after analyzing in the Brief.',
      bomEmpty: 'Parts in the product appear here and update live.', bomParts: 'parts', totW: 'Weight', totP: 'Power', totV: 'Parts volume',
      partEmpty: 'Select a part in a view or in the list to edit it.\n\nDrag parts with the mouse · arrows to nudge (Shift = 10 mm) · R to rotate · Delete to remove.',
      size: 'Size (mm)', pos: 'Position (mm)', rotZ: '↻ Rotate flat', rotX: '⤾ Tilt forward', rotY: '⤿ Tilt sideways',
      faceReq: 'Wall access', fNone: 'Not needed (internal)', fAny: 'Any wall', fFront: 'Front', fBack: 'Back', fTop: 'Top', fBottom: 'Bottom', fLeft: 'Left', fRight: 'Right',
      facing: 'Facing', facingNone: 'Not against a wall', lock: 'Lock position (auto-arrange will not move it)', dup: 'Duplicate', del: 'Delete',
      spec: 'Specs', weight: 'Weight', power: 'Power', heat: 'Heat', antenna: 'Antenna', yes: 'yes', volt: 'Voltage',
      typicalNote: 'Dimensions from typical manufacturer data.', apxNote: 'Dimensions vary between vendors - check the exact model.',
      alts: 'Alternatives', altsNone: 'No alternatives in the library for this part.', swap: 'Swap', noFit: "won't fit", swapped: 'Swapped to: ',
      reportTitle: 'Process summary', copyText: 'Copy text', print: 'Print / PDF',
      rDate: 'Date', rMode: 'Analysis source', modeAI: 'AI analysis + design rules', modeOff: 'Function- and size-based selection + design rules',
      rProduct: 'Product', rViews: 'Views', rBom: 'Parts list', rIssues: 'Layout feedback', rCons: 'Considerations', rQs: 'Technical questions', rNotes: 'Notes',
      thPart: 'Part', thDims: 'Size (mm)', thPos: 'Position', thW: 'Weight', thWhy: 'Why',
      added: 'Added: ', removed: 'Removed', saved: 'File saved', copied: 'Copied', loaded: 'Project loaded', noDesc: 'Write a short description or upload a sketch',
      aiOn: 'AI connected', aiOff: 'Basic mode', aiFail: 'AI is unavailable right now - used basic selection. ', done: 'First-pass layout ready. Drag parts and watch the feedback change.',
      grew: "The parts didn't fit the size you entered, so the product grew to ", offlineNote: 'Parts were chosen from the description and the product size. To analyse the sketch itself, run the tool with an API key.',
      notFit: 'Not all parts fit the locked size - see the Feedback tab.',
      fitDone: 'Shell fitted to the parts', compactDone: 'Found the minimum size where all parts fit and are accessible',
      confirmNew: 'Start a new project? The current one will be cleared from this browser.', yesNew: 'Yes, new', cancel: 'Cancel',
      printBlocked: 'Printing is blocked in this view - use "Copy text" or open the file in a browser.', dlBlocked: 'Saving did not complete in this view - open the tool as a file in a browser and try again.',
      untitled: 'Untitled product', wall: 'Wall', radius: 'Radius', front: 'FRONT', back: 'BACK', cycled: 'Selected: ', calc: 'Calculating…',
      notice: '"Make it fit" is an AI-based tool, not a certified professional. Recommendations follow common design rules and manufacturer data - verify them with an engineer.',
      resetLayout: 'Reset panel layout', exportShare: 'Export & share', minimize: 'Minimise to icon',
      pBrief: 'Brief & suggestions', pLib: 'Parts library', pParts: 'Parts in product', pPart: 'Selected part', pProduct: 'Product shell', pFb: 'Feedback', pIns: 'Insights', pExport: 'Export & share',
      fForm: 'Product form', formDims: 'Dimensions', formStl: 'STL file', dropStl: 'Drop the product STL here, or click to choose',
      stlUnits: 'File units', stlRot: 'Rotate', stlRemove: 'Remove file', stlInner: 'Usable inner volume', stlTris: 'triangles', stlLocked: 'Dimensions come from the STL file. To change height/width/depth, upload an updated file.', stlLoading: 'Reading the file and computing the volume…', stlBad: 'Could not read the file. Make sure it is a valid STL.', stlEmpty: 'No closed inner volume found (is the model open?)', stlReupload: 'The STL was not kept in the browser (too large) - please upload it again.',
      sketchOpt: 'Sketch (optional)', recommend: 'Get part suggestions',
      recsTitle: 'Suggested parts', recsHint: 'Tick what fits and add it to the product. You can also add parts from the library.', addSel: 'Add selected to product', addOne: 'Add', alreadyIn: 'Already in', recsDone: 'Parts added and placed inside the product', recsReady: 'Here are my suggestions - choose what to add.',
      cShape: 'Shape', acGroup: 'Group', acCustom: 'Not it? Add "%s" as a custom part', acNone: 'Not in the library', acHint: 'Type a part name - I will suggest matching parts',
      shapes: { block: 'Box', board: 'Circuit board', cell: 'Cylinder (battery / rod)', pouch: 'Flat battery', display: 'Display', speaker: 'Speaker', motor: 'Motor', tact: 'Button', fan: 'Fan', disc: 'Disc / magnet', led: 'LED', pump: 'Pump' },
      x3d: '3D files', xStlAll: 'STL - the product with its parts', xStlAllD: 'The product hollowed to the chosen wall thickness, with every part in place as arranged - one file', xStlParts: 'STL - parts', xStlPartsD: 'All parts in place, in one file', xStlEach: 'STL - each part separately', xStlEachD: 'One file per part, in its place in the product. All files in a ZIP, or a single part from the list.', xStlBody: 'STL - the product only', xStlBodyD: 'The product hollowed to the chosen wall thickness, without the parts',
      xDoc: 'Documents', xPersonal: 'What I learned', xPersonalD: 'A short summary of what matters', xReport: 'Work process summary', xReportD: '', xHtml: 'Save report as file', xHtmlD: 'HTML file that opens in any browser', xProjectD: 'Project file to reopen in the tool',
      xShare: 'Share', sMail: 'Email', sNative: 'Share…', sCopy: 'Copy summary', shareNote: 'WhatsApp and email send a text summary. To attach files (STL / report), save them and attach, or use "Share…" on devices that support it.',
      editHint: 'You can edit the text directly', downloaded: 'Saved: ', shareSubj: 'First-pass internal layout: ', noParts2: 'No parts in the product yet', nativeNo: 'This device cannot share files directly - the file was saved, attach it manually.'
    }
  };

  // strings for the STL-only brief and the manufacturing panel
  Object.assign(STR.he, {
    pBrief: 'המוצר', pLib: 'הבנת המוצר', pParts: 'רכיבים', pProduct: 'סידור והמלצות', pChat: 'עוזר דיגיטלי', asstTitle: 'עוזר דיגיטלי - שאלות והערות', chatPh: 'שאלה או הערה…', chatSend: 'שליחה', envMore: 'הגדרות מעטפת', mMat: 'חומר',
    matHint: 'החומר קובע את עובי הדופן המומלץ.',
    phDesc: 'לדוגמה: מייבש שיער קומפקטי לנסיעות, המוחזק ביד ומכוון אל הראש. כולל מנוע DC עם מאוורר, גוף חימום, מתג הפעלה בידית וכבל חשמל היוצא מתחתית הידית. נדרש משקל נמוך ואיזון טוב ביד.',
    briefLead: 'העלאת קובץ המוצר, תיאור המוצר ואופן השימוש בו, ובחירת חומר. תיאור מפורט משפר את דיוק ההמלצות.',
    notice: '„Make it fit” הוא כלי מבוסס בינה מלאכותית ואינו גורם מקצוע מוסמך. ההמלצות מבוססות על כללי תכן מקובלים ועל נתוני יצרנים - יש לאמת אותן מול מהנדס/ת.',
    
    
     fProdStl: 'קובץ תלת-ממד של המוצר', fCompStl: 'קובצי תלת-ממד של הרכיבים', dropComps: 'גרירת קובצי הרכיבים לכאן (ניתן כמה יחד) או לחיצה לבחירה', dropStl: 'גרירת קובץ המוצר לכאן או לחיצה לבחירה', fmtHint: 'STL או 3MF. קובצי SolidWorks / STEP יש לשמור תחילה כ-STL או 3MF.',
    compUnit: 'יחידות קובצי הרכיבים', unitAuto: 'כמו קובץ המוצר', compHint: 'לכל רכיב יש לבחור סוג - הסוג קובע את כללי התכן החלים עליו. המידות נלקחות מהקובץ.',
    fileBad: 'לא הצלחתי לקרוא את הקובץ כמודל תלת-ממדי', cadTitle: 'הכלי מקבל רק STL או 3MF:',
    cadWhy: 'קבצי SolidWorks ‏(SLDPRT/SLDASM), ‏STEP ו-IGES שומרים משטחים מתמטיים מדויקים, לא משולשים. כדי לפתוח אותם צריך מנוע CAD מלא, ובגלל זה הכלי לא קורא אותם ישירות. שמירה מ-SolidWorks לוקחת חצי דקה:',
    cadSteps: ['ב-SolidWorks: File ← Save As', 'סוג הקובץ: ‎STL (*.stl)‎ או ‎3MF (*.3mf)‎', 'ב-Options: יחידות Millimeters, רזולוציה Fine', 'Save - ולאחר מכן העלאת הקובץ החדש לכלי'],
    cadNote: 'מכלול (SLDASM): יש לשמור כל רכיב בנפרד, או לסמן ב-Options את ״Save all components of an assembly in a single file״ לקובץ המוצר בלבד. מתוכנות אחרות (Fusion, Rhino, Onshape) - ייצוא ל-STL או 3MF.',
    compNeedProd: 'קודם מעלים את קובץ המוצר - הרכיבים נכנסים לתוכו.', compLoading: 'קורא את הקובץ…', compBad: 'הקובץ לא נקרא כ-STL', compMissing: 'קובץ הרכיב לא נשמר (גדול מדי) - יש להעלותו שוב',
    kind: 'סוג', userBat: 'המשתמש מחליף סוללה (דלת סוללה)',
    kinds: { pcb: 'כרטיס אלקטרוני (PCB)', batcyl: 'סוללה גלילית', pouch: 'סוללה שטוחה (פאוץ׳)', motor: 'מנוע', display: 'מסך', button: 'כפתור', switch: 'מתג', port: 'שקע / מחבר', usbc: 'שקע USB-C', speaker: 'רמקול', fan: 'מאוורר', sensor: 'חיישן', other: 'אחר' },
    mfgLead: 'נתוני הייצור קובעים את כללי התכנון: עובי דופן, צלעות, בליטות בורג ושיפועי פירוק. חומר וכמות - חובה.',
    mMat: 'חומר', mMatOther: 'חומר אחר (שם)', mQty: 'כמות לייצור (יחידות)', mProc: 'שיטת ייצור', mProcAuto: 'לפי הכמות', mProcIm: 'הזרקה לתבנית', mProcFdm: 'הדפסת תלת-ממד',
    mProcWhy: { fdm: 'כמות קטנה - הדפסה זולה מתבנית. הכללים יותאמו להדפסה.', alu: 'כמות בינונית - לרוב תבנית אלומיניום (רכה). כללי הזרקה מלאים.', steel: 'כמות גדולה - תבנית פלדה. כללי הזרקה מלאים.' },
    mGuide: 'מדריך תכנון של המפעל / יצרן התבניות', mGuideDrop: 'העלי את המדריך (PDF / תמונה / טקסט)', mGuideNote: 'הכלי לא קורא את המדריך לבד - כדי לא לנחש. העתיקי ממנו את המספרים לשדות למטה; כל שדה שתמלאי גובר על ברירת המחדל, ושדה ריק נשאר לפי הכללים הכלליים.',
    gWall: 'דופן מינ׳-מקס׳', gRib: 'עובי צלע (% מהדופן)', gRibH: 'גובה צלע מקס׳ (×דופן)', gDraft: 'שיפוע פירוק (°)', gHole: 'חור קדם (×d)', gOd: 'קוטר בליטה (×d)', gEng: 'עומק הברגה (×d)', gNotes: 'הערות מהמדריך',
    mFast: 'ברגים / תותבות שבמלאי', fType: 'סוג', fTypes: { pt: 'בורג לפלסטיק (PT / הברגה עצמית)', heat: 'בורג מכונה + תותב מוחם', press: 'בורג מכונה + תותב נלחץ', snap: 'בלי ברגים - תפסנים בלבד' },
    fD: 'קוטר בורג d', fHead: 'קוטר ראש', fLen: 'אורך בורג', fInsOD: 'קוטר חיצוני תותב', fInsHole: 'חור לתותב (לפי היצרן)', fInsLen: 'אורך תותב', fNote: 'מק״ט / ספק',
    gateTitle: 'לפני שמתכננים פלסטיקה:', gProd: 'קובץ המוצר', gComps: 'לפחות רכיב אחד (קובץ)', gMat: 'חומר', gQty: 'כמות', gFast: 'ברגים / תותבות', gateOk: 'הכול מוכן - אפשר לתכנן את הפלסטיקה הפנימית.', gateGo: 'מעבר ללוח', mfgSum: 'ייצור', mfgEdit: 'שינוי בלוח ״ייצור״',
    lsBig: 'הפרויקט גדול מדי לשמירה בדפדפן, וקובצי התלת-ממד לא נשמרו. מומלץ לשמור קובץ פרויקט (קובץ ← שמירה).', rInputs: 'קבצים ונתוני ייצור', rProdFile: 'קובץ המוצר', rCompFiles: 'קובצי רכיבים', rGuide: 'מדריך תכנון', rGuideNone: 'לא הועלה - לפי כללים כלליים', rFast: 'מחברים', rQty: 'כמות', rProc: 'שיטה', rOverrides: 'ערכים מהמדריך'
  });
  Object.assign(STR.en, {
    pBrief: 'Product', pLib: 'Understanding', pParts: 'Parts', pProduct: 'Layout & advice', pChat: 'Digital assistant', asstTitle: 'Digital assistant - questions and notes', chatPh: 'A question or a note…', chatSend: 'Send', envMore: 'Shell settings', mMat: 'Material',
    matHint: 'The material sets the recommended wall thickness.',
    phDesc: 'e.g. A compact travel hair dryer. Held in the hand and aimed at the head. Inside: a DC motor with a fan, a heating element, a power switch on the handle and a power cord leaving the bottom of the handle. It should feel light and balanced.',
    briefLead: 'Upload the product file, describe the product and how it is used, and select a material. A detailed description improves the accuracy of the recommendations.',
    notice: '"Make it fit" is an AI-based tool, not a certified professional. Recommendations follow common design rules and manufacturer data - verify them with an engineer.',
    
    
     fProdStl: 'Product 3D file', fCompStl: 'Part 3D files', dropComps: 'Drop the part files here (several at once), or click to choose', dropStl: 'Drop the product file here, or click to choose', fmtHint: 'STL or 3MF. From SolidWorks / STEP - save as STL or 3MF first (the steps appear if you upload another file).',
    compUnit: 'Part file units', unitAuto: 'Same as the product file', compHint: 'Choose a type for each part - the type decides how the plastics hold it (board on standoffs, cell in a cradle, switch in a pocket…). Sizes come from the file.',
    fileBad: 'Could not read the file as a 3D model', cadTitle: 'The tool takes STL or 3MF only:',
    cadWhy: 'SolidWorks (SLDPRT/SLDASM), STEP and IGES files hold exact mathematical surfaces, not triangles. Opening them needs a full CAD kernel, so the tool does not read them directly. Saving from SolidWorks takes half a minute:',
    cadSteps: ['In SolidWorks: File → Save As', 'File type: STL (*.stl) or 3MF (*.3mf)', 'Options: units Millimeters, resolution Fine', 'Save - then drop the new file here'],
    cadNote: 'Assembly (SLDASM): save each part on its own, or tick "Save all components of an assembly in a single file" only for the product file. From other apps (Fusion, Rhino, Onshape) - export STL or 3MF.',
    compNeedProd: 'Upload the product file first - the parts go inside it.', compLoading: 'Reading the file…', compBad: 'Could not read the file as STL', compMissing: 'The part file was not saved (too large) - upload it again',
    kind: 'Type', userBat: 'User replaces the battery (battery door)',
    kinds: { pcb: 'Circuit board (PCB)', batcyl: 'Cylindrical cell', pouch: 'Flat (pouch) battery', motor: 'Motor', display: 'Display', button: 'Button', switch: 'Switch', port: 'Socket / connector', usbc: 'USB-C socket', speaker: 'Speaker', fan: 'Fan', sensor: 'Sensor', other: 'Other' },
    mfgLead: 'Manufacturing data sets the design rules: wall, ribs, screw bosses and draft. Material and quantity are required.',
    mMat: 'Material', mMatOther: 'Other material (name)', mQty: 'Production quantity (units)', mProc: 'Process', mProcAuto: 'From the quantity', mProcIm: 'Injection moulding', mProcFdm: '3D printing',
    mProcWhy: { fdm: 'Small run - printing costs less than a mould. Rules adapted for printing.', alu: 'Medium run - usually an aluminium (soft) mould. Full moulding rules.', steel: 'Large run - a steel mould. Full moulding rules.' },
    mGuide: "Factory / mould-maker's design guide", mGuideDrop: 'Upload the guide (PDF / image / text)', mGuideNote: 'The tool does not read the guide by itself - so it never guesses. Copy its numbers into the fields below; every filled field overrides the default, an empty one keeps the general rule.',
    gWall: 'Wall min-max', gRib: 'Rib thickness (% of wall)', gRibH: 'Max rib height (×wall)', gDraft: 'Draft (°)', gHole: 'Pilot hole (×d)', gOd: 'Boss OD (×d)', gEng: 'Thread engagement (×d)', gNotes: 'Notes from the guide',
    mFast: 'Screws / inserts in stock', fType: 'Type', fTypes: { pt: 'Plastic screw (PT / thread-forming)', heat: 'Machine screw + heat-set insert', press: 'Machine screw + press-in insert', snap: 'No screws - snaps only' },
    fD: 'Screw diameter d', fHead: 'Head diameter', fLen: 'Screw length', fInsOD: 'Insert outer Ø', fInsHole: 'Insert hole (per maker)', fInsLen: 'Insert length', fNote: 'Part no. / supplier',
    gateTitle: 'Before planning the plastics:', gProd: 'Product file', gComps: 'At least one part (file)', gMat: 'Material', gQty: 'Quantity', gFast: 'Screws / inserts', gateOk: 'All set - the internal plastics can be planned.', gateGo: 'Open panel', mfgSum: 'Manufacturing', mfgEdit: 'Change in the "Manufacturing" panel',
    lsBig: 'The project is too big for browser storage - the STL files were not kept there. Save a project file (File → Save) so you do not lose them.', rInputs: 'Files and manufacturing data', rProdFile: 'Product file', rCompFiles: 'Part files', rGuide: 'Design guide', rGuideNone: 'Not uploaded - general rules', rFast: 'Fasteners', rQty: 'Quantity', rProc: 'Process', rOverrides: 'Values from the guide'
  });
  let lang = 'he';
  try { lang = localStorage.getItem('tochen.lang') || 'he'; } catch (e) {}
  const t = (k, ...a) => { const v = STR[lang][k]; return v == null ? k : typeof v === 'function' ? v(...a) : typeof v === 'string' && a.length ? (() => { let i = 0; return v.replace(/%s/g, () => a[i++] ?? ''); })() : v; };
  const L = o => o == null ? '' : typeof o === 'string' ? o : (o[lang] || o.he || o.en || '');
  const nm = c => lang === 'en' ? c.en : c.he;

  /* ───────── state ───────── */
  const blankMfg = () => ({ mat: '', matOther: '', qty: '', proc: 'auto', guide: { file: null, wallMin: '', wallMax: '', ribPct: '', ribH: '', draft: '', hole: '', od: '', eng: '', notes: '', src: {}, readBy: null }, fast: { type: '', d: '', head: '', len: '', insOD: '', insHole: '', insLen: '', note: '' }, screw: { d: '', len: '', type: '' } });
  const blankFlow = () => ({ split: { axis: null, mode: 'contour', pos: null, ok: false }, arrangeOk: false, autoDone: false, reviewOk: false, planned: false, halves: true, explode: false });
  const blank = () => ({
    v: 2, name: '', desc: '', usage: 'desk', power: 'auto', known: [], sketch: { src: null }, dimsSet: false,
    env: { shape: 'box', W: 120, D: 80, H: 60, wall: 2, radius: 8, locked: false }, comps: [], parked: [], ai: null, minSize: null, answers: {}, qs: [], shell: null, mfg: blankMfg(), flow: blankFlow()
  });
  let P = blank();
  const freshCams = () => ({ front: { z: 1, px: 0, py: 0 }, top: { z: 1, px: 0, py: 0 }, side: { z: 1, px: 0, py: 0 } });
  const UI = { view: 'front', sel: null, hover: null, hl: [], openIssue: null, libCat: 'all', libQ: '', aiAvail: false, busy: false, cam2d: freshCams(), cam3d: null };
  let analysis = { issues: [], stats: E.stats(P), score: null };
  const undo = [], redo = [];
  // undo snapshots hold positions and sizes only - the parts' own file data (megabytes) stays out of them
  const B64S = {};
  const noB64 = (k, v) => k === 'b64' ? undefined : v;
  const stateStr = () => { allParts().forEach(c => { if (c.meshId && c.mesh && c.mesh.b64) B64S[c.meshId] = c.mesh.b64; }); return JSON.stringify({ env: P.env, comps: P.comps, parked: P.parked, fit: P.stl ? (P.stl.fit || 1) : 1 }, noB64); };
  function pushUndo() { undo.push(stateStr()); if (undo.length > 80) undo.shift(); UI.redoBak = redo.splice(0); }
  // a step that turned out to change nothing: drop it and give back the redo list
  function cancelUndo() { undo.pop(); if (UI.redoBak && UI.redoBak.length) redo.push(...UI.redoBak); UI.redoBak = null; }
  function restoreState(s) {
    const o = JSON.parse(s); P.env = o.env; P.comps = o.comps; P.parked = o.parked || [];
    allParts().forEach(c => { if (c.mesh && !c.mesh.b64 && B64S[c.meshId]) c.mesh.b64 = B64S[c.meshId]; });
    if (P.stl && o.fit && Math.abs((P.stl.fit || 1) - o.fit) > 1e-6) { P.stl.fit = o.fit; try { applySTL(true); } catch (e) {} P.env = o.env; }
    const ids = new Set(P.comps.map(c => c.uid));
    if (!ids.has(UI.sel)) UI.sel = null; UI.multi = (UI.multi || []).filter(u => ids.has(u));
    P.flow.arrangeOk = false; primCache = null;
    syncBriefFields(); renderAll();
  }
  function doUndo() { const s = undo.pop(); if (!s) { toast(T2('אין פעולה לביטול', 'Nothing to undo'), 1500); return; } redo.push(stateStr()); restoreState(s); }
  function doRedo() { const s = redo.pop(); if (!s) { toast(T2('אין פעולה לחזרה', 'Nothing to redo'), 1500); return; } undo.push(stateStr()); restoreState(s); }

  let saveT;
  const stripMesh = c => c.mesh ? Object.assign({}, c, { mesh: Object.assign({}, c.mesh, { b64: null }) }) : c;
  function save() { saveProjectSoon(); clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem('tochen.project.v2', JSON.stringify(P, noB64)); } catch (e) { try { const q = Object.assign({}, P, { sketch: { src: null } }); localStorage.setItem('tochen.project.v2', JSON.stringify(q)); } catch (e2) { try { const q = Object.assign({}, P, { sketch: { src: null }, stl: P.stl ? Object.assign({}, P.stl, { b64: null }) : null, comps: P.comps.map(stripMesh), parked: P.parked.map(stripMesh), mfg: Object.assign({}, P.mfg, { guide: Object.assign({}, P.mfg.guide, { file: P.mfg.guide.file ? Object.assign({}, P.mfg.guide.file, { data: null }) : null }) }) }); localStorage.setItem('tochen.project.v2', JSON.stringify(q)); if (!UI.lsWarned) { UI.lsWarned = true; toast(t('lsBig'), 6000); } } catch (e3) {} } } }, 300); }
  function loadSaved() { try { const s = localStorage.getItem('tochen.project.v2'); if (s) { P = migrate(JSON.parse(s)); return true; } } catch (e) {} return false; }
  function migrate(o) {
    const p = Object.assign(blank(), o);
    p.env = Object.assign(blank().env, o.env || {});
    p.comps = (o.comps || []).filter(c => !c.catId || C.BY_ID[c.catId]).map(c => Object.assign({ perm: { x: 'w', y: 'd', z: 'h' }, base: c.catId ? { w: C.BY_ID[c.catId].w, d: C.BY_ID[c.catId].d, h: C.BY_ID[c.catId].h } : { w: c.w, d: c.d, h: c.h } }, c));
    if (o.dimsSet == null) p.dimsSet = !!(o.comps && o.comps.length);
    p.parked = p.parked || []; p.answers = p.answers || {}; p.qs = p.qs || []; p.recs = p.recs || []; p.stl = o.stl || null; p.shell = o.shell || null; p.mfg = Object.assign(blankMfg(), o.mfg || {}); p.mfg.guide = Object.assign(blankMfg().guide, (o.mfg || {}).guide || {}); p.mfg.fast = Object.assign(blankMfg().fast, (o.mfg || {}).fast || {}); p.mfg.screw = Object.assign(blankMfg().screw, (o.mfg || {}).screw || {}); p.mfg.guide.src = p.mfg.guide.src || {};
    p.flow = Object.assign(blankFlow(), o.flow || {}); p.flow.split = Object.assign(blankFlow().split, (o.flow || {}).split || {});
    return p;
  }

  function toast(msg, ms = 2600) { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), ms); }

  /* ───────── i18n apply ───────── */
  function applyLang() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
    $$('[data-i18n-ph]').forEach(el => el.placeholder = t(el.dataset.i18nPh));
    $$('[data-i18n-title]').forEach(el => el.title = t(el.dataset.i18nTitle));
    $('#btnLang').textContent = lang === 'he' ? 'EN' : 'עב'; $('#homeLbl').textContent = T2('הפרויקטים שלי', 'My projects'); if ($('#brandName')) if ($('#brandName')) $('#brandName').textContent = APP_NAME(); document.title = APP_NAME() + ' - ' + T2('תכן פנימי למעצבים', 'internal layout for designers'); $('#aiBadge').textContent = T2('כלי מבוסס בינה מלאכותית · אינו גורם מקצוע מוסמך', 'AI-based tool · not a certified professional'); if (!$('#home').hidden) renderHome();
    $('#projName').placeholder = t('untitled');
    const faceOpts = ['none', 'any', 'front', 'back', 'top', 'bottom', 'left', 'right'].map(f => `<option value="${f}">${t('f' + f[0].toUpperCase() + f.slice(1))}</option>`).join('');
    $$('.faceSel').forEach(s => { const v = s.value; s.innerHTML = faceOpts; s.value = v || 'none'; });
    $('#pUsage').innerHTML = $('#fUsage').innerHTML; $('#pUsage').value = P.usage;
    const sv = $('#cShape').value; $('#cShape').innerHTML = Object.entries(t('shapes')).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join(''); $('#cShape').value = sv || 'block';
    $$('#rail button').forEach(b => { b.dataset.tip = b.title; b.removeAttribute('title'); });
    layoutAll();
    renderKnown(); renderLib(); renderRail(); currentBoxes = []; renderAll(); renderRecs(); renderSTLInfo();
  }

  /* ───────── view geometry ───────── */
  const VIEW = { front: { h: 'x', v: 'z', d: 'y', near: -1 }, top: { h: 'x', v: 'y', d: 'z', near: 1 }, side: { h: 'y', v: 'z', d: 'x', near: 1 } };
  const SZ = { x: 'w', y: 'd', z: 'h' }, ESZ = { x: 'W', y: 'D', z: 'H' };
  const APP_NAME = () => 'Make it fit';
  const catColor = c => c.color || (C.CATS[c.cat] || C.CATS.custom).color;
  // every part gets its own colour from the app palette, kept for the whole project (views, list, report legend)
  // each kind of part in the colour of the real thing (a grey motor, a black cell with a copper end, a green board);
  // parts of the same kind always share it, wherever they came from; the designer can pick another colour for a kind
  const KIND_COL = { motor: '#8f949a', batcyl: '#2a2b2e', pouch: '#b8bcc2', heater: '#c4703f', fan: '#4f5f73', pcb: '#2f7d4f', display: '#1f2429', button: '#6b6f74', switch: '#3a3d41', port: '#aeb3b9', usbc: '#aeb3b9', cable: '#2e2e30', speaker: '#3f4348', mic: '#a7acb2', led: '#f0cf5a', wireless: '#b8742f', sensor: '#3d6a8f' };
  function ensureColors() {
    const all = allParts(), pal = R3.PALETTE;
    all.forEach(c => {
      if (c.colorUser && c.color) return;
      if (KIND_COL[c.kind]) { c.color = KIND_COL[c.kind]; return; }
      let h = 0; for (const ch of nm(c)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; c.color = pal[h % pal.length];
    });
  }
  // parts the designer put somewhere the recommendation does not hold: framed in red until fixed (layout step only)
  const noteUid = n => (n.act && n.act.uid) || n.uid;
  const MISC = { key: null, set: new Set() };
  function misplaced() {
    if (UI.stepNow !== 3 || UI.hold || !P.comps.some(c => c.byHand)) return new Set();
    const key = JSON.stringify(P.comps.map(c => [c.uid, c.x, c.y, c.z, c.w, c.d, c.h, c.rot && c.rot.a, c.byHand ? 1 : 0])) + (UI.stlGen || 0);
    if (MISC.key === key) return MISC.set;
    MISC.key = key; MISC.set = new Set(fixNotes().filter(n => (n.sev === 'bad' || n.sev === 'warn') && n.act && n.act.type !== 'fit' && n.act.type !== 'cg').map(noteUid).filter(Boolean));
    return MISC.set;
  }
  // after a move by hand: the assistant names what is not right about the new place, why, and offers to fix it
  UI.told = UI.told || {};
  function tellNotes(ids) {
    if (UI.stepNow !== 3) return;
    const N = fixNotes().filter(n => n.act && n.act.type !== 'fit' && (ids.includes(noteUid(n)) || (n.uids || []).some(u => ids.includes(u))));
    N.slice(0, 2).forEach(n => {
      const c = byId(noteUid(n)); if (!c || ignored(c.uid)) return;
      const k = c.uid + '|' + n.text; if (UI.told[k] && Date.now() - UI.told[k] < 4000) return; UI.told[k] = Date.now();
      const head = /^[\u0590-\u05FFA-Za-z]/.test(n.text) && !n.text.startsWith(nm(c)) ? `${nm(c)} - ${n.text}` : n.text;
      const why = n.why ? T2(`\nלמה: ${n.why}`, `\nWhy: ${n.why}`) : '';
      post(head + why, n.sev === 'bad' ? 'block' : 'warn', { fix: n.act, ftext: n.text, fwhy: n.why || null, uid: c.uid });
    });
  }
  const posSig = c => JSON.stringify([c.x, c.y, c.z, c.w, c.d, c.h, c.rot ? c.rot.a : 0]);
  const ignored = u => { const c = byId(u); return !!(c && c.ignAt && c.ignAt === posSig(c)); };
  function ignorePart(uid) { const c = byId(uid); if (!c) return; c.ignAt = posSig(c); MISC.key = null; save(); renderAll(); }
  function sevMap() { const m = {}; if (UI.overlap) UI.overlap.forEach(u => { m[u] = 3; }); misplaced().forEach(u => { m[u] = 3; }); analysis.issues.forEach(i => i.uids.forEach(u => { const r = { error: 3, warn: 2, info: 1 }[i.sev]; if (!m[u] || m[u] < r) m[u] = r; })); Object.keys(m).forEach(u => { if (ignored(u)) delete m[u]; }); return m; }
  function outSign(c) {
    const tf = E.touchedFaces(c, P.env).filter(f => E.FACES[f].axis === c.out);
    if (tf.length) return E.FACES[tf[0]].side ? 1 : -1;
    const I = E.interior(P.env), k = c.out, mid = (I[k + '0'] + I[k + '1']) / 2;
    return (c[k] + c[SZ[k]] / 2) >= mid ? 1 : -1;
  }
  let primCache = null;
  // the waiting row: one part after another along the product's side, a little apart from it
  const staged = () => P.parked.filter(c => c.staged);
  function stagedSpots() {
    const S = staged(); if (!S.length) return [];
    const gap = 8, x0 = P.env.W + Math.max(14, P.env.W * 0.18); let y = 0, x = x0, colW = 0, out = [];
    const maxY = Math.max(P.env.D, 60) * 1.6;
    S.forEach(c => { if (y > 0 && y + c.d > maxY) { x += colW + gap; y = 0; colW = 0; } out.push({ c, x, y }); y += c.d + gap; colW = Math.max(colW, c.w); });
    return out;
  }
  // the waiting tray: a strip at the side of the screen with each new part, one under the other, until the layout step
  const TRAYC = {};
  function partPic(c) {
    const key = [c.uid, c.color, c.kind, c.w, c.d, c.h, c.colorUser ? 1 : 0].join('|'); if (TRAYC[c.uid] && TRAYC[c.uid].k === key) return TRAYC[c.uid].src;
    const W = 132, H = 96, cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2;
    const q = Object.assign({}, c, { x: 0, y: 0, z: 0, rot: null }), m = Math.max(c.w, c.d, c.h);
    const cam = { yaw: -0.9, pitch: 0.42, dist: m * 1.85 + 6, tx: c.w / 2, ty: c.d / 2, tz: c.h / 2, fov: 32 };
    try { R3.draw3D(cv.getContext('2d'), W, H, { env: { W: c.w, D: c.d, H: c.h, shape: 'box', wall: 1 }, comps: [q] }, cam, { prims: R3.worldPrims(q, false), noShell: true, noFloor: true, dpr: 2, gizmo: false, still: true }); } catch (e) { return ''; }
    const src = cv.toDataURL('image/png'); TRAYC[c.uid] = { k: key, src }; return src;
  }
  function renderTray() {
    let host = $('#stageTray');
    const S = UI.stepNow === 2 ? staged() : [];
    if (!host) { host = document.createElement('div'); host.id = 'stageTray'; host.className = 'stagetray'; $('.viewport').appendChild(host); }
    host.hidden = !S.length;
    if (!S.length) { host.innerHTML = ''; return; }
    // right next to the open side panel, never under it
    const pn = $('.fpanel.open'), vp = $('.viewport').getBoundingClientRect();
    if (pn) { const pr = pn.getBoundingClientRect(); if (lang === 'he') { host.style.right = Math.max(10, vp.right - pr.left + 12) + 'px'; host.style.left = 'auto'; } else { host.style.left = Math.max(10, pr.right - vp.left + 12) + 'px'; host.style.right = 'auto'; } }
    host.innerHTML = `<div class="st-h">${T2('ממתינים לסידור', 'Waiting to be arranged')}<small>${S.length}</small></div><div class="st-list">${S.map(c => `<div class="st-card${UI.sel === c.uid ? ' on' : ''}" data-stsel="${c.uid}"><img src="${partPic(c)}" alt=""><b>${esc(nm(c))}</b><small>${esc(c.kind === 'other' ? T2('יש לבחור סוג', 'Choose a type') : kindName(c.kind))}</small></div>`).join('')}</div><div class="st-f">${T2('ייכנסו למוצר בשלב הסידור', 'They go into the product in the layout step')}</div>`;
  }
  document.addEventListener('click', e => { const s = e.target.closest('[data-stsel]'); if (!s) return; const el = document.querySelector(`#compList [data-ckind="${s.dataset.stsel}"]`); if (el) { const row = el.closest('.crow') || el; row.scrollIntoView({ behavior: 'smooth', block: 'center' }); row.classList.add('flash'); setTimeout(() => row.classList.remove('flash'), 1200); } });
  function stagePart(c) { c.staged = true; P.comps = P.comps.filter(q => q !== c); if (!P.parked.includes(c)) P.parked.push(c); }
  // entering the layout: the waiting parts go into the product, each to its place by the plan
  function placeStaged() {
    const S = staged(); if (!S.length) return false;
    if (!P.flow.autoDone) { S.forEach(c => { delete c.staged; }); return false; }
    pushUndo();
    S.forEach(c => { delete c.staged; P.parked = P.parked.filter(q => q !== c); P.comps.push(c); const Z = productZones(), pl = Z && planFor(c); if (!(pl && planSpot(c, P.comps.filter(q => q !== c), pl, Z)) && !placeWithOthersFixed(c)) { P.comps = P.comps.filter(q => q !== c); P.parked.push(c); } });
    tiltToHandle(P.comps); renderAll(); return true;
  }
  function allPrims() {
    if (primCache) return primCache;
    const out = [], shOn = P.shell && P.shell.on;
    const shr = shOn ? getShell() : null;
    if (!shOn || P.shell.show.parts) P.comps.forEach(c => {
      const flip = !!c.face && !c.portAt && outSign(c) < 0; let ps = R3.worldPrims(c, flip);
      if (shr) {
        // parts held by a hidden body are hidden with it, and lifted with it in the exploded view
        const bd = shr.partBody[c.uid] || 'base', sh = P.shell.show;
        if (bd === 'cover' && !(sh.cover || sh.explode)) return;
        if (bd === 'mid' && !(sh.mid || sh.cover || sh.explode)) return;
        if (sh.explode && bd !== 'base') { const dd = (shr.split.baseMin ? 1 : -1) * Math.round(P.env[ESZ[shr.s]] * 0.35 + 12) * (bd === 'cover' && shr.split.bodies === 3 ? 2 : 1); ps = PL.shiftPrims(ps, shr.s, dd); }
      }
      ps.forEach(p => out.push(p));
    });
    if (shOn) shellPrims().forEach(p => out.push(p));
    return (primCache = out);
  }
  function baseScale(views, w, h) {
    const pad = 64; let s = Infinity;
    views.forEach(v => { const V = VIEW[v]; s = Math.min(s, (w - pad * 2) / P.env[ESZ[V.h]], (h - pad * 2) / P.env[ESZ[V.v]]); });
    return Math.max(0.05, s);
  }
  const SVGDEFS = `<defs><linearGradient id="cgH" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".35" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient><linearGradient id="cgV" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".45" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient><radialGradient id="cgR" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient></defs>`;

  const OUTL = new Map();
  function orthoSVG(view, w, h, sBase, opt = {}) {
    const V = VIEW[view], env = P.env, cam = opt.cam || { z: 1, px: 0, py: 0 };
    const s = sBase * cam.z;
    const EH = env[ESZ[V.h]], EV = env[ESZ[V.v]];
    const ox = (w - EH * s) / 2 + cam.px, oy = (h + EV * s) / 2 + cam.py;
    const X = mm => ox + mm * s, Y = mm => oy - mm * s;
    const out = [SVGDEFS];
    // grid
    if (opt.grid !== false) {
      const step = s * 10 < 7 ? 50 : s * 10 < 14 ? 20 : 10;
      const g = ['<g class="g-grid">'];
      for (let m = Math.floor(-ox / s / step) * step; m <= (w - ox) / s; m += step) g.push(`<line x1="${X(m).toFixed(1)}" y1="0" x2="${X(m).toFixed(1)}" y2="${h}" class="${m % (step * 5) === 0 ? 'major' : ''}"/>`);
      for (let m = Math.floor((oy - h) / s / step) * step; m <= oy / s; m += step) g.push(`<line x1="0" y1="${Y(m).toFixed(1)}" x2="${w}" y2="${Y(m).toFixed(1)}" class="${m % (step * 5) === 0 ? 'major' : ''}"/>`);
      g.push('</g>'); out.push(g.join(''));
    }
    // shell
    const t = env.wall, lockCls = env.locked ? ' locked' : '';
    if (env.shape === 'stl' && STLD) {
      const sil = STLD.sil[view];
      out.push(`<path class="stl-fill" d="${sil.runs.map(([a, b, w, r]) => `M${X(a).toFixed(1)} ${Y(b + r).toFixed(1)}h${(w * s).toFixed(1)}v${(r * s).toFixed(1)}h${(-w * s).toFixed(1)}z`).join('')}"/>`);
      out.push(`<path class="stl-edge" d="${sil.outer.map(([p, q]) => `M${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}L${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}`).join('')}"/>`);
    } else if (env.shape === 'cyl' && view === 'top') {
      out.push(`<circle class="shell-outer${lockCls}" cx="${X(EH / 2)}" cy="${Y(EV / 2)}" r="${EH / 2 * s}"/><circle class="shell-inner" cx="${X(EH / 2)}" cy="${Y(EV / 2)}" r="${Math.max(0, EH / 2 - t) * s}"/>`);
    } else {
      const rx = env.shape === 'rounded' ? Math.min(env.radius, EH / 2, EV / 2) * s : 0;
      out.push(`<rect class="shell-outer${lockCls}" x="${X(0)}" y="${Y(EV)}" width="${EH * s}" height="${EV * s}" rx="${rx}"/>`);
      out.push(`<rect class="shell-inner" x="${X(t)}" y="${Y(EV - t)}" width="${Math.max(0, EH - 2 * t) * s}" height="${Math.max(0, EV - 2 * t) * s}" rx="${Math.max(0, rx - t * s)}"/>`);
    }
    if (opt.labels !== false) {
      if (view === 'top') out.push(`<text class="face-tag" x="${X(EH / 2)}" y="${Y(0) + 15}" text-anchor="middle">▼ ${esc(t_('front'))}</text>`);
      if (view === 'side') out.push(`<text class="face-tag" x="${X(0)}" y="${Y(EV) - 7}" text-anchor="start">◀ ${esc(t_('front'))}</text>`);
    }
    // parts (realistic solids, painter's order along the view direction)
    const prims = (opt.prims || allPrims()).filter(p => !(p.housing && ((p.wallAx && p.wallAx === V.d) || (p.nrm && Math.abs(p.nrm[V.d] || 0) > 0.5)))).map(p => { const b = R3.primBounds(p); const cdep = (b.min[V.d] + b.max[V.d]) / 2; return { p, b, k: V.near < 0 ? -cdep : cdep }; });
    prims.sort((a, b) => a.k - b.k);
    prims.forEach(({ p, b }) => {
      if (p.t === 'm' && !p.xf) {
        // the part's real silhouette, from its own STL
        const AI = { x: 0, y: 1, z: 2 }, ck = p.key + '|' + V.h + V.v;
        let ol = OUTL.get(ck); if (!ol) { ol = window.TOCHEN_STL.outline2D(p.tris, AI[V.h], AI[V.v]); if (OUTL.size > 300) OUTL.clear(); OUTL.set(ck, ol); }
        const oh = p.off[V.h], ov = p.off[V.v], st = R3.shade(p.c, 0.55);
        out.push(`<path data-uid="${p.uid}" fill="${p.c}" d="${ol.runs.map(([a, b2, w2, r]) => `M${X(oh + a).toFixed(1)} ${Y(ov + b2 + r).toFixed(1)}h${(w2 * s).toFixed(1)}v${(r * s).toFixed(1)}h${(-w2 * s).toFixed(1)}z`).join('')}"/>`);
        out.push(`<path data-uid="${p.uid}" fill="none" stroke="${st}" stroke-width=".8" d="${ol.segs.map(([q1, q2]) => `M${X(oh + q1[0]).toFixed(1)} ${Y(ov + q1[1]).toFixed(1)}L${X(oh + q2[0]).toFixed(1)} ${Y(ov + q2[1]).toFixed(1)}`).join('')}"/>`);
        return;
      }
      if (p.t === 'p' || p.xf) {
        const fs = []; R3.facesOf(p, fs);
        const st2 = R3.shade(p.c, p.housing ? 0.8 : 0.66), du = p.uid ? ` data-uid="${p.uid}"` : '';
        fs.forEach(f => { const nd = f.n[V.d] || 0; if (nd * V.near <= 0.02) return; out.push(`<path${du} d="${f.pts.map((q, i) => (i ? 'L' : 'M') + X(q[V.h]).toFixed(1) + ' ' + Y(q[V.v]).toFixed(1)).join('')}Z" fill="${R3.shade(p.c, 0.9 + 0.1 * Math.abs(nd))}" stroke="${st2}" stroke-width=".5" stroke-linejoin="round"/>`); });
        return;
      }
      const x = X(b.min[V.h]), y = Y(b.max[V.v]), pw = Math.max(0.6, (b.max[V.h] - b.min[V.h]) * s), ph = Math.max(0.6, (b.max[V.v] - b.min[V.v]) * s);
      const st = R3.shade(p.c, 0.62);
      if (p.t === 'r' && p.ax === V.d) {
        const cx = x + pw / 2, cy = y + ph / 2, rx = pw / 2, ry = ph / 2, irx = p.ri[V.h] * s, iry = p.ri[V.v] * s;
        out.push(`<path data-uid="${p.uid}" fill-rule="evenodd" fill="${p.c}" stroke="${st}" stroke-width=".6" d="M${(cx - rx).toFixed(1)} ${cy.toFixed(1)}a${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 0 ${(2 * rx).toFixed(1)} 0a${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 0 ${(-2 * rx).toFixed(1)} 0ZM${(cx - irx).toFixed(1)} ${cy.toFixed(1)}a${irx.toFixed(1)} ${iry.toFixed(1)} 0 1 0 ${(2 * irx).toFixed(1)} 0a${irx.toFixed(1)} ${iry.toFixed(1)} 0 1 0 ${(-2 * irx).toFixed(1)} 0Z"/>`);
      } else if (p.t !== 'b' && p.ax === V.d) {
        out.push(`<ellipse data-uid="${p.uid}" cx="${(x + pw / 2).toFixed(1)}" cy="${(y + ph / 2).toFixed(1)}" rx="${(pw / 2).toFixed(1)}" ry="${(ph / 2).toFixed(1)}" fill="${p.c}" stroke="${st}" stroke-width=".6"/>`);
        if (pw > 6) out.push(`<ellipse data-uid="${p.uid}" cx="${(x + pw / 2).toFixed(1)}" cy="${(y + ph / 2).toFixed(1)}" rx="${(pw / 2).toFixed(1)}" ry="${(ph / 2).toFixed(1)}" fill="url(#cgR)"/>`);
      } else {
        out.push(`<rect data-uid="${p.uid}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" fill="${p.c}" stroke="${st}" stroke-width=".6"/>`);
        if (p.t !== 'b' && pw > 3 && ph > 3) out.push(`<rect data-uid="${p.uid}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" fill="url(#${p.ax === V.h ? 'cgV' : 'cgH'})"/>`);
      }
    });
    // the parting line, projected on this view
    const X2 = viewExtras();
    if (X2) X2.lines.forEach(Ln => { const off = Ln.off || { x: 0, y: 0, z: 0 }; out.push(`<path class="splitline${Ln.dash ? ' ghost' : ''}" d="${Ln.loops.map(lp => lp.map((p, i) => (i ? 'L' : 'M') + X(p[V.h] + off[V.h]).toFixed(1) + ' ' + Y(p[V.v] + off[V.v]).toFixed(1)).join('') + 'Z').join('')}"/>`); });
    // overlays: status, highlight, selection
    const sm = opt.status === false ? {} : sevMap();
    P.comps.forEach(c => {
      const x = X(c[V.h]), y = Y(c[V.v] + c[SZ[V.v]]), cw = c[SZ[V.h]] * s, ch = c[SZ[V.v]] * s;
      const box = cls => `<rect class="${cls}" x="${(x - 1.5).toFixed(1)}" y="${(y - 1.5).toFixed(1)}" width="${(cw + 3).toFixed(1)}" height="${(ch + 3).toFixed(1)}" rx="3"/>`;
      if (sm[c.uid] === 3) out.push(box('errbox'));
      else if (sm[c.uid] === 2 && opt.interactive) out.push(box('warnbox'));
      if (UI.hl.includes(c.uid)) out.push(box('hlbox'));
      if (opt.interactive && c.uid === UI.hover && c.uid !== UI.sel) out.push(box('hoverbox'));
      if (opt.interactive && (c.uid === UI.sel || (UI.multi || []).includes(c.uid))) out.push(box(UI.snaps && UI.snaps.length ? 'selbox snapped' : 'selbox'));
    });
    // label for hovered / selected
    if (opt.interactive) {
      [UI.hover, UI.sel].filter((u, i, a) => u && a.indexOf(u) === i).forEach(u => {
        const c = P.comps.find(q => q.uid === u); if (!c) return;
        const x = X(c[V.h]), y = Y(c[V.v] + c[SZ[V.v]]);
        const label = `${nm(c)}  ${f1(c[SZ[V.h]])}×${f1(c[SZ[V.v]])}`;
        const tw = label.length * 6.3 + 14;
        const ty = y - 26 < 4 ? Y(c[V.v]) + 6 : y - 26;
        out.push(`<g class="tip" pointer-events="none"><rect x="${x.toFixed(1)}" y="${ty.toFixed(1)}" width="${tw}" height="20" rx="6"/><text x="${(lang === 'he' ? x + tw - 7 : x + 7).toFixed(1)}" y="${(ty + 14).toFixed(1)}" direction="${lang === 'he' ? 'rtl' : 'ltr'}" text-anchor="start">${esc(label)}</text></g>`);
      });
    }
    // centre of gravity
    const S = analysis.stats;
    if (P.comps.length && S && S.cog) {
      const cx = X(S.cog[V.h]), cy = Y(S.cog[V.v]), r = 6;
      out.push(`<g class="cog" pointer-events="none"><circle cx="${cx}" cy="${cy}" r="${r}"/><path d="M${cx} ${cy}L${cx + r} ${cy}A${r} ${r} 0 0 0 ${cx} ${cy - r}Z M${cx} ${cy}L${cx - r} ${cy}A${r} ${r} 0 0 0 ${cx} ${cy + r}Z"/></g>`);
    }
    // overall dimensions
    const dy = Y(0) + 28, dx = X(0) - 28;
    out.push(`<path class="dimline" d="M${X(0)} ${Y(0) + 6}V${dy + 4}M${X(EH)} ${Y(0) + 6}V${dy + 4}M${X(0)} ${dy}H${X(EH)}M${X(0) + 5} ${dy - 3}L${X(0)} ${dy}L${X(0) + 5} ${dy + 3}M${X(EH) - 5} ${dy - 3}L${X(EH)} ${dy}L${X(EH) - 5} ${dy + 3}"/>`);
    out.push(`<text class="dimtext" x="${X(EH / 2)}" y="${dy - 5}" text-anchor="middle">${f1(EH)} mm${env.locked ? ' 🔒' : ''}</text>`);
    out.push(`<path class="dimline" d="M${X(0) - 6} ${Y(0)}H${dx - 4}M${X(0) - 6} ${Y(EV)}H${dx - 4}M${dx} ${Y(0)}V${Y(EV)}M${dx - 3} ${Y(0) - 5}L${dx} ${Y(0)}L${dx + 3} ${Y(0) - 5}M${dx - 3} ${Y(EV) + 5}L${dx} ${Y(EV)}L${dx + 3} ${Y(EV) + 5}"/>`);
    out.push(`<text class="dimtext" x="${dx - 6}" y="${Y(EV / 2)}" text-anchor="middle" transform="rotate(-90 ${dx - 6} ${Y(EV / 2)})">${f1(EV)} mm</text>`);
    if (opt.interactive && !env.locked) {
      out.push(`<rect class="handle" data-handle="h" x="${X(EH) - 5}" y="${Y(EV / 2) - 14}" width="10" height="28" rx="4"/>`);
      out.push(`<rect class="handle v" data-handle="v" x="${X(EH / 2) - 14}" y="${Y(EV) - 5}" width="28" height="10" rx="4"/>`);
    }
    return { svg: out.join(''), s, ox, oy };
  }
  function t_(k) { return t(k); }

  /* ───────── placement helpers: nothing may overlap or leave the shell ───────── */
  const allParts = () => P.comps.concat(P.parked);
  function placeWithOthersFixed(c) { // find a free spot for c only; returns true if placed
    const locks = P.comps.map(o => o.locked);
    P.comps.forEach(o => { if (o !== c) o.locked = true; }); c.locked = false;
    const r = E.arrange(P, {});
    P.comps.forEach((o, i) => o.locked = locks[i]);
    return !r.overflow.includes(c.uid) && E.isValid(P, c);
  }
  function parkOverflow(ids) {
    if (!ids || !ids.length) return 0;
    const out = P.comps.filter(c => ids.includes(c.uid));
    P.comps = P.comps.filter(c => !ids.includes(c.uid));
    P.parked = P.parked.concat(out);
    if (out.some(c => c.uid === UI.sel)) UI.sel = null;
    return out.length;
  }
  // a part that does not fit square to the walls may still fit at an angle (designer's trick for small products)
  function tryDiagonal(c) {
    const I = E.interior(P.env), ext = { x: I.x1 - I.x0, y: I.y1 - I.y0, z: I.z1 - I.z0 }, sz = { x: c.w, y: c.d, z: c.h };
    if (c.rot) E.clearRot(c);
    const la = ['x', 'y', 'z'].sort((a, b) => sz[b] - sz[a])[0];
    for (const q of ['x', 'y', 'z'].filter(k => k !== la)) {
      const rax = ['x', 'y', 'z'].find(k => k !== la && k !== q), L = sz[la], tq = sz[q];
      for (let d = 5; d <= 85; d += 1) {
        const A = d * Math.PI / 180;
        if (L * Math.cos(A) + tq * Math.sin(A) > ext[la] - 0.5 || L * Math.sin(A) + tq * Math.cos(A) > ext[q] - 0.5) continue;
        for (const sg of [1, -1]) {
          const tryc = c; tryc.x = (I.x0 + I.x1 - c.w) / 2; tryc.y = (I.y0 + I.y1 - c.d) / 2; tryc.z = (I.z0 + I.z1 - c.h) / 2;
          P.comps.push(tryc);
          if (E.setAngle(P, tryc, rax, sg * d)) { P.parked = P.parked.filter(x => x !== c); return true; }
          P.comps = P.comps.filter(x => x !== tryc); E.clearRot(tryc);
        }
        break;
      }
    }
    return false;
  }
  function tryPlaceParked() {
    const list = P.parked.slice(); P.parked = [];
    list.forEach(c => { P.comps.push(c); if (!placeWithOthersFixed(c)) { P.comps = P.comps.filter(x => x !== c); P.parked.push(c); } });
  }
  // change the shell; keep it only if every part still fits (rearranging if needed)
  function applyEnvChange(mut, quiet) {
    const snap = JSON.stringify({ env: P.env, comps: P.comps });
    mut(P.env);
    if (P.env.shape === 'cyl') P.env.D = P.env.W;
    if (E.allValid(P)) return true;
    const r = E.arrange(P, {});
    if (!r.overflow.length && E.allValid(P)) { if (!quiet) toast(t('envRearranged')); return true; }
    const o = JSON.parse(snap); P.env = o.env; P.comps = o.comps;
    if (!quiet) toast(t('envBlocked'), 3500);
    return false;
  }
  function applyMinSize() {
    busy(() => {
      pushUndo();
      const q = { usage: P.usage, env: Object.assign({}, P.env, { locked: false }), comps: JSON.parse(JSON.stringify(allParts())) };
      E.autoSize(q, 'compact');
      const keep = P.env.locked;
      P.env = Object.assign(P.env, { W: q.env.W, D: q.env.D, H: q.env.H, locked: keep });
      P.comps = q.comps; P.parked = [];
      parkOverflow(P.comps.filter(c => !E.isValid(P, c)).map(c => c.uid));
      P.minSize = null; P.dimsSet = true;
      $('#minSizeOut').textContent = '';
      syncBriefFields(); renderAll(); toast(t('compactDone'));
    });
  }

  /* ───────── views ───────── */
  const ALL = ['front', 'side', 'top', 'iso'];
  let currentBoxes = [];
  const vlabel = v => t('v' + v[0].toUpperCase() + v.slice(1));
  function buildViewBoxes() {
    const host = $('#views');
    const list = UI.view === 'all' ? ALL : [UI.view];
    if (currentBoxes.join() === list.join()) return;
    currentBoxes = list;
    host.className = 'views ' + (UI.view === 'all' ? 'all' : 'single');
    host.innerHTML = list.map(v => `<div class="vbox ${v === 'iso' ? 'iso' : ''}" data-view="${v}"><span class="vlabel">${esc(vlabel(v))}</span>${v === 'iso' ? '<canvas></canvas>' : '<svg xmlns="http://www.w3.org/2000/svg"></svg>'}</div>`).join('');
    $$('.vbox', host).forEach(b => b.dataset.view === 'iso' ? bind3D(b) : bindOrtho(b));
  }
  function explodeD() { const r = P.shell && P.shell.on && (P.shell.show.explode) ? getShell() : null; if (!r) return null; const Es = P.env[ESZ[r.s]]; return { s: r.s, d: (r.split.baseMin ? 1 : -1) * Math.round(Es * 0.35 + 12) * (r.split.bodies === 3 ? 2 : 1) }; }
  function ensureCam3d(force) {
    const e = P.env, ex = explodeD(), ext = { x: e.W, y: e.D, z: e.H };
    if (ex) ext[ex.s] += Math.abs(ex.d);
    const m = Math.max(ext.x, ext.y, ext.z);
    if (!UI.cam3d || force) { UI.cam3d = { yaw: -1.05, pitch: 0.48, dist: m * 2.6 + 40, tx: e.W / 2, ty: e.D / 2, tz: e.H / 2, fov: 32 }; if (ex) UI.cam3d['t' + ex.s] += ex.d / 2; }
  }
  // many events can ask for a redraw within one frame (mouse moves, wheel): draw once, on the next frame
  function renderViews() { if (UI.rvq) return; UI.rvq = requestAnimationFrame(() => { UI.rvq = 0; renderViewsNow(); }); }
  function renderViewsNow() {
    const t0 = performance.now(); renderViewsInner(); perfTick(performance.now() - t0);
  }
  // a small speed meter (Ctrl+Shift+P): frames per second, drawing time and the graphics card in use - for finding slowness
  const PERF = { on: false, n: 0, t: 0, ms: [], last: performance.now() };
  function perfTick(ms) {
    if (!PERF.on) return; PERF.ms.push(ms); if (PERF.ms.length > 30) PERF.ms.shift(); PERF.n++;
    const now = performance.now(); if (now - PERF.last < 500) return;
    const fps = PERF.n * 1000 / (now - PERF.last); PERF.n = 0; PERF.last = now;
    let el = $('#perfHud'); if (!el) { el = document.createElement('div'); el.id = 'perfHud'; el.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:999;background:#1f3a2b;color:#fff;font:12px/1.5 monospace;padding:8px 10px;border-radius:10px;direction:ltr;max-width:420px'; document.body.appendChild(el); }
    const avg = PERF.ms.reduce((s, v) => s + v, 0) / PERF.ms.length, mx = Math.max(...PERF.ms);
    el.textContent = `fps ${fps.toFixed(0)} | draw avg ${avg.toFixed(1)} ms, max ${mx.toFixed(0)} ms | GPU: ${R3.hwGL() ? 'on' : 'OFF'} (${window.TOCHEN_GPU || '?'}) | tris ${STLD && STLD.tris ? STLD.tris.length / 9 : 0} | dpr ${devicePixelRatio}`;
  }
  document.addEventListener('keydown', e => { if (e.ctrlKey && e.shiftKey && (e.code === 'KeyP')) { e.preventDefault(); PERF.on = !PERF.on; const el = $('#perfHud'); if (el && !PERF.on) el.remove(); if (PERF.on) renderViews(); } });
  function renderViewsInner() {
    primCache = null;
    // a new project starts on an empty stage: nothing is drawn until there is a product
    const empty = !STLD && !P.comps.length;
    document.body.classList.toggle('noprod', empty);
    if (empty) {
      const host = $('#views'); currentBoxes = [];
      if (!host.querySelector('.stage-empty')) host.innerHTML = `<div class="stage-empty"><svg viewBox="0 0 120 90" width="120" height="90"><ellipse cx="60" cy="74" rx="44" ry="9" fill="#ece4d3"/><rect x="38" y="20" width="44" height="44" rx="10" fill="none" stroke="#4a78c2" stroke-width="2.4" stroke-dasharray="5 5"/><path d="M60 34v20M50 44l10-10 10 10" fill="none" stroke="#e06a3e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><b>${T2('המוצר יופיע כאן', 'Your product will appear here')}</b><small>${T2('אפשר לגרור לכאן קובץ STL או 3MF של המוצר, או ללחוץ לבחירת קובץ', 'Drag the product STL or 3MF here, or click to choose a file')}</small><span class="se-btn">${T2('בחירת קובץ', 'Choose a file')}</span></div>`;
      $('#viewHint').textContent = '';
      return;
    }
    if ($('#views .stage-empty')) { $('#views').innerHTML = ''; currentBoxes = []; }
    buildViewBoxes();
    const boxes = $$('#views .vbox');
    const orthos = boxes.filter(b => b.dataset.view !== 'iso');
    let sBase = 1;
    if (orthos.length) { const r = orthos[0].getBoundingClientRect(); sBase = baseScale(orthos.map(b => b.dataset.view), r.width, r.height); }
    boxes.forEach(b => {
      const v = b.dataset.view, r = b.getBoundingClientRect();
      const w = Math.max(50, r.width), h = Math.max(50, r.height);
      $('.vlabel', b).textContent = vlabel(v);
      if (v === 'iso') { draw3DBox(b, w, h); return; }
      const svg = $('svg', b);
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      const res = orthoSVG(v, w, h, sBase, { interactive: true, cam: UI.cam2d[v] });
      svg.innerHTML = res.svg;
      b._g = { s: res.s, ox: res.ox, oy: res.oy, sBase, w, h };
    });
    const vh = $('#viewHint'); vh.textContent = UI.view === 'iso' ? t('hintIso') : t('hintOrtho'); vh.title = t('hintOrtho') + '\n' + t('hintIso');
  }
  // the product's front end (e.g. the air outlet), so the layout notes have a clear direction
  function drawFrontMark(ctx, C, dpr) {
    const Z = UI.stepNow >= 1 ? productZones() : null; if (!Z) return; if (!P.profile || !P.profile.front) return; const FR = FRONT_OF() || { front: { he: 'חזית', en: 'Front' } };
    const pq = FR.port ? portNow() : null;
    if (FR.port) {
      if (!pq) return;
      const s = C.proj(pq), e2 = C.proj({ x: pq.x + pq.nx * 22, y: pq.y + pq.ny * 22, z: pq.z + pq.nz * 22 });
      ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.strokeStyle = '#2a5bd7'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(e2[0], e2[1]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s[0], s[1], 7, 0, 7); ctx.fill(); ctx.fillStyle = '#2a5bd7'; ctx.beginPath(); ctx.arc(s[0], s[1], 4.5, 0, 7); ctx.fill();
      const txt = T2('חיבור לכבל', 'Cable port'); ctx.font = '600 12px Heebo, Arial, sans-serif'; const tw = ctx.measureText(txt).width, tx = e2[0] + (e2[0] < s[0] ? -tw - 6 : 6), ty = e2[1] + 4;
      ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fillRect(tx - 4, ty - 13, tw + 8, 18); ctx.fillStyle = '#2a5bd7'; ctx.fillText(txt, tx, ty);
      ctx.restore(); return;
    }
    const p0 = Object.assign({}, Z.ctr), p1 = Object.assign({}, Z.ctr); p0[Z.ax] = Z.sign > 0 ? Z.hi - (Z.hi - Z.lo) * 0.15 : Z.lo + (Z.hi - Z.lo) * 0.15; p1[Z.ax] = Z.sign > 0 ? Z.hi + 18 : Z.lo - 18;
    const a = C.proj(p0), b = C.proj(p1);
    ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.strokeStyle = '#2a5bd7'; ctx.fillStyle = '#2a5bd7'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]);
    const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
    ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] - 10 * Math.cos(an - 0.45), b[1] - 10 * Math.sin(an - 0.45)); ctx.lineTo(b[0] - 10 * Math.cos(an + 0.45), b[1] - 10 * Math.sin(an + 0.45)); ctx.closePath(); ctx.fill();
    const txt = L2(FR.front); ctx.font = '600 12px Heebo, Arial, sans-serif'; const tw = ctx.measureText(txt).width;
    const tx = b[0] + Math.cos(an) * 10 + (Math.cos(an) < 0 ? -tw : 0), ty = b[1] + Math.sin(an) * 12 + 4;
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(tx - 4, ty - 13, tw + 8, 18); ctx.fillStyle = '#2a5bd7'; ctx.direction = lang === 'he' ? 'rtl' : 'ltr'; ctx.textAlign = 'left'; ctx.direction = 'ltr'; ctx.fillText(txt, tx, ty);
    ctx.restore();
  }
  // a lighter copy of the product mesh for drawing it while it moves: same shape, far fewer triangles
  function spinTris() {
    if (!STLD || !STLD.tris) return null;
    if (STLD._spin && STLD._spin.src === STLD.tris) return STLD._spin.t;
    const n = STLD.tris.length / 9, t = n <= 90000 ? STLD.tris : STL.decimate(STLD.tris, 420, 90000);
    STLD._spin = { src: STLD.tris, t }; return t;
  }
  function liteTris() {
    if (!STLD || !STLD.tris) return null;
    if (STLD._lite && STLD._lite.src === STLD.tris) return STLD._lite.t;
    const n = STLD.tris.length / 9, t = n <= 14000 ? STLD.tris : STL.decimate(STLD.tris, 200, 14000);
    STLD._lite = { src: STLD.tris, t }; return t;
  }
  // the view is moving (turned, zoomed, a part carried) - on a computer without graphics acceleration the picture is drawn
  // lighter while it moves, and in full a moment after it stops
  function isMoving() {
    const now = performance.now(), cam = UI.cam3d, k = cam ? [cam.yaw, cam.pitch, cam.dist, cam.tx, cam.ty, cam.tz].map(v => +v.toFixed(3)).join() : '';
    if (k !== UI.lastCamK || UI.hold) { UI.lastCamK = k; UI.movedAt = now; }
    const mv = now - (UI.movedAt || 0) < 180;
    clearTimeout(UI.settleT); if (mv) UI.settleT = setTimeout(() => renderViews(), 220);
    return mv;
  }
  function draw3DBox(b, w, h) {
    ensureCam3d();
    const cv = $('canvas', b), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const X3 = viewExtras();
    const res = R3.draw3D(cv.getContext('2d'), w, h, P, UI.cam3d, { prims: allPrims(), stl: X3 && X3.glass ? null : stlDisp(), stlFull: STLD && STLD.tris ? STLD.tris : null, stlEdge: STLD && STLD.tris && STLD.tris.length / 9 < 300000 ? STLD.tris : null, stlEdgeLite: liteTris(), stlSpin: UI.show && UI.show.spin ? spinTris() : null, glass: X3 && X3.glass, lines: X3 && X3.lines, noShell: !!(P.shell && P.shell.on), sel: UI.sel, hl: UI.hl.concat(UI.hover ? [UI.hover] : [], UI.multi || []), sevMap: sevMap(), dpr, floorZ: 0, noFloor: !!UI.show, fast: false, still: !UI.show ? !R3.slowMesh(STLD && STLD.tris ? STLD.tris.length / 9 : 0) : !UI.show.spin && (R3.hwGL() || !isMoving()), spin: !!(UI.show && UI.show.spin), moving: !R3.hwGL() && !(UI.show && UI.show.spin) && isMoving() });
    b._3d = { vis: res.vis, C: res.C, w, h };
    b._3d.giz = null;
    if (!UI.show) drawFrontMark(cv.getContext('2d'), res.C, dpr);
    gizBar(b);
  }

  /* ───────── interaction: orthographic views ───────── */
  let drag = null, pendingCycle = null;
  function compUnder(svg, e) {
    const stack = [...new Set(document.elementsFromPoint(e.clientX, e.clientY).map(el => el.closest && el.closest('[data-uid]')).filter(el => el && svg.contains(el)).map(el => el.dataset.uid))];
    return stack;
  }
  /* ── the product's directions, marked by the designer on the product itself ── */
  function dirHTML() {
    const Z = productZones(), FR = FRONT_OF(), pf = P.profile || {}, m = UI.markMode;
    const fname = FR ? L2(FR.front) : T2('החזית', 'the front');
    let frontRow = '';
    if (Z && FR) {
      const ok = !!pf.front;
      frontRow = `<div class="dirq ${ok ? 'ok' : 'low'}">
        <div class="dq-t">${ok ? `✓ <b>${esc(fname[0].toUpperCase() + fname.slice(1))}</b>: ${esc(frontSideText(Z))}<small>${T2('סומן על ידך - מוצג בחץ הכחול בתלת-ממד.', 'Marked by you - shown by the blue arrow in 3D.')}</small>` : `<b>${T2(`איפה ${fname}?`, `Where is ${fname}?`)}</b><small>${T2('יש ללחוץ על הכפתור ואז על המקום הזה במוצר, בתצוגת התלת-ממד.', 'Press the button, then click that spot on the product in the 3D view.')}</small>`}</div>
        <div class="dq-b"><button class="small ${m === 'front' || !ok ? 'primary' : 'ghost'}" data-mark="front">${m === 'front' ? T2('לחצי על המוצר…', 'Click the product…') : ok ? T2('סימון מחדש', 'Mark again') : T2('סימון על המוצר', 'Mark on the product')}</button></div></div>`;
    }
    if (Z && FR && FR.port) {
      const ok = !!portNow();
      frontRow = `<div class="dirq ${ok ? 'ok' : 'low'}">
        <div class="dq-t">${ok ? `✓ <b>${T2('נקודת החיבור לכבל', 'The cable port')}</b>: ${T2('סומנה', 'marked')}<small>${T2('מסומנת בנקודה הכחולה בתלת-ממד. שקע ה-USB-C ימוקם מאחוריה מבפנים, על הכרטיס.', 'Shown by the blue dot in 3D. The USB-C socket goes behind it on the inside, on the board.')}</small>` : `<b>${T2('איפה מתחברים לכבל הטעינה?', 'Where does the charging cable plug in?')}</b><small>${T2('יש ללחוץ על הכפתור ואז על הנקודה המדויקת של פתח השקע במוצר, בתצוגת התלת-ממד.', 'Press the button, then click the exact spot of the socket opening on the product, in the 3D view.')}</small>`}</div>
        <div class="dq-b"><button class="small ${m === 'port' || !ok ? 'primary' : 'ghost'}" data-mark="port">${m === 'port' ? T2('לחצי על הנקודה…', 'Click the spot…') : ok ? T2('סימון מחדש', 'Mark again') : T2('סימון הנקודה', 'Mark the spot')}</button></div></div>`;
    }
    let baseRow = '';
    if (needBase()) {
      const ok = !!(P.stl && P.stl.baseSet);
      baseRow = `<div class="dirq ${ok ? 'ok' : 'low'}"><div class="dq-t">${ok ? `✓ <b>${T2('הבסיס', 'The base')}</b>: ${T2('המוצר עומד על הפאה שבחרת', 'the product stands on the face you chose')}<small>${T2('המוצר סובב כך שהפאה הזו היא הרצפה שלו.', 'The product was turned so this face is its floor.')}</small>` : `<b>${T2('על איזו פאה המוצר עומד?', 'Which face does the product stand on?')}</b><small>${T2('יש ללחוץ על הכפתור ואז על הפאה שהיא הרצפה של המוצר, בתצוגת התלת-ממד.', 'Press the button, then click the face that is the product\'s floor, in the 3D view.')}</small>`}</div>
        <div class="dq-b"><button class="small ${m === 'base' || !ok ? 'primary' : 'ghost'}" data-mark="base">${m === 'base' ? T2('לחצי על הפאה…', 'Click the face…') : ok ? T2('בחירה מחדש', 'Choose again') : T2('בחירת הבסיס', 'Choose the base')}</button></div></div>`;
      if (!ok) frontRow = frontRow.replace(/data-mark="(front|port)"/, 'data-mark="$1" disabled title="' + T2('קודם בוחרים את הבסיס', 'Choose the base first') + '"');
    }
    return `<div class="dirbox"><b>${T2('כיווניות המוצר', 'Product directions')}</b>${baseRow}${frontRow}
      </div>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-front]'); if (!b) return;
    const Z = productZones(); if (!Z) return; P.profile = P.profile || {};
    const v = b.dataset.front;
    if (v === 'yes') { P.profile.front = { ax: Z.ax, sign: Z.sign }; P.profile.flip = false; logEvent('mark', T2('כיוון המוצר אושר', 'The product direction was approved')); }
    else if (v === 'flip') { P.profile.front = { ax: Z.ax, sign: -Z.sign }; P.profile.flip = false; P.flow.autoDone = false; logEvent('mark', T2('כיוון המוצר תוקן לצד השני', 'The product direction was corrected to the other end')); toast(T2('תוקן - החץ הכחול מצביע עכשיו לצד השני', 'Corrected - the blue arrow now points to the other end'), 2200); }
    else if (v === 'undo') { P.profile.front = null; }
    save(); renderProfile(); renderViews(); renderStepFoot();
  });

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-mark]'); if (!b) return;
    UI.markMode = UI.markMode === b.dataset.mark ? null : b.dataset.mark;
    if (UI.markMode && UI.view !== 'iso' && UI.view !== 'all') { UI.view = 'iso'; $$('#viewSeg button').forEach(x => x.classList.toggle('on', x.dataset.v === 'iso')); }
    if (UI.markMode === 'port') toast(T2('לחצי על הנקודה שבה מחברים את כבל הטעינה - פתח השקע במוצר', 'Click the spot where the charging cable plugs in - the socket opening'), 3500);
    else if (UI.markMode === 'base') toast(T2('לחצי על הפאה שהמוצר עומד עליה - הרצפה שלו', 'Click the face the product stands on - its floor'), 3500);
    else if (UI.markMode) toast(UI.markMode === 'front' ? (FRONT_OF() ? T2(`לחצי על ${L2(FRONT_OF().front)} במוצר`, `Click ${L2(FRONT_OF().front)} on the product`) : T2('לחצי על הצד הקדמי של המוצר', 'Click the front side of the product')) : T2('לחצי על החלק העליון של המוצר', 'Click the top of the product'), 3500);
    renderProfile(); renderArrangeBox(); renderSTLInfo(); renderViews();
  });
  const RINV = { x: ([x, y, z]) => [x, z, -y], y: ([x, y, z]) => [-z, y, x], z: ([x, y, z]) => [y, -x, z] };
  const RFWD = { x: ([x, y, z]) => [x, -z, y], y: ([x, y, z]) => [z, y, -x], z: ([x, y, z]) => [-y, x, z] };
  // products that stand on a table: the designer picks the face that is the floor, and the product is turned onto it
  const needBase = () => { const f = P.profile && P.profile.family; return !!(f && KB.FAMILIES[f] && KB.FAMILIES[f].base && STLD); };
  // the face of the product under the mouse: the nearest triangle the view ray meets, and its outward direction
  function productFaceAt3D(C, mx, my) {
    if (!STLD || !STLD.tris) return null;
    const T = STLD.tris, ray = C.ray(mx, my), o = ray.o, d = ray.d; let best = Infinity, n = null;
    for (let i = 0; i < T.length; i += 9) {
      const e1x = T[i + 3] - T[i], e1y = T[i + 4] - T[i + 1], e1z = T[i + 5] - T[i + 2], e2x = T[i + 6] - T[i], e2y = T[i + 7] - T[i + 1], e2z = T[i + 8] - T[i + 2];
      const px = d.y * e2z - d.z * e2y, py = d.z * e2x - d.x * e2z, pz = d.x * e2y - d.y * e2x, det = e1x * px + e1y * py + e1z * pz;
      if (Math.abs(det) < 1e-9) continue; const inv = 1 / det, tx = o.x - T[i], ty = o.y - T[i + 1], tz = o.z - T[i + 2];
      const u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue;
      const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (d.x * qx + d.y * qy + d.z * qz) * inv; if (v < 0 || u + v > 1) continue;
      const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t <= 0 || t >= best) continue;
      best = t; let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x; const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
      if (nx * d.x + ny * d.y + nz * d.z > 0) { nx = -nx; ny = -ny; nz = -nz; }
      n = [nx, ny, nz];
    }
    if (n) n.p = { x: o.x + d.x * best, y: o.y + d.y * best, z: o.z + d.z * best };
    return n;
  }
  // the charging port the designer marked: a point on the outside and the outward direction there (valid while the file keeps its turn)
  const stlSig = () => JSON.stringify(P.stl ? [P.stl.R || 0, P.stl.rx || 0, P.stl.ry || 0, P.stl.rz || 0] : 0);
  // kept as fractions of the product's size, so it stays on the opening when the product is scaled
  const portNow = () => {
    const q = P.profile && P.profile.port; if (!q || q.sig !== stlSig() || !STLD) return null;
    if (q.fx == null) return q;
    return Object.assign({}, q, { x: q.fx * STLD.W, y: q.fy * STLD.D, z: q.fz * STLD.H });
  };
  // the opening under the click: the walls of the hole through the shell (triangles that run along the hole), joined by
  // shared corners so each hole of a grille stays apart. Gives the opening's centre on the outside and its direction.
  function portHole(C, mx, my, hit) {
    const T = STLD.tris, ray = C.ray(mx, my), o = ray.o, d = ray.d, tHit = hit ? Math.hypot(hit.p.x - o.x, hit.p.y - o.y, hit.p.z - o.z) : Infinity;
    const nOf = i => { const e1x = T[i + 3] - T[i], e1y = T[i + 4] - T[i + 1], e1z = T[i + 5] - T[i + 2], e2x = T[i + 6] - T[i], e2y = T[i + 7] - T[i + 1], e2z = T[i + 8] - T[i + 2]; const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x, L = Math.hypot(nx, ny, nz) || 1; return [nx / L, ny / L, nz / L]; };
    const cen = i => [(T[i] + T[i + 3] + T[i + 6]) / 3, (T[i + 1] + T[i + 4] + T[i + 7]) / 3, (T[i + 2] + T[i + 5] + T[i + 8]) / 3];
    const area = i => { const e1x = T[i + 3] - T[i], e1y = T[i + 4] - T[i + 1], e1z = T[i + 5] - T[i + 2], e2x = T[i + 6] - T[i], e2y = T[i + 7] - T[i + 1], e2z = T[i + 8] - T[i + 2]; return Math.hypot(e1y * e2z - e1z * e2y, e1z * e2x - e1x * e2z, e1x * e2y - e1y * e2x) / 2; };
    const rayD = (p) => { const t = (p[0] - o.x) * d.x + (p[1] - o.y) * d.y + (p[2] - o.z) * d.z; return [t, Math.hypot(o.x + d.x * t - p[0], o.y + d.y * t - p[1], o.z + d.z * t - p[2])]; };
    // 1. the surface right around the click (the first skin the ray meets or passes through)
    let s0 = -1, s0t = Infinity;
    for (let i = 0; i < T.length; i += 9) { const [t, dist] = rayD(cen(i)); if (t > 0 && dist < 7 && t < s0t) { s0t = t; s0 = i; } }
    if (s0 < 0) return null;
    // 2. the wall's direction there: the main direction of the nearby skin (area weighted)
    const P0 = cen(s0), near = [];
    for (let i = 0; i < T.length; i += 9) { const c = cen(i); if (Math.abs(c[0] - P0[0]) < 16 && Math.abs(c[1] - P0[1]) < 16 && Math.abs(c[2] - P0[2]) < 16) near.push(i); }
    const Mw = [0, 0, 0, 0, 0, 0, 0, 0, 0]; near.forEach(i => { const n = nOf(i), w = area(i); for (let r = 0; r < 3; r++) for (let s = 0; s < 3; s++) Mw[r * 3 + s] += w * n[r] * n[s]; });
    let fn = [d.x, d.y, d.z]; for (let it = 0; it < 40; it++) { const v2 = [0, 1, 2].map(r => Mw[r * 3] * fn[0] + Mw[r * 3 + 1] * fn[1] + Mw[r * 3 + 2] * fn[2]), L = Math.hypot(...v2) || 1; fn = v2.map(x => x / L); }
    if (fn[0] * d.x + fn[1] * d.y + fn[2] * d.z > 0) fn = fn.map(x => -x);   // toward the viewer = outward
    // 3. the hole: the nearest triangle running along the wall's direction (a hole wall), then all hole-wall triangles joined to it
    let seed = -1, sd = Infinity;
    near.forEach(i => { const n = nOf(i); if (Math.abs(n[0] * fn[0] + n[1] * fn[1] + n[2] * fn[2]) > 0.35) return; const [t, dist] = rayD(cen(i)); if (t <= 0 || dist > 8) return; if (dist < sd) { sd = dist; seed = i; } });
    if (seed < 0) return null;
    const key = (x, y, z) => Math.round(x * 50) + ',' + Math.round(y * 50) + ',' + Math.round(z * 50), byV = new Map(), ref = fn;
    const wallT = near.filter(i => { const n = nOf(i); return Math.abs(n[0] * ref[0] + n[1] * ref[1] + n[2] * ref[2]) < 0.35; });
    wallT.forEach(i => { for (let k = 0; k < 9; k += 3) { const kk = key(T[i + k], T[i + k + 1], T[i + k + 2]); if (!byV.has(kk)) byV.set(kk, []); byV.get(kk).push(i); } });
    const seen = new Set([seed]), q = [seed];
    while (q.length && seen.size < 6000) { const i = q.pop(); for (let k = 0; k < 9; k += 3) (byV.get(key(T[i + k], T[i + k + 1], T[i + k + 2])) || []).forEach(j => { if (!seen.has(j)) { seen.add(j); q.push(j); } }); }
    if (seen.size < 3) return null;
    let cx = 0, cy = 0, cz = 0, nv = 0; seen.forEach(i => { for (let k = 0; k < 9; k += 3) { cx += T[i + k]; cy += T[i + k + 1]; cz += T[i + k + 2]; nv++; } }); cx /= nv; cy /= nv; cz /= nv;
    const v = fn;
    // the outer end of the hole: its walls' farthest reach along the direction
    let top = -Infinity, bot = Infinity; seen.forEach(i => { for (let k = 0; k < 9; k += 3) { const s = (T[i + k] - cx) * v[0] + (T[i + k + 1] - cy) * v[1] + (T[i + k + 2] - cz) * v[2]; top = Math.max(top, s); bot = Math.min(bot, s); } });
    return { n: v, p: { x: cx + v[0] * top, y: cy + v[1] * top, z: cz + v[2] * top }, depth: top - bot, tris: seen.size };
  }
  function applyPort(n) {
    const h = Math.hypot(n[0], n[1]); if (h < 0.15) { toast(T2('זו נקודה על פאה עליונה או תחתונה - יש לבחור נקודה בצד המוצר', 'That point is on a top or bottom face - pick a point on the side of the product'), 2600); return; }
    pushUndo(); UI.markMode = null; P.profile = P.profile || {};
    P.profile.port = { x: n.p.x, y: n.p.y, z: n.p.z, fx: n.p.x / STLD.W, fy: n.p.y / STLD.D, fz: n.p.z / STLD.H, nx: n[0], ny: n[1], nz: n[2], hole: !!n.hole, depth: n.depth || 0, sig: stlSig() };
    const ax = Math.abs(n[0]) >= Math.abs(n[1]) ? 'x' : 'y'; P.profile.front = { ax, sign: (ax === 'x' ? n[0] : n[1]) >= 0 ? 1 : -1 }; P.profile.flip = false; P.flow.autoDone = false;
    logEvent('mark', T2('נקודת החיבור לכבל סומנה', 'The cable port was marked'));
    toast(n.hole ? T2('פתח השקע זוהה ✓ - שקע ה-USB-C ימוקם מולו בדיוק, על הכרטיס', 'The socket opening was found ✓ - the USB-C socket goes right behind it, on the board') : T2('נקודת החיבור לכבל סומנה ✓ - שקע ה-USB-C ימוקם בדיוק מאחוריה, על הכרטיס', 'Cable port marked ✓ - the USB-C socket goes right behind it, on the board'), 3200);
    if (UI.stepNow === 3) setTimeout(() => busy(() => { autoArrange(true); renderAll(); }), 30);
    save(); renderAll(); renderProfile(); renderArrangeBox(); renderStepFoot();
  }
  // turn the product so the chosen face points straight down (it becomes the floor); the free turn adds to the file's turns
  function applyBase(n) {
    UI.markMode = null;
    const t = [0, 0, -1], c = n[0] * t[0] + n[1] * t[1] + n[2] * t[2];
    let R;
    if (c > 0.99999) R = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    else if (c < -0.99999) R = [1, 0, 0, 0, -1, 0, 0, 0, -1];
    else {
      const v = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]], s2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], k = (1 - c) / s2;
      const K = [0, -v[2], v[1], v[2], 0, -v[0], -v[1], v[0], 0], K2 = [0, 0, 0, 0, 0, 0, 0, 0, 0];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let m = 0; m < 3; m++) K2[i * 3 + j] += K[i * 3 + m] * K[m * 3 + j];
      R = [1, 0, 0, 0, 1, 0, 0, 0, 1].map((x, i) => x + K[i] + K2[i] * k);
    }
    const O = P.stl.R || [1, 0, 0, 0, 1, 0, 0, 0, 1], N = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let m = 0; m < 3; m++) N[i * 3 + j] += R[i * 3 + m] * O[m * 3 + j];
    pushUndo();
    P.stl.R = N.map(x => Math.abs(x) < 1e-9 ? 0 : x); P.stl.baseSet = true; if (P.profile) P.profile.front = null; P.flow.autoDone = false;
    applySTL(); ensureCam3d(true);
    logEvent('mark', T2('בסיס המוצר סומן', 'The product base was marked'));
    toast(FRONT_OF() ? T2(`המוצר עומד עכשיו על הפאה שבחרת ✓ - עכשיו מסמנים את ${L2(FRONT_OF().front)}`, `The product now stands on the face you chose ✓ - now mark ${L2(FRONT_OF().front)}`) : T2('המוצר עומד עכשיו על הפאה שבחרת ✓', 'The product now stands on the face you chose ✓'), 3200);
    save(); renderAll(); renderProfile();
  }
  function applyMark(mode, pt) {
    UI.markMode = null;
    if (!pt || !STLD) { renderProfile(); return; }
    const c = { x: P.env.W / 2, y: P.env.D / 2, z: P.env.H / 2 }, d = { x: (pt.x - c.x) / P.env.W, y: (pt.y - c.y) / P.env.D, z: (pt.z - c.z) / P.env.H };
    P.profile = P.profile || {};
    if (mode === 'front') {
      const Zm = productZones();
      const ax = Zm && Zm.handle && FRONT_OF() ? Zm.autoAx : Math.abs(d.x) >= Math.abs(d.y) ? 'x' : 'y';
      P.profile.front = { ax, sign: d[ax] >= 0 ? 1 : -1 }; P.profile.flip = false;
      logEvent('mark', T2('חזית המוצר סומנה', 'The product front was marked'));
      toast(T2('החזית סומנה ✓', 'Front marked ✓'), 1800);
      if (UI.stepNow === 3) setTimeout(() => busy(() => { autoArrange(true); renderAll(); }), 30);
    } else {
      const ax = ['x', 'y', 'z'].reduce((p, k) => Math.abs(d[k]) > Math.abs(d[p]) ? k : p, 'z'), sg = d[ax] >= 0 ? 1 : -1;
      if (ax === 'z' && sg > 0) { P.profile.upMarked = true; toast(T2('החלק העליון כבר למעלה ✓', 'The top is already up ✓'), 1800); }
      else {
        // turn the file so the marked side points up: undo the present turns, then find the turns that send it to +z
        let v = [0, 0, 0]; v['xyz'.indexOf(ax)] = sg;
        for (let k = 0; k < (P.stl.rz || 0); k++) v = RINV.z(v); for (let k = 0; k < (P.stl.ry || 0); k++) v = RINV.y(v); for (let k = 0; k < (P.stl.rx || 0); k++) v = RINV.x(v);
        let best = null;
        for (let rx = 0; rx < 4; rx++) for (let ry = 0; ry < 4; ry++) for (let rz = 0; rz < 4; rz++) { let w = v.slice(); for (let k = 0; k < rx; k++) w = RFWD.x(w); for (let k = 0; k < ry; k++) w = RFWD.y(w); for (let k = 0; k < rz; k++) w = RFWD.z(w); if (Math.abs(w[2] - 1) < 1e-6) { const s = rx + ry + rz; if (!best || s < best.s) best = { rx, ry, rz, s }; } }
        if (best) { pushUndo(); Object.assign(P.stl, { rx: best.rx, ry: best.ry, rz: best.rz }); P.profile.front = null; P.profile.upMarked = true; P.flow.autoDone = false; applySTL(); toast(T2('המוצר סובב כך שהחלק שסימנת למעלה ✓ - כדאי לסמן שוב את החזית', 'The product was turned so the marked side is up ✓ - mark the front again'), 3500); }
      }
      logEvent('mark', T2('החלק העליון של המוצר סומן', 'The product top was marked'));
    }
    save(); renderAll(); renderProfile();
  }
  // the point on the product under the mouse: where the ray enters its inside
  function productPointAt3D(C, mx, my) {
    const ray = C.ray(mx, my), big = Math.max(P.env.W, P.env.D, P.env.H), step = Math.max(0.5, big / 300);
    const len = Math.hypot(ray.o.x - P.env.W / 2, ray.o.y - P.env.D / 2, ray.o.z - P.env.H / 2) + big * 2;
    // the middle of the first stretch inside the product: the part of the product the mouse points at, not its near skin
    let t0 = null, t1 = null;
    for (let tt = 0; tt < len; tt += step) { const x = ray.o.x + ray.d.x * tt, y = ray.o.y + ray.d.y * tt, z = ray.o.z + ray.d.z * tt; if (usableAt(x, y, z)) { if (t0 == null) t0 = tt; t1 = tt; } else if (t0 != null) break; }
    if (t0 == null) return null; const tm = (t0 + t1) / 2;
    return { x: ray.o.x + ray.d.x * tm, y: ray.o.y + ray.d.y * tm, z: ray.o.z + ray.d.z * tm };
  }

  /* ───────── free movement of parts (no axes): click to pick up · click to drop · or press-and-drag ·
     wheel-press on a selected part turns it · on release a part never stays inside another - it jumps to the nearest free spot ───────── */
  const DIRS26 = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) if (i || j || k) { const L = Math.hypot(i, j, k); DIRS26.push([i / L, j / L, k / L]); }
  DIRS26.sort((p, q) => Math.abs(p[2]) - Math.abs(q[2])); // prefer sliding sideways before lifting
  function holdBegin(view, ids, pt, axes) { const H = grpStart(ids); H.view = view; H.pt0 = pt; H.axes = axes; H.cur = { x: 0, y: 0, z: 0 }; return H; }
  function holdClamp(H, dl) {
    const I = E.interior(P.env);
    ['x', 'y', 'z'].forEach(k => {
      let lo = -Infinity, hi = Infinity;
      H.ids.forEach(u => { const c = byId(u), b = H.base[u]; lo = Math.max(lo, I[k + '0'] - b[k]); hi = Math.min(hi, I[k + '1'] - (b[k] + c[SZ[k]])); });
      if (lo <= hi) dl[k] = Math.max(lo, Math.min(hi, dl[k]));
    });
    return dl;
  }
  function holdMove(H, pt) {
    if (!pt) return;
    const dl = { x: 0, y: 0, z: 0 }; H.axes.forEach(k => { dl[k] = pt[k] - H.pt0[k]; });
    holdClamp(H, dl);
    H.ids.forEach(u => { const c = byId(u), b = H.base[u]; c.x = Math.round((b.x + dl.x) * 2) / 2; c.y = Math.round((b.y + dl.y) * 2) / 2; c.z = Math.round((b.z + dl.z) * 2) / 2; });
    H.cur = dl; if (Math.abs(dl.x) + Math.abs(dl.y) + Math.abs(dl.z) > 0.5) H.moved = true;
    UI.overlap = new Set(H.ids.filter(u => !E.isValid(P, byId(u))));
    liveUpdate();
  }
  // where the parts land: right here if free (and within the rules), otherwise the nearest free spot
  // why the parts cannot stay where they were dropped: another part, the product's wall, or a design rule
  function dropReason(H) {
    for (const u of H.ids) {
      const c = byId(u);
      const hit = P.comps.find(o => !H.ids.includes(o.uid) && c.x < o.x + o.w - 0.3 && o.x < c.x + c.w - 0.3 && c.y < o.y + o.d - 0.3 && o.y < c.y + c.d - 0.3 && c.z < o.z + o.h - 0.3 && o.z < c.z + c.h - 0.3);
      if (hit) return { type: 'part', c, o: hit };
      if (!E.isValid(P, c)) return { type: 'wall', c };
    }
    if (H.ruleBlocked) return { type: 'rule', v: H.ruleBlocked, c: byId(H.ruleBlocked.uids.find(u => H.ids.includes(u)) || H.ids[0]) };
    return null;
  }
  function holdDrop(H) {
    UI.overlap = null;
    const cur = Object.assign({ x: 0, y: 0, z: 0 }, H.cur);
    H.ruleBlocked = null;
    if (grpTry(H, cur) && grpRules(H)) return 'ok';
    grpTry(H, cur); H.why = dropReason(H);
    for (const [rules, R] of [[true, 40], [false, 160]]) for (let r = 1.5; r <= R; r += r < 15 ? 1.5 : 3) for (const d of DIRS26) {
      const dl = { x: cur.x + d[0] * r, y: cur.y + d[1] * r, z: cur.z + d[2] * r };
      if (grpTry(H, dl) && (!rules || grpRules(H))) return rules ? 'snap' : 'snapRule';
    }
    grpTry(H, { x: 0, y: 0, z: 0 }); return 'back';
  }
  function holdFinish(H, res) {
    UI.hold = null; UI.overlap = null;
    const names = H.ids.map(u => nm(byId(u))).join(', ');
    if (res !== 'ok') explainDrop(H.why, res);
    { const V = violations().filter(v => v.uids.some(u => H.ids.includes(u))); V.forEach(v => logEvent('rule', `${ruleLabel(v.r)} - ${L2(v.r.why)}`)); }
    if (H.moved || res !== 'ok') { P.flow.arrangeOk = false; H.ids.forEach(u => { const c = byId(u); if (c) { c.reasons = null; c.byHand = true; } }); logEvent('move', T2(`${names} הוזז ידנית`, `${names} moved by hand`)); }
    else cancelUndo();
    renderAll();
    if (H.moved || res !== 'ok') { const ids = H.ids.slice(); setTimeout(() => tellNotes(ids), res !== 'ok' ? 900 : 250); }
  }
  // the assistant says why a part could not stay where it was put, in one plain sentence
  function explainDrop(w, res) {
    const then = res === 'back' ? T2(' לכן הוא חזר למקומו.', ' So it went back to its place.') : T2(' לכן הוא הועבר למקום הפנוי הקרוב.', ' So it moved to the nearest free spot.');
    let s;
    if (!w) s = T2('הרכיב לא יכול לעמוד במקום הזה.', 'The part cannot stay there.');
    else if (w.type === 'part') s = T2(`${nm(w.c)} לא יכול לזוז לשם - ${nm(w.o)} כבר תופס את המקום, ושני רכיבים לא יכולים לחפוף.`, `${nm(w.c)} cannot go there - ${nm(w.o)} already takes that space, and two parts cannot overlap.`);
    else if (w.type === 'wall') s = T2(`${nm(w.c)} לא יכול לזוז לשם - הוא חורג מהחלל הפנימי של המוצר אל תוך הדופן.`, `${nm(w.c)} cannot go there - it would cut through the product's wall.`);
    else { const v = w.v; s = T2(`${nm(w.c)} לא יכול לזוז לשם - ${ruleLabel(v.r)}: ${L2(v.r.why)}`, `${nm(w.c)} cannot go there - ${ruleLabel(v.r)}: ${L2(v.r.why)}`); }
    post(s + then, w && w.type === 'rule' ? 'block' : 'warn');
  }
  function holdCancel() { const H = UI.hold; if (!H) return; grpTry(H, { x: 0, y: 0, z: 0 }); UI.hold = null; UI.overlap = null; cancelUndo(); renderAll(); }
  // the point under the mouse on a plane that faces the camera and passes through P0
  function planeHit(C, mx, my, P0) {
    const ray = C.ray(mx, my), f = C.f, den = ray.d.x * f.x + ray.d.y * f.y + ray.d.z * f.z; if (Math.abs(den) < 1e-6) return null;
    const t = ((P0.x - ray.o.x) * f.x + (P0.y - ray.o.y) * f.y + (P0.z - ray.o.z) * f.z) / den;
    return { x: ray.o.x + ray.d.x * t, y: ray.o.y + ray.d.y * t, z: ray.o.z + ray.d.z * t };
  }
  const selCenter = ids => { const lo = k => Math.min(...ids.map(u => byId(u)[k])), hi = k => Math.max(...ids.map(u => byId(u)[k] + byId(u)[SZ[k]])); return { x: (lo('x') + hi('x')) / 2, y: (lo('y') + hi('y')) / 2, z: (lo('z') + hi('z')) / 2 }; };
  // turning with the wheel pressed: left-right turns around the vertical axis (5° steps), up-down tips it over in 90° steps
  function rotBegin(ids) { const st = {}; ids.forEach(u => { st[u] = snapC(byId(u)); }); return { ids, st }; }
  function rotApply(R, dxp, dyp) {
    const deg = Math.round(dxp * 0.6 / 5) * 5, k = Math.round(deg / 90), rem = deg - k * 90, kv = Math.round(dyp / 70);
    R.ids.forEach(u => {
      const c = byId(u); Object.assign(c, JSON.parse(JSON.stringify(R.st[u]))); if (c.rot) E.clearRot(c);
      for (let i = 0; i < ((k % 4) + 4) % 4; i++) E.rotate(c, 'z');
      for (let i = 0; i < ((kv % 4) + 4) % 4; i++) E.rotate(c, 'x');
      if (Math.abs(rem) >= 5) { const keep = snapC(c); if (!E.setAngle(P, c, 'z', rem)) Object.assign(c, keep); }
    });
    R.label = `↻ ${deg}°${kv ? ` · ${kv * 90}°` : ''}`; R.moved = R.moved || deg !== 0 || kv !== 0; if (R.label !== R.shown) { R.shown = R.label; toast(R.label, 900); }
    UI.overlap = new Set(R.ids.filter(u => !E.isValid(P, byId(u))));
    liveUpdate();
  }
  function rotFinish(R) {
    UI.overlap = null;
    if (!R.moved) { cancelUndo(); renderAll(); return; }
    R.ids.forEach(u => { byId(u).byHand = true; });
    const H = grpStart(R.ids); H.cur = { x: 0, y: 0, z: 0 }; H.v0 = hardKeys();
    const res = holdDrop(H); H.moved = true; if (res !== 'ok' && H.why) H.why.rot = true; holdFinish(H, res === 'back' ? (R.ids.forEach(u => Object.assign(byId(u), JSON.parse(JSON.stringify(R.st[u])))), 'back') : res);
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && UI.hold) { e.stopImmediatePropagation(); holdCancel(); } }, true);

  function bindOrtho(box) {
    const svg = $('svg', box), view = box.dataset.view;
    svg.addEventListener('contextmenu', e => e.preventDefault());
    svg.addEventListener('pointerdown', e => {
      const G = box._g; if (!G) return;
      if (e.button === 1) e.preventDefault();
      if (UI.pinFor && e.button === 0) {
        const rc = svg.getBoundingClientRect(), hh = (e.clientX - rc.left - G.ox) / G.s, vv = (G.oy - (e.clientY - rc.top)) / G.s;
        const c = allParts().find(q => q.uid === UI.pinFor); UI.pinFor = null;
        if (c) {
          pushUndo(); c.anchor = { view, h: hh, v: vv };
          if (!P.comps.includes(c)) { P.parked = P.parked.filter(q => q !== c); P.comps.push(c); }
          const others = P.comps.filter(q => q !== c), ok = placeAnchored(c);
          if (!ok) { if (!placeWithOthersFixed(c)) parkOverflow([c.uid]); toast(T2('אין מקום בדיוק שם - מיקמתי הכי קרוב שאפשר', 'No room exactly there - placed as close as possible'), 3500); }
          UI.sel = c.uid; P.flow.arrangeOk = false; invalidateReview(); renderAll();
        }
        return;
      }
      const start = { sx: e.clientX, sy: e.clientY, view, moved: false, t0: Date.now() };
      const rc0 = svg.getBoundingClientRect(), V0 = VIEW[view], vpt = ev => { const q = {}; q[V0.h] = (ev.clientX - rc0.left - G.ox) / G.s; q[V0.v] = (G.oy - (ev.clientY - rc0.top)) / G.s; return q; };
      if (UI.hold && UI.hold.view === view) {
        if (e.button === 0) { const H = UI.hold; holdMove(H, vpt(e)); holdFinish(H, holdDrop(H)); }
        else if (e.button === 2) holdCancel();
        return;
      }
      if (UI.markMode && e.button === 0) { const q = vpt(e), pt = { x: P.env.W / 2, y: P.env.D / 2, z: P.env.H / 2 }; pt[V0.h] = q[V0.h]; pt[V0.v] = q[V0.v]; applyMark(UI.markMode, pt); return; }
      const stack0 = compUnder(svg, e);
      if (e.button === 1 && selIds().length && (!stack0.length || stack0.some(isSel))) { pushUndo(); drag = Object.assign(start, { type: 'rot', R: rotBegin(selIds()) }); }
      else if (e.button === 1 || e.button === 2) {
        drag = Object.assign(start, { type: 'pan', cam: Object.assign({}, UI.cam2d[view]) });
      } else if (e.button === 0) {
        const hEl = e.target.closest('[data-handle]');
        const stack = stack0;
        if (hEl && !P.env.locked) {
          pushUndo();
          const V = VIEW[view], axis = hEl.dataset.handle === 'h' ? V.h : V.v;
          drag = Object.assign(start, { type: 'handle', axis, startSize: P.env[ESZ[axis]], s: G.s, dirH: hEl.dataset.handle === 'h' });
        } else if (stack.length) {
          let uid = stack.includes(UI.sel) ? UI.sel : stack[0];
          if (e.ctrlKey || e.metaKey || (e.shiftKey && !isSel(uid))) { toggleSel(uid); renderAll(); return; }
          if (!isSel(uid)) selectPart(uid); else UI.sel = uid;
          const c = byId(uid);
          if (c && !c.locked) { pushUndo(); drag = Object.assign(start, { type: 'press', uid, p0: vpt(e), vpt, shift: e.shiftKey }); }
          showTab('part');
        } else {
          drag = Object.assign(start, { type: 'pan', cam: Object.assign({}, UI.cam2d[view]), clickEmpty: true });
        }
      }
      if (drag) { svg.setPointerCapture(e.pointerId); if (drag.type === 'pan') box.classList.add('pan'); }
      renderAll(true);
    });
    svg.addEventListener('pointermove', e => {
      { const G = box._g; if (G) { const rc = svg.getBoundingClientRect(); UI.mouseAt = { view, h: (e.clientX - rc.left - G.ox) / G.s, v: (G.oy - (e.clientY - rc.top)) / G.s }; if (UI.hold && UI.hold.view === view && !drag) { const V = VIEW[view], q = {}; q[V.h] = UI.mouseAt.h; q[V.v] = UI.mouseAt.v; holdMove(UI.hold, q); return; } } }
      if (!drag) {
        const stack = compUnder(svg, e); const u = stack[0] || null;
        if (u !== UI.hover) { UI.hover = u; renderViews(); renderBOM(); }
        return;
      }
      if (drag.view !== view) return;
      const dxp = e.clientX - drag.sx, dyp = e.clientY - drag.sy;
      if (Math.abs(dxp) + Math.abs(dyp) > 2) drag.moved = true;
      if (drag.type === 'pan') { UI.cam2d[view].px = drag.cam.px + dxp; UI.cam2d[view].py = drag.cam.py + dyp; renderViews(); return; }
      if (drag.type === 'rot') { rotApply(drag.R, dxp, dyp); return; }
      if (drag.type === 'press' && Math.abs(dxp) + Math.abs(dyp) > 4) { const V = VIEW[view]; drag.type = 'move'; drag.H = holdBegin(view, selIds(), drag.p0, [V.h, V.v]); }
      if (drag.type === 'move') { holdMove(drag.H, drag.vpt(e)); return; }
      const s = drag.s, dH = dxp / s, dV = -dyp / s;
      if (drag.type === 'grp2') {
        const V = VIEW[view], w = { x: 0, y: 0, z: 0 }; w[V.h] = Math.round(dH); w[V.v] = Math.round(dV);
        grpMove(drag, w); if (!(drag.ruleBlocked && drag.blocked)) drag.ruleBlocked = null;
      } else if (drag.type === 'comp') {
        const V = VIEW[view], c = P.comps.find(x => x.uid === drag.uid), st = drag.startPos[c.uid];
        const target = { x: c.x, y: c.y, z: c.z };
        target[V.h] = Math.round(st[V.h] + dH); target[V.v] = Math.round(st[V.v] + dV);
        E.constrainedMove(P, c, [V.h, V.v], target);
        drag.blocked = Math.abs(c[V.h] - target[V.h]) + Math.abs(c[V.v] - target[V.v]) > 3;
        ruleGuard(drag, c);
        UI.snaps = E.snapContact(P, c, [V.h, V.v], Math.max(2.5, 9 / s));
      } else if (drag.type === 'handle') {
        const v = Math.max(8, Math.round(drag.startSize + (drag.dirH ? dH : dV)));
        const prev = P.env[ESZ[drag.axis]];
        P.env[ESZ[drag.axis]] = v;
        if (P.env.shape === 'cyl' && drag.axis !== 'z') P.env.W = P.env.D = v;
        if (!E.allValid(P)) { P.env[ESZ[drag.axis]] = prev; if (P.env.shape === 'cyl' && drag.axis !== 'z') P.env.W = P.env.D = prev; drag.blocked = true; }
        P.dimsSet = true;
      }
      liveUpdate();
    });
    const end = e => {
      if (!drag) return;
      box.classList.remove('pan');
      try { svg.releasePointerCapture(e.pointerId); } catch (er) {}
      const d = drag; drag = null;
      if (d.type === 'pan') { if (!d.moved && d.clickEmpty) { clearSel(); renderAll(); } return; }
      if (d.type === 'rot') { rotFinish(d.R); return; }
      if (d.type === 'move') { holdFinish(d.H, holdDrop(d.H)); return; }
      if (d.type === 'press') {
        if (d.shift) { cancelUndo(); toggleSel(d.uid); renderAll(); return; }
        if (Date.now() - d.t0 < 450) { const V = VIEW[view]; UI.hold = holdBegin(view, selIds(), d.vpt(e), [V.h, V.v]); UI.hold.mode = 'carry'; toast(T2('הרכיב בתנועה - לחיצה במקום הרצוי משחררת אותו · Esc לביטול', 'Part picked up - click where it should go · Esc cancels'), 2600); renderAll(true); return; }
        cancelUndo(); renderAll(); return;
      }
      if (!d.moved) {
        cancelUndo();
        if (d.type === 'comp' && pendingCycle) {
          const i = pendingCycle.indexOf(d.uid); UI.sel = pendingCycle[(i + 1) % pendingCycle.length];
          toast(t('cycled') + nm(P.comps.find(c => c.uid === UI.sel)), 1500);
        }
      } else if (d.type === 'comp' && $('#tHug').checked) E.fitEnvelope(P);
      if (d.type === 'handle') { syncBriefFields(); if (d.blocked) toast(t('envBlocked'), 3000); }
      if (d.ruleBlocked) blockNote(d.ruleBlocked, P.comps.find(c => c.uid === d.uid));
      else if (d.type === 'comp' && d.blocked) toast(t('blocked'), 2200);
      if (d.type === 'comp' && d.moved) { const c = P.comps.find(q => q.uid === d.uid); if (c) c.reasons = null; }
      UI.snaps = null;
      pendingCycle = null;
      renderAll();
    };
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);
    svg.addEventListener('pointerleave', () => { if (!drag && UI.hover) { UI.hover = null; renderViews(); renderBOM(); } });
    svg.addEventListener('wheel', e => {
      e.preventDefault();
      const G = box._g; if (!G) return;
      const r = svg.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
      const cam = UI.cam2d[view], V = VIEW[view];
      const f = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      const nz = Math.max(0.25, Math.min(12, cam.z * f));
      const s0 = G.sBase * cam.z, s1 = G.sBase * nz;
      const EH = P.env[ESZ[V.h]], EV = P.env[ESZ[V.v]];
      const mH = (mx - G.ox) / s0, mV = (G.oy - my) / s0;
      cam.px = (mx - mH * s1) - (G.w - EH * s1) / 2;
      cam.py = (my + mV * s1) - (G.h + EV * s1) / 2;
      cam.z = nz;
      renderViews();
    }, { passive: false });
  }

  /* ───────── 3D handles on the selected part: arrows move it along X / Y / Z, rings turn it around them ───────── */
  const GZ = { x: '#d7263d', y: '#2f9e6b', z: '#2a5bd7' };
  function drawGizmo(ctx, C, dpr) {
    const c = P.comps.find(q => q.uid === UI.sel); if (!c || c.locked) return null;
    const ctr = { x: c.x + c.w / 2, y: c.y + c.d / 2, z: c.z + c.h / 2 }, o = C.proj(ctr);
    ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const out = { o, arrows: [], rings: [], ctr };
    ['x', 'y', 'z'].forEach(a => {
      const p = Object.assign({}, ctr); p[a] += 10; const q = C.proj(p);
      let dx = q[0] - o[0], dy = q[1] - o[1]; const L = Math.hypot(dx, dy) || 1, k = 62 / L;
      const tip = [o[0] + dx * k, o[1] + dy * k], mmPerPx = 10 / L;
      // ring: a circle around the axis, about 46 px on screen
      const e1 = { x: 0, y: 0, z: 0 }, e2 = { x: 0, y: 0, z: 0 }, [b1, b2] = { x: ['y', 'z'], y: ['x', 'z'], z: ['x', 'y'] }[a];
      e1[b1] = 1; e2[b2] = 1;
      const Rw = 46 * mmPerPx * 0.9, ring = [];
      for (let i = 0; i <= 40; i++) { const t2 = i / 40 * Math.PI * 2, pp = { x: ctr.x + (e1.x * Math.cos(t2) + e2.x * Math.sin(t2)) * Rw, y: ctr.y + (e1.y * Math.cos(t2) + e2.y * Math.sin(t2)) * Rw, z: ctr.z + (e1.z * Math.cos(t2) + e2.z * Math.sin(t2)) * Rw }; ring.push(C.proj(pp)); }
      const act = UI.gizAct && UI.gizAct.a === a;
      ctx.globalAlpha = act ? 1 : 0.75; ctx.strokeStyle = GZ[a]; ctx.lineWidth = act && UI.gizAct.kind === 'rot' ? 3.2 : 1.8;
      ctx.beginPath(); ring.forEach((pt, i) => i ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1])); ctx.stroke();
      ctx.globalAlpha = 1; ctx.lineWidth = act && UI.gizAct.kind === 'move' ? 4 : 2.6;
      ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
      const ux = dx / L, uy = dy / L; ctx.fillStyle = GZ[a]; ctx.beginPath(); ctx.moveTo(tip[0] + ux * 11, tip[1] + uy * 11); ctx.lineTo(tip[0] - uy * 6, tip[1] + ux * 6); ctx.lineTo(tip[0] + uy * 6, tip[1] - ux * 6); ctx.closePath(); ctx.fill();
      ctx.font = '700 11px sans-serif'; ctx.fillText(a.toUpperCase(), tip[0] + ux * 16 - 3, tip[1] + uy * 16 + 4);
      out.arrows.push({ a, p0: o, p1: tip, dir: [ux, uy], mmpp: mmPerPx });
      out.rings.push({ a, pts: ring });
    });
    ctx.beginPath(); ctx.arc(o[0], o[1], 4, 0, Math.PI * 2); ctx.fillStyle = '#26251f'; ctx.fill();
    if (UI.gizAct && UI.gizAct.label) { ctx.font = '600 12px sans-serif'; const tw = ctx.measureText(UI.gizAct.label).width + 14; ctx.fillStyle = 'rgba(38,37,31,.88)'; ctx.fillRect(o[0] + 14, o[1] - 34, tw, 22); ctx.fillStyle = '#fff'; ctx.fillText(UI.gizAct.label, o[0] + 21, o[1] - 19); }
    ctx.restore();
    return out;
  }
  function gizHit(G, mx, my) {
    if (!G) return null;
    const segD = (p, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], l2 = vx * vx + vy * vy || 1; let t2 = ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / l2; t2 = Math.max(0, Math.min(1, t2)); return Math.hypot(p[0] - a[0] - vx * t2, p[1] - a[1] - vy * t2); };
    let best = null;
    G.arrows.forEach(A => { const d = segD([mx, my], [A.p0[0] + A.dir[0] * 10, A.p0[1] + A.dir[1] * 10], [A.p1[0] + A.dir[0] * 11, A.p1[1] + A.dir[1] * 11]); if (d < 8 && (!best || d < best.d)) best = { kind: 'move', a: A.a, d, A }; });
    G.rings.forEach(Rg => { for (let i = 1; i < Rg.pts.length; i++) { const d = segD([mx, my], Rg.pts[i - 1], Rg.pts[i]); if (d < 6 && (!best || d < best.d - 1)) best = { kind: 'rot', a: Rg.a, d }; } });
    return best;
  }
  // a small bar over the 3D view for the selected part: quarter turns and a reminder of the handles
  // the part is moved and turned only with its handles (arrows and rings)
  function gizBar(b) { const el = b.querySelector('.giztb'); if (el) el.remove(); }

  // after a turn the part may touch a wall or a neighbour: find the nearest free spot close by
  function nudgeValid(c, maxR) {
    if (E.isValid(P, c)) return true;
    const o = { x: c.x, y: c.y, z: c.z }, cand = [];
    for (let dx = -maxR; dx <= maxR; dx += 1) for (let dy = -maxR; dy <= maxR; dy += 1) for (let dz = -maxR; dz <= maxR; dz += 3) { const d = Math.abs(dx) + Math.abs(dy) + Math.abs(dz); if (d && d <= maxR * 1.5) cand.push([d, dx, dy, dz]); }
    cand.sort((a, b) => a[0] - b[0]);
    for (const [, dx, dy, dz] of cand) { c.x = o.x + dx; c.y = o.y + dy; c.z = o.z + dz; if (E.isValid(P, c)) return true; }
    Object.assign(c, o); return false;
  }
  const snapC = c => JSON.parse(JSON.stringify({ x: c.x, y: c.y, z: c.z, w: c.w, d: c.d, h: c.h, perm: c.perm, out: c.out, rot: c.rot || null }));

  /* ───────── editing: multi-select, groups, clipboard, moving several parts together ───────── */
  const byId = u => P.comps.find(c => c.uid === u);
  const newUid = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  function selIds() { const out = []; [UI.sel].concat(UI.multi || []).forEach(u => { if (u && byId(u) && !out.includes(u)) out.push(u); }); return out; }
  const isSel = u => selIds().includes(u);
  const groupOf = c => c && c.grp ? P.comps.filter(q => q.grp === c.grp).map(q => q.uid) : (c ? [c.uid] : []);
  function selectPart(uid) { const c = byId(uid); const g = groupOf(c); UI.sel = uid; UI.multi = g.filter(u => u !== uid); UI.hl = []; }
  function toggleSel(uid) {
    const c = byId(uid), g = groupOf(c), cur = selIds();
    if (cur.includes(uid)) { const rest = cur.filter(u => !g.includes(u)); UI.sel = rest[0] || null; UI.multi = rest.slice(1); }
    else { const all = cur.concat(g.filter(u => !cur.includes(u))); UI.sel = uid; UI.multi = all.filter(u => u !== uid); }
    UI.hl = [];
  }
  function clearSel() { UI.sel = null; UI.multi = []; UI.hl = []; }
  const hardKeys = () => new Set(violations().filter(v => v.r.hard).map(vKey));
  function grpStart(ids) { const base = {}; ids.forEach(u => { const c = byId(u); base[u] = { x: c.x, y: c.y, z: c.z }; }); return { ids, base, last: { x: 0, y: 0, z: 0 }, v0: hardKeys() }; }
  function grpTry(d, dl) { d.ids.forEach(u => { const c = byId(u), b = d.base[u]; c.x = Math.round((b.x + dl.x) * 2) / 2; c.y = Math.round((b.y + dl.y) * 2) / 2; c.z = Math.round((b.z + dl.z) * 2) / 2; }); return d.ids.every(u => E.isValid(P, byId(u))); }
  function grpRules(d) { const bad = violations().filter(v => v.r.hard && !d.v0.has(vKey(v))); if (bad.length) { d.ruleBlocked = bad[0]; return false; } return true; }
  // move several parts by one shared step; slide along walls; stop at the last spot where nothing overlaps or breaks a rule
  function grpMove(d, want) {
    const L = d.last, ok = dl => grpTry(d, dl) && grpRules(d);
    const cands = [want, { x: want.x, y: L.y, z: L.z }, { x: L.x, y: want.y, z: L.z }, { x: L.x, y: L.y, z: want.z }];
    for (let i = 0; i < cands.length; i++) if (ok(cands[i])) { d.last = cands[i]; d.blocked = i > 0; return; }
    let lo = 0, hi = 1; const lerp = t => ({ x: L.x + (want.x - L.x) * t, y: L.y + (want.y - L.y) * t, z: L.z + (want.z - L.z) * t });
    for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (ok(lerp(m))) lo = m; else hi = m; }
    const fin = lerp(lo); if (ok(fin)) d.last = fin; else grpTry(d, L);
    d.blocked = true;
  }
  // where the mouse points: in 3D on a level plane through z0; in a flat view, the view's two axes
  function mousePoint(z0) {
    const M = UI.mouseAt; if (!M) return null;
    if (M.view === 'iso') {
      const box = $$('#views .vbox').find(b => b.dataset.view === 'iso'); if (!box || !box._3d) return null;
      const ray = box._3d.C.ray(M.mx, M.my);
      // walk along the ray: the point under the mouse is the middle of the first stretch inside the product
      const I = E.interior(P.env), big = Math.max(P.env.W, P.env.D, P.env.H), step = Math.max(0.5, big / 300);
      let t0 = null, t1 = null; const len = Math.hypot(ray.o.x - P.env.W / 2, ray.o.y - P.env.D / 2, ray.o.z - P.env.H / 2) + big * 2;
      for (let tt = 0; tt < len; tt += step) {
        const x = ray.o.x + ray.d.x * tt, y = ray.o.y + ray.d.y * tt, z = ray.o.z + ray.d.z * tt;
        const inside = STLD ? usableAt(x, y, z) : (x > I.x0 && x < I.x1 && y > I.y0 && y < I.y1 && z > I.z0 && z < I.z1);
        if (inside) { if (t0 == null) t0 = tt; t1 = tt; } else if (t0 != null) break;
      }
      if (t0 != null) { const tm = (t0 + t1) / 2; return { x: ray.o.x + ray.d.x * tm, y: ray.o.y + ray.d.y * tm, z: ray.o.z + ray.d.z * tm, axes: ['x', 'y', 'z'] }; }
      if (Math.abs(ray.d.z) < 1e-4) return null;
      const tt = (z0 - ray.o.z) / ray.d.z; if (tt <= 0) return null;
      return { x: ray.o.x + ray.d.x * tt, y: ray.o.y + ray.d.y * tt, axes: ['x', 'y'] };
    }
    const V = VIEW[M.view]; if (!V) return null; const p = { axes: [V.h, V.v] }; p[V.h] = M.h; p[V.v] = M.v; return p;
  }
  let CLIP = null;
  function copySel(silent) {
    const ids = selIds(); if (!ids.length) { if (!silent) toast(T2('יש לבחור רכיב', 'Select a part first'), 1800); return false; }
    CLIP = ids.map(u => JSON.parse(JSON.stringify(byId(u))));
    if (!silent) toast(T2(ids.length > 1 ? `הועתקו ${ids.length} רכיבים` : 'הרכיב הועתק', ids.length > 1 ? `${ids.length} parts copied` : 'Part copied'), 1600);
    return true;
  }
  function deleteSel() {
    const ids = selIds(); if (!ids.length) return;
    pushUndo(); P.comps = P.comps.filter(c => !ids.includes(c.uid)); clearSel(); P.flow.arrangeOk = false; renderAll();
    toast(T2(ids.length > 1 ? `נמחקו ${ids.length} רכיבים` : 'הרכיב נמחק', ids.length > 1 ? `${ids.length} parts deleted` : 'Part deleted'), 1600);
  }
  function cutSel() { if (!copySel(true)) { toast(T2('יש לבחור רכיב', 'Select a part first'), 1800); return; } const n = CLIP.length; const ids = selIds(); pushUndo(); P.comps = P.comps.filter(c => !ids.includes(c.uid)); clearSel(); P.flow.arrangeOk = false; UI.clipCut = true; renderAll(); toast(T2(n > 1 ? `${n} רכיבים נגזרו - Ctrl+V מדביק אותם במיקום העכבר` : 'הרכיב נגזר - Ctrl+V מדביק אותו במיקום העכבר', n > 1 ? `${n} parts cut - Ctrl+V pastes them at the mouse` : 'Part cut - Ctrl+V pastes it at the mouse'), 2600); }
  function copyName(c, k) {
    const b = String(c[k] || '').replace(/ \d+$/, ''), used = allParts().map(q => String(q[k] || '')).filter(n => n === b || new RegExp('^' + b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' \\d+$').test(n));
    let n = 2; while (used.includes(b + ' ' + n)) n++; return b + ' ' + n;
  }
  // paste: at the mouse ('mouse'), or right beside the originals ('beside'); the nearest free spot that keeps the rules
  function pasteClip(mode) {
    if (!CLIP || !CLIP.length) { toast(T2('אין רכיבים בלוח - Ctrl+C להעתקה', 'Nothing to paste - Ctrl+C copies'), 1800); return; }
    pushUndo();
    const gmap = {}, keepNames = UI.clipCut;
    const news = CLIP.map(o => { const c = JSON.parse(JSON.stringify(o)); c.uid = newUid(); if (o.grp) c.grp = gmap[o.grp] || (gmap[o.grp] = 'g' + newUid()); if (!keepNames) { c.he = copyName(o, 'he'); c.en = copyName(o, 'en'); } c.reasons = null; c.anchor = null; c.planWhy = null; c.color = null; c.byHand = true; return c; });
    UI.clipCut = false;
    const lo = k => Math.min(...news.map(c => c[k])), hi = k => Math.max(...news.map(c => c[k] + c[SZ[k]]));
    const cen = { x: (lo('x') + hi('x')) / 2, y: (lo('y') + hi('y')) / 2, z: (lo('z') + hi('z')) / 2 };
    let want = { x: 0, y: 0, z: 0 }, plane = ['x', 'y'];
    const mp = mode === 'mouse' ? mousePoint(cen.z) : null;
    if (mp) { mp.axes.forEach(k => { want[k] = mp[k] - cen[k]; }); plane = mp.axes.length === 3 ? ['x', 'y'] : mp.axes; }
    else want.x = hi('x') - lo('x') + 4;
    P.comps.push(...news);
    const d = grpStart(news.map(c => c.uid)); d.v0 = hardKeys();
    const third = ['x', 'y', 'z'].find(k => !plane.includes(k));
    let found = null;
    const tryAt = (dl, rules) => grpTry(d, dl) && (!rules || grpRules(d));
    for (const [rules, R] of [[true, 12], [false, 120]]) {
      if (tryAt(want, rules)) { found = want; break; }
      outer: for (let r = 1.5; r <= R; r += r < 12 ? 1.5 : 3) for (let k = 0; k < 16; k++) for (const dz of [0, -r, r]) {
        const a = k / 16 * Math.PI * 2, dl = Object.assign({}, want); dl[plane[0]] += r * Math.cos(a); dl[plane[1]] += r * Math.sin(a); dl[third] += dz;
        if (tryAt(dl, rules)) { found = dl; break outer; }
      }
      if (found) break;
    }
    if (!found) {
      grpTry(d, { x: 0, y: 0, z: 0 });
      news.forEach(c => { if (!placeWithOthersFixed(c)) parkOverflow([c.uid]); });
    }
    const inIds = news.filter(c => P.comps.includes(c)).map(c => c.uid);
    UI.sel = inIds[0] || null; UI.multi = inIds.slice(1);
    P.flow.arrangeOk = false; renderAll();
    const parked = news.length - inIds.length;
    toast(parked ? T2(`הודבקו ${news.length} - ${parked} לא נכנסו למוצר בגודלו הנוכחי`, `Pasted ${news.length} - ${parked} do not fit at the current size`) : T2(news.length > 1 ? `הודבקו ${news.length} רכיבים` : 'הרכיב הודבק', news.length > 1 ? `${news.length} parts pasted` : 'Part pasted'), 2200);
  }
  function groupSel() {
    const ids = selIds(); if (ids.length < 2) { toast(T2('לקבוצה יש לבחור לפחות שני רכיבים (Ctrl+לחיצה)', 'Select at least two parts to group (Ctrl+click)'), 2400); return; }
    pushUndo(); const g = 'g' + newUid(); ids.forEach(u => { byId(u).grp = g; }); renderAll();
    toast(T2(`${ids.length} רכיבים קובצו - הם זזים יחד`, `${ids.length} parts grouped - they move together`), 2000);
  }
  function ungroupSel() {
    const ids = selIds().filter(u => byId(u).grp); if (!ids.length) { toast(T2('הבחירה אינה קבוצה', 'The selection is not a group'), 1800); return; }
    pushUndo(); const gs = new Set(ids.map(u => byId(u).grp)); P.comps.forEach(c => { if (gs.has(c.grp)) delete c.grp; }); renderAll();
    toast(T2('הקבוצה פורקה', 'Group removed'), 1600);
  }
  function nudgeSel(axis, step) {
    const ids = selIds(); if (!ids.length) return;
    pushUndo();
    ids.forEach(u => { byId(u).byHand = true; });
    if (ids.length === 1) { const c = byId(ids[0]); const tg = { x: c.x, y: c.y, z: c.z }; tg[axis] = Math.round(c[axis] + step); const d = { st: snapC(c) }; E.constrainedMove(P, c, [axis], tg); if (!ruleGuard(d, c)) blockNote(d.ruleBlocked, c); }
    else { const d = grpStart(ids), w = { x: 0, y: 0, z: 0 }; w[axis] = step; grpMove(d, w); if (d.ruleBlocked && d.blocked) blockNote(d.ruleBlocked, byId(ids[0])); }
    P.flow.arrangeOk = false; renderAll();
    clearTimeout(UI.nudgeTell); UI.nudgeTell = setTimeout(() => tellNotes(ids), 800);
  }
  const groupNo = g => { const order = []; P.comps.forEach(c => { if (c.grp && !order.includes(c.grp)) order.push(c.grp); }); return order.indexOf(g) + 1; };

  /* the edit bar above the views: the same actions as the shortcuts */
  const EB_IC = {
    undo: '<path d="M9 7 4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12h-2" transform="translate(0 -5)"/>',
    redo: '<path d="m15 7 5 5-5 5"/><path d="M20 12H10a6 6 0 0 0 0 12h2" transform="translate(0 -5)"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    cut: '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8.2 15.8 19 4M15.8 15.8 5 4"/>',
    paste: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6"/>',
    dup: '<rect x="3" y="3" width="11" height="11" rx="2"/><rect x="10" y="10" width="11" height="11" rx="2"/><path d="M15.5 13.5v5M13 16h5"/>',
    group: '<rect x="3" y="3" width="18" height="18" rx="2" stroke-dasharray="3 2.5"/><rect x="6.5" y="6.5" width="5" height="5" rx="1"/><rect x="12.5" y="12.5" width="5" height="5" rx="1"/>',
    ungroup: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><path d="M14 4h6v6M4 14v6h6" stroke-dasharray="2.5 2"/>',
    del: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'
  };
  function renderEditBar() {
    const host = $('#editBar'); if (!host) return;
    const n = selIds().length, grp = selIds().some(u => byId(u).grp), mac = /Mac|iPhone|iPad/.test(navigator.platform), K = mac ? '⌘' : 'Ctrl+';
    const b = (id, ic, he, en, key, dis) => `<button class="icon ghost" data-eb="${id}" ${dis ? 'disabled' : ''} title="${esc(T2(he, en))} (${key})"><svg viewBox="0 0 24 24">${EB_IC[ic]}</svg></button>`;
    host.hidden = !P.comps.length && !P.parked.length && !undo.length;
    host.innerHTML = b('undo', 'undo', 'ביטול פעולה', 'Undo', K + 'Z', !undo.length) + b('redo', 'redo', 'חזרה על פעולה', 'Redo', K + 'Y', !redo.length) + '<span class="sep"></span>'
      + b('copy', 'copy', 'העתקה', 'Copy', K + 'C', !n) + b('cut', 'cut', 'גזירה', 'Cut', K + 'X', !n) + b('paste', 'paste', 'הדבקה במיקום העכבר', 'Paste at the mouse', K + 'V', !(CLIP && CLIP.length)) + b('dup', 'dup', 'שכפול', 'Duplicate', K + 'D', !n) + '<span class="sep"></span>'
      + b('group', 'group', 'קיבוץ (בחירה מרובה: ' + K + 'לחיצה)', 'Group (multi-select: ' + K + 'click)', K + 'G', n < 2) + b('ungroup', 'ungroup', 'פירוק קבוצה', 'Ungroup', K + 'Shift+G', !grp) + b('del', 'del', 'מחיקה', 'Delete', 'Delete', !n)
      + (n > 1 ? `<span class="ebn">${T2(`${n} נבחרו`, `${n} selected`)}</span>` : '');
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-eb]'); if (!b || b.disabled) return;
    ({ undo: doUndo, redo: doRedo, copy: () => copySel(), cut: cutSel, paste: () => pasteClip(UI.mouseAt ? 'mouse' : 'beside'), dup: () => { if (copySel(true)) pasteClip('beside'); }, group: groupSel, ungroup: ungroupSel, del: deleteSel })[b.dataset.eb]();
  });

  /* ───────── interaction: 3D view ───────── */
  function bind3D(box) {
    const cv = $('canvas', box);
    const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const ptOf = (mx, my, H) => box._3d ? planeHit(box._3d.C, mx, my, H.p0) : null;
    function beginMove(ids, mx, my, mode) {
      if (ids.some(u => { const c = byId(u); return !c || c.staged; })) return null; // waiting parts move into the product in the layout step
      const p0 = selCenter(ids), pt = box._3d ? planeHit(box._3d.C, mx, my, p0) : null; if (!pt) return null;
      const H = holdBegin('iso', ids, pt, ['x', 'y', 'z']); H.p0 = p0; H.mode = mode; return H;
    }
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('pointerdown', e => {
      if (e.button === 1) e.preventDefault();
      const [mx, my] = at(e);
      const start = { sx: e.clientX, sy: e.clientY, view: 'iso', moved: false, cam: Object.assign({}, UI.cam3d), t0: Date.now() };
      if (UI.markMode === 'base' && e.button === 0 && box._3d) { const n = productFaceAt3D(box._3d.C, mx, my); if (n) { applyBase(n); return; } toast(T2('יש ללחוץ על אחת הפאות של המוצר', 'Click one of the product faces'), 2200); return; }
      if (UI.markMode === 'port' && e.button === 0 && box._3d) { let n = productFaceAt3D(box._3d.C, mx, my); const H = portHole(box._3d.C, mx, my, n); if (H) { n = H.n.slice(); n.p = H.p; n.hole = true; n.depth = H.depth; } if (n) { applyPort(n); return; } toast(T2('יש ללחוץ על הנקודה במוצר עצמו', 'Click the spot on the product itself'), 2200); return; }
      if (UI.markMode === 'front' && e.button === 0 && box._3d) {
        // the face under the mouse decides the side (a hollow product has no reliable inside point near its skin)
        const n = productFaceAt3D(box._3d.C, mx, my);
        if (n && Math.hypot(n[0], n[1]) > 0.15) { const c = { x: P.env.W / 2, y: P.env.D / 2, z: P.env.H / 2 }; applyMark('front', { x: c.x + n[0] * P.env.W, y: c.y + n[1] * P.env.D, z: c.z }); return; }
        toast(n ? T2('זו פאה עליונה או תחתונה - יש ללחוץ על אחת מפאות הצד', 'That is a top or bottom face - click one of the side faces') : T2('יש ללחוץ על אחת הפאות של המוצר', 'Click one of the product faces'), 2400); return;
      }
      if (UI.markMode && e.button === 0 && box._3d) { const pt = productPointAt3D(box._3d.C, mx, my); if (pt) { applyMark(UI.markMode, pt); return; } toast(T2('יש ללחוץ על המוצר עצמו', 'Click on the product itself'), 1800); return; }
      // carrying a part (after a short click): this click puts it down
      if (UI.hold && UI.hold.view === 'iso') {
        if (e.button === 0) { const H = UI.hold; holdMove(H, ptOf(mx, my, H)); holdFinish(H, holdDrop(H)); }
        else if (e.button === 2) holdCancel();
        return;
      }
      const uid = box._3d ? R3.pick3D(box._3d.vis, mx, my) : null;
      if (e.button === 2) drag = Object.assign(start, { type: 'pan3' });
      else if (e.button === 1) {
        // wheel pressed: turns the selected part; with nothing selected it turns the view
        if (selIds().length && (!uid || isSel(uid))) { pushUndo(); drag = Object.assign(start, { type: 'rot', R: rotBegin(selIds()) }); }
        else drag = Object.assign(start, { type: 'orbit' });
      } else if (e.button === 0) {
        if (uid && (e.ctrlKey || e.metaKey || (e.shiftKey && !isSel(uid)))) { toggleSel(uid); renderAll(); return; }
        if (uid) {
          if (!isSel(uid)) selectPart(uid); else UI.sel = uid;
          showTab('part');
          const c = byId(uid);
          if (c && !c.locked) { pushUndo(); drag = Object.assign(start, { type: 'press', uid, mx, my, shift: e.shiftKey }); }
        } else drag = Object.assign(start, { type: 'orbit', clickEmpty: true });
      }
      if (drag) { cv.setPointerCapture(e.pointerId); if (drag.type === 'orbit') box.classList.add('orbit'); if (drag.type === 'pan3') box.classList.add('pan'); }
      renderAll(true);
    });
    cv.addEventListener('pointermove', e => {
      const [mx, my] = at(e);
      UI.mouseAt = { view: 'iso', mx, my };
      if (UI.hold && UI.hold.view === 'iso' && !drag) { holdMove(UI.hold, ptOf(mx, my, UI.hold)); cv.style.cursor = 'grabbing'; return; }
      if (!drag) {
        const u = box._3d ? R3.pick3D(box._3d.vis, mx, my) : null;
        cv.style.cursor = u ? 'grab' : 'default';
        if (u !== UI.hover) { UI.hover = u; renderViews(); renderBOM(); }
        return;
      }
      if (drag.view !== 'iso') return;
      const dxp = e.clientX - drag.sx, dyp = e.clientY - drag.sy;
      if (Math.abs(dxp) + Math.abs(dyp) > 4) drag.moved = true;
      const cam = UI.cam3d;
      if (drag.type === 'orbit') { cam.yaw = drag.cam.yaw - dxp * 0.009; cam.pitch = Math.max(-1.5, Math.min(1.5, drag.cam.pitch + dyp * 0.009)); renderViews(); return; }
      if (drag.type === 'pan3') {
        const C3 = box._3d.C, k = cam.dist / C3.foc;
        cam.tx = drag.cam.tx - (C3.r.x * dxp - C3.u.x * dyp) * k; cam.ty = drag.cam.ty - (C3.r.y * dxp - C3.u.y * dyp) * k; cam.tz = drag.cam.tz - (C3.r.z * dxp - C3.u.z * dyp) * k;
        renderViews(); return;
      }
      if (drag.type === 'rot') { rotApply(drag.R, dxp, dyp); return; }
      if (drag.type === 'press' && drag.moved) { drag.type = 'move'; drag.H = beginMove(selIds(), drag.mx, drag.my, 'drag'); cv.style.cursor = 'grabbing'; }
      if (drag.type === 'move' && drag.H) holdMove(drag.H, ptOf(mx, my, drag.H));
    });
    const end = e => {
      if (!drag) return;
      box.classList.remove('orbit', 'pan');
      try { cv.releasePointerCapture(e.pointerId); } catch (er) {}
      const d = drag; drag = null;
      if (d.type === 'orbit' || d.type === 'pan3') { if (!d.moved && d.clickEmpty) { clearSel(); renderAll(); } return; }
      if (d.type === 'rot') { rotFinish(d.R); return; }
      if (d.type === 'move' && d.H) { holdFinish(d.H, holdDrop(d.H)); return; }
      if (d.type === 'press') {
        if (d.shift) { cancelUndo(); toggleSel(d.uid); renderAll(); return; }
        // a short click picks the part up: it follows the mouse until the next click
        if (Date.now() - d.t0 < 450) {
          const [mx, my] = at(e), H = beginMove(selIds(), mx, my, 'carry');
          if (H) { UI.hold = H; cv.style.cursor = 'grabbing'; toast(T2('הרכיב בתנועה - לחיצה במקום הרצוי משחררת אותו · Esc לביטול', 'Part picked up - click where it should go · Esc cancels'), 2600); renderAll(true); return; }
        }
        cancelUndo(); renderAll();
      }
    };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    cv.addEventListener('pointerleave', () => { if (!drag && UI.hover) { UI.hover = null; renderViews(); renderBOM(); } });
    cv.addEventListener('wheel', e => { e.preventDefault(); ensureCam3d(); UI.cam3d.dist = Math.max(20, Math.min(5000, UI.cam3d.dist * (e.deltaY < 0 ? 0.9 : 1.1))); renderViews(); }, { passive: false });
    cv.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); });
  }
  document.addEventListener('mousedown', e => { if (e.button === 1 && e.target.closest && e.target.closest('.vbox')) e.preventDefault(); });

  let rafPending = false;
  function liveUpdate() {
    if (rafPending) return; rafPending = true;
    requestAnimationFrame(() => { rafPending = false; if (UI.hold) { renderViews(); renderStatus(); return; } analysis = E.analyze(P); renderViews(); renderFeedback(); renderBOM(); renderStatus(); syncPartFields(); syncEnvFields(); });
  }

  // keyboard shortcuts (by key position, so they work with a Hebrew keyboard too)
  document.addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if (typing) return;
    if (!$('#modal').hidden && e.key !== 'Escape') return;
    const mod = e.ctrlKey || e.metaKey, code = e.code;
    if (mod && code === 'KeyZ') { e.preventDefault(); if (e.shiftKey) doRedo(); else doUndo(); return; }
    if (mod && code === 'KeyY') { e.preventDefault(); doRedo(); return; }
    if (mod && code === 'KeyC') { e.preventDefault(); copySel(); return; }
    if (mod && code === 'KeyX') { e.preventDefault(); cutSel(); return; }
    if (mod && code === 'KeyV') { e.preventDefault(); pasteClip('mouse'); return; }
    if (mod && code === 'KeyD') { e.preventDefault(); if (copySel(true)) pasteClip('beside'); return; }
    if (mod && code === 'KeyG') { e.preventDefault(); if (e.shiftKey) ungroupSel(); else groupSel(); return; }
    if (mod && code === 'KeyA') { e.preventDefault(); if (P.comps.length) { UI.sel = P.comps[0].uid; UI.multi = P.comps.slice(1).map(c => c.uid); renderAll(); } return; }
    if (e.key === 'Escape') { $('#modal').hidden = true; $('#fileMenu').hidden = true; clearSel(); renderAll(); return; }
    if (mod) return;
    const ids = selIds(); if (!ids.length) return;
    const V = VIEW[UI.view] || VIEW.top;
    const st = e.shiftKey ? 10 : 1;
    const mv = { ArrowLeft: [V.h, -st], ArrowRight: [V.h, st], ArrowUp: [V.v, st], ArrowDown: [V.v, -st], PageUp: ['z', st], PageDown: ['z', -st] }[e.key];
    if (mv) { e.preventDefault(); nudgeSel(mv[0], mv[1]); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSel(); return; }
    if (code === 'KeyR' && ids.length === 1) { rotatePart(byId(ids[0]), V.d); }
  });


  /* ───────── parts list (live) ───────── */
  function thumbOf(c, size = 38) { if (!c.catId && c.m) return R3.thumbComp(c, size); return c.catId && C.BY_ID[c.catId] ? R3.thumbSVG(c.catId, size) : `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><rect x="${size * 0.2}" y="${size * 0.25}" width="${size * 0.6}" height="${size * 0.5}" rx="3" fill="${catColor(c)}"/></svg>`; }
  function renderBOM() {
    const host = $('#bom');
    renderRail();
    if (!P.comps.length && !P.parked.filter(c => !c.staged).length) { host.innerHTML = `<p class="empty">${esc(t('bomEmpty'))}</p>`; return; }
    const sm = sevMap(), S = analysis.stats;
    const groups = {};
    P.comps.forEach(c => (groups[c.cat] = groups[c.cat] || []).push(c));
    let h = `<div class="bom-head"><b>${P.comps.length} ${esc(t('bomParts'))}</b><span>${esc(t('stSize'))}: <span class="mono-s" style="direction:ltr;unicode-bidi:isolate">${f1(P.env.W)}×${f1(P.env.D)}×${f1(P.env.H)}</span></span></div>`;
    Object.keys(C.CATS).filter(k => groups[k]).forEach(k => {
      h += `<div class="bom-cat"><i style="background:${C.CATS[k].color}"></i>${esc(C.CATS[k][lang])}</div>`;
      groups[k].forEach(c => {
        const sev = sm[c.uid] === 3 ? 'error' : sm[c.uid] === 2 ? 'warn' : '';
        h += `<div class="bom-row ${c.uid === UI.sel ? 'sel' : ''}" data-uid="${c.uid}"><div class="thumb">${thumbOf(c)}</div><div><b>${esc(nm(c))}</b><span class="meta">${f1(c.w)}×${f1(c.d)}×${f1(c.h)}${c.power ? ' · ' + f1(c.power) + 'W' : ''}</span></div><div class="end">${sev ? `<i class="dot ${sev}"></i>` : ''}<button class="del" data-del="${c.uid}" title="${esc(t('del'))}">✕</button></div></div>`;
      });
    });
    if (P.parked.filter(c => !c.staged).length) {
      h += `<div class="bom-cat parked-h"><i style="background:var(--err)"></i>${esc(t('parked'))} (${P.parked.filter(c => !c.staged).length})</div>`;
      P.parked.filter(c => !c.staged).forEach(c => { h += `<div class="bom-row parked" data-uid=""><div class="thumb">${thumbOf(c)}</div><div><b>${esc(nm(c))}</b><span class="meta">${f1(c.w)}×${f1(c.d)}×${f1(c.h)}</span></div><div class="end"><button class="del" style="opacity:1" data-del="${c.uid}" title="${esc(t('del'))}">✕</button></div></div>`; });
      h += `<div class="parked-btns"><button class="small" id="bomTryPlace">${esc(t('tryPlace'))}</button><button class="small" id="bomDiag">${esc(t('tryDiagParked'))}</button><button class="small primary" id="bomApplyMin">${esc(t('applyMin'))}</button></div>`;
    }
    const runTxt = S.mains ? t('mains') : S.runtime == null ? (P.comps.some(c => c.role === 'port') ? t('usb') : '-') : S.runtime < 1 ? `${Math.round(S.runtime * 60)} ${t('min')}` : `${fmt(S.runtime, 1)} ${t('hrs')}`;
    h += `<div class="bom-tot"><div><small>${t('totP')}</small><b>${fmt(S.power, 1)} W</b></div><div><small>${t('stRun')}</small><b>${esc(runTxt)}</b></div></div>`;
    host.innerHTML = h;
  }
  $('#bom').addEventListener('click', e => {
    if (e.target.id === 'bomTryPlace') { pushUndo(); tryPlaceParked(); renderAll(); if (P.parked.length) toast(t('notFit'), 3000); return; }
    if (e.target.id === 'bomApplyMin') { applyMinSize(); return; }
    if (e.target.id === 'bomDiag') { pushUndo(); const n = P.parked.length; P.parked.slice().forEach(c => tryDiagonal(c)); renderAll(); toast(P.parked.length < n ? t('diagParkedOk', n - P.parked.length) : t('diagParkedNo'), 4000); return; }
    const d = e.target.closest('[data-del]'); if (d) { removePart(d.dataset.del); return; }
    const r = e.target.closest('.bom-row'); if (!r || !r.dataset.uid) return;
    UI.sel = r.dataset.uid; UI.hl = []; showTab('part'); renderAll();
  });
  $('#bom').addEventListener('mouseover', e => { const r = e.target.closest('.bom-row'); const u = r ? r.dataset.uid : null; if (u !== UI.hover) { UI.hover = u; renderViews(); } });
  $('#bom').addEventListener('mouseleave', () => { if (UI.hover) { UI.hover = null; renderViews(); } });

  /* ───────── feedback ───────── */
  function ring(score) {
    const col = score == null ? 'var(--ink3)' : score >= 80 ? 'var(--ok)' : score >= 55 ? 'var(--warn)' : 'var(--err)';
    const r = 26, cir = 2 * Math.PI * r, v = score == null ? 0 : score / 100;
    return `<svg class="ring" viewBox="0 0 62 62"><circle cx="31" cy="31" r="${r}" fill="none" stroke="var(--line)" stroke-width="6"/><circle cx="31" cy="31" r="${r}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${cir * v} ${cir}" transform="rotate(-90 31 31)"/><text x="31" y="37" text-anchor="middle" font-size="17">${score == null ? '-' : score}</text></svg>`;
  }
  function renderFeedback() {
    const A = analysis, cnt = { error: 0, warn: 0, info: 0 };
    A.issues.forEach(i => cnt[i.sev]++);
    const chip = $('#rbFb'); chip.textContent = A.score == null ? '' : A.score;
    chip.className = 'rb ' + (A.score == null ? '' : cnt.error || P.parked.some(c => !c.staged) ? 'bad' : A.score >= 80 ? 'good' : 'mid');
    const msg = A.score == null ? '' : cnt.error ? t('scoreTxt')[0] : A.score < 80 ? t('scoreTxt')[1] : t('scoreTxt')[2];
    $('#scorecard').innerHTML = `${ring(A.score)}<div><b>${t('scoreLbl')}</b><div class="counts"><span><i class="dot error"></i>${cnt.error} ${t('errs')}</span><span><i class="dot warn"></i>${cnt.warn} ${t('warns')}</span><span><i class="dot info"></i>${cnt.info} ${t('infos')}</span></div><p>${esc(msg)}</p></div>`;
    const S = A.stats, env = P.env;
    const items = [[t('stSize'), `${f1(env.W)}×${f1(env.D)}×${f1(env.H)} mm`], [t('stVol'), `${fmt(S.outer / 1e6, 2)} L`], [t('stFill'), `${Math.round(S.fill * 100)}%`], [t('stPower'), `${fmt(S.power, 1)} W`], [t('stHeat'), `${fmt(S.heat, 1)} W`]];
    $('#stats').innerHTML = items.map(([a, b]) => `<div><small>${esc(a)}</small><b>${esc(b)}</b></div>`).join('');
    const host = $('#issues');
    const parkedHtml = P.parked.some(c => !c.staged) ? `<div class="issue error open"><div class="t"><i class="dot error"></i><span>${esc(t('parkedTitle', P.parked.length))}</span></div><div class="b" style="display:block">${esc(t('parkedWhy'))} <b>${P.parked.map(c => esc(nm(c))).join(' · ')}</b>${P.minSize ? `<em>${esc(t('minSizeRes'))}${f1(P.minSize.W)}×${f1(P.minSize.D)}×${f1(P.minSize.H)}</em>` : ''}<div class="parked-btns"><button class="small primary" id="fbApplyMin">${esc(t('applyMin'))}</button></div></div></div>` : '';
    if (!P.comps.length && !P.parked.length) host.innerHTML = `<p class="empty">${esc(t('noParts'))}</p>`;
    else if (!A.issues.length && !P.parked.some(c => !c.staged) && !dupGroups().length) host.innerHTML = `<div class="allgood">${esc(t('allGood'))}</div>`;
    else host.innerHTML = parkedHtml + dupHtml() + A.issues.map((i, n) => { const id = i.key + ':' + i.uids.join(','); return `<div class="issue ${i.sev} ${UI.openIssue === id ? 'open' : ''}" data-id="${esc(id)}" data-n="${n}"><div class="t"><i class="dot ${i.sev}"></i><span>${esc(L(i.title))}</span></div><div class="b">${esc(L(i.why))}${L(i.fix) ? `<em>${esc(L(i.fix))}</em>` : ''}</div></div>`; }).join('');
    renderInsights();
  }
  // the same catalogue part more than once: usually a mistake, sometimes on purpose (several buttons or LEDs)
  const MULTI_OK = ['input', 'light'];
  function dupGroups() {
    const g = {};
    allParts().forEach(c => { const k = c.catId || (c.mesh && 'f:' + c.mesh.name); if (k) (g[k] = g[k] || []).push(c); });
    return Object.values(g).filter(a => a.length > 1);
  }
  function dupHtml() {
    return dupGroups().map(a => { const ok = MULTI_OK.includes(a[0].cat) || a[0].role === 'cell'; return `<div class="issue ${ok ? 'info' : 'warn'} open"><div class="t"><i class="dot ${ok ? 'info' : 'warn'}"></i><span>${esc(t('dupTitle', nm(a[0]), a.length))}</span></div><div class="b" style="display:block">${esc(ok ? t('dupWhyOk') : t('dupWhy'))}<div class="parked-btns"><button class="small" data-dedup="${esc(a[0].catId)}">${esc(t('dupFix'))}</button></div></div></div>`; }).join('');
  }
  function dedup(catId) {
    pushUndo(); let seen = false;
    const keep = c => { if (c.catId !== catId) return true; if (!seen) { seen = true; return true; } return false; };
    P.comps = P.comps.filter(keep); P.parked = P.parked.filter(keep);
    if (UI.sel && !P.comps.some(c => c.uid === UI.sel)) UI.sel = null;
    renderAll(); toast(t('removed'));
  }
  $('#issues').addEventListener('click', e => {
    if (e.target.id === 'fbApplyMin') { applyMinSize(); return; }
    if (e.target.dataset.dedup) { dedup(e.target.dataset.dedup); return; }
    const el = e.target.closest('.issue'); if (!el || el.dataset.n == null) return;
    const i = analysis.issues[+el.dataset.n];
    UI.openIssue = UI.openIssue === el.dataset.id ? null : el.dataset.id;
    UI.hl = UI.openIssue ? i.uids.slice() : [];
    if (i.uids.length === 1 && UI.openIssue) UI.sel = i.uids[0];
    renderViews(); renderFeedback(); renderPartPanel(); renderBOM();
  });
  function renderInsights() {
    const a = P.ai, host = $('#insights');
    if (!a) { host.innerHTML = `<p class="empty">${esc(t('insNone'))}</p>`; return; }
    let h = '';
    if (a.summary) h += `<div class="ins-h">${t('insSummary')}</div><div class="summary">${esc(L(a.summary))}</div>`;
    if (a.mode === 'offline') h += `<p class="fine" style="margin-top:0">${esc(t('offlineNote'))}</p>`;
    if (a.considerations && a.considerations.length) h += `<div class="ins-h">${t('insCons')}</div>` + a.considerations.map(c => `<div class="insight"><b>${esc(L(c.title))}</b>${esc(L(c.text))}</div>`).join('');
    if (a.questions && a.questions.length) h += `<div class="ins-h">${t('insQs')}</div><ol class="qs">${a.questions.map(q => `<li>${esc(L(q))}</li>`).join('')}</ol>`;
    host.innerHTML = h;
  }
  function renderStatus() {
    const c = P.comps.find(x => x.uid === UI.sel), S = analysis.stats;
    let h = `<span>${esc(t('stSize'))} <b>${f1(P.env.W)} × ${f1(P.env.D)} × ${f1(P.env.H)} mm</b>${P.env.locked ? ' 🔒' : ''}</span>`;
    if (c) h += `<span>${esc(nm(c))} <b>${f1(c.w)}×${f1(c.d)}×${f1(c.h)}</b> @ <b>x${f1(c.x)} y${f1(c.y)} z${f1(c.z)}</b></span>` + (UI.snaps && UI.snaps.length ? `<span style="color:var(--accent)">🧲</span>` : '');
    else if (P.comps.length) h += `<span>${esc(t('stCog'))} <b>z ${fmt(S.cog.z)} mm</b></span>`;
    $('#statusbar').innerHTML = h;
  }

  /* ───────── tabs ───────── */
  function showTab(name) {
    if (name === 'brief') openPanel('brief');
    if (name === 'part') renderRail();
    return;
    $$('#leftTabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === name));
    $$('.panel.left .tab').forEach(s => s.classList.toggle('on', s.id === 'tab-' + name));
  }

  /* ───────── part panel ───────── */
  function renderPartPanel() {
    const host = $('#partPanel');
    const c = P.comps.find(x => x.uid === UI.sel);
    if (!c) { host.innerHTML = `<p class="empty">${esc(t('partEmpty')).replace(/\n/g, '<br>')}</p>`; return; }
    const cat = C.CATS[c.cat] || C.CATS.custom, spec = c.catId && C.BY_ID[c.catId];
    const tf = E.touchedFaces(c, P.env).filter(f => E.FACES[f].axis === c.out);
    const faceTxt = tf.length ? tf.map(f => E.FACE_NAMES[f][lang]).join(', ') : t('facingNone');
    const num = (k, v) => `<div><label>${k}</label><span class="mmu"><input type="number" step="0.5" data-k="${k}" value="${+(+v).toFixed(1)}"></span></div>`;
    const alts = E.alternatives(c);
    const I = E.interior(P.env), Id = [I.x1 - I.x0, I.y1 - I.y0, I.z1 - I.z0].sort((a, b) => b - a);
    const fits = a => { const s = [a.w, a.d, a.h].sort((x, y) => y - x); return s[0] <= Id[0] && s[1] <= Id[1] && s[2] <= Id[2]; };
    host.innerHTML = `
      <div class="part-head"><div class="thumb">${thumbOf(c, 56)}</div><div style="flex:1;min-width:0"><input id="pName" value="${esc(nm(c))}"><small>${esc(cat[lang])}${spec && spec.v ? ' · ' + esc(spec.v) : ''}</small></div></div>
      ${c.reason && L(c.reason) ? `<div class="reason">${esc(L(c.reason))}</div>` : ''}
      <div class="field"><label>${t('size')}</label><div class="grid3" id="pSize">${num('w', c.w)}${num('d', c.d)}${num('h', c.h)}</div></div>
      <div class="field"><label>${t('pos')}</label><div class="grid3" id="pPos">${num('x', c.x)}${num('y', c.y)}${num('z', c.z)}</div></div>
      <div class="rot"><button data-rot="z">${t('rotZ')}</button><button data-rot="x">${t('rotX')}</button><button data-rot="y">${t('rotY')}</button></div>
      <div class="field"><label>${t('rotAngle')}</label><div class="rot-row"><span>${t('rotAx')}</span><select id="pRotAx">${['z', 'y', 'x'].map(a => `<option value="${a}" ${(c.rot ? c.rot.ax : 'z') === a ? 'selected' : ''}>${a.toUpperCase()}</option>`).join('')}</select><input type="range" id="pRotA" min="-90" max="90" step="1" value="${c.rot ? Math.round(c.rot.a) : 0}"><b id="pRotV" class="mono-s" style="min-width:34px;direction:ltr">${c.rot ? Math.round(c.rot.a) : 0}°</b></div></div>
      <div class="field"><label>${t('faceReq')}</label><select class="faceSel" id="pFace"></select><small class="hint">${t('facing')}: <b>${esc(faceTxt)}</b></small></div>
      <label class="chk"><input type="checkbox" id="pLock" ${c.locked ? 'checked' : ''}>${t('lock')}</label>
      ${c.meshId || !c.catId ? `<div class="field"><label>${t('kind')}</label><select id="pKind">${KINDS.map(k => `<option value="${k}" ${c.kind === k ? 'selected' : ''}>${esc(kindName(k))}</option>`).join('')}</select>${['batcyl', 'pouch'].includes(c.kind) ? `<label class="chk"><input type="checkbox" id="pUserBat" ${c.userBattery ? 'checked' : ''}>${esc(t('userBat'))}</label>` : ''}${c.mesh ? `<small class="hint">${lang === 'he' ? 'קובץ' : 'File'}: <bdi>${esc(c.mesh.name)}</bdi> · ${c.mesh.unit}${meshMissing(c) ? ' · ' + esc(t('compMissing')) : ''}</small>` : ''}</div>` : ''}
      <div class="field colrow"><label>${T2('צבע', 'Colour')}</label><div class="colpick"><input type="color" id="pColor" value="${esc(c.color || '#888888')}">${c.colorUser ? `<button class="small ghost" id="pColorReset" type="button">${T2('צבע מקורי', 'Original colour')}</button>` : ''}</div></div>
      ${reasonsHTML(c)}
      ${c.catId ? `<h4>${t('alts')}</h4>` : ''}
      ${!c.catId ? '' : alts.length ? `<div class="alts">${alts.map(a => `<div class="alt"><div class="thumb">${R3.thumbSVG(a.id, 36)}</div><div><b>${esc(lang === 'en' ? a.en : a.he)}</b><span class="mono-s" style="direction:ltr;unicode-bidi:isolate;display:inline-block">${a.w}×${a.d}×${a.h}${a.wh ? ' · ' + a.wh + 'Wh' : ''}${a.power ? ' · ' + a.power + 'W' : ''}</span>${fits(a) ? '' : ` <span class="mono-s fit-no">${t('noFit')}</span>`}</div><button data-swap="${a.id}">${t('swap')}</button></div>`).join('')}</div>` : `<p class="hint">${t('altsNone')}</p>`}
      <h4>${t('spec')}</h4>
      <div class="grid3" id="pSpec">
        <div><label>${t('heat')} W</label><input type="number" step="0.1" data-s="heat" value="${c.heat}"></div>
      </div>
      ${c.wh ? `<small class="hint">${t('stBat')}: ${c.wh} Wh</small>` : ''}${c.ant ? `<small class="hint">${t('antenna')}: ${t('yes')}</small>` : ''}
      ${spec ? `<small class="hint">${spec.apx ? t('apxNote') : t('typicalNote')}</small>` : ''}
      <div class="partbtns"><button id="pDup">${t('dup')}</button><button id="pDel" class="danger">${t('del')}</button></div>`;
    const fs = $('#pFace'); fs.innerHTML = $('#cFace').innerHTML; fs.value = c.face || 'none';
    $('#pName').oninput = e => { if (lang === 'en') c.en = e.target.value; else c.he = e.target.value; renderViews(); renderBOM(); save(); };
    $('#pSize').onchange = e => { const k = e.target.dataset.k, old = c[k]; pushUndo(); if (c.rot) E.clearRot(c); c[k] = Math.max(0.5, +e.target.value || 1); if (!E.isValid(P, c) && !placeWithOthersFixed(c)) { c[k] = old; cancelUndo(); toast(t('noRoomSize'), 3000); } renderAll(); };
    $('#pPos').onchange = e => { const k = e.target.dataset.k; pushUndo(); const tg = { x: c.x, y: c.y, z: c.z }; tg[k] = Math.round(+e.target.value || 0); E.constrainedMove(P, c, [k], tg); if (Math.abs(c[k] - tg[k]) > 0.5) toast(t('blocked'), 2500); renderAll(); };
    $('#pSpec').onchange = e => { c[e.target.dataset.s] = Math.max(0, +e.target.value || 0); renderAll(); };
    $$('[data-rot]', host).forEach(b => b.onclick = () => rotatePart(c, b.dataset.rot));
    const ra = $('#pRotA'), rax = $('#pRotAx');
    ra.onpointerdown = () => pushUndo();
    ra.oninput = () => { const a = +ra.value; if (!E.setAngle(P, c, rax.value, a)) { ra.value = c.rot && c.rot.ax === rax.value ? Math.round(c.rot.a) : 0; $('#pRotV').textContent = ra.value + '°'; return; } $('#pRotV').textContent = a + '°'; liveUpdate(); };
    ra.onchange = () => { if (!c.rot && +ra.value) toast(t('diagFail'), 2500); renderAll(); };
    rax.onchange = () => { pushUndo(); if (c.rot) { E.clearRot(c); if (!E.isValid(P, c)) placeWithOthersFixed(c); } renderAll(); };
    $$('[data-swap]', host).forEach(b => b.onclick = () => {
      pushUndo();
      const n = E.swapPart(P, c, b.dataset.swap);
      if (!E.isValid(P, n) && !placeWithOthersFixed(n)) { doUndo(); toast(t('noRoomSize'), 3000); return; }
      renderAll(); toast(t('swapped') + nm(n));
    });
    fs.onchange = () => { c.face = fs.value === 'none' ? null : fs.value; renderAll(); };
    $('#pLock').onchange = e => { c.locked = e.target.checked; renderAll(); };
    $('#pColor').oninput = e => { c.color = e.target.value; c.colorUser = true; renderViews(); };
    $('#pColor').onchange = () => { renderAll(); renderCompList(); save(); };
    const pcr = $('#pColorReset'); if (pcr) pcr.onclick = () => { c.colorUser = false; c.color = null; renderAll(); renderCompList(); save(); };
    const pk = $('#pKind'); if (pk) pk.onchange = () => { pushUndo(); setKind(c, pk.value); renderAll(); };
    const pub = $('#pUserBat'); if (pub) pub.onchange = e => { c.userBattery = e.target.checked; renderAll(); };
    $('#pDup').onclick = () => { pushUndo(); const n = JSON.parse(JSON.stringify(c)); n.uid = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); n.locked = false; placeNew(n); };
    $('#pDel').onclick = () => removePart(c.uid);
  }
  function syncPartFields() { const c = P.comps.find(x => x.uid === UI.sel); if (!c) return; $$('#pPos input').forEach(i => { if (document.activeElement !== i) i.value = +(+c[i.dataset.k]).toFixed(1); }); }
  function removePart(uid) { pushUndo(); P.comps = P.comps.filter(c => c.uid !== uid); P.parked = P.parked.filter(c => c.uid !== uid); if (UI.sel === uid) UI.sel = null; UI.hl = []; if (UI.hover === uid) UI.hover = null; renderAll(); toast(t('removed')); }
  function rotatePart(c, axis) {
    pushUndo();
    E.rotate(c, axis);
    c.x = Math.round(c.x); c.y = Math.round(c.y); c.z = Math.round(c.z);
    if (!E.isValid(P, c) && !placeWithOthersFixed(c)) { doUndo(); toast(t('noRoomRot'), 3000); return; }
    const nb = violations(null, c.uid).filter(v => v.r.hard);
    if (nb.length) { const v = nb[0]; doUndo(); blockNote(v, P.comps.find(q => q.uid === c.uid) || c); return; }
    c.reasons = null;
    renderAll();
  }
  function dupCount(catId) { return catId ? allParts().filter(q => q.catId === catId).length : 0; }
  function placeNew(c) {
    const dup = dupCount(c.catId);
    if (UI.stepNow < 3) { stagePart(c); ensureCam3d(true); UI.sel = c.uid; renderAll(); renderCompList && renderCompList(); toast(t('added') + nm(c) + T2(' · יסודר בתוך המוצר בשלב הבא', ' · arranged inside the product in the next step')); return; }
    P.comps.push(c);
    if (dup) setTimeout(() => toast(t('dupAdded', nm(c), dup + 1), 4500), 900);
    if (!placeWithOthersFixed(c)) {
      if (!P.env.locked && $('#tHug').checked) { const q = applyEnvChange(env => { env.W += Math.max(c.w, c.d) + 4; env.H += c.h + 4; }, true); if (q && placeWithOthersFixed(c)) { E.fitEnvelope(P); UI.sel = c.uid; renderAll(); toast(t('added') + nm(c)); return; } }
      parkOverflow([c.uid]); renderAll(); toast(t('noRoomAdd'), 4000); return;
    }
    UI.sel = c.uid; renderAll(); toast(t('added') + nm(c));
  }

  /* ───────── product panel ───────── */
  function renderProductPanel() {
    const env = P.env, lk = !!env.locked, isStl = env.shape === 'stl';
    $('#shapeField').hidden = isStl; $('#pLockWrap').hidden = isStl; $('#btnMinSize').hidden = isStl;
    $('#stlNote').hidden = !isStl; $('#stlNote').textContent = isStl ? t('stlLocked') : '';
    $$('#shapeSeg button').forEach(b => { b.classList.toggle('on', b.dataset.v === env.shape); b.disabled = lk; });
    $('#pLockDims').checked = lk; $('#fLock').checked = lk;
    const rows = [['W', t('W'), 10, 600, 1], ['D', t('D'), 10, 600, 1], ['H', t('H'), 5, 600, 1], ['wall', t('wall'), 1, 6, 0.5]];
    if (env.shape === 'rounded') rows.push(['radius', t('radius'), 0, 60, 1]);
    $('#envSliders').innerHTML = rows.map(([k, l, a, b, st]) => { const dis = (lk && ['W', 'D', 'H'].includes(k)) || (env.shape === 'cyl' && k === 'D'); return `<div class="sl"><label>${l}</label><input type="range" min="${a}" max="${b}" step="${st}" data-e="${k}" value="${env[k]}" ${dis ? 'disabled' : ''}><span class="mmu"><input type="number" min="${a}" step="${st}" data-e="${k}" value="${env[k]}" ${dis ? 'disabled' : ''}></span></div>`; }).join('');
    $('#pUsage').value = P.usage;
    $('#btnFit').disabled = lk; $('#btnCompact').disabled = lk;
    $('#tHug').closest('.tog').classList.toggle('disabled', lk); if (lk) $('#tHug').checked = false;
  }
  function syncEnvFields() { $$('#envSliders input').forEach(i => { if (document.activeElement !== i) i.value = P.env[i.dataset.e]; }); }
  $('#envSliders').addEventListener('input', e => {
    const k = e.target.dataset.e; if (!k) return;
    if (!$('#envSliders')._u) { pushUndo(); $('#envSliders')._u = true; }
    const v = Math.max(+e.target.min || 0, +e.target.value || 0), prev = P.env[k];
    if (P.env.shape === 'stl') { if (k === 'wall') { P.env.wall = v; clearTimeout(UI.wallT); UI.wallT = setTimeout(() => applySTL(), 350); } return; }
    P.env[k] = v; if (P.env.shape === 'cyl' && k === 'W') P.env.D = v;
    if (!E.allValid(P)) { P.env[k] = prev; if (P.env.shape === 'cyl' && k === 'W') P.env.D = prev; e.target.value = prev; if (!$('#envSliders')._t) { $('#envSliders')._t = 1; toast(t('envBlocked'), 3000); setTimeout(() => $('#envSliders')._t = 0, 3000); } }
    if (['W', 'D', 'H'].includes(k)) P.dimsSet = true;
    liveUpdate();
  });
  $('#envSliders').addEventListener('change', () => { $('#envSliders')._u = false; syncBriefFields(); renderAll(); });
  $('#shapeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || P.env.locked) return; pushUndo(); if (!applyEnvChange(env => { env.shape = b.dataset.v; if (b.dataset.v === 'cyl') env.W = env.D = Math.max(env.W, env.D); })) cancelUndo(); syncBriefFields(); renderAll(); });
  $('#pUsage').onchange = e => { P.usage = e.target.value; $('#fUsage').value = P.usage; renderAll(); };
  function setLock(v) { P.env.locked = !!v; P.minSize = null; $('#minSizeOut').textContent = ''; renderAll(); }
  $('#pLockDims').onchange = e => setLock(e.target.checked);
  $('#fLock').onchange = e => setLock(e.target.checked);
  $('#btnFit').onclick = () => { if (!P.comps.length || P.env.locked) return; pushUndo(); E.fitEnvelope(P); syncBriefFields(); renderAll(); toast(t('fitDone')); };
  $('#btnCompact').onclick = () => { if (!P.env.locked) applyMinSize(); };
  if ($('#btnArrange')) $('#btnArrange').onclick = () => busy(() => { pushUndo(); P.comps = allParts(); P.parked = []; const r = E.arrange(P, {}); parkOverflow(r.overflow.concat(P.comps.filter(c => !E.isValid(P, c)).map(c => c.uid))); renderAll(); if (P.parked.length) toast(t('notFit'), 4000); });
  $('#btnMinSize').onclick = () => {
    const out = $('#minSizeOut'); out.innerHTML = `<span class="spinner"></span>${esc(t('calc'))}`;
    setTimeout(() => {
      const m = E.minSize({ usage: P.usage, env: P.env, comps: allParts() }); P.minSize = m;
      out.innerHTML = `${esc(t('minSizeRes'))}<b style="direction:ltr;unicode-bidi:isolate;display:inline-block">${f1(m.W)}×${f1(m.D)}×${f1(m.H)}</b>${m.ok ? '' : '<br>' + esc(t('minSizeBad'))}<br><button class="primary small" id="applyMin" style="margin-top:8px">${esc(t('applySize'))}</button>`;
      $('#applyMin').onclick = applyMinSize;
      renderAll();
    }, 30);
  };
  function busy(fn) { document.body.style.cursor = 'progress'; setTimeout(() => { try { fn(); } finally { document.body.style.cursor = ''; } }, 30); }

  /* ───────── library ───────── */
  function renderLib() {
    $('#libCats').innerHTML = `<button data-c="all" class="${UI.libCat === 'all' ? 'on' : ''}">${t('all')}</button>` + Object.entries(C.CATS).filter(([k]) => k !== 'custom').map(([k, v]) => `<button data-c="${k}" class="${UI.libCat === k ? 'on' : ''}"><i style="background:${v.color}"></i>${esc(v[lang])}</button>`).join('');
    const q = UI.libQ.trim();
    const list = (q ? searchParts(q).map(r => r.c) : C.LIST).filter(c => UI.libCat === 'all' || c.cat === UI.libCat);
    $('#libList').innerHTML = list.map(c => `<div class="libitem"><div class="thumb">${R3.thumbSVG(c.id, 40)}</div><div><b>${esc(lang === 'en' ? c.en : c.he)}</b><small style="direction:ltr;unicode-bidi:isolate;display:inline-block">${c.w}×${c.d}×${c.h} · ${c.weight}g${c.power ? ' · ' + c.power + 'W' : ''}${c.wh ? ' · ' + c.wh + 'Wh' : ''}</small></div><button data-add="${c.id}">+</button></div>`).join('');
  }
  $('#libCats').onclick = e => { const b = e.target.closest('button'); if (!b) return; UI.libCat = b.dataset.c; renderLib(); };
  $('#libSearch').addEventListener('input', e => { UI.libQ = e.target.value; UI.acIdx = -1; renderLib(); renderAC(); });
  $('#libSearch').addEventListener('focus', () => renderAC());
  $('#libSearch').addEventListener('keydown', e => {
    const items = $$('#ac .ac-i'); if (!items.length && e.key !== 'Escape') return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); UI.acIdx = Math.max(0, Math.min(items.length - 1, (UI.acIdx == null ? -1 : UI.acIdx) + (e.key === 'ArrowDown' ? 1 : -1))); items.forEach((x, i) => x.classList.toggle('act', i === UI.acIdx)); }
    else if (e.key === 'Enter') { e.preventDefault(); const it = items[UI.acIdx >= 0 ? UI.acIdx : 0]; if (it) it.click(); }
    else if (e.key === 'Escape') { $('#ac').hidden = true; }
  });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.searchwrap')) $('#ac').hidden = true; });
  $('#libList').onclick = e => { const b = e.target.closest('[data-add]'); if (!b) return; pushUndo(); placeNew(E.fromCatalog(b.dataset.add)); };
  $('#btnAddCustom').onclick = () => {
    const n = $('#cName').value.trim() || 'Custom', w = +$('#cW').value, d = +$('#cD').value, h = +$('#cH').value;
    if (!(w > 0 && d > 0 && h > 0)) { toast('W × D × H'); $('#cW').focus(); return; }
    const f = $('#cFace').value, m = $('#cShape').value, g0 = guessShape(n);
    pushUndo(); placeNew(E.custom(n, w, d, h, { face: f === 'none' ? null : f, m, cat: g0.cat }));
    $('#cName').value = $('#cW').value = $('#cD').value = $('#cH').value = ''; $('#cPrev').innerHTML = '';
  };
  $('#cName').addEventListener('input', () => { const g0 = guessShape($('#cName').value); if (g0.m) $('#cShape').value = g0.m; if (g0.face && $('#cFace').value === 'none') $('#cFace').value = g0.face; customPreview(); });
  ['cW', 'cD', 'cH', 'cShape'].forEach(id => $('#' + id).addEventListener('input', customPreview));

  /* ───────── brief ───────── */
  function renderKnown() {
    if (!$('#knownList')) return;
    $('#knownList').innerHTML = P.known.map((k, i) => `<div class="known-row" data-i="${i}"><input data-k="name" value="${esc(k.name)}" placeholder="${esc(t('knownName'))}"><input type="number" data-k="w" value="${k.w || ''}" placeholder="W mm"><input type="number" data-k="d" value="${k.d || ''}" placeholder="D mm"><input type="number" data-k="h" value="${k.h || ''}" placeholder="H mm"><button data-del="${i}">✕</button></div>`).join('');
  }
  function syncBriefFields() {
    $('#projName').value = P.name || '';
    $('#fDesc').value = P.desc || ''; $('#fUsage').value = P.usage; $('#fPower').value = P.power || 'auto';
    $('#fW').value = P.dimsSet ? f1(P.env.W) : ''; $('#fD').value = P.dimsSet ? f1(P.env.D) : ''; $('#fH').value = P.dimsSet ? f1(P.env.H) : '';
    $('#fD').disabled = P.env.shape === 'cyl';
    $('#fShape').value = P.env.shape; $('#fLock').checked = !!P.env.locked;
    ['fW', 'fD', 'fH', 'fShape'].forEach(id => $('#' + id).disabled = !!P.env.locked || (id === 'fD' && P.env.shape === 'cyl'));
    const d = $('#sketchDrop'); d.classList.toggle('has', !!P.sketch.src); $('#sketchPreview').src = P.sketch.src || '';
    const mode = P.stl ? 'stl' : (UI.formMode || 'dims');
    $$('#formSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === mode));
    $('#formDims').hidden = mode !== 'dims'; $('#formStl').hidden = mode !== 'stl';
    renderSTLInfo();
    renderKnown();
  }
  $('#projName').oninput = e => { P.name = e.target.value; P.nameAuto = false; save(); };
  // the project takes its name from the file the user uploads (unless she typed a name herself)
  function nameFromFile(file) {
    if (!file || !file.name || (P.name && !P.nameAuto)) return;
    const n = file.name.replace(/\.[^.]+$/, '').replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!n) return;
    P.name = n; P.nameAuto = true; $('#projName').value = n; save();
  }
  $('#fDesc').oninput = e => { P.desc = e.target.value; save(); renderGate(); renderStepbar(); };
  (function bindMat() {
    const sel = $('#fMat'); if (!sel) return;
    const fill = () => { sel.innerHTML = `<option value="">-</option>` + ['abs', 'pcabs', 'pc', 'pp', 'pa6'].map(k => `<option value="${k}" ${P.mfg.mat === k ? 'selected' : ''}>${esc(L(window.TOCHEN_PLASTICS.MAT[k].n))}</option>`).join(''); };
    fill(); UI.fillMat = fill;
    sel.onchange = () => { P.mfg.mat = sel.value; save(); renderGate(); renderStepbar(); renderRecBox(); };
  })();
  $('#fUsage').onchange = e => { P.usage = e.target.value; $('#pUsage').value = P.usage; save(); renderAll(); };
  $('#fPower').onchange = e => { P.power = e.target.value; save(); };
  ['W', 'D', 'H'].forEach(k => $('#f' + k).addEventListener('change', e => {
    const v = Math.round(+e.target.value);
    if (v > 0 && P.comps.length) { pushUndo(); if (!applyEnvChange(env => { env[k] = v; })) { cancelUndo(); } syncBriefFields(); renderAll(); }
  }));
  ['W', 'D', 'H'].forEach(k => $('#f' + k).addEventListener('input', e => {
    const v = Math.round(+e.target.value);
    $('#sizeField').classList.remove('missing');
    if (P.comps.length) { P.dimsSet = ['fW', 'fD', 'fH'].every(id => +$('#' + id).value > 0) || P.dimsSet; return; }
    if (v > 0) { P.env[k] = v; if (P.env.shape === 'cyl' && k === 'W') { P.env.D = v; $('#fD').value = f1(v); } }
    P.dimsSet = ['fW', 'fD', 'fH'].every(id => +$('#' + id).value > 0) || (P.env.shape === 'cyl' && +$('#fW').value > 0 && +$('#fH').value > 0);
    primCache = null; ensureCam3d(true); liveUpdate(); save();
  }));
  $('#fShape').onchange = e => { pushUndo(); if (!applyEnvChange(env => { env.shape = e.target.value; })) cancelUndo(); syncBriefFields(); renderAll(); };

  function readImage(file, brief) {
    if (!file || !/^image\//.test(file.type)) return;
    if (!brief) nameFromFile(file);
    const fr = new FileReader();
    fr.onload = () => { const img = new Image(); img.onload = () => { const max = 1400, k = Math.min(1, max / Math.max(img.width, img.height)); const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height); let url; try { url = cv.toDataURL('image/jpeg', 0.85); } catch (e) { url = fr.result; } P.sketch.src = url; P.sketch.user = true; P.sketch.brief = !!brief; syncBriefFields(); renderSketchField(); renderSketchProd(); save(); }; img.src = fr.result; };
    fr.readAsDataURL(file);
  }
  $('#sketchInput').onchange = e => readImage(e.target.files[0]);
  // an optional sketch of the product: shown here and added to the meeting report only when uploaded here
  function renderSketchField() {
    const host = $('#sketchField'); if (!host) return;
    const has = !!(P.sketch && P.sketch.src && P.sketch.brief), key = lang + (has ? P.sketch.src.length : 0); if (host._k === key) return; host._k = key;
    host.innerHTML = `<label>${T2('סקיצה', 'Sketch')} <span class="opt">${T2('לא חובה', 'optional')}</span></label>
      <div class="sketchbox">${has ? `<img src="${P.sketch.src}" alt=""><button class="small ghost" id="sketchDel">${T2('הסרה', 'Remove')}</button>` : `<label class="drop small" style="flex:1"><input type="file" id="sketchIn2" accept="image/*" hidden><span class="drop-txt">${T2('תמונה של סקיצת המוצר - תצורף לדוח לפגישה', 'A picture of the product sketch - added to the meeting report')}</span></label>`}</div>`;
    const inp = $('#sketchIn2'); if (inp) inp.onchange = e => readImage(e.target.files[0], true);
    const del = $('#sketchDel'); if (del) del.onclick = () => { P.sketch = { src: null }; save(); renderSketchField(); };
  }
  const drop = $('#sketchDrop');
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => readImage(e.dataTransfer.files[0]));
  async function rasterize(src) {
    if (!src || /^data:image\/(jpeg|png|webp|gif)/.test(src)) return src;
    return new Promise(res => { const img = new Image(); img.onload = () => { try { const cv = document.createElement('canvas'); cv.width = img.width || 800; cv.height = img.height || 600; const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(img, 0, 0, cv.width, cv.height); res(cv.toDataURL('image/jpeg', 0.85)); } catch (e) { res(null); } }; img.onerror = () => res(null); img.src = src; });
  }

  /* ───────── clarifying questions ───────── */
  function renderQuestions(mode) {
    const host = $('#qbox'), qs = P.qs || [];
    if (!qs.length) { host.innerHTML = ''; host.hidden = true; return; }
    host.hidden = false;
    const ans = P.answers || {};
    const pending = mode === 'ask';
    host.className = 'qbox' + (pending ? ' ask' : '');
    const compact = !pending && !UI.qExpand;
    host.innerHTML = `<div class="qhead">${esc(pending ? t('qHead') : t('qAnswered'))}${!pending ? ` <button class="ghost small" id="qToggle">${esc(UI.qExpand ? t('qLess') : t('qEdit'))}</button>` : ''}</div>` + qs.map(q => {
      const cur = [].concat(ans[q.id] || []);
      const opts = compact && cur.length ? q.opts.filter(o => cur.includes(o.v)) : q.opts;
      return `<div class="q" data-q="${esc(q.id)}" data-multi="${q.multi ? 1 : 0}"><div class="qt">${esc(L(q.q))}</div><div class="qopts">${opts.map(o => `<button class="qo ${cur.includes(o.v) ? 'on' : ''}" data-v="${esc(o.v)}" ${compact ? 'disabled' : ''}>${esc(L(o))}</button>`).join('')}</div></div>`;
    }).join('') + (pending ? `<div class="qbtns"><button class="primary" id="qGo">${esc(t('qContinue'))}</button><button class="ghost" id="qSkip">${esc(t('qSkip'))}</button></div>` : '');
    const tg = $('#qToggle'); if (tg) tg.onclick = () => { UI.qExpand = !UI.qExpand; renderQuestions('done'); };
    if (pending) {
      $('#qGo').onclick = () => { const missing = qs.filter(q => !P.answers[q.id] || ![].concat(P.answers[q.id]).length); if (missing.length) { toast(t('qNeed')); return; } UI.qState = 'done'; runAnalyze(); };
      $('#qSkip').onclick = () => { UI.qState = 'skip'; runAnalyze(); };
      host.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
  $('#qbox').addEventListener('click', e => {
    const b = e.target.closest('.qo'); if (!b) return;
    const qd = b.closest('.q'), id = qd.dataset.q, multi = qd.dataset.multi === '1', v = b.dataset.v;
    P.answers = P.answers || {};
    if (multi) { const cur = [].concat(P.answers[id] || []); P.answers[id] = cur.includes(v) ? cur.filter(x => x !== v) : cur.concat(v); }
    else P.answers[id] = v;
    $$('.qo', qd).forEach(x => x.classList.toggle('on', multi ? [].concat(P.answers[id]).includes(x.dataset.v) : x.dataset.v === v));
    if (UI.qState !== 'ask' && P.comps.length) { $('#analyzeStatus').className = 'status'; $('#analyzeStatus').textContent = t('qChanged'); }
    save();
  });

  $('#btnAnalyze').onclick = () => { UI.qState = null; runAnalyze(); };
  async function runAnalyze() {
    if (UI.busy) return;
    if (!P.desc.trim() && !P.sketch.src) { toast(t('noDesc')); $('#fDesc').focus(); return; }
    if (!P.dimsSet) { $('#sizeField').classList.add('missing'); toast(t('sizeMissing'), 3500); const first = ['fW', 'fD', 'fH'].find(id => !(+$('#' + id).value > 0)); if (first) $('#' + first).focus(); return; }
    const env0 = Object.assign({}, P.env);
    const input = { name: P.name, desc: P.desc, usage: P.usage, power: P.power, shape: env0.shape, env: env0, known: P.known.filter(k => k.name && k.w && k.d && k.h), answers: P.answers || {}, lang };
    const st = $('#analyzeStatus');
    // 1. ask before guessing (offline rules; the AI may ask more below)
    if (UI.qState !== 'skip') {
      const qs = E.needsInfo(input).filter(q => !(P.answers || {})[q.id]);
      if (qs.length) {
        const keep = (P.qs || []).filter(q => !qs.some(n => n.id === q.id));
        P.qs = keep.concat(qs); UI.qState = 'ask'; renderQuestions('ask');
        st.className = 'status'; st.textContent = ''; save(); return;
      }
    }
    UI.busy = true;
    st.className = 'status';
    st.innerHTML = `<span class="spinner"></span>${esc(t(UI.aiAvail ? 'analyzing' : 'arranging'))}`;
    $('#btnAnalyze').disabled = true;
    let res = null, note = '';
    if (UI.aiAvail) {
      try {
        const image = await rasterize(P.sketch.src);
        const r = await fetch('api/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({}, input, { image, dims: { W: env0.W, D: env0.D, H: env0.H }, locked: !!env0.locked, skipQuestions: UI.qState === 'skip' })) });
        const j = await r.json();
        if (!r.ok || j.error) throw new Error(j.error || r.status);
        if (j.needsInfo && j.needsInfo.length && UI.qState !== 'skip') {
          const qs = j.needsInfo.filter(q => q && q.id && q.opts && q.opts.length && !(P.answers || {})[q.id]).map(q => ({ id: q.id, q: q.q || { he: q.question || '', en: q.question || '' }, opts: q.opts.map(o => ({ v: o.v || o.en || o.he, he: o.he || o.en, en: o.en || o.he })), multi: !!q.multi }));
          if (qs.length) { P.qs = (P.qs || []).filter(q => !qs.some(n => n.id === q.id)).concat(qs); UI.qState = 'ask'; renderQuestions('ask'); st.textContent = ''; $('#btnAnalyze').disabled = false; UI.busy = false; save(); return; }
        }
        res = E.fromAI(j, input);
      } catch (e) { console.warn(e); note = t('aiFail'); }
    }
    if (!res) res = E.offlineSuggest(input);
    setTimeout(() => {
      P.recs = res.comps.map(c => Object.assign(c, { _added: false }));
      P.ai = { summary: res.summary, considerations: res.considerations, questions: res.questions, mode: res.mode };
      UI.qState = null; renderQuestions('done');
      renderRecs(); renderInsights(); save();
      st.className = 'status' + (note ? ' err' : ''); st.textContent = note + t('recsReady');
      $('#btnAnalyze').disabled = false; UI.busy = false;
      if (UI.autoAddRecs) { UI.autoAddRecs = false; addParts(P.recs); UI.view = 'all'; $$('#viewSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === UI.view)); renderViews(); }
      else { const r = $('#recs'); if (r && r.scrollIntoView) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    }, 40);
  }

  /* ───────── toolbar & header ───────── */
  $('#viewSeg').onclick = e => { const b = e.target.closest('button'); if (!b) return; UI.view = b.dataset.v; $$('#viewSeg button').forEach(x => x.classList.toggle('on', x === b)); renderViews(); renderStatus(); };
  const zoomAll = f => { Object.values(UI.cam2d).forEach(c => { c.z = Math.max(0.25, Math.min(12, c.z * f)); }); ensureCam3d(); UI.cam3d.dist /= f; renderViews(); };
  $('#zIn').onclick = () => zoomAll(1.2);
  $('#zOut').onclick = () => zoomAll(1 / 1.2);
  $('#zFit').onclick = () => { UI.cam2d = freshCams(); ensureCam3d(true); renderViews(); };
  $('#tHug').onchange = e => { if (e.target.checked && P.comps.length && !P.env.locked) { pushUndo(); E.fitEnvelope(P); syncBriefFields(); renderAll(); } };
  window.addEventListener('resize', () => renderViews());
  // redraw whenever the view area changes size (panels opening/closing), so the drawing keeps its proportions
  if (window.ResizeObserver) { let rq = 0; new ResizeObserver(() => { cancelAnimationFrame(rq); rq = requestAnimationFrame(() => renderViews()); }).observe($('#views')); }
  $('#btnUndo').onclick = doUndo;
  $('#btnLang').onclick = () => { lang = lang === 'he' ? 'en' : 'he'; try { localStorage.setItem('tochen.lang', lang); } catch (e) {} applyLang(); renderMfg(); renderCompList(); renderAll(); };
  $('#btnFile').onclick = e => { e.stopPropagation(); $('#fileMenu').hidden = !$('#fileMenu').hidden; };
  document.addEventListener('click', e => { if (!e.target.closest('.menu')) $('#fileMenu').hidden = true; });
  $('#btnNew').onclick = () => { $('#fileMenu').hidden = true; confirmBox(t('confirmNew'), () => { pushUndo(); P = blank(); clearSTL(); renderRecs(); renderMfg(); UI.sel = null; UI.hl = []; UI.cam2d = freshCams(); ensureCam3d(true); syncBriefFields(); renderQuestions('done'); renderAll(); showTab('brief'); $('#analyzeStatus').textContent = ''; }); };

  $('#btnExport').onclick = () => {
    $('#fileMenu').hidden = true;
    const data = JSON.stringify(P, null, 1);
    const name = (P.name || 'tochen-project').replace(/[^\w֐-׿-]+/g, '-') + '.json';
    download(name, new Blob([data], { type: 'application/json' }));
  };
  $('#fileImport').onchange = e => {
    $('#fileMenu').hidden = true;
    const f = e.target.files[0]; if (!f) return;
    const fr = new FileReader(); fr.onload = () => { try { pushUndo(); P = migrate(JSON.parse(fr.result)); if (!P.name) { P.nameAuto = true; nameFromFile(f); } UI.sel = null; clearSTL(); restoreSTL(); ensureCam3d(true); syncBriefFields(); renderRecs(); renderMfg(); renderAll(); toast(t('loaded')); } catch (er) { toast('JSON error'); } };
    fr.readAsText(f); e.target.value = '';
  };
  function confirmBox(msg, ok, okLabel, danger) {
    const m = document.createElement('div'); m.className = 'modal cbox';
    m.innerHTML = `<div class="sheet" style="height:auto;width:min(420px,92vw)"><div class="report" style="padding:22px"><p style="margin-top:0">${esc(msg)}</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="c ghost">${esc(t('cancel'))}</button><button class="primary o ${danger ? 'danger' : ''}">${esc(okLabel || t('yesNew'))}</button></div></div></div>`;
    document.body.appendChild(m);
    const close = () => m.remove();
    m.addEventListener('click', e => { e.stopPropagation(); if (e.target === m) close(); });
    $('.c', m).onclick = close; $('.o', m).onclick = () => { close(); ok(); };
    $('.o', m).focus();
  }
  async function copy(text) { try { await navigator.clipboard.writeText(text); return true; } catch (e) { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e2) {} ta.remove(); return false; } }

  /* ───────── report ───────── */
  function snapshot3D(w, h) {
    const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2;
    const e = P.env, m = Math.max(e.W, e.D, e.H);
    const cam = { yaw: -1.05, pitch: 0.42, dist: m * 2.6 + 30, tx: e.W / 2, ty: e.D / 2, tz: e.H / 2, fov: 32 };
    // the same look as the work screen: the clear product with its outline and the coloured parts inside, no tray
    R3.draw3D(cv.getContext('2d'), w, h, P, cam, { prims: allPrims(), stl: stlDisp(), stlFull: STLD && STLD.tris ? STLD.tris : null, stlEdge: STLD && STLD.tris ? STLD.tris : null, noShell: !!(P.shell && P.shell.on), dpr: 2, gizmo: false, noFloor: true, still: true });
    // cropped to the product itself (the picture is transparent around it), so it fills the page at any size
    try {
      const g = cv.getContext('2d'), d = g.getImageData(0, 0, cv.width, cv.height).data; let x0 = cv.width, y0 = cv.height, x1 = -1, y1 = -1;
      for (let y = 0; y < cv.height; y += 2) for (let x = 0; x < cv.width; x += 2) if (d[(y * cv.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) return cv.toDataURL('image/png');
      const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.05); x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(cv.width, x1 + pad); y1 = Math.min(cv.height, y1 + pad);
      const o = document.createElement('canvas'); o.width = x1 - x0; o.height = y1 - y0; o.getContext('2d').drawImage(cv, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
      return o.toDataURL('image/png');
    } catch (er) { return null; }
  }
  // one stylesheet for both reports, on screen and in the exported file: calm, printed-matter look in the app palette
  const REP_CSS = `.rp{--forest:#1f3a2b;--sage:#6ba476;--sky:#bccfe4;--cobalt:#4677c4;--rose:#e9a2b8;--tang:#df6b3f;--peach:#f09a74;--cream:#efe8d8;font-family:'Narkis','Narkiss','Narkis Block','Narkiss Block','Assistant','Rubik','Segoe UI',Arial,sans-serif;color:#1f2a24;line-height:1.55;font-size:13.5px}
.rp *{box-sizing:border-box}.rp-top{display:flex;justify-content:space-between;gap:12px;font-size:12px;color:#6b6e63;border-bottom:1px solid #1f2a24;padding-bottom:8px;margin-bottom:22px}.rp-brand{font-weight:800;color:#1f3a2b;letter-spacing:.02em}
.rp h1{font-size:30px;line-height:1.15;margin:0;font-weight:800;color:#1f3a2b}.rp-sub{margin:4px 0 18px;color:#6b6e63;font-size:15px}
.rp h2{border-bottom:0!important;font-size:14px;font-weight:700;color:#1f3a2b;border-top:1px solid #1f2a24;padding-top:10px;margin:28px 0 12px;display:flex;align-items:center;gap:8px}.rp h2::before{content:'';width:10px;height:10px;border-radius:50%;background:var(--tang)}
.rp h2:nth-of-type(2)::before{background:var(--cobalt)}.rp h2:nth-of-type(3)::before{background:var(--sage)}.rp h2:nth-of-type(4)::before{background:var(--rose)}.rp h2:nth-of-type(5)::before{background:var(--peach)}
.rp-hero{background:linear-gradient(160deg,#f6f1e6,#e9f0f7);border-radius:18px;display:flex;align-items:center;justify-content:center;padding:8px;margin-bottom:18px}.rp-hero img{max-width:100%;max-height:360px;display:block}
.rp-two{display:grid;grid-template-columns:1.1fr 1fr;gap:28px;align-items:start}.rp-two p{margin:0 0 8px}.rp-two ul{margin:6px 0 0;padding-inline-start:18px}.rp-two li{margin:2px 0}
.rp-spec{margin:0}.rp-spec div{display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid #d9d2c2;padding:7px 0;font-size:13px}.rp-spec dt{color:#6b6e63}.rp-spec dd{margin:0;font-weight:600;text-align:end}
.rp-views{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.rp-views figure{margin:0;border:1px solid #e3dccb;border-radius:14px;background:#fffdf8;overflow:hidden}.rp-views svg{width:100%;height:auto;display:block;direction:ltr}.rp-views figcaption{font-size:11.5px;color:#6b6e63;padding:6px 10px;border-top:1px solid #eee7d8}
.rp-legend{display:flex;flex-wrap:wrap;gap:8px 18px;margin:14px 0 0;font-size:12.5px}.rp-legend span{display:inline-flex;align-items:center;gap:7px}.rp-legend i{width:12px;height:12px;border-radius:4px;display:inline-block}.rp-legend small{color:#8d8e82}
.rp table{width:100%;border-collapse:collapse;font-size:12.5px}.rp th{font-size:11px;color:#6b6e63;font-weight:600;text-align:start;border-bottom:1px solid #1f2a24;padding:6px}.rp td{border-bottom:1px solid #e3dccb;padding:8px 6px;vertical-align:top;text-align:start}.rp td.n{white-space:nowrap;direction:ltr;unicode-bidi:isolate;color:#545a50}
.rp .dot{width:12px;height:12px;border-radius:50%;display:inline-block;margin-top:3px}.rp .st-ok{color:#3d7a4c;font-weight:600}.rp .st-w{color:#b5642a}
.rp ul.att{padding-inline-start:18px}.rp ul.att li{margin:4px 0}.rp img.sketch{max-height:240px;max-width:100%;border-radius:12px;border:1px solid #e3dccb}
.rp-notes{min-height:90px;border:1px dashed #cfc5ae;border-radius:12px}.rp-foot{margin-top:30px;border-top:1px solid #1f2a24;padding-top:8px;font-size:11.5px;color:#6b6e63}
.rp-kpi{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.rp-kpi div{background:#f6f1e6;border-radius:14px;padding:12px}.rp-kpi b{display:block;font-size:22px;color:#1f3a2b}.rp-kpi span{font-size:11.5px;color:#6b6e63}

.rp-h3{font-size:14px;margin:0 0 8px;color:#1f3a2b}.rp-hero{padding:22px!important}.rp-hero img{max-height:440px!important;max-width:100%;object-fit:contain}.rp-pts{margin:0;padding-inline-start:18px}.rp-pts li{margin:5px 0}.rp-why{display:grid;gap:8px}.rp-why div{display:grid;grid-template-columns:14px 130px 1fr;gap:10px;align-items:baseline;padding:8px 12px;background:#f8f4eb;border-radius:12px}.rp-why i{width:12px;height:12px;border-radius:4px;display:inline-block;box-shadow:0 1px 2px rgba(0,0,0,.2)}.rp-why b{color:#1f3a2b}.rp-why span{color:#3f463e}
@media print{.rp h2{break-after:avoid}.rp-views,.rp table,.rp-hero{break-inside:avoid}}`;
  function reportHTML() {
    primCache = null;
    const env = P.env, pf = P.profile || {}, F = KB.FAMILIES[pf.family] || KB.FAMILIES.generic, m = P.mfg, N = fixNotes(), cg = computeCG();
    const date = new Date().toLocaleDateString(lang === 'he' ? 'he-IL' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const sb = baseScale(['front', 'side', 'top'], 360, 250) * 1.55;
    const vw = v => `<figure><svg viewBox="0 0 360 250">${orthoSVG(v, 360, 250, sb, { interactive: false, status: false }).svg}</svg><figcaption>${esc(vlabel(v))}</figcaption></figure>`;
    const snap = snapshot3D(1000, 620), prodName = pf.name || (lang === 'he' ? F.he : F.en);
    const mm = T2('מ״מ', 'mm'), dimTxt = c => `${f1(c.w)}×${f1(c.d)}×${f1(c.h)}`;
    const Zr = productZones(), cgOk = Zr && Zr.handle && F.cg === 'grip' ? !cgNote(Zr) : null;
    let h = `<style>${REP_CSS}</style><div class="rp">`;
    h += `<header class="rp-top"><span class="rp-brand">${esc(APP_NAME())}</span><span>${T2('סיכום תהליך העבודה', 'Process summary')}</span><span>${esc(date)}</span></header>`;
    h += `<h1>${esc(P.name || t('untitled'))}</h1><p class="rp-sub">${esc(prodName)}</p>`;
    if (snap) h += `<div class="rp-hero"><img src="${snap}" alt=""></div>`;
    // the centre of gravity and the logic of the layout, in a few plain sentences
    const cgTxt = (() => {
      if (!cg) return '';
      if (Zr && Zr.handle && F.cg === 'grip') {
        const off = Math.abs(cgOff(Zr));
        return cgOk ? T2(`מרכז הכובד של המוצר נמצא על קו הידית, ולכן המוצר מאוזן באחיזה ואינו נוטה קדימה או אחורה. הרכיבים הכבדים - המנוע והמאוורר - מוקמו מעל הידית כדי להשיג את האיזון הזה.`, `The product's centre of gravity lies on the handle line, so it balances in the hand without tipping forward or back. The heavy parts - motor and fan - sit over the handle to achieve this.`)
          : T2(`מרכז הכובד של המוצר רחוק כ-${f1(off)} מ״מ מקו הידית, ולכן המוצר ייטה מעט באחיזה. כדי לקרב אותו, יש להזיז את הרכיבים הכבדים לכיוון הידית או לשנות את מיקום חיבור הידית במעטפת.`, `The centre of gravity is about ${f1(off)} mm off the handle line, so the product will tip slightly in the hand. Move the heavy parts toward the handle, or move where the handle joins in the housing.`);
      }
      const pct = Math.round(cg.z / Math.max(1, env.H) * 100);
      return T2(`מרכז הכובד של המוצר נמצא בגובה ${pct}% מגובה המוצר${pct <= 45 ? ', נמוך מספיק כדי שהמוצר יעמוד יציב' : ', ולכן כדאי להוריד רכיבים כבדים כלפי מטה לשיפור היציבות'}.`, `The centre of gravity sits at ${pct}% of the product's height${pct <= 45 ? ', low enough for the product to stand steadily' : '; moving heavy parts lower would make it steadier'}.`);
    })();
    const logic = (KB.PLANS[pf.family] ? F.needs.map(n => L2(n)) : (pf.needs || [])).slice(0, 5);
    h += `<div class="rp-two"><div><h3 class="rp-h3">${T2('מרכז הכובד והיגיון הסידור', 'Centre of gravity and layout logic')}</h3>${cgTxt ? `<p>${esc(cgTxt)}</p>` : ''}${logic.length ? `<ul>${logic.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}</div>
      <dl class="rp-spec">
        <div><dt>${T2('מידות חוץ', 'Outer size')}</dt><dd><bdi>${f1(env.W)} × ${f1(env.D)} × ${f1(env.H)} ${mm}</bdi></dd></div>
        <div><dt>${T2('חומר', 'Material')}</dt><dd>${esc(m.mat ? L(PL.MAT[m.mat].n) : '-')}</dd></div>
        <div><dt>${T2('עובי דופן', 'Wall')}</dt><dd><bdi>${f1(env.wall)} ${mm}</bdi></dd></div>
        <div><dt>${T2('רכיבים', 'Parts')}</dt><dd>${allParts().length}</dd></div>
      </dl></div>`;
    h += `<h2>${T2('היטלים', 'Projections')}</h2><div class="rp-views">${vw('front')}${vw('side')}${vw('top')}</div>`;
    h += `<div class="rp-legend">${allParts().map(c => `<span><i style="background:${c.color}"></i>${esc(nm(c))} <small><bdi>${dimTxt(c)}</bdi></small></span>`).join('')}</div>`;
    h += `<h2>${T2('רכיבים ומיקומם', 'Parts and their place')}</h2><table><tr><th></th><th>${T2('רכיב', 'Part')}</th><th>${T2('מידות', 'Size')} (${mm})</th><th>${T2('מקומו ולמה', 'Its place and why')}</th><th>${T2('מצב', 'Status')}</th></tr>${allParts().map(c => { const n = N.filter(x => x.uid === c.uid); return `<tr><td><span class="dot" style="background:${c.color}"></span></td><td><b>${esc(nm(c))}</b>${kindName(c.kind) !== nm(c) ? `<br><small>${esc(kindName(c.kind))}</small>` : ''}</td><td class="n">${dimTxt(c)}</td><td>${esc(partGuide(c)[0] || '-')}</td><td>${n.length ? `<span class="st-w">${esc(n[0].fix || n[0].text)}</span>` : `<span class="st-ok">✓ ${T2('תקין', 'OK')}</span>`}</td></tr>`; }).join('')}</table>`;
    // what was learned on the way: the reason behind each correction, once; otherwise the rules worth remembering
    const log = P.log || [], lessons = [...new Set(log.filter(e => e.type === 'rule' || e.type === 'fix').map(e => e.text))].slice(0, 5);
    const R = rulesNow().filter(r => r.on && r.why), present = R.filter(r => (!r.a || allParts().some(c => pick(r.a, c))) && (!r.b || allParts().some(c => pick(r.b, c)))).slice(0, 4);
    h += `<h2>${T2('מה למדתי במהלך העבודה', 'What I learned along the way')}</h2>`;
    if (lessons.length) h += `<ul class="rp-pts">${lessons.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    else h += `<p>${T2('הסידור עמד בדרישות בלי תיקונים. כללי התכן שכדאי לזכור מהמוצר הזה:', 'The layout met the requirements without corrections. Design rules worth remembering from this product:')}</p>`;
    if (!lessons.length && present.length) h += `<ul class="rp-pts">${present.map(r => `<li><b>${esc(ruleLabel(r))}</b> - ${esc(L2(r.why))}</li>`).join('')}</ul>`;
    h += `<footer class="rp-foot">${esc(t('disclaimer'))}</footer></div>`;
    return h;
  }
  /* ── the personal report: what the designer learned on the way ── */
  function personalHTML() {
    const pf = P.profile || {}, F = KB.FAMILIES[pf.family] || KB.FAMILIES.generic, log = P.log || [];
    const fixes = log.filter(e => e.type === 'fix'), rulesMet = log.filter(e => e.type === 'rule');
    const date = new Date().toLocaleDateString(lang === 'he' ? 'he-IL' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const prod = pf.name || (lang === 'he' ? F.he : F.en), snap = snapshot3D(560, 330);
    let h = `<style>${REP_CSS}</style><div class="rp rp-learn"><header class="rp-top"><span class="rp-brand">${esc(APP_NAME())}</span><span>${T2('מה למדתי', 'What I learned')}</span><span>${esc(date)}</span></header><h1>${esc(P.name || t('untitled'))}</h1><p class="rp-sub">${esc(prod)}</p>`;
    if (snap) h += `<div class="rp-hero"><img src="${snap}" alt=""></div>`;
    // the few principles that drive this kind of product
    h += `<h2>${T2('חשוב לדעת', 'Good to know')}</h2><ul class="rp-pts">${F.needs.slice(0, 4).map(n => `<li>${esc(L2(n))}</li>`).join('')}${(pf.cgWhy || F.cgWhy) ? `<li>${esc(L2(pf.cgWhy || F.cgWhy))}</li>` : ''}</ul>`;
    // what each correction taught: the reason behind it, once
    const lessons = [...new Set(rulesMet.map(e => e.text).concat(fixes.map(e => e.text)))].slice(0, 5);
    h += `<h2>${T2('מה למדתי מהתיקונים', 'What the corrections taught me')}</h2>${lessons.length ? `<ul class="rp-pts">${lessons.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${T2('הסידור עמד בדרישות בלי תיקונים.', 'The layout met the requirements without corrections.')}</p>`}`;
    // one line per kind of part: where it goes and why
    const seen = new Set(), rows = P.comps.filter(c => { const k = c.kind + (c.kind === 'other' ? nm(c) : ''); if (seen.has(k)) return false; seen.add(k); return true; })
      .map(c => { const pl = planFor(c), why = pl ? L2(pl.why) : partGuide(c)[0]; return why ? `<div><i style="background:${c.color}"></i><b>${esc(c.kind === 'other' ? nm(c) : kindName(c.kind))}</b><span>${esc(why)}</span></div>` : ''; }).join('');
    if (rows) h += `<h2>${T2('איפה כל רכיב ולמה', 'Where each part goes and why')}</h2><div class="rp-why">${rows}</div>`;
    h += `<h2>${T2('המסקנות שלי', 'My conclusions')}</h2><div class="rp-notes"></div>`;
    h += `<footer class="rp-foot">${esc(t('disclaimer'))}</footer></div>`;
    return h;
  }
  function openPersonal() { UI.repKind = 'personal'; $('#reportBody').innerHTML = personalHTML(); $('.sheet-bar b').textContent = T2('מה למדתי', 'What I learned'); $('#modal').hidden = false; }
  function openReport() { UI.repKind = 'meeting'; $('#reportBody').innerHTML = reportHTML(); $('.sheet-bar b').textContent = t('reportTitle'); $('#modal').hidden = false; }
  $('#btnCloseModal').onclick = () => $('#modal').hidden = true;
  $('#modal').onclick = e => { if (e.target.id === 'modal') $('#modal').hidden = true; };
  $('#btnCopyReport').onclick = async () => { await copy(reportText()); toast(t('copied')); };
  $('#btnPrint').onclick = () => {
    let printed = false; const mark = () => printed = true;
    window.addEventListener('beforeprint', mark, { once: true });
    try { window.print(); } catch (e) {}
    setTimeout(() => { if (!printed) toast(t('printBlocked'), 4500); window.removeEventListener('beforeprint', mark); }, 400);
  };

  /* ───────── example ───────── */
  function loadExample() {
    const ex = lang === 'he'
      ? { name: 'מנורת שולחן חכמה', desc: 'מנורת שולחן חכמה בצורת גליל, עם טבעת אור צבעונית בחלק העליון, רמקול להשמעת צלילי רקע, חיישן תנועה שמדליק אותה כשמתקרבים, ומסך קטן בחזית שמראה את השעה. נשלטת מאפליקציה בטלפון ונטענת ב-USB-C.' }
      : { name: 'Smart desk lamp', desc: 'A cylindrical smart desk lamp with a colour light ring on top, a speaker for ambient sounds, a motion sensor that turns it on when you approach, and a small front display showing the time. App-controlled from the phone, charges over USB-C.' };
    P = blank(); Object.assign(P, ex, { usage: 'desk', dimsSet: true, answers: { runtime: '24', sound: 'music' } }); P.env = Object.assign(P.env, { shape: 'cyl', W: 110, D: 110, H: 170 });
    P.example = true;
    UI.sel = null; UI.autoAddRecs = true; syncBriefFields(); showTab('brief'); renderAll();
    $('#btnAnalyze').click();
  }

  /* ═════════ panels: a Photoshop-style dock column by the icon rail + optional floating windows ═════════ */
  const TOPY = 50, GAP = 6, RAILW = 0;
  let LAYOUT = null, ZTOP = 10;
  const wsBox = () => { const r = $('#workspace').getBoundingClientRect(); return { w: r.width, h: r.height }; };
  const pel = n => $(`.fpanel[data-panel="${n}"]`);
  function defaultLayout() { return { dockW: 340, dock: ['brief'], p: { brief: { open: true, floating: false, weight: 1 } } }; }
  function loadLayout() {
    try { LAYOUT = JSON.parse(localStorage.getItem('tochen.layout2') || 'null'); } catch (e) { LAYOUT = null; }
    if (!LAYOUT || !LAYOUT.p || !LAYOUT.dock) LAYOUT = defaultLayout();
    Object.keys(LAYOUT.p).forEach(n => { LAYOUT.p[n].open = false; LAYOUT.p[n].floating = false; });
    if (!LAYOUT.p.brief) LAYOUT.p.brief = { weight: 1 };
    LAYOUT.p.brief.open = true; LAYOUT.dock = ['brief'].concat(LAYOUT.dock.filter(n => n !== 'brief'));
    layoutAll(); renderRail();
  }
  function saveLayout() { try { localStorage.setItem('tochen.layout2', JSON.stringify(LAYOUT)); } catch (e) {} }
  const colX = () => wsBox().w - RAILW - 8 - LAYOUT.dockW;
  const dockedOpen = () => LAYOUT.dock.filter(n => LAYOUT.p[n] && LAYOUT.p[n].open && !LAYOUT.p[n].floating);
  function layoutAll() {
    if (!LAYOUT) return;
    const ws = wsBox(), x = colX(), top = TOPY, bottom = ws.h - 8;
    const list = dockedOpen();
    const avail = bottom - top - GAP * Math.max(0, list.length - 1);
    const sumW = list.reduce((s, n) => s + (LAYOUT.p[n].weight || 1), 0) || 1;
    let y = top;
    list.forEach((n, i) => {
      const el = pel(n); if (!el) return;
      const h = i === list.length - 1 ? bottom - y : Math.max(120, Math.round(avail * (LAYOUT.p[n].weight || 1) / sumW));
      el.classList.add('open', 'docked'); el.classList.toggle('last', i === list.length - 1);
      Object.assign(el.style, { left: x + 'px', top: y + 'px', width: LAYOUT.dockW + 'px', height: h + 'px', zIndex: 5 });
      y += h + GAP;
    });
    Object.entries(LAYOUT.p).forEach(([n, L]) => {
      const el = pel(n); if (!el) return;
      if (!L.open) { el.classList.remove('open', 'docked'); return; }
      if (!L.floating) return;
      L.w = Math.max(240, Math.min(L.w || 320, ws.w - 80)); L.h = Math.max(140, Math.min(L.h || 420, ws.h - TOPY - 8));
      L.x = Math.max(-L.w + 80, Math.min(L.x, ws.w - RAILW - 60)); L.y = Math.max(TOPY - 6, Math.min(L.y, ws.h - 60));
      el.classList.add('open'); el.classList.remove('docked', 'last');
      Object.assign(el.style, { left: L.x + 'px', top: L.y + 'px', width: L.w + 'px', height: L.h + 'px', zIndex: 20 + (L.z || 1) });
    });
    const edge = $('#dockEdge');
    if (edge) { edge.hidden = !list.length; Object.assign(edge.style, { left: (x - 5) + 'px', top: top + 'px', height: (bottom - top) + 'px' }); }
    updateViewInsets();
  }
  // the views, the notice strip and the view switcher always use the free area left of the dock
  const CHATW = 340;
  function updateViewInsets() {
    const ws = wsBox(), right = dockedOpen().length ? LAYOUT.dockW + 16 : 0;
    const left = 0;
    $('#views').style.right = right + 'px'; $('#views').style.left = left + 'px';
    $('.notice').style.right = right + 'px'; $('.notice').style.left = left + 'px';
    const mid = left + (ws.w - RAILW - right - left) / 2;
    $('#viewSeg').style.left = mid + 'px';
    const hint = $('#viewHint'); if (hint) hint.style.left = mid + 'px';
    if (UI.lastInsets !== right + '|' + left) { UI.lastInsets = right + '|' + left; requestAnimationFrame(() => renderViews()); }
  }
  function openPanel(name, toggle) {
    let L = LAYOUT.p[name];
    if (!L) { L = LAYOUT.p[name] = { open: false, floating: false, weight: 1 }; }
    if (!LAYOUT.dock.includes(name)) LAYOUT.dock.push(name);
    if (toggle && L.open) L.open = false; else { L.open = true; L.z = ++ZTOP; }
    layoutAll(); saveLayout(); renderRail();
  }
  function renderRail() {
    if (!LAYOUT) return;
    $$('#rail button').forEach(b => b.classList.toggle('on', !!(LAYOUT.p[b.dataset.panel] && LAYOUT.p[b.dataset.panel].open)));
    const rb = $('#rbParts'); if (rb) rb.textContent = P.comps.length ? P.comps.length + (P.parked.length ? '+' + P.parked.length : '') : '';
    const rp = $('#rbPart'); if (rp) rp.style.display = UI.sel ? '' : 'none';
    const rs = $('#rbShell'); if (rs) rs.style.display = P.shell && P.shell.on ? '' : 'none';
    const tb = $('#tShellView'); if (tb) { tb.classList.toggle('on', !!(P.shell && P.shell.on)); tb.disabled = !P.comps.length; }
  }
  $('#rail').addEventListener('click', e => { const b = e.target.closest('button[data-panel]'); if (b) openPanel(b.dataset.panel, true); });
  // drop indicator for docking
  const ind = document.createElement('div'); ind.className = 'dock-ind'; ind.hidden = true; $('#panels').appendChild(ind);
  const edgeEl = document.createElement('div'); edgeEl.id = 'dockEdge'; edgeEl.className = 'dock-edge'; $('#panels').appendChild(edgeEl);
  function dropIndex(py) {
    const list = dockedOpen(); let idx = list.length;
    for (let i = 0; i < list.length; i++) { const el = pel(list[i]); const r = el.offsetTop + el.offsetHeight / 2; if (py < r) { idx = i; break; } }
    return { list, idx };
  }
  $$('.fpanel').forEach(el => {
    const name = el.dataset.panel;
    el.addEventListener('pointerdown', () => { const L = LAYOUT.p[name]; if (L && L.floating && L.z !== ZTOP) { L.z = ++ZTOP; el.style.zIndex = 20 + L.z; } }, true);
    $('.fp-min', el).onclick = () => openPanel(name, true);
    const rs = document.createElement('div'); rs.className = 'fp-rs'; el.appendChild(rs);
    // drag header: move, undock, re-dock or reorder
    const head = $('.fp-h', el);
    head.addEventListener('pointerdown', e => {
      if (e.target.closest('button') || e.button !== 0 || document.body.classList.contains('wiz')) return;
      const L = LAYOUT.p[name], wsr = $('#workspace').getBoundingClientRect();
      const r0 = el.getBoundingClientRect(), offX = e.clientX - r0.left, offY = e.clientY - r0.top;
      let moved = false;
      head.setPointerCapture(e.pointerId);
      const mv = ev => {
        if (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 5) return;
        moved = true;
        el.classList.add('dragging'); el.style.zIndex = 60;
        const px = ev.clientX - wsr.left, py = ev.clientY - wsr.top;
        el.style.left = (px - offX) + 'px'; el.style.top = Math.max(TOPY - 6, py - offY) + 'px';
        if (el.classList.contains('docked')) el.style.width = LAYOUT.dockW + 'px';
        const overDock = px > colX() - 30 && px < wsBox().w - RAILW;
        if (overDock) {
          const { list, idx } = dropIndex(py);
          const others = list.filter(n => n !== name);
          const ref = idx < list.length ? pel(list[idx]) : null;
          const y = ref && list[idx] !== name ? ref.offsetTop - GAP / 2 - 2 : (others.length ? (pel(others[others.length - 1]).offsetTop + pel(others[others.length - 1]).offsetHeight + 2) : TOPY);
          Object.assign(ind.style, { left: colX() + 'px', width: LAYOUT.dockW + 'px', top: y + 'px' }); ind.hidden = false;
        } else ind.hidden = true;
      };
      const up = ev => {
        head.removeEventListener('pointermove', mv); head.removeEventListener('pointerup', up);
        ind.hidden = true; el.classList.remove('dragging');
        if (!moved) return;
        const px = ev.clientX - wsr.left, py = ev.clientY - wsr.top;
        if (px > colX() - 30 && px < wsBox().w - RAILW) {
          const { list, idx } = dropIndex(py);
          const target = idx < list.length ? list[idx] : null;
          LAYOUT.dock = LAYOUT.dock.filter(n => n !== name);
          if (target && target !== name) LAYOUT.dock.splice(LAYOUT.dock.indexOf(target), 0, name); else if (!target) LAYOUT.dock.push(name); else LAYOUT.dock.splice(Math.min(idx, LAYOUT.dock.length), 0, name);
          L.floating = false;
        } else {
          L.floating = true; L.x = px - offX; L.y = Math.max(TOPY - 6, py - offY); L.w = el.offsetWidth; L.h = el.offsetHeight; L.z = ++ZTOP;
        }
        layoutAll(); saveLayout();
      };
      head.addEventListener('pointermove', mv); head.addEventListener('pointerup', up);
    });
    // bottom edge: resize (between docked panels, or a floating window)
    rs.addEventListener('pointerdown', e => {
      e.preventDefault(); rs.setPointerCapture(e.pointerId);
      const L = LAYOUT.p[name], sy = e.clientY, sx = e.clientX;
      const list = dockedOpen(), i = list.indexOf(name), nextName = list[i + 1];
      const h0 = el.offsetHeight, hn0 = nextName ? pel(nextName).offsetHeight : 0, w0 = el.offsetWidth;
      const mv = ev => {
        const dy = ev.clientY - sy;
        if (L.floating) { L.h = Math.max(140, h0 + dy); L.w = Math.max(240, w0 + (ev.clientX - sx) * (document.documentElement.dir === 'rtl' ? -1 : 1)); layoutAll(); return; }
        if (!nextName) return;
        const a = Math.max(120, Math.min(h0 + hn0 - 120, h0 + dy)), b = h0 + hn0 - a;
        // convert the two heights back into weights, keeping the others unchanged
        const sumOthers = list.filter(n => n !== name && n !== nextName).reduce((s, n) => s + pel(n).offsetHeight, 0);
        list.forEach(n => { LAYOUT.p[n].weight = n === name ? a : n === nextName ? b : pel(n).offsetHeight; });
        void sumOthers; layoutAll();
      };
      const up = () => { rs.removeEventListener('pointermove', mv); rs.removeEventListener('pointerup', up); saveLayout(); };
      rs.addEventListener('pointermove', mv); rs.addEventListener('pointerup', up);
    });
  });
  // dock width: drag the column's inner edge
  edgeEl.addEventListener('pointerdown', e => {
    e.preventDefault(); edgeEl.setPointerCapture(e.pointerId);
    const sx = e.clientX, w0 = LAYOUT.dockW;
    const mv = ev => { LAYOUT.dockW = Math.max(260, Math.min(560, w0 - (ev.clientX - sx))); layoutAll(); };
    const up = () => { edgeEl.removeEventListener('pointermove', mv); edgeEl.removeEventListener('pointerup', up); saveLayout(); };
    edgeEl.addEventListener('pointermove', mv); edgeEl.addEventListener('pointerup', up);
  });
  window.addEventListener('resize', () => layoutAll());
  $('#btnResetLayout').onclick = () => { $('#fileMenu').hidden = true; LAYOUT = defaultLayout(); layoutAll(); saveLayout(); renderRail(); };
  $('#btnShareTop').onclick = () => openPanel('export');

  /* ═════════ STL shell ═════════ */
  let STLRAW = null, STLD = null;
  const STL = window.TOCHEN_STL;
  const stlDisp = () => (P.env.shape === 'stl' && STLD ? STLD.disp : null);
  function b64FromBuf(buf) { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
  function bufFromB64(b) { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; }
  function clearSTL() { STLRAW = null; STLD = null; E.setSTL(null); }
  function restoreSTL() { restoreMeshes(); if (P.stl && P.stl.b64) { try { STLRAW = STL.parseSTL(bufFromB64(P.stl.b64)); applySTL(true); } catch (e) { STLRAW = null; } } }
  function applySTL(quiet) {
    if (!STLRAW || !P.stl) { renderSTLInfo(); return; }
    const scale = { mm: 1, cm: 10, in: 25.4, m: 1000 }[P.stl.unit || 'mm'] * (P.stl.fit || 1);
    STLD = STL.load(STLRAW, { scale, rx: P.stl.rx, ry: P.stl.ry, rz: P.stl.rz, R: P.stl.R || null, wall: P.env.wall }); UI.stlGen = (UI.stlGen || 0) + 1;
    E.setSTL(STLD);
    Object.assign(P.env, { shape: 'stl', W: STLD.W, D: STLD.D, H: STLD.H, locked: true });
    P.dimsSet = true; P.minSize = null;
    if (!quiet) {
      if (!STLD.vol.ok) toast(t('stlEmpty'), 4000);
      if (P.comps.some(c => !E.isValid(P, c))) { const r = E.arrange(P, {}); parkOverflow(r.overflow.concat(P.comps.filter(c => !E.isValid(P, c)).map(c => c.uid))); }
      UI.cam2d = freshCams(); ensureCam3d(true);
    }
    renderSTLInfo(); syncBriefFields(); renderCompList(); renderGate(); if (!quiet) renderAll();
  }
  // stretch a lighter copy back to the original's exact outer box (the simplification rounds the extremes in a little)
  function fitBox(t, ref) {
    const bb = s => { const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < s.length; i += 3) for (let k = 0; k < 3; k++) { if (s[i + k] < mn[k]) mn[k] = s[i + k]; if (s[i + k] > mx[k]) mx[k] = s[i + k]; } return [mn, mx]; };
    const [a0, a1] = bb(t), [b0, b1] = bb(ref), o = new Float32Array(t.length);
    for (let i = 0; i < t.length; i += 3) for (let k = 0; k < 3; k++) { const s = (b1[k] - b0[k]) / ((a1[k] - a0[k]) || 1); o[i + k] = b0[k] + (t[i + k] - a0[k]) * s; }
    return o;
  }
  function onSTLFile(file) {
    if (!file) return;
    $('#stlInfo').innerHTML = `<div class="stlinfo"><span class="spinner"></span>${esc(t('stlLoading'))}</div>`;
    const fr = new FileReader();
    if (M3D.isCAD(file.name)) { $('#stlInfo').innerHTML = cadHelp(file.name); return; }
    fr.onload = () => setTimeout(async () => {
      try { STLRAW = await M3D.parse3D(fr.result, file.name); } catch (e) { $('#stlInfo').innerHTML = e && e.code === 'cad' ? cadHelp(file.name) : `<div class="status err">${esc(t('fileBad'))}</div>`; return; }
      let mx = 0; for (let i = 0; i < STLRAW.length; i++) mx = Math.max(mx, Math.abs(STLRAW[i]));
      pushUndo();
      nameFromFile(file);
      // a very heavy file is kept with the project as a lighter copy of the same shape and the exact same outer size
      let keep = STLRAW; if (STLRAW.length / 9 > 70000) keep = fitBox(STL.decimate(STLRAW, 320, 70000), STLRAW);
      const bin = STL.stlBinary(keep, 'product'); P.stl = { name: file.name, unit: fileUnit(file.name) || (mx < 1.5 ? 'm' : 'mm'), rx: 0, ry: 0, rz: 0, b64: bin.byteLength < 4.5e6 ? b64FromBuf(bin) : null };
      applySTL();
      // the product first appears in 3D
      UI.view = 'iso'; $$('#viewSeg button').forEach(x => x.classList.toggle('on', x.dataset.v === 'iso')); ensureCam3d(true); renderAll();
    }, 20);
    fr.readAsArrayBuffer(file);
  }
  function renderSTLInfo() {
    const host = $('#stlInfo'); if (!host) return;
    if (!P.stl) { host.innerHTML = ''; return; }
    if (!STLD) { host.innerHTML = `<div class="stlinfo">${esc(P.stl.name)}<br>${esc(t('stlReupload'))}</div>`; return; }
    host.innerHTML = `<div class="stlinfo"><div>📐 <b>${esc(P.stl.name)}</b></div>
      <div>${esc(t('stSize'))}: <b>${f1(STLD.W)} × ${f1(STLD.D)} × ${f1(STLD.H)} mm</b></div>
      <div>${esc(t('stlInner'))}: <b>${fmt(STLD.vol.innerVol / 1e6, 2)} L</b> · <span class="mono-s">${STLD.triCount.toLocaleString()} ${esc(t('stlTris'))}</span></div>
      <div class="stlrow"><label>${esc(t('stlUnits'))}</label><select id="stlUnit">${['mm', 'cm', 'in', 'm'].map(u => `<option ${P.stl.unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select>
        <span>${esc(t('stlRot'))}</span><button data-r="rx">X 90°</button><button data-r="ry">Y 90°</button><button data-r="rz">Z 90°</button></div>
      <div class="stlrow"><button class="small ${UI.markMode === 'base' ? 'primary' : ''}" data-mark="base">${UI.markMode === 'base' ? T2('לחצי על הפאה במוצר…', 'Click the face on the product…') : T2('בחירת פאה שתיצמד לרצפה', 'Pick the face that sits on the floor')}</button></div>
      <div class="stlrow"><button class="ghost small" id="stlRemove">✕ ${esc(t('stlRemove'))}</button></div></div>`;
    $('#stlUnit').onchange = e => { pushUndo(); P.stl.unit = e.target.value; busy(() => applySTL()); };
    // a quarter turn; after a free turn (a chosen floor face) it is added on top of it
    const QR = { rx: [1, 0, 0, 0, 0, -1, 0, 1, 0], ry: [0, 0, 1, 0, 1, 0, -1, 0, 0], rz: [0, -1, 0, 1, 0, 0, 0, 0, 1] };
    $$('[data-r]', host).forEach(b => b.onclick = () => {
      pushUndo();
      if (P.stl.R) { const q = QR[b.dataset.r], O = P.stl.R, N = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let m = 0; m < 3; m++) N[i * 3 + j] += q[i * 3 + m] * O[m * 3 + j]; P.stl.R = N; }
      else P.stl[b.dataset.r] = ((P.stl[b.dataset.r] || 0) + 1) % 4;
      P.stl.baseSet = false;
      busy(() => applySTL());
    });
    $('#stlRemove').onclick = () => { pushUndo(); P.stl = null; clearSTL(); UI.formMode = 'stl'; Object.assign(P.env, { shape: 'box', locked: false }); if (P.comps.some(c => !E.isValid(P, c))) { const r = E.arrange(P, {}); parkOverflow(r.overflow.concat(P.comps.filter(c => !E.isValid(P, c)).map(c => c.uid))); } ensureCam3d(true); syncBriefFields(); renderAll(); };
  }
  $('#stlInput').onchange = e => { onSTLFile(e.target.files[0]); e.target.value = ''; };
  const stlDrop = $('#stlDrop');
  // the empty stage itself takes the product file: drag it in or click
  const vw = $('#views');
  ['dragenter', 'dragover'].forEach(ev => vw.addEventListener(ev, e => { if (!document.body.classList.contains('noprod')) return; e.preventDefault(); vw.classList.add('dropping'); }));
  ['dragleave', 'drop'].forEach(ev => vw.addEventListener(ev, e => { if (ev === 'dragleave' && vw.contains(e.relatedTarget)) return; vw.classList.remove('dropping'); }));
  vw.addEventListener('drop', e => {
    if (!document.body.classList.contains('noprod')) return; e.preventDefault();
    const f = e.dataTransfer.files[0]; if (!f) return;
    if (!/\.(stl|3mf)$/i.test(f.name)) { toast(T2('אפשר לגרור לכאן רק קובץ STL או 3MF', 'Only an STL or 3MF file can be dropped here'), 2600); return; }
    onSTLFile(f);
  });
  vw.addEventListener('click', e => { if (e.target.closest('.stage-empty')) $('#stlInput').click(); });
  ['dragenter', 'dragover'].forEach(ev => stlDrop.addEventListener(ev, e => { e.preventDefault(); stlDrop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => stlDrop.addEventListener(ev, e => { e.preventDefault(); stlDrop.classList.remove('over'); }));
  stlDrop.addEventListener('drop', e => onSTLFile(e.dataTransfer.files[0]));
  $('#formSeg').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.v === 'dims' && P.stl) { confirmBox(t('stlRemove') + '?', () => $('#stlRemove').click()); return; }
    UI.formMode = b.dataset.v; syncBriefFields();
  });

  /* ═════════ recommendations ═════════ */
  function renderRecs() {
    const host = $('#recs'); if (!host) return;
    const R = P.recs || [];
    if (!R.length) { host.innerHTML = ''; return; }
    const open = R.filter(c => !c._added).length;
    host.innerHTML = `<div class="recs"><div class="recs-h"><span>${esc(t('recsTitle'))}</span></div><p class="hint" style="margin-top:0">${esc(t('recsHint'))}</p>` +
      R.map((c, i) => `<label class="rec ${c._added ? 'added' : ''}"><input type="checkbox" data-ri="${i}" ${!c._added && c._on !== false ? 'checked' : ''} ${c._added ? 'disabled' : ''}><div class="thumb">${thumbOf(c, 40)}</div><div><b>${esc(nm(c))}</b><span class="meta">${f1(c.w)}×${f1(c.d)}×${f1(c.h)} mm</span>${c._added ? ` · <span class="meta">${esc(t('alreadyIn'))}</span>` : ''}<small>${esc(L(c.reason))}</small>${recSrc(c)}</div></label>`).join('') +
      (open ? `<div class="recs-btns"><button class="primary" id="recAdd">${esc(t('addSel'))}</button></div>` : '') + `</div>`;
    const btn = $('#recAdd'); if (btn) btn.onclick = () => { const sel = R.filter((c, i) => !c._added && $(`#recs input[data-ri="${i}"]`).checked); if (sel.length) addParts(sel); };
    $$('#recs input[data-ri]').forEach(cb => cb.onchange = () => { R[+cb.dataset.ri]._on = cb.checked; save(); });
  }
  function recSrc(c) {
    const sp = c.catId && C.BY_ID[c.catId]; if (!sp) return '';
    if (sp.src) return `<span class="src ok">✓ ${sp.url ? `<a href="${sp.url}" target="_blank" rel="noopener" style="color:inherit">${esc(t('srcOk', sp.src))}</a>` : esc(t('srcOk', sp.src))}</span>`;
    return `<span class="src">${esc(sp.apx ? t('srcApx') : t('srcTyp'))}</span>`;
  }
  function addParts(list) {
    if (!list.length) return;
    pushUndo();
    const have = new Set(allParts().map(c => c.catId).filter(Boolean)), skipped = list.filter(c => have.has(c.catId));
    list = list.filter(c => !have.has(c.catId));
    if (skipped.length) toast(t('dupSkipped', skipped.map(c => nm(c)).join(', ')), 4500);
    if (!list.length) { skipped.forEach(c => c._added = true); renderRecs(); return; }
    const fresh = list.map(c => { const n = JSON.parse(JSON.stringify(c)); delete n._added; delete n._on; n.uid = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); return n; });
    const env0 = Object.assign({}, P.env), canGrow = !P.env.locked && P.env.shape !== 'stl';
    if (!P.comps.length && !P.parked.length) {
      P.comps = fresh;
      const r = canGrow ? E.autoSize(P, 'grow') : E.arrange(P, {});
      parkOverflow((r.overflow || []).concat(P.comps.filter(c => !E.isValid(P, c)).map(c => c.uid)));
    } else {
      fresh.sort((a, b) => b.w * b.d * b.h - a.w * a.d * a.h).forEach(c => { P.comps.push(c); if (!placeWithOthersFixed(c)) parkOverflow([c.uid]); });
      if (P.parked.length && canGrow) { P.comps = allParts(); P.parked = []; const r = E.autoSize(P, 'grow'); parkOverflow((r.overflow || []).concat(P.comps.filter(c => !E.isValid(P, c)).map(c => c.uid))); }
    }
    list.forEach(c => c._added = true);
    if (P.parked.length && (P.env.locked || P.env.shape === 'stl')) P.minSize = E.minSize({ usage: P.usage, env: P.env, comps: allParts() });
    syncBriefFields(); renderRecs(); renderAll();
    const grew = P.env.W > env0.W + 0.5 || P.env.D > env0.D + 0.5 || P.env.H > env0.H + 0.5;
    toast(P.parked.length ? t('notFit') : grew ? t('grew') + `${f1(P.env.W)}×${f1(P.env.D)}×${f1(P.env.H)} mm` : t('recsDone'), 3500);
  }

  /* ═════════ smart search (autocomplete) ═════════ */
  const NORM = s => String(s || '').toLowerCase().replace(/[ךםןףץ]/g, ch => ({ 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' })[ch]).replace(/["'״׳`]/g, '');
  const SYN = {
    'bat-cyl': 'סוללה סוללות בטריה ליתיום גלילית battery batteries cell li-ion lithium', 'bat-flat': 'סוללה סוללות בטריה שטוחה ליפו פאוץ battery lipo pouch flat', 'bat-prim': 'סוללה סוללות בטריה אלקליין עט מטבע battery aa aaa 9v coin alkaline',
    port: 'שקע מחבר כניסה יוסבי usb טעינה port connector socket jack', charger: 'טעינה מטען הגנה charger charging bms wireless qi אלחוטית', reg: 'ממיר מתח וסת ספק regulator converter boost buck step', psu: 'ספק חשמל 230 מתח רשת power supply psu mains ac',
    'mcu-small': 'בקר מיקרו מעבד מוח ארדואינו controller mcu microcontroller esp32 wifi bluetooth בלוטות', 'mcu-mid': 'בקר מיקרו מעבד מוח ארדואינו controller mcu arduino esp32 pico', 'mcu-big': 'בקר ארדואינו arduino uno mega controller', sbc: 'מחשב מחשב-זעיר raspberry pi linux computer sbc', 'mcu-cam': 'מצלמה בקר camera esp32-cam',
    'disp-s': 'מסך תצוגה צג אולד display screen oled lcd', 'disp-m': 'מסך תצוגה צג צבעוני מגע display screen tft lcd touch', 'disp-l': 'מסך תצוגה צג גדול מגע display screen hdmi touch', 'disp-epd': 'מסך דיו נייר אלקטרוני e-ink epaper eink display',
    btn: 'כפתור לחצן מקש button push key tactile touch', knob: 'חוגה בורר כפתור-סיבובי פוטנציומטר ווליום knob encoder potentiometer dial', switch: 'מתג הדלקה כיבוי switch toggle rocker on-off',
    presence: 'חיישן תנועה נוכחות pir motion presence radar', distance: 'חיישן מרחק קרבה distance ultrasonic tof proximity', climate: 'חיישן טמפרטורה לחות חום temperature humidity thermometer', air: 'חיישן אוויר זיהום עשן גז air quality co2 gas smoke dust',
    imu: 'חיישן תאוצה סיבוב הטיה ג׳יירו imu gyro accelerometer tilt', mic: 'מיקרופון הקלטה mic microphone', cam: 'מצלמה camera', light: 'חיישן אור light sensor ldr', weigh: 'משקל שקילה תא-עומס load cell scale weight',
    spk: 'רמקול שמע צליל מוזיקה speaker audio sound music', amp: 'מגבר שמע נגן amplifier audio mp3', vib: 'רטט ויברציה vibration haptic', dcmotor: 'מנוע גיר גלגל motor dc gear wheel', servo: 'סרוו מנוע זרוע servo', stepper: 'מנוע צעד סטפר stepper',
    pump: 'משאבה מים נוזל אוויר pump water liquid air', mist: 'ערפל אדים מפזר לחלוח mist atomizer humidifier diffuser', 'drv-dc': 'דרייבר בקר-מנוע מוספט driver mosfet h-bridge', 'drv-step': 'דרייבר מנוע-צעד stepper driver', relay: 'ממסר relay',
    fan: 'מאוורר קירור אוורור מפוח fan cooling blower', hs: 'צלע קירור heatsink', heater: 'חימום מחמם גוף-חימום heater heating ptc peltier', led: 'נורה לד נורית led light', ring: 'טבעת לדים תאורה ring neopixel light', strip: 'פס לדים תאורה strip matrix led light'
  };
  const searchIndex = C.LIST.map(c => ({ c, name: NORM(c.he + ' ' + c.en), all: NORM([c.he, c.en, c.id, SYN[c.g] || '', C.CATS[c.cat].he, C.CATS[c.cat].en].join(' ')) }));
  function searchParts(q) {
    const toks = NORM(q).split(/\s+/).filter(Boolean); if (!toks.length) return [];
    const out = [];
    searchIndex.forEach(it => {
      let sc = 0;
      for (const tk of toks) {
        if (it.name.includes(tk)) sc += it.name.startsWith(tk) ? 5 : 4;
        else if (it.all.includes(tk)) sc += 2;
        else if (tk.length > 3 && it.all.includes(tk.slice(0, -1))) sc += 1;
        else return;
      }
      out.push({ c: it.c, sc });
    });
    return out.sort((a, b) => b.sc - a.sc || a.c.w * a.c.d * a.c.h - b.c.w * b.c.d * b.c.h);
  }
  function hl(text, q) { let h = esc(text); NORM(q).split(/\s+/).filter(x => x.length > 1).forEach(tk => { const i = NORM(text).indexOf(tk); if (i >= 0) { const raw = text.substr(i, tk.length); h = h.replace(esc(raw), `<mark>${esc(raw)}</mark>`); } }); return h; }
  function renderAC() {
    const q = $('#libSearch').value.trim(), box = $('#ac');
    if (!q) { box.hidden = true; return; }
    const res = searchParts(q).slice(0, 8);
    const groups = {}; res.forEach(r => { const k = r.c.cat; groups[k] = (groups[k] || 0) + 1; });
    const topCat = Object.keys(groups).sort((a, b) => groups[b] - groups[a])[0];
    let h = res.length ? `<div class="ac-h">${topCat ? esc(C.CATS[topCat][lang]) + ' · ' : ''}${searchParts(q).length} ${lang === 'he' ? 'אפשרויות' : 'options'}</div>` : `<div class="ac-h">${esc(t('acNone'))}</div>`;
    h += res.map(r => `<div class="ac-i" data-id="${r.c.id}"><div class="thumb">${R3.thumbSVG(r.c.id, 34)}</div><div><b>${hl(lang === 'en' ? r.c.en : r.c.he, q)}</b><small>${r.c.w}×${r.c.d}×${r.c.h} mm${r.c.wh ? ' · ' + r.c.wh + 'Wh' : ''}${r.c.power ? ' · ' + r.c.power + 'W' : ''}</small></div><span class="plus">+</span></div>`).join('');
    h += `<div class="ac-custom" id="acCustom">${esc(t('acCustom', q)).replace(esc(q), `<b>${esc(q)}</b>`)}</div>`;
    box.innerHTML = h; box.hidden = false;
    $$('.ac-i', box).forEach(el => el.onclick = () => { pushUndo(); placeNew(E.fromCatalog(el.dataset.id)); box.hidden = true; });
    $('#acCustom').onclick = () => { box.hidden = true; $('#customBox').open = true; $('#cName').value = q; $('#cName').dispatchEvent(new Event('input')); $('#cW').focus(); };
  }
  function guessShape(name) {
    const n = NORM(name);
    const R = [[/סולל|בטרי|battery|cell|18650|21700|aa\b/, { m: /שטוח|lipo|ליפו|pouch|flat/.test(n) ? 'pouch' : 'cell', cat: 'power' }], [/מסכ|תצוג|display|screen|lcd|oled/, { m: 'display', cat: 'display', face: 'front' }],
      [/רמקול|speaker|buzzer|זמזמ/, { m: 'speaker', cat: 'audio', face: 'any' }], [/מאוורר|fan|blower|מפוח/, { m: 'fan', cat: 'thermal', face: 'any' }], [/מנוע|motor|servo|סרוו/, { m: 'motor', cat: 'motion' }],
      [/משאב|pump/, { m: 'pump', cat: 'motion' }], [/כפתור|לחצנ|button|switch|מתג/, { m: 'tact', cat: 'input', face: 'any' }], [/מגנט|magnet|דיסק|disc|coin/, { m: 'disc', cat: 'conn' }],
      [/לד|נור|led|lamp/, { m: 'led', cat: 'light', face: 'any' }], [/כרטיס|בקר|חיישנ|מודול|board|pcb|sensor|module|controller|chip/, { m: 'board', cat: 'control' }]];
    for (const [re, v] of R) if (re.test(n)) return v;
    return { m: 'block', cat: 'custom' };
  }
  function customPreview() {
    const w = +$('#cW').value, d = +$('#cD').value, h = +$('#cH').value;
    if (!(w > 0 && d > 0 && h > 0)) { $('#cPrev').innerHTML = ''; return; }
    $('#cPrev').innerHTML = R3.thumbComp(E.custom('x', w, d, h, { m: $('#cShape').value, cat: guessShape($('#cName').value).cat }), 64);
  }

  /* ═════════ internal plastics (inner shell) ═════════ */
  const PL = window.TOCHEN_PLASTICS;
  let shellRes = null, shellKey = '';
  function shellState() {
    if (!P.shell) P.shell = { on: false, opts: null, show: { parts: true, inner: true, cover: false, explode: false } };
    if (!P.shell.opts) P.shell.opts = PL.defaults(P);
    if (!P.shell.show) P.shell.show = { parts: true, inner: true, cover: false, explode: false };
    return P.shell;
  }

  /* ───────── uploaded parts: one STL per part, real dimensions ───────── */
  const MESHES = window.TOCHEN_MESHES = window.TOCHEN_MESHES || {}, RAWS = {};
  const UNIT_K = { mm: 1, cm: 10, in: 25.4, m: 1000 };
  const KINDS = ['pcb', 'batcyl', 'pouch', 'motor', 'heater', 'fan', 'display', 'button', 'switch', 'port', 'usbc', 'cable', 'speaker', 'mic', 'led', 'wireless', 'sensor', 'other'];
  const KIND_CAT = { pcb: 'control', batcyl: 'power', pouch: 'power', motor: 'motion', heater: 'power', display: 'display', button: 'input', switch: 'input', port: 'conn', usbc: 'conn', cable: 'conn', speaker: 'audio', mic: 'audio', led: 'display', wireless: 'control', fan: 'thermal', sensor: 'sensor', other: 'custom' };
  const KIND_FACE = { display: 'any', button: 'any', switch: 'any', port: 'any', usbc: 'any', cable: 'any' };
  // a first guess from the file name only - shown as a guess, the user confirms it
  function guessKind(n) {
    n = n.toLowerCase();
    const rx = [[/usb.?c|type.?c|c.?type|usb.?(female|receptacle)|(female|receptacle).?usb|charging.?port|טעינה/, 'usbc'], [/driver|woofer|tweeter|speaker|דרייבר|רמקול/, 'speaker'], [/pcb|board|esp|arduino|nano|pico|mcu|controller|כרטיס/, 'pcb'], [/18650|21700|14500|cell|\baa+\b|cr2032|coin/, 'batcyl'], [/lipo|li-po|pouch|battery|batt|סוללה/, 'pouch'], [/motor|מנוע/, 'motor'], [/oled|lcd|tft|display|screen|מסך/, 'display'], [/button|btn|tact|כפתור/, 'button'], [/switch|toggle|rocker|מתג/, 'switch'], [/jack|port|socket|connector|dc.?in|שקע/, 'port'], [/speaker|spk|buzzer|רמקול/, 'speaker'], [/fan|מאוורר/, 'fan'], [/sensor|pir|tof|חיישן/, 'sensor'], [/heat|heater|ptc|nichrome|חימום|גוף.?חימום/, 'heater'], [/mic|מיקרופון/, 'mic'], [/led|נורית/, 'led'], [/cable|cord|כבל/, 'cable'], [/bt|ble|bluetooth|wifi|wi-fi|esp|wireless|אלחוט/, 'wireless']];
    const hit = rx.find(([r]) => r.test(n)); return hit ? hit[1] : 'other';
  }
  function detectUnit(raw) { let mx = 0; for (let i = 0; i < raw.length; i++) mx = Math.max(mx, Math.abs(raw[i])); return mx < 1.5 ? 'm' : 'mm'; }
  function meshLoad(c, raw) {
    const part = STL.loadPart(raw, UNIT_K[c.mesh.unit] || 1);
    MESHES[c.meshId] = part; RAWS[c.meshId] = raw;
    const W = +part.W.toFixed(2), D = +part.D.toFixed(2), H = +part.H.toFixed(2);
    Object.assign(c, { w: W, d: D, h: H, base: { w: W, d: D, h: H }, perm: { x: 'w', y: 'd', z: 'h' }, out: 'z', rot: null });
    c.mesh.tris = part.triCount;
    // a 'battery' file shaped like a long round can is a cylindrical cell, not a flat pack
    const ds = [W, D, H].sort((p, q) => p - q);
    if (c.kind === 'pouch' && Math.abs(ds[0] - ds[1]) < ds[1] * 0.12 && ds[2] > ds[1] * 1.8) c.kind = 'batcyl';
    c.disc = isDisc(part);
  }
  // a flat round part (a round board, a round driver): its two wide sides are equal and no vertex reaches the corners of its box
  function isDisc(part) {
    const S = [part.W, part.D, part.H], th = S.indexOf(Math.min(...S)), ia = [0, 1, 2].filter(i => i !== th), A = S[ia[0]], B = S[ia[1]];
    if (Math.abs(A - B) > Math.max(A, B) * 0.06 || S[th] > Math.min(A, B) * 0.6) return false;
    const T = part.tris, mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < T.length; i += 3) for (let k = 0; k < 3; k++) { const v = T[i + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; }
    const ca = (mn[ia[0]] + mx[ia[0]]) / 2, cb = (mn[ia[1]] + mx[ia[1]]) / 2, ra = (mx[ia[0]] - mn[ia[0]]) / 2 || 1, rb = (mx[ia[1]] - mn[ia[1]]) / 2 || 1; let far = 0;
    for (let i = 0; i < T.length; i += 3) far = Math.max(far, Math.hypot((T[i + ia[0]] - ca) / ra, (T[i + ia[1]] - cb) / rb));
    return far < 1.08;
  }
  function restoreMeshes() { allParts().forEach(c => { if (c.meshId && !MESHES[c.meshId] && c.mesh && c.mesh.b64) { try { const raw = STL.parseSTL(bufFromB64(c.mesh.b64)); const part = STL.loadPart(raw, UNIT_K[c.mesh.unit] || 1); MESHES[c.meshId] = part; RAWS[c.meshId] = raw; if (c.disc == null) c.disc = isDisc(part); } catch (e) {} } }); }
  const meshMissing = c => !!c.meshId && !MESHES[c.meshId];
  function setKind(c, k) { c.kind = k; c.kindGuess = false; c.cat = KIND_CAT[k] || 'custom'; if (KIND_FACE[k] && !c.face) c.face = 'any'; if (!KIND_FACE[k] && c.face === 'any') c.face = null; if (!['batcyl', 'pouch'].includes(k)) c.userBattery = false; }
  const M3D = window.TOCHEN_MESH3D;
  // SolidWorks, STEP and other CAD files hold exact surfaces, not triangles: say how to export them
  // formats that state their unit: glTF is always metres, 3MF is converted to mm while reading
  const fileUnit = n => { const e = M3D.ext(n); return e === 'glb' || e === 'gltf' ? 'm' : e === '3mf' ? 'mm' : null; };
  function cadHelp(names) {
    return `<div class="cadhelp"><b>${esc(t('cadTitle'))}</b> <bdi>${esc(names)}</bdi><p>${esc(t('cadWhy'))}</p><ol>${t('cadSteps').map(x => `<li>${esc(x)}</li>`).join('')}</ol><small class="hint">${esc(t('cadNote'))}</small></div>`;
  }
  function readBuf(file) { return new Promise((ok, no) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = no; fr.readAsArrayBuffer(file); }); }
  async function onCompFiles(files) {
    files = [...(files || [])]; if (!files.length) return;
    const cad = files.filter(f => M3D.isCAD(f.name)); files = files.filter(f => !M3D.isCAD(f.name));
    if (cad.length) { $('#compCad').innerHTML = cadHelp(cad.map(f => f.name).join(', ')); } else $('#compCad').innerHTML = '';
    if (!files.length) return;
    if (!STLD) { toast(t('compNeedProd'), 4000); return; }
    const host = $('#compList'); host.insertAdjacentHTML('afterbegin', `<div class="stlinfo" id="compBusy"><span class="spinner"></span>${esc(t('compLoading'))}</div>`);
    pushUndo();
    const added = [], dupes = [];
    for (const f of files) {
      let buf, raw; try { raw = await M3D.parse3D(await readBuf(f), f.name); buf = STL.stlBinary(raw, 'part'); } catch (e) { toast(t('fileBad') + ': ' + f.name, 4000); continue; }
      const sel = $('#compUnit').value, unit = sel === 'auto' ? fileUnit(f.name) || (P.stl && P.stl.unit) || detectUnit(raw) : sel;
      const name = f.name.replace(/\.[^.]+$/, ''), kind = guessKind(name);
      if (allParts().some(q => q.mesh && q.mesh.name === f.name)) dupes.push(name);
      const c = E.custom(name, 10, 10, 10, { meshId: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind, kindGuess: true, cat: KIND_CAT[kind], face: KIND_FACE[kind] || null, weight: 0, mesh: { name: f.name, unit, b64: buf.byteLength < 1.5e6 ? b64FromBuf(buf) : null } });
      meshLoad(c, raw);
      c.weight = Math.round(c.w * c.d * c.h * 0.0012);
      P.comps.push(c); added.push(c);
      if (UI.stepNow < 3) stagePart(c);
    }
    const busyEl = $('#compBusy'); if (busyEl) busyEl.remove();
    if (!added.length) { cancelUndo(); return; }
    if (P.flow.arrangeOk) { P.flow.arrangeOk = false; invalidateReview(); }
    const out = []; added.filter(c => !c.staged).forEach(c => { if (!placeWithOthersFixed(c)) out.push(c.uid); });
    if (out.length) parkOverflow(out);
    if (added.some(c => c.staged)) ensureCam3d(true);
    UI.sel = added[added.length - 1].uid;
    renderAll(); renderCompList();
    toast(t('added') + added.map(nm).join(', ') + (out.length ? ' · ' + t('noRoomAdd') : '') + (added.some(c => c.staged) ? T2(' · יסודרו בתוך המוצר בשלב הבא', ' · arranged inside the product in the next step') : ''), 4500);
    if (dupes.length) setTimeout(() => toast(t('dupAdded', dupes[0], allParts().filter(q => q.mesh && q.mesh.name.replace(/\.[^.]+$/, '') === dupes[0]).length || 2), 4500), 1200);
  }
  function renderPartsActs() {
    const host = $('#partsActs'); if (!host) return;
    const n = allParts().length;
    host.innerHTML = '';
    const b = $('#partsOk'); if (b) b.onclick = () => goStep(3);
  }
  function renderCompList() {
    renderPartsActs();
    const host = $('#compList'); if (!host) return;
    const drop = $('#compDrop'); if (drop) drop.classList.toggle('disabled', !STLD);
    const list = allParts().filter(c => c.meshId || c.userGiven || c.catId);
    if (!list.length) { host.innerHTML = STLD ? '' : `<p class="hint">${esc(t('compNeedProd'))}</p>`; return; }
    const szc = P.parked.length ? sizeCtlHTML() : '';
    host.innerHTML = `<h4 class="clist-h">${T2('הרכיבים שנוספו', 'Parts added')} <span>${list.length}</span></h4>` + list.map(c => {
      const parked = P.parked.includes(c) && !c.staged, miss = meshMissing(c);
      return `<div class="crow ${isSel(c.uid) ? 'sel' : ''}" data-cu="${c.uid}">
        <div class="crow-h"><b class="crow-n" data-pick="${c.uid}">${esc(nm(c))}</b><span class="mono-s"><bdi>${f1(c.w)}×${f1(c.d)}×${f1(c.h)} mm</bdi></span><button class="del" data-cdel="${c.uid}" title="${esc(t('del'))}">✕</button></div>
        <div class="crow-b"><label class="cswatch" title="${T2('צבע הרכיב', 'Part colour')}" style="--c:${esc(c.color || '#888')}"><input type="color" data-ccol="${c.uid}" value="${esc(c.color || '#888888')}"></label><select data-ckind="${c.uid}">${KINDS.map(k => `<option value="${k}" ${c.kind === k ? 'selected' : ''}>${esc(kindName(k))}</option>`).join('')}</select>
        ${c.mesh ? `<select data-cunit="${c.uid}" ${RAWS[c.meshId] ? '' : 'disabled'}>${Object.keys(UNIT_K).map(u => `<option ${c.mesh.unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select>` : ''}</div>
        ${['batcyl', 'pouch'].includes(c.kind) ? `<label class="chk"><input type="checkbox" data-cbat="${c.uid}" ${c.userBattery ? 'checked' : ''}>${esc(t('userBat'))}</label>` : ''}
        ${c.kindGuess ? `<small class="hint">${esc(lang === 'he' ? 'הסוג זוהה לפי שם הקובץ - יש לאמת' : 'Type guessed from the file name - confirm or change it')}</small>` : ''}
        ${!c.meshId ? `<small class="hint warnt">${esc(lang === 'he' ? 'רכיב מגרסה קודמת ללא קובץ - יש להעלות את קובץ הרכיב' : 'Part from an older version, without an STL - upload its file')}</small>` : ''}
        ${miss ? `<small class="hint warnt">${esc(t('compMissing'))}</small>` : ''}${parked ? `<small class="hint warnt">${T2('לא נכנס למוצר בגודלו הנוכחי - ניתן להגדיל את המוצר (למטה)', 'Does not fit at the current size - the product can be enlarged (below)')}</small>` : ''}</div>`;
    }).join('') + szc;
  }
  ['#stlInput', '#compInput'].forEach(id => { const el = $(id); if (el) el.accept = M3D.ACCEPT; });
  (function bindComps() {
    const inp = $('#compInput'), drop = $('#compDrop');
    inp.onchange = e => { onCompFiles(e.target.files); e.target.value = ''; };
    ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
    drop.addEventListener('drop', e => onCompFiles(e.dataTransfer.files));
    const host = $('#compList');
    host.addEventListener('click', e => {
      const d = e.target.closest('[data-cdel]'); if (d) { removePart(d.dataset.cdel); renderCompList(); return; }
      const pk = e.target.closest('[data-pick]'); if (pk) { if (e.ctrlKey || e.metaKey || e.shiftKey) toggleSel(pk.dataset.pick); else selectPart(pk.dataset.pick); renderAll(); renderCompList(); }
    });
    host.addEventListener('input', e => { const el = e.target; if (!el.dataset.ccol) return; const c = allParts().find(q => q.uid === el.dataset.ccol); if (!c) return; c.color = el.value; c.colorUser = true; el.parentNode.style.setProperty('--c', el.value); renderViews(); });
    host.addEventListener('change', e => {
      const el = e.target, find = u => allParts().find(q => q.uid === u);
      if (el.dataset.ckind) { const c = find(el.dataset.ckind); pushUndo(); setKind(c, el.value); renderAll(); renderCompList(); }
      else if (el.dataset.cbat) { const c = find(el.dataset.cbat); c.userBattery = el.checked; renderAll(); }
      else if (el.dataset.ccol) { const c = find(el.dataset.ccol); c.color = el.value; c.colorUser = true; renderAll(); renderCompList(); save(); }
      else if (el.dataset.cunit) {
        const c = find(el.dataset.cunit), raw = RAWS[c.meshId]; if (!raw) return; pushUndo();
        c.mesh.unit = el.value; meshLoad(c, raw);
        if (P.comps.includes(c) && !E.isValid(P, c) && !placeWithOthersFixed(c)) parkOverflow([c.uid]);
        renderAll(); renderCompList();
      }
    });
  })();

  /* ───────── manufacturing: material (required), the factory's guide (optional, read by the tool), screws (optional) ───────── */
  const T2 = (he, en) => lang === 'he' ? he : en;
  const MAT_OPTS = ['abs', 'pcabs', 'pc', 'pp', 'pa6', 'other'];
  const GKEYS = ['wallMin', 'wallMax', 'ribPct', 'ribH', 'draft', 'hole', 'od', 'eng'];
  const mfgProc = () => 'im';
  const mfgTier = () => 'steel';
  const matOk = () => !!P.mfg.mat && (P.mfg.mat !== 'other' || !!String(P.mfg.matOther).trim());
  // screws: a first recommendation before planning (size of the product, the material), refined after planning by the real boss heights
  function recScrew() {
    const big = STLD ? Math.max(STLD.W, STLD.D, STLD.H) : 100, d = big < 70 ? 2.2 : big < 180 ? 2.5 : 3;
    const F = splitField(), t0 = P.env.wall || 2;
    let hb = 8;
    if (F && STLD) { const ks = { x: 0, y: 1, z: 2 }[F.s], lo0 = [STLD.vol.ox, STLD.vol.oy, STLD.vol.oz][ks]; hb = Math.max(4, Math.min(F.mean - lo0, ([STLD.W, STLD.D, STLD.H][ks]) - (F.mean - lo0)) * 0.6); }
    const STD = [4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 25], need = hb + 2 * d, len = STD.find(L => L >= need) || 25;
    const planned = shellRes && shellRes.nums && shellRes.nums.screwLen;
    return { d, len: planned ? planned.rec : len, exact: !!planned, why: planned ? T2(`לפי גובה בליטות הברגים שתוכננו${planned.list && planned.list.length > 1 ? ` - בבליטות השונות: ${planned.list.join(' / ')} mm` : ''}`, `From the planned boss heights${planned.list && planned.list.length > 1 ? ` - per boss: ${planned.list.join(' / ')} mm` : ''}`) : T2(`הערכה לפי גודל המוצר (${STLD ? f1(Math.max(STLD.W, STLD.D, STLD.H)) : '-'} mm) ועומק הברגה 2d - יתעדכן אחרי התכנון`, `Estimate from the product size and 2d engagement - refined after planning`) };
  }
  function mfgOpts() {
    const m = P.mfg, num = v => (v === '' || v == null || !isFinite(+v)) ? 0 : +v, G = m.guide, S = m.screw, rs = recScrew();
    const type = S.type === 'insert' ? 'heat' : 'pt', d = num(S.d) || rs.d;
    const ins = type === 'heat' ? { insOD: r1x(d * 1.5 + 0.6), insHole: r1x(d * 1.35 + 0.4), insLen: r1x(d * 1.9) } : {};
    const o = { process: 'im', mat: PL.MAT[m.mat] ? m.mat : 'abs', matOther: m.mat === 'other' ? m.matOther : '',
      guide: Object.fromEntries(GKEYS.map(k => [k, num(G[k])])),
      fast: Object.assign({ type, d, len: num(S.len), head: 0 }, ins) };
    o.screw = d;
    const F = splitField(); if (F) { o.split = F.s; o.splitField = F; o.splitPos = F.mean; o.bodies = 2; }
    return o;
  }
  const r1x = v => Math.round(v * 10) / 10;

  /* reading the guide: text out of the PDF (pdf.js, shipped with the tool), then Claude reads it (in the Claude link),
     or simple rules find values that are written plainly (offline file) */
  let PDFJS = null;
  async function loadPdfJs() {
    if (PDFJS) return PDFJS;
    try { PDFJS = await import('./vendor/pdf.min.mjs'); PDFJS.GlobalWorkerOptions.workerSrc = './vendor/pdf.worker.min.mjs'; return PDFJS; } catch (e) {}
    const el = document.getElementById('pdfjs-main'), wk = document.getElementById('pdfjs-worker');
    if (!el || !wk) throw new Error('pdf reader missing');
    const blobOf = id => URL.createObjectURL(new Blob([Uint8Array.from(atob(document.getElementById(id).textContent.trim()), ch => ch.charCodeAt(0))], { type: 'text/javascript' }));
    PDFJS = await import(blobOf('pdfjs-main')); PDFJS.GlobalWorkerOptions.workerSrc = blobOf('pdfjs-worker');
    return PDFJS;
  }
  async function guidePages(file, buf) {
    if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') {
      const lib = await loadPdfJs(), doc = await lib.getDocument({ data: new Uint8Array(buf) }).promise, pages = [];
      for (let i = 1; i <= Math.min(doc.numPages, 80); i++) { const pg = await doc.getPage(i), tc = await pg.getTextContent(); pages.push({ page: i, text: tc.items.map(it => it.str + (it.hasEOL ? '\n' : ' ')).join('').replace(/[ \t]+/g, ' ') }); }
      return pages;
    }
    return [{ page: 1, text: new TextDecoder().decode(new Uint8Array(buf)) }];
  }
  function ruleExtract(pages) {
    const out = { src: {} }, num = '(\\d+(?:[.,]\\d+)?)';
    const find = (key, res, conv) => { for (const p of pages) for (const re of res) { const m = re.exec(p.text); if (m) { const v = conv(m); if (v != null && (Array.isArray(v) || isFinite(v))) { out[key] = v; out.src[key] = `${T2('עמ׳', 'p.')} ${p.page}: “${m[0].replace(/\s+/g, ' ').trim().slice(0, 70)}”`; return; } } } };
    const n = s2 => +String(s2).replace(',', '.');
    find('wall', [new RegExp('(?:wall\\s*thickness|nominal\\s*wall|עובי\\s*(?:ה)?דופן)[^\\d]{0,40}' + num + '\\s*(?:-|-|to|עד)\\s*' + num + '\\s*mm', 'i')], m => [n(m[1]), n(m[2])]);
    if (out.wall) { out.wallMin = out.wall[0]; out.wallMax = out.wall[1]; out.src.wallMin = out.src.wallMax = out.src.wall; delete out.wall; delete out.src.wall; }
    find('draft', [new RegExp('(?:draft|שיפוע)[^\\d]{0,40}' + num + '\\s*(?:°|deg|מעלות)', 'i')], m => n(m[1]) <= 5 ? n(m[1]) : null);
    find('ribPct', [new RegExp('(?:rib|צלע)[^%]{0,80}?' + num + '\\s*(?:-|-|to)?\\s*(?:' + num + ')?\\s*%', 'i')], m => { const a = n(m[1]), b = m[2] ? n(m[2]) : a; const v = (a + b) / 2; return v >= 30 && v <= 90 ? v : null; });
    find('ribH', [new RegExp('(?:rib\\s*height|גובה\\s*(?:ה)?צלע)[^\\d]{0,40}' + num + '\\s*[x×]', 'i')], m => n(m[1]) <= 6 ? n(m[1]) : null);
    find('od', [new RegExp('(?:boss\\s*(?:outer|outside)?\\s*(?:diameter|od)|קוטר\\s*(?:חיצוני\\s*)?(?:ה)?בליטה)[^\\d]{0,40}' + num + '\\s*[x×]?\\s*d', 'i')], m => n(m[1]) <= 4 ? n(m[1]) : null);
    find('hole', [new RegExp('(?:pilot\\s*hole|core\\s*hole|חור\\s*קדם)[^\\d]{0,40}' + num + '\\s*[x×]?\\s*d', 'i')], m => n(m[1]) < 1.2 ? n(m[1]) : null);
    find('eng', [new RegExp('(?:engagement|עומק\\s*הברגה)[^\\d]{0,40}' + num + '\\s*[x×]?\\s*d', 'i')], m => n(m[1]) <= 4 ? n(m[1]) : null);
    return out;
  }
  async function aiExtract(pages) {
    let sample = null; try { sample = window.claude && window.claude.use ? await window.claude.use('sample') : null; } catch (e) { sample = null; }
    if (!sample) return null;
    const mat = P.mfg.mat === 'other' ? P.mfg.matOther : (PL.MAT[P.mfg.mat] ? PL.MAT[P.mfg.mat].n.en : 'not chosen yet');
    const text = pages.map(p => `[page ${p.page}]\n${p.text}`).join('\n\n').slice(0, 60000);
    const prompt = `You read a plastic-part design guide written by a factory or a mould maker. Extract ONLY values the guide actually states. The part will be injection moulded in: ${mat}. If the guide gives values per material, use that material; otherwise use the general values.
Return JSON only, exactly this shape:
{"wallMin":number|null,"wallMax":number|null,"wallNominal":number|null,"ribPct":number|null,"ribH":number|null,"draft":number|null,"hole":number|null,"od":number|null,"eng":number|null,"notes":string,"src":{"wallMin":string,...}}
Meanings: wall thickness range and nominal in mm; ribPct = rib base thickness as % of the wall; ribH = max rib height as a multiple of the wall; draft = general draft angle in degrees; hole = screw-boss pilot hole as a multiple of screw diameter d; od = boss outer diameter as a multiple of d; eng = thread engagement depth as a multiple of d. Convert units (e.g. inches to mm, "60% of wall" to 60). notes = up to 5 other important rules from the guide, short, in Hebrew. src = for every field you filled: "page N: short quote of at most 12 words". Use null whenever the guide does not state a value. Never guess.

GUIDE TEXT:
${text}`;
    const v = await sample.json(prompt, { modelTier: 'default' });
    return v && typeof v === 'object' ? v : null;
  }
  async function readGuide(file) {
    const G = P.mfg.guide;
    G.status = 'reading'; renderMfg();
    try {
      const buf = await readBuf(file), pages = await guidePages(file, buf);
      const chars = pages.reduce((a, p) => a + p.text.trim().length, 0);
      G.file = { name: file.name, size: file.size, pages: pages.length };
      if (chars < 40) { G.status = 'noText'; renderMfg(); save(); return; }
      let v = null, by = 'rules';
      try { v = await aiExtract(pages); if (v) by = 'ai'; } catch (e) { v = null; }
      if (!v) v = ruleExtract(pages);
      let n = 0; G.src = {};
      GKEYS.forEach(k => { if (v[k] != null && isFinite(+v[k]) && +v[k] > 0) { G[k] = String(+(+v[k]).toFixed(2)); G.src[k] = (v.src && v.src[k]) || ''; n++; } });
      if (v.notes) G.notes = String(v.notes).slice(0, 600);
      if (v.wallNominal > 0) { G.wallNominal = +v.wallNominal; }
      G.readBy = by; G.found = n; G.status = 'done';
    } catch (e) { console.error(e); G.status = 'error'; }
    save(); renderMfg(); renderGate(); renderStepbar();
  }

  function renderMfg() {
    const host = $('#mfgPanel'); if (!host) return;
    const m = P.mfg, G = m.guide, S = m.screw, rs = recScrew();
    const matName = k => k === 'other' ? T2('אחר…', 'Other…') : L(PL.MAT[k].n);
    const srcLine = k => G.src && G.src[k] ? `<small class="src" title="${esc(G.src[k])}">${G.readBy === 'ai' ? '✦ ' : ''}${esc(G.src[k])}</small>` : '';
    const gf = (k, lab, step, unit) => `<div class="mf ${G.src && G.src[k] ? 'fromguide' : ''}"><label>${esc(lab)}</label><span class="${unit === 'mm' ? 'mmu' : 'unit-' + (unit || '')}"><input type="number" min="0" step="${step}" data-mf="guide.${k}" value="${esc(G[k])}"></span>${srcLine(k)}</div>`;
    const st = G.status;
    const status = st === 'reading' ? `<div class="stlinfo"><span class="spinner"></span>${T2('קורא את המדריך…', 'Reading the guide…')}</div>`
      : st === 'noText' ? `<small class="hint warnt">${T2('לא נמצא טקסט בקובץ (כנראה סריקה של דפים). מלאי את הערכים ידנית.', 'No text found in the file (probably scanned pages). Enter the values by hand.')}</small>`
      : st === 'error' ? `<small class="hint warnt">${T2('לא הצלחתי לקרוא את הקובץ. מלאי את הערכים ידנית.', 'Could not read the file. Enter the values by hand.')}</small>`
      : st === 'done' ? `<small class="hint">${G.found ? T2(`מילאתי ${G.found} ערכים מהמדריך${G.readBy === 'ai' ? ' (קריאה של Claude)' : ' (ערכים שכתובים במפורש)'} - בדקי ותקני לפי הצורך. ליד כל ערך כתוב מאיפה הוא נלקח.`, `Filled ${G.found} values from the guide${G.readBy === 'ai' ? ' (read by Claude)' : ' (values written plainly)'} - check and edit as needed. Each value shows where it came from.`) : T2('לא מצאתי במדריך ערכים מפורשים לשדות האלה. מלאי ידנית את מה שרלוונטי.', 'The guide states none of these values plainly. Fill in what applies.')}${G.readBy === 'rules' ? ' ' + T2('בקישור של Claude הכלי קורא את המדריך לעומק.', 'In the Claude link the tool reads the guide in depth.') : ''}</small>` : '';
    host.innerHTML = `<p class="lead">${T2('החומר קובע את כללי התכנון. מדריך של המפעל וברגים - רק אם יש לך.', 'The material sets the design rules. A factory guide and screws - only if you have them.')}</p>
      <div class="field"><label>${esc(t('mMat'))} <em class="req">*</em></label><select data-mf="mat"><option value="">-</option>${MAT_OPTS.map(k => `<option value="${k}" ${m.mat === k ? 'selected' : ''}>${esc(matName(k))}</option>`).join('')}</select>
        ${m.mat === 'other' ? `<input data-mf="matOther" value="${esc(m.matOther)}" placeholder="${esc(t('mMatOther'))}" style="margin-top:6px"><small class="hint warnt">${T2('לחומר הזה אין לי כללים מאומתים - יוחלו כללי ABS עד שיהיו ערכים מהמדריך.', 'No verified rules for this material - ABS rules apply until there are guide values.')}</small>` : ''}
        <small class="hint">${T2('ייצור בהזרקה לתבנית.', 'Injection moulded.')}</small></div>
      <h4>${T2('מדריך תכנון של המפעל / יצרן התבניות', "Factory / mould-maker's design guide")} <span class="opt">${T2('לא חובה', 'optional')}</span></h4>
      <label class="drop small" id="guideDrop"><input type="file" id="guideInput" accept=".pdf,.txt,.md,application/pdf,text/plain" hidden><span class="drop-txt">${G.file ? `📄 <b>${esc(G.file.name)}</b>` : T2('העלי את המדריך (PDF או קובץ טקסט) - הכלי יקרא אותו וימלא את השדות', 'Upload the guide (PDF or text) - the tool reads it and fills the fields')}</span></label>
      ${G.file ? `<div class="stlrow"><button class="ghost small" id="guideRm">✕ ${esc(t('stlRemove'))}</button></div>` : ''}
      ${status}
      <details class="guidevals" ${G.file || GKEYS.some(k => +G[k] > 0) ? 'open' : ''}><summary>${T2('ערכי תכנון (ריק = כללים כלליים)', 'Design values (empty = general rules)')}</summary>
      <div class="mfgrid">
        ${gf('wallMin', T2('דופן מינ׳', 'Wall min'), 0.1, 'mm')}${gf('wallMax', T2('דופן מקס׳', 'Wall max'), 0.1, 'mm')}
        ${gf('ribPct', t('gRib'), 1, '%')}${gf('ribH', t('gRibH'), 0.5, 'x')}${gf('draft', t('gDraft'), 0.25, '°')}
        ${gf('hole', t('gHole'), 0.05, 'x')}${gf('od', t('gOd'), 0.1, 'x')}${gf('eng', t('gEng'), 0.1, 'x')}
      </div>
      ${G.wallNominal ? `<small class="hint">${T2(`במדריך: דופן נומינלית ${G.wallNominal} mm.`, `Guide: nominal wall ${G.wallNominal} mm.`)} <button class="link" id="useWall">${T2('להחיל על עובי הדופן', 'Apply to the wall thickness')}</button></small>` : ''}
      <div class="field"><label>${esc(t('gNotes'))}</label><textarea rows="3" data-mf="guide.notes">${esc(G.notes)}</textarea></div></details>
      <h4>${T2('ברגים', 'Screws')} <span class="opt">${T2('לא חובה', 'optional')}</span></h4>
      <div class="mfgrid">
        <div class="mf"><label>${T2('קוטר', 'Diameter')}</label><span class="mmu"><input type="number" min="1" step="0.1" data-mf="screw.d" value="${esc(S.d)}" placeholder="${rs.d}"></span></div>
        <div class="mf"><label>${T2('אורך', 'Length')}</label><span class="mmu"><input type="number" min="2" step="1" data-mf="screw.len" value="${esc(S.len)}" placeholder="${rs.len}"></span></div>
        <div class="mf" style="grid-column:1/-1"><label>${T2('סוג (לא חובה)', 'Type (optional)')}</label><select data-mf="screw.type"><option value="">${T2('לא צוין - בורג לפלסטיק', 'Not set - plastic screw')}</option><option value="pt" ${S.type === 'pt' ? 'selected' : ''}>${T2('בורג לפלסטיק (הברגה עצמית)', 'Plastic screw (thread-forming)')}</option><option value="insert" ${S.type === 'insert' ? 'selected' : ''}>${T2('בורג מכונה + תותב מוחם', 'Machine screw + heat-set insert')}</option></select></div>
      </div>
      <small class="hint">${S.d || S.len ? '' : T2(`אם לא תמלאי - אמליץ על ${rs.d}×${rs.len} mm לפני התכנון.`, `If empty - I will recommend ${rs.d}×${rs.len} mm before planning.`)}</small>
      ${stepNav(1)}`;
    host.oninput = host.onchange = e => {
      const k = e.target.dataset.mf; if (!k) return;
      const [a, b] = k.split('.'); if (b) P.mfg[a][b] = e.target.value; else P.mfg[a] = e.target.value;
      if (a === 'guide' && b && P.mfg.guide.src && P.mfg.guide.src[b]) { P.mfg.guide.src[b] = ''; }
      if (e.type === 'change') { invalidateReview(); renderMfg(); renderShellControls(); }
      renderGate(); renderStepbar(); save();
    };
    $('#guideInput').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) readGuide(f); };
    const gd = $('#guideDrop'); ['dragenter', 'dragover'].forEach(ev => gd.addEventListener(ev, e => { e.preventDefault(); gd.classList.add('over'); })); ['dragleave', 'drop'].forEach(ev => gd.addEventListener(ev, e => { e.preventDefault(); gd.classList.remove('over'); })); gd.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) readGuide(f); });
    const rm = $('#guideRm'); if (rm) rm.onclick = e => { e.preventDefault(); P.mfg.guide = blankMfg().guide; invalidateReview(); save(); renderMfg(); };
    const uw = $('#useWall'); if (uw) uw.onclick = () => { pushUndo(); P.env.wall = +P.mfg.guide.wallNominal; applySTL(); renderMfg(); };
    bindStepNav(host);
  }

  /* ───────── the parting surface ───────── */
  const SPL = window.TOCHEN_SPLIT;
  let SPLITC = { key: '', F: null }, HALVESC = { key: '', v: null };
  function splitAxis() { const f = P.flow.split; return f.axis || (PL.defaults(P).split) || 'z'; }
  function splitField() {
    if (!STLD || !STLD.vol || !STLD.vol.ok) return null;
    const f = P.flow.split, ax = splitAxis(), key = [UI.stlGen || 0, ax, f.mode, f.pos].join('|');
    if (SPLITC.key === key) return SPLITC.F;
    let F;
    try {
      if (f.mode === 'flat') { const base = SPL.field(STLD.vol, ax, 'contour'); const pos = f.pos != null ? +f.pos : Math.round(base.mean * 2) / 2; F = SPL.field(STLD.vol, ax, 'flat', pos); }
      else F = SPL.field(STLD.vol, ax, 'contour');
      F.loops = SPL.outlinePts(F);
    } catch (e) { console.error(e); F = null; }
    SPLITC = { key, F }; return F;
  }
  function halves() {
    const F = splitField(); if (!F || !STLD) return null;
    const key = SPLITC.key; if (HALVESC.key === key) return HALVESC.v;
    const k = { x: 0, y: 1, z: 2 }[F.s];
    const v = { lo: STL.clipTris(STLD.disp, k, F.mean, true, F.flat ? null : F), hi: STL.clipTris(STLD.disp, k, F.mean, false, F.flat ? null : F) };
    HALVESC = { key, v }; return v;
  }
  // which half carries the parts: the one with the floor (the lower one for a vertical pull)
  const baseIsLow = () => { const o = P.shell && P.shell.opts; return !(o && o.base === 'max'); };
  function viewExtras() { return null; }
  function viewExtrasOld() {
    const F = P.flow.split.ok || UI.stepNow === 2 ? splitField() : null; if (!F) return null;
    const H = UI.stepNow === 2 && P.flow.halves ? halves() : null, Es = P.env[ESZ[F.s]];
    const off = { x: 0, y: 0, z: 0 }; if (P.flow.explode && UI.stepNow === 2) off[F.s] = (baseIsLow() ? 1 : -1) * Math.round(Es * 0.45);
    const bl = baseIsLow();
    return { F, lines: [{ loops: F.loops, color: '#d7263d', width: 2.6 }].concat(P.flow.explode && UI.stepNow === 2 ? [{ loops: F.loops, color: '#d7263d', width: 1.6, dash: [5, 4], off }] : []),
      glass: H ? [{ tris: bl ? H.lo : H.hi, rgb: [70, 120, 200], alpha: 0.33 }, { tris: bl ? H.hi : H.lo, rgb: [225, 140, 60], alpha: 0.33, off }] : null };
  }
  function renderSplitBox() {
    const host = $('#splitBox'); if (!host) return;
    const f = P.flow.split;
    if (!STLD) { host.innerHTML = `<p class="hint">${T2('קודם מעלים את קובץ המוצר (שלב 1).', 'Upload the product file first (step 1).')}</p>`; return; }
    const F = splitField(), ax = splitAxis(), rec = PL.defaults(P).split, Es = P.env[ESZ[ax]];
    const axName = { z: T2('מלמעלה ולמטה', 'top / bottom'), y: T2('מקדימה ומאחור', 'front / back'), x: T2('מהצדדים', 'left / right') };
    const chip = (on, data, label, recd) => `<button ${data} class="${on ? 'on' : ''}">${esc(label)}${recd ? `<span class="rec">· ${esc(t('shRec'))}</span>` : ''}</button>`;
    host.innerHTML = `<div class="stephead"><b>${T2('שלב 3 · קליפות וקו חלוקה', 'Step 3 · Shells & parting line')}</b>${f.ok ? `<span class="okpill">✓ ${T2('אושר', 'approved')}</span>` : ''}</div>
      <p class="hint">${T2('המוצר נחתך לשני חלקי קליפה. הקו האדום הוא קו החלוקה - הקו שבו התבנית נפתחת והחלקים נפגשים.', 'The product is cut into two shell parts. The red line is the parting line - where the mould opens and the parts meet.')}</p>
      <div class="sh-q"><label>${T2('כיוון פתיחת התבנית', 'Mould opening direction')}</label><div class="chips">${['z', 'y', 'x'].map(a => chip(ax === a, `data-sax="${a}"`, axName[a], a === rec)).join('')}</div></div>
      <div class="sh-q"><label>${T2('צורת קו החלוקה', 'Parting line shape')}</label><div class="chips">${chip(f.mode !== 'flat', 'data-smode="contour"', T2('עוקב אחרי צורת המוצר', 'Follows the product shape'), true)}${chip(f.mode === 'flat', 'data-smode="flat"', T2('ישר', 'Straight'))}</div>
        <div class="why">${F ? (F.flat ? T2(`הקו ישר בגובה ${f1(F.mean)} mm${f.mode !== 'flat' ? ' - במוצר הזה החלק הרחב ביותר הוא בגובה אחד, אז הקו יוצא ישר' : ''}.`, `A straight line at ${f1(F.mean)} mm${f.mode !== 'flat' ? ' - this product is widest at one height, so the line comes out straight' : ''}.`) : T2(`הקו עובר בחלק הרחב ביותר של המוצר ביחס לכיוון הפתיחה, כדי ששום חלק לא ייתפס בתבנית. הוא עולה ויורד בין ${f1(F.min)} ל-${f1(F.max)} mm.`, `The line runs along the widest part of the product as seen along the opening, so neither half is trapped. It rises and falls between ${f1(F.min)} and ${f1(F.max)} mm.`)) : T2('לא הצלחתי לחשב קו חלוקה לקובץ הזה.', 'Could not compute a parting line for this file.')}</div></div>
      ${f.mode === 'flat' && F ? `<div class="sh-q"><label>${T2('גובה הקו', 'Line height')} - <bdi class="mono-s" id="spV">${f1(F.mean)} mm</bdi></label><input type="range" id="spPos" min="${P.env.wall + 2}" max="${Es - P.env.wall - 2}" step="0.5" value="${F.mean}"></div>` : ''}
      <div class="chips" style="margin:6px 0">${chip(P.flow.halves, 'data-sview="halves"', T2('צביעת החלקים', 'Colour the parts'))}${chip(P.flow.explode, 'data-sview="explode"', T2('הפרדת החלקים', 'Pull the parts apart'))}</div>
      <small class="hint">${T2('כחול = החלק שנושא את הרכיבים (בסיס), כתום = המכסה. הקליפה חלולה בעובי הדופן שבהמשך הלוח.', 'Blue = the part that carries the components (base), orange = the cover. The shell is hollow by the wall thickness below.')}</small>
      <button class="primary wide" id="splitOk" ${F ? '' : 'disabled'}>${f.ok ? T2('✓ קו החלוקה מאושר - לסידור הרכיבים', '✓ Parting line approved - to the arrangement') : T2('אישור קו החלוקה והקליפות', 'Approve the parting line and shells')}</button>
      ${moveNotice()}`;
    const changed = () => { SPLITC.key = ''; HALVESC.key = ''; invalidateReview(); if (P.flow.arrangeOk) checkMoves(); renderSplitBox(); renderAll(); };
    $$('[data-sax]', host).forEach(b => b.onclick = () => { f.axis = b.dataset.sax; f.pos = null; if (P.shell && P.shell.opts) { P.shell.opts.split = f.axis; P.shell.opts.splitPos = null; } changed(); });
    $$('[data-smode]', host).forEach(b => b.onclick = () => { f.mode = b.dataset.smode; f.pos = null; changed(); });
    $$('[data-sview]', host).forEach(b => b.onclick = () => { P.flow[b.dataset.sview] = !P.flow[b.dataset.sview]; renderSplitBox(); renderViews(); save(); });
    const sp = $('#spPos'); if (sp) { sp.oninput = () => { f.pos = +sp.value; $('#spV').textContent = f1(+sp.value) + ' mm'; SPLITC.key = ''; HALVESC.key = ''; renderViews(); }; sp.onchange = changed; }
    $('#splitOk').onclick = () => { f.ok = true; save(); renderAll(); renderSplitBox(); goStep(3); };
    bindMoves(host);
  }

  /* ═════════ the expert: understands the product, arranges by reasoned rules, enforces them, talks in the chat ═════════ */
  const KB = window.TOCHEN_KB;
  const kindName = k => { const K = KB.KINDS[k] || KB.KINDS.other; return lang === 'he' ? K.he : K.en; };
  const L2 = o => o ? (typeof o === 'string' ? o : (lang === 'he' ? o.he : o.en) || o.he || '') : '';
  const FACE_NAME = { front: ['הקדמית', 'front'], back: ['האחורית', 'back'], left: ['השמאלית', 'left'], right: ['הימנית', 'right'], top: ['העליונה', 'top'], bottom: ['התחתונה', 'bottom'] };
  const faceName = f => f ? FACE_NAME[f][lang === 'he' ? 0 : 1] : '';
  // the AI: inside Claude through its own connection; on the app's own site (GitHub + Render) through the site's server
  async function getSample() {
    try { if (window.claude && window.claude.use) return await window.claude.use('sample'); } catch (e) {}
    if (!/^https?:/.test(location.protocol)) return null;
    if (UI.aiAvail == null) { try { const r = await fetch('api/health'); const j = r.ok ? await r.json() : null; UI.aiAvail = !!(j && j.ai); } catch (e) { UI.aiAvail = false; } }
    return UI.aiAvail ? serverSample : null;
  }
  const callServer = async body => {
    const r = await fetch('api/sample', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || ('HTTP ' + r.status)); e.code = r.status === 429 ? 'rate_limited' : 'server'; throw e; }
    return j;
  };
  async function serverSample(input, opts) {
    const messages = typeof input === 'string' ? [{ role: 'user', content: input }] : input;
    const j = await callServer({ messages });
    if (opts && opts.onText) opts.onText({ text: j.text || '' });
    return { text: j.text || '' };
  }
  serverSample.json = async (prompt, opts) => (await callServer({ messages: [{ role: 'user', content: prompt }], images: (opts && opts.images) || [], json: true })).json;
  serverSample.limits = async () => ({ images: true });

  /* ── geometry helpers ── */
  function usableAt(x, y, z) {
    if (!STLD) { const I = E.interior(P.env); return x >= I.x0 && x <= I.x1 && y >= I.y0 && y <= I.y1 && z >= I.z0 && z <= I.z1; }
    const v = STLD.vol, i = Math.floor((x - v.ox) / v.res), j = Math.floor((y - v.oy) / v.res), k = Math.floor((z - v.oz) / v.res);
    return i >= 0 && j >= 0 && k >= 0 && i < v.nx && j < v.ny && k < v.nz && !!v.usable[i + v.nx * (j + v.ny * k)];
  }
  // how far each face of the part is from the inside of the outer wall; the nearest one
  function wallInfo(c) {
    let best = { dist: Infinity, face: null };
    Object.entries(E.FACES).forEach(([f, F]) => {
      const a = F.axis, dir = F.side ? 1 : -1, [b1, b2] = { x: ['y', 'z'], y: ['x', 'z'], z: ['x', 'y'] }[a], plane = F.side ? c[a] + c[SZ[a]] : c[a];
      let dmin = Infinity;
      const st = STLD && STLD.vol ? Math.max(0.5, STLD.vol.res / 2) : 0.5;
      [[0.5, 0.5], [0.2, 0.2], [0.8, 0.2], [0.2, 0.8], [0.8, 0.8]].forEach(([t1, t2]) => {
        if (dmin <= 0) return;
        const p = { x: 0, y: 0, z: 0 }; p[b1] = c[b1] + c[SZ[b1]] * t1; p[b2] = c[b2] + c[SZ[b2]] * t2;
        let d = 0; for (; d < Math.min(60, dmin); d += st) { p[a] = plane + dir * (d + st / 2); if (!usableAt(p.x, p.y, p.z)) break; }
        dmin = Math.min(dmin, d);
      });
      if (dmin < best.dist) best = { dist: dmin, face: f };
    });
    return best;
  }
  function boxGap(a, b) { let s2 = 0; ['x', 'y', 'z'].forEach(k => { const gp = Math.max(0, a[k] - (b[k] + b[SZ[k]]), b[k] - (a[k] + a[SZ[k]])); s2 += gp * gp; }); return Math.sqrt(s2); }

  /* ── rules ── */
  const rulesNow = () => KB.buildRules(P.profile, allParts());
  const pick = (sel, c) => sel === 'userBattery' ? !!c.userBattery : (c.kind || 'other') === sel;
  function violations(list, only) {
    const R = rulesNow().filter(r => r.on), out = [], comps = list || P.comps;
    const touch = c => !only || only === c.uid;
    R.forEach(r => {
      if (r.type === 'minDist') comps.forEach(a => { if (!pick(r.a, a)) return; comps.forEach(b => { if (a === b || !pick(r.b, b) || !(touch(a) || touch(b))) return; const d = boxGap(a, b); if (d < r.mm - 0.3) out.push({ r, uids: [a.uid, b.uid], d }); }); });
      else if (r.type === 'wallGap') comps.forEach(a => { if (!pick(r.a, a) || !touch(a) || a.portAt) return; const w = wallInfo(a); if (w.dist < r.mm - 0.3) out.push({ r, uids: [a.uid], d: w.dist }); });
      else if (r.type === 'onWall' || r.type === 'access') comps.forEach(a => { if (!pick(r.a, a) || !touch(a)) return; const w = wallInfo(a); if (w.dist > 1.2) out.push({ r, uids: [a.uid], d: w.dist }); });
      // airflow order: the first part must sit upstream (toward the rear) of the second, along the product's axis
      else if (r.type === 'order') { const Z = productZones(); if (Z) comps.forEach(a => { if (!pick(r.a, a)) return; comps.forEach(b => { if (!pick(r.b, b) || !(touch(a) || touch(b))) return; const pa = (a[Z.ax] + a[SZ[Z.ax]] / 2) * Z.sign, pb = (b[Z.ax] + b[SZ[Z.ax]] / 2) * Z.sign; if (pa >= pb) out.push({ r, uids: [a.uid, b.uid], d: Math.abs(pa - pb) }); }); }); }
    });
    return out;
  }
  const vKey = v => v.r.id + ':' + v.uids.slice().sort().join(',');
  function violText(v) {
    const A = allParts().find(c => c.uid === v.uids[0]), B = v.uids[1] ? allParts().find(c => c.uid === v.uids[1]) : null, r = v.r;
    if (r.type === 'minDist') return T2(`${nm(A)} ו${nm(B)} במרחק ${f1(v.d)} מ״מ - צריך לפחות ${r.mm} מ״מ.`, `${nm(A)} and ${nm(B)} are ${f1(v.d)} mm apart - they need at least ${r.mm} mm.`);
    if (r.type === 'wallGap') return T2(`${nm(A)} רק ${f1(v.d)} מ״מ מהדופן - צריך לפחות ${r.mm} מ״מ.`, `${nm(A)} is only ${f1(v.d)} mm from the wall - it needs at least ${r.mm} mm.`);
    if (r.type === 'onWall') return T2(`${nm(A)} לא צמוד לדופן (${f1(v.d)} מ״מ ממנה).`, `${nm(A)} does not touch the wall (${f1(v.d)} mm away).`);
    if (r.type === 'access') return T2(`הסוללה ${nm(A)} לא נגישה מדופן.`, `The battery ${nm(A)} cannot be reached from a wall.`);
    if (r.type === 'order') return T2(`${nm(A)} נמצא אחרי ${nm(B)} בכיוון זרימת האוויר - הוא צריך להיות לפניו (בצד הכניסה).`, `${nm(A)} sits after ${nm(B)} in the airflow - it must be before it (on the inlet side).`);
    return '';
  }
  const ruleLabel = r => {
    if (r.type === 'minDist') return T2(`${kindName(r.a)} ↔ ${kindName(r.b)}: לפחות`, `${kindName(r.a)} ↔ ${kindName(r.b)}: at least`);
    if (r.type === 'wallGap') return T2(`${kindName(r.a)} ↔ דופן: לפחות`, `${kindName(r.a)} ↔ wall: at least`);
    if (r.type === 'onWall') return T2(`${kindName(r.a)} צמוד לדופן`, `${kindName(r.a)} touches the wall`);
    if (r.type === 'access') return T2('סוללה נשלפת - נגישה מדופן', 'Removable battery - reachable from a wall');
    if (r.type === 'order') return T2(`${kindName(r.a)} לפני ${kindName(r.b)} בכיוון זרימת האוויר`, `${kindName(r.a)} before ${kindName(r.b)} in the airflow`);
    return r.type;
  };

  /* ── enforcing the rules while the user moves parts ── */
  const lastBlock = {};
  function ruleGuard(d, c) {
    if (!d.rg) {
      const now = snapC(c), st = d.st || (d.startPos && d.startPos[c.uid]);
      if (st) Object.assign(c, d.st ? JSON.parse(JSON.stringify(d.st)) : st);
      d.rg = { v0: new Set(violations(null, c.uid).filter(v => v.r.hard).map(vKey)), ok: snapC(c) };
      Object.assign(c, now);
    }
    const bad = violations(null, c.uid).filter(v => v.r.hard && !d.rg.v0.has(vKey(v)));
    if (!bad.length) { d.rg.ok = snapC(c); return true; }
    Object.assign(c, JSON.parse(JSON.stringify(d.rg.ok)));
    d.blocked = true; d.ruleBlocked = bad[0];
    return false;
  }
  function blockNote(v, c) {
    if (!c || !v.uids.includes(c.uid)) c = allParts().find(q => q.uid === v.uids[0]) || c;
    const k = vKey(v); if (lastBlock[k] && Date.now() - lastBlock[k] < 5000) return; lastBlock[k] = Date.now();
    post(T2(`המיקום נחסם (${nm(c)}): ${violText(v)}\nנימוק: ${L2(v.r.why)}\nניתן לערוך או לבטל את הכלל ברשימת כללי התכן, בלוח „סידור והמלצות”.`, `Position blocked (${nm(c)}): ${violText(v)}\nReason: ${L2(v.r.why)}\nThe rule can be edited or switched off in the design-rules list, in the “Layout & advice” panel.`), 'block');
  }

  /* ── centre of gravity ── */
  const MAT_RHO = { abs: 1.05, pcabs: 1.15, pc: 1.2, pp: 0.91, pa6: 1.14, other: 1.1 };
  function partMass(c) { if (+c.weight > 0) return +c.weight; const K = KB.KINDS[c.kind] || KB.KINDS.other; return c.w * c.d * c.h / 1000 * K.mass * 0.6; }
  function computeCG() {
    if (!P.comps.length) return null;
    let m = 0, x = 0, y = 0, z = 0;
    P.comps.forEach(c => { const q = partMass(c); m += q; x += q * (c.x + c.w / 2); y += q * (c.y + c.d / 2); z += q * (c.z + c.h / 2); });
    // the shell: its weight sits around the product's own middle
    const shellG = STLD && STLD.vol && STLD.vol.shellVol ? STLD.vol.shellVol / 1000 * (MAT_RHO[P.mfg.mat] || 1.1) : 0;
    const cx = P.env.W / 2, cy = P.env.D / 2, cz = P.env.H / 2;
    m += shellG; x += shellG * cx; y += shellG * cy; z += shellG * cz;
    return { x: x / m, y: y / m, z: z / m, mass: m, shell: shellG };
  }

  /* ── placing: a designer's first layout ── */
  const FACE_OF = (axis, side) => Object.keys(E.FACES).find(k => E.FACES[k].axis === axis && E.FACES[k].side === side);
  function placeAnchored(c) {
    const a = c.anchor; if (!a) return false;
    const V = VIEW[a.view], d = V.d, side = V.near < 0 ? 0 : 1, face = FACE_OF(d, side);
    c.face = face; c.out = d;
    const sz = k => c[SZ[k]], E0 = P.env[ESZ[d]];
    const tryAt = (h, v) => {
      c[V.h] = Math.round((h - sz(V.h) / 2) * 2) / 2; c[V.v] = Math.round((v - sz(V.v) / 2) * 2) / 2;
      let best = null; const steps = 80;
      for (let i = 0; i <= steps; i++) { const tt = i / steps, pos = side ? (E0 / 2 - sz(d) / 2) + tt * (E0 / 2) : (E0 / 2 - sz(d) / 2) - tt * (E0 / 2); c[d] = Math.round(pos * 2) / 2; if (E.isValid(P, c)) best = c[d]; else if (best != null) break; }
      if (best != null) { c[d] = best; return true; } return false;
    };
    if (tryAt(a.h, a.v)) return true;
    for (let r = 2; r <= 24; r += 2) for (let k = 0; k < 12; k++) { const an = k / 12 * Math.PI * 2; if (tryAt(a.h + r * Math.cos(an), a.v + r * Math.sin(an))) return true; }
    return false;
  }
  const needsWall = c => rulesNow().some(r => r.on && r.hard && (r.type === 'onWall' || r.type === 'access') && pick(r.a, c)) || !!c.face;
  function bestSpot(c, placed, opt) {
    opt = opt || {};
    const I = E.interior(P.env), base = snapC(c), prof = P.profile || {}, cgT = prof.cg || 'low';
    const ctr = { x: (I.x0 + I.x1) / 2, y: (I.y0 + I.y1) / 2 };
    const vols = placed.reduce((a, q) => a + q.w * q.d * q.h, 0);
    const cx0 = vols ? placed.reduce((a, q) => a + (q.x + q.w / 2) * q.w * q.d * q.h, 0) / vols : ctr.x, cy0 = vols ? placed.reduce((a, q) => a + (q.y + q.d / 2) * q.w * q.d * q.h, 0) / vols : ctr.y;
    const heavy = ['batcyl', 'pouch', 'motor'].includes(c.kind) ? 2.2 : 1, wallNeed = needsWall(c), hot = c.kind === 'heater';
    const gapNeed = Math.max(0, ...rulesNow().filter(r => r.on && r.type === 'wallGap' && pick(r.a, c)).map(r => +r.mm || 0));
    const turns = [[], ['z'], ['x'], ['y'], ['x', 'z'], ['y', 'z']];
    let best = null;
    const saved = P.comps; P.comps = placed.concat([c]);
    turns.forEach(seq => {
      Object.assign(c, JSON.parse(JSON.stringify(base))); if (c.rot) E.clearRot(c);
      seq.forEach(a => E.rotate(c, a));
      const st = Math.max(2, Math.max(I.x1 - I.x0, I.y1 - I.y0) / 20);
      for (let x = I.x0; x <= I.x1 - c.w + 0.01; x += st) for (let y = I.y0; y <= I.y1 - c.d + 0.01; y += st) {
        c.x = Math.round(x * 2) / 2; c.y = Math.round(y * 2) / 2;
        const zs = [];
        for (let zz = I.z0; zz <= I.z1 - c.h; zz += 1) { c.z = zz; if (E.isValid(P, c)) { zs.push(zz); break; } }
        if (wallNeed) for (let zz = Math.floor(I.z1 - c.h); zz >= I.z0; zz -= 1) { c.z = zz; if (E.isValid(P, c)) { if (!zs.includes(zz)) zs.push(zz); break; } }
        // parts that must keep off the walls (heat) float at that distance; held later by ribs or brackets
        if (gapNeed) { const zz = Math.ceil(I.z0 + gapNeed + 0.5); c.z = zz; if (zz + c.h <= I.z1 && E.isValid(P, c) && !zs.includes(zz)) zs.push(zz); }
        zs.forEach(z => {
          c.z = z;
          const V = violations(P.comps, c.uid);
          if (!opt.noRules && V.some(v => v.r.hard)) return;
          const ccx = c.x + c.w / 2, ccy = c.y + c.d / 2;
          let sc = 0;
          sc += cgT === 'low' ? z * 1.2 * heavy : z * 0.5 * heavy + Math.hypot(ccx - ctr.x, ccy - ctr.y) * 0.35 * heavy;
          sc += 0.3 * Math.hypot(ccx - cx0, ccy - cy0) + (wallNeed ? 0 : c.h * 0.3);
          sc += V.length * 12;
          if (hot) sc -= Math.min(40, Math.min(...placed.map(q => boxGap(c, q)).concat([40]))) * 0.4;
          if (c.userBattery) { const w = wallInfo(c); if (w.face !== 'bottom' && w.face !== 'back') sc += 6; }
          if (!best || sc < best.sc) best = { sc, s: snapC(c) };
        });
      }
    });
    P.comps = saved;
    if (!best) { Object.assign(c, base); return false; }
    Object.assign(c, best.s);
    return true;
  }
  /* ── reading the product's structure: the main body, its axis and front, and a handle if there is one ── */
  let ZC = { key: null, z: null };
  function productZones() {
    if (!STLD || !STLD.vol || !STLD.vol.ok) return null;
    const key = (UI.stlGen || 0) + '|' + ((P.profile && P.profile.flip) ? 1 : 0) + '|' + JSON.stringify((P.profile && P.profile.front) || 0) + '|' + ((P.profile && P.profile.family) || ''); if (ZC.key === key) return ZC.z;
    const v = STLD.vol, r = v.res, N = [v.nx, v.ny, v.nz], O = [v.ox, v.oy, v.oz], AX = ['x', 'y', 'z'];
    const at = (i, j, k) => v.usable[i + v.nx * (j + v.ny * k)];
    // cross-section area per height: the main body is the wide block of layers; a narrow run below it is a handle
    const area = new Array(v.nz).fill(0);
    for (let k = 0; k < v.nz; k++) for (let j = 0; j < v.ny; j++) for (let i = 0; i < v.nx; i++) if (at(i, j, k)) area[k]++;
    let kMax = 0; area.forEach((a, k) => { if (a > area[kMax]) kMax = k; });
    const thr = area[kMax] * 0.45; let k0 = kMax, k1 = kMax;
    while (k0 > 0 && area[k0 - 1] >= thr) k0--; while (k1 < v.nz - 1 && area[k1 + 1] >= thr) k1++;
    const lowRun = area.slice(0, k0).filter(a => a > 0).length, hasHandle = lowRun > v.nz * 0.2;
    const mainK = hasHandle ? [k0, v.nz - 1] : [0, v.nz - 1];
    // main body: its longest extent sets the axis
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], sum = [0, 0, 0]; let n = 0;
    for (let k = mainK[0]; k <= mainK[1]; k++) for (let j = 0; j < v.ny; j++) for (let i = 0; i < v.nx; i++) if (at(i, j, k)) { const p = [O[0] + (i + 0.5) * r, O[1] + (j + 0.5) * r, O[2] + (k + 0.5) * r]; for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], p[a]); hi[a] = Math.max(hi[a], p[a]); sum[a] += p[a]; } n++; }
    if (!n) return null;
    const ctr = sum.map(x => x / n), ext = [0, 1, 2].map(a => hi[a] - lo[a]);
    const ax = hasHandle ? (ext[0] >= ext[1] ? 0 : 1) : ext.indexOf(Math.max(...ext));
    // the handle: its top and bottom centres
    let handle = null;
    if (hasHandle) {
      const cen = kk => { let sx = 0, sy = 0, m = 0; for (let j = 0; j < v.ny; j++) for (let i = 0; i < v.nx; i++) if (at(i, j, kk)) { sx += O[0] + (i + 0.5) * r; sy += O[1] + (j + 0.5) * r; m++; } return m ? { x: sx / m, y: sy / m, z: O[2] + (kk + 0.5) * r } : null; };
      let kb = 0; while (kb < k0 && !area[kb]) kb++;
      const top = cen(Math.max(kb, k0 - 2)), bot = cen(kb + 1) || cen(kb);
      if (top && bot) handle = { top, bot };
      // its slant: a straight line fitted through the middle of every layer, leaving out the rounded end and the joint
      if (handle) {
        const k0a = kb + Math.round((k0 - kb) * 0.15), k1a = k0 - Math.round((k0 - kb) * 0.2), pts = [];
        for (let kk = k0a; kk <= k1a; kk++) { const c = cen(kk); if (c) pts.push(c); }
        if (pts.length >= 4) {
          const mz = pts.reduce((s, p) => s + p.z, 0) / pts.length, mx = pts.reduce((s, p) => s + p.x, 0) / pts.length, my = pts.reduce((s, p) => s + p.y, 0) / pts.length;
          let zz = 0, zx = 0, zy = 0; pts.forEach(p => { zz += (p.z - mz) ** 2; zx += (p.z - mz) * (p.x - mx); zy += (p.z - mz) * (p.y - my); });
          if (zz) handle.slope = { x: zx / zz, y: zy / zz };
        }
      }
    }
    // the front: away from where the handle meets the body (the nozzle of a dryer, the chuck of a drill); the user can flip it
    // which end is the front (a dryer's air outlet, a drill's chuck)? three cues that real products share, weighed together:
    //  1. the front is the end farther from where the handle joins (motor and fan sit over the handle, the long barrel leads to the outlet)
    //  2. a pistol grip rakes back: its bottom sits toward the rear
    //  3. the front end is the narrower one (outlet/nozzle); the rear holds the wide inlet and the motor housing
    const fam = P.profile && P.profile.family;
    let score = 0, cues = {};
    if (handle) {
      const ht = (handle.top[AX[ax]] - lo[ax]) / Math.max(1, ext[ax]); cues.h = Math.max(-1, Math.min(1, (0.5 - ht) * 4)); score += 1.4 * cues.h;
      const hl = Math.max(1, handle.top.z - handle.bot.z); cues.r = Math.max(-1, Math.min(1, ((handle.top[AX[ax]] - handle.bot[AX[ax]]) / hl) * 4)); score += 0.8 * cues.r;
    }
    { // cross-section of the body near each end
      const aIdx = ax, bIdx = ax === 0 ? 1 : 0, kz0 = mainK[0];
      const slab = f => { const pos = lo[aIdx] + ext[aIdx] * f, ii = Math.round((pos - O[aIdx]) / r - 0.5); let s = 0; for (let k = kz0; k <= mainK[1]; k++) for (let b = 0; b < N[bIdx]; b++) { const ijk = [0, 0, k]; ijk[aIdx] = Math.max(0, Math.min(N[aIdx] - 1, ii)); ijk[bIdx] = b; if (at(ijk[0], ijk[1], ijk[2])) s++; } return s; };
      const e0 = (slab(0.04) + slab(0.08)) / 2, e1 = (slab(0.92) + slab(0.96)) / 2, mx = Math.max(e0, e1, 1);
      cues.a = Math.max(-1, Math.min(1, (e0 - e1) / mx * 3)); score += (handle ? 1.0 : 0.6) * cues.a;
    }
    let sign = score >= 0 ? 1 : -1;
    const autoSign = sign, autoAx = AX[ax], conf = Math.min(1, Math.abs(score) / 2);
    if (P.profile && P.profile.flip) sign = -sign;
    let axName = AX[ax];
    const mk = P.profile && P.profile.front; if (mk && (mk.ax === 'x' || mk.ax === 'y')) { axName = mk.ax; sign = mk.sign; const ai = AX.indexOf(axName); lo[ax] = lo[ax]; if (ai !== ax) { lo[ai] = lo[ai]; } }
    const ai2 = AX.indexOf(axName);
    const z = { ax: axName, sign, marked: !!mk, autoAx, autoSign, conf, cues, lo: lo[ai2], hi: hi[ai2], ctr: { x: ctr[0], y: ctr[1], z: ctr[2] }, handle, top: hi[2], bottom: lo[2] };
    ZC = { key, z }; return z;
  }
  const kindAxisDim = c => { const b = c.base || c, d = [b.w, b.d, b.h]; return c.kind === 'fan' || c.kind === 'speaker' ? Math.min(...d) : ['motor', 'batcyl', 'heater'].includes(c.kind) ? Math.max(...d) : null; };
  function planFor(c) { const fam = P.profile && P.profile.family, pl = fam && KB.PLANS[fam]; return pl && pl[c.kind] ? pl[c.kind] : null; }
  // where the handle meets the body, along the body axis (0 = rear end, 1 = front end)
  const handleT = Z => Z && Z.handle ? Math.max(0, Math.min(1, (Z.sign > 0 ? Z.handle.top[Z.ax] - Z.lo : Z.hi - Z.handle.top[Z.ax]) / Math.max(1, Z.hi - Z.lo))) : null;
  // a plan's spot along the body; for a hair dryer it follows the handle: motor over the handle, fan behind it, element in front
  function planT(pl, Z) {
    if (pl.zone !== 'main' || !pl.dyn || !Z || !Z.handle) return pl.t;
    const m = Math.max(0.22, Math.min(0.6, handleT(Z)));
    return pl.dyn === 'motor' ? m : pl.dyn === 'fan' ? Math.max(0.07, m - 0.17) : pl.dyn === 'heater' ? Math.min(0.84, Math.max(m + 0.3, (m + 1) / 2 + 0.04)) : pl.t;
  }
  function planTarget(pl, Z) {
    if (pl.zone === 'handle' && Z.handle) { const t = pl.t, a = Z.handle.top, b = Z.handle.bot; return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t }; }
    const p = Object.assign({}, Z.ctr), t = pl.zone === 'handle' ? 0.5 : planT(pl, Z);
    p[Z.ax] = Z.sign > 0 ? Z.lo + (Z.hi - Z.lo) * t : Z.hi - (Z.hi - Z.lo) * t;
    return p;
  }
  // place one part where its plan says: on the target, turned the way the plan wants, inside the rules
  function planSpot(c, placed, pl, Z) {
    const base = snapC(c), tgt = planTarget(pl, Z), axD = kindAxisDim(c);
    const turns = [[], ['z'], ['x'], ['y'], ['x', 'z'], ['y', 'z']];
    const dirOf = { front: [Z.ax, Z.sign], back: [Z.ax, -Z.sign], up: ['z', 1], down: ['z', -1] }[pl.push] || null;
    let best = null; const saved = P.comps; P.comps = placed.concat([c]);
    // a second identical part (another cell, another fan...) joins the first as a neat pack: end to end along the handle
    // or the product's axis, or side by side - same turn, touching, never scattered at an angle
    const dimsOf = q => [q.w, q.d, q.h].map(v => Math.round(v * 2) / 2).sort((x, y) => x - y).join(',');
    const sibs = placed.filter(o => o.kind === c.kind && dimsOf(o) === dimsOf(c));
    if (sibs.length) {
      const along0 = dirOf ? dirOf[0] : (pl.zone === 'handle' ? 'z' : Z.ax), G = 0.5;
      turns.forEach(seq => {
        Object.assign(c, JSON.parse(JSON.stringify(base))); if (c.rot) E.clearRot(c); seq.forEach(a => E.rotate(c, a));
        sibs.forEach(s => {
          if (Math.abs(c.w - s.w) > 0.3 || Math.abs(c.d - s.d) > 0.3 || Math.abs(c.h - s.h) > 0.3) return;
          ['x', 'y', 'z'].forEach(ax => [-1, 1].forEach(sg => {
            c.x = s.x; c.y = s.y; c.z = s.z; c[ax] = s[ax] + sg * (s[SZ[ax]] + G);
            if (!E.isValid(P, c)) return;
            const V = violations(P.comps, c.uid); if (V.some(x => x.r.hard)) return;
            const cx = c.x + c.w / 2, cy = c.y + c.d / 2, cz = c.z + c.h / 2;
            const sc = Math.hypot(cx - tgt.x, cy - tgt.y, cz - tgt.z) * 0.5 + (ax === along0 ? 0 : 6) + V.length * 12;
            if (!best || sc < best.sc) best = { sc, s: snapC(c) };
          }));
        });
      });
      if (best) { P.comps = saved; Object.assign(c, best.s); c.planWhy = pl.why; return true; }
    }
    turns.forEach(seq => {
      Object.assign(c, JSON.parse(JSON.stringify(base))); if (c.rot) E.clearRot(c); seq.forEach(a => E.rotate(c, a));
      let ori = 0;
      if (pl.orient === 'axis' && axD) ori = Math.abs(c[SZ[Z.ax]] - axD) < 0.6 ? 0 : 40;
      if (pl.orient === 'handle') ori = c.h >= Math.max(c.w, c.d) - 0.5 ? 0 : 25;
      // lying flat / facing up (the thin side up) / lying down (the long side level) / pointing at the wall
      const mn = Math.min(c.w, c.d, c.h), mx = Math.max(c.w, c.d, c.h);
      if (pl.orient === 'flat' || pl.orient === 'faceUp') ori = Math.abs(c.h - mn) < 0.6 ? 0 : 60;
      if (pl.orient === 'lying') ori = Math.abs(c.h - mx) < 0.6 && mx - mn > 1 ? 60 : 0;
      if (pl.orient === 'toWall') ori = Math.abs(c[SZ[Z.ax]] - mx) < 0.6 ? 0 : 30;
      // above other parts (the board over the batteries), or standing on one (the socket on the board, at its edge toward the wall)
      const T0 = Object.assign({}, tgt); let zMin = -Infinity, host = null;
      if (pl.above) { const ref = placed.filter(o => pl.above.includes(o.kind)); if (ref.length) { zMin = Math.max(...ref.map(o => o.z + o.h)) + 1; T0.z = zMin + c.h / 2; } }
      if (pl.on) { host = placed.find(o => o.kind === pl.on) || null; if (host) { const hc = { x: host.x + host.w / 2, y: host.y + host.d / 2 }; T0.z = host.z + host.h + c.h / 2 + 0.2; ['x', 'y'].forEach(k => { T0[k] = hc[k]; }); if (dirOf && dirOf[0] !== 'z') T0[dirOf[0]] = hc[dirOf[0]] + dirOf[1] * (host[SZ[dirOf[0]]] / 2 - c[SZ[dirOf[0]]] / 2); } }
      const others = ['x', 'y', 'z'].filter(k => k !== (dirOf ? dirOf[0] : Z.ax));
      const along = dirOf ? dirOf[0] : (pl.zone === 'handle' ? 'z' : Z.ax), R1 = dirOf ? 60 : 36;
      const stp = host ? 0.5 : 2;   // a part standing on another finds the exact spot at its edge, by the wall
      for (let d = -R1; d <= R1; d += stp) for (const o1 of [-8, -4, 0, 4, 8]) for (const o2 of [-8, -4, 0, 4, 8]) {
        const cen = Object.assign({}, T0); cen[along] += d; cen[others[0]] += o1; cen[others[1]] += o2;
        if (host && (o1 || o2) && others.includes('z')) { if ((others[0] === 'z' && o1) || (others[1] === 'z' && o2)) continue; }
        c.x = Math.round((cen.x - c.w / 2) * 2) / 2; c.y = Math.round((cen.y - c.d / 2) * 2) / 2; c.z = Math.round((cen.z - c.h / 2) * 2) / 2;
        if (c.z < zMin - 0.01) continue;
        if (host) { if (c.z < host.z + host.h - 0.01) continue; let over = true; ['x', 'y'].forEach(k => { const s = SZ[k]; if (c[k] >= host[k] + host[s] || c[k] + c[s] <= host[k]) over = false; }); if (!over) continue; }
        if (!E.isValid(P, c)) continue;
        const V = violations(P.comps, c.uid); if (V.some(x => x.r.hard)) continue;
        // pushed parts want the wall: the further along the push direction, the better
        const dPen = dirOf ? -(d * dirOf[1]) * 0.6 : Math.abs(d);
        const sc = dPen + (Math.abs(o1) + Math.abs(o2)) * 0.6 + ori + V.length * 12;
        if (!best || sc < best.sc) best = { sc, s: snapC(c) };
      }
    });
    P.comps = saved;
    if (!best) { Object.assign(c, base); return false; }
    Object.assign(c, best.s); c.planWhy = pl.why; return true;
  }
  function reasonsFor(c) {
    const out = [], R = rulesNow().filter(r => r.on), prof = P.profile || {}, Fm = KB.FAMILIES[prof.family] || KB.FAMILIES.generic;
    const w = wallInfo(c);
    if (c.planWhy && planFor(c)) out.push(L2(c.planWhy));
    if (needsWall(c) && w.dist <= 1.2) { const why = KB.WALL_WHY[c.kind]; out.push(T2(`צמוד לדופן ${faceName(w.face)}${why ? ' - ' + why.he : '.'}`, `Against the ${faceName(w.face)} wall${why ? ' - ' + why.en : '.'}`)); }
    if (c.userBattery) out.push(L2(R.find(r => r.type === 'access') && R.find(r => r.type === 'access').why));
    if (['batcyl', 'pouch', 'motor'].includes(c.kind) || partMass(c) > 25) out.push(T2(`חלק כבד - ${prof.cg === 'grip' || prof.cg === 'center' ? 'קרוב למרכז ונמוך' : 'נמוך ובמרכז'}: ${L2(prof.cgWhy || Fm.cgWhy)}`, `A heavy part - ${prof.cg === 'grip' || prof.cg === 'center' ? 'central and low' : 'low and central'}: ${L2(prof.cgWhy || Fm.cgWhy)}`));
    R.filter(r => r.type === 'minDist' && (pick(r.a, c) || pick(r.b, c))).forEach(r => {
      const others = P.comps.filter(o => o !== c && (pick(r.a, c) ? pick(r.b, o) : pick(r.a, o)));
      others.forEach(o => { const d = boxGap(c, o); if (d >= r.mm - 0.3) out.push(T2(`${f1(d)} מ״מ מ${nm(o)} (לפחות ${r.mm}) - ${L2(r.why)}`, `${f1(d)} mm from ${nm(o)} (at least ${r.mm}) - ${L2(r.why)}`)); });
    });
    R.filter(r => r.type === 'wallGap' && pick(r.a, c)).forEach(r => { if (w.dist >= r.mm - 0.3) out.push(T2(`${f1(w.dist)} מ״מ מהדופן (לפחות ${r.mm}) - ${L2(r.why)}`, `${f1(w.dist)} mm from the wall (at least ${r.mm}) - ${L2(r.why)}`)); });
    if (!out.length) out.push(T2('צמוד לשאר הרכיבים ונמוך - חוסך מקום ומקצר את החיווט.', 'Close to the other parts and low - saves room and shortens the wiring.'));
    return out;
  }
  /* ── notes for the designer: what is off in the layout she made, and how to fix it (the tool does not move anything) ── */
  const FRONT_OF = () => { const f = P.profile && P.profile.family; return f && KB.FRONT[f] && KB.PLANS[f] ? KB.FRONT[f] : null; };
  function frontSideText(Z) {
    if (Z.ax === 'x') return Z.sign > 0 ? T2('צד ימין', 'right side') : T2('צד שמאל', 'left side');
    return Z.sign > 0 ? T2('הצד האחורי', 'back side') : T2('הצד הקדמי', 'front side');
  }
  function fixFor(v) {
    const A = allParts().find(c => c.uid === v.uids[0]), B = v.uids[1] ? allParts().find(c => c.uid === v.uids[1]) : null, r = v.r, FR = FRONT_OF();
    if (r.type === 'minDist') return T2(`להרחיק את ${nm(A)} מ${nm(B)} בעוד ${f1(r.mm - v.d + 0.5)} מ״מ לפחות.`, `Move ${nm(A)} at least ${f1(r.mm - v.d + 0.5)} mm further from ${nm(B)}.`);
    if (r.type === 'wallGap') return T2(`להרחיק את ${nm(A)} מהדופן בעוד ${f1(r.mm - v.d + 0.5)} מ״מ לפחות.`, `Move ${nm(A)} at least ${f1(r.mm - v.d + 0.5)} mm away from the wall.`);
    if (r.type === 'onWall') { const w = wallInfo(A); return T2(`להצמיד את ${nm(A)} לדופן${w.face ? ' ' + faceName(w.face) : ''} (כעת ${f1(v.d)} מ״מ ממנה).`, `Move ${nm(A)} against the${w.face ? ' ' + faceName(w.face) : ''} wall (now ${f1(v.d)} mm from it).`); }
    if (r.type === 'access') return T2(`להצמיד את ${nm(A)} לדופן שבה תהיה דלת הסוללה, בלי רכיבים בינה לבין הדופן.`, `Move ${nm(A)} against the wall that will carry the battery door, with nothing in between.`);
    if (r.type === 'order') return FR ? T2(`להזיז את ${nm(A)} לכיוון ${FR.rear.he}, או את ${nm(B)} לכיוון ${FR.front.he}.`, `Move ${nm(A)} toward ${FR.rear.en}, or ${nm(B)} toward ${FR.front.en}.`) : T2(`להחליף בין המיקומים של ${nm(A)} ו${nm(B)}.`, `Swap the positions of ${nm(A)} and ${nm(B)}.`);
    return '';
  }
  // where along the body a part sits: 0 = rear end, 1 = front end
  const tAlong = (c, Z) => { const p = c[Z.ax] + c[SZ[Z.ax]] / 2, L = Math.max(1, Z.hi - Z.lo); return Z.sign > 0 ? (p - Z.lo) / L : (Z.hi - p) / L; };
  const zoneWord = t => t < 0.34 ? T2('בחלק האחורי', 'in the rear part') : t < 0.67 ? T2('באמצע', 'in the middle') : T2('בחלק הקדמי', 'in the front part');
  const zoneOf = t => t < 0.34 ? T2('בחלק האחורי של הגוף', 'in the rear part of the body') : t < 0.67 ? T2('באמצע הגוף', 'in the middle of the body') : T2('בחלק הקדמי של הגוף', 'in the front part of the body');
  function planNotes(c, Z) {
    const pl = planFor(c), out = [], FR = FRONT_OF(); if (!pl || !Z) return out;
    const why = L2(pl.why), cz = c.z + c.h / 2, inHandle = Z.handle && cz < Z.handle.top.z - 2, PT = planT(pl, Z);
    if (pl.zone === 'main') {
      if (inHandle) out.push({ sev: 'warn', uid: c.uid, text: T2(`נמצא בידית - מקומו בגוף הראשי.`, `is in the handle - it belongs in the main body.`), why });
      else if (!pl.push || pl.push === 'front' || pl.orient) {
        const t = tAlong(c, Z), d = (PT - t) * (Z.hi - Z.lo);
        if (Math.abs(PT - t) > 0.2 && Math.abs(d) > 8) {
          const to = d > 0 ? (FR ? T2(`לכיוון ${FR.front.he}`, `toward ${FR.front.en}`) : T2('קדימה', 'forward')) : (FR ? T2(`לכיוון ${FR.rear.he}`, `toward ${FR.rear.en}`) : T2('אחורה', 'backward'));
          out.push({ sev: 'warn', uid: c.uid, text: T2(`להזיז ${to}, כ-${Math.round(Math.abs(d))} מ״מ.`, `Move it ${to}, about ${Math.round(Math.abs(d))} mm.`), why });
        }
        // end-of-body parts (a fan at the inlet, an LED at the front) sit against the end wall
        if (PT <= 0.12 || PT >= 0.9) {
          const atRear = PT <= 0.12, lo = c[Z.ax], hi = c[Z.ax] + c[SZ[Z.ax]];
          const gap = (atRear ? Z.sign > 0 : Z.sign < 0) ? lo - Z.lo : Z.hi - hi;
          if (gap > 6 && Math.abs(PT - t) <= 0.2) out.push({ sev: 'warn', uid: c.uid, text: T2(`רחוק ${f1(gap)} מ״מ מ${atRear ? (FR ? FR.rear.he : 'הדופן האחורית') : (FR ? FR.front.he : 'הדופן הקדמית')} - להצמיד אותו לשם.`, `is ${f1(gap)} mm from ${atRear ? (FR ? FR.rear.en : 'the rear wall') : (FR ? FR.front.en : 'the front wall')} - move it up against it.`), why });
        }
      }
      if (pl.orient === 'axis') {
        const axD = kindAxisDim(c);
        if (axD && Math.abs(c[SZ[Z.ax]] - axD) > 0.6) out.push({ sev: 'warn', uid: c.uid, text: c.kind === 'fan' ? T2(`לסובב לרוחב זרימת האוויר.`, `Turn it across the airflow.`) : T2(`לסובב לאורך ציר המוצר.`, `Turn it along the product axis.`), why });
      }
      if (pl.push === 'down' || pl.push === 'up') {
        const I = E.interior(P.env), gap = pl.push === 'down' ? c.z - I.z0 : I.z1 - (c.z + c.h);
        if (gap > 6) out.push({ sev: 'warn', uid: c.uid, text: pl.push === 'down' ? T2(`צריך לשבת נמוך, ליד התחתית (כעת ${f1(gap)} מ״מ מעליה).`, `should sit low, by the bottom (now ${f1(gap)} mm above it).`) : T2(`צריך לשבת גבוה, מתחת לדופן העליונה (כעת ${f1(gap)} מ״מ ממנה).`, `should sit high, under the top wall (now ${f1(gap)} mm from it).`), why });
      }
    } else if (pl.zone === 'handle' && Z.handle) {
      if (!inHandle) out.push({ sev: 'warn', uid: c.uid, text: T2(`נמצא בגוף הראשי - מקומו בידית.`, `is in the main body - it belongs in the handle.`), why });
      else {
        const a = Z.handle.top, b = Z.handle.bot, L = Math.max(1, a.z - b.z), t = (a.z - cz) / L, d = (PT - t) * L;
        if (Math.abs(PT - t) > 0.25 && Math.abs(d) > 8) out.push({ sev: 'warn', uid: c.uid, text: T2(`צריך לשבת ${pl.t > 0.75 ? 'בתחתית הידית' : pl.t < 0.35 ? 'בראש הידית' : 'באמצע הידית'} - להזיז אותו ${d > 0 ? 'למטה' : 'למעלה'} בכ-${Math.round(Math.abs(d))} מ״מ.`, `should sit ${pl.t > 0.75 ? 'at the bottom of the handle' : pl.t < 0.35 ? 'at the top of the handle' : 'mid-handle'} - move it ${d > 0 ? 'down' : 'up'} by about ${Math.round(Math.abs(d))} mm.`), why });
      }
    }
    return out;
  }
  // centre of gravity against the handle line (hand-held products with a handle)
  const cgOff = Z => { const cg = computeCG(); return cg && Z && Z.handle ? (cg[Z.ax] - Z.handle.top[Z.ax]) * Z.sign : 0; };
  function cgNote(Z) {
    const fam = P.profile && P.profile.family, F = KB.FAMILIES[fam];
    if (!Z || !Z.handle || !F || F.cg !== 'grip' || !P.comps.length) return null;
    const cg = computeCG(); if (!cg) return null;
    const L = Z.hi - Z.lo, hc = Z.handle.top[Z.ax], off = (cg[Z.ax] - hc) * Z.sign, tol = Math.max(10, L * 0.12);
    if (Math.abs(off) <= tol) return null;
    const FR = FRONT_OF();
    return { sev: 'warn', uid: null, act: { type: 'cg' }, text: T2(`מרכז הכובד נמצא ${f1(Math.abs(off))} מ״מ ${off > 0 ? (FR ? 'לכיוון ' + FR.front.he : 'לפני הידית') : (FR ? 'לכיוון ' + FR.rear.he : 'מאחורי הידית')} מקו הידית - המוצר ייטה ביד ויעייף את פרק היד.`, `The centre of gravity is ${f1(Math.abs(off))} mm ${off > 0 ? (FR ? 'toward ' + FR.front.en : 'ahead of the handle') : (FR ? 'toward ' + FR.rear.en : 'behind the handle')} of the handle line - the product will tip in the hand and tire the wrist.`), fix: T2('להזיז את המנוע והמאוורר יחד כך שישבו מעל חיבור הידית. אם אין לכך מקום - להזיז בתכנון המעטפת את חיבור הידית אל מתחת למרכז הכובד.', 'Move the motor and fan together so they sit above where the handle joins. If there is no room - move where the handle joins, in the housing design, under the centre of gravity.'), why: L2(F.cgWhy) };
  }
  function fixNotes() {
    const out = [], Z = productZones();
    violations().forEach(v => {
      const c = allParts().find(q => q.uid === v.uids[0]);
      if (v.r.type === 'onWall' && !v.r.hard && c && planFor(c)) return; // the plan note says where it goes
      // which part to move: for an order rule, the one that has a plan; otherwise the first
      const mv = v.r.type === 'order' ? (v.uids.map(u => allParts().find(q => q.uid === u)).find(q => q && planFor(q)) || c) : c;
      out.push({ sev: v.r.hard ? 'bad' : 'warn', uid: v.uids[0], uids: v.uids, act: { type: 'rule', uid: mv ? mv.uid : v.uids[0] }, text: violText(v), fix: fixFor(v), why: L2(v.r.why) });
    });
    P.comps.forEach(c => planNotes(c, Z).forEach(n => { n.act = { type: 'plan', uid: c.uid }; out.push(n); }));
    const cgn = cgNote(Z); if (cgn) out.push(cgn);
    { const frr = P.parked.some(c => !c.staged) ? fitRec() : null;
      P.parked.filter(c => !c.staged).forEach(c => out.push(frr && frr.roomy ? { sev: 'bad', uid: c.uid, text: T2(`${nm(c)} לא נכנס למוצר.`, `${nm(c)} was not placed.`), fix: T2('יש מספיק נפח במוצר - כדאי לבדוק אם כלל מסוים מונע את המיקום, או למקם את הרכיב ידנית.', 'There is enough volume - check whether a rule blocks the spot, or place the part by hand.') } : { sev: 'bad', uid: c.uid, act: { type: 'fit' }, text: T2(`${nm(c)} לא נכנס למוצר בגודלו הנוכחי.`, `${nm(c)} does not fit at the current size.`), fix: T2('להגדיל את המוצר עד שיהיה מקום לכל הרכיבים.', 'Enlarge the product until every part has room.') })); }
    // notes speak up only when the designer moved a part somewhere the recommendation does not hold (or a part has no room)
    const hand = new Set(allParts().filter(c => c.byHand).map(c => c.uid));
    const keep = n => (n.act && n.act.type === 'fit') || (n.act && n.act.type === 'cg' ? hand.size > 0 : n.uid && hand.has(n.uid)) || (n.act && n.act.uid && hand.has(n.act.uid)) || (n.uids && n.uids.some(u => hand.has(u)));
    for (let i = out.length - 1; i >= 0; i--) if (!keep(out[i])) out.splice(i, 1);
    // one note per part and action is enough
    const seen = new Set();
    return out.filter(n => { const k = (n.act ? n.act.type + (n.act.uid || '') : '') + n.text; if (seen.has(k)) return false; seen.add(k); return true; })
      .sort((a, b) => (a.sev === 'bad' ? 0 : 1) - (b.sev === 'bad' ? 0 : 1));
  }
  // "Do": the tool carries out what the note recommends
  document.addEventListener('click', e => { const b = e.target.closest('[data-fixgo]'); if (b && UI.notesNow) fixApply(UI.notesNow[+b.dataset.fixgo]); });
  // slide the air module (motor + fan, or the heaviest part in the body) along the body until the weight sits over the handle
  function cgBalance(Z, tell) {
    let ids = P.comps.filter(q => ['motor', 'fan'].includes(q.kind)).map(q => q.uid);
    if (!ids.length) { const h = P.comps.filter(q => { const pl = planFor(q); return !pl || pl.zone === 'main'; }).sort((x, y) => partMass(y) - partMass(x))[0]; if (h) ids = [h.uid]; }
    if (!ids.length || !Z || !Z.handle) return null;
    const H = grpStart(ids), off0 = Math.abs(cgOff(Z)); let best = null;
    for (let d = -90; d <= 90; d += 1.5) { const dl = { x: 0, y: 0, z: 0 }; dl[Z.ax] = d; if (!grpTry(H, dl) || !grpRules(H)) continue; const off = Math.abs(cgOff(Z)); if (!best || off < best.off - 0.05 || (Math.abs(off - best.off) <= 0.05 && Math.abs(d) < Math.abs(best.d))) best = { off, dl, d }; }
    if (!best || best.off >= off0 - 0.5) { grpTry(H, { x: 0, y: 0, z: 0 }); return null; }
    grpTry(H, best.dl);
    if (tell && best.off > Math.max(10, (Z.hi - Z.lo) * 0.12)) setTimeout(() => post(T2(`מרכז הכובד קרב לקו הידית ככל שהמקום מאפשר (נשארו ${f1(best.off)} מ״מ). כדי לסגור את הפער כדאי לשקול בתכנון המעטפת להזיז את חיבור הידית קדימה, קרוב יותר לגוף החימום.`, `The centre of gravity moved as close to the handle line as the room allows (${f1(best.off)} mm left). To close the gap, consider moving where the handle joins forward in the housing design, closer to the element.`), 'rec'), 300);
    return { c: byId(ids[0]), off: best.off };
  }
  function fixApply(n) {
    if (!n || !n.act) return;
    const A = n.act, Z = productZones();
    if (A.type === 'fit') {
      busy(() => { let fit = P.stl.fit || 1; for (let i = 0; i < 30 && P.parked.length && fit < 3; i++) { fit *= 1.04; setProductScale(fit); } logEvent('fix', n.text, { act: 'fit' }); if (P.parked.length) toast(T2('גם בהגדלה פי 3 אין מקום לכל הרכיבים', 'Even at 3× there is no room for every part'), 3500); else toast(T2('המוצר הוגדל - כל הרכיבים בפנים', 'Product enlarged - every part is inside'), 2400); });
      return;
    }
    pushUndo();
    let c = null, ok = false;
    if (A.type === 'cg') {
      const r = cgBalance(Z, true); ok = !!r; if (r) c = r.c;
    } else {
      c = byId(A.uid); if (!c) { cancelUndo(); return; }
      if (['usbc', 'port'].includes(c.kind) && portNow()) {
        const pcb = P.comps.find(q => q.kind === 'pcb' && !q.anchor), keep = P.comps.filter(q => q !== c && q !== pcb);
        const got = placePortPair(keep); ok = got.includes(c);
        if (ok) { got.forEach(q => { q.byHand = false; q.reasons = null; }); logEvent('fix', n.text, { uid: c.uid }); save(); renderAll(); toast(T2('שקע הטעינה הוצמד לפתח שסימנת, על הכרטיס ✓', 'The charging socket now sits at the opening you marked, on the board ✓'), 2600); return; }
      }
      const pl = planFor(c), others = P.comps.filter(q => q !== c);
      // identical parts (two cells) are put back together as one neat pack, following the handle's slant
      const mates = pl && Z ? P.comps.filter(q => q !== c && q.kind === c.kind && sameDims(q, c) && !q.locked) : [];
      if (mates.length) {
        const grp = [c].concat(mates), keep = grp.map(snapC);
        grp.forEach(m => { if (m.rot) E.clearRot(m); delete m.packId; });
        ok = placePack(grp, P.comps.filter(q => !grp.includes(q)), pl, Z);
        if (ok) { tiltToHandle(P.comps); grp.forEach(m => { m.byHand = false; m.reasons = null; }); }
        else grp.forEach((m, i) => Object.assign(m, JSON.parse(JSON.stringify(keep[i]))));
      }
      if (!ok && pl && Z) ok = planSpot(c, others, pl, Z);
      if (!ok) { const keep = snapC(c); ok = bestSpot(c, others); if (!ok) Object.assign(c, keep); }
    }
    if (!ok) { cancelUndo(); toast(T2('לא נמצא מקום מתאים - כדאי לפנות מקום או להגדיל את המוצר', 'No suitable spot was found - make room or enlarge the product'), 3500); return; }
    c.reasons = null; c.byHand = false; P.flow.arrangeOk = false; selectPart(c.uid);
    // the lesson, not the instruction: which part and why its place matters
    logEvent('fix', n.why ? `${nm(c)}: ${n.why}` : `${nm(c)}: ${n.text}`, { act: A.type, part: nm(c) });
    renderAll();
    toast(T2(`בוצע: ${nm(c)} הועבר`, `Done: ${nm(c)} moved`), 2000);
  }

  // what the tool recommends for one part, for the part panel and the report
  function partGuide(c) {
    const pl = planFor(c), lines = [];
    if (pl) lines.push(L2(pl.why));
    const R = rulesNow().filter(r => r.on);
    if (needsWall(c) && !pl) { const why = KB.WALL_WHY[c.kind]; lines.push(T2(`צמוד לדופן${why ? ' - ' + why.he : '.'}`, `Against a wall${why ? ' - ' + why.en : '.'}`)); }
    R.filter(r => r.type === 'minDist' && (pick(r.a, c) || pick(r.b, c)) && P.comps.some(o => o !== c && (pick(r.a, c) ? pick(r.b, o) : pick(r.a, o)))).forEach(r => lines.push(T2(`לפחות ${r.mm} מ״מ מ${kindName(pick(r.a, c) ? r.b : r.a)} - ${L2(r.why)}`, `At least ${r.mm} mm from ${kindName(pick(r.a, c) ? r.b : r.a)} - ${L2(r.why)}`)));
    R.filter(r => r.type === 'wallGap' && pick(r.a, c)).forEach(r => lines.push(T2(`לפחות ${r.mm} מ״מ מהדופן - ${L2(r.why)}`, `At least ${r.mm} mm from the wall - ${L2(r.why)}`)));
    if (!lines.length && (['batcyl', 'pouch', 'motor'].includes(c.kind) || partMass(c) > 25)) { const prof = P.profile || {}, Fm = KB.FAMILIES[prof.family] || KB.FAMILIES.generic; lines.push(T2(`חלק כבד - ${L2(prof.cgWhy || Fm.cgWhy)}`, `A heavy part - ${L2(prof.cgWhy || Fm.cgWhy)}`)); }
    return lines;
  }
  const sameDims = (p, q) => { const s = o => [o.w, o.d, o.h].map(v => Math.round(v * 2) / 2).sort((x, y) => x - y).join(','); return s(p) === s(q); };
  // a pack of identical parts: planned as one box (end to end along their length first, else side by side), then split into the parts
  function placePack(grp, placed, pl, Z) {
    const n = grp.length, c0 = grp[0], G = 0.5, base = snapC(c0), snaps = grp.map(snapC); if (grp.some(m => m.rot)) return false; let bestP = null;
    const dims = ['w', 'd', 'h'], longK = dims.slice().sort((x, y) => c0[y] - c0[x])[0], shortK = dims.slice().sort((x, y) => c0[x] - c0[y])[0];
    for (const k of [longK, shortK]) {
      const single = c0[k], V = Object.assign(JSON.parse(JSON.stringify(base)), { uid: '__pack', name: nm(c0) });
      V[k] = n * single + (n - 1) * G;
      if (!planSpot(V, placed, pl, Z)) continue;
      const len = n * single + (n - 1) * G, ax = ['x', 'y', 'z'].find(a => Math.abs(V[SZ[a]] - len) < 0.01) || 'z';
      grp.forEach((m, i) => {
        Object.assign(m, { perm: V.perm ? Object.assign({}, V.perm) : m.perm, out: V.out, rot: null, w: V.w, d: V.d, h: V.h, x: V.x, y: V.y, z: V.z });
        m[SZ[ax]] = single; m[ax] = V[ax] + i * (single + G); m.planWhy = pl.why; m.packId = c0.uid;
      });
      const saved = P.comps; P.comps = placed.concat(grp);
      const ok = grp.every(m => E.isValid(P, m)) && !grp.some(m => violations(P.comps, m.uid).some(v => v.r.hard));
      P.comps = saved;
      // both ways (end to end, side by side) are tried; the one that sits best for the plan wins (lowest when it goes down)
      if (ok) { const zc = V.z + V.h / 2, sc = pl.push === 'down' ? zc : pl.push === 'up' ? -zc : 0; if (!bestP || sc < bestP.sc - 0.5) bestP = { sc, s: grp.map(snapC) }; if (!pl.push || !['down', 'up'].includes(pl.push)) break; }
      grp.forEach((m, i) => Object.assign(m, JSON.parse(JSON.stringify(snaps[i]))));
    }
    if (bestP) { grp.forEach((m, i) => Object.assign(m, JSON.parse(JSON.stringify(bestP.s[i])))); return true; }
    return false;
  }
  // parts that lie along the handle (cells, a long board) follow its slant, as a designer would lay them in a raked grip
  function tiltToHandle(placed) {
    const Z = productZones(); if (!Z || !Z.handle || !['x', 'y'].includes(Z.ax)) return;
    const u = Z.ax, rax = u === 'x' ? 'y' : 'x', T0 = Z.handle.top, B0 = Z.handle.bot;
    let du = Z.handle.slope ? Z.handle.slope[u] : T0[u] - B0[u], dv = Z.handle.slope ? 1 : T0.z - B0.z; if (dv < 0) { du = -du; dv = -dv; }
    const L = Math.hypot(du, dv); if (!L) return; du /= L; dv /= L;
    const deg = Math.atan2(-du, dv) * 180 / Math.PI; if (Math.abs(deg) < 3 || Math.abs(deg) > 45) return;
    const want = placed.filter(c => { const pl = planFor(c); return pl && pl.zone === 'handle' && pl.orient === 'handle' && !c.rot && c.h >= Math.max(c.w, c.d) - 0.5; });
    const groups = []; want.forEach(c => { const g = c.packId && groups.find(gr => gr[0].packId === c.packId); if (g) g.push(c); else groups.push([c]); });
    groups.forEach(grp => {
      grp.sort((p, q) => p.z - q.z);
      const keep = grp.map(snapC), G = 0.5, n = grp.length, single = grp[0].h;
      const cen = { x: 0, y: 0, z: 0 }; grp.forEach(c => { cen.x += (c.x + c.w / 2) / n; cen.y += (c.y + c.d / 2) / n; cen.z += (c.z + c.h / 2) / n; });
      // the turned box of each part (same maths as the engine's angle setting)
      const A = deg * Math.PI / 180, co = Math.abs(Math.cos(A)), si = Math.abs(Math.sin(A));
      const su = SZ[u], ru = grp[0][su], rv = grp[0].h, U = ru * co + rv * si, Vv = ru * si + rv * co;
      const pu = -dv, pv = du;   // across the handle, in the same plane
      let best = null;
      for (let s = -30; s <= 30; s += 1.5) for (let p = -8; p <= 8; p += 1) {
        grp.forEach((c, i) => {
          const k = i - (n - 1) / 2, cu = cen[u] + du * (k * (single + G) + s) + pu * p, cv = cen.z + dv * (k * (single + G) + s) + pv * p;
          c.rot = { ax: rax, a: deg, u: ru, v: rv }; c[su] = U; c.h = Vv; c[u] = cu - U / 2; c.z = cv - Vv / 2;
        });
        const ok = grp.every(c => E.isValid(P, c)) && !grp.some(c => violations(P.comps, c.uid).some(v => v.r.hard));
        if (ok) { const sc = Math.abs(s) + Math.abs(p) * 1.5; if (!best || sc < best.sc) best = { sc, s: grp.map(snapC) }; }
      }
      grp.forEach((c, i) => Object.assign(c, JSON.parse(JSON.stringify(best ? best.s[i] : keep[i]))));
    });
  }
  // the charging socket goes exactly behind the port the designer marked, its plug facing out; the board is set at the height
  // that lets the socket sit on it (on top of the board, or under it when the board does not fit lower down)
  function orientBy(c, want) {
    const base = snapC(c); let best = null;
    [[], ['z'], ['x'], ['y'], ['x', 'z'], ['y', 'z'], ['z', 'x'], ['x', 'y']].forEach(seq => {
      Object.assign(c, JSON.parse(JSON.stringify(base))); if (c.rot) E.clearRot(c); seq.forEach(k => E.rotate(c, k));
      const sc = want(c); if (best == null || sc < best.sc) best = { sc, s: snapC(c) };
    });
    Object.assign(c, best.s);
  }
  function placePortPair(placed) {
    const q = portNow(); if (!q) return [];
    const usb = P.comps.find(c => ['usbc', 'port'].includes(c.kind) && !c.anchor); if (!usb) return [];
    const pcb = P.comps.find(c => c.kind === 'pcb' && !c.anchor);
    const hn = Math.hypot(q.nx, q.ny), ux = q.nx / hn, uy = q.ny / hn;   // the plug direction, level
    // the socket: lying flat (its thinnest side up), its plug axis along the opening's direction. The plug axis is the one
    // with a full ring at one end (the mouth) and only thin solder legs at the other; with no such mesh, the side that is
    // not the ~8.9 mm mouth width
    const endSpan = (M, ax, lo, len) => { const o = [0, 1, 2].filter(k => k !== ax); let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity, n = 0;
      for (let i = 0; i < M.length; i += 3) { const x = M[i + ax]; if (lo ? x > 0.5 : x < len - 0.5) continue; n++; a0 = Math.min(a0, M[i + o[0]]); a1 = Math.max(a1, M[i + o[0]]); b0 = Math.min(b0, M[i + o[1]]); b1 = Math.max(b1, M[i + o[1]]); }
      return n ? Math.max(0, a1 - a0) * Math.max(0, b1 - b0) : 0; };
    { const B = usb.base || { w: usb.w, d: usb.d, h: usb.h }, BL = ['w', 'd', 'h'], BV = [B.w, B.d, B.h], thin = BV.indexOf(Math.min(...BV));
      const M0 = usb.meshId && MESHES[usb.meshId] ? MESHES[usb.meshId].tris : null; let plug = -1, best = 1.6;
      if (M0) [0, 1, 2].filter(k => k !== thin).forEach(k => { const lo = endSpan(M0, k, true, BV[k]), hi = endSpan(M0, k, false, BV[k]), r = Math.max(lo, hi) / Math.max(0.05, Math.min(lo, hi)); if (r > best) { best = r; plug = k; } });
      if (plug < 0) { const o = [0, 1, 2].filter(k => k !== thin), wi = o.reduce((p, k) => Math.abs(BV[k] - 8.94) < Math.abs(BV[p] - 8.94) ? k : p, o[0]); plug = o.find(k => k !== wi); if (Math.abs(BV[wi] - 8.94) > 0.9) plug = BV[o[0]] >= BV[o[1]] ? o[0] : o[1]; }
      orientBy(usb, c => { const pm = c.perm || { x: 'w', y: 'd', z: 'h' }; return (pm.x === BL[plug] ? 0 : 10) + (pm.z === BL[thin] ? 0 : 5); }); }
    if (usb.rot) E.clearRot(usb);
    const L = usb.w, Wd = usb.d, Hh = usb.h;
    let mouthAtLow = false;
    if (usb.meshId && R3.meshRel) { const M = R3.meshRel(usb, false, 'full'); if (M && M.length) mouthAtLow = endSpan(M, 0, true, L) > endSpan(M, 0, false, L) * 1.15; }
    // turn it (any angle) so the mouth faces the opening
    let ang = Math.atan2(uy, ux) * 180 / Math.PI + (mouthAtLow ? 180 : 0); while (ang > 180) ang -= 360; while (ang <= -180) ang += 360;
    if (Math.abs(ang) > 0.5) { usb.rot = { ax: 'z', a: ang, u: L, v: Wd }; const A = ang * Math.PI / 180, co = Math.abs(Math.cos(A)), si = Math.abs(Math.sin(A)); usb.w = L * co + Wd * si; usb.d = L * si + Wd * co; }
    const put = (c, cx, cy, cz) => { c.x = Math.round((cx - c.w / 2) * 4) / 4; c.y = Math.round((cy - c.d / 2) * 4) / 4; c.z = Math.round((cz - c.h / 2) * 4) / 4; };
    const putZ = (c, z) => { c.z = Math.round(z * 100) / 100; };
    const saved = P.comps; let t0 = null, z0 = 0;
    // slide in from the port until the socket is just inside the wall
    for (const dz of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 3, -3, 4, -4]) {
      for (let t = 0; t <= 30; t += 0.25) { put(usb, q.x - ux * (L / 2 + t), q.y - uy * (L / 2 + t), q.z + dz); P.comps = placed.concat([usb]); if (E.isValid(P, usb)) { t0 = t; z0 = dz; break; } }
      if (t0 != null) break;
    }
    if (t0 == null) { P.comps = saved; return []; }
    usb.out = Math.abs(ux) >= Math.abs(uy) ? 'x' : 'y'; usb.portAt = true;
    const out = [usb];
    // the board: under the socket's back (top mount), or over it (bottom mount); the socket may step back up to 5 mm from the wall
    // so it still sits on the board - the plug reaches it through the opening
    let found = null;
    if (pcb) {
      orientBy(pcb, c => Math.abs(c.h - Math.min(c.w, c.d, c.h)));
      const R = Math.max(pcb.w, pcb.d) / 2, px = -uy, py = ux;
      for (let sb = 0; sb <= 16 && !found; sb += 0.5) for (const mnt of ['top', 'under']) {
        if (found) break;
        const cxu = q.x - ux * (L / 2 + t0 + sb), cyu = q.y - uy * (L / 2 + t0 + sb); put(usb, cxu, cyu, q.z + z0); P.comps = placed.concat([usb]); if (!E.isValid(P, usb)) continue;
        const rear = { x: cxu - ux * (L / 2 - 2), y: cyu - uy * (L / 2 - 2) };
        const holds = (cx, cy) => pcb.disc ? Math.hypot(rear.x - cx, rear.y - cy) <= Math.min(pcb.w, pcb.d) / 2 - 0.5 : Math.abs(rear.x - cx) <= pcb.w / 2 - 0.5 && Math.abs(rear.y - cy) <= pcb.d / 2 - 0.5;
        const zb = mnt === 'top' ? usb.z - pcb.h : usb.z + usb.h;
        for (let s = -R; s <= R && !found; s += 0.5) for (const o of [0, -3, 3, -6, 6, -10, 10]) {
          const cx = rear.x - ux * s + px * o, cy = rear.y - uy * s + py * o; if (!holds(cx, cy)) continue;
          put(pcb, cx, cy, 0); putZ(pcb, zb); P.comps = placed.concat([usb, pcb]); 
          if (!E.isValid(P, pcb)) continue; if (violations(P.comps, pcb.uid).some(x => x.r.hard)) continue;
          found = { mnt, sb, t0, u: snapC(usb), p: snapC(pcb) }; break;
        }
      }
    }
    P.comps = saved;
    if (found) {
      Object.assign(usb, found.u); Object.assign(pcb, found.p); out.push(pcb);
      pcb.planWhy = found.mnt === 'top' ? { he: 'בגובה של נקודת החיבור לכבל - שקע ה-USB-C מולחם על הכרטיס, בקצה שפונה לפתח.', en: 'At the height of the cable port - the USB-C socket is soldered on the board, at the edge facing the opening.' } : { he: 'אין מקום לכרטיס מתחת לשקע, ולכן הוא מעליו - שקע ה-USB-C מולחם בצד התחתון של הכרטיס, מול הפתח.', en: 'There is no room for the board under the socket, so it is above it - the USB-C socket is soldered on its underside, facing the opening.' };
    } else put(usb, q.x - ux * (L / 2 + t0), q.y - uy * (L / 2 + t0), q.z + z0);
    usb.planWhy = found && found.sb > 0.4 ? { he: `מאחורי נקודת החיבור שסימנת, הפתח פונה החוצה. הוא ${f1(found.sb)} מ״מ פנימה מהדופן כדי לשבת על הכרטיס - יש לתכנן בדופן שקע מתאים לתקע.${found.sb > 3 ? ' הכרטיס לא מתקרב יותר לדופן בגובה הזה בגלל שיפוע הדפנות. כדי לקרב: כרטיס קטן יותר, או נקודת חיבור גבוהה יותר.' : ''}`, en: `Behind the port you marked, its opening facing out. It sits ${f1(found.sb)} mm in from the wall so it rests on the board - plan a matching recess in the wall for the plug.${found.sb > 3 ? ' The board cannot get closer to the wall at this height because the walls slope. To bring it closer: a smaller board, or a higher port.' : ''}` } : { he: 'בדיוק מאחורי נקודת החיבור שסימנת, צמוד לדופן מבפנים, והפתח שלו פונה החוצה - הכבל נכנס ישר לשקע.', en: 'Right behind the port you marked, against the inside of the wall, its opening facing out - the cable goes straight in.' };
    return out;
  }
  function autoArrange(quiet) {
    pushUndo();
    P.comps = allParts(); P.parked = [];
    const all = P.comps.slice(), start = all.map(snapC); all.forEach(c => { delete c.packId; delete c.portAt; });
    const rank = c => (needsWall(c) ? 0 : 2) + (['batcyl', 'pouch', 'motor', 'heater'].includes(c.kind) ? 0 : 1);
    const planned = c => planFor(c) ? (planFor(c).zone === 'main' ? 0 : 1) : 2, seqOf = c => (planFor(c) && planFor(c).seq) || 0;
    let order = all.filter(c => !c.anchor).sort((a, b) => planned(a) - planned(b) || seqOf(a) - seqOf(b) || rank(a) - rank(b) || b.w * b.d * b.h - a.w * a.d * a.h), placed = [], best = null;
    // a part that did not fit goes first in the next try (the parts it must keep away from then find room around it)
    for (let attempt = 0; attempt < 4; attempt++) {
      all.forEach((c, i) => Object.assign(c, JSON.parse(JSON.stringify(start[i]))));
      placed = []; const failed = [];
      all.filter(c => c.anchor).forEach(c => { P.comps = placed.concat([c]); if (placeAnchored(c)) placed.push(c); else failed.push(c); });
      const Z = productZones();
      const packed = new Set();
      P.comps = all; placePortPair(placed).forEach(c => { packed.add(c); placed.push(c); });
      order.forEach(c => {
        if (packed.has(c)) return;
        c.planWhy = null; const pl = Z && planFor(c);
        // identical parts with the same place (two cells, say) go in together as one neat pack
        if (pl) { const mates = order.filter(o => o !== c && !packed.has(o) && o.kind === c.kind && sameDims(o, c)); if (mates.length) { const grp = [c].concat(mates); if (placePack(grp, placed, pl, Z)) { grp.forEach(m => { packed.add(m); placed.push(m); }); return; } } }
        if (pl && planSpot(c, placed, pl, Z)) placed.push(c); else if (bestSpot(c, placed)) placed.push(c); else failed.push(c);
      });
      const res = { placed: placed.slice(), snaps: all.map(snapC) };
      if (!best || placed.length > best.placed.length) best = res;
      if (!failed.length) break;
      order = failed.filter(c => !c.anchor).concat(order.filter(c => !failed.includes(c)));
    }
    all.forEach((c, i) => Object.assign(c, best.snaps[i])); placed = best.placed;
    P.comps = placed;
    tiltToHandle(placed);
    const out = all.filter(c => !placed.includes(c)); P.parked = out;
    // for each part left out: would it fit without the rules? then say which rule keeps it out
    out.forEach(c => {
      const keep = snapC(c); c.whyOut = null;
      if (bestSpot(c, placed, { noRules: true })) { const saved = P.comps; P.comps = placed.concat([c]); const V = violations(P.comps, c.uid).filter(v => v.r.hard).sort((a, b) => (a.r.type === 'wallGap' ? 0 : 1) - (b.r.type === 'wallGap' ? 0 : 1)); P.comps = saved; if (V.length) c.whyOut = V[0]; }
      Object.assign(c, keep);
    });
    P.comps.forEach(c => { c.byHand = false; });
    { const Zb = productZones(); if (cgNote(Zb)) cgBalance(Zb, true); }
    P.comps.forEach(c => { c.reasons = reasonsFor(c); });
    P.flow.autoDone = true; P.flow.arrangeOk = false;
    renderAll();
    if (!quiet) arrangeSummary(out);
  }
  function arrangeSummary(out) {
    const V = violations(), lines = [];
    out.forEach(c => lines.push(c.whyOut ? T2(`${nm(c)} לא שובץ: אין מיקום שעומד בכלל „${ruleLabel(c.whyOut.r)}${c.whyOut.r.mm && !['onWall', 'access'].includes(c.whyOut.r.type) ? ' ' + c.whyOut.r.mm + ' מ״מ' : ''}”. ${L2(c.whyOut.r.why)} מומלץ לבחון את ההמלצה לגודל המוצר.`, `${nm(c)} was not placed: no position meets the rule “${ruleLabel(c.whyOut.r)}${c.whyOut.r.mm && !['onWall', 'access'].includes(c.whyOut.r.type) ? ' ' + c.whyOut.r.mm + ' mm' : ''}”. ${L2(c.whyOut.r.why)} See the product-size recommendation.`) : T2(`${nm(c)} לא שובץ: אין מספיק מקום במוצר בגודלו הנוכחי. מומלץ לבחון את ההמלצה לגודל המוצר.`, `${nm(c)} was not placed: there is not enough room at the current product size. See the product-size recommendation.`)));
    V.filter(v => !v.r.hard).slice(0, 2).forEach(v => lines.push(T2('לתשומת לב: ', 'Note: ') + violText(v) + ' ' + L2(v.r.why)));
    if (lines.length) post(lines.join('\n'), out.length ? 'warn' : 'rec');
  }


  /* ── recommendations: wall thickness, product size, centre of gravity ── */
  const WALL_RANGE = { abs: [1.2, 3.5], pcabs: [1.0, 3.5], pc: [1.0, 4.0], pp: [0.8, 3.8], pa6: [0.8, 3.0], other: [1.2, 3.5] };
  function wallRec() {
    if (!STLD) return null;
    const big = Math.max(STLD.W, STLD.D, STLD.H), m = P.mfg.mat || 'abs', R2 = WALL_RANGE[m] || WALL_RANGE.abs;
    let v = big < 80 ? 1.5 : big < 200 ? 2.0 : 2.5;
    if (m === 'pp' || m === 'pa6') v -= 0.3;
    if ((P.profile && P.profile.use || P.usage) === 'handheld' && big > 120) v += 0.2;
    v = Math.round(Math.min(R2[1], Math.max(R2[0], v)) * 10) / 10;
    const why = T2(`למוצר בגודל ${f1(big)} מ״מ, בחומר ${L(PL.MAT[m] ? PL.MAT[m].n : { he: m, en: m })}: הטווח המקובל להזרקה הוא ${R2[0]}-${R2[1]} מ״מ. דופן עבה מדי מתכווצת ומשאירה שקעים ומאריכה את זמן הקירור; דקה מדי לא מתמלאת ונשברת בנפילה.`, `For a ${f1(big)} mm product in ${m}: the usual moulding range is ${R2[0]}-${R2[1]} mm. Too thick shrinks, sinks and cools slowly; too thin does not fill and breaks when dropped.`);
    return { v, why, cur: P.env.wall };
  }
  function fitRec() {
    if (!STLD || !STLD.vol || !allParts().length) return null;
    const v = STLD.vol, usable = (v.innerVol || 0), parts = allParts().reduce((a, c) => a + c.w * c.d * c.h, 0);
    if (!usable || !parts) return null;
    const fill = parts / usable;
    if (P.parked.length && fill < 0.15) {
      // the parts take a small share of the room: size is not what keeps them out - enlarging would only make them float
      return { s: 1, grow: false, fill, roomy: true, why: T2(`הרכיבים תופסים רק ${Math.round(fill * 100)}% מהנפח הפנימי, כך שהגודל אינו הבעיה - הגדלה רק תשאיר אותם "צפים" בתוך המוצר. כדאי לבדוק את הכללים ואת מיקום הרכיבים שלא נכנסו.`, `The parts take only ${Math.round(fill * 100)}% of the inner volume, so size is not the issue - enlarging would only leave them floating inside. Check the rules and where the left-out parts should go.`) };
    }
    if (P.parked.length) {
      let s = Math.cbrt(parts / (usable * 0.38));
      const I = E.interior(P.env), ext = [I.x1 - I.x0, I.y1 - I.y0, I.z1 - I.z0].sort((a, b) => a - b);
      P.parked.forEach(c => {
        const gap = Math.max(0, ...rulesNow().filter(r => r.on && r.type === 'wallGap' && pick(r.a, c)).map(r => r.mm));
        const dims = [c.w, c.d, c.h].sort((a, b) => a - b).map(v => v + 2 * gap + 2);
        dims.forEach((v, i) => { s = Math.max(s, v / ext[i]); });
      });
      s = Math.min(1.8, Math.max(1.05, Math.ceil(s * 50) / 50));
      return { s, grow: true, fill, why: T2(`${P.parked.length} רכיבים לא נכנסים. הרכיבים תופסים ${Math.round(fill * 100)}% מהנפח הפנימי - בדרך כלל אפשר להגיע ל-35-40% בלבד, כי צריך מקום לחיווט, למרווחים ולמבנה.`, `${P.parked.length} parts do not fit. The parts take ${Math.round(fill * 100)}% of the inner volume - usually only 35-40% is reachable, since wiring, gaps and structure need room.`) };
    }
    if (fill < 0.12 && P.comps.length) {
      const I = E.interior(P.env), ext = ['x', 'y', 'z'].map(k => { const lo = Math.min(...P.comps.map(c => c[k])), hi = Math.max(...P.comps.map(c => c[k] + c[SZ[k]])); return (hi - lo + 6) / (I[k + '1'] - I[k + '0']); });
      let s = Math.max(Math.cbrt(parts / (usable * 0.3)), ...ext, 0.6);
      s = Math.floor(s * 50) / 50;
      if (s < 0.95) return { s, grow: false, fill, why: T2(`הרכיבים תופסים רק ${Math.round(fill * 100)}% מהנפח הפנימי. אפשר להקטין את המוצר בלי לפגוע בסידור - מוצר קטן יותר זול יותר בחומר ובתבנית ונוח יותר.`, `The parts take only ${Math.round(fill * 100)}% of the inner volume. The product can shrink without hurting the layout - smaller costs less in material and tooling and is handier.`) };
    }
    return { ok: true, fill };
  }
  // after the shell changes: a part that now pokes through moves the least it must; if it cannot, it waits outside
  function keepPartsInside() {
    const bad = P.comps.filter(c => !E.isValid(P, c));
    bad.forEach(c => { if (!nudgeValid(c, 15)) { P.comps = P.comps.filter(q => q !== c); if (!placeWithOthersFixed2(c)) P.parked.push(c); } });
  }
  function placeWithOthersFixed2(c) { P.comps.push(c); if (placeWithOthersFixed(c)) return true; P.comps = P.comps.filter(q => q !== c); return false; }
  function setProductScale(fit) {
    if (!STLD || !P.stl) return;
    pushUndo();
    P.stl.fit = Math.round(Math.max(0.4, Math.min(3, fit)) * 1000) / 1000;
    applySTL(true);
    // parts the new size cuts through move the least they must; parts that waited outside come in where there is room
    keepPartsInside();
    const waiting = P.parked.slice(); P.parked = [];
    waiting.sort((x, y) => y.w * y.d * y.h - x.w * x.d * x.h).forEach(c => { if (bestSpot(c, P.comps.slice())) { P.comps.push(c); c.reasons = null; } else if (!placeWithOthersFixed2(c)) P.parked.push(c); });
    UI.cam2d = freshCams(); ensureCam3d(true);
    renderAll();
  }
  function sizeCtlHTML() {
    if (!STLD || !P.stl) return '';
    const fit = P.stl.fit || 1, n = P.parked.length, fr = n ? fitRec() : null;
    return `<div class="sizectl ${n ? '' : 'calm'}"><b>${T2('גודל המוצר', 'Product size')}</b> <bdi>${f1(STLD.W)}×${f1(STLD.D)}×${f1(STLD.H)} mm</bdi>
      ${n ? `<small>${fr && fr.roomy ? esc(fr.why) : T2(`${n} רכיבים לא נכנסים בגודל הנוכחי. הגדלת המוצר משבצת אותם ברגע שיש להם מקום.`, `${n} parts do not fit at this size. Enlarging the product places them as soon as there is room.`)}</small>` : ''}
      <div class="row"><button class="small" data-sz="-0.05" title="${T2('הקטנה ב-5%', 'Shrink 5%')}">−</button><span class="pct">${Math.round(fit * 100)}%</span><button class="small" data-sz="0.05" title="${T2('הגדלה ב-5%', 'Enlarge 5%')}">+</button>
      ${fr && fr.grow ? `<button class="small primary" data-szfit="${fr.s}">${T2(`התאמה לרכיבים (${Math.round(fit * fr.s * 100)}%)`, `Fit the parts (${Math.round(fit * fr.s * 100)}%)`)}</button>` : ''}${fit !== 1 ? `<button class="small ghost" data-szfit="reset">${T2('גודל מקורי', 'Original size')}</button>` : ''}</div>
      <small>${T2('השינוי מותח את כל הצורה באופן אחיד.', 'The change scales the whole shape evenly.')}</small></div>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-sz]'); if (b && P.stl) { setProductScale((P.stl.fit || 1) + +b.dataset.sz); return; }
    const f = e.target.closest('[data-szfit]'); if (f && P.stl) {
      if (f.dataset.szfit === 'reset') { setProductScale(1); return; }
      // grow to the estimate, then in 4% steps until every part has a place (at most 3× the original)
      busy(() => { let fit = (P.stl.fit || 1) * +f.dataset.szfit; setProductScale(fit); for (let i = 0; i < 12 && P.parked.length && fit < 3; i++) { fit *= 1.04; setProductScale(fit); } });
    }
  });
  function renderRecBox() {
    const host = $('#recBox'); if (!host) return;
    if (!STLD || !allParts().length) { host.innerHTML = ''; return; }
    const wr = wallRec(), fr = fitRec(), cg = computeCG(), prof = P.profile || {}, Fm = KB.FAMILIES[prof.family] || KB.FAMILIES.generic;
    let cgLine = '';
    if (cg) {
      const hz = cg.z / P.env.H, off = Math.hypot(cg.x - P.env.W / 2, cg.y - P.env.D / 2), want = prof.cg || Fm.cg;
      const Zg = productZones(), gripMode = want === 'grip' && Zg && Zg.handle;
      const good = gripMode ? !cgNote(Zg) : want === 'low' ? hz < 0.45 : off < Math.max(P.env.W, P.env.D) * 0.15;
      if (gripMode) { const offA = (cg[Zg.ax] - Zg.handle.top[Zg.ax]) * Zg.sign; cgLine = `<div class="note ${good ? 'ok' : 'warn'}"><b>${T2('מרכז כובד', 'Centre of gravity')}</b> <span>${good ? T2(`בקו הידית (${f1(Math.abs(offA))} מ״מ ממנו) ✓`, `On the handle line (${f1(Math.abs(offA))} mm from it) ✓`) : T2(`${f1(Math.abs(offA))} מ״מ מקו הידית - ראי ההערה לתיקון.`, `${f1(Math.abs(offA))} mm off the handle line - see the note to fix it.`)} ${T2(``, ``)}</span><small>${esc(L2(prof.cgWhy || Fm.cgWhy))}</small></div>`; }
      else
      cgLine = `<div class="note ${good ? 'ok' : 'warn'}"><b>${T2('מרכז כובד', 'Centre of gravity')}</b> <span>${T2(`בגובה ${Math.round(hz * 100)}% מהמוצר, ${f1(off)} מ״מ מהמרכז.`, `At ${Math.round(hz * 100)}% of the height, ${f1(off)} mm from the centre.`)} ${good ? '✓' : T2('מומלץ להנמיך או למרכז את הרכיבים הכבדים.', 'Lower or centre the heavy parts.')}</span><small>${esc(L2(prof.cgWhy || Fm.cgWhy))}</small></div>`;
    }
    const attn = (P.parked.length ? 1 : 0) + (wr && Math.abs(wr.cur - wr.v) >= 0.15 ? 1 : 0);
    host.innerHTML = `<details class="recfold" ${UI.recOpen ? 'open' : ''}><summary>${T2('המלצות למעטפת: עובי דופן, גודל ומרכז כובד', 'Shell recommendations: wall, size and centre of gravity')}${attn ? `<i class="rdot">${attn}</i>` : ''}</summary>${sizeCtlHTML()}
      ${wr ? `<div class="note ${Math.abs(wr.cur - wr.v) < 0.15 ? 'ok' : ''}"><b>${T2('עובי דופן', 'Wall thickness')}</b> <span>${T2(`מומלץ ${wr.v} מ״מ (עכשיו ${f1(wr.cur)}).`, `Recommended ${wr.v} mm (now ${f1(wr.cur)}).`)}</span>${Math.abs(wr.cur - wr.v) >= 0.15 ? `<button class="small primary" id="applyWall">${T2('החלה', 'Apply')}</button>` : ' ✓'}<small>${esc(wr.why)}</small></div>` : ''}
      ${fr && !fr.ok && !fr.grow && !fr.roomy ? `<div class="note warn"><b>${T2('גודל המוצר', 'Product size')}</b> <span>${fr.grow ? T2(`להגדיל פי ${fr.s} → ${f1(STLD.W * fr.s)}×${f1(STLD.D * fr.s)}×${f1(STLD.H * fr.s)} מ״מ.`, `Grow ×${fr.s} → ${f1(STLD.W * fr.s)}×${f1(STLD.D * fr.s)}×${f1(STLD.H * fr.s)} mm.`) : T2(`אפשר להקטין פי ${fr.s} → ${f1(STLD.W * fr.s)}×${f1(STLD.D * fr.s)}×${f1(STLD.H * fr.s)} מ״מ.`, `Can shrink ×${fr.s} → ${f1(STLD.W * fr.s)}×${f1(STLD.D * fr.s)}×${f1(STLD.H * fr.s)} mm.`)}</span><button class="small primary" id="applyFit">${T2('החלה', 'Apply')}</button><small>${esc(fr.why)} ${T2('השינוי מותח את כל הצורה באופן אחיד.', 'The change scales the whole shape evenly.')}</small></div>` : fr && fr.ok ? `<div class="note ok"><b>${T2('גודל המוצר', 'Product size')}</b> <span>${T2(`מתאים - הרכיבים תופסים ${Math.round(fr.fill * 100)}% מהנפח.`, `Fits - the parts take ${Math.round(fr.fill * 100)}% of the volume.`)} ✓</span></div>` : ''}
      ${cgLine}</details>`;
    const fd = $('.recfold', host); if (fd) fd.ontoggle = () => { UI.recOpen = fd.open; };
    const aw = $('#applyWall'); if (aw) aw.onclick = () => { pushUndo(); P.env.wall = wr.v; applySTL(); keepPartsInside(); renderAll(); };
    const af = $('#applyFit'); if (af) af.onclick = () => setProductScale((P.stl.fit || 1) * fr.s);
  }

  /* ── step 2: understanding the product ── */
  async function analyzeProduct(correction) {
    const desc = ($('#fDesc') && $('#fDesc').value) || P.desc || '';
    P.profile = Object.assign(P.profile || {}, { status: 'busy' }); renderProfile();
    const sample = await getSample(), dims = STLD ? { W: f1(STLD.W), D: f1(STLD.D), H: f1(STLD.H) } : null;
    let prof = null;
    if (sample) {
      const fam = Object.entries(KB.FAMILIES).map(([k, f]) => `${k} (${f.en})`).join(', '), kinds = Object.keys(KB.KINDS).join(', ');
      const prompt = `You are a senior product-design engineer. A designer uploaded a product housing (3D file) and described the product. Work out what the product is and what its internal layout requires.
Description: """${desc}"""
${correction ? `The designer corrected your previous understanding: """${correction}"""\n` : ''}Use: ${P.usage || 'not set'}. Housing material: ${P.mfg.mat || 'not set'}. Outer size (mm, x × y × z, z is up): ${dims ? `${dims.W} × ${dims.D} × ${dims.H}` : 'unknown'}.
Known families: ${fam}. Part types: ${kinds}.
Return JSON only:
{"family": one known family key or "generic", "name_he": short name of the product, "summary_he": ONE short sentence (max 14 words) on what drives its inner layout, "use": "handheld"|"desk"|"wearable"|"wall"|"floor", "cg": "low"|"grip"|"center", "cg_why_he": one short sentence (max 10 words), "needs_he": [3-4 layout requirements specific to THIS product, each ONE short plain sentence of max 10 words, e.g. airflow path, heat, water, access], "rules": [extra rules specific to this product only, each {"type":"minDist","a":type,"b":type,"mm":number,"hard":bool,"why_he": one short sentence max 8 words} or {"type":"onWall","a":type,"hard":bool,"why_he": one short sentence max 8 words} or {"type":"wallGap","a":type,"mm":number,"hard":bool,"why_he": one short sentence max 8 words}], "questions_he": [0-2 short questions (max 10 words) whose answers would change the layout]}
Write every text field in ${lang === 'he' ? 'Hebrew' : 'English'} only, in a professional, impersonal technical register (like a design brief; no first person, no chatty phrasing). Be accurate and honest; do not invent parts the designer did not mention. Physical reasoning only.`;
      try { prof = await sample.json(prompt, { modelTier: 'default' }); } catch (e) { prof = null;  }
    }
    const P0 = P.profile || {};
    if (prof && typeof prof === 'object') {
      const fam = KB.FAMILIES[prof.family] ? prof.family : 'generic', okK = k => !!KB.KINDS[k];
      const custom = (Array.isArray(prof.rules) ? prof.rules : []).filter(r => r && okK(r.a) && (r.type !== 'minDist' || okK(r.b))).slice(0, 8).map(r => ({ type: r.type, a: r.a, b: r.b, mm: +r.mm || undefined, hard: !!r.hard, why: { he: r.why_he || '', en: r.why_he || '' }, ai: true }));
      P.profile = { family: fam, name: prof.name_he || '', summary: prof.summary_he || '', use: prof.use, cg: ['low', 'grip', 'center'].includes(prof.cg) ? prof.cg : KB.FAMILIES[fam].cg, cgWhy: prof.cg_why_he ? { he: prof.cg_why_he, en: prof.cg_why_he } : null, needs: (prof.needs_he || []).slice(0, 6), questions: (prof.questions_he || []).slice(0, 3), custom, off: P0.off || [], edits: P0.edits || {}, by: 'ai', confirmed: false, status: 'done' };
    } else {
      const fam = KB.guessFamily(desc), F = KB.FAMILIES[fam];
      P.profile = { family: fam, name: F.he, summary: '', use: F.use, cg: F.cg, cgWhy: null, needs: F.needs.map(n => L2(n)), questions: [], custom: [], off: P0.off || [], edits: P0.edits || {}, by: 'kw', confirmed: false, status: 'done' };
    }
    save(); renderProfile(); renderStepbar();
    if (false) post(T2(`הבנתי שזה ${pf.name || F.he}. ${pf.summary || ''}\nמה שחשוב לסידור:\n${pf.needs.map(n => '• ' + n).join('\n')}${pf.questions.length ? '\nשאלות שישפיעו על הסידור:\n' + pf.questions.map(q => '• ' + q).join('\n') : ''}\nאם הבנתי נכון - אשרי בלוח ״הבנת המוצר״. אם לא, כתבי לי מה לתקן.`,
      `I understand this is a ${pf.name || F.en}. ${pf.summary || ''}\nWhat matters for the layout:\n${pf.needs.map(n => '• ' + n).join('\n')}${pf.questions.length ? '\nQuestions that would change the layout:\n' + pf.questions.map(q => '• ' + q).join('\n') : ''}\nIf that is right - confirm in “Understanding”. If not, tell me what to fix.`), 'rec');
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-fam]'); if (!b) return;
    const k = b.dataset.fam;
    if (k === 'pick') { UI.famPick = true; renderProfile(); return; }
    if (k === 'close') { UI.famPick = false; renderProfile(); return; }
    const F = KB.FAMILIES[k]; if (!F) return;
    const P0 = P.profile || {};
    P.profile = { family: k, name: lang === 'he' ? F.he : F.en, summary: '', use: F.use, cg: F.cg, cgWhy: null, needs: F.needs.map(n => L2(n)), questions: [], custom: [], off: P0.off || [], edits: P0.edits || {}, by: 'user', confirmed: false, upMarked: P0.upMarked };
    UI.famPick = false; P.flow.autoDone = false;
    logEvent('mark', T2(`סוג המוצר נבחר: ${F.he}`, `Product type chosen: ${F.en}`));
    save(); renderProfile(); renderViews(); renderStepbar();
  });
  function renderProfile() {
    const host = $('#profileBox'); if (!host) return;
    if (host.contains(document.activeElement) && /TEXTAREA|INPUT|SELECT/.test(document.activeElement.tagName)) return;
    const pf = P.profile;
    if (!STLD) { host.innerHTML = `<p class="hint">${T2('נדרשים קובץ המוצר ותיאורו (שלב 1).', 'The product file and description are required (step 1).')}</p>`; return; }
    if (!pf || pf.status === 'busy') {
      host.innerHTML = `<p class="lead">${T2('לפני הסידור נדרש ניתוח של המוצר: אופן האחיזה והשימוש, מקורות חום, צורכי אוורור ורכיבים שהמשתמש צריך לגשת אליהם.', 'Before the layout the product is analysed: how it is held and used, heat sources, ventilation needs and parts the user must reach.')}</p>
        ${pf && pf.status === 'busy' ? `<div class="stlinfo"><span class="spinner"></span>${T2('הניתוח מתבצע…', 'Analysing…')}</div>` : `<button class="primary wide" id="anaGo">${T2('ניתוח המוצר', 'Analyse the product')}</button>`}`;
      const g2 = $('#anaGo'); if (g2) g2.onclick = () => analyzeProduct();
      return;
    }
    const F = KB.FAMILIES[pf.family] || KB.FAMILIES.generic;
    const nameTxt = pf.by === 'ai' && pf.name ? pf.name : (lang === 'he' ? F.he : F.en);
    const needs = pf.by === 'ai' && !KB.PLANS[pf.family] ? pf.needs : F.needs.map(n => L2(n));
    host.innerHTML = `<div class="stephead"><b>${T2('ניתוח המוצר', 'Product analysis')}</b>${pf.confirmed ? `<span class="okpill">✓ ${T2('אושר', 'Approved')}</span>` : ''}</div>
      <div class="famq"><span class="pfname">${esc(nameTxt)}</span>${UI.famPick ? '' : `<button class="small ghost" data-fam="pick">${T2('לא זה המוצר? בחירת סוג אחר', 'Not this product? Pick another type')}</button>`}</div>
      ${UI.famPick ? `<div class="famchips">${Object.entries(KB.FAMILIES).map(([k, f]) => `<button class="small ${k === pf.family ? 'primary' : ''}" data-fam="${k}">${esc(lang === 'he' ? f.he : f.en)}</button>`).join('')}<button class="small ghost" data-fam="close">${T2('ביטול', 'Cancel')}</button></div>` : ''}
      ${pf.summary && !KB.PLANS[pf.family] ? `<p class="pfsum">${esc(pf.summary)}</p>` : ''}
      <div class="pfblock"><b>${T2('מרכז כובד', 'Centre of gravity')}:</b> ${esc(L2(KB.PLANS[pf.family] ? F.cgWhy : (pf.cgWhy || F.cgWhy)))}</div>
      ${pf.custom.length ? `<div class="pfblock"><b>${T2('כללים ייעודיים למוצר', 'Product-specific rules')}:</b><ul>${pf.custom.map(r => `<li>${esc(ruleLabel(r))}${r.mm && r.type !== 'onWall' ? ' ' + r.mm + ' ' + T2('מ״מ', 'mm') : ''} - <small>${esc(L2(r.why))}</small></li>`).join('')}</ul></div>` : ''}
      ${pf.questions.length ? `<div class="pfblock q"><b>${T2('נקודות לבירור', 'Points to clarify')}:</b><ul>${pf.questions.map(q => `<li>${esc(q)}</li>`).join('')}</ul></div>` : ''}
      <div class="field"><label>${T2('תיקונים והשלמות', 'Corrections and additions')}</label><textarea id="pfFix" rows="2" placeholder="${T2('לדוגמה: הסוללה אינה נשלפת; המוצר מונח על משטח ואינו מוחזק ביד.', 'e.g. The battery is not removable; the product rests on a surface and is not hand-held.')}"></textarea><button class="small" id="pfRe">${T2('עדכון הניתוח', 'Update the analysis')}</button></div>
      `;
    $('#pfRe').onclick = () => { const v = $('#pfFix').value.trim(); if (v) analyzeProduct(v); };
    { const sh = $('.stephead', host); if (sh) sh.insertAdjacentHTML('afterend', dirHTML()); }

  }


  /* ── step 3: parts - a 3D file, or a picture + datasheet ── */
  function addMeshPart(name, raw, extra) {
    const buf = STL.stlBinary(raw, 'part'), kind = (extra && extra.kind) || guessKind(name);
    const c = E.custom(name, 10, 10, 10, Object.assign({ meshId: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind, kindGuess: !(extra && extra.kind), cat: KIND_CAT[kind] || 'custom', face: KIND_FACE[kind] || null, weight: 0, mesh: { name: name + '.stl', unit: 'mm', b64: buf.byteLength < 1.5e6 ? b64FromBuf(buf) : null } }, extra || {}));
    c.kind = kind;
    meshLoad(c, raw);
    P.comps.push(c);
    // before the layout step a new part waits beside the product, like an uploaded file; it is arranged when the layout begins
    if (UI.stepNow < 3) { stagePart(c); ensureCam3d(true); UI.sel = c.uid; renderAll(); renderCompList(); toast(t('added') + nm(c) + T2(' · ממתין לסידור - יסודר בתוך המוצר בשלב הבא', ' · waiting - arranged inside the product in the next step'), 2600); return c; }
    { const Zq = productZones(), pl = Zq && planFor(c), oth = P.comps.filter(q => q !== c); if (pl && planSpot(c, oth, pl, Zq)) c.reasons = null; else if (!bestSpot(c, oth) && !placeWithOthersFixed(c)) parkOverflow([c.uid]); }
    if (P.flow.arrangeOk) P.flow.arrangeOk = false;
    UI.sel = c.uid; renderAll();
    return c;
  }
  function renderPartsAdd() {
    const host = $('#partsAdd'); if (!host) return;
    const f = UI.pf || (UI.pf = { tab: 'file' }); if (f.tab === 'spec') f.tab = 'file';
    host.innerHTML = `<p class="lead">${T2('יש להוסיף כל רכיב שייכלל במוצר - כקובץ תלת-ממד או לפי מידות.', 'Add every part the product will contain - as a 3D file or by dimensions.')}</p>
      <div class="seg pills addtabs"><button data-ptab="file" class="${f.tab === 'file' ? 'on' : ''}">${T2('קובץ STL / 3MF', 'STL / 3MF file')}</button><button data-ptab="dims" class="${f.tab === 'dims' ? 'on' : ''}">${T2('העלאת רכיב לפי מידות', 'Add a part by dimensions')}</button></div>
      <div id="addSpec" ${f.tab === 'spec' ? '' : 'hidden'}>
        <div class="field"><label>${T2('קישור לדף הרכיב', 'Link to the part page')} <span class="opt">${T2('לא חובה', 'optional')}</span></label><input id="psLink" type="url" placeholder="https://…" value="${esc(f.link || '')}"></div>
        <div class="field"><label>${T2('תמונת הרכיב', 'Picture of the part')} <span class="opt">${T2('מומלץ - לצורה מדויקת', 'recommended - for an accurate shape')}</span></label><label class="drop small"><input type="file" id="psImg" accept="image/*" multiple hidden><span class="drop-txt">${f.imgs && f.imgs.length ? `🖼 ${f.imgs.length} ${T2('תמונות', 'pictures')}` : T2('תמונה או צילום מסך של הרכיב', 'A picture or screenshot of the part')}</span></label></div>
        <div class="field"><label>${T2('מפרט טכני', 'Datasheet')} <em class="req">*</em></label>
          <label class="drop small"><input type="file" id="psFile" accept="image/*,.pdf,.txt,application/pdf,text/plain" multiple hidden><span class="drop-txt">${f.specs && f.specs.length ? '📄 ' + f.specs.map(x => esc(x.name)).join(', ') : T2('צילום מסך של המפרט, PDF או קובץ טקסט', 'A screenshot of the datasheet, a PDF or a text file')}</span></label>
          <textarea id="psText" rows="2" placeholder="${T2('או הדבקת טבלת המפרט / המידות', 'or paste the spec / dimension table')}">${esc(f.text || '')}</textarea></div>
        <button class="primary wide" id="psGo">${T2('יצירת מודל הרכיב', 'Create the part model')}</button><div id="psStat"></div>
      </div>
      <div id="addDims" ${f.tab === 'dims' ? '' : 'hidden'}>
        <div class="field"><label>${T2('שם', 'Name')}</label><input id="pdName" value="${esc(f.dname || '')}"></div>
        <div class="field"><label>${T2('סוג', 'Type')}</label><select id="pdKind">${KINDS.map(k => `<option value="${k}">${esc(kindName(k))}</option>`).join('')}</select></div>
        <div class="mfgrid"><div class="mf"><label>${T2('רוחב', 'Width')}</label><span class="mmu"><input id="pdW" type="number" min="0.5" step="0.1"></span></div><div class="mf"><label>${T2('עומק', 'Depth')}</label><span class="mmu"><input id="pdD" type="number" min="0.5" step="0.1"></span></div><div class="mf"><label>${T2('גובה', 'Height')}</label><span class="mmu"><input id="pdH" type="number" min="0.5" step="0.1"></span></div></div>
        <button class="primary wide" id="pdGo">${T2('הוספת הרכיב', 'Add the part')}</button>
      </div>`;
    $('#compField').hidden = f.tab !== 'file';
    const keep = () => { const l = $('#psLink'), t2 = $('#psText'); if (l) f.link = l.value; if (t2) f.text = t2.value; };
    $$('[data-ptab]', host).forEach(b => b.onclick = () => { keep(); f.tab = b.dataset.ptab; renderPartsAdd(); });
    const im = $('#psImg'); if (im) im.onchange = e => { keep(); f.imgs = [...e.target.files]; renderPartsAdd(); };
    const pf2 = $('#psFile'); if (pf2) pf2.onchange = e => { keep(); f.specs = [...e.target.files]; renderPartsAdd(); };
    const go = $('#psGo'); if (go) go.onclick = () => { keep(); partFromSpec(); };
    const dg = $('#pdGo'); if (dg) dg.onclick = () => {
      const W = +$('#pdW').value, D = +$('#pdD').value, H = +$('#pdH').value, kind = $('#pdKind').value, name = $('#pdName').value.trim() || kindName(kind);
      if (!(W > 0 && D > 0 && H > 0)) { toast(T2('יש להזין רוחב, עומק וגובה.', 'Enter width, depth and height.'), 2500); return; }
      if (!STLD) { toast(t('compNeedProd'), 3000); return; }
      pushUndo(); const raw = KB.buildShape({ w: W, d: D, h: H, prims: KB.defaultShape(kind, W, D, H) });
      addMeshPart(name, raw, { kind, src: 'dims' });
      ['#pdName', '#pdW', '#pdD', '#pdH'].forEach(s => { const el = $(s); if (el) el.value = ''; }); f.dname = '';
    };
  }

  /* reading a datasheet inside the tool: sizes and part type from its text (PDF, text file or pasted table) */
  function parseSpecText(text) {
    const raw = String(text || ''); if (!raw.trim()) return null;
    const s = ' ' + raw.replace(/(\d),(\d)/g, '$1.$2').replace(/[×✕✖]/g, 'x').replace(/(\d)\s*\*\s*(\d)/g, '$1 x $2').replace(/מ["״׳']מ|ממ\b|millimet(er|re)s?/gi, 'mm').replace(/ס["״]מ/g, 'cm') + ' ';
    const UK = u => !u ? 1 : /cm/i.test(u) ? 10 : /in|"/i.test(u) ? 25.4 : 1;
    const N = '(\\d+(?:\\.\\d+)?)', U = '\\s*(mm|cm|in(?:ch)?|")?';
    const kind = guessKind(raw);
    const ok = v => v > 0.3 && v < 2000;
    // standard cells and sizes named in the text
    const STD = [[/\b18650\b/, [18.5, 18.5, 65.2], 'batcyl'], [/\b21700\b/, [21.3, 21.3, 70.3], 'batcyl'], [/\b14500\b/, [14.5, 14.5, 50.5], 'batcyl'], [/\b26650\b/, [26.5, 26.5, 65.4], 'batcyl'], [/\bAAA\b/, [10.5, 10.5, 44.5], 'batcyl'], [/\bAA\b/, [14.5, 14.5, 50.5], 'batcyl'], [/\bCR2032\b/i, [20, 20, 3.2], 'batcyl'], [/\bCR2025\b/i, [20, 20, 2.5], 'batcyl']];
    // a size triple: 40 x 40 x 10 mm
    const tri = new RegExp(N + U + '\\s*x\\s*' + N + U + '\\s*x\\s*' + N + U, 'i').exec(s);
    if (tri) { const k = UK(tri[6] || tri[4] || tri[2]); const v = [+tri[1] * UK(tri[2] || tri[6]), +tri[3] * UK(tri[4] || tri[6]), +tri[5] * k]; if (v.every(ok)) return { w: v[0], d: v[1], h: v[2], kind, how: tri[0].trim() }; }
    // labelled sizes: length / width / height / thickness / diameter (English and Hebrew)
    const lab = {}, LBL = { L: 'length|len\\.?|אורך', W: 'width|רוחב', H: 'height|גובה', D: 'depth|עומק', T: 'thickness|thick|עובי', R: 'diameter|dia\\.?|ø|Ø|⌀|קוטר' };
    Object.entries(LBL).forEach(([k, l]) => { const m = new RegExp('(?:' + l + ')[^\\d\\n]{0,14}' + N + U, 'i').exec(s); if (m && ok(+m[1] * UK(m[2]))) lab[k] = +m[1] * UK(m[2]); });
    const pair = new RegExp(N + U + '\\s*x\\s*' + N + U, 'i').exec(s);
    if (lab.R) { const len = lab.L || lab.H || lab.T || (pair ? Math.max(+pair[1], +pair[3]) * UK(pair[2] || pair[4]) : null); if (len) return { w: lab.R, d: lab.R, h: len, kind, cyl: true, how: 'Ø' + lab.R + ' × ' + len }; }
    const L = lab.L || lab.W, Wd = lab.W && lab.L ? lab.W : lab.D, Hh = lab.H || lab.T;
    if (L && Wd && Hh) return { w: L, d: Wd, h: Hh, kind, how: `${L} × ${Wd} × ${Hh}` };
    for (const [re, v, k] of STD) if (re.test(s)) return { w: v[0], d: v[1], h: v[2], kind: kind === 'other' ? k : kind, cyl: true, how: re.source.replace(/\\b/g, '') };
    // fans named by frame size: 4010, 5015, 6025 …
    const fz = /\b(25|30|40|50|60|70|80|92|120)(06|07|10|15|20|25|38)\b/.exec(s);
    if (fz && (kind === 'fan' || /fan|מאוורר/i.test(raw))) return { w: +fz[1], d: +fz[1], h: +fz[2], kind: 'fan', how: fz[0] };
    if (pair && Hh) { const a1 = +pair[1] * UK(pair[2] || pair[4]), a2 = +pair[3] * UK(pair[4] || pair[2]); return { w: a1, d: a2, h: Hh, kind, how: pair[0].trim() }; }
    return null;
  }
  async function partFromSpec() {
    const f = UI.pf, st = $('#psStat');
    if (!STLD) { toast(t('compNeedProd'), 3000); return; }
    const imgs0 = f.imgs || [], specs = f.specs || [];
    if (!(f.text || '').trim() && !specs.length && !imgs0.length) { st.innerHTML = `<small class="hint warnt">${T2('נדרש מפרט טכני: PDF, צילום מסך או טקסט.', 'A datasheet is required: a PDF, a screenshot or text.')}</small>`; return; }
    st.innerHTML = `<div class="stlinfo"><span class="spinner"></span>${T2('קריאת המפרט ויצירת המודל…', 'Reading the datasheet, creating the model…')}</div>`;
    let text = (f.text || '').trim();
    const specImgs = specs.filter(x => /^image\//.test(x.type));
    try { for (const x of specs.filter(x => !/^image\//.test(x.type))) { const pages = await guidePages(x, await readBuf(x)); text += '\n' + pages.map(p => p.text).join('\n'); } } catch (e) { console.error(e); }
    text = text.slice(0, 24000);
    const nameGuess = (text.split('\n').map(l => l.trim()).find(l => l.length > 2 && l.length < 50 && !/\d{2,}\s*(mm|x)/i.test(l)) || (specs[0] || imgs0[0] || {}).name || '').replace(/\.(pdf|txt|png|jpe?g|webp)$/i, '');
    const local = parseSpecText(text + ' ' + nameGuess);
    const build = (name, kind, w, d, h, prims, extra) => {
      pushUndo();
      const raw = KB.buildShape({ w, d, h, prims: prims || KB.defaultShape(kind, w, d, h) });
      const c = addMeshPart(name, raw, Object.assign({ kind, kindGuess: false, src: 'spec', link: f.link || '' }, extra || {}));
      st.innerHTML = ''; UI.pf = { tab: 'spec' }; renderPartsAdd();
      return c;
    };
    const sample = (imgs0.length || specImgs.length || text) ? await getSample() : null;
    if (sample) {
      try {
        let lim = null; try { lim = sample.limits ? await sample.limits() : null; } catch (e) {}
        const imgs = lim && lim.images === false ? [] : imgs0.slice(0, 3).concat(specImgs.slice(0, 3));
        const prompt = `You build a SIMPLE but true-to-shape 3D model of one electronic/mechanical part, for laying out the inside of a product. Use the picture(s) of the part and the datasheet (text and/or datasheet screenshots among the images).
Link: ${f.link || 'none'}
Datasheet text:
"""${text}"""
Return JSON only:
{"name": short part name, "kind": one of [${Object.keys(KB.KINDS).join(', ')}], "w": mm, "d": mm, "h": mm, "prims": [ {"t":"box","x":mm,"y":mm,"z":mm,"w":mm,"d":mm,"h":mm,"label":string} or {"t":"cyl","axis":"x"|"y"|"z","x":mm,"y":mm,"z":mm,"r":mm,"len":mm,"label":string} ], "estimated": [names of values not stated in the datasheet], "notes_he": one sentence, in ${lang === 'he' ? 'Hebrew' : 'English'} only, professional register, on what was estimated and what to check}
Frame: origin at the min corner of the bounding box; w along x, d along y, h along z. For a cylinder, x/y/z is the centre of its start cap and it extends +len along its axis. The prims together reproduce the REAL outer shape in a simplified way: the main body plus what sticks out (shaft, pins, connector, button cap, cable, flange, mounting tabs). At most 12 prims, all inside the w×d×h box.
Take every size you can from the datasheet. If a size is not stated, estimate it from the picture's proportions relative to a stated size and list it in "estimated". If no size at all can be found, set w, d and h to null. Never invent values without a basis.`;
        const v = await sample.json(prompt, imgs.length ? { images: imgs, modelTier: 'default' } : { modelTier: 'default' });
        if (v && +v.w > 0 && +v.d > 0 && +v.h > 0) {
          const kind = KB.KINDS[v.kind] ? v.kind : 'other', prims = Array.isArray(v.prims) && v.prims.length ? v.prims : null;
          const c = build(v.name || nameGuess || T2('רכיב', 'Part'), kind, +v.w, +v.d, +v.h, prims, { estimated: Array.isArray(v.estimated) ? v.estimated : [], specNote: v.notes_he || '' });
          if (c.estimated.length) post(T2(`${nm(c)}: חלק מהמידות הוערכו מהתמונה ואינן מופיעות במפרט (${c.estimated.join(', ')}). מומלץ לאמת מול שרטוט היצרן. ${c.specNote || ''}`, `${nm(c)}: some dimensions were estimated from the picture and are not in the datasheet (${c.estimated.join(', ')}). Verify against the maker's drawing. ${c.specNote || ''}`), 'warn');
          return;
        }
      } catch (e) { console.error(e); }
    }
    if (local) { build(nameGuess || kindName(local.kind), local.kind, local.w, local.d, local.h, !local.cyl && ['heater', 'other', 'sensor', 'wireless'].includes(local.kind) ? [{ t: 'box', x: 0, y: 0, z: 0, w: local.w, d: local.d, h: local.h }] : null, { estimated: [], specHow: local.how }); toast(T2(`נקראו מהמפרט: ${f1(local.w)}×${f1(local.d)}×${f1(local.h)} מ״מ - כדאי לאמת את הסוג והמידות ברשימת הרכיבים.`, `Read from the datasheet: ${f1(local.w)}×${f1(local.d)}×${f1(local.h)} mm - check the type and sizes in the part list.`), 4500); return; }
    st.innerHTML = `<small class="hint warnt">${T2('לא נמצאו מידות במפרט. יש להדביק את טבלת המידות כטקסט (למשל 40×40×10 mm או קוטר 18, אורך 65), להעלות את המפרט כ-PDF, או להוסיף את הרכיב בלשונית „מידות”.', 'No dimensions were found in the datasheet. Paste the dimension table as text (e.g. 40×40×10 mm, or diameter 18, length 65), upload the datasheet as a PDF, or add the part under “Dimensions”.')}</small>`;
  }


  /* ── step 4: arrangement box ── */
  function renderArrangeBox() {
    const host = $('#arrangeBox'), acts = $('#arrActs'); if (!host) return;
    if (host.contains(document.activeElement) && /INPUT/.test(document.activeElement.tagName) && document.activeElement.type === 'number') return;
    const parts = allParts();
    if (!parts.length) { host.innerHTML = `<p class="hint">${T2('נדרשים רכיבים (שלב 3).', 'Parts are required (step 3).')}</p>`; if (acts) acts.innerHTML = ''; return; }
    const V = violations(), hard = V.filter(v => v.r.hard), soft = V.filter(v => !v.r.hard), R = rulesNow();
    const Zq = productZones(), FR = FRONT_OF();
    const frontLine = Zq && FR && FR.port ? `<div class="frontrow"><span>${T2('נקודת החיבור לכבל', 'The cable port')}: <b>${portNow() ? T2('סומנה', 'marked') : T2('לא סומנה', 'not marked')}</b></span><button class="small" data-mark="port">${UI.markMode === 'port' ? T2('לחצי על הנקודה…', 'Click the spot…') : portNow() ? T2('סימון מחדש', 'Mark again') : T2('סימון הנקודה', 'Mark the spot')}</button></div>` : Zq && FR && P.profile && P.profile.front ? `<div class="frontrow"><span>${esc(L2(FR.front))}: <b>${frontSideText(Zq)}</b></span><button class="small" data-mark="front">${UI.markMode === 'front' ? T2('לחצי על המוצר…', 'Click the product…') : T2('סימון מחדש', 'Mark again')}</button></div>` : '';
    const pfR = P.profile || {}, FmR = KB.FAMILIES[pfR.family] || KB.FAMILIES.generic, needsR = KB.PLANS[pfR.family] ? FmR.needs.map(n => L2(n)) : (pfR.needs || []);
    const reqBox = needsR.length ? `<div class="reqbox"><b>${T2('דרישות לסידור', 'Layout requirements')}</b><ul>${needsR.map(n => `<li>${esc(n)}</li>`).join('')}</ul><small>${T2('הרכיבים מוקמו לפי הדרישות האלה. אפשר להזיז אותם בחופשיות.', 'The parts were placed by these requirements. Move them freely.')}</small></div>` : '';
    host.innerHTML = `<div class="stephead"><b>${T2('סידור הרכיבים', 'Part layout')}</b>${P.flow.arrangeOk ? `<span class="okpill">✓ ${T2('אושר', 'Approved')}</span>` : ''}</div>${reqBox}${frontLine}
      <div class="arows">${parts.map(c => `<div class="arow ${UI.pinFor === c.uid ? 'pinning' : ''} ${c.face ? 'isout' : ''} ${isSel(c.uid) ? 'sel' : ''}"><b class="an" data-pick="${c.uid}">${esc(nm(c))}${c.grp ? `<span class="grptag">${T2('קבוצה', 'Group')} ${groupNo(c.grp)}</span>` : ''}</b><label class="outtog"><input type="checkbox" data-out="${c.uid}" ${c.face ? 'checked' : ''}><span>${T2('בולט החוצה', 'Protrudes')}</span></label>${c.face ? `<button class="small ${c.anchor ? '' : 'primary'}" data-pin="${c.uid}" title="${T2('סימון מיקום הרכיב על המוצר', 'Mark the part position on the product')}">📍 ${c.anchor ? T2('סומן', 'Marked') : T2('מיקום', 'Position')}</button>` : ''}</div>`).join('')}</div>
      ${UI.pinFor ? `<div class="pinhint">${T2('יש ללחוץ באחד ההיטלים (חזית, על או צד) על המיקום שבו הרכיב בולט. הדופן הקרובה לצופה באותו היטל תכלול את הפתח.', 'Click in one of the views (front, top or side) where the part protrudes. The wall nearest the viewer in that view receives the opening.')} <button class="link" id="pinCancel">${T2('ביטול', 'Cancel')}</button></div>` : ''}
      ${P.comps.length ? `<details class="whybox" ${P.flow.autoDone && !UI.whyClosed ? 'open' : ''}><summary>${T2('למה כל רכיב נמצא במקומו', 'Why each part is where it is')}</summary><ul>${P.comps.map(c => { const r0 = (c.reasons && c.reasons[0]) || (planFor(c) ? planFor(c).why : partGuide(c)[0]), r = r0 && typeof r0 === 'object' ? L2(r0) : r0; return r ? `<li><b class="fp" data-pick="${c.uid}">${esc(nm(c))}</b> - ${esc(r)}</li>` : ''; }).join('')}</ul></details>` : ''}
      ${(() => { const N = fixNotes(); UI.notesNow = N; return N.length ? `<div class="stephead sub"><b>${T2(`הערות לתיקון (${N.length})`, `Notes to fix (${N.length})`)}</b></div><div class="fixlist">${N.map((n, k) => `<div class="fix ${n.sev}"><div class="fx-t">${n.uid ? `<b class="fp" data-pick="${n.uid}">${esc(nm(allParts().find(q => q.uid === n.uid) || { he: '', en: '' }))}</b> · ` : ''}${esc(n.text)}${n.fix ? `<div class="do">${esc(n.fix)}</div>` : ''}${n.why ? `<small>${esc(n.why)}</small>` : ''}</div>${n.act ? `<button class="small fxgo" data-fixgo="${k}">${T2('בצע', 'Do it')}</button>` : ''}</div>`).join('')}</div>` : P.comps.length ? `<div class="note ok">✓ ${T2('הסידור עומד בכללי התכן ובמבנה המוצר', 'The layout meets the design rules and the product structure')}</div>` : ''; })()}
      <details class="rules"><summary>${T2(`כללי תכן פעילים (${R.filter(r => r.on).length})`, `Active design rules (${R.filter(r => r.on).length})`)}</summary>
        ${R.map(r => `<div class="rrow ${r.on ? '' : 'off'}"><label class="chk"><input type="checkbox" data-ron="${r.id}" ${r.on ? 'checked' : ''}><span>${esc(ruleLabel(r))}${r.mm != null && !['onWall', 'access', 'order'].includes(r.type) ? ` <input type="number" class="rmm" data-rmm="${r.id}" value="${r.mm}" min="0" step="1"> ${T2('מ״מ', 'mm')}` : ''}</span></label><span class="tag ${r.hard ? 'hard' : ''}">${r.hard ? T2('חובה', 'Required') : T2('המלצה', 'Advisory')}</span><small>${esc(L2(r.why))}</small></div>`).join('')}
      </details>`;
    if (acts) {
      acts.innerHTML = '';

    }
    $$('[data-out]', host).forEach(b => b.onchange = () => { const c = allParts().find(q => q.uid === b.dataset.out); pushUndo(); if (b.checked) { c.face = 'any'; UI.pinFor = c.uid; } else { c.face = null; c.anchor = null; } P.flow.arrangeOk = false; renderAll(); });
    $$('[data-pick]', host).forEach(b => b.onclick = e => { if (!byId(b.dataset.pick)) return; if (e.ctrlKey || e.metaKey || e.shiftKey) toggleSel(b.dataset.pick); else selectPart(b.dataset.pick); openPanel('part'); renderAll(); });
    $$('[data-pin]', host).forEach(b => b.onclick = () => { UI.pinFor = UI.pinFor === b.dataset.pin ? null : b.dataset.pin; renderArrangeBox(); renderViews(); });
    const pc = $('#pinCancel'); if (pc) pc.onclick = () => { UI.pinFor = null; renderArrangeBox(); };
    const ff = $('#flipFront'); if (ff) ff.onclick = () => { const Zf = productZones(); P.profile.front = Zf ? { ax: Zf.ax, sign: -Zf.sign } : null; P.profile.flip = false; logEvent('mark', T2('כיוון המוצר תוקן לצד השני', 'The product direction was corrected to the other end')); busy(() => { autoArrange(true); save(); renderAll(); toast(T2('הכיוון הוחלף והרכיבים סודרו מחדש לפיו', 'Direction switched and the parts re-arranged to it'), 2600); }); };
      const wb = $('.whybox', host); if (wb) wb.ontoggle = () => { UI.whyClosed = !wb.open; };
    $$('[data-ron]', host).forEach(b => b.onchange = () => { const pf = P.profile || (P.profile = { family: 'generic', needs: [], custom: [], off: [], edits: {} }); pf.off = pf.off || []; if (b.checked) pf.off = pf.off.filter(x => x !== b.dataset.ron); else pf.off.push(b.dataset.ron); save(); renderAll(); });
    $$('[data-rmm]', host).forEach(b => { b.onclick = e => e.preventDefault(); b.onchange = () => { const pf = P.profile || (P.profile = { family: 'generic', needs: [], custom: [], off: [], edits: {} }); pf.edits = pf.edits || {}; pf.edits[b.dataset.rmm] = Object.assign(pf.edits[b.dataset.rmm] || {}, { mm: +b.value }); save(); renderAll(); }; });
  }

  function reasonsHTML(c) {
    if (!c) return '';
    const G = partGuide(c), N = fixNotes().filter(n => n.uid === c.uid);
    if (!G.length && !N.length) return '';
    return `<div class="why-here">${G.length ? `<p class="wh1"><b>${T2('מקומו', 'Its place')}:</b> ${esc(G[0])}</p>` : ''}${N.length ? `<div class="note ${N.some(n => n.sev === 'bad') ? 'bad' : 'warn'}">${esc(N[0].fix || N[0].text)}</div>` : P.comps.includes(c) ? `<div class="note ok">✓ ${T2('במקום הנכון', 'In the right place')}</div>` : ''}${c.estimated && c.estimated.length ? `<small class="warnt">${T2('מידות משוערות', 'Estimated sizes')}: ${esc(c.estimated.join(', '))}</small>` : ''}</div>`;
  }



  /* ── steps ── */
  const STEPS = [
    { k: 'product', he: 'בריף המוצר', en: 'Product brief', ic: '◧', panel: 'brief', done: () => !!STLD && matOk() && String(P.desc || '').trim().length >= 10 },
    { k: 'understand', he: 'הבנת המוצר', en: 'Understanding', ic: '◎', panel: 'lib', done: () => !!(P.profile && P.profile.confirmed) },
    { k: 'parts', he: 'רכיבים', en: 'Parts', ic: '▦', panel: 'parts', done: () => allParts().some(c => c.meshId && !meshMissing(c)) },
    { k: 'arrange', he: 'סידור הרכיבים', en: 'Layout', ic: '✦', panel: 'product', done: () => !!P.flow.arrangeOk },
    { k: 'report', he: 'דוחות וייצוא', en: 'Reports & export', ic: '⇩', panel: 'export', done: () => false }
  ];
  const STEP_PANELS = ['brief', 'lib', 'parts', 'product', 'export'];
  R3.redraw = () => renderViews();
  const firstOpen = () => { const i = STEPS.findIndex(st => !st.done()); return i < 0 ? STEPS.length - 1 : i; };
  function goStep(i) {
    const lim = firstOpen();
    if (i > lim) { toast(T2(`יש להשלים קודם: ${STEPS[lim].he}`, `Complete first: ${STEPS[lim].en}`), 2500); i = lim; }
    UI.stepNow = i;
    P.flow.seen = P.flow.seen || {}; P.flow.seen[i] = 1;
    // the panel of the step just left closes; any panel can be opened again from the side bar
    Object.keys(LAYOUT.p).forEach(k => { if (k !== STEPS[i].panel && !(k === 'part' && (i === 2 || i === 3) && UI.sel)) LAYOUT.p[k].open = false; });
    LAYOUT.dock = [STEPS[i].panel, 'part'].concat(LAYOUT.dock.filter(k => k !== STEPS[i].panel && k !== 'part'));
    if (LAYOUT.p.part) LAYOUT.p.part.weight = 0.8;
    if (i === 1 && !P.profile && STLD) analyzeProduct();
    if ((i === 1 || i === 3) && STLD && UI.view !== 'iso' && UI.view !== 'all') { UI.view = 'iso'; $$('#viewSeg button').forEach(x => x.classList.toggle('on', x.dataset.v === 'iso')); }
    document.body.dataset.step = i;
    if (i === 4) setTimeout(startShowcase, 350); else if (UI.show) { UI.show = null; renderViews(); }
    if (i === 3 && P.flow.autoDone && staged().length) setTimeout(() => busy(() => { placeStaged(); ensureCam3d(true); renderAll(); }), 30);
    if (i === 3) staged().forEach(c => { if (!P.flow.autoDone) delete c.staged; });
    if (i === 3 && !P.flow.autoDone && allParts().length) setTimeout(() => busy(() => { autoArrange(true); logEvent('auto', T2('הכלי סידר את הרכיבים לפי מבנה המוצר', 'The tool arranged the parts by the product structure')); toast(T2('הרכיבים סודרו לפי מבנה המוצר - ההסבר לכל רכיב בפאנל. אפשר להזיז אותם בחופשיות.', 'Parts arranged by the product structure - the reason for each is in the panel. Move them freely.'), 4200); }), 80);
    openPanel(STEPS[i].panel);
    renderStepbar(); renderViews(); renderProfile(); renderArrangeBox(); renderRecBox(); save();
    const b = pel(STEPS[i].panel); if (b) { const sc = $('.fp-b', b); if (sc) sc.scrollTop = 0; }
  }
  // an icon for what each step is about: the brief, looking into the product, the parts, arranging them, the reports
  const STEP_IC = [
    '<svg viewBox="0 0 24 24"><rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 3.5h6v3H9zM8.5 11h7M8.5 14.5h7M8.5 18h4"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5a2.5 2.5 0 0 1 2.5-2.5"/></svg>',
    '<svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3.5v3.5M14 3.5v3.5M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5"/></svg>',
    '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M14 7h6M17 4v6M7 14v6M4 17h6" opacity=".9"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M9 17v-3M12 17v-5M15 17v-2"/></svg>'
  ];
  function renderStepbar() {
    const host = $('#stepbar'); if (!host) return;
    const lim = firstOpen(); if (UI.stepNow == null || UI.stepNow > lim) UI.stepNow = lim;
    const cur = UI.stepNow;
    host.innerHTML = STEPS.map((st, i) => `<button data-step="${i}" title="${esc(lang === 'he' ? st.he : st.en)}" class="sstep ${st.done() ? 'done' : ''} ${i === cur ? 'cur' : ''} ${i > lim ? 'locked' : ''}" ${i > lim ? 'disabled' : ''}><i>${STEP_IC[i]}${st.done() && i !== cur ? '<em class="sdone">✓</em>' : ''}</i><span>${esc(lang === 'he' ? st.he : st.en)}</span></button>`).join('<span class="sbar-sep"></span>');
    host.insertAdjacentHTML('beforeend', `<button class="restart" id="btnRestart" title="${T2('התחלת הפרויקט מחדש', 'Start the project over')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg><span>${T2('התחלה מחדש', 'Start over')}</span></button>`);
    renderStepFoot();
  }
  document.addEventListener('click', e => { const b = e.target.closest('#stepbar [data-step]'); if (b && !b.disabled) goStep(+b.dataset.step); });
  // every step ends with the same two buttons: back to the previous step, and Continue
  const STEP_MISSING = [
    () => [!(STLD) && T2('קובץ המוצר, או מודל מסקיצה ומידות', 'the product file, or a model from a sketch and sizes'), String(P.desc || '').trim().length < 10 && T2('תיאור המוצר', 'a product description'), !matOk() && T2('חומר', 'a material')].filter(Boolean),
    () => [!P.profile && T2('ניתוח המוצר', 'the product analysis'), needBase() && !(P.stl && P.stl.baseSet) && T2('סימון הבסיס', 'marking the base'), P.profile && P.profile.status !== 'busy' && FRONT_OF() && productZones() && (FRONT_OF().port ? !portNow() : !P.profile.front) && (FRONT_OF().port ? T2('סימון נקודת החיבור לכבל', 'marking the cable port') : T2(`אישור הכיוון (${L2(FRONT_OF().front)})`, `approving the direction (${L2(FRONT_OF().front)})`))].filter(Boolean),
    () => [!allParts().some(c => c.meshId && !meshMissing(c)) && T2('לפחות רכיב אחד', 'at least one part')].filter(Boolean),
    () => [P.parked.some(c => !c.staged) && T2('רכיבים שלא נכנסו למוצר', 'parts that do not fit'), fixNotes().some(n => n.sev === 'bad') && T2('תיקון ההערות האדומות', 'fixing the red notes')].filter(Boolean),
    () => []
  ];
  // every typed value, choice, tick and chosen file in the panels goes back to how the page first had it
  function clearForms() {
    $$('.fpanel input, .fpanel select, .fpanel textarea, #home input').forEach(el => {
      if (el.id === 'projName') return;
      if (el.type === 'file') { el.value = ''; return; }
      if (el.type === 'checkbox' || el.type === 'radio') { el.checked = el.defaultChecked; return; }
      if (el.tagName === 'SELECT') { const d = [...el.options].findIndex(o => o.defaultSelected); el.selectedIndex = d >= 0 ? d : 0; return; }
      el.value = el.defaultValue || '';
    });
    $$('.drop').forEach(d => d.classList.remove('has', 'over'));
    ['#stlInfo', '#compList', '#sketchProd', '#guideInfo'].forEach(s => { const el = $(s); if (el && s === '#stlInfo') el.innerHTML = ''; });
  }
  // Start over: the same project, from an empty brief (asks first; the earlier state stays one click away)
  document.addEventListener('click', e => {
    if (!e.target.closest('#btnRestart')) return;
    confirmBox(T2('להתחיל את הפרויקט מההתחלה? הקובץ, הרכיבים והסידור יימחקו מהפרויקט הזה.', 'Start this project over? Its file, parts and layout will be cleared.'), () => {
      UI.restartBak = JSON.stringify(P);
      const id = P.id, name = P.name; P = blank(); P.id = id; P.name = name; clearSTL();
      clearForms(); UI.profileBusy = false; UI.markMode = null; UI.show = null; UI.told = {}; UI.unread = 0; MISC.key = null;
      $('#asstBubble').hidden = true; $('#asstBtn').classList.remove('alert'); const bd = $('#asstBadge'); if (bd) bd.hidden = true;
      resetSession(); renderChat(); UI.stepNow = null; goStep(0); save(); saveProjectSoon();
      toast(T2('הפרויקט התחיל מחדש', 'Project started over'), 2000);
    }, T2('התחלה מחדש', 'Start over'), true);
  });
  // the finish: the product lifts off its tray, grows a little and turns slowly - clear, with its parts inside
  function startShowcase() {
    if (!STLD || UI.stepNow !== 4) return;
    if (UI.view !== 'iso') { UI.view = 'iso'; $$('#viewSeg button').forEach(x => x.classList.toggle('on', x.dataset.v === 'iso')); }
    ensureCam3d(true);
    const cam = UI.cam3d, S = UI.show = { t0: performance.now(), d0: cam.dist, y0: cam.yaw, spin: true };
    clearSel(); renderAll();
    cancelAnimationFrame(UI.showRaf);
    // the product turns at a steady speed, frame by frame: the angle follows the clock, so a slow frame never makes it jump or pause
    const tick = now => {
      if (UI.stepNow !== 4 || UI.show !== S) return;
      const k = Math.min(1, (now - S.t0) / 1400), e = 1 - Math.pow(1 - k, 3);
      cam.dist = S.d0 * (1 - 0.22 * e);
      if (S.spin) cam.yaw = S.y0 + (now - S.t0) * 0.00035;
      cancelAnimationFrame(UI.rvq); UI.rvq = 0; renderViewsNow();
      if (S.spin || k < 1) UI.showRaf = requestAnimationFrame(tick);
    };
    UI.showRaf = requestAnimationFrame(tick);
  }
  document.addEventListener('pointerdown', e => { if (UI.show && e.target.closest('#views')) { UI.show.spin = false; UI.show.t0 -= 1e6; } }, true);
  function stepContinue(i) {
    if (i === 1 && P.profile) { P.profile.confirmed = true; save(); }
    if (i === 3) { P.flow.arrangeOk = true; logEvent('approve', T2('הסידור אושר', 'Layout approved')); save(); }
    if (i === 4) { openHome(); return; }
    goStep(i + 1);
  }
  function renderStepFoot() {
    STEP_PANELS.forEach((k, i) => {
      const el = pel(k); if (!el) return;
      let f = $('.fp-f', el); if (!f) { f = document.createElement('footer'); f.className = 'fp-f'; el.insertBefore(f, $('.fp-rs', el) || null); }
      if (i !== UI.stepNow) { f.innerHTML = ''; f.hidden = true; return; }
      f.hidden = false;
      const miss = STEP_MISSING[i](), can = !miss.length;
      f.innerHTML = `${miss.length ? `<small class="ff-miss">${T2('להמשך חסר:', 'To continue:')} ${esc(miss.join(' · '))}</small>` : ''}<div class="ff-row">${i > 0 ? `<button class="ghost ff-back" data-fback="${i - 1}">${lang === 'he' ? '→' : '←'} ${T2('חזרה', 'Back')}</button>` : '<span></span>'}<button class="primary ff-next" data-fnext="${i}" ${can ? '' : 'disabled'}>${i === 4 ? T2('סיום', 'Finish') : T2('המשך', 'Continue')} ${i === 4 ? '✓' : lang === 'he' ? '←' : '→'}</button></div>`;
    });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-fback]'); if (b) { goStep(+b.dataset.fback); return; }
    const n = e.target.closest('[data-fnext]'); if (n && !n.disabled) stepContinue(+n.dataset.fnext);
  });
  function stepNav(i) { const st = STEPS[i]; return st && st.done() && STEPS[i + 1] ? `<button class="primary wide" data-next="${i + 1}">${T2('המשך:', 'Next:')} ${esc(lang === 'he' ? STEPS[i + 1].he : STEPS[i + 1].en)}</button>` : ''; }
  function bindStepNav(host) { $$('[data-next]', host).forEach(b => b.onclick = () => goStep(+b.dataset.next)); }
  function invalidateReview() {}
  function gate() { return STEPS.slice(0, 4).map((st, i) => ({ k: st.k, label: lang === 'he' ? st.he : st.en, ok: st.done(), step: i })); }
  const gateOk = () => gate().every(g2 => g2.ok);
  function gateHTML() { return ''; }
  document.addEventListener('click', e => { const b = e.target.closest('[data-gostep]'); if (b) goStep(+b.dataset.gostep); const g2 = e.target.closest('[data-gopen]'); if (g2) openPanel(g2.dataset.gopen); });
  function renderGate() { const h = $('#gateBrief'); if (h) h.innerHTML = ''; renderStepFoot(); }
  function reviewHTML() { return ''; } function bindReview() {}

  function checkMoves() {} function moveNotice() { return ''; } function bindMoves() {}

  /* ── the digital assistant: a round icon, a bubble when it has something to say, a small window on click ── */
  UI.unread = 0; UI.chatOpen = false;
  function post(text, kind, extra) {
    P.chat = P.chat || [];
    const m = Object.assign({ r: 'tool', text: String(text), k: kind || 'info', ts: Date.now() }, extra || {});
    P.chat.push(m); if (P.chat.length > 200) P.chat.splice(0, P.chat.length - 200);
    if (!UI.chatOpen) { UI.unread++; showBubble(m); }
    if (m.k === 'warn' || m.k === 'block' || m.k === 'rec') { const b = $('#asstBtn'); b.classList.add('alert'); b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); }
    renderChat(); save();
    return m;
  }
  const KIND_IC = { info: '', rec: '', warn: '⚠', block: '⛔', user: '' };
  // light formatting for answers: **bold**, line breaks, "- " bullets
  const fmtMsg = s => esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/^[-•] (.*)$/gm, '<span class="li">$1</span>').replace(/\n/g, '<br>').replace(/<\/span><br>/g, '</span>').replace(/<br><span class="li">/g, '<span class="li">');
  function chatFix(i) {
    const m = (P.chat || [])[i]; if (!m || !m.fix || m.done) return;
    fixApply({ act: m.fix, text: m.ftext || m.text, why: m.fwhy || null }); m.done = true;
    $('#asstBtn').classList.remove('alert'); $('#asstBubble').hidden = true; renderChat(); save();
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-chatfix]'); if (b) { e.stopPropagation(); chatFix(+b.dataset.chatfix); } }, true);
  // keep the part where the designer put it: no red frame, no more notes on it - until it is moved again
  document.addEventListener('click', e => { const b = e.target.closest('[data-chatign]'); if (!b) return; e.stopPropagation();
    const m = (P.chat || [])[+b.dataset.chatign]; if (!m || !m.uid) return; m.ign = true; (P.chat || []).forEach(q => { if (q.uid === m.uid && q.fix && !q.done) q.ign = true; });
    ignorePart(m.uid); $('#asstBtn').classList.remove('alert'); $('#asstBubble').hidden = true; renderChat(); }, true);
  function renderChat() {
    const log = $('#chatLog'); if (!log) return;
    const msgs = P.chat || [];
    log.innerHTML = msgs.map((m, i) => `<div class="msg ${m.r} k-${m.k || ''}"><div>${KIND_IC[m.k] ? `<b class="mk">${KIND_IC[m.k]}</b> ` : ''}${fmtMsg(m.text)}${m.busy ? '<span class="spinner"></span>' : ''}${m.fix ? (m.done ? `<div class="mfix done">✓ ${T2('תוקן', 'Fixed')}</div>` : m.ign ? `<div class="mfix done">${T2('נשאר במקום שבחרת', 'Kept where you placed it')}</div>` : `<button class="mfix" type="button" data-chatfix="${i}">${T2('תיקון המיקום', 'Fix the placement')}</button>${m.uid ? `<button class="mopen" type="button" data-chatign="${i}">${T2('התעלם', 'Ignore')}</button>` : ''}`) : ''}</div></div>`).join('');
    log.scrollTop = log.scrollHeight;
    const rb = $('#rbChat'); if (rb) { rb.textContent = UI.unread ? String(UI.unread) : ''; rb.classList.toggle('hot', !!UI.unread); }
  }
  function showBubble(m) {
    const el = $('#asstBubble'); if (!el) return;
    const txt = m.text.replace(/\n+/g, ' ');
    el.className = 'asst-bubble k-' + (m.k || 'info'); el.hidden = false;
    const note = m.k === 'warn' || m.k === 'block', idx = (P.chat || []).indexOf(m);
    el.innerHTML = `${note ? `<em class="bt">${m.k === 'block' ? T2('סידור שלא יעבוד', 'This will not work') : T2('הערה על הסידור', 'A note on the layout')}</em>` : ''}<p>${esc(txt.length > 170 ? txt.slice(0, 170) + '…' : txt)}</p>${m.fix && idx >= 0 ? `<div class="bb"><button class="mfix" type="button" data-chatfix="${idx}">${T2('תיקון המיקום', 'Fix the placement')}</button>${m.uid ? `<button class="mopen" type="button" data-chatign="${idx}">${T2('התעלם', 'Ignore')}</button>` : ''}<button class="mopen" type="button">${T2('פרטים', 'Details')}</button></div>` : ''}<button class="x" type="button" title="${T2('סגירה', 'Close')}">✕</button>`;
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    el.onclick = e => { if (e.target.closest('[data-chatfix]') || e.target.closest('[data-chatign]')) return; if (e.target.closest('.x')) { el.hidden = true; $('#asstBtn').classList.remove('alert'); return; } setChat(true); };
  }
  function setChat(open) {
    UI.chatOpen = !!open;
    $('#asstWin').hidden = !UI.chatOpen; $('#asst').classList.toggle('open', UI.chatOpen);
    if (UI.chatOpen) { UI.unread = 0; $('#asstBubble').hidden = true; $('#asstBtn').classList.remove('alert'); setTimeout(() => { const i2 = $('#chatIn'); if (i2) i2.focus({ preventScroll: true }); }, 50); }
    renderChat();
  }
  $('#asstBtn').onclick = () => setChat(!UI.chatOpen);
  $('#asstClose').onclick = () => setChat(false);
  function chatContext() {
    const prof = P.profile || {}, F = KB.FAMILIES[prof.family] || KB.FAMILIES.generic, cg = computeCG();
    return JSON.stringify({
      step: STEPS[UI.stepNow || 0].en, product: { name: P.name, file: P.stl && P.stl.name, size_mm: STLD ? [f1(STLD.W), f1(STLD.D), f1(STLD.H)] : null, wall_mm: P.env.wall, material: P.mfg.mat, description: P.desc, use: P.usage },
      analysis: { family: F.en, name: prof.name, summary: prof.summary, needs: prof.needs, cg_target: prof.cg },
      parts: P.comps.map(c => ({ name: nm(c), type: c.kind, size_mm: [f1(c.w), f1(c.d), f1(c.h)], pos_mm: [f1(c.x), f1(c.y), f1(c.z)], wall: (w => w.dist <= 1.2 ? w.face : null)(wallInfo(c)), looks_out: !!c.face, removable_battery: !!c.userBattery, reasons: (c.reasons || []).map(L2) })),
      outside: P.parked.map(nm), rules: rulesNow().filter(r => r.on).map(r => ({ rule: ruleLabel(r), mm: r.mm, must: r.hard })), problems: violations().map(violText), centre_of_gravity_pct_height: cg ? Math.round(cg.z / P.env.H * 100) : null
    });
  }
  // the tool's own design knowledge for this product: where each part goes and why, the rules with their reasons
  function chatKnowledge() {
    const fam = P.profile && P.profile.family, F = KB.FAMILIES[fam] || KB.FAMILIES.generic, Z = productZones();
    const kinds = [...new Set(P.comps.map(c => c.kind))];
    return JSON.stringify({
      product_family: F.en, family_needs: (F.needs || []).map(n => L2(n)),
      placement_plan: kinds.map(k => { const c = P.comps.find(q => q.kind === k), pl = planFor(c); return pl ? { part: kindName(k), zone: pl.zone, why: L2(pl.why) } : null; }).filter(Boolean),
      rules: rulesNow().filter(r => r.on).map(r => ({ rule: ruleLabel(r), mm: r.mm, must: !!r.hard, why: L2(r.why) })),
      current_notes: fixNotes().map(n => ({ part: n.uid && byId(n.uid) ? nm(byId(n.uid)) : null, note: n.text, fix: n.fix || null, why: n.why || null })),
      handle: Z && Z.handle ? 'the product has a handle' : null
    });
  }
  // answers without the AI service (the downloaded file): built from the same plan, rules and notes
  function localAnswer(q) {
    const s = q.toLowerCase(), parts = P.comps.slice().sort((x, y) => nm(y).length - nm(x).length);
    const c = parts.find(p => s.includes(nm(p).toLowerCase())) || parts.find(p => s.includes(kindName(p.kind).toLowerCase().split(' ')[0]));
    const Z = productZones();
    if (c) {
      const pl = planFor(c), notes = fixNotes().filter(n => noteUid(n) === c.uid || (n.uids || []).includes(c.uid));
      const R = rulesNow().filter(r => r.on && (r.a === c.kind || r.b === c.kind) && r.why).slice(0, 3);
      const lines = [`**${nm(c)}**`];
      lines.push(pl ? T2(`מיקום מומלץ: ${L2(pl.why)}`, `Recommended place: ${L2(pl.why)}`) : T2('אין לרכיב מיקום מחייב במוצר הזה; הדרישה היא שלא יחפוף לרכיבים אחרים ושיעמוד בכללי המרחק.', 'This part has no fixed place in this product; it must not overlap other parts and must keep the spacing rules.'));
      lines.push(notes.length ? T2(`מצב נוכחי: ${notes[0].text}`, `Current state: ${notes[0].text}`) : T2('מצב נוכחי: תואם את ההמלצה.', 'Current state: matches the recommendation.'));
      if (R.length) { lines.push(T2('כללים רלוונטיים:', 'Relevant rules:')); R.forEach(r => lines.push(`- ${ruleLabel(r)}${r.mm && !['onWall', 'access'].includes(r.type) ? ` ${r.mm} ${T2('מ״מ', 'mm')}` : ''} - ${L2(r.why)}`)); }
      return lines.join('\n');
    }
    if (/כובד|משקל|איזון|balance|gravity|weight/.test(s)) { const n = cgNote(Z); return n ? `${n.text}${n.why ? '\n' + T2('למה: ', 'Why: ') + n.why : ''}` : T2('מרכז הכובד נמצא במקום טוב ביחס לאחיזה.', 'The centre of gravity sits well for the grip.'); }
    const notes = fixNotes();
    if (notes.length) return T2('ההערות הפתוחות כרגע:\n', 'Open notes right now:\n') + notes.slice(0, 4).map(n => `- ${n.uid && byId(n.uid) ? nm(byId(n.uid)) + ': ' : ''}${n.text}`).join('\n');
    return T2('אפשר לשאול על רכיב מסוים (למשל "למה המנוע כאן?"), על מרכז הכובד או על כלל תכן, ואענה לפי הדרישות של המוצר.', 'Ask about a specific part ("why is the motor here?"), the centre of gravity or a design rule, and the answer follows the product\'s requirements.');
  }
  async function askExpert(q) {
    P.chat = P.chat || []; P.chat.push({ r: 'user', text: q, ts: Date.now() }); renderChat();
    const sample = await getSample();
    if (!sample) { post(localAnswer(q), 'info'); return; }
    const m = { r: 'tool', text: '', k: 'info', ts: Date.now(), busy: true }; P.chat.push(m); renderChat();
    const hist = P.chat.filter(x => !x.busy).slice(-12).map(x => ({ role: x.r === 'user' ? 'user' : 'assistant', content: x.text }));
    while (hist.length && hist[0].role !== 'user') hist.shift();
    const sys = `You are the design tutor inside "Make it fit", a self-learning tool where industrial-design students lay out the parts inside a product. Answer in ${lang === 'he' ? 'Hebrew only (feminine/plural-neutral wording is fine)' : 'English only'}.
HOW TO ANSWER:
- Professional, factual and focused, like a senior designer answering a colleague: no greeting, no restating the question, no filler or hedging phrases, no exclamation marks.
- First line: the direct answer in one complete, well-formed sentence. Then the reason in one or two complete sentences. At most 4 short lines in total; a "- " list only when there are several separate points.
- Write proper sentences (subject and verb), not fragments joined by dashes.
- Ground every claim in the TOOL KNOWLEDGE and PROJECT STATE below (the placement plan, the rules with their millimetre values and reasons, the current notes). Name the rule or the part you rely on.
- Only add general engineering knowledge when it is standard practice, and say it is general practice. Never invent dimensions, part data or ratings; when something depends on the real part, say to check its datasheet or with an engineer.
- When the student's layout breaks a recommendation, say what to change and that the note's "Fix the placement" button can do it.
- Never mention the weight of the product or of the parts (no grams).
- Plain, friendly, professional tone, no long dashes (use "-"), no emojis.
TOOL KNOWLEDGE: ${chatKnowledge()}
PROJECT STATE: ${chatContext()}`;
    const input = hist.length ? hist.map((h, i) => i === hist.length - 1 && h.role === 'user' ? { role: 'user', content: sys + '\n\nQUESTION: ' + h.content } : h) : [{ role: 'user', content: sys + '\n\nQUESTION: ' + q }];
    try {
      const r = await sample(input, { onText: ({ text }) => { m.text = text; renderChat(); }, modelTier: 'default' });
      m.text = r && r.text ? r.text : m.text;
    } catch (e) { m.text = (e && e.code === 'rate_limited' ? T2('נשלחו שאלות רבות ברצף. בינתיים, לפי הכללים של הכלי:\n', 'Many questions in a row. Meanwhile, from the tool\'s rules:\n') : '') + localAnswer(q); }
    m.text = String(m.text || '').replace(/[—–]/g, '-');
    m.busy = false; renderChat(); save();
  }
  (function bindChat() {
    const f = $('#chatForm'); if (!f) return;
    f.onsubmit = e => { e.preventDefault(); const v = $('#chatIn').value.trim(); if (!v) return; $('#chatIn').value = ''; askExpert(v); };
    $('#chatIn').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); f.requestSubmit(); } });
  })();

  function getShell(force) {
    if (!P.shell || !P.shell.on || !P.comps.length) { shellRes = null; return null; }
    if (!gateOk()) { shellRes = null; return null; }
    const o = Object.assign({}, shellState().opts, mfgOpts());
    const key = JSON.stringify([P.env, Object.assign({}, o, { splitField: SPLITC.key }), P.comps.map(c => [c.uid, c.x, c.y, c.z, c.w, c.d, c.h, c.out, c.rot, c.face, c.perm])]);
    if (!force && shellRes && key === shellKey) return shellRes;
    shellKey = key;
    try { shellRes = PL.plan(P, o, { outSign, vol: P.env.shape === 'stl' && STLD ? STLD.vol : null }); } catch (e) { console.error(e); shellRes = null; }
    if (shellRes && o.matOther) shellRes.issues.unshift({ sev: 'warn', title: { he: `חומר ״${o.matOther}״ - אין כללים מאומתים`, en: `Material "${o.matOther}" - no verified rules` }, why: { he: 'הוחלו כללי ABS לעובי דופן, צלעות ובליטות.', en: 'ABS rules were used for wall, ribs and bosses.' }, fix: { he: 'מלאי את הערכים ממדריך היצרן בלוח ״ייצור״.', en: 'Enter the values from the maker\'s guide in the Manufacturing panel.' }, uids: [], action: null });
    return shellRes;
  }
  // prims of the inner shell, for the views and for export
  function shellPrims(opt) {
    const r = getShell(); if (!r) return [];
    opt = opt || {};
    const sh = P.shell.show, s = r.s, out = [];
    const exp = opt.explode != null ? opt.explode : sh.explode;
    const inner = opt.inner != null ? opt.inner : sh.inner, housing = opt.housing != null ? opt.housing : true;
    const cover = opt.cover != null ? opt.cover : (sh.cover || exp);
    const keep = p => (p.housing ? housing : inner);
    const mark = p => (UI.hlFeat != null && p.feat === UI.hlFeat && !opt.export ? Object.assign({}, p, { c: '#ff8a5c' }) : p);
    r.prims.base.filter(keep).forEach(p => out.push(mark(p)));
    const dd = (r.split.baseMin ? 1 : -1) * Math.round(P.env[ESZ[s]] * 0.35 + 12);
    const mid = opt.mid != null ? opt.mid : (sh.mid || cover);
    if (r.split.bodies === 3 && mid) { let mp = (r.prims.mid || []).filter(keep).map(mark); if (exp) mp = PL.shiftPrims(mp, s, dd); mp.forEach(p => out.push(p)); }
    if (cover) { let cp = r.prims.cover.filter(keep).map(mark); if (exp) cp = PL.shiftPrims(cp, s, dd * (r.split.bodies === 3 ? 2 : 1)); cp.forEach(p => out.push(p)); }
    return out;
  }
  const sideName = (ax, i) => t('sides')[ax][i];
  function shellRows(r) {
    const n = r.nums, sp = r.split, o = P.shell.opts;
    const rows = [
      [t('shMat'), `${L(n.mat)} · ${o.process === 'fdm' ? t('shProcFdm') : t('shProcIm')}`],
      [t('shWall'), `${n.wall} mm (${n.wallRange[0]}-${n.wallRange[1]})`],
      [t('shRib'), `${n.ribT} / ${n.ribH} mm`],
      [t('shSplit'), `${t('splitName')[sp.s]} · ${f1(sp.pos)} mm${sp.pos2 != null ? ' + ' + f1(sp.pos2) + ' mm' : ''} · ${t('shBaseL')}: ${sideName(sp.s, sp.baseMin ? 0 : 1)}`],
      [t('shBodies'), sp.bodies === 3 ? t('shB3') : t('shB2')]
    ];
    if (n.screws) rows.push([t('shScrews'), `${n.screws} × PT ${n.d} mm`], [t('shBoss'), `Ø${n.OD} · ${lang === 'he' ? 'חור קדם' : 'pilot'} Ø${n.pilot} · ${lang === 'he' ? 'מעבר' : 'clearance'} Ø${n.clr} · ${lang === 'he' ? 'הברגה' : 'engagement'} ≥ ${n.eng}`]);
    if (n.snaps) rows.push([t('shSnaps'), `${n.snaps} × ${n.snap.tb}×${n.snap.bw}×${n.snap.Lb} mm, y ${n.snap.y}`]);
    if (P.shell.opts.lip && P.env.shape !== 'stl') rows.push([t('shLip'), `${n.lipT} × ${n.lipH} mm`]);
    if (n.im) rows.push([t('shDraft'), n.draft]);
    return rows;
  }
  function shellGroups(r) {
    const g = new Map();
    r.feats.forEach((f, i) => { const k = f.kind === 'boss' || f.kind === 'snap' ? f.kind + f.half + L(f.t) : 'f' + i; const e = g.get(k); if (e) { e.n++; e.idx.push(i); } else g.set(k, { title: L(f.t), why: L(f.why), dims: f.dims, half: f.half, n: 1, idx: [i], uids: f.uids, warn: f.warn }); });
    return [...g.values()];
  }
  function renderShellControls() {
    const host = $('#shellPanel'); if (!host) return;
    const st = shellState(), o = st.opts, env = P.env, mo = mfgOpts(), im = mo.process !== 'fdm', gOk = gateOk();
    const rec = PL.defaults(P);
    const chip = (key, val, label, isRec) => `<button data-sk="${key}" data-sv="${val}" class="${String(o[key]) === String(val) ? 'on' : ''}">${esc(label)}${isRec ? `<span class="rec">· ${esc(t('shRec'))}</span>` : ''}</button>`;
    const Es = env[ESZ[o.split]];
    const r = st.on ? getShell() : null;
    const spVal = r ? r.split.pos : (o.splitPos != null ? o.splitPos : Es / 2);
    const sp2Val = r && r.split.pos2 != null ? r.split.pos2 : (o.splitPos2 != null ? o.splitPos2 : Es * 0.85);
    const recB = PL.recBodies(P, o.split);
    if (o.bodies == null) o.bodies = recB;
    host.innerHTML = `
      <p class="hint" style="margin-top:0">${esc(t('shLead'))}</p>
      ${STEPS.slice(0, 4).every(st => st.done()) ? `<div class="flowbox" id="reviewBox">${reviewHTML()}</div>` : gateHTML()}
      <div class="stephead" style="margin-top:14px"><b>${T2('שלב 6 · פלסטיקה פנימית', 'Step 6 · Internal plastics')}</b></div>
      <div class="sh-q"><label>${esc(t('shQBase'))}</label><div class="chips">${chip('base', '', t('shBaseAuto'), true)}${chip('base', 'min', sideName(o.split, 0))}${chip('base', 'max', sideName(o.split, 1))}</div></div>
      <div class="sh-q"><label>${esc(t('shQJoin'))}</label><div class="chips">${chip('join', 'screw', t('shJoinScrew'), true)}${chip('join', 'snap', t('shJoinSnap'))}${chip('join', 'both', t('shJoinBoth'))}</div><div class="why">${esc(t('shJoinWhy'))}</div></div>
      <button class="primary sh-run" id="shRun" ${P.comps.length && gOk ? '' : 'disabled'}>${esc(st.on ? t('shRerun') : t('shRun'))}</button>
      ${P.comps.length ? '' : `<p class="empty">${esc(t('shNoParts'))}</p>`}
      <div id="shThink"></div><div id="shRes"></div>`;
    $$('[data-sk]', host).forEach(b => b.onclick = () => {
      const k = b.dataset.sk; let v = b.dataset.sv;
      if (k === 'screw' || k === 'bodies') v = +v; if (k === 'base') v = v || null;
      o[k] = v; if (k === 'split') { o.splitPos = null; o.splitPos2 = null; o.bodies = PL.recBodies(P, v); } if (k === 'bodies') { o.splitPos = null; o.splitPos2 = null; } if (k === 'process' && v === 'fdm') o.mat = 'fdm'; if (k === 'process' && v === 'im' && o.mat === 'fdm') o.mat = 'abs';
      renderShellControls(); if (st.on) renderAll(); else save();
    });
    const pos = $('#shPos');
    if (pos) pos.oninput = () => { o.splitPos = +pos.value; $('#shPosV').textContent = f1(+pos.value) + ' mm'; $('#shPosAuto').classList.remove('primary'); if (st.on) { primCache = null; renderViews(); renderShellResults(); } };
    if (pos) pos.onchange = () => { save(); };
    const pos2 = $('#shPos2');
    if (pos2) { pos2.oninput = () => { o.splitPos2 = +pos2.value; $('#shPos2V').textContent = f1(+pos2.value) + ' mm'; if (st.on) { primCache = null; renderViews(); renderShellResults(); } }; pos2.onchange = () => save(); }
    const spa = $('#shPosAuto'); if (spa) spa.onclick = () => { o.splitPos = null; renderShellControls(); if (st.on) renderAll(); };
    const rb2 = $('#reviewBox'); if (rb2) bindReview(rb2);
    $('#shRun').onclick = runShell;
    renderShellResults();
  }
  function runShell() {
    if (!gateOk()) { renderShellControls(); return; }
    const st = shellState(), host = $('#shThink'), steps = t('shSteps');
    $('#shRun').disabled = true;
    host.innerHTML = `<ol class="sh-think">${steps.map(x => `<li>${esc(x)}…</li>`).join('')}</ol>`;
    const lis = $$('li', host);
    let i = 0;
    const tick = () => {
      if (i < lis.length) { lis[i].classList.add('done'); lis[i].textContent = '✓ ' + steps[i]; i++; setTimeout(tick, 280); return; }
      st.on = true; st.show.cover = false; st.show.explode = false; shellKey = ''; P.flow.planned = true; UI.stepNow = 5;
      getShell(true);
      if (UI.view !== 'all' && UI.view !== 'iso') { UI.view = 'iso'; $$('#viewSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === UI.view)); }
      host.innerHTML = '';
      renderShellControls(); renderAll(); toast(t('shDone'), 3500);
    };
    setTimeout(tick, 250);
  }
  function toggleShellView(force) {
    if (!P.comps.length) { toast(t('shNoParts'), 3000); return; }
    const st = shellState(), on = force != null ? force : !st.on;
    st.on = on; if (on) { shellKey = ''; getShell(true); }
    renderShellControls(); renderAll();
    if (on) toast(t('shShown'), 2500);
  }
  function renderShellResults() {
    const host = $('#shRes'); if (!host) return;
    const st = P.shell;
    if (!st || !st.on) { host.innerHTML = ''; return; }
    const r = getShell();
    if (!r) { host.innerHTML = P.comps.length ? '' : `<p class="empty">${esc(t('shNoParts'))}</p>`; return; }
    const sh = st.show, col = h => h === 'base' ? '#d9c39c' : h === 'mid' ? '#b9c79a' : '#9fb7d3';
    let h = `<div class="sh-h">${esc(t('shLayers'))}</div><div class="sh-layers">${[['parts', t('shLParts')], ['inner', t('shLInner')]].concat(r.split.bodies === 3 ? [['mid', t('shLMid')]] : []).concat([['cover', t('shLCover')], ['explode', t('shLExplode')]]).map(([k, l]) => `<label class="chk"><input type="checkbox" data-sl="${k}" ${sh[k] ? 'checked' : ''}> ${esc(l)}</label>`).join('')}</div>`;
    h += `<div class="sh-h">${esc(t('shSummary'))}</div><table class="sh-tbl">${shellRows(r).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v.split(' · ').map(x => `<bdi>${esc(x)}</bdi>`).join('<br>')}</td></tr>`).join('')}</table>`;
    if (r.nums.apx) h += `<p class="fine">${esc(t('shApx'))}</p>`;
    if (r.molds) h += `<div class="sh-h">${esc(t('shMolds'))}</div>` + r.molds.map(m => `<div class="sh-f" style="cursor:default"><i style="background:#8a8577"></i><b>${esc(L(m.n))} <span class="meta">· ${esc(L(m.mat))} · ${esc(L(m.proc))}</span></b><small>${esc(L(m.how))}</small></div>`).join('');
    h += `<div class="sh-h">${esc(t('shIssues'))} (${r.issues.length})</div>` + (r.issues.length ? r.issues.map((i, n) => `<div class="issue ${i.sev} open"><div class="t"><i class="dot ${i.sev}"></i><span>${esc(L(i.title))}</span></div><div class="b" style="display:block">${esc(L(i.why))}${L(i.fix) ? `<em>${esc(L(i.fix))}</em>` : ''}${i.action ? `<div class="act"><button class="small" data-act="${n}">${esc(i.action.type === 'split' ? t('shMoveSplit', f1(i.action.pos)) : t('shRaise', i.action.mm))}</button></div>` : ''}</div></div>`).join('') : `<div class="allgood">${esc(t('shAllOk'))}</div>`);
    if (r.diag.length) h += `<div class="sh-h">${esc(t('shDiag'))}</div>` + r.diag.map((d, n) => `<div class="sh-diag">${esc(lang === 'he' ? d.he : d.en)}<br><button class="small" data-diag="${n}">${esc(t('shTryDiag'))}</button></div>`).join('');
    h += `<div class="sh-h">${esc(t('shFeats'))}</div>` + shellGroups(r).map(gq => `<div class="sh-f ${gq.warn ? 'warn' : ''}" data-fi="${gq.idx.join(',')}"><i style="background:${col(gq.half)}"></i><b>${esc(gq.title)}${gq.n > 1 ? ' ×' + gq.n : ''} <span class="meta">· ${esc(gq.half === 'base' ? t('shBaseL') : gq.half === 'mid' ? t('shMidL') : t('shCoverL'))}</span></b><small>${esc(gq.why)}</small></div>`).join('');
    if (r.openings.length) h += `<div class="sh-h">${esc(t('shOpen'))}</div>` + r.openings.map(op => { const c = P.comps.find(q => q.uid === op.uid); return `<div class="sh-f" data-uids="${op.uid}"><i style="background:#555"></i><b>${esc(c ? nm(c) : '')}</b><small>${esc(L(op.label))}${op.ax !== r.s && r.nums.im ? ' - ' + esc(op.straddle ? t('shStraddle') : t('shSideAct')) : ''}</small></div>`; }).join('');
    if (r.notes.length) h += `<div class="sh-h">${esc(t('shNotes'))}</div><ul class="sh-src" style="font-size:12px;color:var(--ink2)">${r.notes.map(x => `<li>${esc(L(x))}</li>`).join('')}</ul>`;
    h += `<div class="sh-h">${esc(t('shSources'))}</div><ul class="sh-src">${PL.SOURCES.map(x => `<li><a href="${x.url}" target="_blank" rel="noopener">${esc(L(x.t))}</a></li>`).join('')}</ul>`;
    h += `<button class="sh-run" id="shNext">${esc(t('shNext'))}</button>`;
    host.innerHTML = h;
    $$('[data-sl]', host).forEach(cb => cb.onchange = () => { sh[cb.dataset.sl] = cb.checked; if (cb.dataset.sl === 'explode' && cb.checked) sh.cover = true; if (cb.dataset.sl === 'explode') ensureCam3d(true); primCache = null; renderViews(); renderShellResults(); save(); });
    $$('[data-act]', host).forEach(b => b.onclick = () => shellAction(r.issues[+b.dataset.act].action));
    $$('[data-diag]', host).forEach(b => b.onclick = () => applyDiag(r.diag[+b.dataset.diag]));
    $$('.sh-f[data-fi]', host).forEach(el => {
      el.onmouseenter = () => { UI.hlFeat = +el.dataset.fi.split(',')[0]; const f = r.feats[UI.hlFeat]; UI.hl = f ? f.uids.slice() : []; primCache = null; renderViews(); };
      el.onmouseleave = () => { UI.hlFeat = null; UI.hl = []; primCache = null; renderViews(); };
    });
    $$('.sh-f[data-uids]', host).forEach(el => { el.onmouseenter = () => { UI.hl = [el.dataset.uids]; renderViews(); }; el.onmouseleave = () => { UI.hl = []; renderViews(); }; });
    $('#shNext').onclick = () => openPanel('export');
  }
  function shellAction(a) {
    if (!a) return;
    if (a.type === 'split') { P.shell.opts.splitPos = a.pos; renderShellControls(); renderAll(); return; }
    if (a.type === 'raise') {
      const c = P.comps.find(q => q.uid === a.uid); if (!c) return;
      const s = getShell().s; pushUndo();
      const tg = { x: c.x, y: c.y, z: c.z }; tg[s] = c[s] + a.dir * a.mm;
      E.constrainedMove(P, c, [s], tg);
      if (Math.abs(c[s] - tg[s]) > 0.5) { if (P.env.locked) { doUndo(); toast(t('raiseFail'), 3000); return; } c[s] = tg[s]; E.fitEnvelope(P); }
      renderAll(); toast(t('raised'));
    }
  }
  function applyDiag(d) {
    const c = P.comps.find(q => q.uid === d.uid); if (!c) return;
    pushUndo();
    const before = P.env[ESZ[d.along]];
    if (!E.setAngle(P, c, d.ax, d.deg)) { cancelUndo(); toast(t('diagFail'), 3000); return; }
    if (!P.env.locked) E.fitEnvelope(P);
    syncBriefFields(); renderAll();
    toast(t('diagDone', f1(Math.max(0, before - P.env[ESZ[d.along]]))), 4000);
  }
  function shellReportHTML(r) {
    let h = `<table>${shellRows(r).map(([k, v]) => `<tr><th style="width:34%">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>`;
    if (r.molds) h += `<p><b>${esc(t('shMolds'))}:</b></p><table><tr><th>${esc(t('thPart'))}</th><th>${esc(t('shMat'))}</th><th>${esc(t('shHow'))}</th></tr>${r.molds.map(m => `<tr><td>${esc(L(m.n))}</td><td>${esc(L(m.mat))} · ${esc(L(m.proc))}</td><td>${esc(L(m.how))}</td></tr>`).join('')}</table>`;
    h += `<p><b>${esc(t('shFeats'))}:</b></p><ul>${shellGroups(r).map(gq => `<li><b>${esc(gq.title)}${gq.n > 1 ? ' ×' + gq.n : ''}</b> (${esc(gq.half === 'base' ? t('shBaseL') : gq.half === 'mid' ? t('shMidL') : t('shCoverL'))}) - ${esc(gq.why)}</li>`).join('')}</ul>`;
    if (r.openings.length) h += `<p><b>${esc(t('shOpen'))}:</b></p><ul>${r.openings.map(op => { const c = P.comps.find(q => q.uid === op.uid); return `<li>${esc(c ? nm(c) : '')} - ${esc(L(op.label))}</li>`; }).join('')}</ul>`;
    if (r.issues.length) h += r.issues.map(i => `<p class="iss"><i class="dot ${i.sev}"></i> <b>${esc(L(i.title))}</b> - ${esc(L(i.why))} ${L(i.fix) ? '<i>' + esc(L(i.fix)) + '</i>' : ''}</p>`).join('');
    if (r.notes.length) h += `<ul>${r.notes.map(x => `<li>${esc(L(x))}</li>`).join('')}</ul>`;
    h += `<p style="font-size:11px;color:#9a968b">${esc(t('shSources'))}: ${PL.SOURCES.map(x => `<a href="${x.url}">${esc(L(x.t))}</a>`).join(' · ')}</p>`;
    return h;
  }

  /* ═════════ export & share ═════════ */
  // inside claude.ai the page saves through the platform's downloads capability (STL travels inside a ZIP there)
  let DL = null;
  try { if (window.claude && window.claude.use) window.claude.use('downloads').then(d => { DL = d; }).catch(() => {}); } catch (e) {}
  async function download(name, blob) {
    if (DL) {
      let fn = name, data = blob;
      if (/\.stl$/i.test(name)) { fn = name.replace(/\.stl$/i, '.zip'); data = STL.zip([{ name, data: new Uint8Array(await blob.arrayBuffer()) }]); }
      try { await DL.save({ filename: fn, data }); toast(t('downloaded') + fn); } catch (e) { if (!e || e.code !== 'declined') toast(t('dlBlocked'), 4000); }
      return;
    }
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast(t('downloaded') + name); }
    catch (e) { toast(t('dlBlocked'), 4000); }
  }
  const safe = s => String(s || 'tochen').replace(/[^\w֐-׿.-]+/g, '-').replace(/-+/g, '-').slice(0, 60);
  function partTris(c) { const faces = []; R3.worldPrims(c, !!c.face && !c.portAt && outSign(c) < 0).forEach(p => R3.facesOf(p, faces)); return STL.trisFromFaces(faces); }
  function toF32(pts) { const f = new Float32Array(pts.length * 3); pts.forEach((p, i) => { f[i * 3] = p.x; f[i * 3 + 1] = p.y; f[i * 3 + 2] = p.z; }); return f; }
  function concatF32(list) { const n = list.reduce((s, a) => s + a.length, 0), o = new Float32Array(n); let k = 0; list.forEach(a => { o.set(a, k); k += a.length; }); return o; }
  function shellTris() {
    if (P.env.shape === 'stl' && STLD) return STLD.tris;
    const env = P.env, t0 = env.wall;
    const outer = STL.trisFromFaces(R3.shellFaces(env));
    const inEnv = Object.assign({}, env, { W: env.W - 2 * t0, D: env.D - 2 * t0, H: env.H - 2 * t0, radius: Math.max(0, (env.radius || 0) - t0) });
    const inner = STL.trisFromFaces(R3.shellFaces(inEnv)).map(p => ({ x: p.x + t0, y: p.y + t0, z: p.z + t0 }));
    for (let i = 0; i < inner.length; i += 3) { const tmp = inner[i + 1]; inner[i + 1] = inner[i + 2]; inner[i + 2] = tmp; } // inside faces point inward
    return toF32(outer.concat(inner));
  }
  function primsF32(list) { const faces = []; list.forEach(p => R3.facesOf(p, faces)); return toF32(STL.trisFromFaces(faces)); }
  function ensureShell() {
    if (!P.comps.length) return null;
    const st = shellState();
    if (!st.on) { st.on = true; shellKey = ''; getShell(true); renderShellControls(); renderAll(); toast(t('shAutoMade'), 3500); }
    return getShell();
  }
  // solids to subtract in CAD: every opening, pushed from the part's face out through the wall
  function openingCutters(r) {
    const SZK = { x: 'w', y: 'd', z: 'h' }, EK = { x: 'W', y: 'D', z: 'H' }, list = [];
    (r.openings || []).forEach(op => {
      const c = P.comps.find(q => q.uid === op.uid); if (!c || !op.polys) return;
      const f = op.sign > 0 ? c[op.ax] + c[SZK[op.ax]] : c[op.ax], s0 = op.sign > 0 ? f - 0.5 : -1, s1 = op.sign > 0 ? P.env[EK[op.ax]] + 1 : f + 0.5;
      op.polys.forEach(pl => { const pts = pl.map(([pa, pb]) => { const q = {}; q[op.ax] = s0; q[op.a] = pa; q[op.b] = pb; return q; }); const dir = { x: 0, y: 0, z: 0 }; dir[op.ax] = s1 - s0; list.push({ t: 'p', pts, dir, c: '#888' }); });
    });
    return list.length ? primsF32(list) : [];
  }
  const partsF32 = () => concatF32(P.comps.map(c => toF32(partTris(c))));
  function housingF32(explode) {
    if (P.env.shape === 'stl' && STLD) return concatF32([STLD.tris, STL.hollowInner(STLD.vol)]);
    return primsF32(shellPrims({ inner: false, housing: true, cover: true, mid: true, explode, export: 1 }));
  }
  const innerF32 = explode => primsF32(shellPrims({ inner: true, housing: false, cover: true, mid: true, explode, export: 1 }));
  const stlFile = (name, f32) => download(safe(P.name) + '-' + name + '.stl', new Blob([STL.stlBinary(f32, P.name)], { type: 'model/stl' }));
  $('#tShellView').onclick = () => toggleShellView();
  $('#xShowShell').onclick = () => { toggleShellView(true); if (UI.view !== 'all') { UI.view = 'all'; $$('#viewSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === UI.view)); renderViews(); } };
  $('#xStlShell').onclick = () => { if (!ensureShell()) { toast(t('noParts2')); return; } const x = $('#xExplode').checked; stlFile('shell-and-plastics', concatF32([housingF32(x), innerF32(x)])); };
  $('#xStlInner').onclick = () => { if (!ensureShell()) { toast(t('noParts2')); return; } stlFile('inner-shell-and-parts', concatF32([innerF32(false), partsF32()])); };
  $('#xStlAll').onclick = () => { if (!STLD) { toast(t('compNeedProd')); return; } stlFile('shell-and-parts', concatF32([housingF32(false), P.comps.length ? partsF32() : new Float32Array(0)])); };
  $('#xStlBody').onclick = () => { if (!STLD) { toast(t('compNeedProd')); return; } stlFile('body-wall-' + String(P.env.wall).replace('.', '_') + 'mm', housingF32(false)); };
  function renderXParts() {}


  $('#xReport').onclick = openReport;
  function reportDoc(body) {
    const css = `body{background:#fbf8f1;}body{font-family:Heebo,Arial,sans-serif;color:#26251f;max-width:900px;margin:30px auto;padding:0 24px;line-height:1.55}h1{font-size:24px;margin:0}h2{font-size:15px;border-bottom:1px solid #d9d5ca;padding-bottom:4px;margin:24px 0 10px}.meta{color:#9a968b;font-size:13px}.warnbox{background:#f7f6f2;border-radius:10px;padding:9px 13px;font-size:12.5px}table{width:100%;border-collapse:collapse;font-size:12.5px}th,td{border-bottom:1px solid #e8e5dd;padding:6px;text-align:start;vertical-align:middle}th{font-size:11px;color:#9a968b}.mono{font-family:monospace;direction:ltr;unicode-bidi:isolate;white-space:nowrap}.views4{display:grid;grid-template-columns:1fr 1fr;gap:10px}.views4>div{border:1px solid #e8e5dd;border-radius:10px;position:relative;overflow:hidden}.views4 svg,.views4 img{width:100%;height:250px;display:block;object-fit:contain}.views4 span{position:absolute;top:6px;inset-inline-start:9px;font-size:11px;color:#9a968b}.sketch{max-height:220px;max-width:100%;border-radius:10px}.dot{width:8px;height:8px;display:inline-block;border-radius:50%}.dot.error{background:#d7263d}.dot.warn{background:#e39410}.dot.info{background:#3b6fe0}.thumb{width:34px;height:34px}.shell-outer{fill:#fff;stroke:#26251f;stroke-width:1.6}.shell-inner{fill:none;stroke:#9a968b;stroke-dasharray:4 3}.stl-fill{fill:rgba(255,255,255,.75)}.stl-edge{fill:none;stroke:#26251f;stroke-width:1.4}.g-grid line{stroke:#ece9e1}.dimline{stroke:#9a968b;fill:none}.dimtext,.face-tag{font-family:monospace;font-size:11px;fill:#5f5c53}.cog circle{fill:#fff;stroke:#26251f}.cog path{fill:#26251f}@media print{body{margin:0}}`;
    return `<!DOCTYPE html><html lang="${lang}" dir="${lang === 'he' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>${esc(P.name || t('untitled'))} - ${esc(t('reportTitle'))}</title><style>${css}</style></head><body>${body}</body></html>`;
  }
  const reportBody = () => (!$('#modal').hidden && $('#reportBody').innerHTML) || reportHTML();
  $('#xHtml').onclick = () => download(safe(P.name) + '-report.html', new Blob([reportDoc(reportBody())], { type: 'text/html' }));
  $('#rHtml').onclick = () => download(safe(P.name) + '-report.html', new Blob([reportDoc($('#reportBody').innerHTML)], { type: 'text/html' }));
  $('#xProject').onclick = () => $('#btnExport').click();
  function shareText(short) {
    const S = analysis.stats, env = P.env;
    const lines = [`${t('shareSubj')}${P.name || t('untitled')}`, `${t('stSize')}: ${f1(env.W)}×${f1(env.D)}×${f1(env.H)} mm · ${t('scoreLbl')} ${analysis.score == null ? '-' : analysis.score}/100`, '', t('rBom') + ':'];
    P.comps.forEach((c, i) => lines.push(`${i + 1}. ${nm(c)} (${f1(c.w)}×${f1(c.d)}×${f1(c.h)})`));
    if (!short && P.ai && P.ai.questions && P.ai.questions.length) { lines.push('', t('rQs') + ':'); P.ai.questions.forEach((q, i) => lines.push(`${i + 1}. ${L(q)}`)); }
    lines.push('', '- ' + APP_NAME() + ' · ' + t('notice'));
    let s = lines.join('\n'); if (s.length > 1800) s = s.slice(0, 1790) + '…';
    return s;
  }
  function openLink(url) { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
  // WhatsApp: a short message with the link to the app and the project's essentials
  const APP_URL = 'https://claude.ai/artifact/9qi2QLXBFacUXvARBL5gCw';
  function waText() {
    const pf = P.profile || {}, F = KB.FAMILIES[pf.family] || KB.FAMILIES.generic, env = P.env, n = allParts().length;
    return [`*${P.name || t('untitled')}* - ${T2('סיכום תהליך העבודה', 'process summary')}`, `${pf.name || (lang === 'he' ? F.he : F.en)} · ${f1(env.W)}×${f1(env.D)}×${f1(env.H)} ${T2('מ״מ', 'mm')} · ${n} ${T2('רכיבים', 'parts')}`, '', `${T2('נבנה ב„Make it fit”', 'Made with Make it fit')}: ${APP_URL}`].join('\n');
  }
  const shareWa = () => openLink('https://wa.me/?text=' + encodeURIComponent(waText()));
  const shareMail = () => openLink('mailto:?subject=' + encodeURIComponent(t('shareSubj') + (P.name || t('untitled'))) + '&body=' + encodeURIComponent(shareText(false)));
  $('#sWa').onclick = shareWa; $('#rWa').onclick = shareWa;
  $('#sMail').onclick = shareMail; $('#rMail').onclick = shareMail;
  $('#sCopy').onclick = async () => { await copy(shareText(false)); toast(t('copied')); };
  $('#sNative').onclick = async () => {
    const file = new File([reportDoc(reportBody())], safe(P.name) + '-report.html', { type: 'text/html' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ title: P.name || APP_NAME(), text: shareText(true), files: [file] }); return; }
      if (navigator.share) { await navigator.share({ title: P.name || APP_NAME(), text: shareText(true) }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    download(file.name, file); toast(t('nativeNo'), 4000);
  };


  /* ───────── the work log (for the personal report) ───────── */
  function logEvent(type, text, extra) {
    P.log = P.log || [];
    const last = P.log[P.log.length - 1];
    if (last && last.type === type && last.text === text && Date.now() - last.t < 4000) return;
    P.log.push(Object.assign({ t: Date.now(), type, text }, extra || {})); if (P.log.length > 400) P.log.splice(0, P.log.length - 400);
  }

  /* ───────── my projects: kept in this browser (IndexedDB, with a localStorage fallback) ───────── */
  const PST = { written: {}, db: null, mem: null };
  function pdbOpen() {
    return new Promise((res, rej) => {
      if (PST.db) return res(PST.db);
      try { const r = indexedDB.open('tochen', 3); r.onupgradeneeded = () => { const db = r.result; if (!db.objectStoreNames.contains('files')) db.createObjectStore('files', { keyPath: 'key' }); if (!db.objectStoreNames.contains('projects')) db.createObjectStore('projects', { keyPath: 'id' }); if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'id' }); }; r.onsuccess = () => res(PST.db = r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); }
    });
  }
  async function pdb(mode, fn, store) {
    try {
      const db = await pdbOpen();
      return await new Promise((res, rej) => { const tx = db.transaction(store || 'projects', mode), st = tx.objectStore(store || 'projects'); const r = fn(st); tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error); });
    } catch (e) {
      // no IndexedDB here: keep the list in localStorage (projects without the heavy model data if needed)
      if (store === 'files') throw e;
      if (!PST.mem) { try { PST.mem = JSON.parse(localStorage.getItem('tochen.projects') || '[]'); } catch (e2) { PST.mem = []; } }
      if (store === 'meta') return mode === 'readonly' ? PST.mem.map(r => ({ id: r.id, name: r.name, updated: r.updated, step: r.step, thumb: r.thumb, nParts: r.data ? (r.data.comps || []).length + (r.data.parked || []).length : 0 })) : undefined;
      const fake = { getAll: () => ({ result: PST.mem.slice() }), get: id => ({ result: PST.mem.find(p => p.id === id) }), put: rec => { PST.mem = PST.mem.filter(p => p.id !== rec.id).concat([rec]); return {}; }, delete: id => { PST.mem = PST.mem.filter(p => p.id !== id); return {}; } };
      const r = fn(fake); try { localStorage.setItem('tochen.projects', JSON.stringify(PST.mem)); } catch (e3) {}
      return r && r.result;
    }
  }
  // the list screen reads only a light record per project (name, date, step, picture); the full project loads on open
  const metaOf = rec => ({ id: rec.id, name: rec.name, updated: rec.updated, step: rec.step, thumb: rec.thumb, thumbV: rec.thumbV || 0, nParts: rec.data ? (rec.data.comps || []).length + (rec.data.parked || []).length : (rec.nParts || 0) });
  async function projAll() {
    let m = null; try { m = await pdb('readonly', st => st.getAll(), 'meta'); } catch (e) { m = null; }
    if (m && m.length) return m;
    const full = (await pdb('readonly', st => st.getAll())) || [];
    for (const r of full) { try { await pdb('readwrite', st => st.put(metaOf(r)), 'meta'); } catch (e) {} }
    return full.map(metaOf);
  }
  // the heavy model files (the product and each part) live in their own store and are written only when they change,
  // so the frequent background saves of a project stay small and never hold the page up
  const fileKey = (id, f) => id + '|' + f;
  const sig = s => s.length + ':' + s.slice(0, 40) + s.slice(-40);
  async function projGet(id) {
    const rec = await pdb('readonly', st => st.get(id)); const d = rec && rec.data; if (!d) return rec;
    const need = []; if (d.stl && !d.stl.b64) need.push(['stl', d.stl]); (d.comps || []).concat(d.parked || []).forEach(c => { if (c.mesh && !c.mesh.b64) need.push(['part:' + c.uid, c.mesh]); });
    for (const [f, o] of need) { try { const fr = await pdb('readonly', st => st.get(fileKey(id, f)), 'files'); if (fr && fr.b64) { o.b64 = fr.b64; PST.written[fileKey(id, f)] = sig(fr.b64); } } catch (e) {} }
    return rec;
  }
  async function projPut(rec) {
    const d = rec.data; PST.written = PST.written || {};
    if (d && !PST.noFiles) {
      const files = []; if (d.stl && d.stl.b64) { files.push(['stl', d.stl.b64]); d.stl = Object.assign({}, d.stl); delete d.stl.b64; }
      ['comps', 'parked'].forEach(k => { d[k] = (d[k] || []).map(c => { if (!c.mesh || !c.mesh.b64) return c; files.push(['part:' + c.uid, c.mesh.b64]); const q = Object.assign({}, c, { mesh: Object.assign({}, c.mesh) }); delete q.mesh.b64; return q; }); });
      try {
        for (const [f, b64] of files) { const k = fileKey(rec.id, f), s = sig(b64); if (PST.written[k] === s) continue; await pdb('readwrite', st => st.put({ key: k, b64 }), 'files'); PST.written[k] = s; }
      } catch (e) {
        // no separate store here (older storage): keep the files inside the project as before
        PST.noFiles = true; files.forEach(([f, b64]) => { if (f === 'stl') d.stl.b64 = b64; else { const uid = f.slice(5); (d.comps || []).concat(d.parked || []).forEach(c => { if (c.uid === uid && c.mesh) c.mesh.b64 = b64; }); } });
      }
    }
    await pdb('readwrite', st => st.put(rec)); try { await pdb('readwrite', st => st.put(metaOf(rec)), 'meta'); } catch (e) {}
  }
  async function projDel(id) {
    await pdb('readwrite', st => st.delete(id)); try { await pdb('readwrite', st => st.delete(id), 'meta'); } catch (e) {}
    try { await pdb('readwrite', st => st.delete(IDBKeyRange.bound(id + '|', id + '|\uffff')), 'files'); } catch (e) {}
  }
  const hasContent = () => !!(P.stl || (P.desc || '').trim() || P.comps.length || P.parked.length || (P.name || '').trim());
  // the project's picture: the product itself, transparent, with its coloured parts inside
  function productThumb() {
    if (!STLD) return null;
    try {
      const w = 360, h = 240, cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2;
      const e = P.env, m = Math.max(e.W, e.D, e.H);
      const cam = { yaw: -1.05, pitch: 0.4, dist: m * 2.25 + 30, tx: e.W / 2, ty: e.D / 2, tz: e.H / 2, fov: 32 };
      primCache = null;
      R3.draw3D(cv.getContext('2d'), w, h, P, cam, { prims: allPrims(), stl: stlDisp(), stlFull: STLD.tris || null, stlEdge: STLD.tris && STLD.tris.length / 9 < 300000 ? STLD.tris : null, noShell: false, dpr: 2, gizmo: false, noFloor: true, still: true });
      primCache = null;
      // transparent: the product alone, clear with its parts inside, on whatever card it sits
      return cv.toDataURL('image/png');
    } catch (er) { return null; }
  }
  const snapThumb = () => productThumb();
  // older projects saved without a picture get one, drawn from their own file, one at a time
  async function backfillThumbs(list) {
    UI.thumbTried = UI.thumbTried || new Set();
    const todo = list.filter(p => (p.thumbV || 0) < 3 && !UI.thumbTried.has(p.id));
    if (!todo.length) return;
    let changed = false;
    for (const p of todo) {
      UI.thumbTried.add(p.id);
      const rec = await projGet(p.id); if (!rec || !rec.data || !rec.data.stl || !rec.data.stl.b64) continue;
      const keep = { P, STLRAW, STLD };
      try {
        P = migrate(JSON.parse(JSON.stringify(rec.data))); restoreMeshes();
        STLRAW = STL.parseSTL(bufFromB64(P.stl.b64));
        const scale = { mm: 1, cm: 10, in: 25.4, m: 1000 }[P.stl.unit || 'mm'] * (P.stl.fit || 1);
        STLD = STL.load(STLRAW, { scale, rx: P.stl.rx, ry: P.stl.ry, rz: P.stl.rz, R: P.stl.R || null, wall: P.env.wall }); E.setSTL(STLD);
        Object.assign(P.env, { shape: 'stl', W: STLD.W, D: STLD.D, H: STLD.H });
        ensureColors();
        const th = productThumb();
        if (th) { rec.thumb = th; rec.thumbV = 3; await projPut(rec); changed = true; } else if (rec.thumb) { rec.thumb = null; rec.thumbV = 3; await projPut(rec); changed = true; }
      } catch (er) { console.error(er); }
      finally { P = keep.P; STLRAW = keep.STLRAW; STLD = keep.STLD; E.setSTL(STLD); primCache = null; }
    }
    if (changed && !$('#home').hidden) renderHome();
  }

  let projT;
  function saveProjectSoon() {
    clearTimeout(projT);
    projT = setTimeout(() => (window.requestIdleCallback || (f => setTimeout(f, 0)))(() => {
      if (!hasContent() || UI.hold || UI.show) { saveProjectSoon(); return; }
      if (!P.id) P.id = 'p' + Date.now().toString(36);
      // the project picture is redrawn at most every 20 seconds (and always when leaving the project)
      let data; try { data = structuredClone(P); } catch (e) { data = JSON.parse(JSON.stringify(P)); }
      projPut({ id: P.id, name: P.name || '', updated: Date.now(), step: UI.stepNow || 0, thumb: UI.thumb || null, thumbV: 3, data }).catch(() => {});
      try { localStorage.setItem('tochen.current', P.id); } catch (e) {}
    }, { timeout: 4000 }), 2000);
  }
  function resetSession() {
    undo.length = 0; redo.length = 0; UI.sel = null; UI.multi = []; UI.hl = []; UI.hold = null; UI.thumb = null;
    UI.cam2d = freshCams(); ensureCam3d(true); primCache = null;
    const sk = $('#sketchField'); if (sk) sk._k = null;
    syncBriefFields(); renderMfg(); renderPartsAdd(); renderQuestions('done'); renderAll();
  }
  function newProject() {
    if (hasContent()) saveProjectNow();
    P = blank(); P.id = 'p' + Date.now().toString(36); clearSTL(); resetSession();
    showHome(false); UI.stepNow = 0; goStep(0);
  }
  function saveProjectNow() { clearTimeout(projT); if (!hasContent()) return Promise.resolve(); if (!P.id) P.id = 'p' + Date.now().toString(36); const th = snapThumb(); if (th) UI.thumb = th; return projPut({ id: P.id, name: P.name || '', updated: Date.now(), step: UI.stepNow || 0, thumb: UI.thumb || null, thumbV: 3, data: JSON.parse(JSON.stringify(P)) }).catch(() => {}); }
  async function openProject(id) {
    if (P.id !== id && hasContent()) await saveProjectNow();
    const rec = await projGet(id); if (!rec) { toast(T2('הפרויקט לא נמצא', 'Project not found')); return; }
    P = migrate(rec.data); P.id = rec.id; clearSTL(); restoreSTL(); resetSession(); UI.thumb = rec.thumb || null;
    showHome(false); UI.stepNow = null; goStep(Math.min(rec.step || 0, firstOpen()));
  }
  function showHome(on) {
    $('#home').hidden = !on; document.body.classList.toggle('athome', on);
    if (on) renderHome();
  }
  async function openHome() { await saveProjectNow(); showHome(true); }
  const ago = ts => { const d = new Date(ts); return d.toLocaleDateString(lang === 'he' ? 'he-IL' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + d.toLocaleTimeString(lang === 'he' ? 'he-IL' : 'en-GB', { hour: '2-digit', minute: '2-digit' }); };
  // a small poster for a project without a picture: palette blocks and cut shapes, always the same for the same project
  function posterSVG(seed) {
    let h = 7; for (const ch of String(seed)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const R = () => { h = (h * 1103515245 + 12345) >>> 0; return h / 4294967296; };
    const pal = ['#1f3a2b', '#6ba476', '#bccfe4', '#4677c4', '#e9a2b8', '#df6b3f', '#f09a74', '#efe8d8'];
    const pick = () => pal[Math.floor(R() * pal.length)];
    const a = pick(); let b = pick(); while (b === a) b = pick(); let c = pick(); while (c === a || c === b) c = pick(); let d = pick(); while (d === c || d === b) d = pick();
    const v = Math.floor(R() * 3);
    const shapes = [
      `<rect width="120" height="160" fill="${a}"/><rect x="120" width="120" height="160" fill="${b}"/><path d="M120 0a80 80 0 0 1 0 160z" fill="${c}"/><circle cx="60" cy="110" r="38" fill="${d}"/>`,
      `<rect width="240" height="160" fill="${a}"/><rect x="0" y="80" width="120" height="80" fill="${b}"/><path d="M120 160a60 60 0 0 1 120 0z" fill="${c}"/><path d="M0 80a60 60 0 0 1 120 0z" fill="${d}"/><circle cx="180" cy="50" r="30" fill="${b}"/>`,
      `<rect width="240" height="160" fill="${b}"/><path d="M0 0h110v100a55 55 0 0 1-110 0z" fill="${a}"/><circle cx="175" cy="80" r="52" fill="${c}"/><path d="M130 160a45 45 0 0 1 90 0z" fill="${d}"/>`
    ];
    return `<svg class="poster" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice">${shapes[v]}</svg>`;
  }
  async function renderHome() {
    $('#homeTitle').textContent = T2('הפרויקטים שלי', 'My projects');
    $('#homeSub').textContent = T2('כל פרויקט נשמר אוטומטית בדפדפן הזה. אפשר לחזור לכל פרויקט ולהמשיך מהשלב שבו עצרת.', 'Every project is saved automatically in this browser. Come back to any project and continue from where you stopped.');
    $('#homeAi').textContent = t('notice');
    let list = []; try { list = (await projAll()) || []; } catch (e) {}
    list.sort((x, y) => y.updated - x.updated);
    const g = $('#homeGrid');
    setTimeout(() => backfillThumbs(list), 50);
    // a 3D slider: the new-project card first, then the projects from the latest; the one in front stands out
    const cards = [`<div class="pcard new" data-i="0"><div class="pc-th"><span class="pc-plus">+</span></div><div class="pc-b"><b>${T2('פרויקט חדש', 'New project')}</b></div><div class="pc-acts"><button class="small primary" data-pnew>${T2('התחלה', 'Start')}</button></div></div>`].concat(list.map((p, k) => {
      const st = STEPS[Math.min(p.step || 0, STEPS.length - 1)], nParts = p.nParts || 0;
      return `<div class="pcard" data-i="${k + 1}" data-pid="${p.id}"><div class="pc-th">${p.thumb ? `<img src="${p.thumb}" alt="">` : `<span class="pc-none">${T2('עדיין אין מוצר', 'No product yet')}</span>`}</div>
        <div class="pc-b"><b>${esc(p.name || T2('פרויקט ללא שם', 'Untitled project'))}</b><small>${esc(ago(p.updated))}</small>
        <div class="pc-meta"><span class="pc-step">${T2('שלב', 'Step')} ${(p.step || 0) + 1}/5 · ${esc(lang === 'he' ? st.he : st.en)}</span>${nParts ? `<span>${nParts} ${T2('רכיבים', 'parts')}</span>` : ''}</div></div>
        <div class="pc-acts"><button class="small primary" data-popen="${p.id}">${T2('פתיחה', 'Open')}</button><button class="small ghost" data-pdup="${p.id}">${T2('שכפול', 'Duplicate')}</button><button class="small ghost danger" data-pdel="${p.id}">${T2('מחיקה', 'Delete')}</button></div>
        <div class="pc-ask" hidden><b>${T2('למחוק את הפרויקט?', 'Delete this project?')}</b><small>${T2('לא ניתן לשחזר אותו.', 'It cannot be restored.')}</small><div><button class="small danger-solid" data-pyes="${p.id}">${T2('מחיקה', 'Delete')}</button><button class="small ghost" data-pno>${T2('ביטול', 'Cancel')}</button></div></div></div>`;
    }));
    g.innerHTML = `<button class="ps-arrow prev" type="button" data-psl="-1" aria-label="${T2('הקודם', 'Previous')}"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><div class="ps-stage"><div class="ps-track">${cards.join('')}</div></div><button class="ps-arrow next" type="button" data-psl="1" aria-label="${T2('הבא', 'Next')}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="ps-dots">${cards.map((_, k) => `<i data-pdot="${k}"></i>`).join('')}</div>`;
    UI.slN = cards.length; UI.slI = Math.min(UI.slI != null && UI.slKeep ? UI.slI : (list.length ? 1 : 0), cards.length - 1); UI.slKeep = false;
    layoutSlider();
  }
  // each card's place in the 3D row: the front one big and flat, the others turned away, smaller and further back
  function layoutSlider() {
    const rtl = lang === 'he', W = Math.min(300, Math.max(220, innerWidth * 0.24));
    $$('#homeGrid .pcard').forEach(el => {
      const off = +el.dataset.i - UI.slI, ao = Math.abs(off), dir = rtl ? -1 : 1;
      const x = dir * Math.sign(off) * (ao ? W * 0.78 + (ao - 1) * W * 0.42 : 0);
      el.style.transform = `translate(-50%, -50%) translateX(${x}px) translateZ(${-ao * 150}px) rotateY(${-dir * Math.sign(off) * Math.min(ao, 2) * 24}deg) scale(${ao ? 0.86 : 1})`;
      el.style.zIndex = String(50 - ao); el.style.opacity = ao > 2 ? '0' : ao === 2 ? '.55' : '1'; el.style.pointerEvents = ao > 2 ? 'none' : '';
      el.classList.toggle('front', !ao); el.classList.toggle('side', !!ao);
    });
    $$('#homeGrid .ps-dots i').forEach((d, k) => d.classList.toggle('on', k === UI.slI));
    const pv = $('#homeGrid [data-psl="-1"]'), nx = $('#homeGrid [data-psl="1"]'); if (pv) pv.disabled = UI.slI <= 0; if (nx) nx.disabled = UI.slI >= UI.slN - 1;
  }
  function slideTo(i) { if (!UI.slN) return; UI.slI = Math.max(0, Math.min(UI.slN - 1, i)); layoutSlider(); }
  document.addEventListener('keydown', e => {
    if ($('#home').hidden || /input|textarea|select/i.test((document.activeElement || {}).tagName || '')) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); slideTo(UI.slI + ((e.key === 'ArrowLeft') === (lang === 'he') ? 1 : -1)); }
    if (e.key === 'Enter') { const f = $('#homeGrid .pcard.front'); if (f) { if (f.dataset.pid) zoomOpen(f.dataset.pid); else newProject(); } }
  });
  // opening: the front card grows to fill the screen, then the work screen fades in
  function zoomOpen(id) {
    const card = $(`#homeGrid .pcard[data-pid="${id}"]`);
    if (!card || matchMedia('(prefers-reduced-motion: reduce)').matches) { openProject(id); return; }
    const r = card.getBoundingClientRect(), fx = document.createElement('div'); fx.className = 'zoomfx';
    const th = card.querySelector('.pc-th'); fx.innerHTML = th ? th.innerHTML : '';
    Object.assign(fx.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    document.body.appendChild(fx); $('#home').classList.add('leaving');
    requestAnimationFrame(() => requestAnimationFrame(() => { fx.classList.add('grow'); }));
    setTimeout(async () => { await openProject(id); $('#home').classList.remove('leaving'); document.body.classList.add('arriving'); fx.classList.add('fade'); setTimeout(() => { fx.remove(); document.body.classList.remove('arriving'); }, 520); }, 560);
  }
  document.addEventListener('click', async e => {
    const sl = e.target.closest('[data-psl]'); if (sl) { slideTo(UI.slI + (+sl.dataset.psl)); return; }
    const dt = e.target.closest('[data-pdot]'); if (dt) { slideTo(+dt.dataset.pdot); return; }
    const sc = e.target.closest('#homeGrid .pcard.side'); if (sc) { slideTo(+sc.dataset.i); return; }
    if (e.target.closest('#homeGrid .pcard.front.new')) { newProject(); return; }
    if (e.target.closest('[data-pnew]') || e.target.closest('#homeNew')) { newProject(); return; }
    if (e.target.closest('.cbox')) return;
    const del = e.target.closest('[data-pdel]'); if (del) { const card = del.closest('.pcard'); card.classList.add('asking'); card.querySelector('.pc-ask').hidden = false; return; }
    if (e.target.closest('[data-pno]')) { const card = e.target.closest('.pcard'); card.classList.remove('asking'); card.querySelector('.pc-ask').hidden = true; return; }
    const yes = e.target.closest('[data-pyes]');
    if (yes) {
      const id = yes.dataset.pyes, card = yes.closest('.pcard');
      card.style.transition = 'opacity .18s, transform .18s'; card.style.opacity = '0'; card.style.transform = 'scale(.96)';
      setTimeout(() => { UI.slKeep = true; renderHome(); }, 200);
      if (P.id === id) { clearTimeout(projT); P = blank(); clearSTL(); try { localStorage.removeItem('tochen.project.v2'); } catch (er) {} }
      projDel(id).catch(() => {});
      toast(T2('הפרויקט נמחק', 'Project deleted'), 1600);
      return;
    }
    if (e.target.closest('.pcard.asking')) return;
    const dup = e.target.closest('[data-pdup]'); if (dup) { e.stopPropagation(); const r = await projGet(dup.dataset.pdup); if (r) { const c = JSON.parse(JSON.stringify(r)); c.id = 'p' + Date.now().toString(36); c.name = (r.name || T2('פרויקט', 'Project')) + T2(' (עותק)', ' (copy)'); c.data.name = c.name; c.data.id = c.id; c.updated = Date.now(); await projPut(c); renderHome(); } return; }
    const op = e.target.closest('[data-popen]'); if (op) { zoomOpen(op.dataset.popen); return; }
    const fc = e.target.closest('#homeGrid .pcard.front[data-pid]'); if (fc && !e.target.closest('.pc-acts')) zoomOpen(fc.dataset.pid);
  });
  addEventListener('resize', () => { if (!$('#home').hidden) layoutSlider(); });
  // a wheel or a swipe moves the slider too
  (function () { let acc = 0, t0 = 0, sx = null;
    document.addEventListener('wheel', e => { if ($('#home').hidden || !e.target.closest('#homeGrid')) return; e.preventDefault(); const now = performance.now(); if (now - t0 > 300) acc = 0; t0 = now; acc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX * (lang === 'he' ? -1 : 1) : e.deltaY; if (Math.abs(acc) > 60) { slideTo(UI.slI + Math.sign(acc)); acc = 0; } }, { passive: false });
    document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && e.target.closest('#homeGrid')) sx = e.clientX; });
    document.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) slideTo(UI.slI + (dx < 0 === (lang === 'he') ? -1 : 1)); });
  })();
  $('#btnHome').onclick = () => openHome();
  $('#brandLogo').style.cursor = 'pointer'; $('#brandLogo').title = T2('הפרויקטים שלי', 'My projects');
  $('#brandLogo').onclick = () => { if (!$('#home').hidden) return; openHome(); };

  /* ── a product without a 3D file: a sketch plus its sizes → a simple model in the sketch's shape ── */
  function renderSketchProd() {
    const host = $('#sketchProd'); if (!host) return;
    if (P.stl && !P.stl.fromSketch) { host.innerHTML = ''; host._k = null; return; }
    const has = !!(P.sketch && P.sketch.src && P.sketch.brief), sk = P.skDims || {}, key = lang + (has ? P.sketch.src.length : 0) + JSON.stringify(sk) + (P.stl ? 1 : 0) + (UI.skBusy ? 1 : 0);
    if (host._k === key && !host.contains(document.activeElement)) return; if (host.contains(document.activeElement)) return; host._k = key;
    const open = UI.skOpen || (P.stl && P.stl.fromSketch);
    host.innerHTML = `<details class="skprod" ${open ? 'open' : ''}><summary>${T2('אין קובץ תלת-ממד? להתחיל מסקיצה ומידות', 'No 3D file? Start from a sketch and sizes')}</summary>
      <small>${T2('הכלי בונה מהסקיצה נפח פשוט בצורת המוצר ובמידות שהוזנו, ועליו מסדרים את הרכיבים. אפשר להחליף אותו בקובץ STL בכל שלב.', 'The tool builds a simple volume in the product\'s shape and at the sizes given, and the parts are laid out in it. It can be replaced by an STL file at any stage.')}</small>
      <div class="sketchbox">${has ? `<img src="${P.sketch.src}" alt="">` : ''}<label class="drop small" style="flex:1"><input type="file" id="skIn" accept="image/*" hidden><span class="drop-txt">${has ? T2('החלפת הסקיצה', 'Replace the sketch') : T2('העלאת סקיצה של המוצר *', 'Upload a sketch of the product *')}</span></label></div>
      <div class="skdims"><label>${T2('אורך (X)', 'Length (X)')}<input type="number" id="skW" min="5" step="1" value="${sk.W || ''}" placeholder="mm"></label><label>${T2('עומק (Y)', 'Depth (Y)')}<input type="number" id="skD" min="5" step="1" value="${sk.D || ''}" placeholder="mm"></label><label>${T2('גובה (Z)', 'Height (Z)')}<input type="number" id="skH" min="5" step="1" value="${sk.H || ''}" placeholder="mm"></label></div>
      <small class="hint">${T2('המידות החיצוניות של המוצר במ״מ - נדרשות כדי שהמודל יהיה בגודל אמיתי.', 'The product\'s outer sizes in mm - needed so the model is true to size.')}</small>
      <button class="primary wide" id="skGo" ${UI.skBusy ? 'disabled' : ''}>${UI.skBusy ? `<span class="spinner"></span> ${T2('בונה מודל מהסקיצה…', 'Building the model…')}` : P.stl && P.stl.fromSketch ? T2('בנייה מחדש מהסקיצה', 'Rebuild from the sketch') : T2('בניית מודל מהסקיצה', 'Build a model from the sketch')}</button></details>`;
    const d = $('.skprod', host); d.ontoggle = () => { UI.skOpen = d.open; };
    $('#skIn').onchange = e => readImage(e.target.files[0], true);
    ['skW', 'skD', 'skH'].forEach(id => $('#' + id).onchange = () => { P.skDims = { W: +$('#skW').value || null, D: +$('#skD').value || null, H: +$('#skH').value || null }; save(); });
    $('#skGo').onclick = () => buildFromSketch();
  }
  // a fall-back shape by product type, when the sketch cannot be read here
  function templatePrims(fam, W, D, H) {
    if (fam === 'hairdryer') { const r = Math.min(D, H * 0.5) / 2, hw = Math.min(W * 0.24, D * 1.1); return [{ t: 'cyl', axis: 'x', x: 0, y: D / 2, z: H - r, r, len: W }, { t: 'box', x: W * 0.6 - hw / 2, y: (D - Math.min(D, hw * 0.85)) / 2, z: 0, w: hw, d: Math.min(D, hw * 0.85), h: H - r }]; }
    if (fam === 'drill') { const r = Math.min(D, H * 0.4) / 2, hw = W * 0.3; return [{ t: 'cyl', axis: 'x', x: 0, y: D / 2, z: H - r, r, len: W }, { t: 'box', x: W * 0.55, y: D * 0.1, z: H * 0.15, w: hw, d: D * 0.8, h: H * 0.7 }, { t: 'box', x: W * 0.4, y: 0, z: 0, w: W * 0.55, d: D, h: H * 0.18 }]; }
    return [{ t: 'box', x: 0, y: 0, z: 0, w: W, d: D, h: H }];
  }
  async function buildFromSketch() {
    const W = +$('#skW').value, D = +$('#skD').value, H = +$('#skH').value;
    const has = !!(P.sketch && P.sketch.src && P.sketch.brief);
    if (!has) { toast(T2('יש להעלות סקיצה של המוצר', 'Upload a sketch of the product'), 2600); return; }
    if (!(W > 4 && D > 4 && H > 4)) { toast(T2('יש להזין את שלוש המידות החיצוניות של המוצר (במ״מ)', 'Enter the three outer sizes of the product (mm)'), 3000); return; }
    P.skDims = { W, D, H };
    const desc = ($('#fDesc') && $('#fDesc').value) || P.desc || '', fam = KB.guessFamily(desc);
    UI.skBusy = true; renderSketchProd();
    let prims = null;
    try {
      const sample = await getSample();
      if (sample) {
        const prompt = `From the product sketch (image) and its description, build a SIMPLIFIED but true-to-shape 3D envelope of the product's outer body, for laying out parts inside it.
Description: """${desc}"""
Outer bounding box (mm): length W=${W} along x, depth D=${D} along y, height H=${H} along z (z is up, the product stands as in the sketch).
Return JSON only: {"prims": [ {"t":"box","x":mm,"y":mm,"z":mm,"w":mm,"d":mm,"h":mm} or {"t":"cyl","axis":"x"|"y"|"z","x":mm,"y":mm,"z":mm,"r":mm,"len":mm} ]}
Rules: origin at the min corner of the box; for a cylinder x/y/z is the centre of its start cap and it extends +len along its axis. The union of the prims reproduces the main volumes seen in the sketch (e.g. a hair dryer = a horizontal cylinder for the head + a box for the handle below it; a lamp = a base + a column + a head). At most 8 prims, all inside the W×D×H box, overlapping where they join, together touching all six sides of the box.`;
        const v = await sample.json(prompt, { images: [P.sketch.src], modelTier: 'default' });
        if (v && Array.isArray(v.prims) && v.prims.length) prims = v.prims;
      }
    } catch (e) { console.error(e); }
    if (!prims) prims = templatePrims(fam, W, D, H);
    let tris = null;
    try { tris = KB.buildShape({ w: W, d: D, h: H, prims }); } catch (e) { tris = null; }
    if (!tris || !tris.length) tris = KB.buildShape({ w: W, d: D, h: H, prims: templatePrims(fam, W, D, H) });
    pushUndo();
    STLRAW = tris;
    const bin = STL.stlBinary(tris, 'product');
    P.stl = { name: T2('מודל מסקיצה', 'Model from sketch'), unit: 'mm', rx: 0, ry: 0, rz: 0, fit: 1, fromSketch: true, b64: b64FromBuf(bin) };
    if (!P.name) P.name = T2('מוצר מסקיצה', 'Product from sketch');
    P.flow.autoDone = false;
    UI.skBusy = false;
    applySTL();
    logEvent('sketch', T2('המודל נבנה מסקיצה ומידות', 'The model was built from a sketch and sizes'));
    toast(T2('נבנה מודל פשוט מהסקיצה - אפשר להחליף אותו בקובץ STL בכל שלב', 'A simple model was built from the sketch - it can be replaced by an STL at any stage'), 3500);
    renderSketchProd();
  }
  /* ───────── render all ───────── */
  function renderAll(light) {
    ensureColors();
    if (document.body.classList.contains('wiz') && LAYOUT.p.part && LAYOUT.p.part.open && !UI.sel) { LAYOUT.p.part.open = false; layoutAll(); }
    analysis = E.analyze(P);
    renderViews(); renderTray(); renderFeedback(); renderBOM(); renderPartPanel(); renderStatus(); renderRail(); renderCompList(); renderEditBar(); renderSketchField(); renderSketchProd(); renderXParts(); renderGate(); renderStepbar(); renderArrangeBox(); renderRecBox(); renderProfile(); renderChat();
    if (!light) { renderProductPanel(); renderShellControls(); } else renderShellResults();
    save();
  }

  // the opening: the logo builds itself (the two faces with the words swing in, the pink top lands on them),
  // follows the mouse a little, then shrinks into the top-left corner and reveals My projects
  function runSplash() {
    const sp = $('#splash'); if (!sp) return;
    const fly = $('.sp-fly', sp), tilt = $('.sp-tilt', sp), target = $('#brandLogo');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { sp.remove(); document.body.classList.remove('splashing'); return; }
    let done = false;
    sp.classList.add('go');
    const onMove = e => { const r = sp.getBoundingClientRect(), x = (e.clientX - r.width / 2) / r.width, y = (e.clientY - r.height / 2) / r.height; tilt.style.setProperty('--ry', (x * 22).toFixed(2) + 'deg'); tilt.style.setProperty('--rx', (-y * 16).toFixed(2) + 'deg'); };
    sp.addEventListener('pointermove', onMove);
    const finish = () => {
      if (done) return; done = true; sp.removeEventListener('pointermove', onMove);
      sp.classList.add('built'); tilt.style.setProperty('--rx', '0deg'); tilt.style.setProperty('--ry', '0deg');
      const a = fly.getBoundingClientRect(), b = target.getBoundingClientRect();
      const s = b.width / a.width, dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2);
      requestAnimationFrame(() => { fly.style.transform = `translate(${dx}px, ${dy}px) scale(${s})`; sp.classList.add('leave'); });
      setTimeout(() => { document.body.classList.remove('splashing'); }, 700);
      setTimeout(() => sp.remove(), 1000);
    };
    let tm = setTimeout(finish, 2600);
    sp.addEventListener('click', () => { if (done) return; sp.classList.remove('go'); void sp.offsetWidth; sp.classList.add('go'); clearTimeout(tm); tm = setTimeout(finish, 2600); });
  }
  /* ───────── boot ───────── */
  document.body.classList.add('wiz', 'splashing');
  loadSaved();
  // the tool opens empty: a project that is only the old built-in example is not the user's work
  if (P.example || ['מנורת שולחן חכמה', 'Smart desk lamp'].includes(P.name) && /^(מנורת שולחן חכמה בצורת גליל|A cylindrical smart desk lamp)/.test(P.desc || '')) { P = blank(); try { localStorage.removeItem('tochen.project.v2'); } catch (e) {} }
  restoreSTL();
  renderMfg(); renderPartsAdd(); renderChat(); renderStepbar();
  setTimeout(async () => {
    if (!(P.chat || []).length) post(T2('לשאלות ולהערות במהלך העבודה - ניתן לכתוב כאן בכל שלב.', 'For questions and notes during the work - you can write here at any step.'), 'info');
    // a project from the earlier single-project storage joins the list
    if (hasContent()) { if (!P.id) P.id = 'p' + Date.now().toString(36); let ex = null; try { ex = await projGet(P.id); } catch (e) {} if (!ex) await saveProjectNow(); }
    // the projects themselves are opened from the list (with their files); the work screen starts empty
    clearTimeout(projT); P = blank(); clearSTL(); restoreSTL(); resetSession();
    showHome(true);
    runSplash();
  }, 400);
  loadLayout();
  ensureCam3d(true);
  syncBriefFields();
  $$('#viewSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === UI.view));
  applyLang();
  renderProductPanel();
  renderQuestions('done');
  fetch('api/health').then(r => r.ok ? r.json() : null).then(j => { UI.aiAvail = !!(j && j.ai); }).catch(() => { UI.aiAvail = false; });
  window.__tochen = { P: () => P, UI, E, getShell, renderAll: () => renderAll(), zones: () => productZones(), drawNow: () => renderViewsNow(), usable: (x, y, z) => usableAt(x, y, z), stld: () => STLD, applyBase: n => applyBase(n), wall: c => wallInfo(c), sev: () => sevMap(), tell: ids => tellNotes(ids), post: (t, k, x) => post(t, k, x) };
})();
