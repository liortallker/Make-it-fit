/* Tochen - component catalog.
 * Dimensions in mm, in the part's resting orientation:
 *   w = length (X), d = depth (Y), h = height (Z). For parts that need to face out of the product
 *   (screen, button, lens, speaker cone, fan airflow, knob shaft) h is the axis that points OUT.
 *   Ports (USB, DC, audio jack, SD) point out along w (out:'w').
 * weight g · power = typical draw while working (W) · heat = heat released inside (W)
 * extra: wh battery energy · v voltage · face needed outer face · ant radio antenna · role · note
 *        m = visual model · g = group of interchangeable parts (alternatives) · apx = approximate/varies by vendor
 * Sources: manufacturer datasheets / official drawings where available (Raspberry Pi, Espressif, Adafruit,
 * Waveshare, Mean Well, Hi-Link, ST…). Breakout boards from generic vendors vary by ±1-3 mm - always confirm
 * with the exact part you buy.
 */
(function (g) {
  const CATS = {
    power:   { he: 'סוללות ומקורות כוח', en: 'Batteries & power', color: '#e4572e' },
    pmgmt:   { he: 'טעינה וניהול מתח', en: 'Charging & regulation', color: '#d9822b' },
    control: { he: 'בקרים ומחשבים', en: 'Controllers', color: '#2e86ab' },
    display: { he: 'מסכים', en: 'Displays', color: '#6a4c93' },
    input:   { he: 'כפתורים וקלט', en: 'Input', color: '#3d9970' },
    sensor:  { he: 'חיישנים', en: 'Sensors', color: '#0e9aa7' },
    audio:   { he: 'שמע', en: 'Audio', color: '#c9497f' },
    motion:  { he: 'מנועים ומשאבות', en: 'Motors & pumps', color: '#b8860b' },
    driver:  { he: 'דרייברים וממסרים', en: 'Drivers & relays', color: '#8a6d3b' },
    thermal: { he: 'אוורור, חימום וקירור', en: 'Thermal', color: '#7f8c8d' },
    light:   { he: 'תאורה', en: 'Lighting', color: '#e0a800' },
    comm:    { he: 'תקשורת אלחוטית', en: 'Wireless', color: '#4361ee' },
    conn:    { he: 'מחברים ושונות', en: 'Connectors & misc', color: '#8d6e63' },
    custom:  { he: 'רכיב מותאם', en: 'Custom', color: '#555555' }
  };

  // id, cat, en, he, w, d, h, weight, power, heat, extra
  const R = [
    /* ── Batteries ─────────────────────────────────────────── */
    ['cell-14500', 'power', 'Li-ion cell 14500 (AA size, 800mAh)', 'סוללת ליתיום 14500 (בגודל AA)', 50.5, 14.5, 14.5, 20, 0, 0, { wh: 2.9, v: '3.6V', role: 'battery', m: 'cell', g: 'bat-cyl' }],
    ['cell-18650', 'power', 'Li-ion cell 18650 (3000mAh)', 'סוללת ליתיום 18650 (3000mAh)', 65.0, 18.4, 18.4, 46, 0, 0, { wh: 10.8, v: '3.6V', role: 'battery', m: 'cell', g: 'bat-cyl', src: 'Samsung INR18650-25R: Ø18.33±0.07 × 64.85±0.15, מקס׳ Ø18.4×65.0', url: 'https://www.kiwiquads.co.nz/wp-content/uploads/INR18650-25R-datasheet.pdf' }],
    ['cell-21700', 'power', 'Li-ion cell 21700 (4500mAh)', 'סוללת ליתיום 21700 (4500mAh)', 70.3, 21.7, 21.7, 70, 0, 0, { wh: 16.2, v: '3.6V', role: 'battery', m: 'cell', g: 'bat-cyl' }],
    ['cell-26650', 'power', 'Li-ion cell 26650 (5000mAh)', 'סוללת ליתיום 26650 (5000mAh)', 65.4, 26.5, 26.5, 95, 0, 0, { wh: 18, v: '3.6V', role: 'battery', m: 'cell', g: 'bat-cyl' }],
    ['pack-18650-2p', 'power', '18650 pack 1S2P (6000mAh)', 'מארז 2 סוללות 18650 במקביל (6000mAh)', 65.2, 37, 18.5, 92, 0, 0, { wh: 21.6, v: '3.6V', role: 'battery', m: 'pack2', g: 'bat-cyl' }],
    ['pack-18650-2s', 'power', '18650 pack 2S (7.2V 3000mAh)', 'מארז 2 סוללות 18650 בטור (7.2V)', 65.2, 37, 18.5, 92, 0, 0, { wh: 21.6, v: '7.2V', role: 'battery', m: 'pack2', g: 'bat-cyl' }],
    ['hold-18650-2', 'power', '2×18650 battery holder (with cells)', 'תושבת 2×18650 (עם סוללות)', 76, 41, 20, 104, 0, 0, { wh: 21.6, v: '3.6/7.2V', role: 'battery', m: 'holder', cells: 2, cellD: 18.5, g: 'bat-cyl', face: 'bottom', apx: 1 }],
    ['lipo-301230', 'power', 'LiPo pouch 301230 (110mAh)', 'סוללת LiPo שטוחה 301230 (110mAh)', 30, 12, 3, 2.5, 0, 0, { wh: 0.4, v: '3.7V', role: 'battery', m: 'pouch', g: 'bat-flat', src: 'קוד הסוללה = עובי·רוחב·אורך במ״מ (מוסכמה של יצרני LiPo); מעגל ההגנה מוסיף 1-3 מ״מ לאורך', url: 'https://www.eemb.com/faq-6', apx: 1 }],
    ['lipo-402030', 'power', 'LiPo pouch 402030 (200mAh)', 'סוללת LiPo שטוחה 402030 (200mAh)', 30, 20, 4, 4, 0, 0, { wh: 0.74, v: '3.7V', role: 'battery', m: 'pouch', g: 'bat-flat', src: 'קוד הסוללה = עובי·רוחב·אורך במ״מ (מוסכמה של יצרני LiPo); מעגל ההגנה מוסיף 1-3 מ״מ לאורך', url: 'https://www.eemb.com/faq-6', apx: 1 }],
    ['lipo-503035', 'power', 'LiPo pouch 503035 (500mAh)', 'סוללת LiPo שטוחה 503035 (500mAh)', 35, 30, 5, 10, 0, 0, { wh: 1.85, v: '3.7V', role: 'battery', m: 'pouch', g: 'bat-flat', src: 'קוד הסוללה = עובי·רוחב·אורך במ״מ (מוסכמה של יצרני LiPo); מעגל ההגנה מוסיף 1-3 מ״מ לאורך', url: 'https://www.eemb.com/faq-6', apx: 1 }],
    ['lipo-523450', 'power', 'LiPo pouch 523450 (1000mAh)', 'סוללת LiPo שטוחה 523450 (1000mAh)', 50, 34, 5.2, 20, 0, 0, { wh: 3.7, v: '3.7V', role: 'battery', m: 'pouch', g: 'bat-flat', src: 'קוד הסוללה = עובי·רוחב·אורך במ״מ (מוסכמה של יצרני LiPo); מעגל ההגנה מוסיף 1-3 מ״מ לאורך', url: 'https://www.eemb.com/faq-6', apx: 1 }],
    ['lipo-603450', 'power', 'LiPo pouch 603450 (1200mAh)', 'סוללת LiPo שטוחה 603450 (1200mAh)', 50, 34, 6, 22, 0, 0, { wh: 4.4, v: '3.7V', role: 'battery', m: 'pouch', g: 'bat-flat', src: 'קוד הסוללה = עובי·רוחב·אורך במ״מ (מוסכמה של יצרני LiPo); מעגל ההגנה מוסיף 1-3 מ״מ לאורך', url: 'https://www.eemb.com/faq-6', apx: 1 }],
    ['lipo-103450', 'power', 'LiPo pouch 103450 (2000mAh)', 'סוללת LiPo שטוחה 103450 (2000mAh)', 50, 34, 10, 38, 0, 0, { wh: 7.4, v: '3.7V', role: 'battery', m: 'pouch', g: 'bat-flat', src: 'קוד הסוללה = עובי·רוחב·אורך במ״מ (מוסכמה של יצרני LiPo); מעגל ההגנה מוסיף 1-3 מ״מ לאורך', url: 'https://www.eemb.com/faq-6', apx: 1 }],
    ['lipo-104050', 'power', 'LiPo pouch 104050 (2500mAh)', 'סוללת LiPo שטוחה 104050 (2500mAh)', 50, 40, 10, 45, 0, 0, { wh: 9.25, v: '3.7V', role: 'battery', m: 'pouch', g: 'bat-flat', src: 'קוד הסוללה = עובי·רוחב·אורך במ״מ (מוסכמה של יצרני LiPo); מעגל ההגנה מוסיף 1-3 מ״מ לאורך', url: 'https://www.eemb.com/faq-6', apx: 1 }],
    ['lipo-906090', 'power', 'LiPo pouch 906090 (6000mAh)', 'סוללת LiPo שטוחה 906090 (6000mAh)', 92, 60.5, 9.9, 100, 0, 0, { wh: 22.2, v: '3.7V', role: 'battery', m: 'pouch', g: 'bat-flat', src: 'Jauch LP906090JH עם מעגל הגנה: 92.0×60.5×9.9', url: 'https://www.endrich.com/lithium_polymer_batterien/lp906090jh' }],
    ['hold-aa-2', 'power', '2×AA battery holder (alkaline)', 'תושבת 2 סוללות AA', 57, 32, 15, 52, 0, 0, { wh: 5, v: '3V', role: 'battery', m: 'holder', cells: 2, cellD: 14.5, face: 'bottom', g: 'bat-prim', apx: 1 }],
    ['hold-aa-4', 'power', '4×AA battery holder (2×2)', 'תושבת 4 סוללות AA', 63, 58, 15, 100, 0, 0, { wh: 10, v: '6V', role: 'battery', m: 'holder', cells: 4, cellD: 14.5, face: 'bottom', g: 'bat-prim', apx: 1 }],
    ['hold-aaa-3', 'power', '3×AAA battery holder', 'תושבת 3 סוללות AAA', 48, 36, 13, 42, 0, 0, { wh: 3.4, v: '4.5V', role: 'battery', m: 'holder', cells: 3, cellD: 10.5, face: 'bottom', g: 'bat-prim', apx: 1 }],
    ['bat-9v', 'power', '9V battery + snap', 'סוללת 9V + מחבר', 48.5, 26.5, 17.5, 45, 0, 0, { wh: 4.5, v: '9V', role: 'battery', m: 'bat9v', g: 'bat-prim' }],
    ['cell-cr123', 'power', 'CR123A lithium cell', 'סוללת ליתיום CR123A', 34.5, 17, 17, 17, 0, 0, { wh: 4.5, v: '3V', role: 'battery', m: 'cell', g: 'bat-prim' }],
    ['coin-cr2032', 'power', 'CR2032 coin cell + holder', 'סוללת מטבע CR2032 + תושבת', 23, 20, 6, 4, 0, 0, { wh: 0.66, v: '3V', role: 'battery', m: 'coin', g: 'bat-prim' }],

    /* ── Charging, ports & regulation ──────────────────────── */
    ['usbc-port', 'pmgmt', 'USB-C receptacle breakout', 'שקע USB-C על כרטיס קטן', 15, 12, 4, 1, 0, 0, { face: 'any', role: 'port', out: 'w', m: 'port-usbc', g: 'port' }],
    ['usbc-pd', 'pmgmt', 'USB-C PD trigger (9/12/15/20V)', 'כרטיס USB-C PD (מתח גבוה ממטען)', 22, 10, 4, 1.5, 0, 0.2, { face: 'any', role: 'port', out: 'w', m: 'port-usbc', g: 'port', apx: 1 }],
    ['usba-f', 'pmgmt', 'USB-A female port (output)', 'שקע USB-A נקבה (יציאה)', 14, 17, 7, 2, 0, 0, { face: 'any', role: 'port', out: 'w', m: 'port-usba' }],
    ['dc-jack', 'pmgmt', 'DC barrel jack 5.5×2.1 (PCB)', 'שקע DC עגול 5.5×2.1', 14, 9, 11, 2, 0, 0, { face: 'any', role: 'port', out: 'w', m: 'jack-dc', g: 'port' }],
    ['iec-c14', 'pmgmt', 'IEC C14 mains inlet (panel)', 'כניסת חשמל IEC C14 (לוח)', 31, 22, 24, 9, 0, 0, { face: 'back', role: 'port', out: 'h', m: 'iec', apx: 1 }],
    ['chg-tp4056', 'pmgmt', 'Li-ion charger TP4056 (USB-C, protected)', 'מודול טעינה לליתיום TP4056 (USB-C)', 26, 17, 5, 2, 0, 0.4, { role: 'charger', v: '5V→4.2V', m: 'board', pcb: '#1d4f9a', chips: [[0.4, 0.5, 0.18]], usb: 'c', g: 'charger', apx: 1, src: 'מודול TP4056 עם USB-C: כ-26×17 (משתנה בין ספקים)', apx: 1 }],
    ['chg-ip5306', 'pmgmt', 'Power-bank module IP5306 (charge + 5V out)', 'מודול פאוורבנק IP5306 (טעינה + 5V)', 25, 21, 4, 2, 0, 0.5, { role: 'charger', v: '5V 2.1A', m: 'board', pcb: '#1d4f9a', chips: [[0.5, 0.5, 0.2]], g: 'charger', apx: 1 }],
    ['bms-2s', 'pmgmt', 'BMS protection board 2S/3S', 'כרטיס הגנה BMS ל-2/3 תאים', 45, 20, 3, 3, 0, 0.3, { role: 'charger', m: 'board', pcb: '#1d4f9a', chips: [[0.25, 0.5, 0.12], [0.6, 0.5, 0.12]], g: 'charger', apx: 1 }],
    ['qi-rx', 'pmgmt', 'Wireless charging receiver (Qi coil + board)', 'מקלט טעינה אלחוטית (סליל Qi)', 45, 45, 2, 6, 0, 0.8, { face: 'bottom', role: 'charger', m: 'coil', g: 'charger', apx: 1 }],
    ['boost-mt3608', 'pmgmt', 'Boost converter MT3608 (2A)', 'ממיר מתח מעלה MT3608', 36, 17, 6, 3, 0, 0.3, { m: 'board', pcb: '#1d4f9a', chips: [[0.3, 0.5, 0.15]], pot: 1, g: 'reg' }],
    ['buck-mp1584', 'pmgmt', 'Mini buck converter MP1584 (3A)', 'ממיר מתח מוריד זעיר MP1584', 22, 17, 4, 2, 0, 0.4, { m: 'board', pcb: '#1f6f3f', chips: [[0.4, 0.5, 0.2]], g: 'reg' }],
    ['buck-lm2596', 'pmgmt', 'Buck converter LM2596 (3A)', 'ממיר מתח מוריד LM2596', 43, 21, 14, 10, 0, 1, { m: 'board', pcb: '#1d4f9a', inductor: 1, caps: 2, pot: 1, g: 'reg' }],
    ['psu-hlk-pm01', 'pmgmt', 'AC-DC module Hi-Link HLK-PM01 (5V 3W)', 'ספק AC-DC מוטמע HLK-PM01 ‏(5V 3W)', 34, 20, 15, 12, 0, 0.6, { role: 'psu', v: '230V→5V', m: 'brick', col: '#f1f1ec', g: 'psu' }],
    ['psu-hlk-5m05', 'pmgmt', 'AC-DC module Hi-Link HLK-5M05 (5V 5W)', 'ספק AC-DC מוטמע HLK-5M05 ‏(5V 5W)', 38, 23, 18, 18, 0, 1, { role: 'psu', v: '230V→5V', m: 'brick', col: '#1d1d1d', g: 'psu' }],
    ['psu-lrs-50', 'pmgmt', 'Enclosed PSU Mean Well LRS-50-12 (12V 4.2A)', 'ספק סגור LRS-50-12 ‏(12V 50W)', 99, 82, 30, 180, 0, 6, { role: 'psu', v: '230V→12V', m: 'psubox', g: 'psu' }],
    ['psu-lrs-100', 'pmgmt', 'Enclosed PSU Mean Well LRS-100-12 (12V 8.5A)', 'ספק סגור LRS-100-12 ‏(12V 100W)', 129, 97, 30, 340, 0, 11, { role: 'psu', v: '230V→12V', m: 'psubox', g: 'psu' }],

    /* ── Controllers ───────────────────────────────────────── */
    ['esp32c3-supermini', 'control', 'ESP32-C3 SuperMini (Wi-Fi + BLE)', 'ESP32-C3 SuperMini ‏(Wi-Fi + בלוטות׳)', 22.5, 18, 4.5, 2, 0.3, 0.2, { ant: 1, role: 'mcu', v: '5V/3.3V', m: 'mini', pcb: '#1d1d1d', usb: 'c', g: 'mcu-small', src: 'מפרטי ספקים של ESP32-C3 SuperMini: 22.5×18 (גרסאות משתנות)', apx: 1 }],
    ['xiao-esp32s3', 'control', 'Seeed XIAO ESP32-S3 (Wi-Fi + BLE)', 'XIAO ESP32-S3 ‏(Wi-Fi + בלוטות׳)', 21, 17.8, 3.5, 3, 0.4, 0.3, { ant: 1, role: 'mcu', m: 'mini', pcb: '#1d1d1d', shield: 1, usb: 'c', g: 'mcu-small', src: 'Seeed Studio: 21×17.8 מ״מ', url: 'https://wiki.seeedstudio.com/XIAO_ESP32C3_Getting_Started/' }],
    ['xiao-s3-sense', 'control', 'XIAO ESP32-S3 Sense (with camera + mic)', 'XIAO ESP32-S3 Sense (עם מצלמה ומיקרופון)', 21, 17.8, 15, 5, 0.8, 0.6, { ant: 1, role: 'mcu', face: 'front', m: 'camboard', pcb: '#1d1d1d', g: 'mcu-cam' }],
    ['xiao-nrf52840', 'control', 'XIAO nRF52840 (BLE, ultra-low power)', 'XIAO nRF52840 ‏(בלוטות׳, צריכה נמוכה מאוד)', 21, 17.8, 3.5, 3, 0.05, 0.02, { ant: 1, role: 'mcu', m: 'mini', pcb: '#1d1d1d', shield: 1, usb: 'c', g: 'mcu-small', src: 'Seeed Studio: 21×17.8 מ״מ', url: 'https://wiki.seeedstudio.com/XIAO_ESP32C3_Getting_Started/' }],
    ['rp2040-zero', 'control', 'RP2040-Zero (no wireless)', 'RP2040-Zero (ללא אלחוט)', 23.5, 18, 4, 2, 0.1, 0.1, { role: 'mcu', m: 'mini', pcb: '#1d1d1d', usb: 'c', g: 'mcu-small' }],
    ['d1-mini', 'control', 'Wemos D1 mini (ESP8266 Wi-Fi)', 'Wemos D1 mini ‏(ESP8266 Wi-Fi)', 34.2, 25.6, 7, 3, 0.4, 0.3, { ant: 1, role: 'mcu', m: 'devkit', pcb: '#1d4f9a', g: 'mcu-mid' }],
    ['pro-micro', 'control', 'Arduino Pro Micro (USB HID)', 'Arduino Pro Micro (מקלדת/עכבר USB)', 33, 18, 4, 3, 0.1, 0.05, { role: 'mcu', m: 'devkit', pcb: '#1d1d1d', g: 'mcu-mid' }],
    ['nano', 'control', 'Arduino Nano', 'Arduino Nano', 45, 18, 8, 7, 0.1, 0.1, { role: 'mcu', m: 'devkit', pcb: '#1d4f9a', g: 'mcu-mid', src: 'Arduino: 18×45 מ״מ', url: 'https://docs.arduino.cc/hardware/nano/' }],
    ['teensy40', 'control', 'Teensy 4.0 (600 MHz)', 'Teensy 4.0 ‏(600MHz)', 35.6, 17.8, 4, 3, 0.5, 0.4, { role: 'mcu', m: 'devkit', pcb: '#1f6f3f', g: 'mcu-mid' }],
    ['pico', 'control', 'Raspberry Pi Pico / Pico W', 'Raspberry Pi Pico / Pico W', 51, 21, 4, 3, 0.15, 0.1, { role: 'mcu', m: 'devkit', pcb: '#1f6f3f', g: 'mcu-mid', src: 'Raspberry Pi: 51×21, חורים Ø2.1 במרווח 47×11.4', url: 'https://datasheets.raspberrypi.com/pico/pico-product-brief.pdf', holes: [[2, 4.8], [49, 4.8], [2, 16.2], [49, 16.2]], holeD: 2.1 }],
    ['esp32-devkitc', 'control', 'ESP32 DevKitC (Wi-Fi + BT)', 'ESP32 DevKitC ‏(Wi-Fi + בלוטות׳)', 54.4, 27.9, 10, 9, 0.5, 0.4, { ant: 1, role: 'mcu', m: 'devkit', pcb: '#1d1d1d', shield: 1, g: 'mcu-mid' }],
    ['esp32s3-devkitc', 'control', 'ESP32-S3 DevKitC-1', 'ESP32-S3 DevKitC-1', 62.7, 25.5, 10, 10, 0.5, 0.4, { ant: 1, role: 'mcu', m: 'devkit', pcb: '#1d1d1d', shield: 1, g: 'mcu-mid' }],
    ['esp32-cam', 'control', 'ESP32-CAM (Wi-Fi + camera)', 'ESP32-CAM ‏(Wi-Fi + מצלמה)', 40.5, 27, 12, 10, 1, 0.8, { ant: 1, role: 'mcu', face: 'front', m: 'camboard', pcb: '#1d1d1d', g: 'mcu-cam' }],
    ['stm32-bluepill', 'control', 'STM32 Blue Pill', 'STM32 Blue Pill', 53, 22.5, 8, 7, 0.15, 0.1, { role: 'mcu', m: 'devkit', pcb: '#1d4f9a', g: 'mcu-mid' }],
    ['uno', 'control', 'Arduino Uno R3', 'Arduino Uno R3', 68.6, 53.4, 15, 25, 0.25, 0.2, { role: 'mcu', m: 'uno', pcb: '#00878f', g: 'mcu-big', src: 'Arduino UNO R3 (שרטוט): 68.6×53.4, 4 חורים Ø3.2', url: 'https://docs.arduino.cc/hardware/uno-rev3/', holes: [[13.97, 2.54], [15.24, 50.8], [66.04, 7.62], [66.04, 35.56]], holeD: 3.2 }],
    ['mega', 'control', 'Arduino Mega 2560', 'Arduino Mega 2560', 101.5, 53.3, 15, 37, 0.35, 0.3, { role: 'mcu', m: 'uno', pcb: '#00878f', g: 'mcu-big' }],
    ['rpi-zero2w', 'control', 'Raspberry Pi Zero 2 W', 'Raspberry Pi Zero 2 W', 65, 30, 5, 11, 1.5, 1.2, { ant: 1, role: 'mcu', m: 'rpi0', pcb: '#1f6f3f', g: 'sbc' }],
    ['rpi-4', 'control', 'Raspberry Pi 4 Model B', 'Raspberry Pi 4 Model B', 85, 56, 17, 46, 5, 4, { ant: 1, role: 'mcu', m: 'rpi', pcb: '#1f6f3f', g: 'sbc', src: 'Raspberry Pi: 85×56, חורים Ø2.7 במרווח 58×49', url: 'https://www.raspberrypi.com/documentation/computers/raspberry-pi.html', holes: [[3.5, 3.5], [61.5, 3.5], [3.5, 52.5], [61.5, 52.5]], holeD: 2.7 }],
    ['rpi-5', 'control', 'Raspberry Pi 5', 'Raspberry Pi 5', 85, 56, 20, 46, 7, 6, { ant: 1, role: 'mcu', m: 'rpi', pcb: '#1f6f3f', g: 'sbc', src: 'Raspberry Pi: 85×56, חורים Ø2.7 במרווח 58×49', url: 'https://www.raspberrypi.com/documentation/computers/raspberry-pi.html', holes: [[3.5, 3.5], [61.5, 3.5], [3.5, 52.5], [61.5, 52.5]], holeD: 2.7 }],
    ['custom-pcb', 'control', 'Custom PCB (placeholder)', 'כרטיס מודפס ייעודי (מקום שמור)', 40, 30, 6, 8, 0.3, 0.2, { role: 'mcu', m: 'board', pcb: '#1f6f3f', chips: [[0.5, 0.5, 0.3]], g: 'mcu-mid' }],
    ['perfboard-5070', 'control', 'Perfboard 50×70 with parts', 'כרטיס חורים 50×70 עם רכיבים', 70, 50, 12, 15, 0, 0, { m: 'perf', apx: 1 }],

    /* ── Displays ──────────────────────────────────────────── */
    ['oled-091', 'display', 'OLED 0.91" 128×32 (I2C)', 'מסך OLED ‏0.91 אינץ׳ (128×32)', 38, 12, 4, 2, 0.05, 0, { face: 'front', m: 'display', pcb: '#1d4f9a', scr: [0.08, 0.12, 0.66, 0.76], g: 'disp-s' }],
    ['oled-096', 'display', 'OLED 0.96" 128×64 (I2C)', 'מסך OLED ‏0.96 אינץ׳ (128×64)', 27.3, 27.8, 4, 3, 0.08, 0, { face: 'front', m: 'display', pcb: '#1d4f9a', scr: [0.03, 0.22, 0.94, 0.58], g: 'disp-s', src: 'מודול SSD1306 נפוץ: 27.3×27.8, שטח פעיל 21.74×10.86 (חורי הרכבה משתנים בין ספקים)', url: 'https://www.directindustry.com/prod/tailor-pixels-technology-co-ltd/product-245050-2530882.html' }],
    ['oled-13', 'display', 'OLED 1.3" 128×64 (SH1106)', 'מסך OLED ‏1.3 אינץ׳ (128×64)', 35.4, 33.5, 4, 5, 0.1, 0, { face: 'front', m: 'display', pcb: '#1d4f9a', scr: [0.04, 0.2, 0.92, 0.6], g: 'disp-s' }],
    ['oled-15', 'display', 'OLED 1.5" 128×128 (SSD1327)', 'מסך OLED ‏1.5 אינץ׳ (128×128)', 44.5, 37, 5, 6, 0.12, 0, { face: 'front', m: 'display', pcb: '#1d4f9a', scr: [0.1, 0.08, 0.8, 0.84], g: 'disp-s', apx: 1 }],
    ['round-128', 'display', 'Round IPS 1.28" 240×240 (GC9A01)', 'מסך עגול 1.28 אינץ׳', 38, 38, 4, 6, 0.15, 0, { face: 'front', m: 'round', pcb: '#1d1d1d', g: 'disp-s', apx: 1 }],
    ['tft-18', 'display', 'TFT 1.8" 128×160 (ST7735)', 'מסך TFT ‏1.8 אינץ׳', 57, 34, 6, 12, 0.2, 0.05, { face: 'front', m: 'display', pcb: '#b3262b', scr: [0.04, 0.08, 0.72, 0.84], g: 'disp-m' }],
    ['ips-20', 'display', 'IPS 2.0" 240×320 (ST7789)', 'מסך IPS ‏2.0 אינץ׳', 58, 35, 6, 12, 0.25, 0.05, { face: 'front', m: 'display', pcb: '#1d4f9a', scr: [0.05, 0.06, 0.74, 0.88], g: 'disp-m' }],
    ['tft-24', 'display', 'TFT 2.4" 240×320 SPI + touch (ILI9341)', 'מסך TFT ‏2.4 אינץ׳ עם מגע', 77.2, 42.7, 8.7, 30, 0.4, 0.1, { face: 'front', m: 'display', pcb: '#b3262b', scr: [0.12, 0.07, 0.72, 0.86], g: 'disp-m', src: 'מודול 2.4 אינץ׳ ILI9341 נפוץ: 77.2×42.7 (נבדק מול מפרטי ספקים)' }],
    ['tft-28', 'display', 'TFT 2.8" 240×320 SPI + touch', 'מסך TFT ‏2.8 אינץ׳ עם מגע', 86, 50, 8.7, 40, 0.5, 0.1, { face: 'front', m: 'display', pcb: '#b3262b', scr: [0.12, 0.06, 0.74, 0.88], g: 'disp-m', apx: 1 }],
    ['tft-35', 'display', 'TFT 3.5" 320×480 SPI + touch', 'מסך TFT ‏3.5 אינץ׳ עם מגע', 98, 56, 9, 55, 0.7, 0.2, { face: 'front', m: 'display', pcb: '#b3262b', scr: [0.12, 0.06, 0.76, 0.88], g: 'disp-l', apx: 1 }],
    ['hdmi-5', 'display', 'HDMI LCD 5" 800×480 touch', 'מסך HDMI ‏5 אינץ׳ עם מגע', 121, 77, 10, 120, 2, 0.8, { face: 'front', m: 'display', pcb: '#1d1d1d', scr: [0.03, 0.06, 0.94, 0.86], g: 'disp-l', apx: 1 }],
    ['hdmi-7', 'display', 'HDMI LCD 7" 1024×600 touch', 'מסך HDMI ‏7 אינץ׳ עם מגע', 165, 100, 12, 230, 3, 1.2, { face: 'front', m: 'display', pcb: '#1d1d1d', scr: [0.04, 0.06, 0.92, 0.88], g: 'disp-l', apx: 1 }],
    ['epd-154', 'display', 'E-paper 1.54" 200×200', 'מסך דיו אלקטרוני 1.54 אינץ׳', 48, 33, 2.5, 5, 0.02, 0, { face: 'front', m: 'epaper', g: 'disp-epd' }],
    ['epd-213', 'display', 'E-paper 2.13" 250×122', 'מסך דיו אלקטרוני 2.13 אינץ׳', 65, 30.2, 2.5, 6, 0.02, 0, { face: 'front', m: 'epaper', g: 'disp-epd' }],
    ['epd-29', 'display', 'E-paper 2.9" 296×128', 'מסך דיו אלקטרוני 2.9 אינץ׳', 89.5, 38, 2.5, 8, 0.02, 0, { face: 'front', m: 'epaper', g: 'disp-epd' }],
    ['epd-42', 'display', 'E-paper 4.2" 400×300', 'מסך דיו אלקטרוני 4.2 אינץ׳', 103, 78.5, 3, 25, 0.03, 0, { face: 'front', m: 'epaper', g: 'disp-epd' }],
    ['lcd-1602', 'display', 'Character LCD 16×2 + I2C backpack', 'מסך תווים 16×2 + מתאם I2C', 80, 36, 20, 40, 0.3, 0.1, { face: 'front', m: 'lcd', g: 'disp-m' }],
    ['seg-tm1637', 'display', '4-digit 7-segment (TM1637)', 'תצוגת 4 ספרות (TM1637)', 42, 24, 12, 8, 0.2, 0.1, { face: 'front', m: 'seg7', g: 'disp-s' }],
    ['matrix-max7219', 'display', 'LED matrix 8×8 MAX7219', 'מטריצת לדים 8×8 ‏MAX7219', 32, 32, 13, 12, 0.5, 0.3, { face: 'front', m: 'dotmatrix', n: 8, g: 'disp-s' }],
    ['matrix-4in1', 'display', 'LED matrix 32×8 (4-in-1)', 'מטריצת לדים 32×8', 128, 32, 13, 45, 2, 1, { face: 'front', m: 'dotmatrix', n: 8, nx: 32, g: 'disp-m' }],

    /* ── Input ─────────────────────────────────────────────── */
    ['tact-6', 'input', 'Tactile button 6×6', 'כפתור לחיצה 6×6', 6, 6, 5, 0.3, 0, 0, { face: 'any', m: 'tact', g: 'btn' }],
    ['tact-12', 'input', 'Tactile button 12×12 with cap', 'כפתור לחיצה 12×12 עם כיפה', 12, 12, 8, 1, 0, 0, { face: 'any', m: 'tact', g: 'btn' }],
    ['btn-metal-16', 'input', 'Metal push button 16mm (panel)', 'כפתור מתכת 16 מ״מ (לוח)', 18, 18, 25, 10, 0, 0, { face: 'any', m: 'metalbtn', g: 'btn' }],
    ['arcade-24', 'input', 'Arcade button 24mm', 'כפתור ארקייד 24 מ״מ', 27, 27, 31, 10, 0, 0, { face: 'top', m: 'arcade', g: 'btn' }],
    ['arcade-30', 'input', 'Arcade button 30mm', 'כפתור ארקייד 30 מ״מ', 33, 33, 33, 15, 0, 0, { face: 'top', m: 'arcade', g: 'btn' }],
    ['encoder', 'input', 'Rotary encoder EC11 (with push)', 'בורר סיבובי EC11 (עם לחיצה)', 13, 12.5, 27, 4, 0, 0, { face: 'any', m: 'knob', g: 'knob' }],
    ['pot-16', 'input', 'Rotary potentiometer 16mm', 'פוטנציומטר סיבובי 16 מ״מ', 17, 16, 25, 6, 0, 0, { face: 'any', m: 'knob', g: 'knob' }],
    ['slide-pot', 'input', 'Slide potentiometer 45mm travel', 'פוטנציומטר מחליק 45 מ״מ', 60, 9, 21, 8, 0, 0, { face: 'any', m: 'slidepot', g: 'knob' }],
    ['slide-sw', 'input', 'Slide switch SS12D00 (on/off)', 'מתג החלקה (הדלקה/כיבוי)', 9, 4, 7, 0.5, 0, 0, { face: 'any', m: 'slidesw', g: 'switch' }],
    ['toggle-sw', 'input', 'Toggle switch MTS-102 (panel)', 'מתג מנוף MTS-102', 13, 8, 30, 6, 0, 0, { face: 'any', m: 'toggle', g: 'switch' }],
    ['rocker-sw', 'input', 'Rocker switch KCD1 (snap-in)', 'מתג נדנדה KCD1', 21, 15, 25, 4, 0, 0, { face: 'any', m: 'rocker', g: 'switch' }],
    ['touch-pad', 'input', 'Capacitive touch module TTP223', 'חיישן מגע קיבולי TTP223', 15, 11, 2, 0.5, 0.01, 0, { face: 'any', m: 'board', pcb: '#b3262b', chips: [[0.3, 0.5, 0.15]], pad: 1, g: 'btn' }],
    ['microswitch', 'input', 'Micro / limit switch KW12', 'מיקרו-סוויץ׳ KW12', 20, 10, 6.4, 2, 0, 0, { m: 'microsw', g: 'switch' }],
    ['joystick', 'input', 'Thumb joystick module KY-023', 'ג׳ויסטיק אגודל KY-023', 34, 26, 32, 10, 0, 0, { face: 'top', m: 'joystick' }],
    ['keypad-4x4', 'input', 'Membrane keypad 4×4', 'מקלדת ממברנה 4×4', 69, 77, 1, 8, 0, 0, { face: 'front', m: 'keypad' }],

    /* ── Sensors ───────────────────────────────────────────── */
    ['pir', 'sensor', 'PIR motion sensor HC-SR501', 'חיישן תנועה PIR ‏HC-SR501', 32, 24, 25, 6, 0.05, 0, { face: 'front', m: 'pir', g: 'presence', src: 'HC-SR501: כרטיס 32×24, עדשה Ø23, ברגי M2 במרווח 28', url: 'https://static.rapidonline.com/pdf/74-1108_v2.pdf' }],
    ['pir-mini', 'sensor', 'Mini PIR motion sensor AM312', 'חיישן תנועה PIR זעיר AM312', 12, 12, 24, 2, 0.01, 0, { face: 'front', m: 'pirmini', g: 'presence', apx: 1 }],
    ['radar-rcwl', 'sensor', 'Microwave radar presence RCWL-0516 (sees through plastic)', 'חיישן נוכחות מכ״ם RCWL-0516 (רואה דרך פלסטיק)', 36, 17, 3, 1, 0.015, 0, { m: 'board', pcb: '#1d4f9a', chips: [[0.25, 0.5, 0.18]], trace: 1, g: 'presence' }],
    ['radar-ld2410', 'sensor', 'mmWave presence LD2410C (detects still people)', 'חיישן נוכחות mmWave ‏LD2410C', 22, 16, 4, 2, 0.4, 0.2, { m: 'board', pcb: '#1d1d1d', chips: [[0.3, 0.5, 0.25]], g: 'presence' }],
    ['ultrasonic', 'sensor', 'Ultrasonic distance HC-SR04', 'חיישן מרחק אולטרסוני HC-SR04', 45, 20, 15, 8, 0.08, 0, { face: 'front', m: 'ultrasonic', g: 'distance' }],
    ['tof', 'sensor', 'Laser distance ToF VL53L0X (GY-530)', 'חיישן מרחק לייזר ToF ‏VL53L0X', 25, 10.7, 3, 1, 0.06, 0, { face: 'front', m: 'board', pcb: '#5b2a86', chips: [[0.5, 0.5, 0.18]], g: 'distance', src: 'כרטיס GY-530 ‏VL53L0X: 25×10.7 (נבדק מול מפרטי ספקים)' }],
    ['ir-rx', 'sensor', 'IR remote receiver VS1838B', 'מקלט שלט IR ‏VS1838B', 7, 6, 12, 0.5, 0.005, 0, { face: 'front', m: 'irrx' }],
    ['bme280', 'sensor', 'Temp / humidity / pressure BME280', 'חיישן טמפ׳/לחות/לחץ BME280', 13, 10.5, 3, 1, 0.01, 0, { face: 'any', note: 'needs-air', m: 'board', pcb: '#5b2a86', chips: [[0.5, 0.5, 0.2]], g: 'climate' }],
    ['dht22', 'sensor', 'Temp / humidity DHT22', 'חיישן טמפ׳/לחות DHT22', 25, 15, 7.7, 3, 0.01, 0, { face: 'any', note: 'needs-air', m: 'dht', g: 'climate' }],
    ['ds18b20', 'sensor', 'Waterproof temperature probe DS18B20', 'מוט טמפרטורה אטום למים DS18B20', 50, 6, 6, 8, 0.005, 0, { m: 'probe', g: 'climate' }],
    ['scd40', 'sensor', 'CO₂ sensor SCD40 (breakout)', 'חיישן CO₂ ‏SCD40', 25, 18, 7, 2, 0.1, 0.05, { face: 'any', note: 'needs-air', m: 'board', pcb: '#1d1d1d', chips: [[0.5, 0.5, 0.4, 1]], g: 'air', apx: 1 }],
    ['pms5003', 'sensor', 'Particulate PM2.5 sensor PMS5003', 'חיישן חלקיקים PM2.5 ‏PMS5003', 50, 38, 21, 40, 0.5, 0.2, { face: 'any', note: 'needs-air', m: 'metalbox', g: 'air' }],
    ['gas', 'sensor', 'Gas / air-quality sensor MQ-135', 'חיישן גז / איכות אוויר MQ-135', 32, 22, 27, 8, 0.8, 0.8, { face: 'any', note: 'needs-air', m: 'mq', g: 'air' }],
    ['imu', 'sensor', 'Motion IMU MPU-6050 (GY-521)', 'חיישן תאוצה וסיבוב MPU-6050', 21, 16, 3, 1, 0.02, 0, { m: 'board', pcb: '#1d4f9a', chips: [[0.5, 0.5, 0.2]], g: 'imu' }],
    ['bno055', 'sensor', '9-axis orientation BNO055', 'חיישן כיוון 9 צירים BNO055', 27, 20, 4, 3, 0.05, 0, { m: 'board', pcb: '#1d1d1d', chips: [[0.5, 0.5, 0.2]], g: 'imu' }],
    ['mic-i2s', 'sensor', 'I2S microphone INMP441', 'מיקרופון דיגיטלי INMP441', 14, 14, 3, 1, 0.01, 0, { face: 'any', m: 'board', round: 1, pcb: '#1d4f9a', chips: [[0.5, 0.5, 0.28, 1]], g: 'mic' }],
    ['mic-max4466', 'sensor', 'Electret mic + amp MAX4466', 'מיקרופון אלקטרט עם מגבר', 20, 13.5, 7, 1, 0.01, 0, { face: 'any', m: 'micamp', g: 'mic' }],
    ['camera', 'sensor', 'Raspberry Pi Camera Module 2', 'מודול מצלמה Raspberry Pi v2', 25, 24, 9, 3, 0.25, 0.2, { face: 'front', m: 'camera', g: 'cam' }],
    ['camera3', 'sensor', 'Raspberry Pi Camera Module 3 (autofocus)', 'מודול מצלמה Raspberry Pi v3 (פוקוס אוטומטי)', 25, 24, 11.5, 4, 0.3, 0.25, { face: 'front', m: 'camera', g: 'cam' }],
    ['light', 'sensor', 'Ambient light sensor BH1750', 'חיישן עוצמת אור BH1750', 18.5, 13.9, 3, 1, 0.01, 0, { face: 'any', m: 'board', pcb: '#1d4f9a', chips: [[0.5, 0.5, 0.18]], g: 'light' }],
    ['ldr', 'sensor', 'Photoresistor (LDR) 5mm', 'נגד רגיש לאור (LDR)', 5, 5, 4, 0.2, 0, 0, { face: 'any', m: 'ldr', g: 'light' }],
    ['color-tcs', 'sensor', 'Color sensor TCS34725', 'חיישן צבע TCS34725', 20.4, 20.3, 4, 2, 0.05, 0, { face: 'any', m: 'board', pcb: '#1d4f9a', chips: [[0.5, 0.5, 0.15]], leds: 1, g: 'light' }],
    ['loadcell', 'sensor', 'Load cell bar 5kg', 'תא עומס (מוט) 5 ק״ג', 80, 12.7, 12.7, 30, 0, 0, { face: 'bottom', m: 'loadcell', g: 'weigh' }],
    ['loadcell-50', 'sensor', 'Half-bridge load cell 50kg (scale foot)', 'תא עומס חצי-גשר 50 ק״ג (רגלית משקל)', 34, 34, 8, 8, 0, 0, { face: 'bottom', m: 'loadfoot', g: 'weigh', apx: 1 }],
    ['hx711', 'sensor', 'Load-cell amplifier HX711', 'מגבר לתא עומס HX711', 33, 20, 4, 2, 0.01, 0, { m: 'board', pcb: '#1f6f3f', chips: [[0.45, 0.5, 0.22]], apx: 1 }],
    ['fsr', 'sensor', 'Force-sensitive resistor FSR 402 (Ø18)', 'חיישן לחץ דק FSR 402', 18, 18, 1, 0.5, 0, 0, { face: 'any', m: 'fsr' }],
    ['gps', 'sensor', 'GPS NEO-6M + patch antenna', 'מודול GPS ‏NEO-6M + אנטנה', 36, 25, 8, 12, 0.15, 0.1, { face: 'top', ant: 1, m: 'gps' }],
    ['heartrate', 'sensor', 'Heart-rate / SpO₂ MAX30102', 'חיישן דופק וחמצן MAX30102', 14, 14, 3, 1, 0.01, 0, { face: 'bottom', m: 'board', pcb: '#5b2a86', chips: [[0.5, 0.5, 0.3, 1]] }],
    ['soil', 'sensor', 'Capacitive soil-moisture probe v1.2', 'חיישן לחות אדמה קיבולי', 98, 23, 4, 4, 0.02, 0, { face: 'bottom', m: 'soil' }],
    ['hall', 'sensor', 'Hall / magnet sensor', 'חיישן מגנטי (הול)', 15, 10, 3, 0.5, 0.01, 0, { m: 'board', pcb: '#1d4f9a', chips: [[0.5, 0.5, 0.2]] }],
    ['ina219', 'sensor', 'Current / power monitor INA219', 'חיישן זרם והספק INA219', 25.5, 22.8, 4, 2, 0.005, 0, { m: 'board', pcb: '#1d4f9a', chips: [[0.5, 0.5, 0.2]] }],

    /* ── Audio ─────────────────────────────────────────────── */
    ['spk-20', 'audio', 'Micro speaker Ø20mm 0.5W', 'רמקול זעיר Ø20 מ״מ 0.5W', 20, 20, 5, 2, 0.3, 0.05, { face: 'any', m: 'speaker', g: 'spk' }],
    ['spk-28', 'audio', 'Speaker Ø28mm 1W', 'רמקול Ø28 מ״מ 1W', 28, 28, 6, 4, 0.6, 0.1, { face: 'any', m: 'speaker', g: 'spk' }],
    ['spk-40', 'audio', 'Speaker Ø40mm 3W', 'רמקול Ø40 מ״מ 3W', 40, 40, 15, 20, 1.5, 0.3, { face: 'any', m: 'speaker', g: 'spk' }],
    ['spk-50', 'audio', 'Speaker Ø50mm 5W', 'רמקול Ø50 מ״מ 5W', 50, 50, 27, 45, 2.5, 0.5, { face: 'any', m: 'speaker', g: 'spk', apx: 1 }],
    ['spk-57', 'audio', 'Full-range speaker Ø57mm (2.25") 3W', 'רמקול רחב-תחום Ø57 מ״מ 3W', 57, 57, 29, 60, 2, 0.4, { face: 'any', m: 'speaker', g: 'spk', apx: 1 }],
    ['spk-box', 'audio', 'Enclosed cavity speaker 70×30 2W', 'רמקול סגור 70×30 ‏2W', 70, 30, 16, 25, 1, 0.2, { face: 'any', m: 'spkbox', g: 'spk' }],
    ['amp-max98357', 'audio', 'I2S amplifier MAX98357A (3W)', 'מגבר שמע I2S ‏MAX98357A', 19.4, 17.8, 3, 1.2, 0.1, 0.2, { role: 'amp', m: 'board', pcb: '#1d1d1d', chips: [[0.5, 0.5, 0.18]], term: 1, g: 'amp', src: 'Adafruit MAX98357A: 19.4×17.8×3', url: 'https://www.adafruit.com/product/3006' }],
    ['amp-pam8403', 'audio', 'Stereo amplifier PAM8403 (2×3W)', 'מגבר סטריאו PAM8403', 21, 18, 3, 1, 0.1, 0.2, { role: 'amp', m: 'board', pcb: '#1f6f3f', chips: [[0.5, 0.5, 0.2]], g: 'amp' }],
    ['mp3', 'audio', 'MP3 player module DFPlayer Mini', 'נגן MP3 ‏DFPlayer Mini', 20, 20, 6, 3, 0.1, 0.1, { role: 'amp', m: 'board', pcb: '#1d4f9a', chips: [[0.4, 0.6, 0.2]], sd: 1, g: 'amp' }],
    ['buzzer', 'audio', 'Piezo buzzer 12mm', 'זמזם פיאזו 12 מ״מ', 12, 12, 9.5, 2, 0.05, 0, { face: 'any', m: 'buzzer' }],
    ['jack-35', 'audio', '3.5mm headphone jack PJ-320', 'שקע אוזניות 3.5 מ״מ', 12, 6, 5, 1, 0, 0, { face: 'any', role: 'port', out: 'w', m: 'jack35' }],

    /* ── Motors & pumps ────────────────────────────────────── */
    ['vib-coin', 'motion', 'Coin vibration motor 10×2.7mm', 'מנוע רטט מטבע 10 מ״מ', 10, 10, 2.7, 1, 0.2, 0, { m: 'coin-vib', g: 'vib' }],
    ['vib-erm', 'motion', 'Cylindrical vibration motor (pager)', 'מנוע רטט גלילי', 12, 4.5, 4.5, 1, 0.25, 0, { m: 'motor', can: 0.7, g: 'vib' }],
    ['n20', 'motion', 'Micro gear motor N20', 'מנוע גיר זעיר N20', 34, 12, 10, 10, 0.6, 0.3, { m: 'n20', g: 'dcmotor' }],
    ['m130', 'motion', 'DC motor type 130', 'מנוע DC מסוג 130', 38, 20, 15, 18, 1.5, 0.5, { m: 'motor', can: 0.75, g: 'dcmotor' }],
    ['tt-motor', 'motion', 'TT gear motor (yellow, wheels)', 'מנוע גיר TT (צהוב, לגלגלים)', 70, 37, 22.5, 30, 1.5, 0.5, { m: 'tt', g: 'dcmotor' }],
    ['jga25', 'motion', 'Gear motor JGA25-370', 'מנוע גיר JGA25-370', 66, 25, 25, 85, 3, 1, { m: 'gearmotor', g: 'dcmotor', apx: 1 }],
    ['sg90', 'motion', 'Micro servo SG90', 'מנוע סרוו זעיר SG90', 32.2, 12.2, 29, 9, 0.8, 0.3, { m: 'servo', col: '#2e5ec9', g: 'servo', src: 'TowerPro SG90: גוף 22.2×11.8, גובה 31 כולל זרוע; 32.2 עם אוזני הרכבה', url: 'https://www.wiltronics.com.au/wp-content/uploads/datasheets/HA9740%20Data%20Sheet.pdf' }],
    ['mg90s', 'motion', 'Micro servo MG90S (metal gear)', 'מנוע סרוו זעיר MG90S (גירים ממתכת)', 32.2, 12.2, 29, 13, 1, 0.3, { m: 'servo', col: '#1d1d1d', g: 'servo' }],
    ['mg996', 'motion', 'Servo MG996R (high torque)', 'מנוע סרוו חזק MG996R', 54, 20, 43, 55, 3, 1, { m: 'servo', col: '#1d1d1d', g: 'servo' }],
    ['byj48', 'motion', 'Small stepper 28BYJ-48 (5V)', 'מנוע צעד קטן 28BYJ-48', 42, 28, 19, 35, 1.2, 0.8, { m: 'byj', g: 'stepper' }],
    ['nema17-p', 'motion', 'Stepper NEMA17 pancake (23mm)', 'מנוע צעד NEMA17 שטוח', 42.3, 42.3, 23, 150, 3, 2, { m: 'stepper', g: 'stepper' }],
    ['nema17', 'motion', 'Stepper NEMA17 (40mm)', 'מנוע צעד NEMA17', 42.3, 42.3, 40, 280, 5, 3, { m: 'stepper', g: 'stepper' }],
    ['nema23', 'motion', 'Stepper NEMA23 (56mm)', 'מנוע צעד NEMA23', 57, 57, 56, 700, 10, 6, { m: 'stepper', g: 'stepper' }],
    ['pump-mini', 'motion', 'Mini submersible water pump 3-6V', 'משאבת מים טבולה זעירה 3-6V', 45, 30, 24, 28, 1.5, 0.3, { m: 'pump', g: 'pump', apx: 1 }],
    ['pump-r385', 'motion', 'Diaphragm water pump R385 (6-12V)', 'משאבת מים ממברנה R385', 90, 40, 35, 80, 6, 1.5, { m: 'pump', big: 1, g: 'pump', apx: 1 }],
    ['pump-peri', 'motion', 'Peristaltic dosing pump 12V', 'משאבה פריסטלטית למינון 12V', 70, 48, 38, 110, 4, 1, { m: 'peri', g: 'pump', apx: 1 }],
    ['pump-air', 'motion', 'Mini air pump 370 (3-6V)', 'משאבת אוויר זעירה 370', 52, 27, 27, 40, 1.5, 0.5, { m: 'motor', can: 0.6, g: 'pump', apx: 1 }],
    ['mist-disc', 'motion', 'Ultrasonic mist disc Ø16 (atomizer)', 'דיסק ערפול אולטרסוני Ø16', 16, 16, 3, 1, 1.5, 0.3, { face: 'top', m: 'mistdisc', g: 'mist' }],
    ['solenoid', 'motion', 'Push-pull solenoid JF-0530B', 'סולנואיד (בוכנה חשמלית) JF-0530B', 30, 20, 16, 30, 4, 2, { m: 'solenoid' }],

    /* ── Drivers & relays ──────────────────────────────────── */
    ['drv8833', 'driver', 'Dual motor driver DRV8833', 'דרייבר כפול למנועים DRV8833', 18.5, 16, 3, 1, 0, 0.3, { role: 'driver', m: 'board', pcb: '#1d4f9a', chips: [[0.5, 0.5, 0.22]], g: 'drv-dc' }],
    ['tb6612', 'driver', 'Dual motor driver TB6612FNG', 'דרייבר כפול למנועים TB6612FNG', 20.3, 20.3, 3, 1, 0, 0.4, { role: 'driver', m: 'board', pcb: '#b3262b', chips: [[0.5, 0.5, 0.25]], g: 'drv-dc' }],
    ['l298n', 'driver', 'Motor driver L298N (large)', 'דרייבר מנועים L298N (גדול)', 43, 43, 27, 30, 0, 2, { role: 'driver', m: 'l298', g: 'drv-dc' }],
    ['a4988', 'driver', 'Stepper driver A4988 + heatsink', 'דרייבר מנוע צעד A4988', 20.3, 15.2, 12, 3, 0, 0.8, { role: 'driver', m: 'stepdrv', pcb: '#1f6f3f', g: 'drv-step' }],
    ['tmc2209', 'driver', 'Silent stepper driver TMC2209', 'דרייבר שקט למנוע צעד TMC2209', 20.3, 15.2, 12, 3, 0, 0.8, { role: 'driver', m: 'stepdrv', pcb: '#5b2a86', g: 'drv-step' }],
    ['uln2003', 'driver', 'ULN2003 driver board (for 28BYJ-48)', 'כרטיס דרייבר ULN2003', 35, 32, 15, 8, 0, 0.3, { role: 'driver', m: 'board', pcb: '#1f6f3f', chips: [[0.5, 0.45, 0.4]], g: 'drv-step', apx: 1 }],
    ['mist-driver', 'driver', 'Mist disc driver board (5V)', 'כרטיס הפעלה לדיסק ערפול (5V)', 38, 20, 10, 5, 0, 0.5, { role: 'driver', m: 'board', pcb: '#1d4f9a', chips: [[0.3, 0.5, 0.2]], inductor: 1, g: 'mist', apx: 1 }],
    ['mosfet', 'driver', 'MOSFET switch module (pumps, heaters, LEDs)', 'מודול מיתוג MOSFET', 25, 17, 8, 3, 0, 0.3, { role: 'driver', m: 'board', pcb: '#1d4f9a', chips: [[0.5, 0.5, 0.3]], term: 1, g: 'drv-dc', apx: 1 }],
    ['relay-1', 'driver', 'Relay module 1-channel', 'מודול ממסר ערוץ אחד', 50, 26, 18, 15, 0.4, 0.3, { role: 'driver', m: 'relay', g: 'relay' }],
    ['relay-4', 'driver', 'Relay module 4-channel', 'מודול ממסרים 4 ערוצים', 75, 55, 19, 60, 1.6, 1, { role: 'driver', m: 'relay', n: 4, g: 'relay' }],

    /* ── Thermal ───────────────────────────────────────────── */
    ['fan-25', 'thermal', 'Fan 25×25×10', 'מאוורר 25 מ״מ', 25, 25, 10, 5, 0.4, 0, { face: 'any', role: 'fan', m: 'fan', g: 'fan' }],
    ['fan-30', 'thermal', 'Fan 30×30×10', 'מאוורר 30 מ״מ', 30, 30, 10, 8, 0.5, 0, { face: 'any', role: 'fan', m: 'fan', g: 'fan' }],
    ['fan-40', 'thermal', 'Fan 40×40×10', 'מאוורר 40 מ״מ', 40, 40, 10, 12, 0.8, 0, { face: 'any', role: 'fan', m: 'fan', g: 'fan', src: 'Noctua NF-A4x10: 40×40×10, חורים במרווח 32×32', url: 'https://www.noctua.at/en/products/nf-a4x10-24v-pwm/specifications' }],
    ['fan-50', 'thermal', 'Fan 50×50×10', 'מאוורר 50 מ״מ', 50, 50, 10, 16, 1, 0, { face: 'any', role: 'fan', m: 'fan', g: 'fan' }],
    ['fan-60', 'thermal', 'Fan 60×60×15', 'מאוורר 60 מ״מ', 60, 60, 15, 30, 1.5, 0, { face: 'any', role: 'fan', m: 'fan', g: 'fan' }],
    ['fan-80', 'thermal', 'Fan 80×80×25', 'מאוורר 80 מ״מ', 80, 80, 25, 70, 2, 0, { face: 'any', role: 'fan', m: 'fan', g: 'fan' }],
    ['fan-120', 'thermal', 'Fan 120×120×25', 'מאוורר 120 מ״מ', 120, 120, 25, 150, 3, 0, { face: 'any', role: 'fan', m: 'fan', g: 'fan' }],
    ['blower-4010', 'thermal', 'Radial blower 40×40×10', 'מפוח רדיאלי 40 מ״מ', 40, 40, 10, 12, 1, 0, { face: 'any', role: 'fan', m: 'blower', g: 'fan' }],
    ['blower-5015', 'thermal', 'Radial blower 50×50×15', 'מפוח רדיאלי 50 מ״מ', 51, 51, 15, 25, 1.5, 0, { face: 'any', role: 'fan', m: 'blower', g: 'fan' }],
    ['heatsink-20', 'thermal', 'Aluminium heatsink 20×20×10', 'צלע קירור 20×20', 20, 20, 10, 8, 0, 0, { m: 'heatsink', g: 'hs' }],
    ['heatsink-40', 'thermal', 'Aluminium heatsink 40×40×20', 'צלע קירור 40×40', 40, 40, 20, 35, 0, 0, { m: 'heatsink', g: 'hs' }],
    ['heat-film', 'thermal', 'Flexible heater film 50×50 5V (≈2W)', 'משטח חימום דק 50×50 ‏(5V)', 50, 50, 0.3, 2, 2, 2, { m: 'film', col: '#c9821d', g: 'heater' }],
    ['ptc', 'thermal', 'PTC heater element 12V (self-limiting)', 'גוף חימום PTC ‏12V (מגביל עצמי)', 35, 21, 5, 6, 10, 10, { m: 'ptc', g: 'heater', apx: 1 }],
    ['peltier', 'thermal', 'Peltier TEC1-12706 40×40', 'רכיב פלטייה TEC1-12706', 40, 40, 3.8, 25, 50, 20, { m: 'peltier', g: 'heater' }],

    /* ── Lighting ──────────────────────────────────────────── */
    ['led-3', 'light', 'LED 3mm', 'נורת LED ‏3 מ״מ', 4, 4, 6, 0.2, 0.06, 0, { face: 'any', m: 'led', g: 'led' }],
    ['led-5', 'light', 'LED 5mm', 'נורת LED ‏5 מ״מ', 6, 6, 9, 0.3, 0.06, 0, { face: 'any', m: 'led', g: 'led' }],
    ['led-rgb', 'light', 'Addressable RGB LED (WS2812B on PCB)', 'נורת RGB חכמה WS2812B', 10, 10, 3, 0.3, 0.25, 0.1, { m: 'pixel', g: 'led' }],
    ['ring-8', 'light', 'RGB LED ring 8 LEDs (Ø32)', 'טבעת לדים 8 נורות (Ø32)', 32, 32, 3.2, 2, 1, 0.4, { face: 'any', m: 'ring', n: 8, g: 'ring' }],
    ['ring-12', 'light', 'RGB LED ring 12 LEDs (Ø37)', 'טבעת לדים 12 נורות (Ø37)', 36.8, 36.8, 3.2, 3, 1.5, 0.6, { face: 'any', m: 'ring', n: 12, g: 'ring', src: 'Adafruit NeoPixel 12: Ø36.8 חיצוני, Ø23.3 פנימי', url: 'https://shop.pimoroni.com/products/adafruit-neopixel-ring-24-x-rgb-led-w-integrated-drivers' }],
    ['ring-16', 'light', 'RGB LED ring 16 LEDs (Ø44.5)', 'טבעת לדים 16 נורות (Ø44.5)', 44.5, 44.5, 3.2, 4, 2, 0.8, { face: 'any', m: 'ring', n: 16, g: 'ring', src: 'Adafruit NeoPixel 16: Ø44.5 חיצוני, Ø31.7 פנימי', url: 'https://shop.pimoroni.com/products/adafruit-neopixel-ring-24-x-rgb-led-w-integrated-drivers' }],
    ['ring-24', 'light', 'RGB LED ring 24 LEDs (Ø66)', 'טבעת לדים 24 נורות (Ø66)', 65.6, 65.6, 3.2, 7, 3, 1.2, { face: 'any', m: 'ring', n: 24, g: 'ring', src: 'Adafruit NeoPixel 24: Ø65.6 חיצוני, Ø52.3 פנימי', url: 'https://shop.pimoroni.com/products/adafruit-neopixel-ring-24-x-rgb-led-w-integrated-drivers' }],
    ['strip-10', 'light', 'RGB LED strip 10cm (6 LEDs)', 'פס לדים RGB ‏10 ס״מ', 100, 10, 3, 3, 1.5, 0.6, { m: 'strip', n: 6, g: 'strip' }],
    ['strip-30', 'light', 'RGB LED strip 30cm (18 LEDs)', 'פס לדים RGB ‏30 ס״מ', 300, 10, 3, 9, 4.5, 1.8, { m: 'strip', n: 18, g: 'strip' }],
    ['matrix-8', 'light', 'RGB LED matrix 8×8 (WS2812B)', 'מטריצת לדים RGB ‏8×8', 65, 65, 4, 15, 4, 1.5, { face: 'front', m: 'matrix', n: 8, g: 'strip' }],
    ['cob-3w', 'light', 'Power LED 3W on star + heatsink', 'לד הספק 3W עם צלע קירור', 20, 20, 12, 6, 3, 2, { face: 'any', m: 'powerled', g: 'led' }],

    /* ── Wireless ──────────────────────────────────────────── */
    ['bt-hc05', 'comm', 'Bluetooth serial module HC-05', 'מודול בלוטות׳ HC-05', 37, 16, 5, 3, 0.15, 0.1, { ant: 1, m: 'board', pcb: '#1d4f9a', chips: [[0.55, 0.5, 0.35]], trace: 1 }],
    ['nrf24', 'comm', '2.4GHz radio nRF24L01', 'רדיו 2.4GHz ‏nRF24L01', 29, 15, 12, 2, 0.05, 0, { ant: 1, m: 'board', pcb: '#1d1d1d', chips: [[0.6, 0.5, 0.2]], trace: 1, pins: 1 }],
    ['lora', 'comm', 'LoRa radio RFM95W (long range)', 'רדיו LoRa ‏RFM95W (טווח ארוך)', 16, 16, 2, 2, 0.4, 0.1, { ant: 1, m: 'shieldmod' }],
    ['gsm', 'comm', 'Cellular modem SIM800L (2G)', 'מודם סלולרי SIM800L', 25, 23, 5, 4, 1.5, 0.6, { ant: 1, note: 'peak-current', m: 'board', pcb: '#b3262b', chips: [[0.5, 0.5, 0.6, 0, 1]], sim: 1 }],
    ['nfc', 'comm', 'NFC reader PN532', 'קורא NFC ‏PN532', 43, 41, 5, 5, 0.3, 0.1, { ant: 1, face: 'any', m: 'nfc', pcb: '#b3262b' }],
    ['rfid-rc522', 'comm', 'RFID reader RC522 (13.56MHz)', 'קורא RFID ‏RC522', 60, 40, 5, 6, 0.3, 0.1, { ant: 1, face: 'any', m: 'nfc', pcb: '#1d4f9a' }],

    /* ── Connectors & misc ─────────────────────────────────── */
    ['sd', 'conn', 'Micro-SD card module', 'מודול כרטיס זיכרון Micro-SD', 42, 24, 12, 4, 0.1, 0, { face: 'any', out: 'w', m: 'sdmod' }],
    ['rtc', 'conn', 'Real-time clock DS3231 (ZS-042)', 'שעון זמן אמת DS3231', 38, 22, 14, 8, 0.01, 0, { m: 'rtc' }],
    ['magnet-10', 'conn', 'Neodymium magnet Ø10×3', 'מגנט ניאודימיום Ø10×3', 10, 10, 3, 2, 0, 0, { m: 'disc', col: '#b9bec4' }],
    ['magnet-20', 'conn', 'Neodymium magnet Ø20×5', 'מגנט ניאודימיום Ø20×5', 20, 20, 5, 12, 0, 0, { m: 'disc', col: '#b9bec4' }],
    ['weight-200', 'conn', 'Steel ballast plate 50×50×10 (≈200g)', 'משקולת ייצוב מפלדה 50×50×10', 50, 50, 10, 196, 0, 0, { face: 'bottom', m: 'block', col: '#8d949b' }]
  ];

  const LIST = R.map(r => Object.assign({
    id: r[0], cat: r[1], en: r[2], he: r[3], w: r[4], d: r[5], h: r[6],
    weight: r[7], power: r[8], heat: r[9]
  }, r[10]));
  const BY_ID = {};
  LIST.forEach(c => BY_ID[c.id] = c);

  g.TOCHEN_CATALOG = { CATS, LIST, BY_ID };
})(typeof window !== 'undefined' ? window : globalThis);
