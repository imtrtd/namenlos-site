import type { Lang } from "@/lib/i18n";
import { SITE } from "@/lib/site";

/**
 * Legal pages: Impressum (§ 5 DDG), AGB with Widerrufsbelehrung, Datenschutzerklärung
 * (Art. 13 DSGVO), Hygiene, Aftercare. German is the binding version; EN / RU / UK are
 * translations for convenience.
 *
 * OPERATOR holds every fact about the business. Values in [square brackets] are not
 * known yet and must be filled in before this goes live: the Impressum is mandatory.
 */
export const OPERATOR = {
  /** Full legal name of the person running the business (not an alias). */
  name: "[bitte ergänzen: Vor- und Nachname]",
  /** Address where the business can be served with documents; a PO box is not enough. */
  street: "[bitte ergänzen: Straße und Hausnummer]",
  city: "[bitte ergänzen: PLZ] Nürnberg",
  country: "Deutschland",
  email: "[bitte ergänzen: E-Mail-Adresse]",
  /** A second fast way to reach the business besides e-mail. */
  phone: "[bitte ergänzen: Telefonnummer]",
  /** VAT ID if there is one; otherwise the small-business note below applies. */
  vatId: "",
  /** true if VAT is not charged under § 19 UStG (Kleinunternehmerregelung). */
  smallBusiness: true,
  /** Deposit that holds a slot, credited to the final price. */
  deposit: "[bitte ergänzen: Betrag] €",
  /** Free cancellation / rescheduling until this many hours before the session. */
  cancelHours: 48,
  /** How long booking requests that never became a session are kept. */
  requestRetentionMonths: 6,
};

export type LegalId = "imprint" | "terms" | "privacy" | "aftercare" | "hygiene";

type Section = { h: string; html: string };
type Page = { title: string; sections: Section[] };

const O = OPERATOR;
const ADDRESS = `${O.name}<br>${SITE.name} Tattoo<br>${O.street}<br>${O.city}<br>${O.country}`;
const CONTACT = `E-Mail: ${O.email}<br>Telefon: ${O.phone}<br>Instagram: ${SITE.igHandle} · Telegram: ${SITE.tgHandle}`;
const BAYLDA =
  "Bayerisches Landesamt für Datenschutzaufsicht (BayLDA), Promenade 18, 91522 Ansbach, <a href=\"https://www.lda.bayern.de\" rel=\"noopener noreferrer\">www.lda.bayern.de</a>";
const VAT_DE = O.vatId
  ? `<p>Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG: ${O.vatId}</p>`
  : O.smallBusiness
    ? "<p>Kleinunternehmer gemäß § 19 UStG; es wird keine Umsatzsteuer ausgewiesen.</p>"
    : "";
const VAT_EN = O.vatId
  ? `<p>VAT ID (§ 27a UStG): ${O.vatId}</p>`
  : O.smallBusiness
    ? "<p>Small business under § 19 UStG; no VAT is charged.</p>"
    : "";
const VAT_RU = O.vatId
  ? `<p>Номер плательщика НДС (§ 27a UStG): ${O.vatId}</p>`
  : O.smallBusiness
    ? "<p>Малое предприятие по § 19 UStG; НДС не начисляется.</p>"
    : "";
const VAT_UK = O.vatId
  ? `<p>Номер платника ПДВ (§ 27a UStG): ${O.vatId}</p>`
  : O.smallBusiness
    ? "<p>Мале підприємство за § 19 UStG; ПДВ не нараховується.</p>"
    : "";

const WITHDRAWAL_FORM = `<p><em>Muster-Widerrufsformular</em><br>(Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus und senden Sie es zurück.)</p>
<p>An: ${O.name}, ${O.street}, ${O.city}, E-Mail: ${O.email}</p>
<p>Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über die Erbringung der folgenden Dienstleistung (*)<br>
— Bestellt am (*) / erhalten am (*)<br>
— Name des/der Verbraucher(s)<br>
— Anschrift des/der Verbraucher(s)<br>
— Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier)<br>
— Datum</p>
<p>(*) Unzutreffendes streichen.</p>`;

const GERMAN_PREVAILS = {
  en: "<p><em>This is a translation for convenience. Only the German version is legally binding.</em></p>",
  ru: "<p><em>Это перевод для удобства. Юридическую силу имеет только немецкая версия.</em></p>",
  uk: "<p><em>Це переклад для зручності. Юридичну силу має лише німецька версія.</em></p>",
};

const pages: Record<LegalId, Record<Lang, Page>> = {
  imprint: {
    de: {
      title: "Impressum",
      sections: [
        { h: "Angaben gemäß § 5 DDG", html: `<p>${ADDRESS}</p>` },
        { h: "Kontakt", html: `<p>${CONTACT}</p>` },
        { h: "Steuer", html: VAT_DE || "<p>—</p>" },
        {
          h: "Verantwortlich für den Inhalt",
          html: `<p>${O.name}, Anschrift wie oben.</p>`,
        },
        {
          h: "Verbraucherstreitbeilegung",
          html: "<p>Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>",
        },
      ],
    },
    en: {
      title: "Legal notice (Impressum)",
      sections: [
        { h: "Provider (§ 5 DDG)", html: `<p>${ADDRESS}</p>` },
        { h: "Contact", html: `<p>${CONTACT}</p>` },
        { h: "Tax", html: VAT_EN || "<p>—</p>" },
        { h: "Responsible for content", html: `<p>${O.name}, address as above.</p>` },
        {
          h: "Consumer dispute resolution",
          html: "<p>We are neither willing nor obliged to take part in dispute resolution proceedings before a consumer arbitration board.</p>",
        },
      ],
    },
    ru: {
      title: "Импрессум",
      sections: [
        { h: "Сведения по § 5 DDG", html: `<p>${ADDRESS}</p>` },
        { h: "Контакты", html: `<p>${CONTACT}</p>` },
        { h: "Налоги", html: VAT_RU || "<p>—</p>" },
        { h: "Ответственная за содержание", html: `<p>${O.name}, адрес выше.</p>` },
        {
          h: "Урегулирование споров с потребителями",
          html: "<p>Мы не обязаны и не готовы участвовать в процедурах урегулирования споров в потребительской арбитражной комиссии.</p>",
        },
      ],
    },
    uk: {
      title: "Імпресум",
      sections: [
        { h: "Відомості за § 5 DDG", html: `<p>${ADDRESS}</p>` },
        { h: "Контакти", html: `<p>${CONTACT}</p>` },
        { h: "Податки", html: VAT_UK || "<p>—</p>" },
        { h: "Відповідальна за зміст", html: `<p>${O.name}, адреса вище.</p>` },
        {
          h: "Врегулювання спорів зі споживачами",
          html: "<p>Ми не зобов'язані й не готові брати участь у процедурах врегулювання спорів у споживчій арбітражній комісії.</p>",
        },
      ],
    },
  },

  terms: {
    de: {
      title: "AGB",
      sections: [
        {
          h: "1. Geltungsbereich",
          html: `<p>Diese Allgemeinen Geschäftsbedingungen gelten für alle Verträge über Tätowierungen zwischen ${O.name} („NAMENLOS“, „die Künstlerin“) und ihren Kundinnen und Kunden. Anbieterangaben: siehe <a href="/impressum">Impressum</a>.</p>`,
        },
        {
          h: "2. Anfrage und Vertragsschluss",
          html: `<ul><li>Das Buchungsformular auf namenlos.tattoo und Nachrichten per Instagram oder Telegram sind unverbindliche Anfragen. Sie reservieren noch keinen Termin.</li><li>Der Vertrag kommt erst zustande, wenn die Künstlerin den Termin (Datum, Uhrzeit, Ort, Motiv, Preis bzw. Preisrahmen) in Textform bestätigt und Sie diese Bestätigung annehmen; ist eine Anzahlung vereinbart, mit deren Eingang.</li><li>Es handelt sich um einen Werkvertrag (§ 631 BGB). Vertragssprachen: Deutsch und Englisch.</li></ul>`,
        },
        {
          h: "3. Preise und Anzahlung",
          html: `<ul><li>Preise werden individuell vereinbart. Für fertige Designs (Flash) gilt der auf der Website angegebene Festpreis. Alle Preise sind Endpreise${O.smallBusiness && !O.vatId ? "; nach § 19 UStG wird keine Umsatzsteuer berechnet" : ""}.</li><li>Zur Reservierung kann eine Anzahlung von ${O.deposit} verlangt werden. Sie wird vollständig auf den Endpreis angerechnet.</li><li>Der Restbetrag ist nach der Sitzung fällig.</li></ul>`,
        },
        {
          h: "4. Verschieben, Absage, Nichterscheinen",
          html: `<ul><li>Bis ${O.cancelHours} Stunden vor dem Termin können Sie kostenlos absagen oder verschieben. Die Anzahlung wird dann auf einen neuen Termin übertragen oder auf Wunsch erstattet.</li><li>Bei späterer Absage oder Nichterscheinen darf die Künstlerin die Anzahlung als pauschalen Ersatz für Entwurf, Vorbereitung und den freigehaltenen Termin behalten. Sie können nachweisen, dass kein oder ein wesentlich geringerer Schaden entstanden ist.</li><li>Muss die Künstlerin absagen (z. B. Krankheit), erhalten Sie einen neuen Termin oder die Anzahlung vollständig zurück.</li><li>Ihr gesetzliches Widerrufsrecht (Ziffer 9) bleibt unberührt.</li></ul>`,
        },
        {
          h: "5. Ihre Mitwirkung und Gesundheit",
          html: `<ul><li>Tätowiert werden nur Personen ab 18 Jahren, auch nicht mit Zustimmung der Eltern. Bitte bringen Sie einen amtlichen Ausweis mit.</li><li>Vor der Sitzung füllen Sie einen Gesundheitsfragebogen aus und unterschreiben eine Aufklärungs- und Einwilligungserklärung. Sie sind verpflichtet, alle Fragen vollständig und wahrheitsgemäß zu beantworten, insbesondere zu Allergien, Medikamenten (z. B. Blutverdünner, Antibiotika), Hautkrankheiten, Diabetes, Immunschwäche, Blutgerinnungsstörungen, Infektionskrankheiten, Schwangerschaft und Stillzeit.</li><li>Erscheinen Sie nüchtern (kein Alkohol, keine Drogen), ausgeruht und mit gesunder, unbehandelter Haut an der Stelle (kein Sonnenbrand, keine frische Rasur-Reizung).</li><li>Die Künstlerin darf die Sitzung ablehnen, verschieben oder abbrechen, wenn sie eine Tätowierung gesundheitlich oder fachlich nicht für vertretbar hält, Sie unter Einfluss von Alkohol oder Drogen stehen oder sich respektlos verhalten. Liegt der Grund bei Ihnen, gilt Ziffer 4 Satz 2 entsprechend.</li><li>Für Folgen unrichtiger oder verschwiegener Angaben sind Sie selbst verantwortlich; Ansprüche gegen die Künstlerin bestehen insoweit nicht, es sei denn, sie hätte das Risiko erkennen müssen.</li></ul>`,
        },
        {
          h: "6. Entwurf, Freigabe, Urheberrecht, Fotos",
          html: `<ul><li>Vor dem Stechen prüfen Sie die Schablone auf der Haut und geben Motiv, Größe, Platzierung und bei Schriftzügen die genaue Schreibweise ausdrücklich frei. Mit der Freigabe gilt die Gestaltung als abgenommen; eine Ausführung, die der freigegebenen Schablone entspricht, ist kein Mangel.</li><li>Für Rechtschreibung, Bedeutung und Übersetzung von Texten, Zahlen, Daten und Symbolen sind Sie verantwortlich, auch wenn die Künstlerin bei der Gestaltung hilft.</li><li>Bei Handarbeit sind geringe Abweichungen vom Entwurf möglich und kein Mangel. Freihand-Elemente werden nach künstlerischem Ermessen der Künstlerin umgesetzt.</li><li>Entwürfe der Künstlerin sind urheberrechtlich geschützt. Sie erhalten das Recht, das Motiv auf Ihrer Haut zu tragen und zu zeigen; jede weitere Verwendung (z. B. Weitergabe an andere Tätowierer, Druck auf Waren) bedarf der Zustimmung.</li><li>Bringen Sie eine eigene Vorlage mit, versichern Sie, dass Sie diese verwenden dürfen, und stellen die Künstlerin von Ansprüchen Dritter wegen dieser Vorlage frei.</li><li>Fotos des fertigen Tattoos für Portfolio und Instagram werden nur mit Ihrer ausdrücklichen Einwilligung veröffentlicht; Ihr Gesicht nur, wenn Sie gesondert zustimmen. Die Einwilligung können Sie jederzeit widerrufen.</li></ul>`,
        },
        {
          h: "7. Risiken, Heilung und Mängel",
          html: `<ul><li>Eine Tätowierung ist eine Verletzung der Haut. Auch bei fachgerechter und hygienischer Arbeit bestehen Restrisiken, über die Sie vorab aufgeklärt werden, insbesondere Schmerzen, Schwellung, Blutung, Kreislaufprobleme, Infektionen, allergische Reaktionen auf Farben (auch Jahre später), Narben- oder Keloidbildung, Verlaufen der Farbe („Blowout“) und ungleichmäßige Heilung. Tritt ein solches Risiko ohne Verschulden der Künstlerin ein, ist das kein Mangel.</li><li>Das Ergebnis hängt wesentlich von Hauttyp, Körperstelle, Sonne und Ihrer Nachsorge ab (siehe <a href="/aftercare">Aftercare</a>). Leichtes Verblassen, kleine Farbunterschiede und eine etwas weichere Linie nach der Heilung sind normal.</li><li>An Händen, Fingern, Füßen, Lippen, Ohren, Gelenkinnenseiten und auf stark beanspruchter oder vernarbter Haut verblassen oder verlaufen Tattoos erfahrungsgemäß deutlich stärker. Auf Ihren Wunsch dort gestochene Tattoos tätowiert die Künstlerin auf Ihr Risiko; ein Verblassen oder Verlaufen dort ist kein Mangel und begründet keinen Anspruch auf kostenloses Nachstechen.</li><li>Für Folgen unzureichender Nachsorge, von Sonne, Solarium, Baden, Sport, Kratzen oder Behandlungen durch Dritte haftet die Künstlerin nicht.</li><li>Im Übrigen gelten die gesetzlichen Mängelrechte. Bitte melden Sie einen vermuteten Mangel möglichst bald nach der Abheilung mit Fotos. Sie geben der Künstlerin zuerst Gelegenheit zur Nachbesserung durch Nachstechen. Ein Nachstechen innerhalb von [bitte ergänzen: Zeitraum, z. B. 3 Monaten] nach der Sitzung ist [bitte ergänzen: kostenlos / Preis], wenn die Nachsorgehinweise beachtet wurden.</li></ul>`,
        },
        {
          h: "8. Haftung",
          html: `<ol><li>Die Künstlerin haftet unbeschränkt bei Vorsatz und grober Fahrlässigkeit, bei Verletzung von Leben, Körper oder Gesundheit sowie nach dem Produkthaftungsgesetz.</li><li>Bei leicht fahrlässiger Verletzung einer wesentlichen Vertragspflicht (einer Pflicht, deren Erfüllung die ordnungsgemäße Durchführung des Vertrags überhaupt erst ermöglicht und auf deren Einhaltung Sie regelmäßig vertrauen dürfen) ist die Haftung auf den vertragstypischen, vorhersehbaren Schaden begrenzt.</li><li>Im Übrigen ist die Haftung für leichte Fahrlässigkeit ausgeschlossen. Das gilt auch für mitgebrachte Gegenstände und Kleidung (z. B. Farbflecken).</li><li>Diese Beschränkungen gelten auch für Hilfspersonen der Künstlerin.</li><li>Sie haften für Schäden, die durch unrichtige oder verschwiegene Angaben oder durch Ihr Verhalten im Studio entstehen.</li></ol>`,
        },
        {
          h: "9. Widerrufsbelehrung",
          html: `<p>Wird der Vertrag ausschließlich über Fernkommunikationsmittel (z. B. Instagram, Telegram, E-Mail) geschlossen, haben Verbraucher ein gesetzliches Widerrufsrecht:</p>
<p><strong>Widerrufsrecht</strong><br>Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen. Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsabschlusses.</p>
<p>Um Ihr Widerrufsrecht auszuüben, müssen Sie uns (${O.name}, ${O.street}, ${O.city}, E-Mail: ${O.email}, Telefon: ${O.phone}) mittels einer eindeutigen Erklärung (z. B. ein mit der Post versandter Brief oder E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren. Sie können dafür das unten stehende Muster-Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist. Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Widerrufsfrist absenden.</p>
<p><strong>Folgen des Widerrufs</strong><br>Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags bei uns eingegangen ist. Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben, es sei denn, mit Ihnen wurde ausdrücklich etwas anderes vereinbart; in keinem Fall werden Ihnen wegen dieser Rückzahlung Entgelte berechnet.</p>
<p>Haben Sie verlangt, dass die Dienstleistungen während der Widerrufsfrist beginnen sollen, so haben Sie uns einen angemessenen Betrag zu zahlen, der dem Anteil der bis zu dem Zeitpunkt, zu dem Sie uns von der Ausübung des Widerrufsrechts hinsichtlich dieses Vertrags unterrichten, bereits erbrachten Dienstleistungen im Vergleich zum Gesamtumfang der im Vertrag vorgesehenen Dienstleistungen entspricht.</p>
<p><strong>Vorzeitiges Erlöschen</strong><br>Das Widerrufsrecht erlischt, wenn die Tätowierung vollständig erbracht ist und Sie vor Beginn ausdrücklich zugestimmt haben, dass vor Ablauf der Widerrufsfrist begonnen wird, und bestätigt haben, dass Sie Ihr Widerrufsrecht mit vollständiger Vertragserfüllung verlieren.</p>
${WITHDRAWAL_FORM}`,
        },
        {
          h: "10. Schlussbestimmungen",
          html: "<p>Es gilt deutsches Recht unter Ausschluss des UN-Kaufrechts. Zwingende Verbraucherschutzvorschriften des Staates, in dem Sie Ihren gewöhnlichen Aufenthalt haben, bleiben unberührt. Sollte eine Bestimmung unwirksam sein, bleiben die übrigen wirksam.</p>",
        },
      ],
    },
    en: {
      title: "Terms (AGB)",
      sections: [
        { h: "Note", html: GERMAN_PREVAILS.en },
        {
          h: "1. Scope",
          html: `<p>These terms apply to all tattoo contracts between ${O.name} (“NAMENLOS”, “the Artist”) and her clients. Provider details: see <a href="/impressum">Legal notice</a>.</p>`,
        },
        {
          h: "2. Request and contract",
          html: "<ul><li>The booking form and messages via Instagram or Telegram are non-binding requests. They do not reserve a slot.</li><li>The contract is concluded only when the Artist confirms the session in writing (date, time, place, design, price or price range) and you accept; if a deposit is agreed, when it arrives.</li><li>It is a contract for work (§ 631 BGB). Contract languages: German and English.</li></ul>",
        },
        {
          h: "3. Prices and deposit",
          html: `<ul><li>Prices are agreed individually. Ready designs (flash) cost the fixed price shown on the site. All prices are final prices${O.smallBusiness && !O.vatId ? "; no VAT is charged (§ 19 UStG)" : ""}.</li><li>A deposit of ${O.deposit} may be required to hold the slot. It is credited in full to the final price.</li><li>The balance is due after the session.</li></ul>`,
        },
        {
          h: "4. Rescheduling, cancellation, no-show",
          html: `<ul><li>You can cancel or reschedule free of charge up to ${O.cancelHours} hours before the session. The deposit then moves to the new date or is refunded on request.</li><li>If you cancel later or do not show up, the Artist may keep the deposit as a flat compensation for design, preparation and the reserved time. You may prove that no loss, or a much smaller one, occurred.</li><li>If the Artist has to cancel (e.g. illness), you get a new date or your deposit back in full.</li><li>Your statutory right of withdrawal (section 9) is not affected.</li></ul>`,
        },
        {
          h: "5. Your cooperation and health",
          html: "<ul><li>Tattoos only for people aged 18 or over, not even with parental consent. Bring an official ID.</li><li>Before the session you fill in a health questionnaire and sign an information and consent form. You must answer all questions fully and truthfully, especially about allergies, medication (e.g. blood thinners, antibiotics), skin conditions, diabetes, immune deficiency, clotting disorders, infectious diseases, pregnancy and breastfeeding.</li><li>Come sober, rested and with healthy, untreated skin in the area (no sunburn, no fresh shaving irritation).</li><li>The Artist may refuse, postpone or stop the session if she considers tattooing medically or professionally unjustifiable, if you are under the influence of alcohol or drugs, or behave disrespectfully. If the reason lies with you, section 4 sentence 2 applies accordingly.</li><li>You are responsible for the consequences of false or withheld information; there are no claims against the Artist in this respect unless she should have recognised the risk.</li></ul>",
        },
        {
          h: "6. Design, approval, copyright, photos",
          html: "<ul><li>Before needling you check the stencil on your skin and expressly approve design, size, placement and, for lettering, the exact spelling. With your approval the design is accepted; work that matches the approved stencil is not a defect.</li><li>You are responsible for spelling, meaning and translation of texts, numbers, dates and symbols, even if the Artist helps with the design.</li><li>Handwork may differ slightly from the sketch; this is not a defect. Freehand elements are done at the Artist’s artistic discretion.</li><li>The Artist’s designs are protected by copyright. You may wear and show the design on your skin; any other use needs consent.</li><li>If you bring your own reference, you confirm you may use it and indemnify the Artist against third-party claims about it.</li><li>Photos of the finished tattoo are published only with your explicit consent; your face only with separate consent. You can withdraw consent at any time.</li></ul>",
        },
        {
          h: "7. Risks, healing and defects",
          html: `<ul><li>A tattoo injures the skin. Even with skilled and hygienic work there are residual risks you are informed about in advance, in particular pain, swelling, bleeding, circulation problems, infections, allergic reactions to inks (even years later), scarring or keloids, ink spreading (“blowout”) and uneven healing. If such a risk occurs without the Artist’s fault, it is not a defect.</li><li>The result depends largely on skin type, body area, sun and your aftercare (see <a href="/aftercare">Aftercare</a>). Slight fading, small colour differences and slightly softer lines after healing are normal.</li><li>On hands, fingers, feet, lips, ears, inner joints and heavily used or scarred skin, tattoos fade or spread much more. If you want a tattoo there, the Artist does it at your risk; fading or spreading there is not a defect and gives no right to a free touch-up.</li><li>The Artist is not liable for consequences of poor aftercare, sun, tanning beds, bathing, sport, scratching or treatment by others.</li><li>Otherwise statutory warranty rights apply. Please report a suspected defect soon after healing, with photos. You first give the Artist the chance to fix it by a touch-up. A touch-up within [to be completed: period, e.g. 3 months] is [to be completed: free / price] if aftercare was followed.</li></ul>`,
        },
        {
          h: "8. Liability",
          html: "<ol><li>The Artist is fully liable for intent and gross negligence, for injury to life, body or health and under the Product Liability Act.</li><li>For slightly negligent breach of an essential contractual obligation (one whose fulfilment makes proper performance possible and on which you may regularly rely), liability is limited to the typical, foreseeable damage.</li><li>Otherwise liability for slight negligence is excluded, including for items and clothing you bring (e.g. ink stains).</li><li>These limits also apply to the Artist’s assistants.</li><li>You are liable for damage caused by false or withheld information or your behaviour in the studio.</li></ol>",
        },
        {
          h: "9. Right of withdrawal",
          html: "<p>If the contract is concluded only by means of distance communication (e.g. Instagram, Telegram, e-mail), consumers have a statutory right to withdraw within 14 days of the contract without giving reasons. The binding wording, the consequences of withdrawal and the model withdrawal form are in section 9 of the German version. The right expires when the tattoo has been completed and you expressly agreed beforehand that work may start before the withdrawal period ends, confirming you would then lose the right.</p>",
        },
        {
          h: "10. Final provisions",
          html: "<p>German law applies, excluding the UN Convention on Contracts for the International Sale of Goods. Mandatory consumer protection rules of the country where you usually live remain unaffected. If a clause is invalid, the rest remain valid.</p>",
        },
      ],
    },
    ru: {
      title: "Условия (AGB)",
      sections: [
        { h: "Примечание", html: GERMAN_PREVAILS.ru },
        {
          h: "1. Сфера действия",
          html: `<p>Условия действуют для всех договоров на татуировку между ${O.name} («NAMENLOS», «мастер») и клиентами. Сведения о мастере: см. <a href="/impressum">Импрессум</a>.</p>`,
        },
        {
          h: "2. Заявка и договор",
          html: "<ul><li>Форма записи и сообщения в Instagram или Telegram — необязывающие запросы. Они не бронируют время.</li><li>Договор заключается, только когда мастер письменно подтверждает сеанс (дата, время, место, эскиз, цена или диапазон цены) и вы соглашаетесь; если оговорён депозит — после его поступления.</li><li>Это договор подряда (§ 631 BGB). Языки договора: немецкий и английский.</li></ul>",
        },
        {
          h: "3. Цены и депозит",
          html: `<ul><li>Цена согласуется индивидуально. Для готовых эскизов (флэш) действует фиксированная цена с сайта. Все цены окончательные${O.smallBusiness && !O.vatId ? "; НДС не начисляется (§ 19 UStG)" : ""}.</li><li>Для брони может потребоваться депозит ${O.deposit}. Он полностью засчитывается в итоговую цену.</li><li>Остаток оплачивается после сеанса.</li></ul>`,
        },
        {
          h: "4. Перенос, отмена, неявка",
          html: `<ul><li>До ${O.cancelHours} часов до сеанса отмена или перенос бесплатны. Депозит переносится на новую дату или по желанию возвращается.</li><li>При более поздней отмене или неявке мастер может оставить депозит как компенсацию за эскиз, подготовку и забронированное время. Вы вправе доказать, что ущерба не было или он существенно меньше.</li><li>Если отменяет мастер (например, болезнь), вы получаете новую дату или полный возврат депозита.</li><li>Ваше законное право на отзыв (п. 9) сохраняется.</li></ul>`,
        },
        {
          h: "5. Ваше участие и здоровье",
          html: "<ul><li>Татуировки только с 18 лет, даже с согласия родителей — нет. Возьмите документ.</li><li>Перед сеансом вы заполняете анкету о здоровье и подписываете информированное согласие. Вы обязаны ответить на все вопросы полно и честно, особенно об аллергиях, лекарствах (разжижающие кровь, антибиотики), болезнях кожи, диабете, иммунодефиците, нарушениях свёртываемости, инфекциях, беременности и кормлении грудью.</li><li>Приходите трезвыми, отдохнувшими, со здоровой кожей на этом месте (без ожогов и свежего раздражения от бритья).</li><li>Мастер может отказать, перенести или прервать сеанс, если считает тату недопустимым по медицинским или профессиональным причинам, если вы под влиянием алкоголя или наркотиков или ведёте себя неуважительно. Если причина на вашей стороне, применяется п. 4, второе предложение.</li><li>За последствия ложных или скрытых сведений отвечаете вы; претензий к мастеру в этой части нет, если она не должна была распознать риск.</li></ul>",
        },
        {
          h: "6. Эскиз, утверждение, авторские права, фото",
          html: "<ul><li>Перед работой вы проверяете трафарет на коже и явно утверждаете рисунок, размер, место и, для надписей, точное написание. После утверждения дизайн считается принятым; работа, соответствующая утверждённому трафарету, — не дефект.</li><li>Вы отвечаете за правописание, смысл и перевод текстов, цифр, дат и символов, даже если мастер помогает с дизайном.</li><li>Ручная работа может немного отличаться от эскиза — это не дефект. Элементы фрихенда выполняются на художественное усмотрение мастера.</li><li>Эскизы мастера защищены авторским правом. Вы можете носить и показывать рисунок на коже; другое использование — только с согласия.</li><li>Принося свой референс, вы подтверждаете право его использовать и освобождаете мастера от претензий третьих лиц.</li><li>Фото готовой работы публикуются только с вашего явного согласия, лицо — только с отдельного. Согласие можно отозвать.</li></ul>",
        },
        {
          h: "7. Риски, заживление и недостатки",
          html: `<ul><li>Татуировка — это повреждение кожи. Даже при профессиональной и гигиеничной работе остаются риски, о которых вас предупреждают заранее: боль, отёк, кровотечение, проблемы с давлением, инфекции, аллергия на краски (даже через годы), рубцы или келоиды, расплывание краски («блоуаут»), неровное заживление. Если такой риск наступил без вины мастера, это не дефект.</li><li>Результат во многом зависит от типа кожи, места, солнца и ухода (см. <a href="/aftercare">Уход</a>). Лёгкое выцветание, небольшая разница в цвете и чуть более мягкие линии после заживления — норма.</li><li>На кистях, пальцах, стопах, губах, ушах, сгибах суставов и на рубцовой или сильно нагруженной коже тату выцветают или расплываются значительно сильнее. Если вы хотите тату там, мастер делает его на ваш риск; выцветание или расплывание там — не дефект и не даёт права на бесплатную коррекцию.</li><li>Мастер не отвечает за последствия плохого ухода, солнца, солярия, купания, спорта, расчёсывания или вмешательства третьих лиц.</li><li>В остальном действуют законные гарантийные права. Сообщите о предполагаемом недостатке вскоре после заживления, с фото. Сначала дайте мастеру возможность исправить коррекцией. Коррекция в течение [уточнить: срок, например 3 месяцев] — [уточнить: бесплатно / цена], если соблюдался уход.</li></ul>`,
        },
        {
          h: "8. Ответственность",
          html: "<ol><li>Мастер несёт полную ответственность за умысел и грубую неосторожность, за вред жизни, телу или здоровью и по Закону об ответственности за продукцию.</li><li>При лёгкой неосторожности в отношении существенной договорной обязанности (той, без которой договор нельзя исполнить надлежаще и на соблюдение которой вы вправе рассчитывать) ответственность ограничена типичным предвидимым ущербом.</li><li>В остальном ответственность за лёгкую неосторожность исключена, в том числе за принесённые вещи и одежду (например, пятна краски).</li><li>Эти ограничения действуют и для помощников мастера.</li><li>Вы отвечаете за ущерб из-за ложных или скрытых сведений или вашего поведения в студии.</li></ol>",
        },
        {
          h: "9. Право на отзыв",
          html: "<p>Если договор заключён только дистанционно (Instagram, Telegram, e-mail), у потребителя есть законное право отозвать его в течение 14 дней без объяснения причин. Обязательный текст, последствия отзыва и образец формы — в п. 9 немецкой версии. Право прекращается, когда тату полностью выполнено, а вы заранее явно согласились начать до истечения срока и подтвердили, что тогда теряете право на отзыв.</p>",
        },
        {
          h: "10. Заключительные положения",
          html: "<p>Применяется право Германии без Конвенции ООН о купле-продаже. Обязательные нормы защиты потребителей страны вашего постоянного проживания сохраняются. Недействительность одного пункта не затрагивает остальные.</p>",
        },
      ],
    },
    uk: {
      title: "Умови (AGB)",
      sections: [
        { h: "Примітка", html: GERMAN_PREVAILS.uk },
        {
          h: "1. Сфера дії",
          html: `<p>Умови діють для всіх договорів на татуювання між ${O.name} («NAMENLOS», «майстриня») та клієнтами. Відомості про майстриню: див. <a href="/impressum">Імпресум</a>.</p>`,
        },
        {
          h: "2. Заявка і договір",
          html: "<ul><li>Форма запису та повідомлення в Instagram або Telegram — необов'язкові запити. Вони не бронюють час.</li><li>Договір укладається, лише коли майстриня письмово підтверджує сеанс (дата, час, місце, ескіз, ціна або діапазон ціни) і ви погоджуєтесь; якщо узгоджено депозит — після його надходження.</li><li>Це договір підряду (§ 631 BGB). Мови договору: німецька та англійська.</li></ul>",
        },
        {
          h: "3. Ціни та депозит",
          html: `<ul><li>Ціна узгоджується індивідуально. Для готових ескізів (флеш) діє фіксована ціна з сайту. Усі ціни остаточні${O.smallBusiness && !O.vatId ? "; ПДВ не нараховується (§ 19 UStG)" : ""}.</li><li>Для броні може знадобитися депозит ${O.deposit}. Він повністю зараховується в підсумкову ціну.</li><li>Решта сплачується після сеансу.</li></ul>`,
        },
        {
          h: "4. Перенесення, скасування, неявка",
          html: `<ul><li>До ${O.cancelHours} годин до сеансу скасування або перенесення безкоштовні. Депозит переноситься на нову дату або за бажанням повертається.</li><li>При пізнішому скасуванні або неявці майстриня може залишити депозит як компенсацію за ескіз, підготовку та заброньований час. Ви маєте право довести, що збитку не було або він значно менший.</li><li>Якщо скасовує майстриня (наприклад, хвороба), ви отримуєте нову дату або повне повернення депозиту.</li><li>Ваше законне право на відкликання (п. 9) зберігається.</li></ul>`,
        },
        {
          h: "5. Ваша участь і здоров'я",
          html: "<ul><li>Татуювання лише з 18 років, навіть зі згодою батьків — ні. Візьміть документ.</li><li>Перед сеансом ви заповнюєте анкету про здоров'я та підписуєте інформовану згоду. Ви зобов'язані відповісти на всі запитання повно й чесно, особливо про алергії, ліки (що розріджують кров, антибіотики), хвороби шкіри, діабет, імунодефіцит, порушення згортання, інфекції, вагітність і годування груддю.</li><li>Приходьте тверезими, відпочилими, зі здоровою шкірою на цьому місці (без опіків і свіжого подразнення від гоління).</li><li>Майстриня може відмовити, перенести або перервати сеанс, якщо вважає тату неприпустимим з медичних чи професійних причин, якщо ви під впливом алкоголю чи наркотиків або поводитеся неповажно. Якщо причина з вашого боку, застосовується п. 4, друге речення.</li><li>За наслідки неправдивих або прихованих відомостей відповідаєте ви; претензій до майстрині в цій частині немає, якщо вона не мала розпізнати ризик.</li></ul>",
        },
        {
          h: "6. Ескіз, затвердження, авторське право, фото",
          html: "<ul><li>Перед роботою ви перевіряєте трафарет на шкірі та явно затверджуєте малюнок, розмір, місце і, для написів, точне написання. Після затвердження дизайн вважається прийнятим; робота, що відповідає затвердженому трафарету, — не недолік.</li><li>Ви відповідаєте за правопис, зміст і переклад текстів, цифр, дат і символів, навіть якщо майстриня допомагає з дизайном.</li><li>Ручна робота може трохи відрізнятися від ескізу — це не недолік. Елементи фрихенду виконуються на художній розсуд майстрині.</li><li>Ескізи майстрині захищені авторським правом. Ви можете носити й показувати малюнок на шкірі; інше використання — лише за згодою.</li><li>Приносячи свій референс, ви підтверджуєте право його використовувати та звільняєте майстриню від претензій третіх осіб.</li><li>Фото готової роботи публікуються лише з вашої явної згоди, обличчя — лише з окремої. Згоду можна відкликати.</li></ul>",
        },
        {
          h: "7. Ризики, загоєння та недоліки",
          html: `<ul><li>Татуювання — це пошкодження шкіри. Навіть за професійної та гігієнічної роботи залишаються ризики, про які вас попереджають заздалегідь: біль, набряк, кровотеча, проблеми з тиском, інфекції, алергія на фарби (навіть через роки), рубці чи келоїди, розпливання фарби («блоуаут»), нерівне загоєння. Якщо такий ризик настав без вини майстрині, це не недолік.</li><li>Результат значною мірою залежить від типу шкіри, місця, сонця й догляду (див. <a href="/aftercare">Догляд</a>). Легке вицвітання, невелика різниця кольору й трохи м'якші лінії після загоєння — норма.</li><li>На кистях, пальцях, стопах, губах, вухах, згинах суглобів і на рубцевій або сильно навантаженій шкірі тату вицвітають або розпливаються значно сильніше. Якщо ви хочете тату там, майстриня робить його на ваш ризик; вицвітання чи розпливання там — не недолік і не дає права на безкоштовну корекцію.</li><li>Майстриня не відповідає за наслідки поганого догляду, сонця, солярію, купання, спорту, розчісування або втручання третіх осіб.</li><li>В іншому діють законні гарантійні права. Повідомте про ймовірний недолік невдовзі після загоєння, з фото. Спершу дайте майстрині можливість виправити корекцією. Корекція протягом [уточнити: строк, наприклад 3 місяців] — [уточнити: безкоштовно / ціна], якщо дотримувався догляд.</li></ul>`,
        },
        {
          h: "8. Відповідальність",
          html: "<ol><li>Майстриня несе повну відповідальність за умисел і грубу необережність, за шкоду життю, тілу чи здоров'ю та за Законом про відповідальність за продукцію.</li><li>За легкої необережності щодо істотного договірного обов'язку (того, без якого договір не можна належно виконати і на дотримання якого ви вправі розраховувати) відповідальність обмежена типовою передбачуваною шкодою.</li><li>В іншому відповідальність за легку необережність виключена, зокрема за принесені речі й одяг (наприклад, плями фарби).</li><li>Ці обмеження діють і для помічників майстрині.</li><li>Ви відповідаєте за шкоду через неправдиві чи приховані відомості або вашу поведінку в студії.</li></ol>",
        },
        {
          h: "9. Право на відкликання",
          html: "<p>Якщо договір укладено лише дистанційно (Instagram, Telegram, e-mail), споживач має законне право відкликати його протягом 14 днів без пояснення причин. Обов'язковий текст, наслідки відкликання та зразок форми — у п. 9 німецької версії. Право припиняється, коли тату повністю виконано, а ви заздалегідь явно погодилися почати до закінчення строку й підтвердили, що тоді втрачаєте право на відкликання.</p>",
        },
        {
          h: "10. Прикінцеві положення",
          html: "<p>Застосовується право Німеччини без Конвенції ООН про купівлю-продаж. Обов'язкові норми захисту споживачів країни вашого постійного проживання зберігаються. Недійсність одного пункту не впливає на інші.</p>",
        },
      ],
    },
  },

  privacy: {
    de: {
      title: "Datenschutzerklärung",
      sections: [
        {
          h: "1. Verantwortliche",
          html: `<p>${ADDRESS}<br>${CONTACT}</p><p>Eine Datenschutzbeauftragte ist nicht bestellt und gesetzlich nicht erforderlich.</p>`,
        },
        {
          h: "2. Hosting und Server-Logs",
          html: "<p>Die Website wird über Cloudflare Pages bereitgestellt (Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107, USA). Beim Aufruf verarbeitet Cloudflare technisch notwendige Daten: IP-Adresse, Datum und Uhrzeit, aufgerufene Adresse, Browser- und Geräteangaben. Zweck ist die sichere und stabile Auslieferung der Website, Rechtsgrundlage Art. 6 Abs. 1 lit. f DSGVO. Mit Cloudflare besteht ein Auftragsverarbeitungsvertrag. Cloudflare ist nach dem EU-U.S. Data Privacy Framework zertifiziert (Angemessenheitsbeschluss, Art. 45 DSGVO).</p>",
        },
        {
          h: "3. Buchungsanfrage",
          html: `<p>Wenn Sie das Buchungsformular nutzen, verarbeiten wir: Name, Kontakt (Telefon, E-Mail oder Instagram), Art der Anfrage, Körperstelle, Größe, Stil und Idee, Wunschtermin, Budget, ggf. Firmendaten, gewähltes Design, Sprache und die Fotos, die Sie anhängen. Zweck: Ihre Anfrage beantworten, den Termin planen und den Vertrag durchführen (Art. 6 Abs. 1 lit. b DSGVO).</p><p>Angaben zu Ihrer Gesundheit (z. B. Allergien, Hauterkrankungen, Medikamente) und Fotos von Körperstellen können Gesundheitsdaten sein. Diese verarbeiten wir nur mit Ihrer ausdrücklichen Einwilligung (Art. 9 Abs. 2 lit. a DSGVO), die Sie mit dem Absenden des Formulars erteilen. Sie können sie jederzeit mit Wirkung für die Zukunft widerrufen.</p><p>Die Angaben sind freiwillig; ohne sie können wir Ihre Anfrage nicht bearbeiten.</p>`,
        },
        {
          h: "4. Datenbank",
          html: "<p>Anfragen und Fotos werden in einer Datenbank von Neon (Neon, Inc., ein Unternehmen der Databricks, Inc., USA) im Rechenzentrum Frankfurt am Main gespeichert. Mit Neon besteht ein Auftragsverarbeitungsvertrag. Ein Zugriff aus den USA ist nicht ausgeschlossen; Neon stützt Übermittlungen auf das EU-U.S. Data Privacy Framework. Fotos sind nur für die Künstlerin nach Anmeldung sichtbar.</p>",
        },
        {
          h: "5. Benachrichtigung über Telegram",
          html: "<p>Damit die Künstlerin Ihre Anfrage schnell sieht, wird sie (Text und angehängte Fotos) über die Bot-Schnittstelle von Telegram an ihr Konto gesendet. Anbieter ist Telegram (Telegram Messenger Inc. bzw. Telegram FZ-LLC, Dubai, Vereinigte Arabische Emirate). Für dieses Land gibt es keinen Angemessenheitsbeschluss der EU; es kann daher kein der EU gleichwertiges Datenschutzniveau garantiert werden, und Behörden dort könnten auf Daten zugreifen. Die Übermittlung erfolgt auf Grundlage Ihrer ausdrücklichen Einwilligung (Art. 49 Abs. 1 lit. a DSGVO), die Sie mit dem Absenden des Formulars erteilen. Wenn Sie das nicht möchten, schreiben Sie uns stattdessen per E-Mail.</p>",
        },
        {
          h: "6. Instagram und Telegram als Kontaktweg",
          html: "<p>Auf der Website gibt es nur Links zu Instagram (Meta Platforms Ireland Ltd.) und Telegram; es werden keine Inhalte dieser Dienste eingebettet. Erst wenn Sie einen Link öffnen oder uns dort schreiben, gelten die Datenschutzbestimmungen des jeweiligen Anbieters. Öffnen Sie die Website als Telegram-Mini-App, lädt sie ein Skript von telegram.org; bei normalem Aufruf geschieht das nicht.</p>",
        },
        {
          h: "7. Speicher im Browser, keine Cookies für Besucher",
          html: "<p>Wir verwenden keine Analyse- oder Werbe-Tools und setzen für Besucher keine Cookies. Im Speicher Ihres Browsers (localStorage / sessionStorage) werden nur Ihre Sprachwahl, im Lettering Lab Ihre Lieblingsschriften und beim Aufruf aus Telegram ein entsprechender Hinweis abgelegt. Das ist für die von Ihnen gewünschten Funktionen unbedingt erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG). Sie können diese Einträge in Ihren Browser-Einstellungen löschen. Schriftarten werden von unserem eigenen Server geladen.</p>",
        },
        {
          h: "8. Speicherdauer",
          html: `<p>Anfragen, aus denen kein Termin wird, löschen wir spätestens ${O.requestRetentionMonths} Monate nach dem letzten Kontakt. Daten zu durchgeführten Tätowierungen bewahren wir auf, solange Ansprüche aus dem Vertrag möglich sind (regelmäßige Verjährung, §§ 195, 199 BGB), Rechnungs- und Buchungsbelege bis zu zehn Jahre (§ 147 AO, § 257 HGB). Fotos für das Portfolio bis zum Widerruf Ihrer Einwilligung.</p>`,
        },
        {
          h: "9. Ihre Rechte",
          html: `<p>Sie haben das Recht auf Auskunft (Art. 15), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung (Art. 18), Datenübertragbarkeit (Art. 20) und Widerspruch gegen Verarbeitungen auf Grundlage berechtigter Interessen (Art. 21 DSGVO). Einwilligungen können Sie jederzeit widerrufen (Art. 7 Abs. 3 DSGVO). Eine Nachricht an ${O.email} genügt.</p><p>Sie können sich bei einer Datenschutzaufsichtsbehörde beschweren, zum Beispiel bei der für uns zuständigen: ${BAYLDA}.</p><p>Eine automatisierte Entscheidungsfindung oder Profilbildung findet nicht statt.</p>`,
        },
      ],
    },
    en: {
      title: "Privacy policy",
      sections: [
        { h: "Note", html: GERMAN_PREVAILS.en },
        {
          h: "1. Controller",
          html: `<p>${ADDRESS}<br>${CONTACT}</p><p>No data protection officer is appointed or legally required.</p>`,
        },
        {
          h: "2. Hosting and server logs",
          html: "<p>The site is delivered via Cloudflare Pages (Cloudflare, Inc., San Francisco, USA). When you visit, Cloudflare processes technically necessary data: IP address, date and time, page requested, browser and device details. Purpose: secure and stable delivery of the site; legal basis Art. 6(1)(f) GDPR. A data processing agreement is in place. Cloudflare is certified under the EU-U.S. Data Privacy Framework (adequacy decision, Art. 45 GDPR).</p>",
        },
        {
          h: "3. Booking request",
          html: "<p>When you use the booking form we process: name, contact (phone, e-mail or Instagram), type of request, body area, size, style and idea, preferred date, budget, company details if any, chosen design, language and the photos you attach. Purpose: answering your request, planning the session and performing the contract (Art. 6(1)(b) GDPR).</p><p>Information about your health (e.g. allergies, skin conditions, medication) and photos of body areas may be health data. We process it only with your explicit consent (Art. 9(2)(a) GDPR), which you give by sending the form. You can withdraw it at any time with effect for the future.</p><p>Providing the data is voluntary; without it we cannot handle your request.</p>",
        },
        {
          h: "4. Database",
          html: "<p>Requests and photos are stored in a Neon database (Neon, Inc., a Databricks company, USA) in the Frankfurt am Main data centre. A data processing agreement is in place. Access from the USA cannot be ruled out; Neon relies on the EU-U.S. Data Privacy Framework. Photos are visible only to the Artist after signing in.</p>",
        },
        {
          h: "5. Notification via Telegram",
          html: "<p>So the Artist sees your request quickly, it is sent (text and attached photos) through Telegram’s bot interface to her account. Provider: Telegram (Telegram Messenger Inc. / Telegram FZ-LLC, Dubai, United Arab Emirates). There is no EU adequacy decision for this country; an EU-equivalent level of data protection cannot be guaranteed and authorities there could access data. The transfer is based on your explicit consent (Art. 49(1)(a) GDPR), given by sending the form. If you do not want this, please write to us by e-mail instead.</p>",
        },
        {
          h: "6. Instagram and Telegram as contact",
          html: "<p>The site only links to Instagram (Meta Platforms Ireland Ltd.) and Telegram; no content from these services is embedded. Their privacy policies apply only once you open a link or message us there. If you open the site as a Telegram mini app, it loads a script from telegram.org; on a normal visit it does not.</p>",
        },
        {
          h: "7. Browser storage, no cookies for visitors",
          html: "<p>We use no analytics or advertising tools and set no cookies for visitors. Your browser storage (localStorage / sessionStorage) holds only your language choice, your favourite fonts in Lettering Lab and, when opened from Telegram, a matching flag. This is strictly necessary for features you request (§ 25(2) no. 2 TDDDG). You can delete these entries in your browser settings. Fonts are loaded from our own server.</p>",
        },
        {
          h: "8. Retention",
          html: `<p>Requests that do not lead to a session are deleted no later than ${O.requestRetentionMonths} months after the last contact. Data on completed tattoos is kept as long as contractual claims are possible (regular limitation period, §§ 195, 199 BGB); invoices and accounting records up to ten years (§ 147 AO, § 257 HGB). Portfolio photos until you withdraw consent.</p>`,
        },
        {
          h: "9. Your rights",
          html: `<p>You have the right of access (Art. 15), rectification (Art. 16), erasure (Art. 17), restriction (Art. 18), data portability (Art. 20) and to object to processing based on legitimate interests (Art. 21 GDPR). You can withdraw consent at any time (Art. 7(3) GDPR). A message to ${O.email} is enough.</p><p>You can complain to a data protection authority, for example the one responsible for us: ${BAYLDA}.</p><p>There is no automated decision-making or profiling.</p>`,
        },
      ],
    },
    ru: {
      title: "Конфиденциальность",
      sections: [
        { h: "Примечание", html: GERMAN_PREVAILS.ru },
        {
          h: "1. Ответственное лицо",
          html: `<p>${ADDRESS}<br>${CONTACT}</p><p>Уполномоченный по защите данных не назначен и по закону не требуется.</p>`,
        },
        {
          h: "2. Хостинг и логи сервера",
          html: "<p>Сайт работает через Cloudflare Pages (Cloudflare, Inc., Сан-Франциско, США). При посещении Cloudflare обрабатывает технически необходимые данные: IP-адрес, дату и время, адрес страницы, данные браузера и устройства. Цель — безопасная и стабильная работа сайта; основание — ст. 6(1)(f) GDPR. Заключён договор об обработке данных. Cloudflare сертифицирован по EU-U.S. Data Privacy Framework (решение об адекватности, ст. 45 GDPR).</p>",
        },
        {
          h: "3. Заявка на запись",
          html: "<p>При отправке формы мы обрабатываем: имя, контакт (телефон, e-mail или Instagram), тип заявки, место, размер, стиль и идею, желаемую дату, бюджет, данные компании (если есть), выбранный эскиз, язык и прикреплённые фото. Цель — ответить на заявку, спланировать сеанс и исполнить договор (ст. 6(1)(b) GDPR).</p><p>Сведения о здоровье (аллергии, болезни кожи, лекарства) и фото участков тела могут быть данными о здоровье. Мы обрабатываем их только с вашего явного согласия (ст. 9(2)(a) GDPR), которое вы даёте, отправляя форму. Его можно отозвать в любой момент на будущее.</p><p>Данные предоставляются добровольно; без них мы не сможем обработать заявку.</p>",
        },
        {
          h: "4. База данных",
          html: "<p>Заявки и фото хранятся в базе Neon (Neon, Inc., компания Databricks, США) в дата-центре во Франкфурте-на-Майне. Заключён договор об обработке данных. Доступ из США исключить нельзя; Neon опирается на EU-U.S. Data Privacy Framework. Фото видит только мастер после входа.</p>",
        },
        {
          h: "5. Уведомление через Telegram",
          html: "<p>Чтобы мастер быстро увидела заявку, она (текст и фото) отправляется через бот-интерфейс Telegram в её аккаунт. Провайдер — Telegram (Telegram Messenger Inc. / Telegram FZ-LLC, Дубай, ОАЭ). Для этой страны нет решения ЕС об адекватности: уровень защиты, равный ЕС, не гарантирован, и местные органы могут получить доступ к данным. Передача основана на вашем явном согласии (ст. 49(1)(a) GDPR), которое вы даёте, отправляя форму. Если вы против, напишите нам по e-mail.</p>",
        },
        {
          h: "6. Instagram и Telegram для связи",
          html: "<p>На сайте только ссылки на Instagram (Meta Platforms Ireland Ltd.) и Telegram; содержимое этих сервисов не встраивается. Их правила действуют, только когда вы открываете ссылку или пишете нам там. Если открыть сайт как мини-приложение Telegram, загружается скрипт с telegram.org; при обычном посещении — нет.</p>",
        },
        {
          h: "7. Хранилище браузера, без cookies",
          html: "<p>Мы не используем аналитику и рекламу и не ставим посетителям cookies. В хранилище браузера (localStorage / sessionStorage) сохраняются только выбранный язык, избранные шрифты в Lettering Lab и, при открытии из Telegram, соответствующая отметка. Это необходимо для функций, которые вы используете (§ 25(2) № 2 TDDDG). Эти записи можно удалить в настройках браузера. Шрифты загружаются с нашего сервера.</p>",
        },
        {
          h: "8. Сроки хранения",
          html: `<p>Заявки, по которым не было сеанса, удаляются не позднее ${O.requestRetentionMonths} месяцев после последнего контакта. Данные о выполненных татуировках хранятся, пока возможны претензии по договору (общий срок давности, §§ 195, 199 BGB); счета и бухгалтерия — до десяти лет (§ 147 AO, § 257 HGB). Фото для портфолио — до отзыва согласия.</p>`,
        },
        {
          h: "9. Ваши права",
          html: `<p>Вы вправе получить информацию (ст. 15), исправить (ст. 16), удалить (ст. 17), ограничить обработку (ст. 18), получить данные (ст. 20) и возразить против обработки на основе законного интереса (ст. 21 GDPR). Согласие можно отозвать в любой момент (ст. 7(3) GDPR). Достаточно написать на ${O.email}.</p><p>Вы можете подать жалобу в надзорный орган, например в ответственный за нас: ${BAYLDA}.</p><p>Автоматизированных решений и профилирования нет.</p>`,
        },
      ],
    },
    uk: {
      title: "Конфіденційність",
      sections: [
        { h: "Примітка", html: GERMAN_PREVAILS.uk },
        {
          h: "1. Відповідальна особа",
          html: `<p>${ADDRESS}<br>${CONTACT}</p><p>Уповноваженого з захисту даних не призначено, і за законом він не потрібен.</p>`,
        },
        {
          h: "2. Хостинг і логи сервера",
          html: "<p>Сайт працює через Cloudflare Pages (Cloudflare, Inc., Сан-Франциско, США). Під час відвідування Cloudflare обробляє технічно необхідні дані: IP-адресу, дату й час, адресу сторінки, дані браузера та пристрою. Мета — безпечна й стабільна робота сайту; підстава — ст. 6(1)(f) GDPR. Укладено договір про обробку даних. Cloudflare сертифікований за EU-U.S. Data Privacy Framework (рішення про адекватність, ст. 45 GDPR).</p>",
        },
        {
          h: "3. Заявка на запис",
          html: "<p>Під час надсилання форми ми обробляємо: ім'я, контакт (телефон, e-mail або Instagram), тип заявки, місце, розмір, стиль та ідею, бажану дату, бюджет, дані компанії (якщо є), обраний ескіз, мову та прикріплені фото. Мета — відповісти на заявку, спланувати сеанс і виконати договір (ст. 6(1)(b) GDPR).</p><p>Відомості про здоров'я (алергії, хвороби шкіри, ліки) та фото ділянок тіла можуть бути даними про здоров'я. Ми обробляємо їх лише з вашої явної згоди (ст. 9(2)(a) GDPR), яку ви надаєте, надсилаючи форму. Її можна відкликати будь-коли на майбутнє.</p><p>Дані надаються добровільно; без них ми не зможемо обробити заявку.</p>",
        },
        {
          h: "4. База даних",
          html: "<p>Заявки та фото зберігаються в базі Neon (Neon, Inc., компанія Databricks, США) у дата-центрі у Франкфурті-на-Майні. Укладено договір про обробку даних. Доступ із США виключити не можна; Neon спирається на EU-U.S. Data Privacy Framework. Фото бачить лише майстриня після входу.</p>",
        },
        {
          h: "5. Сповіщення через Telegram",
          html: "<p>Щоб майстриня швидко побачила заявку, вона (текст і фото) надсилається через бот-інтерфейс Telegram на її акаунт. Провайдер — Telegram (Telegram Messenger Inc. / Telegram FZ-LLC, Дубай, ОАЕ). Для цієї країни немає рішення ЄС про адекватність: рівень захисту, рівний ЄС, не гарантовано, і місцеві органи можуть отримати доступ до даних. Передача ґрунтується на вашій явній згоді (ст. 49(1)(a) GDPR), яку ви надаєте, надсилаючи форму. Якщо ви проти, напишіть нам e-mail.</p>",
        },
        {
          h: "6. Instagram і Telegram для зв'язку",
          html: "<p>На сайті лише посилання на Instagram (Meta Platforms Ireland Ltd.) і Telegram; вміст цих сервісів не вбудовується. Їхні правила діють, лише коли ви відкриваєте посилання або пишете нам там. Якщо відкрити сайт як міні-застосунок Telegram, завантажується скрипт із telegram.org; під час звичайного відвідування — ні.</p>",
        },
        {
          h: "7. Сховище браузера, без cookies",
          html: "<p>Ми не використовуємо аналітику й рекламу та не встановлюємо відвідувачам cookies. У сховищі браузера (localStorage / sessionStorage) зберігаються лише обрана мова, улюблені шрифти в Lettering Lab і, під час відкриття з Telegram, відповідна позначка. Це необхідно для функцій, якими ви користуєтеся (§ 25(2) № 2 TDDDG). Ці записи можна видалити в налаштуваннях браузера. Шрифти завантажуються з нашого сервера.</p>",
        },
        {
          h: "8. Строки зберігання",
          html: `<p>Заявки, за якими не було сеансу, видаляються не пізніше ніж через ${O.requestRetentionMonths} місяців після останнього контакту. Дані про виконані татуювання зберігаються, поки можливі претензії за договором (загальний строк позовної давності, §§ 195, 199 BGB); рахунки й бухгалтерія — до десяти років (§ 147 AO, § 257 HGB). Фото для портфоліо — до відкликання згоди.</p>`,
        },
        {
          h: "9. Ваші права",
          html: `<p>Ви маєте право на інформацію (ст. 15), виправлення (ст. 16), видалення (ст. 17), обмеження обробки (ст. 18), перенесення даних (ст. 20) та заперечення проти обробки на основі законного інтересу (ст. 21 GDPR). Згоду можна відкликати будь-коли (ст. 7(3) GDPR). Достатньо написати на ${O.email}.</p><p>Ви можете подати скаргу до наглядового органу, наприклад до відповідального за нас: ${BAYLDA}.</p><p>Автоматизованих рішень і профілювання немає.</p>`,
        },
      ],
    },
  },

  hygiene: {
    de: {
      title: "Hygiene",
      sections: [
        {
          h: "Rechtlicher Rahmen",
          html: "<p>Tätowieren unterliegt in Bayern der Hygiene-Verordnung (BayHygV): Wer tätowiert, muss die allgemein anerkannten Regeln der Hygiene sorgfältig beachten. Tattoo-Studios können nach § 36 Abs. 2 Infektionsschutzgesetz vom Gesundheitsamt überwacht werden. Grundlage unserer Arbeit ist ein schriftlicher Hygieneplan.</p>",
        },
        {
          h: "Arbeitsplatz und Material",
          html: "<ul><li>Nadeln und Kartuschen sind steril verpackte Einwegprodukte und werden nach jeder Kundin bzw. jedem Kunden entsorgt.</li><li>Einmalhandschuhe, Händedesinfektion vor jedem Arbeitsschritt, Hautdesinfektion vor dem Stechen.</li><li>Maschine, Kabel und Flaschen werden mit Schutzfolie abgedeckt; Arbeitsflächen werden zwischen den Sitzungen desinfiziert.</li><li>Farbe wird für jede Sitzung in Einwegnäpfchen abgefüllt; Reste werden verworfen.</li><li>Spitze Abfälle kommen in durchstichsichere Behälter.</li></ul>",
        },
        {
          h: "Tätowierfarben",
          html: "<p>Wir verwenden nur Farben, die den Vorgaben der REACH-Verordnung (Anhang XVII, Eintrag 75) und der Tätowiermittel-Verordnung entsprechen. Auf Wunsch erhalten Sie die Angaben vom Etikett der verwendeten Farben (u. a. Hersteller, Charge, Inhaltsstoffe), damit Sie sie z. B. bei einer Allergie ärztlich vorlegen können.</p>",
        },
        {
          h: "Vor der Sitzung",
          html: "<ul><li>Tätowiert wird nur ab 18 Jahren.</li><li>Kommen Sie nüchtern, ausgeruht, gegessen und mit sauberer Haut.</li><li>Bitte sprechen Sie vorher mit Ihrer Ärztin oder Ihrem Arzt, wenn Sie blutverdünnende Medikamente oder Antibiotika nehmen, Diabetes oder eine Immunschwäche haben, schwanger sind oder stillen, oder an der Stelle Hauterkrankungen, Muttermale oder Narben haben.</li><li>Die Künstlerin kann die Sitzung verschieben oder ablehnen, wenn die Haut oder der Gesundheitszustand es nicht zulassen.</li></ul>",
        },
        {
          h: "Hinweis",
          html: "<p>Ein Tattoo-Studio ist keine Arztpraxis. Bei Zeichen einer Entzündung oder allergischen Reaktion nach dem Tätowieren gehen Sie bitte zur Ärztin oder zum Arzt (siehe <a href=\"/aftercare\">Aftercare</a>).</p>",
        },
      ],
    },
    en: {
      title: "Hygiene",
      sections: [
        { h: "Note", html: GERMAN_PREVAILS.en },
        {
          h: "Legal framework",
          html: "<p>In Bavaria tattooing falls under the Hygiene Regulation (BayHygV): tattooists must carefully follow the generally accepted rules of hygiene. Tattoo studios can be monitored by the public health office under § 36(2) of the Infection Protection Act. Our work follows a written hygiene plan.</p>",
        },
        {
          h: "Workplace and materials",
          html: "<ul><li>Needles and cartridges are sterile single-use products and are discarded after each client.</li><li>Disposable gloves, hand disinfection before each step, skin disinfection before needling.</li><li>Machine, cables and bottles are covered with barrier film; work surfaces are disinfected between sessions.</li><li>Ink is filled into single-use caps for each session; leftovers are discarded.</li><li>Sharps go into puncture-proof containers.</li></ul>",
        },
        {
          h: "Tattoo inks",
          html: "<p>We use only inks that comply with REACH (Annex XVII, entry 75) and the German Tattoo Ink Regulation. On request you receive the label information of the inks used (e.g. manufacturer, batch, ingredients), for example to show a doctor in case of an allergy.</p>",
        },
        {
          h: "Before the session",
          html: "<ul><li>Tattoos only from 18.</li><li>Come sober, rested, fed and with clean skin.</li><li>Talk to your doctor first if you take blood thinners or antibiotics, have diabetes or a weakened immune system, are pregnant or breastfeeding, or have skin conditions, moles or scars in the area.</li><li>The Artist may postpone or refuse the session if your skin or health do not allow it.</li></ul>",
        },
        {
          h: "Note",
          html: "<p>A tattoo studio is not a doctor’s office. If you notice signs of infection or an allergic reaction after tattooing, please see a doctor (see <a href=\"/aftercare\">Aftercare</a>).</p>",
        },
      ],
    },
    ru: {
      title: "Гигиена",
      sections: [
        { h: "Примечание", html: GERMAN_PREVAILS.ru },
        {
          h: "Правовая основа",
          html: "<p>В Баварии татуирование подпадает под Положение о гигиене (BayHygV): мастер обязан тщательно соблюдать общепризнанные правила гигиены. Тату-студии может проверять ведомство здравоохранения по § 36(2) Закона о защите от инфекций. Работа ведётся по письменному плану гигиены.</p>",
        },
        {
          h: "Рабочее место и материалы",
          html: "<ul><li>Иглы и картриджи — стерильные одноразовые, утилизируются после каждого клиента.</li><li>Одноразовые перчатки, дезинфекция рук перед каждым шагом, дезинфекция кожи перед работой.</li><li>Машинка, провода и бутылки закрываются защитной плёнкой; поверхности дезинфицируются между сеансами.</li><li>Краска разливается в одноразовые колпачки на каждый сеанс; остатки утилизируются.</li><li>Острые отходы — в непрокалываемые контейнеры.</li></ul>",
        },
        {
          h: "Краски",
          html: "<p>Используются только краски, соответствующие REACH (приложение XVII, пункт 75) и немецкому Положению о тату-красках. По запросу вы получите данные с этикеток использованных красок (производитель, партия, состав), например чтобы показать врачу при аллергии.</p>",
        },
        {
          h: "Перед сеансом",
          html: "<ul><li>Татуировки только с 18 лет.</li><li>Приходите трезвыми, отдохнувшими, поев и с чистой кожей.</li><li>Сначала посоветуйтесь с врачом, если принимаете разжижающие кровь препараты или антибиотики, у вас диабет или ослабленный иммунитет, вы беременны или кормите грудью, или на этом месте есть болезни кожи, родинки или шрамы.</li><li>Мастер может перенести или отказать в сеансе, если кожа или здоровье этого не позволяют.</li></ul>",
        },
        {
          h: "Важно",
          html: "<p>Тату-студия — не медицинский кабинет. При признаках воспаления или аллергии после татуировки обратитесь к врачу (см. <a href=\"/aftercare\">Уход</a>).</p>",
        },
      ],
    },
    uk: {
      title: "Гігієна",
      sections: [
        { h: "Примітка", html: GERMAN_PREVAILS.uk },
        {
          h: "Правова основа",
          html: "<p>У Баварії татуювання підпадає під Положення про гігієну (BayHygV): майстер зобов'язаний ретельно дотримуватися загальновизнаних правил гігієни. Тату-студії може перевіряти відомство охорони здоров'я за § 36(2) Закону про захист від інфекцій. Робота ведеться за письмовим планом гігієни.</p>",
        },
        {
          h: "Робоче місце та матеріали",
          html: "<ul><li>Голки й картриджі — стерильні одноразові, утилізуються після кожного клієнта.</li><li>Одноразові рукавички, дезінфекція рук перед кожним кроком, дезінфекція шкіри перед роботою.</li><li>Машинка, дроти й пляшки закриваються захисною плівкою; поверхні дезінфікуються між сеансами.</li><li>Фарба розливається в одноразові ковпачки на кожен сеанс; залишки утилізуються.</li><li>Гострі відходи — у контейнери, що не проколюються.</li></ul>",
        },
        {
          h: "Фарби",
          html: "<p>Використовуються лише фарби, що відповідають REACH (додаток XVII, пункт 75) і німецькому Положенню про тату-фарби. На запит ви отримаєте дані з етикеток використаних фарб (виробник, партія, склад), наприклад щоб показати лікарю при алергії.</p>",
        },
        {
          h: "Перед сеансом",
          html: "<ul><li>Татуювання лише з 18 років.</li><li>Приходьте тверезими, відпочилими, поївши й із чистою шкірою.</li><li>Спершу порадьтеся з лікарем, якщо приймаєте препарати, що розріджують кров, або антибіотики, маєте діабет чи ослаблений імунітет, вагітні або годуєте груддю, або на цьому місці є хвороби шкіри, родимки чи шрами.</li><li>Майстриня може перенести сеанс або відмовити, якщо шкіра чи здоров'я цього не дозволяють.</li></ul>",
        },
        {
          h: "Важливо",
          html: "<p>Тату-студія — не медичний кабінет. За ознак запалення або алергії після татуювання зверніться до лікаря (див. <a href=\"/aftercare\">Догляд</a>).</p>",
        },
      ],
    },
  },

  aftercare: {
    de: {
      title: "Aftercare",
      sections: [
        {
          h: "Die ersten Stunden",
          html: "<ul><li>Lassen Sie die Folie so lange drauf, wie die Künstlerin es Ihnen sagt (bei Klarsichtfolie meist einige Stunden, bei Heilfolie bis zu einigen Tagen).</li><li>Danach mit lauwarmem Wasser und milder, parfümfreier Seife vorsichtig reinigen, mit einem sauberen Einmal-Papiertuch abtupfen und sehr dünn eine geeignete Wund- und Heilsalbe auftragen.</li><li>Waschen Sie vorher immer Ihre Hände.</li></ul>",
        },
        {
          h: "Bis zur Abheilung (meist 2–4 Wochen)",
          html: "<ul><li>Zwei- bis dreimal täglich reinigen und dünn eincremen; das Tattoo soll weder austrocknen noch aufweichen.</li><li>Nicht kratzen, nicht an Krusten oder Schuppen ziehen. Juckreiz und Schuppen sind normal.</li><li>Kein Baden, Schwimmbad, Meer, Sauna, Solarium; kurz duschen ist in Ordnung.</li><li>Keine direkte Sonne; danach dauerhaft Sonnenschutz mit hohem LSF verwenden.</li><li>Lockere, saubere Kleidung; Reibung (enge Kleidung, Sport an der Stelle) vermeiden.</li></ul>",
        },
        {
          h: "Wann zum Arzt?",
          html: `<p>Gehen Sie zur Ärztin oder zum Arzt, wenn die Rötung sich ausbreitet oder nach einigen Tagen stärker wird, die Stelle stark schwillt, heiß wird, zunehmend schmerzt, Eiter austritt, Sie Fieber bekommen oder Zeichen einer allergischen Reaktion (starker Juckreiz, Quaddeln, Ausschlag) auftreten. Bitte sagen Sie uns auch Bescheid (${SITE.tgHandle}); die Angaben zu den verwendeten Farben bekommen Sie von uns.</p>`,
        },
        {
          h: "Hinweis",
          html: "<p>Diese Hinweise ersetzen keine ärztliche Beratung. Halten Sie sich an das, was die Künstlerin Ihnen nach Ihrer Sitzung konkret empfiehlt.</p>",
        },
      ],
    },
    en: {
      title: "Aftercare",
      sections: [
        { h: "Note", html: GERMAN_PREVAILS.en },
        {
          h: "First hours",
          html: "<ul><li>Keep the wrap on as long as the Artist tells you (cling film usually a few hours, healing film up to a few days).</li><li>Then gently wash with lukewarm water and mild, fragrance-free soap, pat dry with a clean disposable paper towel and apply a very thin layer of a suitable wound-healing ointment.</li><li>Always wash your hands first.</li></ul>",
        },
        {
          h: "Until healed (usually 2–4 weeks)",
          html: "<ul><li>Clean and apply a thin layer two or three times a day; the tattoo should neither dry out nor stay soaked.</li><li>Do not scratch or pick scabs or flakes. Itching and flaking are normal.</li><li>No baths, pools, sea, sauna or tanning beds; a short shower is fine.</li><li>No direct sun; afterwards always use high-SPF sunscreen.</li><li>Loose, clean clothes; avoid friction (tight clothing, sport on the area).</li></ul>",
        },
        {
          h: "When to see a doctor",
          html: `<p>See a doctor if redness spreads or gets worse after a few days, the area swells a lot, feels hot, hurts more and more, oozes pus, you get a fever or signs of an allergic reaction (strong itching, hives, rash). Please also let us know (${SITE.tgHandle}); we can give you the details of the inks used.</p>`,
        },
        {
          h: "Note",
          html: "<p>This does not replace medical advice. Follow what the Artist recommends to you after your session.</p>",
        },
      ],
    },
    ru: {
      title: "Уход",
      sections: [
        { h: "Примечание", html: GERMAN_PREVAILS.ru },
        {
          h: "Первые часы",
          html: "<ul><li>Держите плёнку столько, сколько скажет мастер (обычная плёнка — несколько часов, заживляющая — до нескольких дней).</li><li>Затем аккуратно промойте тёплой водой с мягким мылом без отдушек, промокните чистым одноразовым бумажным полотенцем и нанесите очень тонкий слой заживляющей мази.</li><li>Перед этим всегда мойте руки.</li></ul>",
        },
        {
          h: "До заживления (обычно 2–4 недели)",
          html: "<ul><li>Очищайте и наносите тонкий слой 2–3 раза в день; тату не должно ни пересыхать, ни размокать.</li><li>Не чешите, не сдирайте корочки и шелушение. Зуд и шелушение — норма.</li><li>Никаких ванн, бассейна, моря, сауны и солярия; короткий душ — можно.</li><li>Никакого прямого солнца; потом — всегда крем с высоким SPF.</li><li>Свободная чистая одежда; избегайте трения (тесная одежда, спорт на этом месте).</li></ul>",
        },
        {
          h: "Когда к врачу",
          html: `<p>Обратитесь к врачу, если покраснение расползается или через несколько дней усиливается, место сильно отекает, горячее, болит всё сильнее, выделяется гной, поднялась температура или появились признаки аллергии (сильный зуд, волдыри, сыпь). Сообщите и нам (${SITE.tgHandle}); мы дадим данные об использованных красках.</p>`,
        },
        {
          h: "Важно",
          html: "<p>Это не заменяет консультацию врача. Следуйте рекомендациям, которые мастер дала вам после сеанса.</p>",
        },
      ],
    },
    uk: {
      title: "Догляд",
      sections: [
        { h: "Примітка", html: GERMAN_PREVAILS.uk },
        {
          h: "Перші години",
          html: "<ul><li>Тримайте плівку стільки, скільки скаже майстриня (звичайна плівка — кілька годин, загоювальна — до кількох днів).</li><li>Потім обережно промийте теплою водою з м'яким милом без ароматизаторів, промокніть чистим одноразовим паперовим рушником і нанесіть дуже тонкий шар загоювальної мазі.</li><li>Перед цим завжди мийте руки.</li></ul>",
        },
        {
          h: "До загоєння (зазвичай 2–4 тижні)",
          html: "<ul><li>Очищайте й наносьте тонкий шар 2–3 рази на день; тату не має ні пересихати, ні розмокати.</li><li>Не чухайте, не здирайте кірочки й лущення. Свербіж і лущення — норма.</li><li>Жодних ванн, басейну, моря, сауни й солярію; короткий душ — можна.</li><li>Жодного прямого сонця; потім — завжди крем із високим SPF.</li><li>Вільний чистий одяг; уникайте тертя (тісний одяг, спорт на цьому місці).</li></ul>",
        },
        {
          h: "Коли до лікаря",
          html: `<p>Зверніться до лікаря, якщо почервоніння розповзається або через кілька днів посилюється, місце сильно набрякає, гаряче, болить дедалі сильніше, виділяється гній, піднялася температура або з'явилися ознаки алергії (сильний свербіж, пухирі, висип). Повідомте й нам (${SITE.tgHandle}); ми дамо дані про використані фарби.</p>`,
        },
        {
          h: "Важливо",
          html: "<p>Це не замінює консультацію лікаря. Дотримуйтеся рекомендацій, які майстриня дала вам після сеансу.</p>",
        },
      ],
    },
  },
};

export function getLegal(id: LegalId, lang: Lang): Page {
  return pages[id][lang] || pages[id].de;
}
