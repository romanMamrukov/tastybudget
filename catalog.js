export const markets = {
  "LV": {
    "lang": "lv",
    "stores": [
      "Rimi",
      "Maxima",
      "Lidl",
      "Mego",
      "Elvi",
      "top!",
      "Citro",
      "Aibe",
      "LaTS",
      "Barbora",
      "Sky"
    ]
  },
  "LT": {
    "lang": "lt",
    "stores": [
      "Maxima",
      "Rimi",
      "Lidl",
      "Iki",
      "Norfa",
      "Aibė",
      "Barbora"
    ]
  },
  "EE": {
    "lang": "et",
    "stores": [
      "Rimi",
      "Maxima",
      "Lidl",
      "Coop",
      "Selver",
      "Prisma",
      "Grossi",
      "Barbora"
    ]
  }
};
export const products = {
  "rice": {
    "pack": 1000,
    "base": 2
  },
  "potato": {
    "pack": 1000,
    "base": 1
  },
  "lentils": {
    "pack": 500,
    "base": 2
  },
  "carrot": {
    "pack": 1000,
    "base": 1
  },
  "oats": {
    "pack": 500,
    "base": 1.5
  },
  "milk": {
    "pack": 1000,
    "base": 1.2
  },
  "apple": {
    "pack": 1000,
    "base": 1.6
  },
  "banana": {
    "pack": 1000,
    "base": 1.7
  },
  "egg": {
    "pack": 600,
    "base": 3
  },
  "chicken": {
    "pack": 500,
    "base": 4
  },
  "pasta": {
    "pack": 500,
    "base": 1.3
  },
  "tomato": {
    "pack": 400,
    "base": 1.2
  },
  "beans": {
    "pack": 400,
    "base": 1.1
  },
  "buckwheat": {
    "pack": 500,
    "base": 1.8
  },
  "cabbage": {
    "pack": 1000,
    "base": 1
  },
  "oil": {
    "pack": 500,
    "base": 2
  },
  "yogurt": {
    "pack": 500,
    "base": 1.6
  },
  "fish": {
    "pack": 400,
    "base": 4
  },
  "bread": {
    "pack": 500,
    "base": 1.4
  },
  "peas": {
    "pack": 400,
    "base": 1.2
  },
  "onion": {
    "pack": 1000,
    "base": 1
  }
};
export const allergens = {"milk":["milk"],"yogurt":["milk"],"egg":["eggs"],"pasta":["gluten"],"bread":["gluten"],"oats":["gluten"],"fish":["fish"]};

// Original recipes. Quantities are grams or millilitres, including 60 g per egg.
const dishes = [
  {"id":"dish-1","slot":"breakfast","items":{"oats":60,"apple":100,"milk":200},"title":{"ru":"Овсяная каша с яблоком","en":"Apple oatmeal","lv":"Auzu putra ar ābolu"},"steps":"Сварить овсянку в молоке, добавить нарезанное яблоко.","equipment":["stove"],"minutes":10},
  {"id":"dish-2","slot":"breakfast","items":{"oats":60,"banana":100,"milk":200},"title":{"ru":"Овсянка с бананом","en":"Banana oatmeal","lv":"Auzu putra ar banānu"},"steps":"Сварить овсянку в молоке, добавить нарезанный банан.","equipment":["stove"],"minutes":10},
  {"id":"dish-3","slot":"breakfast","items":{"rice":60,"milk":250},"title":{"ru":"Рисовая молочная каша","en":"Rice pudding","lv":"Piena rīsu putra"},"steps":"Промыть рис, варить в молоке на слабом огне до мягкости.","equipment":["stove"],"minutes":30},
  {"id":"dish-4","slot":"breakfast","items":{"buckwheat":70,"milk":200},"title":{"ru":"Гречневая каша с молоком","en":"Buckwheat milk porridge","lv":"Griķu putra ar pienu"},"steps":"Отварить гречку, добавить молоко и прогреть.","equipment":["stove"],"minutes":25},
  {"id":"dish-5","slot":"breakfast","items":{"yogurt":180,"apple":100,"oats":40},"title":{"ru":"Йогурт с яблоком и овсянкой","en":"Apple yogurt oats","lv":"Auzu pārslas ar ābolu un jogurtu"},"steps":"Смешать йогурт с овсянкой и нарезанным яблоком.","equipment":[],"minutes":5},
  {"id":"dish-6","slot":"breakfast","items":{"yogurt":200,"banana":120},"title":{"ru":"Йогурт с бананом","en":"Banana yogurt bowl","lv":"Jogurts ar banānu"},"steps":"Нарезать банан и смешать с йогуртом.","equipment":[],"minutes":5},
  {"id":"dish-7","slot":"breakfast","items":{"egg":120,"tomato":100,"oil":5},"title":{"ru":"Яичница с томатами","en":"Tomato scrambled eggs","lv":"Olu kultenis ar tomātiem"},"steps":"Обжарить томаты, добавить яйца и готовить до схватывания.","equipment":["stove"],"minutes":10},
  {"id":"dish-8","slot":"breakfast","items":{"egg":120,"milk":50,"oil":5},"title":{"ru":"Омлет с молоком","en":"Milk omelette","lv":"Piena omlete"},"steps":"Взбить яйца с молоком, готовить на смазанной сковороде до схватывания.","equipment":["stove"],"minutes":10},
  {"id":"dish-9","slot":"breakfast","items":{"bread":100,"egg":60,"milk":50,"oil":5},"title":{"ru":"Гренки с яйцом","en":"French toast","lv":"Franču grauzdiņi"},"steps":"Обмакнуть хлеб в смесь яйца и молока, обжарить с двух сторон.","equipment":["stove"],"minutes":12},
  {"id":"dish-10","slot":"breakfast","items":{"potato":180,"egg":120,"onion":30,"oil":10},"title":{"ru":"Картофельная тортилья","en":"Potato tortilla","lv":"Kartupeļu tortilja"},"steps":"Обжарить тонко нарезанный картофель и лук, залить яйцами и довести до готовности.","equipment":["stove"],"minutes":30},
  {"id":"dish-11","slot":"breakfast","items":{"oats":70,"apple":120},"title":{"ru":"Овсянка на воде с яблоком","en":"Apple water porridge","lv":"Ābolu putra bez piena"},"steps":"Сварить овсянку на воде, добавить яблоко.","equipment":["stove"],"minutes":10},
  {"id":"dish-12","slot":"breakfast","items":{"oats":70,"banana":120},"title":{"ru":"Овсянка на воде с бананом","en":"Banana water porridge","lv":"Banānu putra bez piena"},"steps":"Сварить овсянку на воде, добавить банан.","equipment":["stove"],"minutes":10},
  {"id":"dish-13","slot":"breakfast","items":{"rice":70,"apple":120},"title":{"ru":"Рисовая каша с яблоком","en":"Apple rice porridge","lv":"Rīsu putra ar ābolu"},"steps":"Отварить рис до мягкости, добавить нарезанное яблоко.","equipment":["stove"],"minutes":25},
  {"id":"dish-14","slot":"breakfast","items":{"buckwheat":70,"apple":120},"title":{"ru":"Гречка с яблоком","en":"Apple buckwheat porridge","lv":"Griķu putra ar ābolu"},"steps":"Отварить гречку, добавить яблоко.","equipment":["stove"],"minutes":25},
  {"id":"dish-15","slot":"breakfast","items":{"bread":100,"egg":60,"oil":5},"title":{"ru":"Тост с яйцом","en":"Egg toast","lv":"Grauzdiņš ar olu"},"steps":"Поджарить хлеб и отдельно приготовить яйцо до готовности.","equipment":["stove"],"minutes":10},
  {"id":"dish-16","slot":"breakfast","items":{"oats":70,"banana":100,"egg":60,"oil":5},"title":{"ru":"Овсяные оладьи с бананом","en":"Banana oat pancakes","lv":"Banānu un auzu pankūkas"},"steps":"Размять банан, смешать с яйцом и овсянкой, обжарить небольшие оладьи.","equipment":["stove"],"minutes":15},
  {"id":"dish-17","slot":"main","items":{"lentils":80,"potato":150,"carrot":80,"onion":40,"oil":5},"title":{"ru":"Чечевичный суп","en":"Lentil soup","lv":"Lēcu zupa"},"steps":"Нарезать овощи, залить водой и варить с остальными ингредиентами до мягкости. Мясо и рыбу довести до полной готовности.","equipment":["stove"],"minutes":35},
  {"id":"dish-18","slot":"main","items":{"peas":150,"potato":150,"carrot":60,"onion":40,"oil":5},"title":{"ru":"Гороховый суп","en":"Pea soup","lv":"Zaļo zirnīšu zupa"},"steps":"Нарезать овощи, залить водой и варить с остальными ингредиентами до мягкости. Мясо и рыбу довести до полной готовности.","equipment":["stove"],"minutes":30},
  {"id":"dish-19","slot":"main","items":{"beans":150,"potato":150,"tomato":100,"onion":40,"oil":5},"title":{"ru":"Фасолевый суп","en":"Bean soup","lv":"Pupiņu zupa"},"steps":"Нарезать овощи, залить водой и варить с остальными ингредиентами до мягкости. Мясо и рыбу довести до полной готовности.","equipment":["stove"],"minutes":30},
  {"id":"dish-20","slot":"main","items":{"cabbage":180,"potato":150,"carrot":60,"onion":40,"oil":5},"title":{"ru":"Щи из свежей капусты","en":"Cabbage soup","lv":"Kāpostu zupa"},"steps":"Нарезать овощи, залить водой и варить с остальными ингредиентами до мягкости. Мясо и рыбу довести до полной готовности.","equipment":["stove"],"minutes":35},
  {"id":"dish-21","slot":"main","items":{"chicken":120,"rice":50,"carrot":60,"onion":30},"title":{"ru":"Куриный суп с рисом","en":"Chicken rice soup","lv":"Vistas zupa ar rīsiem"},"steps":"Нарезать овощи, залить водой и варить с остальными ингредиентами до мягкости. Мясо и рыбу довести до полной готовности.","equipment":["stove"],"minutes":35},
  {"id":"dish-22","slot":"main","items":{"fish":150,"potato":180,"carrot":60,"onion":30},"title":{"ru":"Рыбный суп","en":"Fish soup","lv":"Zivju zupa"},"steps":"Нарезать овощи, залить водой и варить с остальными ингредиентами до мягкости. Мясо и рыбу довести до полной готовности.","equipment":["stove"],"minutes":30},
  {"id":"dish-23","slot":"main","items":{"chicken":150,"buckwheat":80,"onion":40,"oil":10},"title":{"ru":"Курица с гречкой","en":"Chicken with buckwheat","lv":"Vista ar griķiem"},"steps":"Отварить крупу или картофель отдельно. Остальные ингредиенты приготовить на сковороде до полной готовности и соединить.","equipment":["stove"],"minutes":30},
  {"id":"dish-24","slot":"main","items":{"chicken":150,"rice":80,"carrot":80,"oil":10},"title":{"ru":"Курица с рисом","en":"Chicken with rice","lv":"Vista ar rīsiem"},"steps":"Отварить крупу или картофель отдельно. Остальные ингредиенты приготовить на сковороде до полной готовности и соединить.","equipment":["stove"],"minutes":30},
  {"id":"dish-25","slot":"main","items":{"chicken":150,"potato":250,"onion":40,"oil":10},"title":{"ru":"Курица с картофелем","en":"Chicken and potatoes","lv":"Vista ar kartupeļiem"},"steps":"Нарезать ингредиенты, обжарить лук при наличии, добавить остальные продукты и немного воды, тушить до готовности.","equipment":["stove"],"minutes":35},
  {"id":"dish-26","slot":"main","items":{"fish":150,"potato":250,"oil":10},"title":{"ru":"Рыба с картофелем","en":"Fish and potatoes","lv":"Zivs ar kartupeļiem"},"steps":"Отварить крупу или картофель отдельно. Остальные ингредиенты приготовить на сковороде до полной готовности и соединить.","equipment":["stove"],"minutes":30},
  {"id":"dish-27","slot":"main","items":{"fish":150,"rice":80,"carrot":80,"oil":10},"title":{"ru":"Рыба с рисом","en":"Fish with rice","lv":"Zivs ar rīsiem"},"steps":"Отварить крупу или картофель отдельно. Остальные ингредиенты приготовить на сковороде до полной готовности и соединить.","equipment":["stove"],"minutes":25},
  {"id":"dish-28","slot":"main","items":{"fish":150,"tomato":150,"onion":40,"oil":10},"title":{"ru":"Рыба в томатном соусе","en":"Fish in tomato sauce","lv":"Zivs tomātu mērcē"},"steps":"Нарезать ингредиенты, обжарить лук при наличии, добавить остальные продукты и немного воды, тушить до готовности.","equipment":["stove"],"minutes":20},
  {"id":"dish-29","slot":"main","items":{"pasta":100,"tomato":150,"onion":40,"oil":10},"title":{"ru":"Паста с томатным соусом","en":"Tomato pasta","lv":"Makaroni tomātu mērcē"},"steps":"Отварить макароны. Приготовить соус из остальных ингредиентов, довести мясо или рыбу до полной готовности и смешать.","equipment":["stove"],"minutes":20},
  {"id":"dish-30","slot":"main","items":{"pasta":100,"chicken":150,"tomato":100,"oil":10},"title":{"ru":"Паста с курицей","en":"Chicken pasta","lv":"Makaroni ar vistu"},"steps":"Отварить макароны. Приготовить соус из остальных ингредиентов, довести мясо или рыбу до полной готовности и смешать.","equipment":["stove"],"minutes":25},
  {"id":"dish-31","slot":"main","items":{"pasta":100,"fish":150,"tomato":100,"oil":10},"title":{"ru":"Паста с рыбой","en":"Fish pasta","lv":"Makaroni ar zivi"},"steps":"Отварить макароны. Приготовить соус из остальных ингредиентов, довести мясо или рыбу до полной готовности и смешать.","equipment":["stove"],"minutes":25},
  {"id":"dish-32","slot":"main","items":{"pasta":80,"beans":150,"tomato":100,"onion":40,"oil":5},"title":{"ru":"Паста с фасолью","en":"Pasta e fagioli","lv":"Makaroni ar pupiņām"},"steps":"Отварить макароны. Приготовить соус из остальных ингредиентов, довести мясо или рыбу до полной готовности и смешать.","equipment":["stove"],"minutes":20},
  {"id":"dish-33","slot":"main","items":{"rice":80,"lentils":70,"onion":60,"oil":10},"title":{"ru":"Рис с чечевицей","en":"Mujadara","lv":"Rīsi ar lēcām un sīpoliem"},"steps":"Отварить крупу или картофель отдельно. Остальные ингредиенты приготовить на сковороде до полной готовности и соединить.","equipment":["stove"],"minutes":40},
  {"id":"dish-34","slot":"main","items":{"rice":80,"beans":150,"tomato":100,"oil":10},"title":{"ru":"Рис с фасолью","en":"Rice and beans","lv":"Rīsi ar pupiņām"},"steps":"Отварить крупу или картофель отдельно. Остальные ингредиенты приготовить на сковороде до полной готовности и соединить.","equipment":["stove"],"minutes":25},
  {"id":"dish-35","slot":"main","items":{"rice":90,"peas":120,"carrot":80,"oil":10},"title":{"ru":"Рис с горошком","en":"Pea rice","lv":"Rīsi ar zaļajiem zirnīšiem"},"steps":"Отварить крупу или картофель отдельно. Остальные ингредиенты приготовить на сковороде до полной готовности и соединить.","equipment":["stove"],"minutes":25},
  {"id":"dish-36","slot":"main","items":{"rice":90,"egg":120,"peas":80,"oil":10},"title":{"ru":"Жареный рис с яйцом","en":"Egg fried rice","lv":"Cepti rīsi ar olu"},"steps":"Отварить крупу или картофель отдельно. Остальные ингредиенты приготовить на сковороде до полной готовности и соединить.","equipment":["stove"],"minutes":25},
  {"id":"dish-37","slot":"main","items":{"buckwheat":90,"carrot":100,"onion":50,"oil":10},"title":{"ru":"Гречка с овощами","en":"Vegetable buckwheat","lv":"Griķi ar dārzeņiem"},"steps":"Отварить крупу или картофель отдельно. Остальные ингредиенты приготовить на сковороде до полной готовности и соединить.","equipment":["stove"],"minutes":25},
  {"id":"dish-38","slot":"main","items":{"buckwheat":90,"egg":120,"onion":40,"oil":10},"title":{"ru":"Гречка с яйцом","en":"Buckwheat with egg","lv":"Griķi ar olu"},"steps":"Отварить крупу или картофель отдельно. Остальные ингредиенты приготовить на сковороде до полной готовности и соединить.","equipment":["stove"],"minutes":25},
  {"id":"dish-39","slot":"main","items":{"cabbage":300,"carrot":80,"onion":50,"tomato":100,"oil":10},"title":{"ru":"Тушёная капуста","en":"Braised cabbage","lv":"Sautēti kāposti"},"steps":"Нарезать ингредиенты, обжарить лук при наличии, добавить остальные продукты и немного воды, тушить до готовности.","equipment":["stove"],"minutes":35},
  {"id":"dish-40","slot":"main","items":{"cabbage":250,"chicken":150,"carrot":80,"oil":10},"title":{"ru":"Капуста с курицей","en":"Chicken cabbage stew","lv":"Kāpostu sautējums ar vistu"},"steps":"Нарезать ингредиенты, обжарить лук при наличии, добавить остальные продукты и немного воды, тушить до готовности.","equipment":["stove"],"minutes":35},
  {"id":"dish-41","slot":"main","items":{"potato":250,"milk":60,"fish":150,"oil":10},"title":{"ru":"Картофельное пюре с рыбой","en":"Fish with mashed potatoes","lv":"Zivs ar kartupeļu biezeni"},"steps":"Отварить картофель, размять с молоком. Рыбу или курицу приготовить отдельно до полной готовности.","equipment":["stove"],"minutes":35},
  {"id":"dish-42","slot":"main","items":{"potato":250,"milk":60,"chicken":150,"oil":10},"title":{"ru":"Картофельное пюре с курицей","en":"Chicken with mashed potatoes","lv":"Vista ar kartupeļu biezeni"},"steps":"Отварить картофель, размять с молоком. Рыбу или курицу приготовить отдельно до полной готовности.","equipment":["stove"],"minutes":35},
  {"id":"dish-43","slot":"main","items":{"potato":300,"egg":60,"onion":40,"oil":15},"title":{"ru":"Драники","en":"Potato pancakes","lv":"Kartupeļu pankūkas"},"steps":"Натереть картофель и лук, отжать жидкость, смешать с яйцом и обжарить небольшими порциями.","equipment":["stove"],"minutes":25},
  {"id":"dish-44","slot":"main","items":{"potato":250,"peas":150,"onion":40,"oil":10},"title":{"ru":"Картофель с горошком","en":"Potato and pea stew","lv":"Kartupeļu un zirnīšu sautējums"},"steps":"Нарезать ингредиенты, обжарить лук при наличии, добавить остальные продукты и немного воды, тушить до готовности.","equipment":["stove"],"minutes":25},
  {"id":"dish-45","slot":"main","items":{"lentils":100,"tomato":150,"onion":50,"oil":10},"title":{"ru":"Чечевица в томатном соусе","en":"Tomato lentil stew","lv":"Lēcas tomātu mērcē"},"steps":"Нарезать ингредиенты, обжарить лук при наличии, добавить остальные продукты и немного воды, тушить до готовности.","equipment":["stove"],"minutes":25},
  {"id":"dish-46","slot":"main","items":{"beans":220,"tomato":150,"onion":50,"oil":10},"title":{"ru":"Фасоль в томатном соусе","en":"Tomato bean stew","lv":"Pupiņas tomātu mērcē"},"steps":"Нарезать ингредиенты, обжарить лук при наличии, добавить остальные продукты и немного воды, тушить до готовности.","equipment":["stove"],"minutes":20},
  {"id":"dish-47","slot":"main","items":{"egg":120,"tomato":200,"onion":50,"oil":10,"bread":80},"title":{"ru":"Шакшука","en":"Shakshuka","lv":"Šakšuka ar maizi"},"steps":"Потушить лук и томаты, сделать углубления, добавить яйца и готовить под крышкой до схватывания. Подать с хлебом.","equipment":["stove"],"minutes":20},
  {"id":"dish-48","slot":"main","items":{"cabbage":200,"carrot":100,"apple":80,"oil":10},"title":{"ru":"Салат из капусты и моркови","en":"Cabbage carrot salad","lv":"Kāpostu un burkānu salāti"},"steps":"Промыть и нарезать овощи, добавить остальные готовые ингредиенты и перемешать с маслом.","equipment":[],"minutes":10},
  {"id":"dish-49","slot":"main","items":{"beans":180,"tomato":150,"onion":30,"oil":10},"title":{"ru":"Салат с фасолью","en":"Bean salad","lv":"Pupiņu salāti"},"steps":"Промыть и нарезать овощи, добавить остальные готовые ингредиенты и перемешать с маслом.","equipment":[],"minutes":10},
  {"id":"dish-50","slot":"main","items":{"egg":120,"potato":200,"yogurt":50,"onion":20},"title":{"ru":"Салат с яйцом и картофелем","en":"Egg potato salad","lv":"Kartupeļu un olu salāti"},"steps":"Отварить яйца и картофель, остудить, нарезать и смешать с йогуртом и луком.","equipment":["stove"],"minutes":30},
  {"id":"dish-51","slot":"main","items":{"rice":70,"tomato":200,"carrot":80,"onion":40,"oil":5},"title":{"ru":"Рисовый суп с томатами","en":"Tomato rice soup","lv":"Tomātu zupa ar rīsiem"},"steps":"Нарезать овощи, залить водой и варить с остальными ингредиентами до мягкости. Мясо и рыбу довести до полной готовности.","equipment":["stove"],"minutes":30},
  {"id":"dish-52","slot":"main","items":{"potato":200,"cabbage":150,"carrot":80,"tomato":100,"onion":40,"oil":10},"title":{"ru":"Овощное рагу","en":"Vegetable stew","lv":"Dārzeņu sautējums"},"steps":"Нарезать ингредиенты, обжарить лук при наличии, добавить остальные продукты и немного воды, тушить до готовности.","equipment":["stove"],"minutes":35},
  {"id":"cold-apple","slot":"breakfast","items":{"apple":180,"banana":180},"title":{"ru":"Яблоко с бананом","en":"Apple and banana bowl","lv":"Ābolu un banānu salāti"},"equipment":[],"steps":"Нарезать фрукты и перемешать.","minutes":5},
  {"id":"cold-beans","slot":"main","items":{"beans":220,"carrot":100,"oil":10},"title":{"ru":"Салат из фасоли и моркови","en":"Bean and carrot salad","lv":"Pupiņu un burkānu salāti"},"equipment":[],"steps":"Промыть готовую консервированную фасоль, натереть морковь, смешать с маслом.","minutes":10},
  {"id":"micro-oats","slot":"breakfast","items":{"oats":80,"banana":120},"title":{"ru":"Овсянка с бананом","en":"Microwave banana oats","lv":"Banānu putra mikroviļņu krāsnī"},"equipment":["microwave"],"steps":"Добавить 200 мл воды к овсянке в глубокой миске, готовить в микроволновке до мягкости, перемешать с бананом.","minutes":8},
  {"id":"micro-potato","slot":"main","items":{"potato":300,"beans":180,"oil":10},"title":{"ru":"Картофель с фасолью","en":"Microwave potato with beans","lv":"Kartupeļi ar pupiņām mikroviļņu krāsnī"},"equipment":["microwave"],"steps":"Проколоть картофель, готовить в микроволновке до мягкости, разрезать и добавить промытую готовую консервированную фасоль и масло.","minutes":12},
  {"id":"oven-potato","slot":"main","items":{"potato":300,"carrot":150,"oil":15},"title":{"ru":"Запечённый картофель с морковью","en":"Roasted potatoes and carrots","lv":"Cepti kartupeļi un burkāni"},"equipment":["oven"],"steps":"Нарезать овощи, смешать с маслом и запекать при 200 °C до мягкости.","minutes":40},
  {"id":"oven-oats","slot":"breakfast","items":{"oats":80,"apple":150},"title":{"ru":"Запечённая овсянка с яблоком","en":"Baked apple oats","lv":"Ceptas auzu pārslas ar ābolu"},"equipment":["oven"],"steps":"Смешать овсянку с яблоком и 180 мл воды, запекать при 180 °C до мягкости.","minutes":30},
  {"id":"cold-yogurt","slot":"breakfast","items":{"yogurt":200,"apple":150},"title":{"ru":"Йогурт с яблоком","en":"Apple yogurt","lv":"Jogurts ar ābolu"},"equipment":[],"steps":"Нарезать яблоко и смешать с йогуртом.","minutes":5},
  {"id":"cold-bread","slot":"breakfast","items":{"bread":100,"tomato":150,"oil":10},"title":{"ru":"Хлеб с томатами","en":"Tomato bread","lv":"Maize ar tomātiem"},"equipment":[],"steps":"Нарезать томаты, выложить на хлеб, добавить масло.","minutes":5},
  {"id":"cold-peas","slot":"main","items":{"peas":180,"cabbage":150,"oil":10},"title":{"ru":"Салат с горошком и капустой","en":"Pea cabbage salad","lv":"Zirnīšu un kāpostu salāti"},"equipment":[],"steps":"Смешать готовый консервированный горошек с нарезанной капустой и маслом.","minutes":10},
  {"id":"cold-tomato","slot":"main","items":{"tomato":200,"beans":200,"oil":10},"title":{"ru":"Салат из томатов и фасоли","en":"Tomato bean salad","lv":"Tomātu un pupiņu salāti"},"equipment":[],"steps":"Смешать томаты с промытой консервированной фасолью и маслом.","minutes":5},
  {"id":"micro-rice","slot":"main","items":{"rice":90,"peas":150,"oil":10},"title":{"ru":"Рис с горошком","en":"Microwave rice with peas","lv":"Rīsi ar zirnīšiem mikroviļņu krāsnī"},"equipment":["microwave"],"steps":"Приготовить рис с водой в подходящей посуде по инструкции упаковки, добавить готовый горошек.","minutes":20},
  {"id":"oven-rice","slot":"breakfast","items":{"rice":70,"apple":150},"title":{"ru":"Рисовая запеканка с яблоком","en":"Baked apple rice","lv":"Rīsu sacepums ar āboliem"},"equipment":["oven"],"steps":"Запекать рис с яблоком и водой под крышкой до мягкости.","minutes":45},
  {"id":"dish-65","slot":"breakfast","items":{"bread":80,"egg":120,"tomato":100},"title":{"ru":"Ржаной хлеб с яйцом и томатом","en":"Egg and tomato rye toast","lv":"Rudzu maize ar olu un tomātu"},"equipment":["stove"],"steps":"Отварить яйца 10 минут, очистить, нарезать и выложить на хлеб с томатом.","minutes":15},
  {"id":"dish-66","slot":"breakfast","items":{"oats":60,"yogurt":180,"banana":100},"title":{"ru":"Овсянка с йогуртом и бананом","en":"Banana overnight oats","lv":"Auzu pārslas ar banānu un jogurtu"},"equipment":[],"steps":"Смешать хлопья с йогуртом, оставить в холодильнике на ночь, утром добавить банан.","minutes":10},
  {"id":"dish-67","slot":"breakfast","items":{"oats":60,"apple":120,"egg":60,"oil":8},"title":{"ru":"Яблочные овсяные оладьи","en":"Apple oat fritters","lv":"Ābolu un auzu pankūkas"},"equipment":["stove"],"steps":"Натереть яблоко, смешать с яйцом и хлопьями, оставить на 10 минут, жарить небольшие оладьи по 3 минуты с каждой стороны до готовности.","minutes":25},
  {"id":"dish-68","slot":"breakfast","items":{"egg":120,"peas":80,"milk":40,"oil":5},"title":{"ru":"Омлет с горошком","en":"Pea omelette","lv":"Omlete ar zirņiem"},"equipment":["stove"],"steps":"Прогреть готовый горошек в масле, залить взбитыми яйцами с молоком, готовить под крышкой до полного схватывания.","minutes":12},
  {"id":"dish-69","slot":"breakfast","items":{"bread":80,"apple":120,"egg":60,"milk":40,"oil":8},"title":{"ru":"Горячие яблочные гренки","en":"Apple French toast","lv":"Ābolu grauzdiņi"},"equipment":["stove"],"steps":"Обмакнуть хлеб в яйцо с молоком, обжарить с обеих сторон до готовности; отдельно потушить яблоко 5 минут и выложить сверху.","minutes":15},
  {"id":"dish-70","slot":"breakfast","items":{"banana":120,"oats":70,"milk":150},"title":{"ru":"Запечённый банан с овсянкой","en":"Baked banana oats","lv":"Ceptas auzu pārslas ar banānu"},"equipment":["oven"],"steps":"Размять банан, смешать с молоком и хлопьями, запекать в форме при 180 °C около 25 минут.","minutes":30},
  {"id":"dish-71","slot":"breakfast","items":{"bread":100,"beans":120,"oil":8,"tomato":80},"title":{"ru":"Тост с фасолевой пастой","en":"Bean spread toast","lv":"Maize ar pupiņu smēriņu"},"equipment":[],"steps":"Размять промытую консервированную фасоль с маслом, намазать на хлеб и добавить томат.","minutes":8},
  {"id":"dish-72","slot":"breakfast","items":{"rice":70,"banana":120,"milk":220,"egg":60},"title":{"ru":"Рисовая запеканка с бананом","en":"Banana rice bake","lv":"Rīsu sacepums ar banānu"},"equipment":["oven"],"steps":"Рис запекать с молоком под крышкой при 180 °C до мягкости, вмешать банан и яйцо, запекать без крышки до схватывания.","minutes":55},
  {"id":"dish-73","slot":"breakfast","items":{"oats":65,"carrot":60,"apple":100,"milk":200},"title":{"ru":"Морковно-яблочная овсянка","en":"Carrot apple oatmeal","lv":"Auzu putra ar burkānu un ābolu"},"equipment":["stove"],"steps":"Натереть морковь, варить с молоком и хлопьями 8–10 минут, добавить тёртое яблоко.","minutes":15},
  {"id":"dish-74","slot":"breakfast","items":{"egg":120,"bread":90,"yogurt":40,"onion":10},"title":{"ru":"Яичный салат на хлебе","en":"Egg salad sandwich","lv":"Maize ar olu salātiem"},"equipment":["stove"],"steps":"Отварить яйца 10 минут, остудить, измельчить с луком и йогуртом, выложить на хлеб.","minutes":15},
  {"id":"dish-75","slot":"main","items":{"chicken":160,"cabbage":220,"carrot":80,"oil":10},"title":{"ru":"Запечённая курица с капустой","en":"Roast chicken and cabbage","lv":"Cepta vista ar kāpostiem"},"equipment":["oven"],"steps":"Нарезать овощи, смешать с маслом, сверху положить курицу; запекать при 200 °C до мягкости овощей и 74 °C внутри курицы.","minutes":50},
  {"id":"dish-76","slot":"main","items":{"fish":160,"carrot":150,"potato":200,"oil":10},"title":{"ru":"Рыба с морковью в духовке","en":"Oven fish with carrots","lv":"Cepta zivs ar burkāniem"},"equipment":["oven"],"steps":"Картофель и морковь запекать при 200 °C 25 минут, добавить рыбу и готовить до 63 °C внутри.","minutes":45},
  {"id":"dish-77","slot":"main","items":{"potato":250,"egg":120,"milk":80,"oil":8},"title":{"ru":"Картофельная запеканка с яйцом","en":"Potato egg casserole","lv":"Kartupeļu un olu sacepums"},"equipment":["oven"],"steps":"Тонко нарезать картофель, запекать с маслом под крышкой до мягкости, залить яйцами с молоком и запекать до схватывания.","minutes":50},
  {"id":"dish-78","slot":"main","items":{"cabbage":220,"egg":120,"oats":40,"oil":12},"title":{"ru":"Капустные оладьи","en":"Cabbage fritters","lv":"Kāpostu pankūkas"},"equipment":["stove"],"steps":"Мелко нашинковать капусту, смешать с яйцами и хлопьями, оставить на 10 минут, жарить тонкие оладьи до готовности.","minutes":25},
  {"id":"dish-79","slot":"main","items":{"lentils":100,"oats":40,"onion":40,"oil":12},"title":{"ru":"Чечевичные котлеты","en":"Lentil patties","lv":"Lēcu kotletes"},"equipment":["stove"],"steps":"Отварить чечевицу до мягкости, слить воду, размять с луком и хлопьями, сформировать котлеты и обжарить.","minutes":35},
  {"id":"dish-80","slot":"main","items":{"beans":200,"oats":45,"onion":40,"oil":12},"title":{"ru":"Фасолевые котлеты","en":"Bean patties","lv":"Pupiņu kotletes"},"equipment":["stove"],"steps":"Размять промытую консервированную фасоль, добавить лук и хлопья, сформировать котлеты, обжарить до румяной корочки.","minutes":20},
  {"id":"dish-81","slot":"main","items":{"buckwheat":75,"lentils":65,"onion":40,"carrot":80,"oil":10},"title":{"ru":"Гречка с чечевицей","en":"Buckwheat and lentils","lv":"Griķi ar lēcām"},"equipment":["stove"],"steps":"Отдельно отварить гречку и чечевицу по инструкции, обжарить лук и морковь, соединить и прогреть.","minutes":30},
  {"id":"dish-82","slot":"main","items":{"chicken":130,"pasta":60,"carrot":80,"onion":40},"title":{"ru":"Куриный суп с макаронами","en":"Chicken noodle soup","lv":"Vistas zupa ar makaroniem"},"equipment":["stove"],"steps":"Варить курицу с луком и морковью до 74 °C внутри, добавить макароны и варить по инструкции.","minutes":35},
  {"id":"dish-83","slot":"main","items":{"potato":250,"carrot":80,"milk":150,"onion":40},"title":{"ru":"Картофельный суп с молоком","en":"Creamy potato soup","lv":"Kartupeļu zupa ar pienu"},"equipment":["stove"],"steps":"Отварить нарезанные овощи в небольшом количестве воды, размять, добавить молоко и прогреть.","minutes":30},
  {"id":"dish-84","slot":"main","items":{"carrot":200,"lentils":80,"onion":40,"oil":8},"title":{"ru":"Морковно-чечевичный суп-пюре","en":"Carrot lentil soup","lv":"Burkānu un lēcu biezzupa"},"equipment":["stove"],"steps":"Потушить лук в масле, добавить морковь, чечевицу и воду, варить до мягкости, размять.","minutes":30},
  {"id":"dish-85","slot":"main","items":{"rice":80,"fish":150,"milk":100,"egg":60},"title":{"ru":"Рисовая запеканка с рыбой","en":"Fish rice casserole","lv":"Rīsu un zivju sacepums"},"equipment":["oven"],"steps":"Запечь рис с водой под крышкой до мягкости, добавить кусочки рыбы и смесь яйца с молоком, запекать до готовности яйца и рыбы (63 °C).","minutes":55},
  {"id":"dish-86","slot":"main","items":{"pasta":90,"peas":120,"egg":120,"oil":8},"title":{"ru":"Паста с горошком и яйцом","en":"Pea and egg pasta","lv":"Makaroni ar zirņiem un olu"},"equipment":["stove"],"steps":"Отварить макароны, отдельно приготовить яйца до схватывания, добавить горошек и макароны, перемешать.","minutes":20},
  {"id":"dish-87","slot":"main","items":{"pasta":90,"cabbage":200,"onion":50,"oil":10},"title":{"ru":"Макароны с тушёной капустой","en":"Cabbage pasta","lv":"Makaroni ar sautētiem kāpostiem"},"equipment":["stove"],"steps":"Отварить макароны, потушить нашинкованную капусту с луком и маслом до мягкости, соединить.","minutes":30},
  {"id":"dish-88","slot":"main","items":{"potato":250,"beans":160,"tomato":150,"onion":40,"oil":10},"title":{"ru":"Картофель с фасолью в томате","en":"Tomato bean potatoes","lv":"Kartupeļi ar pupiņām tomātu mērcē"},"equipment":["stove"],"steps":"Отварить картофель, потушить лук и томаты 10 минут, добавить промытую фасоль и картофель, прогреть.","minutes":30},
  {"id":"dish-89","slot":"main","items":{"rice":70,"cabbage":180,"lentils":60,"oil":10},"title":{"ru":"Рис с капустой и чечевицей","en":"Cabbage lentil rice","lv":"Rīsi ar kāpostiem un lēcām"},"equipment":["stove"],"steps":"Отварить рис и чечевицу отдельно, потушить капусту с маслом и водой, соединить.","minutes":35},
  {"id":"dish-90","slot":"main","items":{"chicken":160,"oats":40,"egg":60,"onion":30,"oil":10},"title":{"ru":"Куриные котлеты с овсянкой","en":"Chicken oat patties","lv":"Vistas un auzu kotletes"},"equipment":["stove"],"steps":"Мелко порубить курицу, смешать с яйцом, луком и хлопьями, сформировать котлеты и жарить до 74 °C внутри.","minutes":30},
  {"id":"dish-91","slot":"main","items":{"fish":150,"potato":180,"egg":60,"oil":12},"title":{"ru":"Рыбные котлеты с картофелем","en":"Fish potato cakes","lv":"Zivju un kartupeļu kotletes"},"equipment":["stove"],"steps":"Отварить картофель и рыбу до готовности, размять, смешать с яйцом, сформировать котлеты и обжарить до схватывания яйца.","minutes":40},
  {"id":"dish-92","slot":"main","items":{"peas":250,"potato":150,"onion":50,"oil":10},"title":{"ru":"Гороховое пюре с луком","en":"Pea mash with onions","lv":"Zirņu biezenis ar sīpoliem"},"equipment":["stove"],"steps":"Отварить картофель, добавить готовый горошек, прогреть и размять; подать с обжаренным луком.","minutes":25},
  {"id":"dish-93","slot":"main","items":{"buckwheat":80,"beans":150,"tomato":100,"oil":10},"title":{"ru":"Тёплый салат из гречки и фасоли","en":"Warm buckwheat bean salad","lv":"Silti griķu un pupiņu salāti"},"equipment":["stove"],"steps":"Отварить гречку, добавить промытую фасоль, нарезанный томат и масло, перемешать.","minutes":25},
  {"id":"dish-94","slot":"main","items":{"apple":120,"peas":180,"carrot":80,"yogurt":80},"title":{"ru":"Салат из яблока и горошка","en":"Apple pea salad","lv":"Ābolu un zirņu salāti"},"equipment":[],"steps":"Натереть морковь, нарезать яблоко, добавить готовый горошек и йогурт.","minutes":10},
  {"id":"dish-95","slot":"main","items":{"tomato":250,"yogurt":180,"bread":80,"onion":15},"title":{"ru":"Холодный томатный суп с йогуртом","en":"Cold tomato yogurt soup","lv":"Aukstā tomātu un jogurta zupa"},"equipment":[],"steps":"Мелко нарезать томаты и лук, смешать с йогуртом и небольшим количеством холодной воды, подать с хлебом.","minutes":10},
  {"id":"dish-96","slot":"main","items":{"beans":200,"apple":100,"cabbage":100,"oil":10},"title":{"ru":"Салат из фасоли с яблоком","en":"Bean apple salad","lv":"Pupiņu un ābolu salāti"},"equipment":[],"steps":"Промыть фасоль, нашинковать капусту, нарезать яблоко и перемешать с маслом.","minutes":10},
  {"id":"dish-97","slot":"main","items":{"potato":250,"egg":120,"oil":8},"title":{"ru":"Картофель с яйцом в микроволновке","en":"Microwave potato and egg bowl","lv":"Kartupeļi ar olu mikroviļņu krāsnī"},"equipment":["microwave"],"steps":"Нарезать картофель кубиками, готовить с водой под неплотной крышкой до мягкости. Слить воду, добавить взбитые яйца и масло, готовить короткими интервалами, перемешивая, до полного схватывания.","minutes":15},
  {"id":"dish-98","slot":"main","items":{"lentils":100,"carrot":120,"oil":10},"title":{"ru":"Чечевица с морковью в микроволновке","en":"Microwave lentils and carrots","lv":"Lēcas ar burkāniem mikroviļņu krāsnī"},"equipment":["microwave"],"steps":"Промыть красную чечевицу, добавить мелко нарезанную морковь и воду в глубокую подходящую посуду, готовить под неплотной крышкой до мягкости, доливая воду при необходимости.","minutes":20},
  {"id":"dish-99","slot":"main","items":{"cabbage":250,"beans":180,"oil":12,"onion":40},"title":{"ru":"Запечённая капуста с фасолью","en":"Roasted cabbage and beans","lv":"Cepti kāposti ar pupiņām"},"equipment":["oven"],"steps":"Нарезать капусту и лук, смешать с маслом, запекать при 200 °C до мягкости, добавить готовую фасоль на последние 10 минут.","minutes":40},
  {"id":"dish-100","slot":"main","items":{"buckwheat":80,"carrot":100,"cabbage":150,"oil":10},"title":{"ru":"Овощная запеканка с гречкой","en":"Buckwheat vegetable bake","lv":"Griķu un dārzeņu sacepums"},"equipment":["oven"],"steps":"Промыть гречку, смешать с нарезанными овощами и водой по инструкции крупы, запекать под крышкой при 190 °C до мягкости.","minutes":40}
];
export const catalog = dishes.map((recipe, image) => {
  const keys = Object.keys(recipe.items);
  const animal = keys.some(k => ['chicken','fish'].includes(k));
  const vegan = !animal && !keys.some(k => ['egg','milk','yogurt'].includes(k));
  return {
    ...recipe, image,
    allergens: [...new Set(keys.flatMap(k => allergens[k] || []))],
    tags: animal ? [] : vegan ? ['vegan','vegetarian'] : ['vegetarian']
  };
});
export const byId = new Map(catalog.map(r => [r.id, r]));
