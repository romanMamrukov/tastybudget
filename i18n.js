import {products} from './catalog.js';
const names={"en":"Rice,Potatoes,Lentils,Carrots,Oats,Milk,Apple,Banana,Egg,Chicken,Pasta,Tomato,Beans,Buckwheat,Cabbage,Oil,Yogurt,Fish,Bread,Peas,Onion","ru":"Рис,Картофель,Чечевица,Морковь,Овсянка,Молоко,Яблоко,Банан,Яйцо,Курица,Макароны,Томат,Фасоль,Гречка,Капуста,Масло,Йогурт,Рыба,Хлеб,Горох,Лук","lv":"Rīsi,Kartupeļi,Lēcas,Burkāni,Auzas,Piens,Ābols,Banāns,Ola,Vista,Makaroni,Tomāts,Pupiņas,Griķi,Kāposti,Eļļa,Jogurts,Zivis,Maize,Zirņi,Sīpols","lt":"Ryžiai,Bulvės,Lęšiai,Morkos,Avižos,Pienas,Obuolys,Bananas,Kiaušinis,Vištiena,Makaronai,Pomidoras,Pupelės,Grikiai,Kopūstai,Aliejus,Jogurtas,Žuvis,Duona,Žirniai,Svogūnas","et":"Riis,Kartul,Läätsed,Porgand,Kaer,Piim,Õun,Banaan,Muna,Kana,Pasta,Tomat,Oad,Tatar,Kapsas,Õli,Jogurt,Kala,Leib,Herned,Sibul"};
const languages = ['lv','en','ru','lt','et'];
const ids = Object.keys(products);
export const productName = (lang,id) => names[lang].split(',')[ids.indexOf(id)] || id;
export const langNames = {lv:'Latviešu',en:'English',ru:'Русский',lt:'Lietuvių',et:'Eesti'};
export const countryNames = {LV:'Latvija',LT:'Lietuva',EE:'Eesti'};

const copy = `
home|Sākums|Home|Главная|Pradžia|Avaleht
plan|Ēdienkarte|My plan|Меню|Meniu|Menüü
recipes|Receptes|Recipes|Рецепты|Receptai|Retseptid
prices|Cenas|Prices|Цены|Kainos|Hinnad
shopping|Pirkumi|Shopping|Покупки|Pirkiniai|Ostud
title|Nedēļas ēdienkarte|A week of meals|Меню на неделю|Savaitės meniu|Nädala menüü
accent|tavā budžetā.|on your budget.|по бюджету.|pagal biudžetą.|sinu eelarvega.
intro|Izvēlies, kas tev garšo. Saņem receptes un vienu iepirkumu sarakstu visai ģimenei.|Pick the meals you love. Get a plan and one grocery list for the whole family.|Выберите любимые блюда. Получите рецепты и один список покупок для всей семьи.|Pasirinkite mėgstamus patiekalus. Gaukite receptus ir vieną pirkinių sąrašą visai šeimai.|Vali oma lemmikroad. Saa retseptid ja üks ostunimekiri kogu perele.
start|Izveidot ēdienkarti|Build my plan|Составить меню|Sudaryti meniu|Koosta menüü
free|Bez maksas un reģistrācijas|Free · No account needed|Бесплатно, без регистрации|Nemokamai, be registracijos|Tasuta ja kontota
country|Valsts|Country|Страна|Šalis|Riik
language|Valoda|Language|Язык|Kalba|Keel
ideas|Ko šodien pagatavot?|What’s cooking today?|Что приготовить сегодня?|Ką šiandien gaminti?|Mida täna süüa teha?
all|Visi|All|Все|Visi|Kõik
allRecipes|Visas receptes|All recipes|Все рецепты|Visi receptai|Kõik retseptid
favorite|Izlase|Saved|Избранное|Išsaugoti|Lemmikud
day|Diena|Day|День|Diena|Päev
days|Dienas|Days|Дней|Dienos|Päevad
min|min|min|мин|min|min
per|porcija|serving|порция|porcija|portsjon
find|Meklē recepti vai sastāvdaļu|Search by dish or ingredient|Блюдо или ингредиент|Patiekalas arba ingredientas|Roog või koostisosa
noMatch|Nekas nav atrasts|No matches found|Ничего не найдено|Nieko nerasta|Vasteid pole
quick|Līdz 20 min|20 min or less|До 20 мин|Iki 20 min|Kuni 20 min
dish|Pamatēdiens|Main dish|Основное блюдо|Pagrindinis patiekalas|Pearoog
ingredients|Sastāvdaļas|Ingredients|Ингредиенты|Ingredientai|Koostisosad
method|Pagatavošana|Method|Приготовление|Gaminimas|Valmistamine
cost|Sastāvdaļu vērtība|Ingredient cost|Стоимость ингредиентов|Ingredientų kaina|Koostisosade hind
portion|Porcijas|Servings|Порции|Porcijos|Portsjonid
pictures|Attēli ir ilustratīvi. Pārbaudi sastāvu un alergēnus uz iepakojuma.|Images are illustrative. Check ingredients and allergens on the label.|Изображения для примера. Проверяйте состав и аллергены на упаковке.|Nuotraukos iliustracinės. Patikrinkite sudėtį ir alergenus.|Pildid on illustratiivsed. Kontrolli koostist ja allergeene pakendilt.
back|Atpakaļ|Back|Назад|Atgal|Tagasi
next|Tālāk|Next|Далее|Toliau|Edasi
close|Aizvērt|Close|Закрыть|Uždaryti|Sulge
change|Mainīt|Edit|Изменить|Keisti|Muuda
stores|Kur tu iepērcies?|Where do you shop?|Где вы покупаете продукты?|Kur apsiperkate?|Kus sa ostled?
storesHelp|Izvēlies vienu vai vairākus veikalus cenu salīdzināšanai.|Choose one or more shops to compare.|Выберите один или несколько магазинов для сравнения.|Pasirinkite bent vieną parduotuvę.|Vali võrdluseks vähemalt üks pood.
people|Kas ēdīs?|Who’s eating?|Кто будет есть?|Kas valgys?|Kes söövad?
adults|Pieaugušie|Adults|Взрослые|Suaugusieji|Täiskasvanud
kids|Bērni|Children|Дети|Vaikai|Lapsed
addChild|Pievienot bērnu|Add a child|Добавить ребёнка|Pridėti vaiką|Lisa laps
years|gadi|years|лет|metai|aastat
childNote|Bērniem līdz 3 gadiem vajadzīgs atsevišķs uzturs. Plānā viņi nav iekļauti.|Children under 3 need a separate plan and are excluded here.|Детям младше 3 лет нужен отдельный рацион. Они не включены в меню.|Vaikai iki 3 m. į planą neįtraukiami.|Alla 3-aastased ei ole menüüs.
remove|Noņemt|Remove|Убрать|Pašalinti|Eemalda
meals|Kuras maltītes plānosim?|Which meals do you need?|Что будем планировать?|Kuriuos valgius planuosite?|Milliseid söögikordi planeerid?
breakfast|Brokastis|Breakfast|Завтрак|Pusryčiai|Hommikusöök
lunch|Pusdienas|Lunch|Обед|Pietūs|Lõuna
dinner|Vakariņas|Dinner|Ужин|Vakarienė|Õhtusöök
family|Visiem|Everyone|Всем|Visiems|Kõigile
solo|Tikai man|Just me|Мне|Tik man|Mulle
off|Izlaist|Skip|Пропуск|Praleisti|Jäta vahele
mealHelp|Izvēlies vismaz vienu maltīti.|Choose at least one meal.|Выберите хотя бы один приём пищи.|Pasirinkite bent vieną valgį.|Vali vähemalt üks söögikord.
budget|Kāds ir tavs budžets?|What’s your budget?|Какой у вас бюджет?|Koks jūsų biudžetas?|Milline on sinu eelarve?
limit|Budžets|Budget|Бюджет|Biudžetas|Eelarve
daily|dienā|per day|в день|per dieną|päevas
repeat|Gatavot vairākām dienām|Cook once for several days|Готовить на несколько дней|Gaminti kelioms dienoms|Valmista mitmeks päevaks
diet|Kādu uzturu izvēlies?|How do you eat?|Как вы питаетесь?|Kokia jūsų mityba?|Kuidas sa toitud?
any|Bez ierobežojumiem|Everything|Без ограничений|Viskas|Kõik
pescatarian|Zivis, bez gaļas|Fish, no meat|Рыба, без мяса|Žuvis be mėsos|Kala, lihata
vegetarian|Veģetārs|Vegetarian|Вегетарианское|Vegetariška|Taimetoit
vegan|Vegānisks|Vegan|Веганское|Veganiška|Vegan
taste|Kas tev garšo?|What do you like?|Что вам нравится?|Kas jums patinka?|Mis sulle maitseb?
tasteHelp|Velc pa labi, ja garšo, vai pa kreisi, ja nē. Vari arī izlaist.|Swipe right to like, left to pass. You can skip this step.|Смахните вправо, если нравится, влево, если нет. Этот шаг можно пропустить.|Braukite į dešinę, jei patinka, į kairę, jei ne. Galite praleisti.|Meeldib – libista paremale, muidu vasakule. Võid selle vahele jätta.
like|Patīk|Like|Нравится|Patinka|Meeldib
dislike|Nepatīk|Dislike|Не нравится|Nepatinka|Ei meeldi
reset|Atiestatīt|Reset|Сбросить|Atkurti|Lähtesta
restrictions|Ko izslēgt no ēdienkartes?|What should we leave out?|Что исключить из меню?|Ko atsisakyti?|Mida vältida?
allergies|Alergēni|Allergens|Аллергены|Alergenai|Allergeenid
gluten|Glutēns|Gluten|Глютен|Glitimas|Gluteen
milk|Piens|Milk|Молоко|Pienas|Piim
eggs|Olas|Eggs|Яйца|Kiaušiniai|Munad
fish|Zivis|Fish|Рыба|Žuvis|Kala
exclude|Nevēlos ēst|Exclude ingredients|Исключить продукты|Neįtraukti|Välista
kitchen|Kas ir tavā virtuvē?|What’s in your kitchen?|Что есть на кухне?|Kas jūsų virtuvėje?|Mis on köögis?
stove|Plīts un panna|Hob and pan|Плита и сковорода|Viryklė ir keptuvė|Pliit ja pann
oven|Cepeškrāsns|Oven|Духовка|Orkaitė|Ahi
microwave|Mikroviļņu krāsns|Microwave|Микроволновка|Mikrobangų krosnelė|Mikrolaineahi
time|Laiks vienam ēdienam|Time per dish|Время на одно блюдо|Laikas patiekalui|Aeg ühe roa jaoks
pantry|Mājas krājumi|Pantry|Запасы дома|Atsargos|Varud
pantryHelp|Norādi tikai to, kas jau ir mājās. Šo daudzumu atņemsim no iepirkumu saraksta.|Add only what you already have. We’ll subtract it from your list.|Укажите, что уже есть дома. Мы вычтем это из списка покупок.|Įrašykite turimas atsargas. Jas atimsime iš sąrašo.|Sisesta kodused varud. Lahutame need ostunimekirjast.
pantryEmpty|Visi produkti jau ir mājās.|Your pantry covers this plan.|Всё уже есть дома.|Viską jau turite.|Kõik on kodus olemas.
noRecipes|Nav piemērotu recepšu. Pārbaudi laiku, virtuvi un ierobežojumus.|No matching dishes. Check cooking time, equipment and exclusions.|Нет подходящих блюд. Проверьте время, технику и ограничения.|Nėra receptų. Patikrinkite laiką ir apribojimus.|Sobivaid roogi pole. Kontrolli aega ja piiranguid.
swap|Aizstāt|Swap|Заменить|Keisti|Vaheta
pick|Izvēlēties|Choose|Выбрать|Pasirinkti|Vali
pin|Paturēt|Lock|Закрепить|Užrakinti|Lukusta
shuffle|Jauns variants|Shuffle unlocked meals|Обновить незакреплённые|Maišyti|Sega
over|Virs budžeta|Over budget|Сверх бюджета|Virš biudžeto|Üle eelarve
remaining|Atlikums|Budget left|Остаток бюджета|Likutis|Jääk
total|Groza izmaksas|Basket total|Стоимость корзины|Krepšelio kaina|Ostukorvi hind
partial|Daļēja summa|Subtotal only|Неполная сумма|Dalinė suma|Vahesumma
covered|Produkti ar cenu|Items priced|Товары с ценой|Prekės su kaina|Hinnaga tooted
missing|Cena nav zināma|Price unavailable|Цена неизвестна|Kaina nežinoma|Hind puudub
compare|Salīdzini grozu|Compare baskets|Сравнить корзины|Palyginti krepšelius|Võrdle ostukorve
two|Līdz diviem veikaliem|Up to two stores|До двух магазинов|Iki dviejų parduotuvių|Kuni kaks poodi
single|Viens veikals|One store|Один магазин|Viena parduotuvė|Üks pood
fee|Papildu ceļa izmaksas|Extra trip cost|Вторая поездка|Papildoma kelionė|Lisasõit
best|Lētākais pilnais grozs|Lowest complete basket|Дешевле за полную корзину|Pigiausias pilnas krepšelis|Odavaim täiskorv
need|Vajag|Needed|Нужно|Reikia|Vaja
purchased|Nopirkts|Bought|Куплено|Nupirkta|Ostetud
copy|Kopēt sarakstu|Copy list|Копировать список|Kopijuoti|Kopeeri
copied|Nokopēts|Copied|Скопировано|Nukopijuota|Kopeeritud
produce|Augļi un dārzeņi|Produce|Овощи и фрукты|Vaisiai ir daržovės|Puu- ja köögiviljad
dairy|Piens un olas|Dairy and eggs|Молочное и яйца|Pienas ir kiaušiniai|Piim ja munad
meat|Gaļa un zivis|Meat and fish|Мясо и рыба|Mėsa ir žuvis|Liha ja kala
grocery|Bakalēja|Cupboard|Бакалея|Bakalėja|Kuivained
extra|Papildus|Extras|Дополнительно|Papildomai|Lisaks
extrasHelp|Papildu preces summā nav iekļautas.|Extra items are outside the total.|Дополнительные товары вне суммы.|Papildomos prekės neįskaičiuotos.|Lisatooteid ei arvestata.
add|Pievienot|Add|Добавить|Pridėti|Lisa
g|g|g|г|g|g
kg|kg|kg|кг|kg|kg
ml|ml|ml|мл|ml|ml
l|l|L|л|l|l
pcs|gab.|pcs|шт.|vnt.|tk
`.trim();
const priceCopy = `
supplement|Trūkstošajām cenām izmantot manas šodienas cenas|Fill gaps with my prices from today|Дополнить моими ценами за сегодня|Trūkstamoms naudoti mano šiandienos kainas|Täida lüngad minu tänaste hindadega
reprice|Mainīt veikalus un cenas|Change stores and prices|Изменить магазины и цены|Keisti parduotuves ir kainas|Muuda poode ja hindu
savings|Ietaupījums pret vienu veikalu|Saving vs. one store|Экономия по сравнению с одним магазином|Sutaupoma perkant keliose parduotuvėse|Sääst võrreldes ühe poega
diners|Ēdāju skaits|People|Человек|Valgytojų skaičius|Sööjaid
unlock|Atbloķēt|Unlock|Открепить|Atrakinti|Ava lukk
reported|Mazumtirgotāja norādītā vienības cena|Reported unit price|Цена за единицу от продавца|Pardavėjo vieneto kaina|Müüja ühikuhind
officialInfo|CSP informācija|About the CSP data|О данных CSP|Apie CSP duomenis|CSP andmed
records|Cenu ieraksti|Price records|Записей о ценах|Kainų įrašai|Hinnakirjeid
usable|Recepšu produkti ar cenu|Recipe ingredients priced|Ингредиенты с ценой|Ingredientai su kaina|Hinnaga koostisosad
cached|Saglabātā kopija. Atjaunināt neizdevās.|Saved copy. Update failed.|Сохранённая копия. Не удалось обновить.|Išsaugota kopija. Atnaujinti nepavyko.|Salvestatud koopia. Uuendamine ebaõnnestus.
source|Cenu avots|Price source|Источник цен|Kainų šaltinis|Hindade allikas
retail|E-veikalu cenas|E-shop prices|Цены онлайн|E. parduotuvės|E-poed
csp|CSP dati|CSP data|Данные CSP|CSP duomenys|CSP andmed
local|Manas cenas|My prices|Мои цены|Mano kainos|Minu hinnad
demo|Demo cenas|Demo prices|Демо-цены|Demo kainos|Näidishinnad
demoNote|Izdomātas cenas izmēģinājumam.|Simulated prices for testing.|Вымышленные цены для теста.|Bandomosios kainos.|Näidishinnad testimiseks.
snapshot|Apkopots|Collected|Собрано|Surinkta|Kogutud
notLive|Cenas ir orientējošas un var būt mainījušās. Pārbaudi veikalā.|Dated estimates. Check current prices at the store.|Цены на дату сбора. Проверьте актуальные цены в магазине.|Kainos gali būti pasikeitusios.|Hinnad võivad olla muutunud.
notCsp|Šodienas CSP dati vēl nav pieejami.|Today’s CSP report is unavailable.|Сегодняшних данных CSP пока нет.|Šiandienos CSP duomenų nėra.|Tänased CSP andmed puuduvad.
stale|Iepriekšējās cenas|Past prices|Архивные цены|Senos kainos|Varasemad hinnad
refresh|Atjaunot|Refresh|Обновить|Atnaujinti|Uuenda
failed|Neizdevās atjaunot cenas.|Price update failed.|Не удалось обновить цены.|Nepavyko atnaujinti.|Uuendamine nurjus.
priceSearch|Prece, ražotājs vai svītrkods|Product, manufacturer or barcode|Товар, производитель или штрихкод|Prekė arba brūkšninis kodas|Toode või vöötkood
unit|Cena par vienību|Unit price|За единицу|Vieneto kaina|Ühikuhind
package|Iepakojums|Pack price|За упаковку|Pakuotė|Pakend
card|Lojalitātes karte|Loyalty card|Карта лояльности|Lojalumo kortelė|Kliendikaart
deal|Atlaide|Offer|Скидка|Akcija|Soodustus
branch|Veikals|Store|Магазин|Parduotuvė|Kauplus
details|Informācija|Details|Подробности|Informacija|Üksikasjad
unmatched|Tikai salīdzināšanai|Comparison only|Только для сравнения|Tik palyginimui|Ainult võrdluseks
cspNote|Mazumtirgotāju ziņotās cenas. Pieejamība un cena veikalā var atšķirties.|Retailer reports. Availability and store prices may vary.|Данные магазинов. Наличие и цена на месте могут отличаться.|Pasiūla ir kainos gali skirtis.|Saadavus ja hinnad võivad erineda.
save|Saglabāt|Save|Сохранить|Išsaugoti|Salvesta
localHelp|Tavas šodienas cenas paliek šajā ierīcē.|Today’s entries stay on this device.|Введённые сегодня цены хранятся на устройстве.|Kainos lieka šiame įrenginyje.|Tänased hinnad jäävad seadmesse.
loose|Sverams produkts|Sold by weight|На вес|Sveriama prekė|Kaalukaup
qty|Daudzums|Quantity|Количество|Kiekis|Kogus
more|Rādīt vairāk|Show more|Показать ещё|Daugiau|Näita rohkem
download|Lejupielādēt datus|Download data|Скачать данные|Atsisiųsti|Laadi alla
faq|Bieži jautājumi|Common questions|Частые вопросы|Dažni klausimai|Küsimused
how|Kā veidojas summa?|How is the total calculated?|Как считается сумма?|Kaip skaičiuojama suma?|Kuidas arvutame kogusumma?
howAnswer|Saskaitām sastāvdaļas, atņemam krājumus un aprēķinām vajadzīgo iepakojumu skaitu. Salīdzinām izvēlētos produktus, kas var atšķirties pēc zīmola un iepakojuma. Piegāde nav iekļauta.|We combine ingredients, subtract your pantry and round up to whole packs. Selected products can differ in brand and size. Delivery is excluded.|Складываем ингредиенты, вычитаем запасы и округляем до целых упаковок. Марки и размеры упаковок могут отличаться. Доставка не включена.|Atimame atsargas, skaičiuojame pakuotes. Prekių ženklai ir pakuotės gali skirtis. Be pristatymo.|Lahutame varud, arvestame terveid pakke. Brändid ja pakendid võivad erineda. Tarne ei sisaldu.
privacy|Kur glabājas mans plāns?|Where is my plan saved?|Где хранится меню?|Kur saugomas planas?|Kus menüüd hoitakse?
privacyAnswer|Šajā pārlūkā. Dzēšot vietnes datus, izdzēsīsi arī saglabāto plānu.|In this browser. Clearing site data removes your saved plan.|В этом браузере. Очистка данных сайта удалит и сохранённое меню.|Šioje naršyklėje. Išvalius duomenis, planas ištrinamas.|Selles brauseris. Andmete kustutamine eemaldab ka menüü.
noSave|Pārlūks nevar saglabāt izmaiņas.|This browser could not save changes.|Браузер не смог сохранить изменения.|Nepavyko išsaugoti.|Salvestamine nurjus.
`.trim();
const dictionary = new Map((copy+'\n'+priceCopy).split('\n').map(line=> {
  const [key,...values]=line.split('|');
  return [key,values];
}));
export const translate = (lang,key) => dictionary.get(key)?.[languages.indexOf(lang)] ?? key;
