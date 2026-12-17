'use strict';
// Ability names and types from Valve hero data. Comments on the format are editorial.
const banRoster = {
  "pugna": {
    "name": "Pugna",
    "color": "#9aea46",
    "tag": "Осадный урон",
    "reason": "Nether Blast задевает и крипов, и башню одним взрывом. Пока соперники добивают волну под своей Tier-1, Pugna уже наносит ей урон. В этом формате ему даже не нужно выиграть драку, чтобы закончить матч.",
    "skills": [
      {
        "icon": "pugna_nether_blast",
        "title": "Nether Blast",
        "type": "",
        "text": "После короткой задержки взрыв наносит урон врагам и постройкам в области."
      },
      {
        "icon": "pugna_decrepify",
        "title": "Decrepify",
        "type": "",
        "text": "Цель нельзя атаковать, и сама она не атакует. Враг получает больше магического урона, а союзник — больше лечения."
      },
      {
        "icon": "pugna_nether_ward",
        "title": "Nether Ward",
        "type": "",
        "text": "Тотем бьёт врагов за применение способностей. Чем больше маны потрачено, тем сильнее удар."
      },
      {
        "icon": "pugna_life_drain",
        "title": "Life Drain",
        "type": "Ультимейт",
        "text": "Вытягивает здоровье из врага или передаёт собственное здоровье союзнику. Эффект можно прервать."
      },
      {
        "icon": "pugna_oblivion_savant",
        "title": "Oblivion Savant",
        "type": "Врождённая",
        "text": "Позволяет применять предметы и способности, не прерывая Life Drain."
      }
    ]
  },
  "broodmother": {
    "name": "Broodmother",
    "color": "#ed7353",
    "tag": "Контроль линии",
    "reason": "Паутиной можно покрыть весь участок между башнями. Когда из крипов вылупятся паучки, соперникам без урона по площади придётся выбирать, кого бить. Пока они разбираются с паучками, под ударом остаётся Tier-1.",
    "skills": [
      {
        "icon": "broodmother_insatiable_hunger",
        "title": "Insatiable Hunger",
        "type": "",
        "text": "Усиливает атаки героини и её паучков и даёт им вампиризм."
      },
      {
        "icon": "broodmother_spin_web",
        "title": "Spin Web",
        "type": "",
        "text": "В паутине героиня быстрее движется, поворачивается и проходит сквозь препятствия."
      },
      {
        "icon": "broodmother_incapacitating_bite",
        "title": "Incapacitating Bite",
        "type": "",
        "text": "Укусы замедляют врага, заставляют его промахиваться и получать больше урона от атак."
      },
      {
        "icon": "broodmother_spawn_spiderlings",
        "title": "Spawn Spiderlings",
        "type": "Ультимейт",
        "text": "Наносит урон и замедляет цель. Если та вовремя погибнет, из неё появятся паучки."
      },
      {
        "icon": "broodmother_spiders_milk",
        "title": "Spider’s Milk",
        "type": "Врождённая",
        "text": "Убийства героини и её существ постепенно лечат их рядом с погибшей целью."
      },
      {
        "icon": "broodmother_sticky_snare",
        "title": "Spinner’s Snare",
        "type": "Aghanim’s Scepter",
        "text": "Создаёт невидимую растяжку в паутине. Задетый герой застревает в корнях и получает урон."
      }
    ]
  },
  "lone_druid": {
    "name": "Lone Druid",
    "color": "#eabe75",
    "tag": "Преимущество в осаде",
    "reason": "Медведь бьёт башню, пока друид и его напарник держат защитников на расстоянии. Попытку прогнать медведя можно сорвать рыком. Даже короткая потеря позиции опасна, ведь за первой башней матч уже не продолжится.",
    "skills": [
      {
        "icon": "lone_druid_entangle",
        "title": "Entangle",
        "type": "",
        "text": "Накапливает метки, которые опутывают врага корнями и наносят урон. Крипов опутывает сразу."
      },
      {
        "icon": "lone_druid_spirit_link",
        "title": "Spirit Link",
        "type": "",
        "text": "Ускоряет друида и медведя. Когда один из них атакует, второй восстанавливает здоровье."
      },
      {
        "icon": "lone_druid_savage_roar",
        "title": "Savage Roar",
        "type": "",
        "text": "Друид и медведь рычат, заставляя ближайших врагов бежать к своей базе."
      },
      {
        "icon": "lone_druid_true_form",
        "title": "True Form",
        "type": "Ультимейт",
        "text": "Друид принимает облик медведя, переходит в ближний бой и получает больше здоровья, брони и урона."
      },
      {
        "icon": "lone_druid_spirit_bear",
        "title": "Summon Spirit Bear",
        "type": "Врождённая",
        "text": "Призывает управляемого медведя с собственными предметами и бонусом к урону по постройкам."
      }
    ]
  },
  "leshrac": {
    "name": "Leshrac",
    "color": "#8edafa",
    "tag": "Быстрый снос башни",
    "reason": "Взрывы Diabolic Edict распределяются между целями. Если напарник уберёт волну крипов, а защитники отступят, почти весь урон придётся по Tier-1. Одного удачного захода может хватить для победы.",
    "skills": [
      {
        "icon": "leshrac_split_earth",
        "title": "Split Earth",
        "type": "",
        "text": "Раскалывает землю в выбранной точке, нанося урон и оглушая врагов."
      },
      {
        "icon": "leshrac_diabolic_edict",
        "title": "Diabolic Edict",
        "type": "",
        "text": "Взрывы вокруг героя наносят чистый урон врагам и постройкам. Чем меньше целей, тем больше урона каждой."
      },
      {
        "icon": "leshrac_lightning_storm",
        "title": "Lightning Storm",
        "type": "",
        "text": "Молния перескакивает с цели на соседних врагов и замедляет их."
      },
      {
        "icon": "leshrac_pulse_nova",
        "title": "Pulse Nova",
        "type": "Ультимейт",
        "text": "Пока способность включена, расходует ману и раз в секунду наносит урон врагам рядом."
      },
      {
        "icon": "innate",
        "title": "Defilement",
        "type": "Врождённая",
        "text": "Увеличивает радиус действия заклинаний с ростом интеллекта."
      },
      {
        "icon": "leshrac_greater_lightning_storm",
        "title": "Nihilism",
        "type": "Aghanim’s Scepter",
        "text": "Мешает врагам рядом атаковать. Постоянно развеивает эффекты на них и на самом герое."
      }
    ]
  },
  "furion": {
    "name": "Nature’s Prophet",
    "color": "#8fdf95",
    "tag": "Давление энтами",
    "reason": "Энты добавляют несколько атак к каждому заходу под башню. Если защитник выходит к ним, Sprout может отрезать его от напарника. Второму игроку приходится спасать союзника, пока энты бьют Tier-1.",
    "skills": [
      {
        "icon": "furion_sprout",
        "title": "Sprout",
        "type": "",
        "text": "Окружает цель деревьями, наносит урон и даёт обзор вокруг неё."
      },
      {
        "icon": "furion_teleportation",
        "title": "Teleportation",
        "type": "",
        "text": "Переносит героя в выбранную точку. Правило игры только на миду остаётся в силе."
      },
      {
        "icon": "furion_force_of_nature",
        "title": "Nature’s Call",
        "type": "",
        "text": "Превращает деревья в подконтрольных энтов."
      },
      {
        "icon": "furion_wrath_of_nature",
        "title": "Wrath of Nature",
        "type": "Ультимейт",
        "text": "Энергия скачет по видимым врагам и с каждым скачком наносит всё больше урона до предела."
      },
      {
        "icon": "furion_spirit_of_the_forest",
        "title": "Spirit of the Forest",
        "type": "Врождённая",
        "text": "Деревья и энты возле цели усиливают атаки героя и его энтов."
      },
      {
        "icon": "furion_curse_of_the_forest",
        "title": "Curse of the Oldgrowth",
        "type": "Aghanim’s Shard",
        "text": "Атаки героя и энтов замедляют цель и наносят периодический урон. Эффекты разных атакующих складываются."
      }
    ]
  },
  "undying": {
    "name": "Undying",
    "color": "#82c49d",
    "tag": "Затяжные драки",
    "reason": "На узком миду Decay может украсть силу у обоих противников сразу. Если поставить надгробие у волны, двум защитникам придётся тратить атаки на него или отступать от крипов. Оба варианта дают паре Undying преимущество в драке.",
    "skills": [
      {
        "icon": "undying_decay",
        "title": "Decay",
        "type": "",
        "text": "Наносит урон по области и временно крадёт силу у задетых героев."
      },
      {
        "icon": "undying_soul_rip",
        "title": "Soul Rip",
        "type": "",
        "text": "Лечит союзника или надгробие либо ранит врага. Сила эффекта зависит от числа существ вокруг."
      },
      {
        "icon": "undying_tombstone",
        "title": "Tombstone",
        "type": "",
        "text": "Надгробие вызывает зомби возле врагов. Их атаки замедляют, а раненых они преследуют быстрее."
      },
      {
        "icon": "undying_flesh_golem",
        "title": "Flesh Golem",
        "type": "Ультимейт",
        "text": "Добавляет силу и скорость. Атаки замедляют, усиливают входящий по цели урон и призывают зомби."
      },
      {
        "icon": "undying_ceaseless_dirge",
        "title": "Ceaseless Dirge",
        "type": "Врождённая",
        "text": "Если способность готова, герой после смерти сразу возрождается у фонтана."
      },
      {
        "icon": "undying_bite",
        "title": "Zombie Bite",
        "type": "Aghanim’s Shard",
        "text": "Кусает цель и лечит героя. Укушенный герой временно превращается в зомби и не может применять заклинания."
      }
    ]
  },
  "venomancer": {
    "name": "Venomancer",
    "color": "#dbd74b",
    "tag": "Вытеснение с мида",
    "reason": "Ядовитые тотемы перекрывают подходы к крипам. Из-за запрета леса и боковых линий у вытесненной пары нет другого места для фарма. Если башня устоит, потерянные добивания всё равно могут решить матч по Net Worth.",
    "skills": [
      {
        "icon": "venomancer_venomous_gale",
        "title": "Venomous Gale",
        "type": "",
        "text": "Отравляет врагов на пути снаряда, замедляет их и наносит урон со временем."
      },
      {
        "icon": "venomancer_snakebite",
        "title": "Snakebite",
        "type": "",
        "text": "Отравляет цель. Когда та атакует, она снова получает начальный магический урон."
      },
      {
        "icon": "venomancer_plague_ward",
        "title": "Plague Ward",
        "type": "",
        "text": "Ставит невосприимчивый к магии тотем, который отравляет врагов и атакует постройки."
      },
      {
        "icon": "venomancer_noxious_plague",
        "title": "Noxious Plague",
        "type": "Ультимейт",
        "text": "Заражает врага и наносит урон от его максимального здоровья. По окончании зараза переходит на соседние цели."
      },
      {
        "icon": "venomancer_poison_sting",
        "title": "Poison Sting",
        "type": "Врождённая",
        "text": "Обычные атаки замедляют врага и наносят периодический урон."
      }
    ]
  },
  "viper": {
    "name": "Viper",
    "color": "#7ee7a4",
    "tag": "Наказание за добивания",
    "reason": "За попытку добить крипа можно получить сразу несколько зарядов Poison Attack. Отойти под замедлением трудно, а Nethertoxin мешает отвечать атаками. На другой линии вернуть потерянное золото нельзя.",
    "skills": [
      {
        "icon": "viper_poison_attack",
        "title": "Poison Attack",
        "type": "",
        "text": "Яд от атак складывается, замедляет цель, снижает её сопротивление магии и наносит урон со временем."
      },
      {
        "icon": "viper_nethertoxin",
        "title": "Nethertoxin",
        "type": "",
        "text": "Покрывает участок ядом. Враги в нём медленнее атакуют и получают нарастающий урон."
      },
      {
        "icon": "viper_corrosive_skin",
        "title": "Corrosive Skin",
        "type": "",
        "text": "Повышает сопротивление магии и отравляет тех, кто наносит герою урон поблизости."
      },
      {
        "icon": "viper_viper_strike",
        "title": "Viper Strike",
        "type": "Ультимейт",
        "text": "Сильно замедляет врага, наносит периодический урон и отключает пассивные способности."
      },
      {
        "icon": "innate",
        "title": "Predator",
        "type": "Врождённая",
        "text": "Атаки наносят больше физического урона целям с низким запасом здоровья."
      },
      {
        "icon": "viper_nose_dive",
        "title": "Nosedive",
        "type": "Aghanim’s Scepter",
        "text": "Герой пикирует в выбранную точку, оставляя Nethertoxin и отравляя врагов вокруг."
      }
    ]
  },
  "necrolyte": {
    "name": "Necrophos",
    "color": "#8ee29e",
    "tag": "Лечение и добивание",
    "reason": "В тесной драке Death Pulse может одновременно вылечить всю пару и ранить обоих соперников. Если один из них останется с малым запасом здоровья, Reaper’s Scythe поможет забрать фраг. Для победы таких фрагов нужно всего три.",
    "skills": [
      {
        "icon": "necrolyte_death_pulse",
        "title": "Death Pulse",
        "type": "",
        "text": "Волна вокруг героя лечит союзников и наносит урон врагам."
      },
      {
        "icon": "necrolyte_ghost_shroud",
        "title": "Ghost Shroud",
        "type": "",
        "text": "Защищает от физических атак и усиливает восстановление. Герой не может атаковать и уязвимее к магии."
      },
      {
        "icon": "necrolyte_heartstopper_aura",
        "title": "Heartstopper Aura",
        "type": "",
        "text": "Ближайшие враги постепенно теряют долю максимального здоровья."
      },
      {
        "icon": "necrolyte_reapers_scythe",
        "title": "Reaper’s Scythe",
        "type": "Ультимейт",
        "text": "Оглушает и наносит тем больше урона, чем больше здоровья потеряла цель."
      },
      {
        "icon": "necrolyte_sadist",
        "title": "Sadist",
        "type": "Врождённая",
        "text": "После убийств временно ускоряет восстановление здоровья и маны. Эффекты складываются."
      },
      {
        "icon": "necrolyte_death_seeker",
        "title": "Death Seeker",
        "type": "Aghanim’s Shard",
        "text": "Герой летит к цели и по прибытии выпускает Death Pulse."
      }
    ]
  },
  "huskar": {
    "name": "Huskar",
    "color": "#f29765",
    "tag": "Размен здоровьем",
    "reason": "Горящие копья заставляют противника отступить даже после короткой серии атак. Сам Huskar с потерей здоровья быстрее атакует и восстанавливается. Без Bottle и рун сопернику сложнее вернуться к следующей волне на равных.",
    "skills": [
      {
        "icon": "huskar_inner_fire",
        "title": "Inner Fire",
        "type": "",
        "text": "Отталкивает врагов вокруг, наносит им урон и временно запрещает применять способности."
      },
      {
        "icon": "huskar_burning_spear",
        "title": "Burning Spear",
        "type": "",
        "text": "Тратит здоровье на поджигающую атаку. Урон от нескольких копий складывается."
      },
      {
        "icon": "huskar_berserkers_blood",
        "title": "Berserker’s Blood",
        "type": "",
        "text": "При потере здоровья растут скорость атаки, сопротивление магии и восстановление здоровья."
      },
      {
        "icon": "huskar_life_break",
        "title": "Life Break",
        "type": "Ультимейт",
        "text": "Прыгает на врага, жертвуя частью своего здоровья. Цель теряет долю текущего здоровья и замедляется."
      },
      {
        "icon": "innate",
        "title": "Blood Magic",
        "type": "Врождённая",
        "text": "Вместо маны герой тратит здоровье на заклинания."
      }
    ]
  },
  "bane": {
    "name": "Bane",
    "color": "#cd96ff",
    "tag": "Изоляция цели",
    "reason": "Bane усыпляет одного соперника с помощью Nightmare и удерживает второго с помощью Fiend’s Grip. Пока первый спит, некому прервать захват, а напарник Bane может спокойно наносить урон. Так легко отдать один из трёх решающих фрагов.",
    "skills": [
      {
        "icon": "bane_enfeeble",
        "title": "Enfeeble",
        "type": "",
        "text": "Снижает урон от атак и дальность заклинаний врага, постепенно нанося ему урон."
      },
      {
        "icon": "bane_brain_sap",
        "title": "Brain Sap",
        "type": "",
        "text": "Наносит урон врагу и восстанавливает здоровье Bane."
      },
      {
        "icon": "bane_nightmare",
        "title": "Nightmare",
        "type": "",
        "text": "Погружает цель в сон. При атаке сон может перейти на нападающего. Сам Bane может бить спящую цель."
      },
      {
        "icon": "bane_fiends_grip",
        "title": "Fiend’s Grip",
        "type": "Ультимейт",
        "text": "Удерживает врага, нанося периодический урон и вытягивая ману. Заклинание можно прервать."
      },
      {
        "icon": "bane_ichor_of_nyctasha",
        "title": "Ichor of Nyctasha",
        "type": "Врождённая",
        "text": "Погибшие под эффектами Bane или от его руки герои становятся уязвимее к его отрицательным эффектам."
      }
    ]
  },
  "shadow_shaman": {
    "name": "Shadow Shaman",
    "color": "#ffbc65",
    "tag": "Контроль и осада",
    "reason": "Hex и Shackles дают напарнику время добить одного защитника. Пока тот возрождается, змеиные тотемы могут снести Tier-1. Единственному оставшемуся игроку трудно одновременно отбиться от пары и уничтожить тотемы.",
    "skills": [
      {
        "icon": "shadow_shaman_ether_shock",
        "title": "Ether Shock",
        "type": "",
        "text": "Бьёт разрядом сразу нескольких врагов в конусе перед героем."
      },
      {
        "icon": "shadow_shaman_voodoo",
        "title": "Hex",
        "type": "",
        "text": "Превращает врага в зверька, который не может атаковать и применять способности."
      },
      {
        "icon": "shadow_shaman_shackles",
        "title": "Shackles",
        "type": "",
        "text": "Удерживает врага и вытягивает его здоровье. Заклинание можно прервать."
      },
      {
        "icon": "shadow_shaman_mass_serpent_ward",
        "title": "Mass Serpent Ward",
        "type": "Ультимейт",
        "text": "Призывает группу змеиных тотемов, которые атакуют врагов и постройки."
      },
      {
        "icon": "shadow_shaman_fowl_play",
        "title": "Fowl Play",
        "type": "Врождённая",
        "text": "При смертельном уроне оставляет герою единицу здоровья и маскирует его среди куриц-обманок, если способность готова."
      },
      {
        "icon": "shadow_shaman_urnaconda",
        "title": "Urnaconda",
        "type": "Aghanim’s Shard",
        "text": "Бросает горшок со змеёй, нанося урон по области и создавая усиленный змеиный тотем."
      }
    ]
  },
  "batrider": {
    "name": "Batrider",
    "color": "#ff9157",
    "tag": "Вытягивание под башню",
    "reason": "Заряды Sticky Napalm замедляют отступление. Когда соперник выходит добить крипа, Batrider может утащить его лассо под свою Tier-1. Спасать цель придётся одному напарнику, а каждая такая ошибка стоит трети победного счёта.",
    "skills": [
      {
        "icon": "batrider_sticky_napalm",
        "title": "Sticky Napalm",
        "type": "",
        "text": "Покрывает врагов маслом. Заряды замедляют движение и поворот и усиливают урон Batrider."
      },
      {
        "icon": "batrider_flamebreak",
        "title": "Flamebreak",
        "type": "",
        "text": "Взрыв отталкивает врагов, замедляет и поджигает их."
      },
      {
        "icon": "batrider_firefly",
        "title": "Firefly",
        "type": "",
        "text": "Герой летит над препятствиями, ускоряется и оставляет огненный след, наносящий урон."
      },
      {
        "icon": "batrider_flaming_lasso",
        "title": "Flaming Lasso",
        "type": "Ультимейт",
        "text": "Захватывает врага и тащит за собой. Жертва не может двигаться, атаковать или применять заклинания."
      },
      {
        "icon": "innate",
        "title": "Smoldering Resin",
        "type": "Врождённая",
        "text": "Атаки поджигают цель. Она получает периодический урон, зависящий от силы атаки героя."
      }
    ]
  },
  "keeper_of_the_light": {
    "name": "Keeper of the Light",
    "color": "#ffdb83",
    "tag": "Зачистка волн",
    "reason": "Illuminate позволяет убрать пачку издалека и оставить соперников без прикрытия крипов. Пока они ждут следующую волну, Chakra Magic возвращает напарнику ману для новой атаки.",
    "skills": [
      {
        "icon": "keeper_of_the_light_illuminate",
        "title": "Illuminate",
        "type": "",
        "text": "Накапливает свет и выпускает волну урона. Чем дольше зарядка, тем сильнее удар."
      },
      {
        "icon": "keeper_of_the_light_blinding_light",
        "title": "Blinding Light",
        "type": "",
        "text": "Вспышка отталкивает врагов к краю области и заставляет их промахиваться."
      },
      {
        "icon": "keeper_of_the_light_chakra_magic",
        "title": "Chakra Magic",
        "type": "",
        "text": "Восстанавливает ману и сокращает оставшееся время перезарядки обычных способностей."
      },
      {
        "icon": "keeper_of_the_light_radiant_bind",
        "title": "Solar Bind",
        "type": "",
        "text": "Снижает сопротивление магии. Чем дальше уходит цель, тем сильнее замедление."
      },
      {
        "icon": "keeper_of_the_light_will_o_wisp",
        "title": "Will-O-Wisp",
        "type": "Aghanim’s Scepter",
        "text": "Призывает мерцающий огонёк, который периодически притягивает врагов."
      },
      {
        "icon": "keeper_of_the_light_spirit_form",
        "title": "Spirit Form",
        "type": "Ультимейт",
        "text": "Увеличивает дальность заклинаний и скорость. Дух заряжает Illuminate вместо героя, а волна лечит союзников."
      },
      {
        "icon": "innate",
        "title": "Bright Speed",
        "type": "Врождённая",
        "text": "Интеллект даёт скорость передвижения. По пути герой оставляет свет, который ненадолго открывает обзор."
      }
    ]
  },
  "bex": {
    "name": "Bex & Bogg",
    "color": "#b497ff",
    "tag": "Безумие",
    "reason": "На миду напарники часто стоят рядом, чтобы прикрывать друг друга. Когда один из них накапливает Безумие, он начинает бить второго. Если разойтись, обезумевший герой ударит себя.",
    "skills": [
      {
        "icon": "bex_cosmic_horrors",
        "title": "Cosmic Horrors",
        "type": "",
        "text": "Обездвиживает врагов в области, наносит урон и призывает по существу за каждую задетую цель."
      },
      {
        "icon": "bex_eldritch_grasp",
        "title": "Eldritch Grasp",
        "type": "",
        "text": "Щупальца вокруг союзника или здания замедляют врагов и притягивают тех, кто не успел разорвать связь."
      },
      {
        "icon": "bex_shriek",
        "title": "Shriek of Shuggoth",
        "type": "",
        "text": "Крик наносит урон в конусе и накапливает Безумие. Во время ультимейта действует во все стороны."
      },
      {
        "icon": "bex_tendril",
        "title": "Tendril from Beyond",
        "type": "Aghanim’s Scepter",
        "text": "Призывает щупальце, которое бьёт по линии, замедляет и накладывает Безумие."
      },
      {
        "icon": "bex_howling_mass",
        "title": "The Howling Mass",
        "type": "Ультимейт",
        "text": "Герои сливаются в катящийся шар с барьером, преодолевают препятствия и кусают врагов рядом."
      },
      {
        "icon": "bex_engorge",
        "title": "Engorge",
        "type": "",
        "text": "Во время The Howling Mass проглатывает врагов поблизости и выплёвывает их по ходу движения, нанося урон."
      },
      {
        "icon": "innate",
        "title": "Mouth of Madness",
        "type": "Врождённая",
        "text": "Атаки и заклинания накапливают Безумие. При полном запасе жертва атакует ближайшего союзного героя или себя."
      }
    ]
  },
  "dazzle": {
    "name": "Dazzle",
    "color": "#ed95ff",
    "tag": "Спасение от добивания",
    "reason": "В матче до трёх фрагов Shallow Grave может сорвать решающее убийство. Если соперники погонятся за раненым героем через пачку крипов, Shadow Wave вылечит его и ударит преследователей.",
    "skills": [
      {
        "icon": "dazzle_poison_touch",
        "title": "Poison Touch",
        "type": "",
        "text": "Отравляет несколько целей, замедляя их и нанося периодический урон."
      },
      {
        "icon": "dazzle_shallow_grave",
        "title": "Shallow Grave",
        "type": "",
        "text": "Временно защищает союзника от смерти. Чем меньше у него здоровья, тем сильнее лечение."
      },
      {
        "icon": "dazzle_shadow_wave",
        "title": "Shadow Wave",
        "type": "",
        "text": "Волна лечит союзников и наносит урон врагам рядом с каждым из них."
      },
      {
        "icon": "dazzle_through_the_realm",
        "title": "Through the Realm",
        "type": "Aghanim’s Shard",
        "text": "Переносит тело к духу и завершает Nothl Projection."
      },
      {
        "icon": "innate",
        "title": "Weave",
        "type": "Врождённая",
        "text": "Заклинания повышают броню союзников и снижают броню врагов. Эффекты складываются."
      },
      {
        "icon": "dazzle_nothl_projection",
        "title": "Nothl Projection",
        "type": "Ультимейт",
        "text": "Оставляет тело на месте и управляет неуязвимым духом. Дух может атаковать, использовать предметы и применять усиленные заклинания."
      }
    ]
  },
  "death_prophet": {
    "name": "Death Prophet",
    "color": "#79e7c9",
    "tag": "Осада башни",
    "reason": "После Crypt Swarm крипы быстро доходят до вражеской Tier-1. Духи Exorcism бьют башню, а Spirit Siphon лечит Death Prophet, если защитники подходят близко. Одной удачной осады хватит для победы.",
    "skills": [
      {
        "icon": "death_prophet_carrion_swarm",
        "title": "Crypt Swarm",
        "type": "",
        "text": "Посылает вперёд стаю, которая наносит урон всем врагам на пути."
      },
      {
        "icon": "death_prophet_silence",
        "title": "Silence",
        "type": "",
        "text": "Выпускает снаряд, который запрещает врагам в области применять заклинания."
      },
      {
        "icon": "death_prophet_spirit_siphon",
        "title": "Spirit Siphon",
        "type": "",
        "text": "Связывает героя с противником, постепенно отнимая у цели здоровье и исцеляя Death Prophet."
      },
      {
        "icon": "innate",
        "title": "Witchcraft",
        "type": "Врождённая",
        "text": "При атаке дух наносит дополнительный урон и возвращается с лечением. С уровнем растут урон духа и скорость героя."
      },
      {
        "icon": "death_prophet_exorcism",
        "title": "Exorcism",
        "type": "Ультимейт",
        "text": "Выпускает духов, которые атакуют врагов и постройки поблизости. В конце действия лечит героя в зависимости от нанесённого урона."
      }
    ]
  }
};
