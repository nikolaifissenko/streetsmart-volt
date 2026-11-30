# Prompt Gemini — carousel "Disponibile su Amazon" (v2, coerenza)

Struttura (6 slide, 4:5): 1-5 Gemini (stessa famiglia) → 6 `amazon-ad.png` (prodotto + "Disponibile su Amazon").
CTA "Commenta CODICE" solo in caption: `slide-8.png` non serve più.

**Una storia, una famiglia, un quartiere, una luce.** Gli stessi due personaggi in tutte le slide.
Nomi file: generare le slide nell'ordine 1 → 5.
Testi NON generati da Gemini: li aggiungo dopo in overlay (stesso font/posizione su tutte = coerenza garantita).

Come generare:
1. Tutte e 4 nella STESSA chat Gemini, in ordine.
2. Dalla slide 2 in poi allegare l'immagine della slide 1 e aggiungere in fondo al prompt:
   "Same two characters, same clothes, same bikes, same light and color grading as the attached image."
3. Slide 1 e 4: allegare anche `libro/cover-it.jpg`.

## Blocco stile (incollare IDENTICO all'inizio di ogni prompt)
```
Photorealistic editorial photo, vertical 4:5, shot on 35mm lens, eye level. Location: Trastevere, Rome — cobblestones, ochre and terracotta walls, green shutters. Time: late morning, soft warm sunlight, same light in every image. Color grading: warm, slightly desaturated, cream/travertine tones (similar to #EDE8DF), film look. Characters (always identical): a father in his late 30s with a navy jacket, jeans and a mustard-yellow backpack, and his 9-year-old daughter in a red raincoat and a white helmet, both always seen from behind or in profile with faces not visible. Bikes: his is a dark green city bike, hers is a small sky-blue bike. Top third of the frame left clean and uncluttered for a text overlay. No text, no letters, no logos in the image.
```

## Slide 1 — Copertina (genera PER PRIMA: è il riferimento per tutte le altre)
```
[BLOCCO STILE] Scene: father and daughter standing side by side holding their bikes in a sunny Trastevere street, seen from behind; the father holds the small pocket paperback in his hand, slightly turned toward the camera so the cover is clearly visible. Calm, confident mood. Use the attached book cover exactly.
```
Allegare `libro/cover-it.jpg`. Testo overlay: **"È uscito."** + pillola nera **"Disponibile su Amazon"** (stile `amazon-ad.png`).

## Slide 2 — La paura
```
[BLOCCO STILE] Scene: father and daughter standing at the curb holding their bikes, about to enter a busy street. In front of them: chaotic Italian traffic — white taxis, scooters, double-parked cars, slightly motion-blurred. The daughter holds her father's sleeve, hesitant. Shot from behind them.
```
Testo overlay: **"A Roma hai paura di andare in bici?"**

## Slide 3 — Il pericolo
```
[BLOCCO STILE] Scene: tight shot from just behind the father riding his dark green bike along a row of parked cars; a car door is swinging open right in front of him and he is braking. The daughter on her sky-blue bike is safely behind him, further from the cars. A white taxi passes on the left.
```
Testo overlay: **"Art. 13 — Ogni auto parcheggiata contiene una portiera che sta per aprirsi"**

## Slide 4 — Il libro, insieme
```
[BLOCCO STILE] Scene: father and daughter sitting on the steps of the fountain in Piazza di Santa Maria in Trastevere, seen from behind and slightly to the side, reading a small pocket paperback together; she points at a page. Their two bikes lean against the fountain, her white helmet hanging on the handlebar. Use the attached book cover exactly.
```
Testo overlay: **"Le regole per pedalare a Roma in sicurezza. Da leggere insieme."**

## Slide 5 — Sicuri
```
[BLOCCO STILE] Scene: father and daughter riding side by side on the green bike lane along the Tiber embankment (Lungotevere), seen from behind; the father rides on the traffic side, protecting her. Plane trees, the river on the right, light traffic far behind.
```
Testo overlay: **"16 regole. Per tornare a casa interi."**
