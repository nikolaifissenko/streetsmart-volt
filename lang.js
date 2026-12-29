/* lang.js — lingua del telefono: italiano, inglese (dizionari I18N nei vari file), francese, spagnolo, tedesco (qui sotto).
   Qualunque altra lingua → inglese. Una chiave che manca qui esce in inglese. Righe: chiave|francese|spagnolo|tedesco */
const LANG = (l => ['it', 'en', 'fr', 'es', 'de'].includes(l) ? l : 'en')((navigator.language || navigator.userLanguage || 'it').toLowerCase().slice(0, 2));
const LOCALE = { it: 'it-IT', en: 'en-GB', fr: 'fr-FR', es: 'es-ES', de: 'de-DE' }[LANG];
const LANG_ROWS = `
route.up|{n} m de montée|{n} m de subida|{n} m Anstieg
stat.total|rues|calles|Straßen
stat.mapped|sur la carte|en el mapa|auf der Karte
stat.verified|vérifiées|verificadas|geprüft
stat.danger|dangereuses|peligrosas|gefährlich
stat.safe|sûres|seguras|sicher
nav.aria|Navigation principale|Navegación principal|Hauptnavigation
nav.mappa|Carte|Mapa|Karte
nav.segnala|Signaler|Avisar|Melden
nav.sentinelle|Sentinelles|Centinelas|Sentinels
install.text|Utilise StreetSmart comme appli : c'est gratuit|Usa StreetSmart como app: es gratis|Nutze StreetSmart als App: kostenlos
install.btn|Installer|Instalar|Installieren
install.ios|Pour l'avoir en appli : touche Partager ⬆︎ puis « Sur l'écran d'accueil »|Para tenerla como app: toca Compartir ⬆︎ y «Añadir a pantalla de inicio»|Als App: Teilen ⬆︎ antippen, dann „Zum Home-Bildschirm“
privacy.link|Confidentialité|Privacidad|Datenschutz
welcome.title|Roule plus en sécurité|Pedalea más seguro|Sicherer Rad fahren
welcome.colors|Chaque rue a une couleur selon son danger à vélo :|Cada calle tiene un color según su peligro en bici:|Jede Straße hat eine Farbe, je nachdem wie gefährlich sie mit dem Rad ist:
welcome.route|Touche le bouton vert <b>🚲 Emmène-moi en sécurité</b> : on te donne l'itinéraire qui évite les rues dangereuses.|Toca el botón verde <b>🚲 Llévame seguro</b>: te damos la ruta que evita las calles peligrosas.|Tippe auf den grünen Knopf <b>🚲 Bring mich sicher hin</b>: Du bekommst die Route, die gefährliche Straßen meidet.
welcome.go|Commencer|Empezar|Los
search.placeholder|Cherche ville, rue ou adresse…|Busca ciudad, calle o dirección…|Ort, Straße oder Adresse suchen…
sidebar.filters|Filtres|Filtros|Filter
sidebar.filterByClass|Filtrer par couleur|Filtrar por color|Nach Farbe filtern
sidebar.legend|Légende|Leyenda|Legende
legend.nero|Noir — extrêmement dangereux|Negro — peligro extremo|Schwarz — extrem gefährlich
legend.rosso|Rouge — trafic intense|Rojo — mucho tráfico|Rot — starker Verkehr
legend.giallo|Jaune — sans piste cyclable|Amarillo — sin carril bici|Gelb — kein Radweg
legend.blu|Bleu — zone limitée / piétonne|Azul — zona restringida / peatonal|Blau — verkehrsberuhigt / Fußgängerzone
legend.verde|Vert — piste cyclable|Verde — carril bici|Grün — Radweg vorhanden
sidebar.byDistrict|Par quartier|Por distrito|Nach Bezirk
sidebar.streetsOnMap|Rues sur la carte|Calles en el mapa|Straßen auf der Karte
sort.danger|Dangereuses|Peligrosas|Gefährlich
sort.safe|Sûres|Seguras|Sicher
sort.alpha|A–Z|A–Z|A–Z
sidebar.close|Fermer|Cerrar|Schließen
map.loading|Chargement des rues...|Cargando calles...|Straßen werden geladen...
map.resetView|Vue complète|Vista completa|Gesamtansicht
map.myLocation|Ma position|Mi ubicación|Mein Standort
segnala.tapHint|Touche pour placer un repère|Toca para poner un punto|Tippen, um einen Punkt zu setzen
segnala.barDefault|Touche la carte pour placer un repère, puis remplis le formulaire|Toca el mapa para poner un punto y rellena el formulario|Auf die Karte tippen, dann das Formular ausfüllen
segnala.eyebrow|Signaler|Avisar|Melden
segnala.title|Signale une rue|Avisa de una calle|Straße melden
segnala.sub|Touche la rue sur la carte, choisis comment elle est et envoie. C'est tout.|Toca la calle en el mapa, elige cómo es y envía. Listo.|Straße auf der Karte antippen, Farbe wählen, senden. Fertig.
segnala.streetName|Nom de la rue *|Nombre de la calle *|Straßenname *
segnala.streetNamePh|Ex. Via Merulana|Ej. Via Merulana|Z. B. Via Merulana
segnala.neighborhood|Quartier *|Barrio *|Viertel *
segnala.neighborhoodPh|Ex. Esquilino|Ej. Esquilino|Z. B. Esquilino
segnala.district|Arrondissement|Distrito|Bezirk
segnala.howIsIt|Comment est cette rue ? *|¿Cómo es esta calle? *|Wie ist diese Straße? *
color.nero|Noir|Negro|Schwarz
color.nero.desc|À éviter|Evitar|Meiden
color.rosso|Rouge|Rojo|Rot
color.rosso.desc|Dangereuse|Peligrosa|Gefährlich
color.giallo|Jaune|Amarillo|Gelb
color.giallo.desc|Attention|Atención|Vorsicht
color.verde|Vert|Verde|Grün
color.verde.desc|Sûre|Segura|Sicher
color.blu|Bleu|Azul|Blau
color.blu.desc|Calme|Tranquila|Ruhig
segnala.colorError|Choisis une couleur pour continuer|Elige un color para continuar|Bitte eine Farbe wählen
segnala.why|Pourquoi cette couleur ?|¿Por qué este color?|Warum diese Farbe?
segnala.whyPh|Ex. 4 voies, trafic rapide, pas de piste, carrefour dangereux...|Ej. 4 carriles, tráfico rápido, sin carril bici, cruce peligroso...|Z. B. 4 Spuren, schneller Verkehr, kein Radweg, gefährliche Kreuzung...
segnala.instagram|Ton Instagram|Tu Instagram|Dein Instagram
segnala.submit|Envoyer|Enviar|Senden
segnala.sending|Envoi...|Enviando...|Wird gesendet...
segnala.disclaimer|Pas de spam. Données utilisées uniquement pour la base StreetSmart.|Sin spam. Los datos se usan solo para la base de StreetSmart.|Kein Spam. Daten nur für die StreetSmart-Datenbank.
segnala.successTitle|Signalement envoyé.|Aviso enviado.|Meldung gesendet.
segnala.successText|Merci : on la vérifie et on l'ajoute à la base à ton nom.|Gracias: la verificamos y la añadimos a la base con tu nombre.|Danke: Wir prüfen sie und tragen sie unter deinem Namen ein.
segnala.another|Signaler une autre rue|Avisar de otra calle|Weitere Straße melden
sentinelle.eyebrow|Communauté|Comunidad|Community
sentinelle.title|Deviens Sentinelle.|Hazte Centinela.|Werde Sentinel.
sentinelle.sub|Les 100 premiers cyclistes qui valident plus de 10 rues entrent dans l'histoire du projet. Leur nom reste dans la base pour toujours.|Los primeros 100 ciclistas que validen más de 10 calles serán parte de la historia del proyecto. Su nombre queda en la base para siempre.|Die ersten 100 Radfahrer, die mehr als 10 Straßen prüfen, werden Teil der Projektgeschichte. Ihr Name bleibt für immer in der Datenbank.
sentinelle.counterLabel|Sentinelles actives sur 100|Centinelas activos de 100|Aktive Sentinels von 100
sentinelle.counterSub|{n} places restantes|Quedan {n} plazas|Noch {n} Plätze
sentinelle.fullName|Nom et prénom *|Nombre y apellidos *|Vor- und Nachname *
sentinelle.instagram|Instagram *|Instagram *|Instagram *
sentinelle.city|Ville *|Ciudad *|Stadt *
sentinelle.why|Pourquoi veux-tu devenir Sentinelle ?|¿Por qué quieres ser Centinela?|Warum möchtest du Sentinel werden?
sentinelle.whyPh|Facultatif, mais ça nous intéresse|Opcional, pero nos encantaría saberlo|Optional, aber es interessiert uns
sentinelle.submit|Rejoindre le projet|Unirme al proyecto|Mitmachen
sentinelle.sending|Envoi...|Enviando...|Wird gesendet...
sentinelle.disclaimer|Pas de spam. Tes données servent uniquement au projet StreetSmart.|Sin spam. Tus datos se usan solo para el proyecto StreetSmart.|Kein Spam. Deine Daten nur für das StreetSmart-Projekt.
sentinelle.successTitle|C'est fait.|Ya estás dentro.|Du bist dabei.
sentinelle.successText|On te contacte bientôt sur Instagram.<br>En attendant, continue à pédaler.|Te contactaremos pronto por Instagram.<br>Mientras tanto, sigue pedaleando.|Wir melden uns bald auf Instagram.<br>Bis dahin: weiterradeln.
footer.tagline|Base de données pour la sécurité à vélo|Base de datos para la seguridad ciclista|Datenbank für sicheres Radfahren
footer.by|Un projet de|Un proyecto de|Ein Projekt von
common.select|Choisir|Elegir|Auswählen
toast.geoUnsupported|Géolocalisation non disponible|Geolocalización no disponible|Standortbestimmung nicht verfügbar
toast.geoFailed|Position introuvable|No encuentro tu ubicación|Standort nicht gefunden
toast.linkCopied|Lien copié|Enlace copiado|Link kopiert
toast.appInstalled|Appli installée !|¡App instalada!|App installiert!
toast.submitError|Erreur d'envoi. Réessaie ou écris-nous @streetsmart.nav|Error de envío. Inténtalo de nuevo o escríbenos @streetsmart.nav|Fehler beim Senden. Versuch es erneut oder schreib uns @streetsmart.nav
toast.noCommunity|{city} : pas encore de signalements|{city}: aún no hay avisos|{city}: noch keine Meldungen
toast.tilesFailed|{n} zone(s) non chargée(s) : vérifie la connexion et recharge|{n} zona(s) sin cargar: revisa la conexión y recarga|{n} Gebiet(e) nicht geladen: Verbindung prüfen und neu laden
map.noZonesLoaded|Aucune zone chargée (connexion absente ou instable)|Ninguna zona cargada (sin conexión o inestable)|Nichts geladen (keine oder instabile Verbindung)
map.yourLocation|Ta position|Tu ubicación|Dein Standort
route.bigButton|Emmène-moi en sécurité|Llévame seguro|Bring mich sicher hin
route.title|Où veux-tu aller ?|¿Adónde quieres ir?|Wohin möchtest du?
route.inputPh|Rue et numéro, ou un lieu|Calle y número, o un lugar|Straße und Nummer oder ein Ort
route.locating|Je cherche où tu es…|Buscando dónde estás…|Standort wird gesucht…
route.tapStart|Position introuvable : écris ton départ ou touche la carte.|No encuentro tu ubicación: escribe desde dónde sales o toca el mapa.|Standort nicht gefunden: Startort eingeben oder auf die Karte tippen.
route.askStart|Écris ton départ ou touche la carte.|Escribe desde dónde sales o toca el mapa.|Startort eingeben oder auf die Karte tippen.
route.titleStart|D'où pars-tu ?|¿Desde dónde sales?|Wo startest du?
route.inputPhStart|Adresse ou lieu de départ|Dirección o lugar de salida|Startadresse oder Ort
route.from|De|Desde|Von
route.change|changer|cambiar|ändern
route.myPos|ta position|tu ubicación|dein Standort
route.mapPoint|point sur la carte|punto en el mapa|Punkt auf der Karte
prof.title|Comment roules-tu ?|¿Cómo pedaleas?|Wie fährst du?
prof.local|Tes réponses restent sur ce téléphone.|Tus respuestas se quedan en este teléfono.|Deine Antworten bleiben auf diesem Handy.
prof.save|Enregistrer|Guardar|Speichern
prof.cancel|Annuler|Cancelar|Abbrechen
prof.clear|Supprimer le profil|Borrar perfil|Profil löschen
prof.vehicle|Avec quoi roules-tu ?|¿Con qué vas?|Womit fährst du?
prof.kids|Roules-tu avec des enfants ?|¿Vas con niños?|Fährst du mit Kindern?
prof.yes|Oui|Sí|Ja
prof.no|Non|No|Nein
prof.conf|Et dans le trafic ?|¿Cómo te sientes entre el tráfico?|Wie fühlst du dich im Verkehr?
prof.low|Je l'évite|Lo evito|Meide ich
prof.mid|Moyen|Regular|Geht so
prof.high|À l'aise|Cómodo|Sicher
prof.kidsMono|Passagers interdits en trottinette : valable avec vélo ou vélo électrique.|No se admiten pasajeros en patinete: vale para bici o e-bike.|Mitfahrer sind auf E-Scootern verboten: gilt für Rad oder E-Bike.
prof.tease|Comment roules-tu ? 3 questions|¿Cómo pedaleas? 3 preguntas|Wie fährst du? 3 kurze Fragen
prof.close|Fermer|Cerrar|Schließen
prof.kidsOn|Avec enfants : plus calme, à {v} km/h|Con niños: más tranquilo, a {v} km/h|Mit Kindern: ruhiger, mit {v} km/h
prof.kidsNote|On part du trajet le plus calme, avec des temps plus longs. Ce n'est pas une garantie : roule toujours avec prudence.|Partimos de la ruta más tranquila, con tiempos más lentos. No es una garantía: pedalea siempre con cuidado.|Wir beginnen mit der ruhigsten Route und längeren Zeiten. Keine Garantie: immer vorsichtig fahren.
prof.saved|Profil enregistré sur ce téléphone|Perfil guardado en este teléfono|Profil auf diesem Handy gespeichert
route.needStart|Touche d'abord ton départ sur la carte.|Toca primero en el mapa desde dónde sales.|Tippe zuerst deinen Start auf der Karte an.
route.you|Toi|Tú|Du
route.arrive|Arrivée|Llegada|Ziel
route.searching|Recherche…|Buscando…|Suche…
route.addNum|Ajoute le numéro pour arriver au point exact.|Añade el número para llegar al punto exacto.|Hausnummer ergänzen für den genauen Ort.
route.nearNum|Le {n} n'existe pas dans les données : voici le plus proche|El {n} no consta: este es el más cercano|Nr. {n} nicht gefunden: das ist die nächste
route.goAddr|Emmène-moi ici en sécurité|Llévame aquí seguro|Bring mich sicher hierher
route.walkBit|Un court tronçon est en sens interdit : descends et pousse le vélo.|Un tramo corto va en sentido contrario: bájate y lleva la bici a pie.|Ein kurzes Stück geht gegen die Einbahnstraße: absteigen und schieben.
route.station|Gare|Estación|Bahnhof
route.noMatch|Introuvable. Écris-le autrement ou touche la carte.|No encontrado. Escríbelo de otra forma o toca el mapa.|Nicht gefunden. Anders schreiben oder auf die Karte tippen.
route.computing|Je cherche le trajet le plus sûr…|Buscando el camino más seguro…|Der sicherste Weg wird gesucht…
route.noRoute|Pas de trajet possible. Essaie un point voisin.|No encuentro ruta. Prueba un punto cercano.|Kein Weg gefunden. Versuch einen Punkt in der Nähe.
route.tooFar|Touche plus près d'une rue.|Toca más cerca de una calle.|Näher an einer Straße tippen.
route.resultTitle|Choisis ton trajet|Elige tu ruta|Route wählen
route.bikePath|piste cyclable|carril bici|Radweg
route.mode.safe|Calme|Tranquila|Ruhig
route.mode.bal|Équilibré|Equilibrada|Ausgewogen
route.mode.fast|Rapide|Más rápida|Schnellste
route.share|Partager|Compartir|Teilen
route.copy|Copier le lien|Copiar enlace|Link kopieren
route.copied|Copié ✓|Copiado ✓|Kopiert ✓
route.orTap|Tu peux aussi toucher le point sur la carte.|También puedes tocar el punto en el mapa.|Du kannst auch auf die Karte tippen.
route.recent|Récents|Recientes|Zuletzt
route.sumSafe|{p} % sûr|{p} % seguro|{p} % sicher
route.sumDanger|{n} tronçons dangereux|{n} tramos peligrosos|{n} Gefahrenstellen
route.sumDanger1|1 tronçon dangereux|1 tramo peligroso|1 Gefahrenstelle
route.sumNone|aucun tronçon dangereux|ningún tramo peligroso|keine gefährlichen Abschnitte
route.dangerTap|Touche une rue pour la voir sur la carte :|Toca una calle para verla en el mapa:|Straße antippen, um sie auf der Karte zu sehen:
route.start|Départ|Salida|Start
route.swap|Retour|Vuelta|Rückweg
route.collapse|Réduire|Reducir|Einklappen
route.expand|Voir les détails|Ver detalles|Details anzeigen
route.dangerTip|Si tu ne te sens pas en sécurité, descends et pousse le vélo.|Si no te sientes seguro, bájate y lleva la bici a pie.|Wenn du dich unsicher fühlst: absteigen und schieben.
route.dangerMore|et {n} autres|y {n} más|und {n} weitere
route.modeDesc.safe|Préfère les rues vertes et jaunes, même si c'est plus long|Prefiere calles verdes y amarillas, aunque sea más larga|Bevorzugt grüne und gelbe Straßen, auch wenn es länger dauert
route.modeDesc.bal|Presque aussi rapide, mais évite beaucoup de rues rouges|Casi igual de rápida, pero evita muchas calles rojas|Fast so schnell, meidet aber viele rote Straßen
route.modeDesc.fast|Le moins de temps : ignore les couleurs, même rouge et noir|El menor tiempo: ignora los colores, incluso rojo y negro|Kürzeste Zeit: ignoriert Farben, auch Rot und Schwarz
route.new|Nouveau trajet|Nueva ruta|Neue Route
route.close|Fermer|Cerrar|Schließen
route.report|signaler|avisar|melden
route.veh.bici|Vélo|Bici|Rad
route.veh.ebike|Électrique|E-bike|E-Bike
route.veh.mono|Trottinette|Patinete|E-Scooter
route.monoNero|Le trajet passe par une voie rapide : interdite aux trottinettes, descends et marche sur ce tronçon.|La ruta usa una vía rápida: prohibida para patinetes, bájate y camina ese tramo.|Die Route nutzt eine Schnellstraße: für E-Scooter verboten, dort absteigen und gehen.
popup.report|Signaler|Avisar|Melden
popup.share|Partager|Compartir|Teilen
popup.goHere|Emmène-moi ici|Llévame aquí|Bring mich hierher
popup.verified|Vérifiée par {n} signalements réels|Verificada por {n} avisos reales|Durch {n} echte Meldungen geprüft
popup.verified1|Vérifiée par 1 signalement réel|Verificada por 1 aviso real|Durch 1 echte Meldung geprüft
popup.auto|Classement automatique (OSM), pas encore vérifié|Clasificación automática (OSM), aún sin verificar|Automatische Einstufung (OSM), noch nicht geprüft
popup.manual|Mise à jour à la main par StreetSmart|Actualizada a mano por StreetSmart|Von StreetSmart manuell aktualisiert
popup.otherSections|Autres tronçons signalés avec une note différente|Otros tramos con valoración distinta|Andere Abschnitte mit anderer Bewertung
meta.updated|Données mises à jour le {d}|Datos actualizados el {d}|Daten vom {d}
search.result|résultat|resultado|Ergebnis
search.results|résultats|resultados|Ergebnisse
streetList.showMore|Voir {n} rues de plus|Ver {n} calles más|{n} weitere Straßen zeigen
map.error|Erreur : {msg}|Error: {msg}|Fehler: {msg}
segnala.lookingUp|Recherche de l'adresse...|Buscando la dirección...|Adresse wird gesucht...
segnala.locationSelected|Point choisi|Punto elegido|Punkt gewählt
segnala.locationManual|<strong>Point choisi</strong> &middot; remplis les champs à la main|<strong>Punto elegido</strong> &middot; rellena los campos a mano|<strong>Punkt gewählt</strong> &middot; Felder von Hand ausfüllen
ig.title|📲 Gratuit, comme une appli|📲 Gratis, como app|📲 Kostenlos als App
ig.btn|📲 Installer l'appli|📲 Instalar la app|📲 App installieren
ig.how|Comment|Cómo|So geht's
ig.oneTap|Un geste et elle est avec tes applis, avec son icône.|Un toque y está con tus apps, con su icono.|Einmal tippen und sie liegt mit eigenem Symbol bei deinen Apps.
ig.ios1|Touche {share} <b>Partager</b> (dans la barre de Safari, ou sous <b>···</b>)|Toca {share} <b>Compartir</b> (en la barra de Safari o en <b>···</b>)|{share} <b>Teilen</b> antippen (in Safaris Leiste oder unter <b>···</b>)
ig.ios2|Fais défiler et touche {add} <b>Sur l'écran d'accueil</b>|Desliza y toca {add} <b>Añadir a pantalla de inicio</b>|Scrollen und {add} <b>Zum Home-Bildschirm</b> antippen
ig.ios3|Touche <b>Ajouter</b> : l'icône StreetSmart est sur ton écran d'accueil|Toca <b>Añadir</b>: el icono de StreetSmart está en tu pantalla de inicio|<b>Hinzufügen</b> antippen: Das StreetSmart-Symbol ist auf dem Home-Bildschirm
ig.iosOther1|Touche {share} <b>Partager</b> à côté de l'adresse, en haut|Toca {share} <b>Compartir</b> junto a la dirección, arriba|{share} <b>Teilen</b> oben neben der Adresse antippen
ig.iosNote|Tu ne trouves pas ? Ouvre streetsmartnav.com dans Safari.|¿No lo encuentras? Abre streetsmartnav.com en Safari.|Nicht gefunden? streetsmartnav.com in Safari öffnen.
ig.and1|Touche le menu du navigateur <b>⋮</b>|Toca el menú del navegador <b>⋮</b>|Browsermenü <b>⋮</b> antippen
ig.and2|Touche <b>Installer l'application</b> ou <b>Ajouter à l'écran d'accueil</b>|Toca <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>|<b>App installieren</b> oder <b>Zum Startbildschirm hinzufügen</b> antippen
ig.inapp|Tu es dans le navigateur de {app} : impossible d'installer d'ici.|Estás en el navegador de {app}: desde aquí no se puede instalar.|Du bist im Browser von {app}: Hier geht die Installation nicht.
ig.inapp1|Touche <b>···</b> ou <b>⋮</b> en haut à droite|Toca <b>···</b> o <b>⋮</b> arriba a la derecha|<b>···</b> oder <b>⋮</b> oben rechts antippen
ig.inapp2iOS|Touche <b>Ouvrir dans Safari</b> (ou « Ouvrir dans le navigateur »)|Toca <b>Abrir en Safari</b> (o «Abrir en el navegador»)|<b>In Safari öffnen</b> antippen (oder „Im Browser öffnen“)
ig.inapp2|Touche <b>Ouvrir dans le navigateur</b> (ou « Ouvrir dans Chrome »)|Toca <b>Abrir en el navegador</b> (o «Abrir en Chrome»)|<b>Im Browser öffnen</b> antippen (oder „In Chrome öffnen“)
ig.inapp3|Puis touche à nouveau « Comment »|Luego toca «Cómo» otra vez|Dann erneut „So geht's“ antippen
ig.copy|Copier le lien|Copiar enlace|Link kopieren
ig.copied|Lien copié : colle-le dans ton navigateur|Enlace copiado: pégalo en tu navegador|Link kopiert: im Browser einfügen
it.town|commune|municipio|Ort
it.far|Trop loin pour un trajet à vélo : {n} km maximum à vol d'oiseau.|Demasiado lejos para ir en bici: máximo {n} km en línea recta.|Zu weit für eine Radroute: höchstens {n} km Luftlinie.
it.zoom|Zoome sur la carte pour voir la liste des rues.|Acerca el mapa para ver la lista de calles.|Karte vergrößern, um die Straßenliste zu sehen.
it.offline|Impossible de charger les rues. Vérifie ta connexion.|No se pueden cargar las calles. Revisa la conexión.|Straßen können nicht geladen werden. Verbindung prüfen.
nav.start|Démarrer|Iniciar navegación|Navigation starten
nav.exit|Quitter|Salir|Ende
nav.overview|Vue d'ensemble|Vista general|Übersicht
nav.resume|Reprendre|Reanudar|Fortsetzen
nav.mute|Voix|Voz|Stimme
nav.vAll|Toutes les indications|Todas las indicaciones|Alle Ansagen
nav.vAllSub|Virages, dangers et signalements|Giros, peligros y avisos|Abbiegen, Gefahren und Meldungen
nav.vAlerts|Alertes seulement|Solo alertas|Nur Warnungen
nav.vAlertsSub|Dangers, signalements, recalcul et arrivée. Pas les virages|Peligros, avisos, recálculo y llegada. Sin giros|Gefahren, Meldungen, Neuberechnung und Ziel. Kein Abbiegen
nav.vOff|Voix coupée|Voz apagada|Stimme aus
nav.vOffSub|Écran seulement, plus vibration si le téléphone le permet|Solo pantalla, y vibración si el teléfono la admite|Nur Bildschirm, plus Vibration, falls möglich
nav.eta|arrivée|llegada|an
nav.min|min|min|Min.
nav.km|km|km|km
nav.safetyTitle|Avant de partir|Antes de salir|Bevor es losgeht
nav.safetyText|Fixe le téléphone au guidon et n'y touche pas en roulant : la voix te dit où tourner. Les indications sont une aide : respecte toujours les panneaux et le trafic.|Fija el teléfono al manillar y no lo toques mientras pedaleas: la voz te dice dónde girar. Las indicaciones son una ayuda: respeta siempre las señales y el tráfico.|Befestige das Handy am Lenker und berühre es nicht beim Fahren: Die Stimme sagt dir, wo du abbiegst. Die Ansagen sind nur eine Hilfe: Beachte immer Schilder und Verkehr.
nav.safetyOk|Compris, on y va|Entendido, vamos|Verstanden, los
nav.noGps|La navigation a besoin du GPS : active-le dans les réglages du navigateur.|La navegación necesita el GPS: actívalo en los ajustes del navegador.|Die Navigation braucht GPS: in den Browser-Einstellungen aktivieren.
nav.waitGps|Recherche du GPS…|Buscando GPS…|GPS wird gesucht…
nav.turn.right|Tourne à droite|Gira a la derecha|Rechts abbiegen
nav.turn.left|Tourne à gauche|Gira a la izquierda|Links abbiegen
nav.turn.slightRight|Serre à droite|Mantente a la derecha|Rechts halten
nav.turn.slightLeft|Serre à gauche|Mantente a la izquierda|Links halten
nav.turn.sharpRight|Tourne franchement à droite|Giro cerrado a la derecha|Scharf rechts abbiegen
nav.turn.sharpLeft|Tourne franchement à gauche|Giro cerrado a la izquierda|Scharf links abbiegen
nav.turn.straight|Continue tout droit|Sigue recto|Geradeaus weiter
nav.turn.uturn|Fais demi-tour|Da la vuelta|Bitte wenden
nav.onto|{a} sur {n}|{a} por {n}|{a} auf {n}
nav.follow|Suis {n}|Sigue por {n}|{n} folgen
nav.arrive|Arrivée|Llegada|Ziel
nav.arrived|Tu es arrivé à destination !|¡Has llegado!|Ziel erreicht!
nav.arrivedSub|Bonne journée, et merci de rouler prudemment.|Buen día, y gracias por pedalear con cuidado.|Schönen Tag, und danke fürs vorsichtige Fahren.
nav.in|Dans {d}, {i}|En {d}, {i}|In {d}: {i}
nav.then|Puis|Luego|Dann
nav.reroute|Recalcul du trajet|Recalculando la ruta|Route wird neu berechnet
nav.rerouteFail|Pas de trajet d'ici : reviens sur une rue proche|No hay ruta desde aquí: vuelve a una calle cercana|Keine Route von hier: zurück auf eine Straße in der Nähe
nav.started|Navigation démarrée. {i}|Navegación iniciada. {i}|Navigation gestartet. {i}
nav.dangerAhead|Attention : dans {d}, tronçon dangereux sur {n}|Atención: en {d}, tramo peligroso en {n}|Achtung: in {d} gefährlicher Abschnitt auf {n}
nav.dangerNow|Tronçon dangereux : {n}|Tramo peligroso: {n}|Gefährlicher Abschnitt: {n}
nav.dangerChip|Danger dans {d}|Peligro en {d}|Gefahr in {d}
nav.m|{n} mètres|{n} metros|{n} Metern
nav.kmv|{n} kilomètres|{n} kilómetros|{n} Kilometern
nav.close|Fermer|Cerrar|Schließen
nav.lockNote|Téléphone en poche ou dans le sac ? Touche 🔒 : l'écran devient noir mais la voix continue. N'appuie pas sur le bouton latéral : téléphone verrouillé, la navigation s'arrête.|¿El teléfono en el bolsillo o la bolsa? Toca 🔒: la pantalla se pone negra pero la voz sigue. No pulses el botón lateral: con el teléfono bloqueado, la navegación se para.|Handy in der Tasche? 🔒 antippen: Der Bildschirm wird schwarz, die Stimme läuft weiter. Seitentaste nicht drücken: Bei gesperrtem Handy stoppt die Navigation.
nav.pocket|Mode poche|Modo bolsillo|Taschenmodus
nav.pocketSub|La voix te guide, même avec la musique. N'appuie pas sur le bouton latéral.|La voz te guía, también con música. No pulses el botón lateral.|Die Stimme führt dich, auch bei Musik. Seitentaste nicht drücken.
nav.pocketHold|Reste appuyé pour revenir à la carte|Mantén pulsado para volver al mapa|Gedrückt halten, um zur Karte zurückzukehren
nav.pocketOn|Mode poche activé|Modo bolsillo activado|Taschenmodus an
nav.pocketNoWake|⚠️ Ce téléphone peut éteindre l'écran tout seul : allonge le verrouillage automatique dans les réglages.|⚠️ Este teléfono puede apagar la pantalla solo: alarga el bloqueo automático en Ajustes.|⚠️ Dieses Handy schaltet den Bildschirm evtl. selbst aus: automatische Sperre in den Einstellungen verlängern.
nav.pocketMuted|La voix était coupée : je l'ai réactivée|La voz estaba apagada: la he activado|Die Stimme war aus: Ich habe sie wieder eingeschaltet
nav.walk|Descends et pousse le vélo ici|Bájate y lleva la bici a pie aquí|Hier absteigen und schieben
nav.rep|Signaler|Avisar|Melden
nav.repQ|Comment est {n} ?|¿Cómo es {n}?|Wie ist {n}?
nav.repNow|Sur la carte : {c}|Ahora en el mapa: {c}|Jetzt auf der Karte: {c}
nav.repListen|🎤 Dis la couleur… ou touche|🎤 Di el color… o toca|🎤 Farbe sagen… oder tippen
nav.repTap|Touche une couleur|Toca un color|Farbe antippen
nav.repMic|🎤 À la voix (coupe la musique)|🎤 Por voz (para la música)|🎤 Per Stimme (stoppt Musik)
nav.repNoHear|Pas compris : touche une couleur|No te he entendido: toca un color|Nicht verstanden: Farbe antippen
nav.repThanks|Merci ! {n} : {c}. On vérifie.|¡Gracias! {n}: {c}. Lo comprobaremos.|Danke! {n}: {c}. Wir prüfen das.
nav.repQueued|Enregistré : envoi dès qu'il y a du réseau|Guardado: se enviará cuando haya cobertura|Gespeichert: wird bei Empfang gesendet
nav.repSay|Merci, signalé|Gracias, avisado|Danke, gemeldet
nav.repNoStreet|Aucune rue à signaler ici|Aquí no hay ninguna calle|Hier gibt es keine Straße zu melden
nav.rb|Au rond-point|En la rotonda|Im Kreisverkehr
nav.rbAt|À {p}|En {p}|Am {p}
nav.rbExit|{at}, prends la {x} sortie|{at}, toma la {x} salida|{at} die {x} Ausfahrt nehmen
nav.rbExitOnto|{at}, prends la {x} sortie sur {n}|{at}, toma la {x} salida por {n}|{at} die {x} Ausfahrt auf {n} nehmen
nav.exitSure|Quitter ?|¿Salir?|Beenden?
nav.cancel|Annuler|Cancelar|Abbrechen
nav.gpsWeak|GPS faible|GPS débil|Schwaches GPS
live.buca|Nid-de-poule|Bache|Schlagloch
live.cantiere|Travaux|Obras|Baustelle
live.auto|Voiture sur la piste|Coche en el carril bici|Auto auf Radweg
live.ostacolo|Obstacle ou verre|Obstáculo o cristales|Hindernis oder Glas
live.title|Qu'y a-t-il ici ?|¿Qué hay aquí?|Was ist hier?
live.sub|Les autres cyclistes le verront tout de suite|Otros ciclistas lo verán enseguida|Andere sehen es sofort
live.btn|Signale un danger là où tu es|Avisa de un peligro donde estás|Gefahr an deinem Standort melden
live.thanks|Signalé, merci !|¡Avisado, gracias!|Gemeldet, danke!
live.err|Non envoyé : réessaie bientôt|No enviado: inténtalo en un momento|Nicht gesendet: gleich noch einmal versuchen
live.limit|Beaucoup de signalements : réessaie dans une heure|Muchos avisos: inténtalo en una hora|Sehr viele Meldungen: in einer Stunde erneut versuchen
live.gps|Il faut ta position : active le GPS|Hace falta tu ubicación: activa el GPS|Dein Standort wird gebraucht: GPS einschalten
live.ask|{x} : toujours là ?|{x}: ¿sigue ahí?|{x}: noch da?
live.yes|Oui|Sí|Ja
live.no|Plus là|Ya no está|Weg
live.voted|Merci !|¡Gracias!|Danke!
live.n1|signalé par 1 personne|avisado por 1 persona|von 1 Person gemeldet
live.nn|signalé par {n} personnes|avisado por {n} personas|von {n} Personen gemeldet
live.now|à l'instant|ahora mismo|gerade eben
live.min|il y a {n} min|hace {n} min|vor {n} Min.
live.h|il y a {n} h|hace {n} h|vor {n} Std.
live.d|il y a {n} jours|hace {n} días|vor {n} Tagen
live.ahead|Dans {d}, {x} sur ton trajet|En {d}, {x} en tu ruta|In {d}: {x} auf deiner Route
live.or|Ou un danger ici :|O un peligro aquí:|Oder eine Gefahr hier:
stop.add|+ Étape|+ Parada|+ Stopp
stop.title|Où t'arrêtes-tu ?|¿Dónde paras?|Wo hältst du an?
stop.max|{n} étapes maximum|Máximo {n} paradas|Höchstens {n} Stopps
stop.fail|Impossible de passer par là|No se puede pasar por ahí|Dort geht es nicht durch
stop.remove|Retirer {n}|Quitar {n}|{n} entfernen
stop.nav|Étape : {n}|Parada: {n}|Stopp: {n}
stop.reached|Étape atteinte : {n}|Parada alcanzada: {n}|Stopp erreicht: {n}
stop.skip|Sauter l'étape : {n}|Saltar parada: {n}|Stopp überspringen: {n}
trip.share|Partager l'arrivée|Compartir llegada|Ankunft teilen
trip.text|J'arrive à vélo : {n}, vers {h}.|Voy de camino en bici: {n}, sobre las {h}.|Ich komme mit dem Rad: {n}, gegen {h}.
trip.textNo|J'arrive à vélo, vers {h}.|Voy de camino en bici, sobre las {h}.|Ich komme mit dem Rad, gegen {h}.
trip.on|Arrivée partagée, mise à jour automatique|Llegada compartida, se actualiza sola|Ankunft geteilt, aktualisiert sich selbst
trip.copied|Lien copié : envoie-le à qui t'attend|Enlace copiado: envíalo a quien te espera|Link kopiert: an die Wartenden schicken
home.where|On va où ?|¿Adónde vas?|Wohin?
home.home|Maison|Casa|Zuhause
home.work|Travail|Trabajo|Arbeit
home.menu|Menu|Menú|Menü
home.pick|Choisir sur la carte|Elegir en el mapa|Auf der Karte wählen
home.setHome|Où habites-tu ?|¿Dónde vives?|Wo wohnst du?
home.setWork|Où travailles-tu ?|¿Dónde trabajas?|Wo arbeitest du?
home.edit|Modifier {x}|Editar {x}|{x} bearbeiten
home.saved|{x} enregistré sur ce téléphone|{x} guardado en este teléfono|{x} auf diesem Handy gespeichert
home.tapMap|Touche le point sur la carte|Toca el punto en el mapa|Punkt auf der Karte antippen
home.arr|arrivée {h}|llegada {h}|an {h}
`;
const I18N_EXTRA = { fr: {}, es: {}, de: {} };
LANG_ROWS.trim().split('\n').forEach(r => { const c = r.split('|'); ['fr', 'es', 'de'].forEach((l, i) => { I18N_EXTRA[l][c[0]] = c[i + 1]; }); });
const ORDINAL = n => LANG === 'fr' ? n + (n === 1 ? 're' : 'e') : LANG === 'es' ? n + '.ª' : LANG === 'de' ? n + '.' : LANG === 'it' ? n + 'ª'
  : n + ([, 'st', 'nd', 'rd'][n % 10 > 3 || Math.floor(n / 10) === 1 ? 0 : n % 10] || 'th');
