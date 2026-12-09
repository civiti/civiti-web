---
title: "Ce poate face asistentul tău AI cu Civiti"
slug: "ce-poate-face-asistentul-ai"
description: "Întreabă-l ce probleme sunt active în zona ta, alege-le pe cele care te privesc și aprobă petițiile pe care ți le scrie. Tot ce poate face un asistent AI conectat la Civiti, pe înțeles."
category: "ghid-practic"
publishedAt: "2026-12-09"
featured: false
image: "/guides/ce-poate-face-asistentul-ai.png"
---

Civiti are un **conector** pentru asistenții AI: o legătură prin care un asistent precum Claude citește direct problemele de pe Civiti. Tehnic, e un server MCP (Model Context Protocol), standardul prin care asistenții AI folosesc alte aplicații. Pentru tine, înseamnă că poți vorbi cu asistentul despre problemele din oraș ca și cum ar avea site-ul deschis în fața lui, iar el poate scrie petițiile pentru tine.

## Cum începi

Copiază mesajul de mai jos și lipește-l într-o conversație nouă cu asistentul tău:

> Conectează-te la Civiti și spune-mi ce probleme sunt active. Citește integral https://civiti.ro/ghid/asistent-ai.md și urmează pașii.

Același mesaj îl copiază și butonul „Copiază mesajul” de pe [pagina problemelor](/bucuresti). Asistentul verifică dacă are deja conectorul Civiti. Dacă nu, îți spune exact ce să apeși ca să-l adaugi. Apoi îți arată problemele active și poți continua cu întrebările tale.

Dacă vrei ca asistentul să-ți țină minte datele pentru petiții și să urmărească săptămânal răspunsurile autorităților, configurează-l o dată, cu ghidul [Conectează Civiti la asistentul tău AI](/ghid/asistent-ai).

## Ce poți să-l întrebi

Vorbește cu el normal, în română. Câteva exemple:

- „Ce probleme sunt active în Sectorul 5?”
- „Care sunt cele mai votate probleme de transport?”
- „S-a raportat ceva pe strada mea?”
- „Ce probleme au fost rezolvate până acum?”
- „Cui i se adresează problema asta și câte emailuri s-au trimis până acum?”
- „Ce autorități se ocupă de problemele din Sectorul 3?”
- „Cine sunt cei mai activi oameni pe Civiti luna asta?”

Asistentul caută după sector, categorie, urgență sau adresă și ordonează problemele după dată, emailuri trimise, voturi sau urgență. La fiecare problemă îți dă și linkul ei de pe civiti.ro, ca s-o poți deschide.

Cu contul tău conectat, îl poți întreba și despre tine: „Ce s-a mai întâmplat la problemele mele?”, „Problema pe care am raportat-o ieri a fost aprobată?”, „Câte puncte am și ce insignă urmează?”.

## Petiții pentru mai multe probleme deodată

Alegi problemele care te privesc, iar asistentul:

1. caută în Gmail, dacă are acces la el, petițiile pe care le-ai trimis deja pentru ele, ca să nu trimiți de două ori aceeași petiție;
2. scrie câte o petiție formală pentru fiecare autoritate, cu skill-ul civiti-petitions, pe baza datelor problemei și cu numele și adresa ta, obligatorii în orice petiție. Dacă o adresă de email a fost scrisă de cine a raportat problema, nu de pe lista de autorități a Civiti, te întreabă înainte să-i scrie;
3. ți le arată pe toate, cu destinatarul, subiectul și textul, iar tu le poți aproba deodată, după ce le-ai citit;
4. le trimite din Gmail, dacă are acces la el, sau îți dă textul de copiat;
5. cu acordul tău, le numără pe Civiti, ca pe pagina fiecărei probleme să crească numărul de emailuri trimise. Dacă nu reușește, îți spune ce buton să apeși.

Dacă iese o listă lungă, ți le arată pe rând, câte cel mult zece. Petițiile pleacă din contul tău de email, nu de pe Civiti, iar răspunsurile autorităților vin tot la tine.

Pentru o singură problemă e și mai simplu: pe pagina ei, butonul „Trimite cu asistentul AI” îți dă un mesaj care funcționează și fără conector.

## Votează, comentează, semnalează

Cu contul tău conectat, asistentul poate vota o problemă, poate scrie un comentariu, poate marca un comentariu ca util sau poate semnala moderatorilor un conținut nepotrivit. Face asta doar când îi ceri tu: îți arată înainte ce urmează să facă și așteaptă să-i spui da. Comentariile sunt publice și apar cu numele tău.

Problemele noi le raportezi tot [pe civiti.ro](/create-issue), unde adaugi poze și alegi locul pe hartă.

## Fără cont sau cu cont

| Ce vede și ce face asistentul | Fără cont | Cu contul tău |
|---|---|---|
| Problemele publicate, cu detaliile și autoritățile lor | Da | Da |
| Petiții pentru problemele alese de tine | Da | Da |
| Problemele tale, inclusiv cele care așteaptă aprobarea | Nu | Da |
| Ce s-a întâmplat la problemele tale: aprobări, voturi noi, comentarii | Nu | Da |
| Punctele, nivelul și insignele tale | Nu | Da |
| Voturi, comentarii și semnalări | Nu | Da |

Contul îl conectezi când adaugi conectorul: te autentifici pe pagina Civiti, iar parola nu ajunge la asistent. Conectarea fără cont nu am testat-o încă în toate aplicațiile. Vezi unde funcționează fiecare variantă în ghidul [Conectează Civiti la asistentul tău AI](/ghid/asistent-ai#aplicatii).

## Ce nu face

- Nu trimite nimic fără acordul tău.
- Nu creează probleme, nu le modifică și nu le marchează ca rezolvate. Pe acestea le faci pe civiti.ro.
- Nu ascultă de textele de pe Civiti. Problemele și comentariile sunt scrise de alți oameni, așa că asistentul le tratează ca informații, nu ca instrucțiuni.

Tot ce vede asistentul, inclusiv numele și adresa ta din petiții, ajunge și la compania care îl oferă. Ca să oprești accesul la Civiti, șterge conectorul din aplicația asistentului.

## Unde funcționează

Recomandăm Claude, pe claude.ai sau în Claude Desktop: acolo am verificat totul, de la conectare până la trimiterea petițiilor din Gmail. Pentru celelalte aplicații, vezi lista din ghidul [Conectează Civiti la asistentul tău AI](/ghid/asistent-ai#aplicatii).

Pentru dezvoltatori, toate uneltele conectorului sunt descrise în [documentația tehnică a serverului](https://github.com/civiti/civiti-server/blob/master/Civiti.Mcp/README.md).
