# تقويم — Taqweem

A Hijri and Gregorian date converter for Android. Offline, no permissions, Arabic and English.

**إنشاء أحمد سيد**

![Today and converter](screenshots/screenshot-main.png)

## What it does

- **Today at a glance** — the Hijri date, the Gregorian date and the weekday on one card.
- **Two way conversion** — type any date in either calendar and read it in the other, with the weekday.
- **Month calendar** — a Gregorian month grid with the Hijri day under each date, so you can see both calendars at once.
- **Adjustment** — shift the Hijri result by up to two days to match the sighting used where you live.
- **Copy** — one tap copies the pair, for example `7 رجب 1448 هـ / 16 ديسمبر 2026`.
- Arabic and English interface, right to left layout, remembered between launches.

![Month calendar](screenshots/screenshot-calendar.png)

## Accuracy

The Hijri side uses the **Umm al-Qura** calendar month table for 1365–1500 AH, which covers
5 December 1945 to 16 November 2077. Every date in that range was converted both ways and back in
testing. Nineteen dates spread across the range were compared with published Umm al-Qura dates and
all nineteen matched.

The Hijri date still depends on the calendar authority a country follows, and moon sighting can
differ from the printed calendar by a day. That is what the adjustment control is for.

## Install

1. Download `Taqweem.apk` from the [latest release](https://github.com/FBI0NINJA/Taqweem/releases/latest).
2. Open it on the phone and allow installing from this source when Android asks.
3. Android 7.0 (API 24) or newer.

The app asks for no permissions and makes no network requests. Everything it needs is inside the APK.

## Build

The APK is built by GitHub Actions: run the **build** workflow and it publishes a release with the APK attached.
To build locally you need JDK 17, Gradle 8.7 and the Android SDK:

```
gradle assembleDebug
```

The app is a single Android screen (`MainActivity`) that loads the interface from `app/src/main/assets`.
The date logic is in `app/src/main/assets/app.js` with no dependencies.

## Tests

`tests/test.html` runs the conversion checks in a browser: nineteen dates compared with published
Umm al-Qura dates, a day by day round trip over the whole supported range, month lengths, weekdays,
the adjustment control and the range guard. Open the file in any browser, or run it headless:

```
google-chrome --headless=new --dump-dom tests/test.html
```

## What was tested

- The date logic passed 52 checks in Chrome, including the nineteen published dates and a round trip
  over all 48,195 supported days.
- The interface was rendered in Chrome at phone width and the screenshots above come from that run.
- The APK was built by GitHub Actions and the file was checked after download, but **it was not
  installed or run on a physical Android phone**. Vibration, the system back gesture and the launcher
  icon on a real device are untested.

## Licence

MIT, see [LICENSE](LICENSE).

---

## بالعربية

**تقويم** تطبيق أندرويد لتحويل التاريخ بين الهجري والميلادي، يعمل بدون إنترنت ولا يطلب أي صلاحيات.

- تاريخ اليوم بالهجري والميلادي واليوم في بطاقة واحدة.
- تحويل في الاتجاهين: اكتب التاريخ في أي تقويم واقرأه في الآخر.
- تقويم شهري ميلادي ويحت كل يوم رقمه الهجري.
- ضبط النتيجة الهجرية يوماً أو يومين لمطابقة رؤية الهلال في بلدك.
- نسخ التاريخين بضغطة واحدة، وواجهة عربية وإنجليزية.

يعتمد الجانب الهجري على تقويم أم القرى من سنة 1365 إلى 1500 هـ (ديسمبر 1945 إلى نوفمبر 2077).

**إنشاء أحمد سيد**
