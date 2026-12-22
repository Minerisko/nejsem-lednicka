// Věci a tvrzení o nich. Úprava: přidej řádek do THINGS a jeho id doplň do seznamů v QUESTIONS.
// Řádek věci: id | název | emoji | váha v kg | nejdelší rozměr v cm | rok vzniku
// Rozmezí se píše "od..do". Pomlčka = záleží na okolnostech. "vždy" = existovalo dávno před lidmi.
// Když rozmezí obsahuje hranici z otázky, bere se tvrzení jako sporné a uznává se ANO i NE.
const RAW = `
slon|Slon africký|🐘|2700..7000|550..750|vždy
zirafa|Žirafa|🦒|700..1400|400..600|vždy
klokan|Klokan rudý|🦘|25..90|130..280|vždy
velryba|Plejtvák obrovský|🐋|80000..180000|2000..3300|vždy
delfin|Delfín skákavý|🐬|150..650|190..400|vždy
netopyr|Netopýr|🦇|0.004..0.04|4..15|vždy
tucnak|Tučňák císařský|🐧|22..45|100..130|vždy
krokodyl|Krokodýl nilský|🐊|200..1000|300..600|vždy
zralok|Žralok bílý|🦈|600..2300|340..640|vždy
chobotnice|Chobotnice|🐙|3..10|60..130|vždy
vcela|Včela|🐝|0.0001|1.2..1.6|vždy
hlemyzd|Hlemýžď|🐌|0.01..0.05|3..10|vždy
kun|Kůň|🐴|380..1000|210..280|vždy
kocka|Kočka|🐱|2.5..8|40..80|vždy
slepice|Slepice|🐔|1.2..4|35..60|vždy
jezek|Ježek|🦔|0.4..1.3|20..30|vždy
trex|Tyranosaurus|🦖|4500..9000|1000..1300|-
banan|Banán|🍌|0.09..0.2|14..25|vždy
rajce|Rajče|🍅|0.06..0.2|5.5..10|vždy
brambora|Brambora|🥔|0.07..0.3|5.5..14|vždy
kukurice|Klas kukuřice|🌽|0.15..0.4|15..28|vždy
cokolada|Tabulka čokolády|🍫|0.08..0.3|14..20|1847
vejce|Slepičí vejce|🥚|0.045..0.075|5.2..6.5|vždy
syr|Sýr|🧀|-|-|-7000..-5000
pizza|Pizza|🍕|0.3..0.7|28..35|997..1889
citron|Citron|🍋|0.08..0.2|6..10|-2600..100
ananas|Ananas|🍍|0.9..2|20..35|vždy
muchomurka|Muchomůrka červená|🍄|0.03..0.15|8..25|vždy
kaktus|Kaktus|🌵|-|-|vždy
slunecnice|Slunečnice|🌻|-|100..350|vždy
med|Sklenice medu|🍯|0.5..1.3|10..15|-
kokos|Kokos|🥥|0.6..2|15..30|vždy
jablko|Jablko|🍎|0.07..0.25|6..9|vždy
klavir|Klavír|🎹|180..600|140..280|1698..1700
kytara|Kytara|🎸|1.2..4|95..105|1200..1850
housle|Housle|🎻|0.4..0.5|58..61|1510..1560
kolo|Jízdní kolo|🚲|7..20|160..190|1817..1885
auto|Auto|🚗|800..2500|270..530|1769..1886
letadlo|Dopravní letadlo|✈️|15000..575000|1900..7300|1914..1919
vrtulnik|Vrtulník|🚁|600..20000|900..4000|1907..1939
lokomotiva|Parní lokomotiva|🚂|20000..350000|700..4000|1804
raketa|Kosmická raketa|🚀|10000..5000000|1700..12300|1942..1957
sputnik|Sputnik 1|🛰️|83..84|-|1957
dalekohled|Hvězdářský dalekohled|🔭|-|-|1608..1609
mikroskop|Mikroskop|🔬|1.5..15|25..60|1590..1620
zarovka|Klasická žárovka|💡|0.02..0.08|9..14|1840..1879
baterie|Tužková baterie|🔋|0.015..0.03|4.5..5.5|1800..1907
mobil|Mobilní telefon|📱|0.1..1.1|10..25|1973
televize|Televize|📺|4..60|50..200|1925..1928
notebook|Notebook|💻|0.9..5|28..40|1979..1983
fotoaparat|Fotoaparát|📷|0.1..2|9..20|1816..1839
cukr|Kostka cukru|@cukr|0.003..0.006|1.5..2.5|1843
cocka|Měkká kontaktní čočka|@cocka|0.00002|1.3..1.5|1959..1961
robot|Robot|🤖|-|-|1920..1961
kartacek|Zubní kartáček|🪥|0.01..0.02|16..20|600..1780
toalet|Toaletní papír|🧻|0.07..0.2|9..13|589..1857
destnik|Deštník|☂️|0.25..0.8|25..100|-2600..1000
kladivo|Kladivo|🔨|0.3..1.5|28..38|vždy
nuzky|Nůžky|✂️|0.03..0.2|12..25|-1500..100
svicka|Svíčka|🕯️|0.03..0.5|5.5..30|-3000..-200
kompas|Kompas|🧭|0.02..0.2|4..12|-200..1190
hodinky|Náramkové hodinky|⌚|0.02..0.2|-|1571..1868
padak|Padák|🪂|5..20|-|1485..1797
sachy|Šachy|♟️|0.3..4|25..50|500..1475
mic|Fotbalový míč|⚽|0.41..0.45|21.5..22.5|-
golf|Golfový míček|@golf|0.0455..0.0459|4.2..4.3|1400..1850
jojo|Jojo|🪀|0.04..0.09|5.5..7|-500..-440
bumerang|Bumerang|🪃|0.05..0.5|25..80|-20000..-10000
tuzka|Tužka|✏️|0.004..0.007|17..19|1560..1795
kniha|Kniha|📖|0.15..2|15..30|-2600..300
bryle|Brýle|👓|0.015..0.05|13..15|1268..1300
zrcadlo|Zrcadlo|🪞|-|-|-6000..-4000
mydlo|Mýdlo|🧼|0.05..0.15|6..10|-2800..-2200
mikrovlnka|Mikrovlnka|@mikrovlnka|10..20|44..55|1945..1947
semafor|Semafor|🚦|-|90..400|1868..1914
vytah|Výtah|🛗|300..2000|210..260|-236..1853
hromosvod|Hromosvod|@hromosvod|-|-|1752..1754
eiffel|Eiffelova věž|🗼|7300000..10100000|33000|1889
svoboda|Socha Svobody|🗽|200000..225000|4600..9300|1886
sopka|Sopka|🌋|1e9..1e15|10000..1e6|vždy
mesic|Měsíc|🌕|7e22|3.4e8|vždy
diamant|Diamant|💎|0.00002..0.62|0.2..10|vždy
zapalky|Krabička zápalek|@zapalky|0.008..0.02|5..5.5|1826..1836
konzerva|Konzerva|🥫|0.2..0.9|7..12|1809..1813
rubik|Rubikova kostka|@rubik|0.07..0.11|5.6..5.8|1974
lednicka|Lednička|@lednicka|30..110|85..205|1834..1913
`;

const num = (s) => {
  if (s === "-") return null;
  if (s === "vždy") return [-1e6, -1e6];
  const [a, b] = s.split("..").map(Number);
  return [a, b ?? a];
};
export const THINGS = RAW.trim().split("\n").map((l) => {
  const [id, name, icon, kg, cm, year] = l.split("|");
  return { id, name, icon, kg: num(kg), cm: num(cm), year: num(year) };
});
export const BY_ID = Object.fromEntries(THINGS.map((t) => [t.id, t]));

// Vrátí true / false / null (sporné).
const above = (key, limit) => (t) => { const r = t[key]; return !r ? null : r[0] > limit ? true : r[1] < limit ? false : null; };
const below = (key, limit) => (t) => { const r = above(key, limit)(t); return r === null ? null : !r; };
const list = (yes, maybe = "") => {
  const y = new Set(yes.split(" ")), m = new Set(maybe.split(" ").filter(Boolean));
  for (const id of [...y, ...m]) if (!BY_ID[id]) throw new Error("Neznámá věc: " + id);
  for (const id of m) if (y.has(id)) throw new Error("V obou seznamech: " + id);
  return (t) => (y.has(t.id) ? true : m.has(t.id) ? null : false);
};
const SAVCI = "slon zirafa klokan velryba delfin netopyr kun kocka jezek";
const OBRATLOVCI = SAVCI + " tucnak krokodyl zralok slepice trex";
const ZVIRATA = OBRATLOVCI + " chobotnice vcela hlemyzd";

// id: [otázka, krátké tvrzení do zápisníku, pravidlo]
const Q = {
  g100: ["Váží to víc než 100 gramů?", "víc než 100 g", above("kg", 0.1)],
  kg1: ["Váží to víc než litr mléka?", "těžší než litr mléka", above("kg", 1.03)],
  kg75: ["Váží to víc než dospělý člověk (75 kg)?", "těžší než člověk", above("kg", 75)],
  t10: ["Váží to víc než autobus (12 tun)?", "těžší než autobus", above("kg", 12000)],
  cm5: ["Je to celé menší než 5 centimetrů?", "menší než 5 cm", below("cm", 5)],
  cm30: ["Je to celé menší než školní pravítko (30 cm)?", "menší než pravítko", below("cm", 30)],
  dvere: ["Je to delší nebo vyšší než dveře (2 metry)?", "větší než dveře", above("cm", 200)],
  bus: ["Je to delší nebo vyšší než autobus (12 metrů)?", "větší než autobus", above("cm", 1200)],
  pyramidy: ["Existovalo něco takového už při stavbě pyramid v Gíze?", "starší než pyramidy", below("year", -2560)],
  karel: ["Existovalo něco takového už za Karla IV.?", "už za Karla IV.", below("year", 1346)],
  bilahora: ["Existovalo něco takového už při bitvě na Bílé hoře (1620)?", "už při Bílé hoře", below("year", 1620)],
  mozart: ["Existovalo něco takového už za života Mozarta (zemřel 1791)?", "už za Mozarta", below("year", 1791)],
  republika: ["Existovalo něco takového už při vzniku Československa (1918)?", "už v roce 1918", below("year", 1918)],
  srdce: ["Má to srdce?", "má srdce", list(OBRATLOVCI + " chobotnice hlemyzd", "vcela")],
  pater: ["Má to páteř?", "má páteř", list(OBRATLOVCI)],
  vejce: ["Rozmnožuje se to vajíčky kladenými ven z těla?", "klade vejce", list("tucnak krokodyl slepice trex vcela hlemyzd chobotnice")],
  mladata: ["Rodí to živá mláďata?", "rodí živá mláďata", list(SAVCI + " zralok")],
  zuby: ["Má to v tlamě zuby?", "má zuby", list("slon zirafa klokan delfin netopyr krokodyl zralok kun kocka jezek trex", "hlemyzd chobotnice")],
  plice: ["Dýchá to plícemi?", "dýchá plícemi", list(SAVCI + " tucnak krokodyl slepice trex", "hlemyzd")],
  leta: ["Umí to létat?", "umí létat", list("netopyr vcela letadlo vrtulnik raketa", "sputnik padak bumerang slepice robot mesic")],
  voda: ["Je to víc než z poloviny voda?", "hlavně z vody", list("slon zirafa klokan delfin netopyr tucnak krokodyl zralok chobotnice vcela hlemyzd kun kocka slepice jezek banan rajce brambora kukurice vejce citron ananas muchomurka kaktus jablko", "velryba trex slunecnice kokos pizza syr cocka konzerva")],
  sladke: ["Chutná to sladce?", "sladké", list("banan ananas jablko cokolada med cukr", "kukurice rajce kokos kartacek konzerva")],
  dna: ["Je v tom DNA?", "obsahuje DNA", list(ZVIRATA + " banan rajce brambora kukurice vejce syr pizza citron ananas muchomurka kaktus slunecnice jablko kokos", "med cokolada tuzka housle kytara klavir bumerang konzerva mydlo kniha toalet zapalky sachy")],
  kolumbus: ["Znali to v Evropě už před Kolumbem?", "v Evropě před Kolumbem", list("slon velryba delfin netopyr zralok chobotnice vcela hlemyzd kun kocka slepice jezek vejce syr citron muchomurka med jablko svicka kladivo nuzky kompas sachy kniha bryle zrcadlo mydlo diamant sopka mesic krokodyl", "zirafa banan kokos pizza destnik padak mic golf bumerang jojo vytah kytara kartacek")],
  proud: ["Potřebuje to k fungování elektřinu?", "potřebuje elektřinu", list("sputnik zarovka mobil televize notebook robot mikrovlnka semafor vytah lednicka", "auto letadlo vrtulnik raketa dalekohled mikroskop fotoaparat hodinky kytara kolo kartacek baterie")],
  motor: ["Má to motor?", "má motor", list("auto letadlo vrtulnik raketa robot vytah lednicka", "lokomotiva kolo mikrovlnka sputnik mobil notebook fotoaparat hodinky dalekohled kartacek")],
  kov: ["Je to vyrobené hlavně z kovu?", "hlavně z kovu", list("auto lokomotiva raketa sputnik nuzky eiffel svoboda hromosvod", "kolo letadlo vrtulnik dalekohled mikroskop robot kladivo hodinky semafor vytah lednicka mikrovlnka konzerva baterie kompas jojo zrcadlo fotoaparat")],
  drevo: ["Je to vyrobené hlavně ze dřeva nebo papíru?", "ze dřeva nebo papíru", list("klavir housle kytara tuzka kniha toalet zapalky bumerang", "sachy jojo kladivo")],
  sklo: ["Je v tom sklo?", "je v tom sklo", list("auto lokomotiva letadlo dalekohled mikroskop zarovka mobil televize fotoaparat zrcadlo mikrovlnka med", "vrtulnik notebook bryle hodinky kompas lednicka robot semafor raketa sputnik vytah baterie zapalky eiffel svoboda")],
  svetlo: ["Vydává to samo světlo?", "vydává světlo", list("auto letadlo zarovka mobil televize notebook svicka semafor zapalky raketa", "sopka vrtulnik lokomotiva mikroskop lednicka mikrovlnka robot hodinky fotoaparat vytah eiffel svoboda kolo chobotnice")],
  struny: ["Má to struny?", "má struny", list("klavir kytara housle")],
  kola: ["Má to kola, na kterých to jezdí?", "má kola", list("kolo auto letadlo lokomotiva", "vrtulnik klavir robot lednicka vytah")],
  bolt: ["Dokáže se to pohybovat rychleji než Usain Bolt (45 km/h)?", "rychlejší než Bolt", list("zirafa klokan kun auto letadlo vrtulnik lokomotiva raketa sputnik mesic mic golf", "netopyr kolo velryba delfin zralok kocka bumerang vytah trex robot padak sopka")],
  rybnik: ["Přežilo by to hodinu pod vodou bez úhony?", "vydrží hodinu pod vodou", list("chobotnice zralok banan rajce brambora vejce citron jablko kokos ananas cocka kartacek destnik kladivo nuzky mic golf jojo bryle zrcadlo hromosvod eiffel svoboda sopka diamant konzerva rubik med", "krokodyl velryba hlemyzd kukurice muchomurka kaktus slunecnice cokolada syr kolo lokomotiva raketa sputnik dalekohled mikroskop zarovka baterie mobil fotoaparat robot svicka kompas hodinky padak sachy bumerang tuzka mydlo semafor mesic vcela lednicka")],
  cesko: ["Vymysleli to v českých zemích?", "vymysleli Češi", list("cukr cocka", "hromosvod robot")],
  eiffelovka: ["Je to starší než Eiffelova věž (1889)?", "starší než Eiffelovka", below("year", 1889)],
};
// Příbuzné otázky, aby se v jednom kole neptalo pořád na totéž.
const FAMILIES = { stáří: "pyramidy karel bilahora mozart republika eiffelovka", velikost: "g100 kg1 kg75 t10 cm5 cm30 dvere bus", zvíře: "srdce pater vejce mladata zuby plice" };
const family = (id) => Object.keys(FAMILIES).find((f) => FAMILIES[f].split(" ").includes(id)) ?? id;
export const QUESTIONS = Object.entries(Q).map(([id, [text, short, test]]) => ({ id, text, short, test, family: family(id) }));
export const Q_BY_ID = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));
/** Pravda o věci: true, false, nebo null, když je to sporné. */
export const truth = (qid, thingId) => Q_BY_ID[qid].test(BY_ID[thingId]);
