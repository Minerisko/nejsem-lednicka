// Věci a tvrzení o nich. Novou věc přidáš jedním řádkem na konec RAW.
// Řádek věci: id | název | emoji | váha v kg | nejdelší rozměr v cm | rok vzniku | co o ní platí
// Poslední sloupec jsou id otázek z Q, na které věc odpovídá ANO. S otazníkem (?bolt) = sporné.
// Co tam není, je NE. Starší věci mají totéž zapsané v seznamech přímo u otázek.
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
lev|Lev|🦁|120..250|210..330|vždy|SAVEC kolumbus bolt
tygr|Tygr|🐯|90..300|220..390|vždy|SAVEC kolumbus bolt
medved|Medvěd hnědý|🐻|100..600|150..280|vždy|SAVEC kolumbus bolt ?priroda
vlk|Vlk|🐺|25..60|130..200|vždy|SAVEC kolumbus bolt priroda
liska|Liška|🦊|4..10|90..130|vždy|SAVEC kolumbus priroda ?bolt
panda|Panda velká|🐼|70..160|120..190|vždy|SAVEC
koala|Koala|🐨|4..15|60..85|vždy|SAVEC
gorila|Gorila|🦍|70..200|140..185|vždy|SAVEC ?kolumbus ?bolt
lenochod|Lenochod|🦥|3..9|42..80|vždy|SAVEC
nosorozec|Nosorožec|🦏|800..3600|300..400|vždy|SAVEC bolt ?kolumbus
hroch|Hroch|🦛|1300..3200|300..500|vždy|SAVEC ?kolumbus
velbloud|Velbloud|🐫|300..1000|220..350|vždy|SAVEC kolumbus bolt doprava
krava|Kráva|🐄|400..900|210..260|vždy|SAVEC kolumbus ?bolt ?doprava
prase|Prase|🐖|50..350|90..200|vždy|SAVEC kolumbus ?priroda ?bolt
zajic|Zajíc polní|🐇|3..6|50..75|vždy|SAVEC kolumbus bolt priroda
mys|Myš|🐁|0.01..0.04|12..20|vždy|SAVEC kolumbus priroda
veverka|Veverka|🐿️|0.2..0.5|33..45|vždy|SAVEC kolumbus priroda
bobr|Bobr|🦫|15..35|100..135|vždy|SAVEC kolumbus priroda
tulen|Tuleň|🦭|50..170|130..200|vždy|srdce pater mladata zuby plice voda dna srst kolumbus ?rybnik
mamut|Mamut|🦣|4000..8000|400..700|-|SAVEC ?kolumbus
orel|Orel skalní|🦅|3..6.7|66..100|vždy|PTAK kolumbus leta bolt ?priroda
sova|Sova|🦉|0.05..4|15..75|vždy|PTAK kolumbus leta priroda ?bolt
papousek|Papoušek|🦜|0.01..1.7|8..100|vždy|PTAK kolumbus leta ?bolt ?priroda
plamenak|Plameňák|🦩|2..4|80..150|vždy|PTAK kolumbus leta bolt
labut|Labuť|🦢|7..14|125..160|vždy|PTAK kolumbus leta bolt priroda
kachna|Kachna|🦆|0.7..1.6|50..65|vždy|PTAK kolumbus leta bolt priroda ?jedle
zaba|Žába|🐸|0.005..0.5|2..20|vždy|srdce pater vejce voda dna nohy kolumbus priroda rybnik ?plice ?zuby
had|Had|🐍|-|-|vždy|srdce pater zuby plice voda dna kolumbus priroda ?vejce ?mladata ?rybnik
zelva|Želva|🐢|-|-|vždy|srdce pater vejce plice voda dna nohy kolumbus ?priroda ?rybnik
kapr|Kapr|🐟|1.5..20|35..100|vždy|srdce pater vejce voda dna kolumbus priroda rybnik jedle ?zuby
mravenec|Mravenec|🐜|0.000001..0.0001|0.2..2.5|vždy|HMYZ kolumbus priroda ?leta ?rybnik ?zuby
motyl|Motýl|🦋|0.00005..0.003|1..12|vždy|HMYZ kolumbus priroda leta srst
beruska|Beruška|🐞|0.00002..0.00005|0.4..0.9|vždy|HMYZ kolumbus priroda leta
pavouk|Pavouk|🕷️|0.000001..0.17|-|vždy|HMYZ kolumbus priroda srst ?rybnik ?plice
krab|Krab|🦀|-|-|vždy|srdce voda dna nohy kolumbus ?vejce ?priroda ?rybnik ?jedle
meduza|Medúza|🪼|-|-|vždy|voda dna kolumbus ?vejce ?priroda ?rybnik ?svetlo
jahoda|Jahoda|🍓|0.01..0.04|2..5|vždy|OVOCE sladke kolumbus priroda
meloun|Meloun|🍉|3..15|20..40|vždy|OVOCE sladke kolumbus
hrozen|Hrozen vína|🍇|0.15..0.9|12..25|vždy|OVOCE sladke kolumbus
mrkev|Mrkev|🥕|0.05..0.15|12..25|vždy|OVOCE kolumbus priroda ?sladke
cibule|Cibule|🧅|0.07..0.2|5.5..10|vždy|OVOCE kolumbus
paprika|Paprika|🫑|0.1..0.25|8..13|vždy|OVOCE ?sladke
avokado|Avokádo|🥑|0.15..0.4|9..15|vždy|OVOCE
dyne|Dýně|🎃|2..20|20..45|vždy|OVOCE ?sladke ?svetlo
ctyrlistek|Čtyřlístek|🍀|0.0001..0.001|3..12|vždy|voda dna kolumbus priroda rybnik
ruze|Růže|🌹|0.02..0.08|20..80|vždy|voda dna kolumbus priroda rybnik
palma|Palma|🌴|-|-|vždy|dna kolumbus ?voda ?drevo ?rybnik
smrk|Smrk|🌲|-|-|vždy|dna kolumbus priroda ?voda ?drevo ?rybnik
chleba|Bochník chleba|🍞|0.4..2|20..32|-12500..-12000|jedle kolumbus ?dna
croissant|Croissant|🥐|0.04..0.1|11..18|1838..1915|jedle ?sladke ?dna
hranolky|Hranolky|🍟|0.08..0.2|8..18|1680..1842|jedle dna ?voda ?sladke
sushi|Sushi|🍣|0.02..0.06|4..7|718..1824|jedle dna voda ?sladke
zmrzlina|Zmrzlina|🍦|0.07..0.2|12..20|-200..1700|jedle sladke voda ?dna ?kolumbus
kava|Hrnek kávy|☕|0.2..0.6|8..13|1400..1500|?jedle ?voda ?dna
pivo|Půllitr piva|🍺|0.8..1.4|13..20|-7000..-3500|jedle kolumbus sklo ?voda ?dna ?cesko
kofola|Kofola|🥤|0.3..2.1|15..33|1960|jedle sladke voda cesko ?dna ?sklo ?rybnik
lentilka|Lentilka|@lentilka|0.0008..0.0012|1.2..1.5|1907|jedle sladke cesko ?dna
remoska|Remoska|@remoska|2.5..4|28..40|1953..1957|proud cesko kov ?sklo ?nohy ?svetlo
merkur|Stavebnice Merkur|⚙️|-|-|1920..1925|hra kov cesko rybnik ?kola ?motor
lod|Zaoceánský parník|🚢|10000000..150000000|15000..33000|1838..1858|doprava kov motor sklo svetlo ?bolt ?proud
plachetnice|Plachetnice|⛵|-|400..13000|-3500..-3000|doprava kolumbus ?drevo ?motor ?hra ?bolt ?kov ?sklo ?svetlo
kanoe|Kánoe|🛶|15..40|400..550|-8200..-7500|doprava hra ?drevo ?kolumbus ?rybnik
autobus|Autobus|🚌|8000..19000|700..1900|1662..1895|kola motor kov sklo svetlo doprava bolt ?proud
metro|Souprava metra|🚇|100000..250000|9000..16000|1863|kola motor kov sklo svetlo doprava bolt proud
traktor|Traktor|🚜|1500..15000|300..750|1868..1892|kola motor kov sklo svetlo doprava ?bolt ?proud
motorka|Motorka|🏍️|80..400|180..260|1867..1885|kola motor kov svetlo doprava bolt ?sklo ?hra ?proud ?nohy
kolobezka|Koloběžka|🛴|3..20|70..120|1817..1915|kola doprava ?hra ?motor ?kov ?proud ?bolt ?rybnik ?svetlo
skate|Skateboard|🛹|2..4|70..85|1940..1963|kola hra doprava ?drevo ?bolt ?rybnik
brusle|Brusle na led|⛸️|0.8..2.5|25..35|-2000..-1000|hra kolumbus ?kov ?doprava ?rybnik ?bolt
lyze|Lyže|🎿|2..7|140..200|-7000..-6000|hra kolumbus bolt rybnik ?drevo ?doprava
sanky|Sáňky|🛷|4..10|80..130|-7000..-2000|hra kolumbus doprava rybnik ?drevo ?bolt
tenisak|Tenisový míček|🎾|0.056..0.0594|6.5..6.9|1350..1870|hra bolt rybnik ?kolumbus ?srst
bowling|Bowlingová koule|🎳|2.7..7.3|21..22|-3200..1905|hra rybnik ?bolt ?kolumbus ?drevo
kostka|Hrací kostka|🎲|0.003..0.01|1.2..2|-3000..-2300|hra kolumbus rybnik
plysak|Plyšový medvídek|🧸|0.1..1.1|20..60|1902|hra srst nohy ?rybnik
drak|Papírový drak|🪁|0.05..0.5|50..150|-500..-200|hra drevo ?leta ?kolumbus ?bolt
buben|Buben|🥁|2..10|33..55|-5500..-3000|nastroj kolumbus ?drevo ?kov ?nohy
trubka|Trubka|🎺|0.9..1.3|46..55|-1500..1500|nastroj kov rybnik kolumbus
saxofon|Saxofon|🎷|1..6|60..120|1840..1846|nastroj kov ?rybnik
akordeon|Akordeon|🪗|2..14|25..50|1822..1829|nastroj ?drevo
mikrofon|Mikrofon|🎤|0.2..0.5|15..25|1876..1877|proud ?kov ?nastroj ?svetlo
cedecko|Cédéčko|💿|0.014..0.018|12|1979..1982|rybnik ?hra
disketa|Disketa|💾|0.015..0.025|8.9..20.3|1967..1971|?rybnik ?hra
radio|Rádio|📻|0.2..5|12..45|1895..1920|proud ?svetlo ?sklo ?drevo
tiskarna|Tiskárna|🖨️|3..15|35..55|-|proud motor ?svetlo ?sklo
pocmys|Počítačová myš|🖱️|0.05..0.15|9..13|1964..1968|proud ?svetlo ?hra
sluchatka|Sluchátka|🎧|0.15..0.4|16..22|1881..1910|proud ?svetlo
klic|Klíč|🔑|0.005..0.05|4.5..10|-4000..-700|kov kolumbus rybnik ?zuby
zamek|Visací zámek|🔒|0.05..0.6|4..12|-500..500|kov kolumbus ?rybnik
kotva|Kotva|⚓|-|-|-3000..-1500|kov kolumbus rybnik
sekera|Sekera|🪓|0.6..3|35..90|vždy|kolumbus rybnik ?kov ?drevo
pila|Pila|🪚|0.3..0.8|35..70|-3200..-2800|kov kolumbus rybnik ?zuby
sroub|Šroub|🔩|0.002..0.1|1..12|-400..1550|kov rybnik ?kolumbus
zebrik|Žebřík|🪜|3..20|205..600|-9000..-8000|kolumbus rybnik ?drevo ?kov ?nohy
kybl|Kýbl|🪣|0.3..1.5|25..35|-|kolumbus rybnik ?kov ?drevo
koste|Koště|🧹|0.4..0.95|110..150|-|kolumbus rybnik ?drevo
zidle|Židle|🪑|2..10|75..110|-3100..-2600|kolumbus nohy ?drevo ?kov ?rybnik ?kola
postel|Postel|🛏️|25..150|190..220|vždy|kolumbus nohy ?drevo ?kov
vana|Vana|🛁|15..150|140..190|-1700..-1500|kolumbus rybnik ?kov ?nohy
zachod|Splachovací záchod|🚽|15..45|60..85|-1700..1596|rybnik ?kolumbus
teplomer|Teploměr|🌡️|0.01..0.1|10..35|1592..1714|?sklo ?proud ?rybnik
strikacka|Injekční stříkačka|💉|0.003..0.05|7..20|1844..1853|rybnik ?sklo
stetoskop|Stetoskop|🩺|0.08..0.25|60..80|1816|rybnik ?kov ?drevo
naplast|Náplast|🩹|0.0003..0.002|4..10|1920|?rybnik
magnet|Magnet|🧲|-|-|vždy|kov kolumbus rybnik
noviny|Noviny|📰|0.05..0.4|28..60|1605..1609|drevo
bankovka|Bankovka|💵|0.0008..0.0013|12..17|618..1024|?drevo ?rybnik ?kolumbus
mince|Mince|🪙|0.002..0.03|1.5..4|-700..-600|kov kolumbus rybnik
prsten|Prsten|💍|0.002..0.015|1.8..2.5|-|kov kolumbus rybnik
koruna|Královská koruna|👑|0.5..3|15..25|-|kov kolumbus rybnik
budik|Budík|⏰|0.1..0.6|7..20|1400..1876|?kov ?sklo ?proud ?motor ?kolumbus ?svetlo ?nohy
presypaci|Přesýpací hodiny|⏳|0.05..1|8..25|1300..1338|sklo kolumbus rybnik ?drevo ?hra
hasicak|Hasicí přístroj|🧯|1.5..12|33..65|1723..1818|kov rybnik
stan|Stan|⛺|-|-|vždy|kolumbus ?rybnik ?hra
dziny|Džíny|👖|0.4..0.95|95..115|1873|rybnik
ponozky|Ponožky|🧦|0.03..0.12|20..45|-|kolumbus rybnik
cylindr|Cylindr|🎩|0.1..0.3|25..32|1790..1797|?rybnik ?srst
moai|Socha moai|🗿|1000..86000|110..1000|1250..1500|rybnik
ruskekolo|Ruské kolo|🎡|-|1000..25000|1620..1893|kov motor ?proud ?svetlo ?hra ?doprava ?sklo ?kola
slunce|Slunce|☀️|2e30|1.4e11|vždy|svetlo kolumbus bolt
vlocka|Sněhová vločka|❄️|0.000001..0.000003|0.1..1.5|vždy|voda kolumbus priroda ?leta
snehulak|Sněhulák|⛄|30..500|80..250|-|voda kolumbus
`;

const num = (s) => {
  if (s === "-") return null;
  if (s === "vždy") return [-1e6, -1e6];
  const [a, b] = s.split("..").map(Number);
  return [a, b ?? a];
};
// Zkratky pro poslední sloupec.
const GROUPS = {
  SAVEC: "srdce pater mladata zuby plice voda dna srst nohy",
  PTAK: "srdce pater vejce plice voda dna nohy",
  HMYZ: "vejce voda dna nohy ?srdce",
  OVOCE: "voda dna jedle rybnik",
};
export const THINGS = RAW.trim().split("\n").map((l) => {
  const [id, name, icon, kg, cm, year, facts = ""] = l.split("|");
  const tags = facts.split(" ").flatMap((f) => GROUPS[f]?.split(" ") ?? f).filter(Boolean);
  return { id, name, icon, kg: num(kg), cm: num(cm), year: num(year), tags };
});
export const BY_ID = Object.fromEntries(THINGS.map((t) => [t.id, t]));

// Vrátí true / false / null (sporné).
const above = (key, limit) => (t) => { const r = t[key]; return !r ? null : r[0] > limit ? true : r[1] < limit ? false : null; };
const below = (key, limit) => (t) => { const r = above(key, limit)(t); return r === null ? null : !r; };
const list = (yes, maybe = "") => {
  const y = new Set(yes.split(" ")), m = new Set(maybe.split(" ").filter(Boolean));
  for (const id of [...y, ...m]) if (!BY_ID[id]) throw new Error("Neznámá věc: " + id);
  for (const id of m) if (y.has(id)) throw new Error("V obou seznamech: " + id);
  const test = (t, qid) => (y.has(t.id) || t.tags.includes(qid) ? true : m.has(t.id) || t.tags.includes("?" + qid) ? null : false);
  test.list = true;
  return test;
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
  nohy: ["Má to nohy?", "má nohy", list("slon zirafa klokan netopyr tucnak krokodyl kun kocka slepice jezek trex vcela klavir", "robot dalekohled chobotnice mikroskop televize hlemyzd lednicka")],
  srst: ["Má to srst nebo chlupy?", "má srst", list("slon zirafa klokan netopyr kun kocka jezek vcela", "delfin velryba trex slunecnice kokos kaktus housle kartacek rajce")],
  jedle: ["Koupíš to v potravinách k jídlu nebo pití?", "k jídlu nebo pití", list("banan rajce brambora kukurice cokolada vejce syr pizza citron ananas med kokos jablko cukr konzerva", "slepice slunecnice chobotnice kaktus")],
  priroda: ["Najdeš to volně v české přírodě?", "v české přírodě", list("netopyr vcela hlemyzd jezek muchomurka", "kocka kun slunecnice sopka diamant jablko")],
  nastroj: ["Je to hudební nástroj?", "hudební nástroj", list("klavir kytara housle", "notebook")],
  hra: ["Slouží to hlavně ke hře nebo sportu?", "ke hře nebo sportu", list("sachy mic golf jojo rubik bumerang", "kolo padak kun notebook")],
  doprava: ["Vozí to lidi?", "vozí lidi", list("kun slon kolo auto letadlo vrtulnik lokomotiva raketa vytah", "padak delfin robot")],
  afrika: ["Žije nebo roste to volně v Africe?", "volně v Africe", list("slon zirafa netopyr krokodyl lev nosorozec hroch gorila plamenak papousek vcela motyl mravenec pavouk zaba had zelva sova mys palma", "velryba delfin zralok chobotnice hlemyzd jezek kocka kun slepice velbloud krab meduza labut kachna orel beruska vlk zajic veverka liska krava prase tulen mamut kaktus ruze cibule meloun trex kapr muchomurka tucnak")],
  eiffelovka: ["Je to starší než Eiffelova věž (1889)?", "starší než Eiffelovka", below("year", 1889)],
};
// Příbuzné otázky, aby se v jednom kole neptalo pořád na totéž.
const FAMILIES = { stáří: "pyramidy karel bilahora mozart republika eiffelovka", velikost: "g100 kg1 kg75 t10 cm5 cm30 dvere bus", zvíře: "srdce pater vejce mladata zuby plice" };
const family = (id) => Object.keys(FAMILIES).find((f) => FAMILIES[f].split(" ").includes(id)) ?? id;
export const QUESTIONS = Object.entries(Q).map(([id, [text, short, test]]) => ({ id, text, short, test, family: family(id) }));
export const Q_BY_ID = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));
/** Otisk odpovědí. Dvě věci se stejným otiskem by na jednom stole nešly rozlišit. */
export const print = Object.fromEntries(THINGS.map((t) => [t.id, QUESTIONS.map((q) => q.test(t, q.id)).join()]));
/** Pravda o věci: true, false, nebo null, když je to sporné. */
export const truth = (qid, thingId) => Q_BY_ID[qid].test(BY_ID[thingId], qid);
