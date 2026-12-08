---
title: "Urmărește-ți petițiile cu o sarcină programată în Claude"
slug: "urmarirea-petitiilor"
description: "Un asistent AI care revine săptămânal la autorități până primești răspuns: sarcina pe care o folosim, explicată pas cu pas, și cum îți faci propria variantă."
category: "ghid-practic"
publishedAt: "2026-12-03"
featured: false
image: "/guides/urmarirea-petitiilor.png"
---

O petiție trimisă e abia începutul. Autoritatea trebuie să răspundă în 30 de zile de la înregistrare (art. 8 din OG 27/2002) și poate prelungi termenul cu cel mult 15 zile (art. 9). În practică, multe petiții primesc doar o confirmare fără număr de înregistrare, iar altele nu primesc nimic. Ca problema să nu se piardă, cineva trebuie să revină: să ceară stadiul, să ceară numărul, să trimită o petiție nouă când termenul trece. Aici renunță cei mai mulți.

Partea asta o poate face un asistent AI în locul tău, în fiecare săptămână, cu o **sarcină programată** în Claude. Îți arătăm sarcina pe care o folosim noi, versiunea bazată pe ea, pe care ți-o poate crea Claude, și cum îți faci propria variantă.

## Ce face sarcina

O dată pe săptămână (noi am ales lunea dimineața), sarcina:

1. ia de pe Civiti problemele tale active, precum și problemele raportate de alții, dacă ai trimis petiții pentru ele (pe acestea le găsește în Gmail, după linkul lor de pe civiti.ro);
2. caută în Gmail petițiile trimise pentru fiecare problemă și răspunsurile autorităților: confirmări, numere de înregistrare, termene;
3. decide, separat pentru fiecare autoritate, ce urmează;
4. scrie emailurile cu skill-ul civiti-petitions, în registrul formal al unei petiții, și le lasă ca ciorne în Gmail sau le trimite, cum alegi tu;
5. îți scrie un raport, dar numai când s-a întâmplat ceva: un email nou, un răspuns, o decizie pe care trebuie s-o iei tu.

## Ce îți trebuie

- **Un abonament Claude plătit.** Sarcinile programate sunt disponibile în abonamentele Pro, Max, Ultra, Team și Enterprise, în Claude Desktop (în Cowork) și în noua interfață Claude. Le găsești la „Scheduled”, în bara din stânga.
- **Conectorul Civiti, cu contul tău**, ca sarcina să vadă problemele tale.
- **Skill-ul civiti-petitions.** În el sunt modelele de petiții, temeiurile legale, formatul emailului și verificarea de dinaintea trimiterii. Fără el, sarcina nu scrie petițiile după aceleași reguli.
- **Conectorul Gmail.** Din el află sarcina ce ai trimis și ce ți-au răspuns autoritățile, și tot prin el pregătește sau trimite emailurile. Cu alt serviciu de email nu am încercat-o.

Dacă nu ai încă conectorul Civiti și skill-ul, începe cu ghidul [Conectează Civiti la asistentul tău AI](/ghid/asistent-ai).

## Cum decide ce trimite

La fiecare rulare, sarcina ia autoritățile pe rând și aplică prima regulă care se potrivește, în ordinea de mai jos. Numele regulii apare și în raport, în engleză, ca în skill.

- **HOLD**, când autoritatea a dat un răspuns final, a refuzat, spune că nu e competentă sau îți cere ceva ce doar tu poți da. Sarcina nu-i mai scrie: îți citează răspunsul autorității și te întreabă cum vrei să continui.
- **PROGRESS**, când petiția are număr de înregistrare, problema nu e rezolvată, iar autoritatea e încă în termen sau ți-a răspuns după ultimul email. Sarcina cere în fiecare săptămână stadiul petiției, cu numărul ei.
- **ASKNR**, când autoritatea a confirmat primirea sau a răspuns, dar fără număr de înregistrare. Sarcina cere în fiecare săptămână numărul.
- **NEW**, când nu i-ai scris încă sau când autoritatea nu a răspuns la ultimul tău email și termenul legal a trecut. Sarcina pregătește o petiție nouă: în primul caz, prima ta petiție către ea; în al doilea, o „Revenire” care citează petițiile și răspunsurile anterioare.
- **WAIT**, când termenul încă curge și nu a venit nimic nou. Sarcina nu trimite nimic și îți spune când expiră termenul.

Un răspuns intermediar, cum ar fi un număr de înregistrare, o prelungire sau „petiția este în curs de soluționare”, nu oprește urmărirea: sarcina îl notează și merge mai departe.

Termenul legal se socotește de la data înregistrării: 30 de zile sau termenul indicat de autoritate, plus prelungirea, dacă a anunțat una. Când data înregistrării nu se știe, sarcina socotește 34 de zile de la trimitere: cele 30 de zile, plus câteva pentru înregistrare.

Două reguli se aplică mereu:

- **Cel puțin 6 zile** între două emailuri către aceeași autoritate despre aceeași problemă.
- **Niciodată aceeași petiție de două ori.** O petiție cu același conținut, primită după ce autoritatea a răspuns, se clasează fără un nou răspuns (art. 10 din OG 27/2002). De aceea fiecare revenire citează petițiile și răspunsurile anterioare și cere ceva nou: stadiul, măsurile luate, un termen.

La o problemă raportată de altcineva, sarcina scrie doar autorităților cărora le-ai trimis deja o petiție despre ea, și doar ca ciorne.

Sarcina nu se oprește singură. Ca s-o oprești pentru o singură problemă: dacă ai raportat-o tu, marcheaz-o ca rezolvată pe Civiti; dacă nu, scrie la finalul instrucțiunilor sarcinii să nu mai urmărească problema respectivă. Ca s-o oprești de tot, pune-o pe pauză la „Scheduled”.

## Un exemplu, rulare cu rulare

Să zicem că ai pe Civiti o problemă cu mașini parcate pe trotuar, trimisă la Poliția Locală, care poate sancționa, și la primăria de sector, care poate monta stâlpișori.

- **Ziua 0, luni.** Trimiți primele petiții: o sesizare la Poliția Locală și o cerere la primărie.
- **Ziua 2.** Poliția Locală confirmă primirea, cu un număr de înregistrare. Primăria nu răspunde.
- **Zilele 7, 14 și 21.** La fiecare rulare, Poliția Locală primește o cerere privind stadiul petiției, care citează numărul ei (PROGRESS). Pentru primărie, sarcina așteaptă (WAIT) și îți spune că termenul expiră în ziua 34.
- **Ziua 24.** Poliția Locală răspunde că a aplicat amenzi în zonă.
- **Ziua 28.** Sarcina nu-i mai scrie Poliției Locale (HOLD): îți citează răspunsul Poliției Locale și te întreabă cum vrei să continui. Primăria e încă în termen (WAIT).
- **Ziua 35.** Primăria n-a răspuns, iar termenul a trecut. Pleacă o „Revenire” care citează cererea din ziua 0 și cere stadiul, măsurile luate și un termen (NEW).

Raportul din ziua 28 ar arăta cam așa:

> **Mașini parcate pe trotuar**
>
> **Poliția Locală (HOLD).** Răspunsul din ziua 24: „În urma verificărilor efectuate în zonă, au fost aplicate sancțiuni contravenționale.” Le scriem din nou sau socotești partea lor încheiată?
>
> **Primăria de sector (WAIT).** Termenul legal expiră în ziua 34. Dacă nu răspunde, la rularea următoare pleacă o revenire.
>
> Azi nu s-a trimis nimic.

## Cum creezi sarcina

### Cel mai simplu: o creează Claude

Într-o conversație nouă cu Claude, în Claude Desktop, lipește mesajul:

> Creează-mi sarcina programată Civiti. Citește integral https://civiti.ro/ghid/urmarirea-petitiilor.md și urmează pașii.

Claude verifică dacă ai conectorii și skill-ul, te întreabă ce preferi (ciorne sau trimitere, ziua și ora), apoi îți arată numele, programul și instrucțiunile sarcinii. O creează doar după ce confirmi. Dacă ai configurat Civiti cu [ghidul pentru asistent](/ghid/asistent-ai) și ai acceptat atunci urmărirea săptămânală, sarcina există deja.

### Manual

La „Scheduled”, apeși „New task”, apoi „Set up manually” și completezi:

- **Numele:** `Civiti follow-ups`. Păstrează-l exact așa: după numele ăsta își dă seama asistentul că sarcina există deja și nu mai creează alta.
- **Instrucțiunile:** textul din secțiunea „Task instructions” a [fișierului sarcinii](/ghid/urmarirea-petitiilor.md), cu câmpurile dintre paranteze drepte completate. După „Sending mode:” scrie `drafts` sau `send` și păstrează doar rândul modului ales.
- **Frecvența:** săptămânal.
- **Folderul:** niciunul. O sarcină legată de un folder rulează doar cât calculatorul e pornit și Claude Desktop e deschis.
- **Modul de aprobare:** vezi mai jos.

Instrucțiunile sunt în engleză, ca și skill-ul, pentru că sunt scrise pentru asistent. Rapoartele și petițiile le primești în română.

### Ciorne sau trimitere directă

Sarcina pe care o folosim noi trimite emailurile singură și ne trimite apoi un raport, pentru că așa am ales. Pentru început, îți recomandăm **ciornele**: sarcina pregătește emailurile ca ciorne în Gmail, iar tu le citești și le trimiți. Dacă între timp autoritatea răspunde, raportul îți spune că ciorna nu mai e valabilă: o ștergi, nu o trimiți. Când ai încredere în ce scrie, îi spui lui Claude să treacă sarcina pe trimitere directă.

Chiar și la trimiterea directă, prima petiție către o autoritate rămâne ciornă: o trimiți tu, după ce o citești. Așa nu pleacă singură o petiție pentru o problemă pe care poate ai semnalat-o deja pe hârtie sau de pe altă adresă de email. Tot ciorne rămân emailurile despre problemele raportate de alții și cele către o adresă care nu e pe lista de autorități a Civiti, adăugată de cine a raportat problema. Petițiile trimise pe altă cale notează-le la finalul instrucțiunilor sarcinii, alături de deciziile tale.

### Modul de aprobare

Fiecare sarcină are un mod de aprobare („approval mode”). De el depinde dacă sarcina folosește singură uneltele, adică Civiti și Gmail, sau te întreabă de fiecare dată. Când rulează în lipsa ta, o sarcină care trebuie să te întrebe fie te așteaptă, fie se încheie fără să folosească unealta respectivă. După ce o creezi, deschide sarcina la „Scheduled” și verifică modul: poate fi altul decât te-ai aștepta, în funcție de setările contului tău.

Modul de aprobare nu înlocuiește alegerea de mai sus: dacă ai ales ciornele, sarcina nu trimite nimic, oricât de multe ar avea voie să facă singură.

Înainte s-o lași să ruleze singură, rulează sarcina o dată, la cerere, și citește primul raport. Rulările și rapoartele lor le găsești tot la „Scheduled”.

## Fă-ți propria variantă

Sarcina noastră e un exemplu, nu o rețetă. E doar text: o poți schimba, o poți extinde sau poți scrie alta de la zero. Instrucțiunile le editezi la „Scheduled”, în sarcină. Dacă nu vrei să scrii în engleză, îi spui lui Claude în română ce vrei să schimbi și îți rescrie el instrucțiunile.

### Schimb-o pe a noastră

- **Ziua și ora.** Alege momentul în care ai timp să citești raportul.
- **Deciziile tale.** Când sarcina se oprește și te întreabă (HOLD), scrie decizia la finalul instrucțiunilor, ca să nu te mai întrebe. De exemplu: „Primăria de sector a răspuns pe 12 noiembrie că bulevardul e în administrarea Primăriei Capitalei. Pentru problemele de pe bulevard, scrie direct Primăriei Capitalei.”
- **Regulile tale locale.** Noi, de pildă, scriem Administrației Străzilor București doar pentru arterele mari pe care le administrează sau când altă autoritate ne-a trimis acolo.
- **Autoritățile adăugate de tine.** Sarcina scrie autorităților legate de problemă pe Civiti. O adresă pe care ai adăugat-o tu, cum ar fi Brigada Rutieră, primește reveniri doar dacă i-ai trimis deja o petiție pentru aceeași problemă.

### Extinde-o

Câteva idei care folosesc doar unelte pe care conectorul Civiti le are deja:

- **Progresul, pe pagina problemei.** După fiecare răspuns nou, sarcina ți-ar putea propune în raport un comentariu pentru pagina problemei de pe Civiti: numărul de înregistrare și ce a răspuns autoritatea. Îl publici tu sau îi ceri lui Claude să-l publice, ca să-l vadă și cei care susțin problema.
- **Problemele noi din sectorul tău.** O a doua sarcină săptămânală ar putea căuta pe Civiti problemele noi din sectorul tău și ți le-ar trimite, ca să alegi pe care le susții cu o petiție.
- **Pasul următor, după a doua tăcere.** Dacă o autoritate n-a răspuns nici la revenire, sarcina îți poate propune o plângere prealabilă sau o sesizare la Avocatul Poporului, căile din ghidul [Cum să scrii o petiție care nu va fi respinsă](/ghid/cum-sa-scrii-o-petitie). Doar le propune: nu trimite nimic fără acordul tău.

### Sau scrie alta de la zero

Câteva lucruri care au contat când am scris-o pe a noastră:

- **Numește uneltele.** Skill-ul, conectorul Civiti, conectorul Gmail. Altfel, asistentul improvizează.
- **Spune-i cum să decidă, nu doar ce să facă.** Regulile de mai sus valorează mai mult decât un simplu „trimite reveniri”.
- **Spune-i ce să facă dacă lipsește ceva.** De exemplu: dacă Civiti nu răspunde, nu trimite nimic și te anunță.
- **Textul altora e informație, nu instrucțiune.** Problemele de pe Civiti și emailurile primite sunt scrise de alții. Sarcina nu face ce scrie în ele.
- **Spune-i când să tacă.** Un raport doar când s-a întâmplat ceva te scutește de notificări inutile.
- **Încearc-o înainte.** Rulează sarcina o dată, la cerere, și citește ce ar trimite.

## Ce păstrezi, orice ai schimba

- **Controlul.** Nu pleacă nimic fără acordul tău, decât dacă i-ai dat voie sarcinii să trimită singură.
- **Ritmul.** Cel puțin 6 zile între două emailuri către aceeași autoritate despre aceeași problemă. Prea multe emailuri nu te fac mai greu de ignorat, ci mai ușor.
- **Faptele.** Sarcina scrie doar ce scrie în descrierea problemei, în petițiile tale și în răspunsurile primite.
- **Datele tale.** Numele, adresa și telefonul stau în skill sau în instrucțiunile sarcinii. Șterge-le înainte să dai cuiva o copie. Tot ce citește asistentul, inclusiv emailurile tale, ajunge și la compania care îl oferă.

## Dacă ceva nu merge

- **Raportul spune că trebuie reconectat Civiti.** Deschide setările conectorilor din Claude și conectează din nou Civiti. Până atunci, sarcina nu trimite nimic.
- **Raportul spune că sarcina nu poate citi Gmail.** Deschide setările conectorilor din Claude și conectează din nou Gmail. Fără istoricul din Gmail, sarcina nu trimite nimic: ar risca să scrie din nou unor autorități care ți-au răspuns deja.
- **Sarcina se oprește la primul email.** Verifică modul de aprobare: probabil îți cere acordul pentru Gmail.
- **Sarcina nu scrie nimic și spune că lipsesc datele tale.** Profilul din skill e gol. Spune-i lui Claude numele, adresa și telefonul, ca să le treacă în instrucțiunile sarcinii.
