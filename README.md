# HabitQuest — Setup-Anleitung

Diese App ist fertig programmiert. Du musst sie jetzt nur noch mit
3 kostenlosen Konten verbinden, dann ist sie live im Internet.

Die Schritte dauern zusammen ca. 20–30 Minuten. Mach sie in dieser
Reihenfolge.

---

## Schritt 1: Supabase einrichten (Datenbank + Login)

1. Geh auf https://supabase.com und erstell ein kostenloses Konto.
2. Klick auf "New Project". Gib einen Namen (z.B. "habitquest") und
   ein Datenbank-Passwort ein (merk dir das, brauchst du nicht mehr,
   aber speichere es sicher ab).
3. Warte ca. 1–2 Minuten, bis das Projekt fertig erstellt ist.
4. Geh links im Menü auf "SQL Editor".
5. Öffne die Datei `supabase-schema.sql` aus diesem Projekt, kopiere
   den GESAMTEN Inhalt, füge ihn im SQL Editor ein und klick "Run".
   → Das legt die Tabellen für Nutzer und Gewohnheiten an.
6. Geh links im Menü auf "Project Settings" → "API".
7. Du siehst dort zwei Werte, die du brauchst:
   - "Project URL" → das ist dein `VITE_SUPABASE_URL`
   - "anon public" Key → das ist dein `VITE_SUPABASE_ANON_KEY`
8. Erstelle im Projekt eine Datei namens `.env` (Kopie von
   `.env.example`) und trag diese beiden Werte dort ein.

### Bestätigungs-E-Mails ausschalten (empfohlen für den Start)

Standardmäßig verlangt Supabase, dass neue Nutzer ihre E-Mail
bestätigen, bevor sie sich einloggen können. Für den Start ist es
einfacher, das auszuschalten:

1. Geh auf "Authentication" → "Providers" → "Email".
2. Schalte "Confirm email" aus.

Später, wenn die App mehr Nutzer hat, kannst du das wieder einschalten.

---

## Schritt 2: Stripe einrichten (Bezahlung)

1. Geh auf https://stripe.com und erstell ein Konto (Schweiz als
   Land wählen).
2. Geh im Stripe Dashboard auf "Payment links" (oder suche danach).
3. Erstelle einen neuen Payment Link:
   - Produktname: "HabitQuest — Lifetime Zugang"
   - Preis: CHF 9.90 (oder was du verlangen willst)
   - Art: "One time" (Einmalzahlung, NICHT Abo)
4. Nach dem Erstellen bekommst du einen Link wie
   `https://buy.stripe.com/abc123`
5. Öffne die Datei `src/components/PaywallModal.jsx` in diesem
   Projekt und ersetze `STRIPE_PAYMENT_LINK` mit deinem echten Link.

Hinweis: Aktuell schaltet der Stripe-Zahlungsvorgang den Zugang noch
nicht automatisch frei (dafür bräuchte es ein "Webhook" – das ist ein
nächster Ausbauschritt, den wir später machen können). Vorerst musst
du nach einer Zahlung den Nutzer manuell in Supabase als "is_paid"
markieren:
1. Geh in Supabase auf "Table Editor" → "profiles"
2. Finde den Nutzer (per E-Mail in der "auth.users" Tabelle abgleichen)
3. Setze "is_paid" auf "true"

---

## Schritt 3: GitHub einrichten (Code-Speicherort)

1. Geh auf https://github.com und erstell ein kostenloses Konto,
   falls noch nicht vorhanden.
2. Erstell ein neues Repository (z.B. "habitquest").
3. Lade den gesamten Inhalt dieses Projekt-Ordners hoch (entweder
   per "Upload files" im Browser, oder per Git, falls du das schon
   kennst).

WICHTIG: Lade die `.env` Datei NICHT hoch (sie enthält private
Schlüssel). Die Datei `.gitignore` in diesem Projekt sorgt automatisch
dafür, dass das nicht passiert, wenn du Git benutzt.

---

## Schritt 4: Vercel einrichten (Hosting — macht die App live)

1. Geh auf https://vercel.com und meld dich mit deinem GitHub-Konto an.
2. Klick auf "Add New" → "Project".
3. Wähle dein "habitquest" Repository aus GitHub aus.
4. Bei "Environment Variables" trägst du die gleichen zwei Werte ein,
   die du in der `.env` Datei hast:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Klick auf "Deploy".
6. Nach 1–2 Minuten bekommst du eine Live-URL wie
   `habitquest.vercel.app` — das ist deine App, online, für jeden
   erreichbar.

---

## Lokal testen, bevor du live gehst (optional)

Falls du die App vorher auf deinem eigenen Computer testen willst:

```
npm install
npm run dev
```

Die App läuft dann auf `http://localhost:5173`

---

## Was als Nächstes sinnvoll wäre

- Eigene Domain statt `vercel.app` (z.B. über Namecheap, dann in
  Vercel unter "Domains" verbinden)
- Stripe-Webhook einrichten, damit Zahlungen automatisch den Zugang
  freischalten (kein manuelles Freischalten mehr nötig)
- Passwort-Reset-Funktion (aktuell nicht eingebaut)
