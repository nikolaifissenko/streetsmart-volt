# Copertine reel: POV nel traffico + navigatore

Idea: resta il POV nel traffico, ma il protagonista è il telefono sul manubrio col navigatore. Lo schermo nella foto è
VERDE e il navigatore vero (`nav.png`) lo monta `monta.py`: Gemini storpierebbe mappa e scritte.

    python monta.py foto.jpg 1 copertina.png

Titoli (`titolo.html?v=N` → `titolo-N.png`, trasparenti): 1 "Il Waze delle bici." · 2 "Roma in bici. Ora ti avvisa." ·
3 "Nel traffico, non alla cieca." Se la foto non ha verde (fotogramma vero del reel) lo script mette solo il titolo.
Il profilo Instagram ritaglia 3:4: si vede da y 240 a y 1680. Titolo 1: solo reel organici (marchio Waze).

## Prompt Gemini (uno alla volta, stessa chat)

### 1 · Lungotevere, ingorgo
```
Photorealistic vertical 9:16 photo, first-person POV of a cyclist riding in heavy traffic on the Lungotevere in Rome, late afternoon, warm daylight. In the lower center of the frame: city-bike handlebars with a smartphone in a black handlebar mount, upright, facing the camera, in sharp focus, about one third of the frame width. The phone screen is one completely flat, uniform, pure bright green (#00FF00) rectangle: no icons, no text, no reflections, nothing covering it. Both hands on the grips, anatomically correct, navy jacket sleeves. All around, very close: a city bus at the left elbow, small Italian cars bumper to bumper, a white Rome taxi, scooters squeezing through. Plane trees and the river wall on the side. Traffic drives on the right. Tense, claustrophobic. Smartphone photo look, natural colors, slightly blurred background. The top third is simple sky and tree tops. No other green objects near the phone. No readable text, no logos, no recognizable faces, unreadable plates.
```

### 2 · Pioggia, taglio dello scooter
```
Photorealistic vertical 9:16 photo, first-person POV of a cyclist in rush-hour traffic at Piazza Venezia, Rome, light winter rain, grey daylight. In the lower center of the frame: wet city-bike handlebars with a smartphone in a black handlebar mount, upright, facing the camera, in sharp focus, about one third of the frame width. The phone screen is one completely flat, uniform, pure bright green (#00FF00) rectangle: no icons, no text, no raindrops, no reflections, nothing covering it. Both gloved hands on the grips, anatomically correct. A scooter cuts right in front of the front wheel, a white Rome taxi brakes on the right, a bus on the left, red brake lights reflecting on wet asphalt. The white marble Vittoriano blurred in the background. Traffic drives on the right. Smartphone photo look, natural colors. The top third is simple grey sky. No other green objects near the phone. No readable text, no logos, no recognizable faces, unreadable plates.
```

### 3 · Portiera che si apre
```
Photorealistic vertical 9:16 photo, first-person POV of a cyclist on a busy street near Termini station, Rome, clear winter morning. In the lower center of the frame: city-bike handlebars with a smartphone in a black handlebar mount, upright, facing the camera, in sharp focus, about one third of the frame width. The phone screen is one completely flat, uniform, pure bright green (#00FF00) rectangle: no icons, no text, no reflections, nothing covering it. Both hands on the grips, anatomically correct, navy jacket sleeves. Just ahead on the right a parked car door is swinging open; on the left a delivery van passes very close; double-parked cars, scooters, a white Rome taxi ahead. Traffic drives on the right. Moment of danger, slight motion blur on the vehicles only. Smartphone photo look, natural colors. The top third is simple blue sky and building tops. No other green objects near the phone. No readable text, no logos, no recognizable faces, unreadable plates.
```
