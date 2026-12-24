# ZKR Estate — M1.1 Mockup Content Deck (French / Arabic RTL)

Date: 2026-12-22
Status: Design fixture for Figma mockups only. **No data, seed file, asset or code was changed.**
Source rules: `DESIGN-DIRECTION.md` sections 4–5, `INTERACTION-SPECIFICATIONS.md` section 16, `M1.1-MOCKUP-BUILD-SPEC.md`.

> **Illustrative data notice.** All names, email addresses, phone numbers, dates, prices and messages below are fictitious demo content for design review. They are not real listings, users or offers. Every Figma cover/handoff page must show: « Données de démonstration — ne représentent pas des annonces réelles. » / « بيانات توضيحية — لا تمثل إعلانات حقيقية. »

---

## 1. Content rules for the mockups

1. **One canonical dataset.** Every screen uses the same listings, people, dates, counts and prices from this deck. Do not invent extra rows or conflicting numbers on individual screens.
2. **French first.** Visible UI copy is French. Arabic copy is provided for RTL frames and needs native review before production.
3. **MAD only.** Prices are whole dirhams, formatted `5 900 000 MAD`; rent is `8 500 MAD/mois` (FR) and `8 500 MAD/شهر` (AR). Never use `$`, USD or New York.
4. **Existing fields only.** V1 frames use fields the current schema has: title, description, price, city, type, bedrooms, bathrooms, area (`m²`), images, status, `featured`, `createdAt`, agent name/role/email/phone and user `createdAt`. Do not show quartier, condition, amenities as structured facts, verified badges or reviews in V1 frames. Free-text descriptions may mention a pool or sea view; no such feature gets an icon, filter or badge in V1.
5. **Type labels.** The existing seed stores English type strings (`Penthouse`, `Villa`, `Apartment`, `Loft`, `House`, `Condo`, `Studio`). V1 mockups display French labels using a UI mapping: `Penthouse`, `Villa`, `Appartement`, `Appartement`, `Maison`, `Appartement`, `Appartement`, `Villa`, `Studio`. No schema or seed change is made here.
6. **No fake trust.** No `Verified Agent`, no ratings, no response-rate claims, no `10K+`, `98%`, `+12%` or `+24%`. Counts in dashboards match the fixture records in this deck and must be marked as illustrative.
7. **Contacts.** Emails use `@zkrestate.com` or `@example.ma`; phone numbers use the reserved-looking demo pattern `+212 6 57 51 63 01` and `+212 6 12 34 56 78`. Display as mock data only.
8. **Times.** All dates/times use the `Africa/Casablanca` timezone. The mock "today" is **mardi 22 décembre 2026**. Use 24-hour times in French; Arabic uses Latin digits with `dir="ltr"` isolation where mixed with Arabic text.
9. **Gallery fixture.** The existing seed has one image per listing. The default Details frame for the hero listing shows that single image and the single-image gallery state. To review the multi-image gallery/lightbox layout, add one separate state `GalleryMulti` using existing local assets as a **layout fixture only**: `property8.jpg`, `property1.jpg`, `property3.jpg`, `property4.jpg`, `property5.jpg`, `property6.jpg`, counter `1 / 6`. Tag it `GALLERY LAYOUT FIXTURE — production shows the listing's own images[]` and do not present the extra rooms as the same real property.
10. **Avatars.** Use initials fallback on zellige/ink surfaces (no invented portrait URLs): `SE` (Salma El Amrani), `YB` (Yasmine Benali), `KE` (Karim El Idrissi), `NB` (Nadia Berrada), `ZA` (ZKR Admin). The only real logo asset is `public/logo/zkr.jpg`; do not crop or recolor it.

---

## 2. Mock accounts

Five accounts, all created within the last 30 days so the admin 30-day signup chart matches the Users list.

| Account | Role (display) | Email | Phone | Joined (`createdAt`) | Avatar | Properties | Notes |
|---|---|---|---|---|---|---|---|
| Salma El Amrani | Utilisateur | salma.elamrani@example.ma | +212 6 12 34 56 78 | 15 décembre 2026 | `SE` | 0 | Main user-dashboard persona; 4 favorites, 3 appointments, 5 messages |
| Yasmine Benali | Agent | yasmine.benali@zkrestate.com | +212 6 57 51 63 01 | 28 novembre 2026 | `YB` | 8 | Main agent-dashboard persona; 1 favorite (p3); 2 appointments, 3 messages |
| Karim El Idrissi | Agent | karim.elidrissi@zkrestate.com | +212 6 61 22 40 18 | 4 décembre 2026 | `KE` | 1 | Owns p9; receives Salma's rental thread |
| Nadia Berrada | Agent | nadia.berrada@zkrestate.com | — | 9 décembre 2026 | `NB` | 0 | Used only for `AgentProfile/EmptyListings` and Admin Agents zero-listings row |
| ZKR Admin | Administrateur | admin@zkrestate.com | — | 1 décembre 2026 | `ZA` | 0 | Admin persona; support email in settings is `support@zkrestate.com` |

Derived totals: **5 users** (1 Administrateur, 3 Agents, 1 Utilisateur), **9 properties**, **3 appointments**, **5 messages**, **5 favorites**.

Mock credentials are never shown on the login screen. Do not show a demo password in any frame.

---

## 3. Mock listings (sales, MAD)

All listings use the existing local assets. Prices are realistic illustrative Moroccan asking prices, not valuations. "Published" is the mock `createdAt`.

| ID | Asset | French title | Type label (stored type) | City | Status | Price | Ch. | Sdb | Surface | Featured | Agent | Published |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| p1 | `/properties/property1.jpg` | Penthouse vue ville — Casablanca | Penthouse (Penthouse) | Casablanca | À vendre | 5 800 000 MAD | 4 | 3 | 300 m² | Oui | Yasmine Benali | 8 décembre 2026 |
| p2 | `/properties/property2.jpg` | Villa contemporaine près du littoral — Tanger | Villa (Villa) | Tanger | À vendre | 4 800 000 MAD | 5 | 4 | 450 m² | Oui | Yasmine Benali | 9 décembre 2026 |
| p3 | `/properties/property3.jpg` | Appartement lumineux — Rabat | Appartement (Apartment) | Rabat | À vendre | 2 350 000 MAD | 3 | 2 | 170 m² | Oui | Yasmine Benali | 10 décembre 2026 |
| p4 | `/properties/property4.jpg` | Loft urbain — Casablanca | Loft (Loft) | Casablanca | À vendre | 1 850 000 MAD | 2 | 2 | 150 m² | Non | Yasmine Benali | 11 décembre 2026 |
| p5 | `/properties/property5.jpg` | Maison familiale — Marrakech | Maison (House) | Marrakech | À vendre | 2 600 000 MAD | 4 | 3 | 380 m² | Oui | Yasmine Benali | 13 décembre 2026 |
| p6 | `/properties/property6.jpg` | Appartement vue mer — Agadir | Appartement (Condo) | Agadir | À vendre | 2 600 000 MAD | 3 | 2 | 200 m² | Oui | Yasmine Benali | 14 décembre 2026 |
| p7 | `/properties/property7.jpg` | Appartement confort — Rabat | Appartement (Apartment) | Rabat | À vendre | 1 750 000 MAD | 2 | 2 | 140 m² | Non | Yasmine Benali | 15 décembre 2026 |
| p8 | `/properties/property8.jpg` | Villa avec piscine — Casablanca | Villa (Villa) | Casablanca | À vendre | 5 900 000 MAD | 5 | 4 | 420 m² | Oui | Yasmine Benali | 12 décembre 2026 |
| p9 | `/properties/property9.jpg` | Studio meublé — Tanger | Studio (Studio) | Tanger | À louer | 8 500 MAD/mois | 1 | 1 | 60 m² | Non | Karim El Idrissi | 16 décembre 2026 |

Hero detail listing: **p8 — Villa avec piscine — Casablanca**, agent Yasmine Benali. It is the primary example for all Details, contact and appointment frames (replaces the earlier illustrative `1 250 000 MAD` example in M1 framing copy where a specific listing is shown; `1 250 000 MAD` remains only a formatting example).

### 3.1 French descriptions

- **p1:** « Penthouse de 300 m² au dernier étage, avec quatre chambres, trois salles de bain et de larges baies vitrées. Les espaces de vie sont ouverts sur une vue dégagée sur la ville. »
- **p2:** « Villa contemporaine de 450 m², avec cinq chambres, quatre salles de bain et un jardin privé. Les volumes sont lumineux et la plage se trouve à quelques minutes. »
- **p3:** « Appartement de 170 m² avec trois chambres et deux salles de bain, dans un immeuble calme de Rabat. Les pièces de vie sont traversantes et bénéficient d'une belle lumière naturelle. »
- **p4:** « Loft de 150 m² avec deux chambres, deux salles de bain et un haut plafond. La pièce de vie ouverte convient à un usage familial comme professionnel. »
- **p5:** « Maison familiale de 380 m² avec quatre chambres et trois salles de bain, dans un environnement résidentiel calme. Le jardin et les espaces communs offrent du confort au quotidien. »
- **p6:** « Appartement de 200 m² avec trois chambres, deux salles de bain et une vue sur la mer. Les prestations sont soignées et les espaces de vie sont spacieux. »
- **p7:** « Appartement de 140 m² avec deux chambres et deux salles de bain, proche des commerces et des transports. Un cadre pratique pour habiter ou travailler à Rabat. »
- **p8:** « Villa de 420 m² avec cinq chambres, quatre salles de bain et une piscine privée. Les espaces de réception sont généreux et les finitions sont de qualité. »
- **p9:** « Studio meublé de 60 m² avec une chambre et une salle de bain, disponible à la location mensuelle. Il comprend un espace de vie fonctionnel et une kitchenette équipée. »

### 3.2 Arabic listing titles and descriptions (illustrative, native review required)

| ID | Arabic title | Arabic description |
|---|---|---|
| p1 | بنتهاوس بإطلالة على المدينة — الدار البيضاء | بنتهاوس بمساحة 300 م² في الطابق الأخير، يتضمن أربع غرف نوم وثلاث حمامات ونوافذ واسعة. مساحات معيشة مفتوحة بإطلالة على المدينة. |
| p2 | فيلا عصرية قرب الشاطئ — طنجة | فيلا بمساحة 450 م² تضم خمس غرف نوم وأربع حمامات وحديقة خاصة. مساحات مضيئة وعلى بعد دقائق من الشاطئ. |
| p3 | شقة مشرقة — الرباط | شقة بمساحة 170 م² تضم ثلاث غرف نوم وحمامين في بناية هادئة بالرباط. غرف المعيشة مفتوحة وتتمتع بإضاءة طبيعية جيدة. |
| p4 | لوفت حضري — الدار البيضاء | لوفت بمساحة 150 م² يضم غرفتي نوم وحمامين وسقفاً مرتفعاً. مساحة المعيشة المفتوحة مناسبة للعائلة أو للعمل. |
| p5 | منزل عائلي — مراكش | منزل عائلي بمساحة 380 م² يضم أربع غرف نوم وثلاث حمامات في محيط سكني هادئ. حديقة ومساحات مشتركة توفر راحة يومية. |
| p6 | شقة بإطلالة على البحر — أكادير | شقة بمساحة 200 م² تضم ثلاث غرف نوم وحمامين وإطلالة على البحر. تشطيبات متقنة ومساحات معيشة واسعة. |
| p7 | شقة مريحة — الرباط | شقة بمساحة 140 م² تضم غرفتي نوم وحمامين، قريبة من المحلات والمواصلات. إطار عملي للسكن أو العمل بالرباط. |
| p8 | فيلا مع مسبح — الدار البيضاء | فيلا بمساحة 420 م² تضم خمس غرف نوم وأربع حمامات ومسبحاً خاصاً. مساحات استقبال واسعة وتشطيبات جيدة. |
| p9 | استوديو مفروش — طنجة | استوديو مفروش بمساحة 60 م² يضم غرفة نوم واحدة وحماماً واحداً، متاح للإيجار الشهري. مساحة معيشة عملية ومطبخ صغير مجهز. |

Arabic type labels: `Penthouse` → بنتهاوس، `Villa` → فيلا، `Appartement` → شقة، `Loft` → لوفت، `Maison` → منزل، `Studio` → استوديو. Status: `À vendre` → للبيع، `À louer` → للإيجار، `Vendu` → مُباع، `Loué` → مُكترى، `Coup de cœur` → مختار.

### 3.3 Fixture counts and chart values

- Home `Sélection du moment` (6 cards, `featured = true`): p8, p1, p2, p3, p5, p6. Link `Voir tous les biens` → 9 results.
- All search results: 9. Filter `Casablanca` + `À vendre`: 3 results (p8, p1, p4). Filter `Casablanca` + `À vendre` + `Villa`: 1 result (p8). Empty search example: `Ville = Fès` → 0 results.
- Status mix (admin analytics): À vendre 8, À louer 1, Vendu 0, Loué 0.
- Top cities: Casablanca 3, Rabat 2, Tanger 2, Marrakech 1, Agadir 1.
- 30-day signups chart: 5 total — 23–29 nov.: 1 (Yasmine); 30 nov.–6 déc.: 2 (ZKR Admin, Karim); 7–13 déc.: 1 (Nadia); 14–20 déc.: 1 (Salma); 21–22 déc.: 0. Weeks: 1 / 2 / 1 / 1 / 0 = 5.
- 30-day listings chart: 9 total — 23–29 nov.: 0; 30 nov.–6 déc.: 0; 7–13 déc.: 6 (p1, p2, p3, p4, p8, p5); 14–20 déc.: 3 (p6, p7, p9); 21–22 déc.: 0.
- Agent Yasmine: 8 properties (p1–p8), 1 favorite (p3), 1 pending appointment, 1 confirmed appointment, 3 messages. Agent Karim: 1 property (p9), 0 favorites, 1 cancelled/past appointment, 2 messages. Agent Nadia: 0 properties.

---

## 4. User-generated mock content

### 4.1 Favorites

- **Salma (4):** p8 (Villa avec piscine — Casablanca), p1 (Penthouse vue ville — Casablanca), p3 (Appartement lumineux — Rabat), p9 (Studio meublé — Tanger, rental).
- **Yasmine (1):** p3 (so her dashboard `Favoris` stat shows 1).

### 4.2 Appointments

| ID | User | Property | Agent | Date and time (Africa/Casablanca) | Status | Notes |
|---|---|---|---|---|---|---|
| a1 | Salma El Amrani | p8 — Villa avec piscine — Casablanca | Yasmine Benali | jeudi 24 décembre 2026, 11:00 | Confirmé | « Visite avec mon conjoint. Merci de prévoir l'accès au parking. » |
| a2 | Salma El Amrani | p3 — Appartement lumineux — Rabat | Yasmine Benali | dimanche 27 décembre 2026, 15:30 | En attente | « Souhaite des précisions sur les charges mensuelles. » |
| a3 | Salma El Amrani | p9 — Studio meublé — Tanger | Karim El Idrissi | jeudi 17 décembre 2026, 14:00 | Annulé | « Visite annulée par l'utilisatrice. » |

Tabs: `À venir` = a1, a2 (date ≥ mock today and not cancelled). `Passées` = a3 (past/cancelled). `Toutes` = a1, a2, a3. User actions: `Annuler` on a1 and a2. Agent Yasmine scope: a1, a2; pending tab has 1; `Confirmer` action sample on a2, `Annuler` on a1 or a2. Agent Yasmine `Passées`: empty state. Admin scope: all three.

### 4.3 Messages (5 total, 2 conversations)

**Conversation Salma ↔ Yasmine (3 messages):**

1. Salma → Yasmine, 21 décembre 2026 18:42 — « Bonjour Madame Benali, la villa de 420 m² à Casablanca est-elle toujours disponible pour une visite cette semaine ? »
2. Yasmine → Salma, 21 décembre 2026 19:05 — « Bonjour Salma, oui, elle est disponible. Je vous propose jeudi 24 décembre à 11 h. Confirmez-vous ce créneau ? »
3. Salma → Yasmine, 22 décembre 2026 09:15 — « Jeudi 24 décembre à 11 h me convient. Merci. »

**Conversation Salma ↔ Karim (2 messages):**

4. Salma → Karim, 18 décembre 2026 10:20 — « Bonjour, le studio est-il toujours disponible pour une location à partir de janvier ? »
5. Karim → Salma, 18 décembre 2026 11:05 — « Bonjour, oui, il est disponible. La visite de jeudi a été annulée ; je peux proposer samedi 26 décembre à 11 h. »

No unread badges or unread counts are shown (read state is not wired). Conversation previews use the last message excerpt and time. Admin Messages shows both conversations read-only with sender/receiver names and roles, no composer.

### 4.4 Overview activity feeds

- **Salma:** (1) « Rendez-vous confirmé pour la Villa avec piscine — Casablanca, le 24 décembre à 11:00. » (2) « Nouveau message de Yasmine Benali. » (3) « Villa avec piscine — Casablanca ajoutée à vos favoris. »
- **Yasmine:** (1) « Nouvelle demande de visite de Salma El Amrani pour l'Appartement lumineux — Rabat. » (2) « Message de Salma El Amrani au sujet de la Villa avec piscine — Casablanca. » (3) « Rendez-vous confirmé pour la Villa avec piscine — Casablanca. »
- **Admin:** (1) « Nouvelle annonce : Studio meublé — Tanger (Karim El Idrissi). » (2) « Nouvelle inscription : Salma El Amrani. » (3) « Demande de visite en attente : Appartement lumineux — Rabat. »

---

## 5. Screen-by-screen content assignment

| Screen | Persona / records | Key content to show |
|---|---|---|
| Home | Guest | Headline « Trouvez le bien qui vous ressemble, au Maroc. »; lead « Appartements, villas et maisons à vendre ou à louer dans les grandes villes du Royaume. Échangez avec un agent et demandez une visite en ligne. »; no "riads" claim; search fields; 6 featured cards (p8, p1, p2, p3, p5, p6); city links Casablanca, Rabat, Marrakech, Tanger, Agadir; trust band: Messagerie directe, Visite sur demande, Favoris enregistrés; footer links only to real routes (`/`, `/properties`, `/properties?status=FOR_SALE`, `/properties?status=FOR_RENT`, `/login`, `/register`, `/dashboard`). |
| Search | Guest | H1 « Biens au Maroc »; count « 9 biens trouvés »; default all 9; `FiltersApplied` chips `Casablanca`, `À vendre` and 3 cards (p8, p1, p4); empty state with `Ville = Fès`; no invented sort result. |
| Property details | Guest + Salma (for favorite prompt) | p8; breadcrumb `Accueil / Biens / Casablanca / Villa avec piscine — Casablanca`; badges `À vendre`, `Coup de cœur`; `5 900 000 MAD`; facts `420 m²`, `5 chambres`, `4 salles de bain`, `Villa`; agent Yasmine (Agent, yasmine.benali@zkrestate.com, +212 6 57 51 63 01, avatar YB); published 12 décembre 2026; description; single-image default + separate multi-gallery layout fixture; actions Demander une visite / Contacter / Ajouter aux favoris. |
| Contact & appointment | Salma | p8 summary; message textarea sample typed draft « Bonjour Madame Benali, je souhaite visiter la villa cette semaine. » (47/2000) and empty state; appointment modal/sheet date `24/12/2026 11:00`, notes sample `Visite avec mon conjoint.`; success summary « Demande de visite envoyée », status En attente, actions `Voir mes rendez-vous` / `Fermer`. |
| Agent profile `[P]` | Yasmine (default, 8 listings); Nadia (empty) | Cover band + avatar YB + name + `Agent immobilier` + `Membre depuis le 28 novembre 2026`; `Biens de Yasmine Benali` grid p1–p8; proposed frame label; no bio/agency/reviews; empty state for Nadia : « Aucun bien publié pour le moment. » |
| Login / Register | Guest | Forms only; placeholders `salma.elamrani@example.ma`; error « Email ou mot de passe incorrect. »; rate limit « Trop de tentatives. Réessayez dans 5 minutes. »; duplicate email « Cette adresse email est déjà utilisée. »; no mock passwords. |
| User overview | Salma | « Bonjour, Salma »; date « mardi 22 décembre 2026 »; stats Favoris 4, Messages 5, Rendez-vous 3; activity (section 4.4); quick actions; account card `Salma El Amrani`, `Utilisateur`. |
| User favorites | Salma | 4 cards; count « 4 biens enregistrés »; empty copy « Aucun favori pour le moment. »; property p9 shows `8 500 MAD/mois`. |
| User appointments | Salma | tabs with counts (2 / 1 / 3); cards a1, a2, a3; cancel dialog for a1: « Annuler ce rendez-vous ? », property/date summary, `Conserver` / `Annuler le rendez-vous`. |
| User messages | Salma | 2 conversations; thread Yasmine (3 messages); thread Karim (2 messages); no-thread state; empty; send error banner keeps draft. |
| User profile | Salma | avatar SE; name `Salma El Amrani`; phone `+212 6 12 34 56 78`; email `salma.elamrani@example.ma` read-only; avatar URL empty with initials preview; helper allowed hosts; success toast « Profil mis à jour ». |
| Agent overview | Yasmine | « Bonjour, Yasmine »; stats Mes biens 8, Rendez-vous en attente 1, Messages 3, Favoris 1; activity; primary `Ajouter un bien`; real 30-day chart optional with summary. |
| Agent properties | Yasmine | 8 rows p1–p8; count « 8 biens »; sample filter/search; empty filter state (`À louer` among Yasmine's listings → 0) `Aucun bien ne correspond à ce filtre.` + `Réinitialiser` + `Ajouter un bien`; delete dialog sample p7 « Supprimer ce bien ? » with cascade/irreversible warning. |
| Property form | Yasmine | Edit p8 prefilled with all fields and `/properties/property8.jpg`; Create blank with placeholders; ValidationErrors sample (title too short, description <20, price 0, invalid image host, area negative? area is Int ≥0) and error summary. |
| Agent appointments | Yasmine | a1 confirmed, a2 pending; tabs 2 / 0 / 2; confirm dialog on a2; cancel dialog on a1/a2; past empty state. |
| Agent messages | Yasmine | 1 conversation with Salma (3 messages); same composer states. |
| Agent profile | Yasmine | same ProfileForm; email `yasmine.benali@zkrestate.com`, phone `+212 6 57 51 63 01`, role `Agent`, avatar YB. |
| Admin overview | ZKR Admin | stats Biens 9, Utilisateurs 5, Rendez-vous 3, Messages 5; signup/listing charts per section 3.3; activity; links to Gérer les biens / Voir les statistiques. |
| Admin users | ZKR Admin | 5 rows; filter `Agent` → 3 rows (Yasmine 8 biens, Karim 1, Nadia 0); joined dates; read-only; no edit/delete controls; note that role management is proposed. |
| Admin properties | ZKR Admin | 9 rows; sort/filter sample; delete confirm on p9 or p7; status badges; agent names. |
| Admin appointments | ZKR Admin | a1, a2, a3; tabs All; confirm/cancel actions according to status. |
| Admin help | ZKR Admin | 4 truthful FAQ items (below); support email `support@zkrestate.com`; quick links Biens / Utilisateurs / Rendez-vous / Paramètres; note « La gestion éditable de l'aide et les tickets sont proposés (M5). » |
| Admin agents | ZKR Admin | 3 agent rows/cards: Yasmine 8 biens, Karim 1, Nadia 0; no verify action. |
| Admin messages | ZKR Admin | both conversations, 5 messages, read-only banner « Vue de supervision — lecture seule »; no composer. |
| Admin analytics | ZKR Admin | KPI totals 5 inscriptions / 9 annonces; weekly charts per section 3.3; status mix; top cities; accessible summary table. |
| Admin settings | ZKR Admin | siteName `ZKR Estate`; supportEmail `support@zkrestate.com`; maintenanceMode off with helper « Le mode maintenance n'est pas encore appliqué aux visiteurs. »; save/error states. |

### 5.1 Admin Help FAQ (truthful replacement copy)

The current code at `src/app/admin/help/page.tsx` (not modified) contains a FAQ entry that says admins can promote a user to Agent or Admin from Users. The Users screen is read-only and role management is not implemented. The redesigned mockup must not repeat that false instruction. Use this truthful FAQ in the Help frames, marked `[U] copy correction — implement in M4`:

1. **Q:** « Comment supprimer une annonce incorrecte ? » **A:** « Dans Biens, recherchez l'annonce puis supprimez-la. L'agent devra la recréer si la suppression était une erreur. »
2. **Q:** « Comment confirmer ou annuler un rendez-vous ? » **A:** « Dans Rendez-vous, ouvrez la demande puis choisissez Confirmer ou Annuler. Le changement est visible dans l'espace de l'utilisateur. »
3. **Q:** « Où consulter l'activité de la plateforme ? » **A:** « La Vue d'ensemble affiche les totaux réels et l'activité des 30 derniers jours. Statistiques détaille les inscriptions, les annonces, les statuts et les villes. »
4. **Q:** « Peut-on modifier le rôle d'un utilisateur ? » **A:** « Pas encore. La gestion des rôles et la suspension des comptes ne sont pas disponibles dans cette version ; elles sont proposées pour une phase ultérieure. »

---

## 6. UI copy deck (French / Arabic RTL illustration)

Arabic is illustrative Modern Standard Arabic for RTL layout; request native review before production. Shared labels from `INTERACTION-SPECIFICATIONS.md` section 16 remain valid.

| Key / context | French | Arabic (RTL illustration) |
|---|---|---|
| Brand tagline | Votre prochain bien commence ici. | يبدأ منزلك القادم من هنا. |
| Nav / Home | Accueil · Biens · Acheter · Louer | الرئيسية · العقارات · للبيع · للإيجار |
| Header guest actions | Connexion · Créer un compte | تسجيل الدخول · إنشاء حساب |
| Header account menu | Tableau de bord · Profil · Favoris · Se déconnecter | لوحة التحكم · الملف الشخصي · المفضلة · تسجيل الخروج |
| Search | Rechercher · Recherche… · Rechercher un bien | ابحث · جارٍ البحث… · ابحث عن عقار |
| Search labels | Ville · Type de bien · Budget (MAD) · Budget min · Budget max · Chambres · Salles de bain | المدينة · نوع العقار · الميزانية (MAD) · الحد الأدنى · الحد الأقصى · غرف النوم · الحمامات |
| Filters | Filtrer · Réinitialiser · Plus de filtres · Appliquer | تصفية · إعادة تعيين · المزيد من الخيارات · تطبيق |
| Search summary | 9 biens trouvés · Résultats pour « {q} » · Aucun bien ne correspond à votre recherche. | تم العثور على 9 عقارات · نتائج البحث عن «{q}» · لا يوجد عقار يطابق بحثك. |
| Transaction | Acheter · Louer | شراء · كراء |
| Type labels | Appartement · Villa · Maison · Penthouse · Loft · Studio | شقة · فيلا · منزل · بنتهاوس · لوفت · استوديو |
| Property facts | 5 chambres · 4 salles de bain · 420 m² · 5 900 000 MAD · 8 500 MAD/mois | 5 غرف نوم · 4 حمامات · 420 م² · 5 900 000 MAD · 8 500 MAD/شهر |
| Badges | À vendre · À louer · Vendu · Loué · Coup de cœur · En attente · Confirmé · Annulé | للبيع · للإيجار · مُباع · مُكترى · مختار · قيد الانتظار · مؤكد · ملغى |
| Property actions | Demander une visite · Contacter · Envoyer le message · Ajouter aux favoris · Retirer des favoris | طلب زيارة · تواصل · إرسال الرسالة · إضافة إلى المفضلة · إزالة من المفضلة |
| Agent card | Agent immobilier · Membre depuis le {date} · Biens de {name} · Aucun bien publié pour le moment. | وكيل عقاري · عضو منذ {date} · عقارات {name} · لا توجد عقارات منشورة حالياً. |
| Contact modal | Votre message · Envoyer le message · Message envoyé · Envoi… | رسالتك · إرسال الرسالة · تم إرسال الرسالة · جارٍ الإرسال… |
| Appointment modal | Date et heure de la visite · Heure de Casablanca · Précisions (facultatif) · Demander une visite | تاريخ الزيارة ووقتها · بتوقيت الدار البيضاء · ملاحظات (اختياري) · طلب زيارة |
| Appointment success | Demande de visite envoyée · L'agent confirmera ou annulera votre demande. Suivez-la dans vos rendez-vous. · Voir mes rendez-vous · Fermer | تم إرسال طلب الزيارة · سيؤكد الوكيل طلبك أو يلغيه. تابع حالته في مواعيدك. · عرض مواعيدي · إغلاق |
| Login | Bon retour · Connectez-vous pour accéder à votre espace. · Email · Mot de passe · Se connecter · Afficher le mot de passe · Masquer le mot de passe · Pas encore de compte ? Créer un compte | مرحباً بعودتك · سجّل الدخول للوصول إلى مساحتك. · البريد الإلكتروني · كلمة المرور · تسجيل الدخول · إظهار كلمة المرور · إخفاء كلمة المرور · ليس لديك حساب؟ إنشاء حساب |
| Register | Créer un compte · Enregistrez vos favoris et demandez des visites en quelques clics. · Nom complet · Au moins 6 caractères · Déjà un compte ? Se connecter | إنشاء حساب · احفظ مفضلاتك واطلب الزيارات بسهولة. · الاسم الكامل · 6 أحرف على الأقل · لديك حساب بالفعل؟ تسجيل الدخول |
| Auth errors | Email ou mot de passe incorrect. · Trop de tentatives. Réessayez dans {n} minutes. · Cette adresse email est déjà utilisée. · Problème de connexion. Vérifiez votre réseau puis réessayez. | البريد الإلكتروني أو كلمة المرور غير صحيحة. · محاولات كثيرة جداً. أعد المحاولة بعد {n} دقائق. · هذا البريد الإلكتروني مستخدم بالفعل. · تعذر الاتصال. تحقق من الشبكة ثم أعد المحاولة. |
| Guest prompt | Connectez-vous pour contacter l'agent. · Connectez-vous pour demander une visite. | سجّل الدخول للتواصل مع الوكيل. · سجّل الدخول لطلب زيارة. |
| Workspace nav | Vue d'ensemble · Profil · Favoris · Messages · Rendez-vous · Mes biens · Administration | نظرة عامة · الملف الشخصي · المفضلة · الرسائل · المواعيد · عقاراتي · الإدارة |
| Admin nav | Biens · Utilisateurs · Agents · Messages · Rendez-vous · Statistiques · Paramètres · Aide et support | العقارات · المستخدمون · الوكلاء · الرسائل · المواعيد · الإحصائيات · الإعدادات · المساعدة والدعم |
| Overview greetings | Bonjour, {prénom} · Activité récente · Actions rapides · Explorer les biens · Voir mes favoris · Gérer mes rendez-vous · Ajouter un bien · Gérer les biens · Voir les statistiques | مرحباً، {الاسم} · النشاط الأخير · إجراءات سريعة · استكشاف العقارات · عرض مفضلاتي · إدارة مواعيدي · إضافة عقار · إدارة العقارات · عرض الإحصائيات |
| User stat labels | Favoris · Messages · Rendez-vous | المفضلة · الرسائل · المواعيد |
| Agent stat labels | Mes biens · Rendez-vous en attente · Messages · Favoris | عقاراتي · مواعيد قيد الانتظار · الرسائل · المفضلة |
| Admin stat labels | Biens · Utilisateurs · Rendez-vous · Messages · Inscriptions 30 jours · Annonces 30 jours | العقارات · المستخدمون · المواعيد · الرسائل · التسجيلات خلال 30 يوماً · الإعلانات خلال 30 يوماً |
| Favorites | Mes favoris · {n} biens enregistrés · Aucun favori pour le moment. · Explorer les biens | مفضلاتي · {n} عقارات محفوظة · لا توجد مفضلات حالياً. · استكشاف العقارات |
| Appointments | Mes rendez-vous · À venir · Passées · Toutes · Annuler ce rendez-vous ? · Conserver · Annuler le rendez-vous · Aucun rendez-vous à venir. | مواعيدي · القادمة · السابقة · الكل · إلغاء هذا الموعد؟ · الاحتفاظ · إلغاء الموعد · لا توجد مواعيد قادمة. |
| Appointment actions | Confirmer · Annuler · Rendez-vous confirmé. · Rendez-vous annulé. | تأكيد · إلغاء · تم تأكيد الموعد. · تم إلغاء الموعد. |
| Messages | Aucune conversation pour le moment. · Sélectionnez une conversation pour lire et répondre. · Votre message · Envoyer · Retour aux messages | لا توجد محادثات حالياً. · اختر محادثة لقراءتها والرد عليها. · رسالتك · إرسال · العودة إلى الرسائل |
| Message errors | Le message n'a pas pu être envoyé. Réessayez. · Trop de messages. Réessayez dans {n} minutes. | تعذر إرسال الرسالة. أعد المحاولة. · رسائل كثيرة جداً. أعد المحاولة بعد {n} دقائق. |
| Profile | Modifier mon profil · Nom complet · Téléphone · Email · L'email ne peut pas être modifié. · URL de la photo · Enregistrer les modifications · Profil mis à jour · Votre nom et votre photo apparaîtront après votre prochaine connexion dans l'en-tête. | تعديل ملفي الشخصي · الاسم الكامل · الهاتف · البريد الإلكتروني · لا يمكن تعديل البريد الإلكتروني. · رابط الصورة · حفظ التعديلات · تم تحديث الملف الشخصي · سيظهر اسمك وصورتك في الشريط العلوي بعد تسجيل الدخول التالي. |
| Property list | Mes biens · {n} biens · Ajouter un bien · Modifier · Supprimer · Caractéristiques · Statut · Prix · Agent · Ville · Inscrit le | عقاراتي · {n} عقارات · إضافة عقار · تعديل · حذف · الخصائص · الحالة · السعر · الوكيل · المدينة · تاريخ التسجيل |
| Property form | Informations · Titre · Description · Type de bien · Statut · Prix (MAD) · Localisation · Ville · Détails · Chambres · Salles de bain · Surface (m²) · Photos · URL des photos · Ajouter le bien · Enregistrer · Annuler | المعلومات · العنوان · الوصف · نوع العقار · الحالة · السعر (MAD) · الموقع · المدينة · التفاصيل · غرف النوم · الحمامات · المساحة (م²) · الصور · روابط الصور · إضافة العقار · حفظ · إلغاء |
| Property delete | Supprimer ce bien ? · Ce bien sera supprimé définitivement avec ses photos associées et ses rendez-vous. Cette action est irréversible. · Suppression… · Bien supprimé | حذف هذا العقار؟ · سيتم حذف العقار نهائياً مع صوره ومواعيده المرتبطة به. لا يمكن التراجع عن هذا الإجراء. · جارٍ الحذف… · تم حذف العقار |
| Form validation | Le titre doit contenir au moins 5 caractères. · La description doit contenir au moins 20 caractères. · Le prix doit être supérieur à 0. · La ville est requise. · Le type est requis. · Ajoutez au moins une image. · L'image doit être un chemin local ou une URL HTTPS d'un hébergeur autorisé. | يجب أن يحتوي العنوان على 5 أحرف على الأقل. · يجب أن يحتوي الوصف على 20 حرفاً على الأقل. · يجب أن يكون السعر أكبر من 0. · المدينة مطلوبة. · النوع مطلوب. · أضف صورة واحدة على الأقل. · يجب أن تكون الصورة مساراً محلياً أو رابط HTTPS من مزود مسموح به. |
| Admin users | Utilisateurs · Rechercher par nom ou email… · Tous les rôles · Rôle · Biens · Aucun utilisateur trouvé. | المستخدمون · البحث بالاسم أو البريد الإلكتروني… · جميع الأدوار · الدور · العقارات · لم يتم العثور على مستخدمين. |
| Admin properties | Biens · Rechercher par titre, ville ou agent… · Tous les statuts · Trier par · Plus récents · Prix croissant · Prix décroissant · Voir | العقارات · البحث بالعنوان أو المدينة أو الوكيل… · جميع الحالات · ترتيب حسب · الأحدث · السعر تصاعدياً · السعر تنازلياً · عرض |
| Admin help | Aide et support · Questions fréquentes · Besoin d'aide ? · Où se trouvent les pages ? · La gestion éditable de l'aide et les tickets sont proposés (M5). | المساعدة والدعم · الأسئلة الشائعة · تحتاج مزيداً من المساعدة؟ · أين تجد الصفحات؟ · إدارة المحتوى القابل للتعديل والتذاكر مقترحة لمرحلة لاحقة. |
| Admin settings | Paramètres · Nom du site · Email de support · Mode maintenance · Le mode maintenance n'est pas encore appliqué aux visiteurs. · Enregistrer les paramètres · Paramètres enregistrés | الإعدادات · اسم الموقع · البريد الإلكتروني للدعم · وضع الصيانة · وضع الصيانة غير مطبق حالياً على الزوار. · حفظ الإعدادات · تم حفظ الإعدادات |
| Admin messages | Vue de supervision — lecture seule · Aucun message pour le moment. | عرض إشرافي — للقراءة فقط · لا توجد رسائل حالياً. |
| Admin analytics | Statistiques · Inscriptions (30 jours) · Annonces (30 jours) · Répartition par statut · Villes principales · Afficher le tableau | الإحصائيات · التسجيلات (30 يوماً) · الإعلانات (30 يوماً) · التوزيع حسب الحالة · المدن الرئيسية · عرض الجدول |
| States | Chargement… · Impossible de charger les biens. Vérifiez votre connexion puis réessayez. · Réessayer · Aucune activité récente. · Bien introuvable | جارٍ التحميل… · تعذر تحميل العقارات. تحقق من الاتصال ثم أعد المحاولة. · إعادة المحاولة · لا يوجد نشاط حديث. · العقار غير موجود |
| Toasts | Bien ajouté · Modifications enregistrées · Ajouté aux favoris · Retiré des favoris · Impossible de mettre à jour les favoris. Réessayez. · Le profil a été mis à jour. | تمت إضافة العقار · تم حفظ التعديلات · تمت الإضافة إلى المفضلة · تمت الإزالة من المفضلة · تعذر تحديث المفضلة. أعد المحاولة. · تم تحديث الملف الشخصي. |
| Footer | Explorer · Compte · Contact · Tous droits réservés. | استكشاف · الحساب · التواصل · جميع الحقوق محفوظة. |
| Skip link | Aller au contenu | الانتقال إلى المحتوى |
| Aria labels | Ouvrir le menu · Fermer le menu · Rechercher un bien · Passer au thème sombre · Photo précédente · Photo suivante · Fermer la galerie · Ajouter aux favoris : {titre} · Retirer des favoris : {titre} · Supprimer le bien {titre} | فتح القائمة · إغلاق القائمة · البحث عن عقار · التبديل إلى الوضع الداكن · الصورة السابقة · الصورة التالية · إغلاق المعرض · إضافة إلى المفضلة: {العنوان} · إزالة من المفضلة: {العنوان} · حذف العقار {العنوان} |

---

## 7. Formatting examples

| Data | French | Arabic (RTL display) | Rule |
|---|---|---|---|
| Sale price | `5 900 000 MAD` | `5 900 000 MAD` embedded as LTR run | Non-breaking grouping; never wrap amount/currency |
| Rent | `8 500 MAD/mois` | `8 500 MAD/شهر` | `MAD` code visible; `/mois` lighter weight |
| Surface | `420 m²` | `420 م²` or `420 m²` with LTR isolation | Western digits; NBSP before unit |
| Phone | `+212 6 57 51 63 01` | `+212 6 57 51 63 01` isolated LTR | `tel:` link; `dir="ltr"` |
| Date | `mardi 22 décembre 2026` / `24 décembre 2026 à 11:00` | `الثلاثاء 22 ديسمبر 2026` / `24 ديسمبر 2026، 11:00` | Locale date; 24h time; Africa/Casablanca; Latin digits |
| Email | `yasmine.benali@zkrestate.com` | isolated LTR | `mailto:` link |
| Count | `9 biens` / `1 bien` / `5 utilisateurs` | `9 عقارات` / `عقار واحد` / `5 مستخدمين` | Use ICU plural rules; no naive "s" append |
| Missing value | `—` with visually hidden « Non renseigné » | `—` with « غير محدد » | Never show null/undefined/NaN |

---

## 8. Known content inconsistencies to fix outside M1.1 (not modified)

1. **Existing seed is English and USD-oriented.** `prisma/seed.ts` contains English titles/descriptions and an inconsistent rental price (850 000 for a FOR_RENT studio) and all listings marked featured. The mock deck supersedes it for design only. A production seed/content refresh needs approval (roadmap M6).
2. **Existing admin FAQ has a false instruction.** `src/app/admin/help/page.tsx` says admins can promote users to Agent/Admin in Users, but Users is read-only and role management is not implemented. Use the truthful FAQ in section 5.1 in the mockup; implement the copy correction in M4 and keep role management proposed (M5).
3. **Existing M1 example prices varied.** Earlier framing examples used `1 250 000 MAD` for a 420 m² villa and `2 950 000 MAD` for a Marrakech villa. For specific mock listings, this deck is canonical: p8 = `5 900 000 MAD`. `1 250 000 MAD` remains only a number-format example.
4. **Gallery data is currently single-image per seed listing.** Multi-image gallery frames use the tagged layout fixture in section 1.9; production must render the listing's own `images[]`.
5. **No neighborhood/amenities/condition fields exist.** Descriptions may mention a pool or sea view in prose, but those are not structured facts, filters or badges in V1 frames.

---

## 9. Approval requests for mock content

1. Approve this deck as the single canonical data/copy source for the Figma build.
2. Approve the illustrative Moroccan names, phone numbers and `@zkrestate.com`/`@example.ma` emails (clearly marked as demo data).
3. Approve replacement of the existing admin FAQ copy with the truthful wording in section 5.1 when M4 begins (no code changed now).
4. Confirm that existing property photos will be used unchanged in Figma, and that any curated Moroccan photography or seed refresh is deferred to M6 with separate approval.
5. Confirm native review is required for all Arabic copy before production.
