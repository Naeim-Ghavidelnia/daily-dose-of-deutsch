"""Builds the starter content files for D³ (one JSON file per level for 2026-12-04)."""
import json, os

ROOT = os.path.join(os.path.dirname(__file__), '..', 'data')
DATE = '2026-12-04'
MMDD = '1204'

def V(de, en, ex, gap, pl=None, note=None, alt=None, topic=''):
    d = {'k': 'v', 'topic': topic, 'de': de, 'en': en, 'ex': ex, 'gap': gap}
    if pl: d['pl'] = pl
    if note: d['note'] = note
    if alt: d['alt'] = alt
    return d

def G(q, a, ex, opts=None, why=None, alt=None, topic=''):
    d = {'k': 'g', 'topic': topic, 'q': q, 'a': a, 'ex': ex}
    if opts: d['opts'] = opts
    if why: d['why'] = why
    if alt: d['alt'] = alt
    return d

L = {}

L['A1'] = [
 V('der Bahnhof','train station','Der Zug fährt um acht Uhr vom ___ ab.','Bahnhof',pl='die Bahnhöfe',topic='Travel'),
 V('die Wohnung','flat, apartment','Meine ___ hat drei Zimmer.','Wohnung',pl='die Wohnungen',topic='Home'),
 V('das Frühstück','breakfast','Zum ___ esse ich Brot mit Käse.','Frühstück',topic='Food'),
 V('arbeiten','to work','Ich ___ in einem Büro.','arbeite',note='ich arbeite, du arbeitest',topic='Work'),
 V('die Schwester','sister','Meine ___ wohnt in Berlin.','Schwester',pl='die Schwestern',topic='Family'),
 V('teuer','expensive','Das Auto ist sehr ___.','teuer',note='opposite: billig / günstig',topic='Shopping'),
 V('der Termin','appointment','Ich habe morgen einen ___ beim Arzt.','Termin',pl='die Termine',topic='Everyday life'),
 V('einkaufen','to go shopping','Ich gehe heute ___.','einkaufen',note='separable: ich kaufe ein',topic='Shopping'),
 V('das Wetter','weather','Wie ist das ___ heute?','Wetter',topic='Everyday life'),
 V('der Kühlschrank','fridge','Die Milch ist im ___.','Kühlschrank',pl='die Kühlschränke',topic='Home'),
 G('Wir ___ aus Spanien.','kommen','With wir, the verb ends in -en: wir kommen.',['kommen','kommt','komme','kommst'],
   {'kommt':'kommt is for er/sie/es or ihr.','komme':'komme is for ich.','kommst':'kommst is for du.'},topic='Present tense'),
 G('Du ___ sehr nett.','bist','sein is irregular: ich bin, du bist, er ist, wir sind, ihr seid.',['bist','ist','bin','seid'],
   {'ist':'ist is for er/sie/es.','bin':'bin is for ich.','seid':'seid is for ihr.'},topic='sein'),
 G('Ich habe ___ Bruder.','einen','haben takes the accusative; masculine ein → einen.',['einen','ein','eine','einem'],
   {'ein':'ein is masculine nominative or neuter – but der Bruder is the object here (accusative).','eine':'eine is feminine; Bruder is masculine.','einem':'einem is dative; haben needs the accusative.'},topic='Accusative'),
 G('Ich habe ___ Auto.','kein','das Auto is neuter: kein Auto. Use kein to negate nouns.',['kein','nicht','keine','keinen'],
   {'nicht':'nicht negates verbs and adjectives; with a noun after haben use kein.','keine':'keine is for feminine or plural nouns.','keinen':'keinen is masculine accusative; Auto is neuter.'},topic='Negation'),
 G('Das ist ___ Mutter. (ich)','meine','die Mutter is feminine: meine Mutter.',['meine','mein','meinen','meiner'],
   {'mein':'mein is for masculine or neuter nouns.','meinen':'meinen is masculine accusative.','meiner':'meiner is dative/genitive feminine.'},topic='Possessives'),
 G('Morgen ___ ich nach Hamburg.','fahre','The verb is always in position 2: Morgen fahre ich …',['fahre','fahren','fährt','fährst'],
   {'fahren':'fahren is the infinitive or the wir/sie form.','fährt':'fährt is for er/sie/es.','fährst':'fährst is for du.'},topic='Word order'),
 G('Ich ___ dich morgen an. (anrufen)','rufe','Separable verbs: the prefix an goes to the end – ich rufe … an.',['rufe','anrufe','rufen','ruft'],
   {'anrufe':'The prefix an is separated and already at the end of the sentence.','rufen':'rufen is for wir/sie.','ruft':'ruft is for er/sie/es or ihr.'},topic='Separable verbs'),
 G('Ich ___ gut schwimmen.','kann','Modal verb können: ich kann, du kannst, wir können.',['kann','könne','kannst','können'],
   {'könne':'könne is a subjunctive form, not used here.','kannst':'kannst is for du.','können':'können is for wir/sie.'},topic='Modal verbs'),
 G('Der Kurs beginnt ___ Montag.','am','Days of the week use am: am Montag.',['am','im','um','in'],
   {'im':'im is for months and seasons: im Mai, im Sommer.','um':'um is for clock times: um 8 Uhr.','in':'in is used with longer periods: in der Woche, im Jahr 2025.'},topic='Time prepositions'),
 G('___ wohnst du? – In Köln.','Wo','The answer is a place, so the question word is wo.',['Wo','Wer','Wie','Was'],
   {'Wer':'wer asks about a person.','Wie':'wie asks how.','Was':'was asks what.'},topic='Questions'),
]

L['A2'] = [
 V('die Erkältung','cold (illness)','Ich habe eine ___ und bleibe heute zu Hause.','Erkältung',pl='die Erkältungen',topic='Health'),
 V('der Urlaub','holiday, vacation','Im ___ fahren wir ans Meer.','Urlaub',pl='die Urlaube',topic='Travel'),
 V('die Verspätung','delay','Der Zug hat zehn Minuten ___.','Verspätung',pl='die Verspätungen',topic='Travel'),
 V('sich beeilen','to hurry','Wir müssen uns ___, der Bus kommt gleich.','beeilen',alt=['beeilen'],topic='Everyday life'),
 V('das Gehalt','salary','Mein ___ kommt am Ende des Monats.','Gehalt',pl='die Gehälter',topic='Work'),
 V('reservieren','to book, to reserve','Ich möchte einen Tisch für zwei Personen ___.','reservieren',topic='Food'),
 V('die Rechnung','bill, invoice','Können wir bitte die ___ haben?','Rechnung',pl='die Rechnungen',topic='Food'),
 V('der Nachbar','neighbour','Unser ___ ist sehr freundlich.','Nachbar',pl='die Nachbarn',note='n-declension: den Nachbarn',topic='Home'),
 V('gefallen','to please (= to like)','Das Kleid ___ mir sehr gut.','gefällt',note='gefallen + dative: Es gefällt mir.',topic='Shopping'),
 V('die Ausbildung','vocational training','Nach der Schule macht sie eine ___ als Köchin.','Ausbildung',pl='die Ausbildungen',topic='Work'),
 G('Wir ___ gestern ins Kino gegangen.','sind','Verbs of movement (gehen, fahren, kommen) form the Perfekt with sein.',['sind','haben','waren','hatten'],
   {'haben':'gehen is a verb of movement, so it uses sein, not haben.','waren':'waren is Präteritum; Perfekt needs the present form of sein: sind.','hatten':'hatten + Partizip would be Plusquamperfekt, and gehen uses sein anyway.'},topic='Perfekt'),
 G('Ich habe das Buch schon ___.','gelesen','lesen is irregular: gelesen.',['gelesen','gelest','lesen','gelesst'],
   {'gelest':'lesen is a strong verb – its participle ends in -en: gelesen.','lesen':'lesen is the infinitive; Perfekt needs the participle.','gelesst':'There is no form gelesst.'},topic='Perfekt'),
 G('Ich gebe ___ Kind einen Apfel.','dem','geben + dative for the person: das Kind → dem Kind.',['dem','das','den','der'],
   {'das':'das is nominative/accusative; the person who receives is in the dative.','den':'den is masculine accusative or dative plural.','der':'der is masculine nominative or feminine dative; Kind is neuter.'},topic='Dative'),
 G('Das Bild hängt an ___ Wand.','der','Wo? → dative: an der Wand (die Wand, feminine).',['der','die','den','dem'],
   {'die':'die would be accusative (wohin?). hängen here describes a position (wo?) → dative.','den':'den is masculine; Wand is feminine.','dem':'dem is masculine/neuter dative; Wand is feminine.'},topic='Two-way prepositions'),
 G('Ich bleibe zu Hause, weil ich krank ___.','bin','After weil, the verb goes to the end and agrees with ich: bin.',['bin','ist','sein','bist'],
   {'ist':'ist is for er/sie/es.','sein':'sein is the infinitive.','bist':'bist is for du.'},topic='Subordinate clauses'),
 G('Ich glaube, ___ er heute kommt.','dass','After glauben, wissen, denken … use dass to introduce what you think.',['dass','das','weil','ob'],
   {'das':'das (one s) is an article or pronoun, not a conjunction.','weil':'weil gives a reason; here we say what you believe.','ob':'ob is for yes/no questions: Ich weiß nicht, ob …'},topic='Subordinate clauses'),
 G('Berlin ist ___ als München.','größer','Comparative + als: groß → größer.',['größer','großer','mehr groß','am größten'],
   {'großer':'groß gets an umlaut in the comparative: größer.','mehr groß':'German does not use mehr with adjectives; add -er.','am größten':'am größten is the superlative; with als use the comparative.'},topic='Comparison'),
 G('Ich freue ___ auf das Wochenende.','mich','Reflexive verb: ich freue mich.',['mich','mir','sich','dich'],
   {'mir':'mir is dative; sich freuen takes the accusative.','sich':'sich is for er/sie/es and sie (they).','dich':'dich is for du.'},topic='Reflexive verbs'),
 G('Gestern ___ ich nicht kommen.','konnte','Past of können (Präteritum): ich konnte.',['konnte','kann','könnte','konnten'],
   {'kann':'kann is present tense; gestern needs the past.','könnte':'könnte is Konjunktiv II (could/would be able to).','konnten':'konnten is for wir/sie.'},topic='Modal verbs'),
 G('___ ich ein Kind war, wohnte ich in Wien.','Als','One event/period in the past → als.',['Als','Wenn','Wann','Ob'],
   {'Wenn':'wenn is for repeated events or the present/future.','Wann':'wann is a question word (when?).','Ob':'ob means whether.'},topic='Subordinate clauses'),
]

L['B2'] = [
 V('die Nachfrage','demand','Die ___ nach E-Autos steigt.','Nachfrage',note='die Nachfrage nach + Dat.',topic='Wirtschaft'),
 V('der Aufwand','effort, expense','Der ___ hat sich gelohnt.','Aufwand',topic='Arbeit'),
 V('erheblich','considerable','Die Preise sind ___ gestiegen.','erheblich',topic='Wirtschaft'),
 V('die Maßnahme','measure','Die Regierung hat neue ___ beschlossen.','Maßnahmen',pl='die Maßnahmen',topic='Gesellschaft'),
 V('sich auseinandersetzen','to deal with, to engage with','Wir müssen uns mit dem Problem ___.','auseinandersetzen',alt=['auseinandersetzen'],note='sich auseinandersetzen mit + Dat.',topic='Diskussion'),
 V('die Vereinbarkeit','compatibility (e.g. work and family)','Die ___ von Familie und Beruf ist oft schwierig.','Vereinbarkeit',topic='Gesellschaft'),
 V('der Vorschlag','suggestion, proposal','Ich hätte einen ___: Wir treffen uns online.','Vorschlag',pl='die Vorschläge',note='einen Vorschlag machen',topic='Diskussion'),
 V('verzichten','to do without, to give up','Ich kann nicht auf meinen Kaffee ___.','verzichten',note='verzichten auf + Akk.',topic='Alltag'),
 V('die Ursache','cause','Die ___ des Unfalls ist noch unklar.','Ursache',pl='die Ursachen',topic='Diskussion'),
 V('überzeugen','to convince','Seine Argumente haben mich ___.','überzeugt',note='Perfekt: hat überzeugt',topic='Diskussion'),
 G('Der Minister sagte, er ___ keine Zeit.','habe','Indirekte Rede → Konjunktiv I: er habe.',['habe','hat','hätte','haben'],
   {'hat':'Indikativ ist umgangssprachlich möglich, in Berichten/Prüfungen steht Konjunktiv I.','hätte':'Konjunktiv II nimmt man nur, wenn Konjunktiv I wie der Indikativ aussieht (z. B. sie haben).','haben':'haben passt nicht zu er.'},topic='Indirekte Rede'),
 G('Das Problem ist leicht zu ___.','lösen','sein + zu + Infinitiv = Passiversatz (kann gelöst werden).',['lösen','gelöst','löst','lösend'],
   {'gelöst':'Nach zu steht der Infinitiv, nicht das Partizip.','löst':'Nach zu steht kein konjugiertes Verb.','lösend':'Partizip I passt hier nicht; die Konstruktion ist sein + zu + Infinitiv.'},topic='Passiversatz'),
 G('Das ___ Kind schlief endlich ein. (weinen)','weinende','Partizip I als Adjektiv (gleichzeitig, aktiv): weinend + Adjektivendung -e.',['weinende','geweinte','weinenden','weinend'],
   {'geweinte':'Partizip II drückt Passiv/Abgeschlossenes aus; das Kind weint selbst → Partizip I.','weinenden':'Nach das im Nominativ Neutrum endet das Adjektiv auf -e.','weinend':'Vor einem Nomen braucht das Partizip eine Adjektivendung.'},topic='Partizipien'),
 G('Die gestern ___ Briefe sind angekommen. (schicken)','geschickten','Partizip II als Adjektiv (passiv, abgeschlossen) + Endung: die … geschickten Briefe.',['geschickten','geschickte','schickenden','geschickt'],
   {'geschickte':'Nach die im Plural endet das Adjektiv auf -en.','schickenden':'Die Briefe schicken nicht selbst – sie wurden geschickt → Partizip II.','geschickt':'Vor dem Nomen braucht das Partizip eine Endung.'},topic='Partizipien'),
 G('Wir können ___ mit dem Zug noch mit dem Bus fahren – beides streikt.','weder','weder … noch = nicht das eine und nicht das andere.',['weder','entweder','sowohl','zwar'],
   {'entweder':'entweder … oder (nicht noch) – eins von beiden.','sowohl':'sowohl … als auch = beides.','zwar':'zwar … aber ist eine Einschränkung.'},topic='Konnektoren'),
 G('Man lernt eine Sprache am besten, ___ man viel spricht.','indem','indem nennt das Mittel/die Methode (wie?).',['indem','sodass','damit','obwohl'],
   {'sodass':'sodass nennt eine Folge.','damit':'damit nennt ein Ziel.','obwohl':'obwohl nennt einen Gegengrund.'},topic='Konnektoren'),
 G('___ der hohen Kosten wurde das Projekt gestoppt.','Aufgrund','aufgrund + Genitiv = wegen (Grund).',['Aufgrund','Trotz','Statt','Während'],
   {'Trotz':'trotz drückt einen Gegengrund aus – das Projekt wurde ja gestoppt.','Statt':'statt bedeutet anstelle von.','Während':'während ist zeitlich.'},topic='Präpositionen mit Genitiv'),
 G('Er ist nicht da. Er ___ krank sein. (Ich bin ziemlich sicher.)','muss','Subjektives müssen = starke Vermutung.',['muss','soll','will','darf'],
   {'soll':'subjektives sollen = Hörensagen (man sagt, dass …).','will':'subjektives wollen = er behauptet es selbst.','darf':'dürfen drückt Erlaubnis aus.'},topic='Modalverben (subjektiv)'),
 G('Weil es stark regnete, blieben wir zu Hause. → Wegen des starken ___ blieben wir zu Hause.','Regens','Nominalisierung: weil → wegen + Genitiv; der Regen → des Regens.',topic='Nominalisierung'),
 G('Bis morgen ___ ich den Bericht geschrieben haben.','werde','Futur II: werden + Partizip II + haben/sein (abgeschlossen in der Zukunft).',['werde','würde','habe','wurde'],
   {'würde':'würde ist Konjunktiv II.','habe':'habe … haben ist doppelt; Futur II bildet man mit werden.','wurde':'wurde ist Präteritum.'},topic='Futur II'),
]

L['C1'] = [
 V('die Gepflogenheit','custom, practice','Er kennt die ___ des Hauses noch nicht.','Gepflogenheiten',pl='die Gepflogenheiten',topic='Gesellschaft'),
 V('nachvollziehen','to comprehend, to follow (reasoning)','Ihre Entscheidung kann ich gut ___.','nachvollziehen',topic='Diskussion'),
 V('beträchtlich','substantial, considerable','Das Unternehmen hat ___ Verluste gemacht.','beträchtliche',topic='Wirtschaft'),
 V('der Sachverhalt','facts of the matter','Bitte schildern Sie den ___ genau.','Sachverhalt',pl='die Sachverhalte',topic='Recht & Verwaltung'),
 V('einräumen','to concede, to admit','Der Politiker musste Fehler ___.','einräumen',topic='Politik'),
 V('die Tragweite','scope, implications','Die ___ dieser Entscheidung ist enorm.','Tragweite',topic='Diskussion'),
 V('zwangsläufig','inevitably','Das führt ___ zu Konflikten.','zwangsläufig',topic='Diskussion'),
 V('der Einwand','objection','Gegen den Plan gab es mehrere ___.','Einwände',pl='die Einwände',note='einen Einwand erheben',topic='Diskussion'),
 V('bewerkstelligen','to manage, to accomplish','Wie sollen wir das in zwei Tagen ___?','bewerkstelligen',topic='Arbeit'),
 V('die Gegebenheit','circumstance, given condition','Wir müssen uns an die örtlichen ___ anpassen.','Gegebenheiten',pl='die Gegebenheiten',topic='Gesellschaft'),
 G('Zwar ist er sehr erfahren, ___ ihm fehlt die Geduld.','aber','zwar … aber: Einräumung + Einschränkung; aber steht auf Position 0, danach normale Wortstellung.',['aber','sondern','trotzdem','obwohl'],
   {'sondern':'sondern korrigiert nach einer Verneinung (nicht … sondern).','trotzdem':'trotzdem steht im Vorfeld, danach kommt sofort das Verb: … trotzdem fehlt ihm die Geduld.','obwohl':'obwohl leitet einen Nebensatz ein; das Verb müsste am Ende stehen.'},topic='Konnektoren'),
 G('Keine Sorge, die Tür ___ schon abgeschlossen. Ich habe das vorhin gemacht.','ist','Zustandspassiv: sein + Partizip II beschreibt das Ergebnis.',['ist','wird','würde','hat'],
   {'wird':'wird + Partizip beschreibt den Vorgang, nicht den Zustand.','würde':'würde ist Konjunktiv II.','hat':'abschließen im Passiv bildet man nicht mit haben.'},topic='Passiv'),
 G('Die Firma hat die Kritik zur Kenntnis ___.','genommen','Nomen-Verb-Verbindung: etwas zur Kenntnis nehmen.',['genommen','gebracht','gestellt','gegeben'],
   {'gebracht':'zur Kenntnis bringen = jemanden informieren – hier hat die Firma die Kritik registriert.','gestellt':'zur Verfügung stellen, aber nicht zur Kenntnis.','gegeben':'Kenntnis geben (von) ist eine andere, seltene Verbindung.'},topic='Nomen-Verb-Verbindungen'),
 G('___ der Kritik hielt er an seinem Plan fest.','Ungeachtet','ungeachtet + Genitiv = ohne Rücksicht auf, trotz.',['Ungeachtet','Infolge','Anhand','Mangels'],
   {'Infolge':'infolge nennt eine Folge/Ursache.','Anhand':'anhand bedeutet mithilfe von.','Mangels':'mangels bedeutet weil etwas fehlt.'},topic='Präpositionen mit Genitiv'),
 G('Du ___ mich anrufen sollen!','hättest','Vorwurf: Konjunktiv II Vergangenheit mit Modalverb: hätte + Infinitiv + Modalverb (Infinitiv).',['hättest','würdest','solltest','hast'],
   {'würdest':'Mit Modalverben im Konjunktiv II der Vergangenheit steht hätte.','solltest':'solltest anrufen sollen wäre ein doppeltes Modalverb.','hast':'Indikativ drückt keinen Vorwurf über Nicht-Geschehenes aus.'},topic='Konjunktiv II'),
 G('Er tut so, als ___ er alles wüsste.','ob','als ob + Konjunktiv II = irrealer Vergleich.',['ob','dass','wie','weil'],
   {'dass':'als dass bedeutet etwas anderes (zu …, als dass).','wie':'als wie ist umgangssprachlich und hier falsch.','weil':'als weil gibt es nicht; ein Vergleich braucht als ob / als wenn.'},topic='Vergleichssätze'),
 G('Der Bericht, der gestern veröffentlicht wurde, … → Der gestern ___ Bericht …','veröffentlichte','Relativsatz → erweitertes Partizipialattribut: Partizip II + Adjektivendung.',topic='Partizipialattribute'),
 G('Es kommt ___ an, wie man es sagt.','darauf','ankommen auf + Akk. → Korrelat darauf.',['darauf','dafür','daran','davon'],
   {'dafür':'für passt nicht zu ankommen.','daran':'an … an wäre doppelt – das Verb verlangt auf.','davon':'von passt nicht zu ankommen.'},topic='Verben mit Präpositionen'),
 G('___, wie das Wetter wird, gehen wir wandern oder ins Museum.','Je nachdem','je nachdem, wie/ob … = abhängig davon.',['Je nachdem','Sofern','Falls','Soweit'],
   {'Sofern':'sofern = unter der Bedingung, dass; es folgt kein wie.','Falls':'falls leitet eine Bedingung ein, nicht abhängig von wie.','Soweit':'soweit = in dem Maße, wie.'},topic='Konnektoren'),
 G('Sie ___ das Buch gelesen haben – das behauptet sie jedenfalls.','will','Subjektives wollen: das Subjekt behauptet es selbst.',['will','soll','muss','kann'],
   {'soll':'soll = andere sagen es (Hörensagen).','muss':'muss = starke Vermutung des Sprechers.','kann':'kann = Möglichkeit.'},topic='Modalverben (subjektiv)'),
]

L['C2'] = [
 V('die Gratwanderung','balancing act, tightrope walk','Satire ist oft eine ___ zwischen Humor und Beleidigung.','Gratwanderung',topic='Kultur'),
 V('unumgänglich','unavoidable','Eine Reform des Systems ist ___.','unumgänglich',topic='Politik'),
 V('in Abrede stellen','to deny','Er stellte jede Beteiligung in ___.','Abrede',topic='Recht & Verwaltung'),
 V('das Unterfangen','undertaking, venture','Das ist ein riskantes ___.','Unterfangen',topic='Wirtschaft'),
 V('lapidar','terse, succinct','Seine Antwort war ___: „Nein.“','lapidar',topic='Stil'),
 V('die Befindlichkeit','sensitivity, state of mind','Man muss auf die ___ aller Beteiligten Rücksicht nehmen.','Befindlichkeiten',pl='die Befindlichkeiten',topic='Gesellschaft'),
 V('obsolet','obsolete','Diese Regel ist längst ___.','obsolet',topic='Stil'),
 V('anprangern','to denounce, to pillory','Die Journalistin will die Missstände öffentlich ___.','anprangern',topic='Medien'),
 V('ein Exempel statuieren','to make an example (of someone)','Das Gericht wollte ein ___ statuieren.','Exempel',topic='Recht & Verwaltung'),
 V('hanebüchen','outrageous, absurd','Das ist eine völlig ___ Ausrede.','hanebüchene',topic='Stil'),
 G('Es ___ die Freiheit!','lebe','Konjunktiv I als Wunsch/Aufforderung: Es lebe …',['lebe','lebt','lebte','leben'],
   {'lebt':'lebt ist eine Feststellung, kein Wunsch.','lebte':'lebte ist Präteritum.','leben':'leben passt nicht zum Subjekt es (… die Freiheit).'},topic='Konjunktiv I'),
 G('___ seiner Verdienste wurde er ausgezeichnet.','In Anbetracht','in Anbetracht + Genitiv = angesichts, wegen.',['In Anbetracht','Ungeachtet','Unbeschadet','Zuwider'],
   {'Ungeachtet':'ungeachtet = trotz – das widerspricht dem Sinn.','Unbeschadet':'unbeschadet = ohne Nachteil für, juristisch.','Zuwider':'zuwider steht nach dem Nomen (dem Gesetz zuwider) und bedeutet entgegen.'},topic='Präpositionen (gehoben)'),
 G('Die Mieten, die in den letzten Jahren stark gestiegen sind, … → Die in den letzten Jahren stark ___ Mieten …','gestiegenen','Erweitertes Partizipialattribut: Partizip II + Endung -en nach die (Plural).',topic='Partizipialattribute'),
 G('Er redete, als ___ er der Chef.','wäre','als + Konjunktiv II (Verb direkt nach als) = irrealer Vergleich.',['wäre','ist','würde','war'],
   {'ist':'Ein irrealer Vergleich braucht den Konjunktiv.','würde':'würde allein ergibt keinen Sinn; es fehlt ein Infinitiv.','war':'war ist Indikativ Präteritum.'},topic='Vergleichssätze'),
 G('Der Vorschlag ___ bei allen auf Zustimmung.','stieß','auf Zustimmung/Ablehnung stoßen ist eine feste Verbindung.',['stieß','fand','traf','kam'],
   {'fand':'man sagt Zustimmung finden – ohne auf.','traf':'auf etwas treffen passt nicht zu Zustimmung.','kam':'auf Zustimmung kommen ist keine feste Verbindung.'},topic='Nomen-Verb-Verbindungen'),
 G('___ sehr er sich auch bemühte, es gelang ihm nicht.','Wie','wie … auch = konzessiv verallgemeinernd (egal wie sehr).',['Wie','Was','Obwohl','Je'],
   {'Was':'was … auch passt zu Objekten (Was er auch tat …), nicht zu sehr.','Obwohl':'obwohl verlangt Verbendstellung und kein auch-Muster.','Je':'je verlangt ein desto/umso.'},topic='Konzessivsätze'),
 G('Komm ___ mal her!','doch','doch im Imperativ verstärkt eine Aufforderung freundlich-ungeduldig.',['doch','ja','denn','eben'],
   {'ja':'ja im Imperativ ist eine Drohung/Warnung (Komm ja nicht zu spät!).','denn':'denn steht in Fragen.','eben':'eben drückt Unabänderliches aus.'},topic='Modalpartikeln'),
 G('Nachdem man die Verträge unterzeichnet hatte, … → Nach der ___ der Verträge …','Unterzeichnung','Nominalisierung: unterzeichnen → die Unterzeichnung.',topic='Nominalisierung'),
 G('Gemäß ___ Vertrag ist eine Kündigung ausgeschlossen.','dem','gemäß verlangt den Dativ.',['dem','des','den','der'],
   {'des':'gemäß steht nicht mit dem Genitiv.','den':'den ist Akkusativ.','der':'der passt nicht zu der Vertrag im Dativ.'},topic='Präpositionen (gehoben)'),
 G('Hätte ich das gewusst, ___ ich nicht gekommen.','wäre','Irreale Vergangenheit: kommen bildet das Perfekt mit sein → wäre gekommen.',['wäre','hätte','würde','war'],
   {'hätte':'kommen bildet die Vergangenheit mit sein.','würde':'würde gekommen ist keine korrekte Form; richtig wäre würde gekommen sein (selten).','war':'Indikativ passt nicht zum irrealen Satz.'},topic='Konjunktiv II'),
]

# B1 = existing starter set
b1 = json.load(open(os.path.join(os.path.dirname(__file__), 'b1_starter.json')))
L['B1'] = b1

manifest = {'updated': DATE, 'levels': {}}
for lvl, items in L.items():
    out = []
    nv = ng = 0
    for it in items:
        it = dict(it)
        if it['k'] == 'v':
            nv += 1; it['id'] = f'{lvl}-{MMDD}-v{nv:02d}'
        else:
            ng += 1; it['id'] = f'{lvl}-{MMDD}-g{ng:02d}'
        if it['k'] == 'g' and it.get('opts'):
            assert it['a'] in it['opts'], it
            for w in it.get('why', {}):
                assert w in it['opts'] and w != it['a'], (lvl, it['q'], w)
        if it['k'] == 'v':
            assert it['ex'].count('___') == 1, it
        else:
            assert it['q'].count('___') == 1, it
        out.append(it)
    d = os.path.join(ROOT, lvl)
    os.makedirs(d, exist_ok=True)
    json.dump({'level': lvl, 'date': DATE, 'items': out}, open(os.path.join(d, DATE + '.json'), 'w'), ensure_ascii=False, indent=1)
    manifest['levels'][lvl] = [DATE]
    print(lvl, nv, 'vocab', ng, 'grammar')
json.dump(manifest, open(os.path.join(ROOT, 'manifest.json'), 'w'), ensure_ascii=False, indent=1)
