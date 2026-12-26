# Maşinist: Bakı metrosu

Brauzerdə işləyən 3D qatar simulyatoru. Axşam küçəsindən eskalatorla metroya düşürsən, platformada gəzirsən, kabinəyə girirsən və qatarı 27 stansiya arasında sürürsən. Sərnişin rejimi də var.

![Oyundan kadr](docs/ekran.jpg)

Qeyri-rəsmi oyundur, "Bakı Metropoliteni" QSC ilə əlaqəsi yoxdur. Stansiyalararası məsafələr qısaldılıb, bir çox stansiyanın dizaynı təxminidir, mozaikalar oyun üçün yenidən çəkilib.

## İşə salmaq

Oyun faylları `fetch` ilə yükləyir, ona görə `index.html` birbaşa açılmır, yerli server lazımdır:

```bash
python3 -m http.server 8000
```

Sonra `http://localhost:8000` ünvanını aç. three.js və şrift internetdən yüklənir.

## İdarəetmə

| Düymə | İş |
| --- | --- |
| W, A, S, D | Yerimək |
| Shift | Qaçmaq |
| W, S (kabinədə) | Sürət və əyləc dəstəyi |
| X | Dəstəyi sıfırla |
| Boşluq | Qəza əyləci |
| O | Qapılar |
| H, L | Səs siqnalı, faralar |
| C | Kamera |
| P | Avtopilot |
| E | Gir və ya çıx |

Telefonda dəstək, çubuq və düymələr ekrandadır.

## Quruluş

- `src/`: oyunun kodu, nömrə sırası ilə birləşir
- `build.py`: `src/` qovluğundan `index.html` yaradır (`python3 build.py`)
- `assets/`: insan modelləri, animasiyalar və fakturalar
- `tools/people.py`, `tools/tex.py`: mənbə materialları `assets/` formatına çevirir

## Mənbələr

- İnsan modelləri və animasiyalar: [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), MIT (`assets/rocketbox-license.txt`)
- Fakturalar: [ambientCG](https://ambientcg.com), CC0
- 3D mühərrik: [three.js](https://github.com/mrdoob/three.js), MIT
- Şrift: Overpass, SIL OFL
