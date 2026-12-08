/* Tochen - what the tool knows about parts and products.
   Every rule carries its reason, in plain words, so the tool can teach and not only decide.
   Values are common engineering practice for small consumer products; where a number comes from a
   specific kind of source it says so. They are starting points: the user can switch a rule off or edit it. */
(function (g) {
  const T = (he, en) => ({ he, en });

  /* ── part types ──
     heat: how much heat it makes (0 none … 3 a lot) · sens: how much heat hurts it (0 … 3)
     wall: must touch the outer wall (the user reaches it, or it reaches the world) · mass: g per cm³ (rough)
     emi: makes electrical noise · rf: a radio that needs clear space */
  const KINDS = {
    pcb:      { he: 'כרטיס אלקטרוני (PCB)', en: 'Circuit board (PCB)', heat: 1, sens: 2, mass: 1.6, cat: 'control' },
    batcyl:   { he: 'סוללה גלילית', en: 'Cylindrical cell', heat: 1, sens: 3, mass: 2.6, cat: 'power' },
    pouch:    { he: 'סוללה שטוחה (פאוץ׳)', en: 'Flat (pouch) battery', heat: 1, sens: 3, mass: 2.2, cat: 'power' },
    motor:    { he: 'מנוע', en: 'Motor', heat: 2, sens: 1, mass: 3.2, emi: 1, cat: 'motion' },
    heater:   { he: 'גוף חימום', en: 'Heating element', heat: 3, sens: 0, mass: 1.2, cat: 'power' },
    fan:      { he: 'מאוורר', en: 'Fan', heat: 0, sens: 1, mass: 0.5, wall: 'soft', cat: 'thermal' },
    display:  { he: 'מסך', en: 'Display', heat: 0, sens: 2, mass: 1.8, wall: 'hard', cat: 'display' },
    button:   { he: 'כפתור', en: 'Button', heat: 0, sens: 1, mass: 1.0, wall: 'hard', cat: 'input' },
    switch:   { he: 'מתג', en: 'Switch', heat: 0, sens: 1, mass: 1.0, wall: 'hard', cat: 'input' },
    port:     { he: 'שקע / מחבר', en: 'Socket / connector', heat: 0, sens: 1, mass: 1.5, wall: 'hard', cat: 'conn' },
    usbc:     { he: 'שקע USB-C / טעינה', en: 'USB-C / charging socket', heat: 1, sens: 1, mass: 1.5, wall: 'hard', cat: 'conn' },
    cable:    { he: 'כניסת כבל', en: 'Cable entry', heat: 0, sens: 0, mass: 1.0, wall: 'hard', cat: 'conn' },
    speaker:  { he: 'רמקול', en: 'Speaker', heat: 0, sens: 1, mass: 1.5, wall: 'soft', cat: 'audio' },
    mic:      { he: 'מיקרופון', en: 'Microphone', heat: 0, sens: 1, mass: 1.0, wall: 'soft', cat: 'audio' },
    led:      { he: 'נורית / תאורה', en: 'LED / light', heat: 1, sens: 1, mass: 1.0, wall: 'soft', cat: 'display' },
    wireless: { he: 'מודול אלחוטי (Bluetooth/Wi-Fi)', en: 'Wireless module (Bluetooth/Wi-Fi)', heat: 1, sens: 1, mass: 1.4, rf: 1, cat: 'control' },
    sensor:   { he: 'חיישן', en: 'Sensor', heat: 0, sens: 2, mass: 1.2, cat: 'sensor' },
    other:    { he: 'אחר', en: 'Other', heat: 0, sens: 1, mass: 1.2, cat: 'custom' }
  };
  const WALL_WHY = {
    display: T('נראה מבחוץ - מאחורי חלון בדופן.', 'Seen from outside - behind a window in the wall.'),
    button: T('נלחץ מבחוץ - צמוד לדופן.', 'Pressed from outside - against the wall.'),
    switch: T('מופעל מבחוץ - צמוד לדופן.', 'Worked from outside - against the wall.'),
    port: T('כבל מתחבר מבחוץ - פתח בדופן.', 'A cable plugs in from outside - an opening in the wall.'),
    usbc: T('התקע מתחבר מבחוץ - פתח בדופן.', 'The plug goes in from outside - an opening in the wall.'),
    cable: T('הכבל יוצא דרך הדופן.', 'The cable exits through the wall.'),
    fan: T('שואב אוויר מבחוץ - מול פתחי אוורור.', 'Draws outside air - facing vents.'),
    speaker: T('הקול יוצא - צמוד לרשת בדופן.', 'Sound gets out - against a grille in the wall.'),
    mic: T('צריך פתח קול קטן בדופן.', 'Needs a small sound port in the wall.'),
    led: T('האור יוצא - צמוד לדופן.', 'The light gets out - against the wall.')
  };

  /* ── rules between parts, by type ── (mm = least clear gap between the two bodies) */
  const PAIR = [
    { a: 'heater', b: 'motor', mm: 15, hard: true, why: T('חום מקצר את חיי המנוע.', 'Heat shortens the motor\'s life.') },
    { a: 'heater', b: 'batcyl', mm: 25, hard: true, why: T('סוללת ליתיום רגישה לחום.', 'Lithium cells are heat-sensitive.') },
    { a: 'heater', b: 'pouch', mm: 25, hard: true, why: T('סוללת ליתיום רגישה לחום.', 'Lithium cells are heat-sensitive.') },
    { a: 'heater', b: 'pcb', mm: 15, hard: true, why: T('חום פוגע ברכיבי הכרטיס.', 'Heat damages the board\'s components.') },
    { a: 'heater', b: 'display', mm: 15, hard: true, why: T('חום פוגע במסך.', 'Heat damages the display.') },
    { a: 'heater', b: 'wireless', mm: 15, hard: true, why: T('חום משבש את המודול האלחוטי.', 'Heat upsets the radio module.') },
    { a: 'heater', b: 'sensor', mm: 12, hard: false, why: T('ליד חום החיישן מודד את המוצר עצמו.', 'Near heat, the sensor reads the product itself.') },
    { a: 'heater', b: 'speaker', mm: 12, hard: false, why: T('חום מייבש את הרמקול.', 'Heat dries out the speaker.') },
    { a: 'heater', b: 'mic', mm: 12, hard: false, why: T('חום פוגע במיקרופון.', 'Heat harms the microphone.') },
    { a: 'heater', b: 'button', mm: 10, hard: false, why: T('כפתור שנוגעים בו לא צריך להתחמם.', 'A button you touch should stay cool.') },
    { a: 'motor', b: 'wireless', mm: 10, hard: false, why: T('רעש חשמלי מהמנוע מפריע לקליטה.', 'Motor noise disturbs reception.') },
    { a: 'motor', b: 'mic', mm: 15, hard: false, why: T('רעש המנוע ייכנס להקלטה.', 'Motor noise gets into the recording.') },
    { a: 'motor', b: 'sensor', mm: 8, hard: false, why: T('רעידות המנוע משבשות חיישנים.', 'Motor vibration upsets sensors.') },
    { a: 'motor', b: 'batcyl', mm: 3, hard: false, why: T('מרווח קטן שומר על הסוללה מחום המנוע.', 'A small gap keeps motor heat off the cell.') },
    { a: 'motor', b: 'pouch', mm: 3, hard: false, why: T('מרווח קטן שומר על הסוללה מחום המנוע.', 'A small gap keeps motor heat off the battery.') },
    { a: 'speaker', b: 'mic', mm: 20, hard: false, why: T('מיקרופון ליד רמקול יוצר הד.', 'A mic near a speaker causes echo.') },
    { a: 'wireless', b: 'batcyl', mm: 5, hard: false, why: T('מתכת הסוללה מקצרת את טווח האנטנה.', 'The battery\'s metal cuts antenna range.') },
    { a: 'wireless', b: 'pouch', mm: 5, hard: false, why: T('מתכת הסוללה מקצרת את טווח האנטנה.', 'The battery\'s metal cuts antenna range.') },
    { a: 'speaker', b: 'sensor', mm: 10, hard: false, why: T('מגנט הרמקול משבש חיישנים.', 'The speaker magnet upsets sensors.') }
  ];
  const WALLGAP = [
    { a: 'heater', mm: 8, hard: true, why: T('הפלסטיק מתרכך ליד גוף החימום.', 'The plastic softens near the heater.') }
  ];

  /* ── product families: what kind of thing this is, and what it asks of the layout ── */
  const FAMILIES = {
    hairdryer: { he: 'מייבש שיער', en: 'Hair dryer', kw: ['מייבש', 'פן', 'hair dryer', 'blow dryer', 'hairdryer', 'פן לשיער', 'מפזר אוויר חם'], use: 'handheld',
      cg: 'grip', cgWhy: T('מעל הידית - כך המייבש לא מכביד על פרק היד.', 'Over the handle - so the dryer does not strain the wrist.'),
      needs: [
        T('האוויר זורם בקו ישר: מאוורר ← מנוע ← גוף חימום ← יציאה.', 'Air flows in a straight line: fan → motor → heater → outlet.'),
        T('המנוע והמאוורר מעל הידית, לאיזון ביד.', 'Motor and fan above the handle, for balance in the hand.'),
        T('גוף החימום בחזית, רחוק מהמנוע ומהדפנות.', 'The heater at the front, away from the motor and the walls.'),
        T('מתגים בחזית הידית, כבל בתחתיתה.', 'Switches on the front of the handle, the cable at its bottom.')
      ],
      expect: ['motor', 'fan', 'heater', 'switch', 'button', 'pcb', 'cable'], extra: [{ type: 'order', a: 'fan', b: 'heater', why: T('המאוורר דוחף אוויר קר אל גוף החימום, לא להפך.', 'The fan pushes cool air into the heater, not the other way.') }, { type: 'order', a: 'motor', b: 'heater', why: T('המנוע יושב באוויר הקר, לפני גוף החימום.', 'The motor sits in the cool air, before the heater.') }] },
    mouse: { he: 'עכבר מחשב', en: 'Computer mouse', kw: ['עכבר', 'mouse'], use: 'handheld',
      cg: 'low', cgWhy: T('העכבר מחליק על השולחן: מרכז כובד נמוך ובמרכז = יציב ולא מתהפך כשמרימים אותו.', 'A mouse glides on the desk: a low, central centre of gravity keeps it steady when lifted.'),
      needs: [T('כרטיס שטוח על הרצפה, החיישן האופטי בתחתית בערך באמצע.', 'A flat board on the floor, the optical sensor at the bottom, roughly central.'), T('מתגי הלחיצה מתחת לקצה הקדמי של המכסה.', 'Click switches under the front edge of the cover.'), T('כבל או מקלט בחזית; בעכבר אלחוטי - סוללה נגישה מלמטה.', 'Cable or receiver at the front; in a wireless mouse, a battery reached from below.')],
      expect: ['pcb', 'sensor', 'switch', 'button'] },
    remote: { he: 'שלט רחוק', en: 'Remote control', kw: ['שלט', 'remote'], use: 'handheld',
      cg: 'low', cgWhy: T('השלט נח ביד ועל שולחן; הסוללות הן החלק הכבד - נמוך ובאמצע.', 'The remote rests in the hand and on a table; the batteries are the heavy part - low and central.'),
      needs: [T('הכרטיס מתחת לכפתורים.', 'The board under the buttons.'), T('סוללות מאחור/למטה עם דלת.', 'Batteries at the back/bottom with a door.'), T('נורית IR בדופן הקדמית.', 'IR LED at the front wall.')],
      expect: ['pcb', 'batcyl', 'button', 'led'] },
    drill: { he: 'מקדחה / כלי עבודה', en: 'Drill / power tool', kw: ['מקדחה', 'מברגה', 'drill', 'driver', 'power tool'], use: 'handheld',
      cg: 'grip', cgWhy: T('הסוללה בבסיס הידית מאזנת את המנוע שבקנה - המשקל נופל על כף היד.', 'The battery at the base of the handle balances the motor in the barrel - the weight falls into the palm.'),
      needs: [T('המנוע לאורך הקנה, פתחי אוורור סביבו.', 'Motor along the barrel, vents around it.'), T('הדק (מתג) בחזית הידית.', 'Trigger switch at the front of the handle.'), T('סוללה בבסיס הידית.', 'Battery at the base of the handle.')],
      expect: ['motor', 'switch', 'batcyl', 'pcb'] },
    speaker: { he: 'רמקול נייד', en: 'Portable speaker', kw: ['רמקול', 'speaker', 'boombox'], use: 'desk', base: true,
      cg: 'low', cgWhy: T('רמקול שעומד על שולחן צריך מרכז כובד נמוך - הסוללות, החלק הכבד, בתחתית, והוא לא רועד ולא נופל.', 'A speaker standing on a table needs a low centre of gravity - the batteries, its heaviest part, at the bottom, so it does not shake or tip.'),
      needs: [T('הדרייבר בחלק העליון ופניו כלפי מעלה - הצליל מתפזר לכל הכיוונים.', 'The driver at the top, facing up - the sound spreads in every direction.'), T('הכרטיס באמצע הגובה, מעל הסוללות.', 'The board at mid-height, above the batteries.'), T('שקע ה-USB-C על הכרטיס, צמוד לדופן שממנה מתחבר הכבל.', 'The USB-C socket on the board, against the wall the cable plugs in through.'), T('הסוללות שוכבות בתחתית - מרכז כובד נמוך ויציב.', 'The batteries lie at the bottom - a low, steady centre of gravity.')],
      expect: ['speaker', 'pcb', 'batcyl', 'usbc'] },
    kettle: { he: 'קומקום / מכשיר חימום', en: 'Kettle / heating appliance', kw: ['קומקום', 'kettle', 'מחמם', 'heater', 'טוסטר', 'toaster'], use: 'desk',
      cg: 'low', cgWhy: T('מכשיר חם צריך לעמוד יציב - כבד למטה.', 'A hot appliance must stand steady - heavy part low.'),
      needs: [T('גוף החימום בבסיס.', 'The element in the base.'), T('האלקטרוניקה והמתג רחוקים מהחום ומבודדים ממנו.', 'Electronics and switch far from and shielded from the heat.')],
      expect: ['heater', 'switch', 'pcb', 'cable'] },
    diffuser: { he: 'מפזר ריח / אדים', en: 'Aroma / mist diffuser', kw: ['מפזר', 'ארומה', 'אדים', 'diffuser', 'humidifier', 'aroma'], use: 'desk',
      cg: 'low', cgWhy: T('יש בו מים - חייב לעמוד יציב כדי לא להישפך.', 'It holds water - it must stand steady so it does not spill.'),
      needs: [T('האלקטרוניקה מתחת או בצד של מיכל המים ומופרדת ממנו (אטימות).', 'Electronics below or beside the water tank and sealed off from it.'), T('המאוורר דוחף אוויר אל פתח האדים.', 'The fan pushes air to the mist outlet.'), T('תאורה (LED) מתחת למיכל או סביבו.', 'Light (LED) under or around the tank.')],
      expect: ['pcb', 'fan', 'led', 'button', 'usbc'] },
    lamp: { he: 'מנורה / גוף תאורה', en: 'Lamp / light', kw: ['מנורה', 'פנס', 'תאורה', 'lamp', 'light', 'torch', 'flashlight'], use: 'desk',
      cg: 'low', cgWhy: T('מנורה עומדת צריכה בסיס כבד.', 'A standing lamp needs a heavy base.'),
      needs: [T('ה-LED צמוד לדופן/עדשה ומחובר לפיזור חום.', 'The LED against the wall/lens and tied to a heat spreader.'), T('הדרייבר (כרטיס) רחוק מה-LED החם.', 'The driver board away from the hot LED.')],
      expect: ['led', 'pcb', 'button', 'usbc'] },
    toothbrush: { he: 'מברשת שיניים חשמלית', en: 'Electric toothbrush', kw: ['מברשת', 'toothbrush'], use: 'handheld',
      cg: 'grip', cgWhy: T('המשקל צריך להיות בידית, לא בראש.', 'The weight belongs in the handle, not the head.'),
      needs: [T('המנוע קרוב לראש, הסוללה בידית.', 'Motor near the head, battery in the handle.'), T('אטימות למים; טעינה אלחוטית (סליל) בתחתית.', 'Waterproof; wireless charging coil at the bottom.')],
      expect: ['motor', 'batcyl', 'pcb', 'button'] },
    wearable: { he: 'מוצר לביש', en: 'Wearable', kw: ['שעון', 'צמיד', 'לביש', 'watch', 'band', 'wearable'], use: 'wearable',
      cg: 'low', cgWhy: T('קרוב לגוף ושטוח - כבד בצד שנוגע בעור.', 'Close to the body and flat - heavy side toward the skin.'),
      needs: [T('סוללה שטוחה מתחת לכרטיס.', 'Flat battery under the board.'), T('חיישנים בדופן התחתונה שנוגעת בעור.', 'Sensors at the bottom wall, against the skin.')],
      expect: ['pouch', 'pcb', 'display', 'sensor'] },
    generic: { he: 'מוצר כללי', en: 'General product', kw: [], use: 'desk', cg: 'low', cgWhy: T('מרכז כובד נמוך ומרכזי - המוצר יציב.', 'A low, central centre of gravity keeps the product steady.'), needs: [], expect: [] }
  };

  const PLANS = {
    // a portable speaker standing on a table: batteries low, the board above them, the charging socket on the board at the
    // wall the cable enters, the driver at the top facing up
    speaker: {
      batcyl: { zone: 'main', t: 0.5, push: 'down', orient: 'lying', seq: 1, why: T('בתחתית, שוכבות - החלק הכבד נמוך, והרמקול יציב על השולחן.', 'At the bottom, lying down - the heaviest part low, so the speaker stands steady on the table.') },
      pouch: { zone: 'main', t: 0.5, push: 'down', orient: 'flat', seq: 1, why: T('בתחתית, שטוחה - החלק הכבד נמוך, והרמקול יציב על השולחן.', 'At the bottom, flat - the heaviest part low, so the speaker stands steady on the table.') },
      pcb: { zone: 'main', t: 0.5, push: 'front', above: ['batcyl', 'pouch'], orient: 'flat', seq: 2, why: T('באמצע הגובה, מעל הסוללות, קרוב לפאת הטעינה - חיווט קצר לכל הרכיבים, והשקע שעליו מגיע לדופן.', 'At mid-height above the batteries, near the charging face - short wiring to every part, and the socket on it reaches the wall.') },
      usbc: { zone: 'main', t: 0.5, push: 'front', on: 'pcb', orient: 'toWall', seq: 3, why: T('על הכרטיס, בקצה שמול פאת הטעינה וצמוד לדופן - הכבל נכנס ישר אל השקע.', 'On the board, at the edge facing the charging face and against the wall - the cable goes straight into the socket.') },
      port: { zone: 'main', t: 0.5, push: 'front', on: 'pcb', orient: 'toWall', seq: 3, why: T('על הכרטיס, צמוד לדופן שממנה מתחבר הכבל.', 'On the board, against the wall the cable plugs in through.') },
      speaker: { zone: 'main', t: 0.5, push: 'up', orient: 'faceUp', seq: 4, why: T('בחלק העליון, הפנים כלפי מעלה - הצליל מתפזר לכל הכיוונים, ויש לו נפח אוויר מתחתיו.', 'At the top, facing up - the sound spreads in every direction, with an air volume below it.') }
    },
    hairdryer: {
      fan: { zone: 'main', t: 0.1, dyn: 'fan', orient: 'axis', why: T('בגב הראש, ליד פתחי הכניסה - שואב אוויר ודוחף אותו קדימה.', 'At the back of the head, by the inlet - it draws air in and pushes it forward.') },
      motor: { zone: 'main', t: 0.27, dyn: 'motor', orient: 'axis', why: T('מעל הידית - החלק הכבד, כך שהמייבש מאוזן ביד.', 'Above the handle - the heaviest part, so the dryer balances in the hand.') },
      heater: { zone: 'main', t: 0.66, dyn: 'heater', orient: 'axis', why: T('בחזית הראש - האוויר מתחמם רגע לפני היציאה, רחוק מהמנוע.', 'At the front of the head - air heats just before it leaves, away from the motor.') },
      switch: { zone: 'handle', t: 0.25, push: 'front', why: T('בחזית הידית - בהישג האגודל.', 'On the front of the handle - under the thumb.') },
      button: { zone: 'handle', t: 0.3, push: 'front', why: T('בחזית הידית - בהישג האגודל.', 'On the front of the handle - under the thumb.') },
      pcb: { zone: 'handle', t: 0.5, orient: 'handle', why: T('בתוך הידית - רחוק מהחום וקרוב למתגים.', 'Inside the handle - away from the heat, close to the switches.') },
      cable: { zone: 'handle', t: 1, push: 'down', why: T('בתחתית הידית - לא מפריע לאחיזה.', 'At the bottom of the handle - clear of the grip.') },
      port: { zone: 'handle', t: 0.95, push: 'down', why: T('בתחתית הידית - רחוק מהחום.', 'At the bottom of the handle - away from the heat.') },
      usbc: { zone: 'handle', t: 0.95, push: 'down', why: T('בתחתית הידית - רחוק מהחום.', 'At the bottom of the handle - away from the heat.') },
      batcyl: { zone: 'handle', t: 0.65, orient: 'handle', why: T('בידית - רחוק מהחום, והמשקל בכף היד.', 'In the handle - away from the heat, weight in the palm.') },
      pouch: { zone: 'handle', t: 0.6, orient: 'handle', why: T('בידית - רחוק מהחום, והמשקל בכף היד.', 'In the handle - away from the heat, weight in the palm.') }
    },
    drill: {
      fan: { zone: 'main', t: 0.08, orient: 'axis', why: T('בקצה האחורי של המנוע, על אותו ציר: מאוורר הקירור מושך אוויר דרך פתחי האוורור.', 'At the back of the motor, on its axis: the cooling fan pulls air through the vents.') },
      motor: { zone: 'main', t: 0.3, orient: 'axis', why: T('בחלק האחורי של הקנה, בציר הכלי: כוח הסיבוב עובר ישר לראש, והמשקל מאוזן מעל הידית.', 'In the rear of the barrel, on the tool axis: torque goes straight to the head, and the weight balances over the handle.') },
      switch: { zone: 'handle', t: 0.15, push: 'front', why: T('בחזית הידית, בראשה - הדק בהישג האצבע המורה.', 'At the front top of the handle - a trigger under the index finger.') },
      batcyl: { zone: 'handle', t: 0.9, orient: 'handle', why: T('בתחתית הידית: מאזנת את המנוע שבקנה, והמשקל נופל על כף היד.', 'At the bottom of the handle: it balances the motor in the barrel, with the weight in the palm.') },
      pouch: { zone: 'handle', t: 0.9, orient: 'handle', why: T('בתחתית הידית: מאזנת את המנוע שבקנה.', 'At the bottom of the handle: it balances the motor in the barrel.') },
      pcb: { zone: 'handle', t: 0.5, orient: 'handle', why: T('בתוך הידית, בין ההדק לסוללה - חיווט קצר.', 'Inside the handle, between trigger and battery - short wiring.') },
      led: { zone: 'main', t: 1, push: 'front', why: T('בחזית, מתחת לראש - מאיר את נקודת העבודה.', 'At the front, under the head - it lights the work spot.') }
    },
    mouse: {
      pcb: { zone: 'main', t: 0.5, push: 'down', why: T('שטוח על הרצפה, לאורך הגוף: בסיס לחיישן ולמתגים.', 'Flat on the floor, along the body: the base for the sensor and switches.') },
      sensor: { zone: 'main', t: 0.45, push: 'down', why: T('בתחתית, באמצע האורך: החיישן האופטי צריך לראות את המשטח, ובמרכז התנועה של היד.', 'At the bottom, mid-length: the optical sensor must see the surface, at the centre of hand motion.') },
      switch: { zone: 'main', t: 0.85, push: 'up', why: T('מתחת לקצה הקדמי של המכסה - מתחת לאצבעות.', 'Under the front edge of the cover - under the fingers.') },
      button: { zone: 'main', t: 0.85, push: 'up', why: T('מתחת לקצה הקדמי של המכסה - מתחת לאצבעות.', 'Under the front edge of the cover - under the fingers.') },
      batcyl: { zone: 'main', t: 0.35, push: 'down', why: T('נמוך ובמרכז: מרכז כובד יציב, ונגיש מהתחתית להחלפה.', 'Low and central: a steady centre of gravity, reachable from below for changing.') },
      cable: { zone: 'main', t: 1, push: 'front', why: T('בחזית: הכבל יוצא קדימה, לכיוון המחשב, ולא מפריע ליד.', 'At the front: the cable leaves toward the computer, out of the hand’s way.') },
      usbc: { zone: 'main', t: 1, push: 'front', why: T('בחזית, כמו כבל - נגיש וטוען בלי להפוך את העכבר.', 'At the front, like a cable - reachable and charges without turning the mouse over.') }
    },
    remote: {
      pcb: { zone: 'main', t: 0.55, push: 'up', why: T('מתחת לכפתורים, לאורך הגוף.', 'Under the buttons, along the body.') },
      button: { zone: 'main', t: 0.6, push: 'up', why: T('בצד העליון, מעל הכרטיס.', 'On the top side, over the board.') },
      batcyl: { zone: 'main', t: 0.2, push: 'down', why: T('בחלק האחורי והתחתון: נגיש לדלת סוללה, והמשקל באחיזה.', 'In the rear lower part: reachable for a battery door, with the weight in the grip.') },
      led: { zone: 'main', t: 1, push: 'front', why: T('בדופן הקדמית - מכוון אל המכשיר.', 'At the front wall - aimed at the device.') }
    },
    kettle: {
      heater: { zone: 'main', t: 0.5, push: 'down', why: T('בבסיס: החום עולה דרך כל הנוזל.', 'In the base: the heat rises through all the liquid.') }
    },
    lamp: {
      led: { zone: 'main', t: 0.5, push: 'up', why: T('בחלק העליון, מול פתח האור.', 'At the top, facing the light opening.') },
      batcyl: { zone: 'main', t: 0.5, push: 'down', why: T('בבסיס - מנורה יציבה.', 'In the base - a steady lamp.') },
      pouch: { zone: 'main', t: 0.5, push: 'down', why: T('בבסיס - מנורה יציבה.', 'In the base - a steady lamp.') }
    },
    diffuser: {
      pcb: { zone: 'main', t: 0.5, push: 'down', why: T('בבסיס, מתחת למיכל ומופרד ממנו.', 'In the base, below the tank and sealed from it.') },
      fan: { zone: 'main', t: 0.5, push: 'down', why: T('בבסיס, דוחף אוויר אל פתח האדים.', 'In the base, pushing air to the mist outlet.') }
    },
    toothbrush: {
      motor: { zone: 'main', t: 0.85, orient: 'axis', why: T('בחלק העליון, קרוב לראש: הרטט עובר לראש המברשת במסלול קצר.', 'In the upper part, near the head: the vibration reaches the brush head on a short path.') },
      batcyl: { zone: 'main', t: 0.4, orient: 'axis', why: T('באמצע הידית: המשקל באחיזה.', 'Mid-handle: the weight in the grip.') },
      pcb: { zone: 'main', t: 0.2, orient: 'axis', why: T('בתחתית, ליד סליל הטעינה.', 'At the bottom, near the charging coil.') }
    }
  };
  // what the 'front' end of each product is, in words a designer uses (the end the plan's t = 1 points to)
  const FRONT = {
    hairdryer: { front: T('פתח יציאת האוויר', 'the air outlet'), rear: T('פתחי הכניסה האחוריים', 'the rear air inlet') },
    drill: { front: T('ראש המקדחה (הצ׳אק)', 'the chuck end'), rear: T('הגב של הקנה', 'the back of the barrel') },
    mouse: { front: T('קצה הלחצנים', 'the button end'), rear: T('קצה כף היד', 'the palm end') },
    remote: { front: T('קצה המשדר', 'the emitter end'), rear: T('הקצה האחורי', 'the rear end') },
    toothbrush: { front: T('ראש המברשת', 'the brush head'), rear: T('בסיס הידית', 'the handle base') },
    speaker: { front: T('נקודת החיבור לכבל הטעינה', 'the charging-cable port'), rear: T('הצד שמולה', 'the opposite side'), port: true }
  };
  // what an engineer will check with the designer, per product type
  const CHECKS = {
    hairdryer: [
      T('בטיחות חשמלית: המוצר כפוף לתקן IEC 60335-2-23 (מכשירים לטיפוח עור ושיער) - לבדוק מרחקי זחילה ובידוד בין חלקים חיים למעטפת.', 'Electrical safety: the product falls under IEC 60335-2-23 (appliances for skin or hair care) - check creepage distances and insulation between live parts and the housing.'),
      T('הגנה תרמית: תרמוסטט (בימטל) ונתיך תרמי צמודים לגוף החימום; לאמת את טמפרטורת היציאה המרבית ואת טמפרטורת המעטפת באזור האחיזה.', 'Thermal protection: a bimetal thermostat and a thermal fuse on the element; verify the maximum outlet temperature and the housing temperature at the grip.'),
      T('חומר באזור החם: ליד גוף החימום והיציאה נדרש פלסטיק עמיד חום (למשל PC או PA עם מעכב בעירה); ABS רגיל אינו מתאים שם.', 'Material in the hot zone: near the element and outlet a heat-resistant plastic is needed (e.g. flame-retardant PC or PA); plain ABS does not suit that area.'),
      T('זרימת אוויר: שטח פתחי הכניסה גדול משטח היציאה, עם מסנן נשלף לניקוי - כניסה חסומה מחממת את המנוע.', 'Airflow: the inlet area larger than the outlet, with a removable filter for cleaning - a blocked inlet overheats the motor.'),
      T('כבל: שרוול נגד כיפוף ומתיחה בכניסה לידית, ובדיקת כיפוף חוזר.', 'Cable: a bend and strain relief at the handle entry, and a repeated-flex test.'),
      T('רעש ורעידות: איזון המאוורר ותפסנים בולמים למנוע.', 'Noise and vibration: a balanced fan and damping mounts for the motor.')
    ],
    generic: [
      T('לאמת את מידות הרכיבים מול שרטוטי היצרן.', 'Verify part sizes against the makers\' drawings.'),
      T('להגדיר תפסנים, צלעות ועמודים שמחזיקים כל רכיב במקומו.', 'Define the bosses, ribs and clips that hold each part in place.'),
      T('לבדוק מסלולי חיווט ומרווחי הרכבה בין הרכיבים.', 'Check wiring paths and assembly clearances between the parts.')
    ]
  };
  function guessFamily(text) {
    const s = ' ' + String(text || '').toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, ' ') + ' '; let best = 'generic', bl = 0;
    Object.entries(FAMILIES).forEach(([k, f]) => f.kw.forEach(w => { const re = new RegExp('[\\s](?:[והלבמש]{0,2})' + w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:ים|ות|ה)?[\\s]', 'u'); if (re.test(s) && w.length > bl) { best = k; bl = w.length; } }));
    return best;
  }

  /* the rule list for this product: family + the parts actually in it (+ any rule the user or Claude added) */
  function buildRules(profile, comps) {
    const kinds = new Set(comps.map(c => c.kind || 'other')), R = [];
    PAIR.forEach((r, i) => { if (kinds.has(r.a) && kinds.has(r.b)) R.push({ id: 'p' + i, type: 'minDist', a: r.a, b: r.b, mm: r.mm, hard: r.hard, why: r.why }); });
    WALLGAP.forEach((r, i) => { if (kinds.has(r.a)) R.push({ id: 'g' + i, type: 'wallGap', a: r.a, mm: r.mm, hard: r.hard, why: r.why }); });
    [...kinds].forEach(k => { const K = KINDS[k]; if (K && K.wall) R.push({ id: 'w-' + k, type: 'onWall', a: k, hard: K.wall === 'hard', why: WALL_WHY[k] }); });
    if (comps.some(c => c.userBattery)) R.push({ id: 'access', type: 'access', a: 'userBattery', hard: true, why: T('המשתמש מחליף את הסוללה - היא צריכה לשבת צמוד לדופן, מתחת לדלת שנפתחת, בלי רכיבים שחוסמים אותה.', 'The user changes the battery - it must sit against a wall, under a door that opens, with nothing blocking it.') });
    const F = FAMILIES[profile && profile.family] || FAMILIES.generic;
    (F.extra || []).forEach((x, i) => { if (kinds.has(x.a) && kinds.has(x.b)) R.push(Object.assign({ id: 'f' + i, hard: false }, x)); });
    (profile && profile.custom || []).forEach((x, i) => { if (kinds.has(x.a) && (!x.b || kinds.has(x.b))) R.push(Object.assign({ id: 'c' + i }, x)); });
    const off = new Set((profile && profile.off) || []), edits = (profile && profile.edits) || {};
    return R.map(r => Object.assign({}, r, edits[r.id] || {}, { on: !off.has(r.id) }));
  }

  /* simple solid shapes for a part read from a picture + datasheet: boxes and cylinders, in the part's own frame */
  function boxTris(x0, y0, z0, x1, y1, z1, out) {
    const v = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
    [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]].forEach(f => f.forEach(i => out.push(...v[i])));
  }
  function cylTris(ax, cx, cy, cz, r, len, out, n = 28) {
    const P = (a, h) => { const c1 = r * Math.cos(a), c2 = r * Math.sin(a); return ax === 'x' ? [cx + h, cy + c1, cz + c2] : ax === 'y' ? [cx + c1, cy + h, cz + c2] : [cx + c1, cy + c2, cz + h]; };
    const C0 = ax === 'x' ? [cx, cy, cz] : ax === 'y' ? [cx, cy, cz] : [cx, cy, cz], C1 = ax === 'x' ? [cx + len, cy, cz] : ax === 'y' ? [cx, cy + len, cz] : [cx, cy, cz + len];
    for (let i = 0; i < n; i++) {
      const a0 = 2 * Math.PI * i / n, a1 = 2 * Math.PI * (i + 1) / n;
      out.push(...P(a0, 0), ...P(a1, 0), ...P(a1, len), ...P(a0, 0), ...P(a1, len), ...P(a0, len), ...P(a1, 0), ...P(a0, 0), ...C0, ...P(a0, len), ...P(a1, len), ...C1);
    }
  }
  // spec: { w, d, h, prims: [{ t:'box', x,y,z,w,d,h } | { t:'cyl', axis, x,y,z (centre of the start cap), r, len }] }
  function buildShape(spec) {
    const out = [], W = +spec.w, D = +spec.d, H = +spec.h, cl = (v, a, b) => Math.max(a, Math.min(b, +v || 0));
    (spec.prims || []).slice(0, 24).forEach(p => {
      if (p.t === 'cyl') { const r = cl(p.r, 0.2, Math.max(W, D, H)), len = cl(p.len, 0.2, Math.max(W, D, H) * 1.5); cylTris(p.axis || 'z', +p.x || 0, +p.y || 0, +p.z || 0, r, len, out); }
      else { const x = cl(p.x, -W, W), y = cl(p.y, -D, D), z = cl(p.z, -H, H); boxTris(x, y, z, x + cl(p.w, 0.2, W * 1.5), y + cl(p.d, 0.2, D * 1.5), z + cl(p.h, 0.2, H * 1.5), out); }
    });
    if (!out.length) boxTris(0, 0, 0, W, D, H, out);
    return new Float32Array(out);
  }
  // when only the type and the size are known: the usual shape of that type, from its outer size
  function defaultShape(kind, W, D, H) {
    const P = [], mn = Math.min(W, D, H), ax = W >= D && W >= H ? 'x' : D >= H ? 'y' : 'z';
    const L = { x: W, y: D, z: H }[ax], R2 = (ax === 'x' ? Math.min(D, H) : ax === 'y' ? Math.min(W, H) : Math.min(W, D)) / 2;
    const cyl = (len, r, off = 0, rOff) => { const c = { x: W / 2, y: D / 2, z: H / 2 }; c[ax] = off; return { t: 'cyl', axis: ax, x: c.x, y: c.y, z: c.z, r: r, len }; };
    switch (kind) {
      case 'batcyl': P.push(cyl(L - 1.2, R2, 0), cyl(1.2, R2 * 0.35, L - 1.2)); break;
      case 'motor': { const sh = Math.min(L * 0.25, 12); P.push(cyl(L - sh, R2, 0), cyl(sh, Math.max(1, R2 * 0.12), L - sh), cyl(1.5, R2 * 0.35, L - sh - 0.01)); break; }
      case 'pcb': { const t = Math.min(1.6, H); P.push({ t: 'box', x: 0, y: 0, z: 0, w: W, d: D, h: t }); if (H > 2.5) P.push({ t: 'box', x: W * 0.3, y: D * 0.3, z: t, w: W * 0.3, d: D * 0.3, h: Math.min(H - t, 3) }, { t: 'box', x: 0, y: D * 0.35, z: t, w: Math.min(8, W * 0.2), d: D * 0.3, h: H - t }); break; }
      case 'pouch': P.push({ t: 'box', x: 0, y: 0, z: 0, w: W, d: D * 0.92, h: H }, { t: 'box', x: W * 0.35, y: D * 0.92, z: H * 0.4, w: W * 0.3, d: D * 0.08, h: H * 0.2 }); break;
      case 'fan': { const b = Math.max(1.5, Math.min(W, D) * 0.08); P.push({ t: 'box', x: 0, y: 0, z: 0, w: W, d: b, h: H }, { t: 'box', x: 0, y: D - b, z: 0, w: W, d: b, h: H }, { t: 'box', x: 0, y: b, z: 0, w: b, d: D - 2 * b, h: H }, { t: 'box', x: W - b, y: b, z: 0, w: b, d: D - 2 * b, h: H }, { t: 'cyl', axis: 'z', x: W / 2, y: D / 2, z: 0, r: Math.min(W, D) * 0.18, len: H }); break; }
      case 'button': { const bh = Math.max(H * 0.55, 1); P.push({ t: 'box', x: 0, y: 0, z: 0, w: W, d: D, h: bh }, { t: 'cyl', axis: 'z', x: W / 2, y: D / 2, z: bh, r: Math.min(W, D) * 0.3, len: H - bh }); break; }
      case 'switch': { const bh = Math.max(H * 0.6, 1); P.push({ t: 'box', x: 0, y: 0, z: 0, w: W, d: D, h: bh }, { t: 'box', x: W * 0.35, y: D * 0.25, z: bh, w: W * 0.3, d: D * 0.5, h: H - bh }); break; }
      case 'speaker': P.push({ t: 'cyl', axis: 'z', x: W / 2, y: D / 2, z: H * 0.45, r: Math.min(W, D) / 2, len: H * 0.55 }, { t: 'cyl', axis: 'z', x: W / 2, y: D / 2, z: 0, r: Math.min(W, D) * 0.28, len: H * 0.45 }); break;
      case 'display': P.push({ t: 'box', x: 0, y: 0, z: 0, w: W, d: D, h: H * 0.7 }, { t: 'box', x: W * 0.06, y: D * 0.06, z: H * 0.7, w: W * 0.88, d: D * 0.88, h: H * 0.3 }); break;
      case 'usbc': case 'port': P.push({ t: 'box', x: 0, y: 0, z: 0, w: W, d: D, h: H }); break;
      case 'heater': P.push(ax === 'z' ? { t: 'cyl', axis: 'z', x: W / 2, y: D / 2, z: 0, r: Math.min(W, D) / 2, len: H } : cyl(L, R2, 0)); break;
      default: P.push({ t: 'box', x: 0, y: 0, z: 0, w: W, d: D, h: H });
    }
    return P;
  }

  g.TOCHEN_KB = { FRONT, CHECKS, PLANS, KINDS, PAIR, WALLGAP, FAMILIES, WALL_WHY, guessFamily, buildRules, buildShape, defaultShape, T };
})(typeof window !== 'undefined' ? window : globalThis);
