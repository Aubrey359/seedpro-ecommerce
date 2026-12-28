import type { ProductText } from './index'

// Product text in Kiswahili, by slug; names stay as printed on the pack.
// Rates and pack sizes must match src/data/products.ts exactly.

const FOLIAR = 'Changanya 40 ml kwa lita 20 za maji (pampu moja ya mgongoni) na unyunyizie majani. Piga +254 719 332 102 kujua wakati bora kwa zao lako.'
const FOLIAR_PACKS = '100 ml, 250 ml, 500 ml na lita 1'
const POWDER_PACKS = 'Pakiti za 250 g, 500 g na 1 kg'

export const products: Record<string, ProductText> = {
  'dap-plus': {
    short: 'Mbolea ya kupandia, 10 hadi 50 kg',
    description:
      'Mbolea ya fosfeti ya kupandia mahindi, viazi na mboga, iliyochanganywa kukuza mizizi haraka katika wiki tatu za kwanza baada ya kuota. Huwekwa kando ya mbegu, si juu yake, ili mche upate fosforasi bila kuungua.',
    details: ['Mifuko ya 10 kg, 25 kg na 50 kg', 'Weka wakati wa kupanda, kwa mstari kando ya mbegu', 'Hufaa mahindi, viazi, jamii ya kabeji na nyanya'],
    materials:
      'Weka kiwango kinachoonyeshwa na kipimo cha udongo kwa mstari 5 cm kando ya mbegu na chini yake kidogo, kisha funika. Usichanganye chembe za mbolea moja kwa moja na mbegu. Hifadhi juu ya mbao, ikiwa imefungwa na kavu.',
  },
  'npk-17-17-17': {
    short: 'NPK yenye uwiano, 25 na 50 kg',
    description:
      'Mchanganyiko wenye uwiano wa virutubisho vitatu kwa mazao yanayohitaji vyote kwa pamoja. Naitrojeni, fosforasi na potasiamu kwa viwango sawa huifanya kuwa mwanzo salama kama huna kipimo cha udongo.',
    details: ['Mifuko ya 25 kg na 50 kg', 'N, P na K kwa uwiano', 'Ya kupandia na mwanzo wa ukuaji wa majani'],
    materials:
      'Mwaga au weka kwa mstari 150 hadi 250 kg kwa hekta wakati wa kupanda, au fuata kiwango cha kipimo chako cha udongo. Changanya kidogo na udongo wa juu na umwagilie maji kama ardhi ni kavu.',
  },
  'npk-22-6-13': {
    short: 'Ya kukuza majani, 25 na 50 kg',
    description:
      'Mchanganyiko wenye naitrojeni nyingi kwa kipindi zao linapojenga majani na shina: nafaka kabla ya kuchipua, mboga za majani, na kahawa na chai changa. Ina fosforasi kidogo kuliko mbolea ya kupandia, na naitrojeni zaidi ambayo mmea unaihitaji.',
    details: ['Mifuko ya 25 kg na 50 kg', 'Naitrojeni nyingi kwa majani na shina', 'Bora kama mbolea ya kwanza ya kukuzia'],
    materials:
      'Weka 100 hadi 200 kg kwa hekta kama mbolea ya kwanza ya kukuzia, kwa mstari au kwa kumwaga kati ya mistari. Usiweke chembe juu ya majani yenye maji, na umwagilie baada ya kuweka.',
  },
  'npk-26-6-6': {
    short: 'Ya kukuzia, naitrojeni nyingi, 50 kg',
    description:
      'Mchanganyiko wenye naitrojeni nyingi zaidi kwenye orodha yetu, kwa malisho, mahindi na nafaka zinazokua kwa kasi na kuanza kupauka. Hufanya kazi haraka, na ni rahisi kuzidisha, kwa hivyo pima badala ya kukisia.',
    details: ['Mfuko wa 50 kg', 'Mchanganyiko wenye naitrojeni nyingi zaidi', 'Kwa mazao yaliyoshika na yanayokua'],
    materials:
      'Weka 100 hadi 150 kg kwa hekta, ukigawa mara mbili kama kiwango ni kikubwa. Usiweke kwenye ardhi iliyojaa maji au ndani ya wiki moja baada ya mvua kubwa, na usiiweke juu ya majani.',
  },
  'siri-planta': {
    short: 'Ya kupandia mazao ya bustani, 50 kg',
    description:
      'Mbolea ya kupandia iliyotengenezwa kwa mazao ya bustani: nyanya, vitunguu, pilipili hoho na mishiri. Huupa mche mwanzo wenye nguvu kitaluni na mwezi wa kwanza shambani.',
    details: ['Mfuko wa 50 kg', 'Ya kupandia na kuhamisha miche ya bustani', 'Husaidia miche kushika vizuri kitaluni'],
    materials:
      'Changanya kwenye udongo wa kitalu 1 kg kwa kila toroli la udongo, au weka kwa mstari 200 kg kwa hekta wakati wa kuhamisha miche. Mwagilia miche vizuri baada ya kupanda.',
  },
  'siri-top': {
    short: 'Mbolea ya kukuzia, 10 hadi 50 kg',
    description:
      'Mbolea ya kukuzia kwa wiki zinazofuata baada ya zao kushika, wakati mizizi iko chini na zao linahitaji naitrojeni kuendelea kukua. Inauzwa kwa 10 kg kwa mashamba madogo na pia mfuko wa 50 kg.',
    details: ['Vipimo vya 10 kg, 25 kg na 50 kg', 'Kwa nafaka, mboga na mazao ya malisho', 'Weka kwenye ardhi kavu, kisha mwagilia'],
    materials:
      'Mwaga sawasawa kati ya mistari 100 hadi 150 kg kwa hekta na umwagilie. Mara ya kwanza wakati wa kuchipua, ya pili shina linaporefuka kwa zao lenye mavuno mengi.',
  },
  'siri-tunda': {
    short: 'Ya matunda na kujaza nafaka',
    description:
      'Mchanganyiko wenye potasiamu nyingi kwa nusu ya pili ya msimu: maua, matunda yakianza na nafaka zikijaa. Ni mbolea inayogeuza mmea wenye afya kuwa mmea uliojaa, kwa nyanya, ndizi na nafaka.',
    details: ['Vipimo vya 10 kg, 25 kg na 50 kg', 'Potasiamu nyingi kwa matunda na nafaka', 'Weka wakati wa maua na tena matunda yakianza'],
    materials:
      'Weka kwa mstari 100 hadi 200 kg kwa hekta wakati wa maua na urudie matunda yakianza. Iweke 10 cm kutoka kwenye shina la mimea michanga na umwagilie baadaye.',
  },
  'calci-topper': {
    short: 'Kalsiamu ya kukuzia, 50 kg',
    description:
      'Mbolea ya kalsiamu ya kukuzia kwa udongo wenye asidi na mazao yanayoonyesha dalili zake: nyanya kuoza kitako, kabeji zenye shimo ndani, mashina dhaifu ya nafaka. Hulisha mmea na kupandisha pH kidogo kwa wakati mmoja.',
    details: ['Mfuko wa 50 kg', 'Kalsiamu yenye uwezo mdogo wa kupunguza asidi', 'Kwa nyanya, jamii ya kabeji na nafaka'],
    materials:
      'Mwaga 200 hadi 300 kg kwa hekta kabla ya kupanda au kati ya mistari mapema msimuni, kisha mwagilia. Usichanganye na mbolea za fosfeti kwa wakati mmoja.',
  },
  'suregrow-standard-20-20-20': {
    short: 'Unga wa kuyeyusha wa matumizi yote',
    description:
      'Unga wa kuyeyushwa kwa maji wa matumizi yote: N, P na K kwa viwango sawa, huyeyuka vizuri kwa mifereji ya matone, pampu za mgongoni na mbolea ya umwagiliaji. Ndio wa kuweka dukani kwa mazao ambayo hujayapima.',
    details: [POWDER_PACKS, 'Huyeyuka wote, hauachi mabaki kwenye mifereji ya matone', 'Kwa umwagiliaji na kunyunyizia majani'],
    materials: 'Yeyusha 2 hadi 3 g kwa lita moja ya maji kwa kunyunyizia majani, au 1 kg kwa lita 1 000 kwa matone. Koroga hadi maji yawe safi kabla ya kunyunyizia, na utumie siku hiyo hiyo.',
  },
  'suregrow-high-nitrogen': {
    short: 'Naitrojeni ya kuyeyusha kwa majani',
    description:
      'Unga wenye naitrojeni nyingi kwa hatua ya kujenga majani, au kulirudishia nguvu zao lililopauka. Huyeyuka safi, kwa hivyo hupita kwenye pampu ya mgongoni au mfereji wa matone bila kuziba.',
    details: [POWDER_PACKS, 'Kwa kukuza majani na kurudisha nguvu', 'Huyeyuka safi kwa umwagiliaji'],
    materials: 'Nyunyizia majani 2 hadi 3 g kwa lita kila siku 10 hadi 14, au 1 kg kwa lita 1 000 kwa matone. Nyunyizia asubuhi mapema au jioni, kamwe si kwenye jua kali.',
  },
  'suregrow-high-calcium': {
    short: 'Kalsiamu ya kuyeyusha kwa matunda magumu',
    description:
      'Kwa mazao yanayopoteza matunda kwa kukosa kalsiamu: nyanya zenye kitako cheusi, pilipili hoho zenye ncha laini, tufaha zinazoharibika ghalani. Kalsiamu husafiri polepole ndani ya mmea, kwa hivyo kidogo mara kwa mara ni bora kuliko kingi mara moja.',
    details: [POWDER_PACKS, 'Huzuia kuoza kitako na kuharibika ghalani', 'Nyunyizia kuanzia wakati wa maua'],
    materials: 'Nyunyizia 2 g kwa lita kila siku 10 kuanzia ua la kwanza hadi matunda yashike, ukilowesha chini ya majani. Usichanganye na bidhaa za fosfeti au salfeti kwenye pampu moja.',
  },
  'suregrow-high-potassium': {
    short: 'Potasiamu ya kuyeyusha kwa matunda na nafaka',
    description: 'Unga wa potasiamu kwa hatua ya mwisho, wakati utamu, ukubwa na uwezo wa kudumu vinaamuliwa. Utumie zao likishashika matunda na uendelee hadi mchumo wa mwisho.',
    details: [POWDER_PACKS, 'Kwa kujaza matunda, utamu na kudumu', 'Hufaa nyanya, ndizi na zabibu'],
    materials: 'Nyunyizia 2 hadi 3 g kwa lita kila siku 10 hadi 14 kuanzia matunda yakishika, au kwa umwagiliaji 1 kg kwa lita 1 000. Acha wiki mbili kabla ya kuvuna mazao ya majani.',
  },
  'suregrow-high-phosphorus': {
    short: 'Fosforasi ya kuyeyusha kwa mizizi na maua',
    description: 'Unga wenye fosforasi nyingi kwa kuotesha mizizi, kuisaidia miche iliyohamishwa na kuanzisha maua. Ndio wa kuchagua zao linaposimama bila kukua baada ya kupandwa.',
    details: [POWDER_PACKS, 'Kwa ukuaji wa mizizi na maua', 'Hufaa baada ya kuhamisha miche'],
    materials: 'Mwagilia 2 g kwa lita mara tu baada ya kuhamisha miche, au nyunyizia majani kila siku 10 wakati wa maua. Usichanganye na bidhaa za kalsiamu.',
  },
  calmagzinc: {
    short: 'Kalsiamu, magnesiamu na zinki',
    description:
      'Mbolea moja ya maji kwa upungufu wa aina tatu unaofanana shambani: majani machanga yaliyopauka, njano kati ya mishipa ya majani, na matunda yanayooza kwenye ncha. Lita moja hutosha pampu 25 za mgongoni.',
    details: [FOLIAR_PACKS, 'Kalsiamu, magnesiamu na zinki ya chelate', 'Kwa mboga, matunda na kahawa'],
    materials: FOLIAR,
  },
  'macro-pro': {
    short: 'Mbolea ya majani yenye uwiano',
    description: 'Lishe yenye uwiano wa virutubisho vikuu kwa zao linalohitaji nguvu ya jumla badala ya kurekebisha tatizo moja. Mbolea ya majani ya kila siku kwa mazao ya bustani, kati ya mbolea za udongoni.',
    details: [FOLIAR_PACKS, 'Naitrojeni, fosforasi na potasiamu kwa uwiano', 'Salama kwa miche iliyohamishwa'],
    materials: FOLIAR,
  },
  magbozinc: {
    short: 'Magnesiamu, boroni na zinki',
    description:
      'Magnesiamu pamoja na boroni na zinki, kwa udhaifu wa katikati ya msimu: majani yenye njano kati ya mishipa, maua yanayoanguka na matunda machache. Ni kawaida kwenye udongo wa kichanga na baada ya mvua kubwa inayoosha virutubisho.',
    details: [FOLIAR_PACKS, 'Hurekebisha upungufu wa magnesiamu, boroni na zinki', 'Kwa nyanya, machungwa na parachichi'],
    materials: FOLIAR,
  },
  maximizer: {
    short: 'Mbolea ya majani yenye virutubisho vingi',
    description: 'Mbolea ya majani yenye nguvu zaidi kwenye orodha: virutubisho vikuu pamoja na madini madogo yote, kwa mazao yenye thamani kubwa yanayomwagiliwa kwa matone na kuchumwa sana. Bei yake kwa lita ni ya juu kuliko nyingine.',
    details: [FOLIAR_PACKS, 'Virutubisho vikuu na madini madogo pamoja', 'Kwa mazao ya bustani yenye thamani kubwa'],
    materials: FOLIAR,
  },
  'starter-plus': {
    short: 'Fosforasi ya kuanzia kwa miche',
    description: 'Mbolea ya kuanzia yenye fosforasi nyingi kwa wiki mche unapoingia shambani. Hupunguza muda wa kusimama baada ya kuhamishwa na kuotesha mizizi mipya.',
    details: [FOLIAR_PACKS, 'Ya kuhamisha miche na kuotesha mizizi mapema', 'Hufaa mboga, tumbaku na maua'],
    materials: FOLIAR,
  },
  'sure-k': {
    short: 'Potasiamu ya maji ya kujaza matunda',
    description: 'Potasiamu ya maji kwa wiki matunda yanapokua na nafaka zinapojaa. Huufanya mmea uendelee kufanya kazi udongo unaposhindwa kutoa potasiamu haraka, na husaidia mavuno kuhifadhika vizuri.',
    details: [FOLIAR_PACKS, 'Mbolea ya majani yenye potasiamu nyingi', 'Weka matunda yakianza na nafaka zikijaa'],
    materials: FOLIAR,
  },
  'vegetative-plus': {
    short: 'Naitrojeni ya majani kwa ukuaji',
    description: 'Mbolea ya majani yenye naitrojeni kwa wiki za kujenga majani, zao linapokua na kuhitaji nyongeza ya haraka kati ya mbolea za udongoni.',
    details: [FOLIAR_PACKS, 'Naitrojeni pamoja na madini madogo', 'Kwa mazao ya majani na mimea michanga'],
    materials: FOLIAR,
  },
  'tuber-master': {
    short: 'Ya majani kwa viazi na mizizi, lita 1',
    description: 'Mbolea ya majani iliyotengenezwa kwa viazi na mazao ya mizizi, kwa hatua ya kunenepa kiazi kinapofanya kazi. Lita moja hutosha pampu 25 za mgongoni.',
    details: ['Chupa ya lita 1', 'Kwa viazi, karoti na biti', 'Weka viazi vikianza kuunda na wakati wa kunenepa'],
    materials: FOLIAR,
  },
  'sure-calcia': {
    short: 'Kalsiamu ya maji kwa matunda magumu',
    description: 'Kalsiamu ya maji ambayo jani linaweza kuinyonya, kwa mazao yanayoendelea kupoteza matunda kwa upungufu wa kalsiamu hata udongo ukiwa na chokaa. Nyunyizia matunda, si majani pekee.',
    details: [FOLIAR_PACKS, 'Kalsiamu ya maji kwa ubora wa matunda', 'Kwa nyanya, pilipili hoho na tufaha'],
    materials: FOLIAR,
  },
  'maziwa-sachet': {
    short: 'Maziwa mbadala ya ndama, pakiti',
    description: 'Maziwa mbadala ya Maziwa kwenye pakiti zilizofungwa, ili mwenye kundi dogo afungue pakiti moja kwa wakati na kuweka nyingine kavu. Yakichanganywa yakiwa vuguvugu, humpitisha ndama hadi kuachishwa bila kutumia maziwa ya kuuza.',
    details: ['Pakiti zilizofungwa za 1 kg na 2 kg', 'Kwa ndama kuanzia wiki moja', 'Huchanganywa na maji safi vuguvugu'],
    materials: 'Changanya kwa kiwango kilicho kwenye pakiti na maji yenye joto la mwili, na ulishe mara mbili kwa siku. Yaanzishe kwa siku tatu pamoja na maziwa, na uoshe ndoo baada ya kila kulisha.',
  },
  'maziwa-bucket': {
    short: 'Maziwa mbadala, ndoo ya 2 hadi 20 kg',
    description: 'Maziwa mbadala yale yale ya Maziwa kwenye ndoo inayofungika tena, kwa wafugaji wenye ndama wengi. Kifuniko huzuia unyevu kati ya malisho, na ndoo hupangika vizuri.',
    details: ['Ndoo za 2 kg, 6 kg, 12 kg na 20 kg', 'Hufungika tena, haiingizi unyevu', 'Kwa ndama wa maziwa na wa nyama'],
    materials: 'Changanya kwa kiwango kilicho kwenye ndoo na maji vuguvugu, na ulishe mara mbili kwa siku. Weka kifuniko kikiwa kimefungwa, hifadhi juu ya sakafu, na umalize ndoo iliyofunguliwa ndani ya wiki nane.',
  },
  'surelick-nyama': {
    short: 'Madini ya kulamba kwa ng’ombe wa nyama',
    description: 'Madini ya kulamba kwa ng’ombe wanaonenepeshwa kwa nyama. Huwafanya maksai waendelee kula nyasi za kiangazi, na ndiyo pakiti inayopakiwa zaidi kwenye lori kuelekea mashambani.',
    details: ['Vipimo vya 1 kg hadi 50 kg', 'Kwa maksai, mitamba na ng’ombe wasiokamwa', 'Walambe wapendavyo, na maji safi karibu'],
    materials: 'Weka kwenye hori lililofunikwa au kishikilia jiwe la kulamba, na uongeze mara mbili kwa wiki. Usiwaache wanyama walambe bila maji; sumu ya chumvi hutokana na hori lisilo na maji, si madini.',
  },
  'surelick-joto': {
    short: 'Madini ya kulamba wakati wa joto',
    description: 'Madini ya kulamba kwa miezi ya joto na unyevu, ng’ombe wanapopoteza sodiamu na potasiamu kwa jasho haraka kuliko wanavyopata, na kukataa kula mchana.',
    details: ['Pakiti za 1 kg na 2 kg', 'Kwa hali ya joto na unyevu', 'Hurudisha sodiamu inayopotea kwa jasho'],
    materials: 'Weka kivulini walambe wapendavyo, na ubadilishe maji ya kunywa kila siku. Wakati wa joto kali, gawanya kwenye mahori mawili madogo ili wanyama waoga nao wapate.',
  },
  'surelick-dry': {
    short: 'Madini ya kulamba ya kiangazi',
    description: 'Kwa kiangazi kirefu, nyasi zinapokuwa ngumu na zenye madini machache na wanyama kuanza kukonda. Husaidia tumbo kuendelea kufanya kazi hadi mvua inyeshe.',
    details: ['Pakiti za 1 kg na 2 kg', 'Kwa malisho ya kiangazi', 'Hudumisha afya wakati wa kiangazi'],
    materials: 'Weka walambe wapendavyo, na maji yawe karibu kila wakati. Usiwanyime ili mfuko udumu; wanyama hujipimia wenyewe maji yakiwepo.',
  },
  'surelick-ndama': {
    short: 'Madini ya kulamba kwa ndama',
    description: 'Madini ya kulamba yasiyo makali kwa ndama, kuanzia wiki za kwanza hadi kuachishwa. Yametengenezwa kwa wanyama wasioweza madini makali ya wakubwa bila kuhara.',
    details: ['Pakiti za 1 kg na 2 kg', 'Kwa ndama na walioachishwa', 'Madini yasiyo makali'],
    materials: 'Weka kiasi kidogo kwenye hori safi la ndama kuanzia wiki mbili, pamoja na nyasi kavu na maji. Usiwaruhusu ndama kulamba hori la wakubwa, ambako madini ni makali mno.',
  },
  'surelick-mbuzi': {
    short: 'Madini ya kulamba kwa mbuzi na kondoo',
    description: 'Madini ya kulamba kwa mbuzi na kondoo, yaliyosawazishwa kwa wanyama wadogo wanaokula majani ya vichaka badala ya nyasi. Husaidia wakati wa mimba na wiki za kwanza za kunyonyesha.',
    details: ['Pakiti za 1 kg na 2 kg', 'Kwa mbuzi na kondoo', 'Hufaa wanaojitafutia na wanaofugwa zizini'],
    materials: 'Tundika jiwe la kulamba kwenye kimo cha kichwa zizini au weka madini kwenye hori la mbao. Maji safi yawepo, na uondoe jiwe lililochafuliwa.',
  },
  'piggy-pro': {
    short: 'Madini ya kuchanganya kwa nguruwe',
    description: 'Mchanganyiko wa madini kwa nguruwe, uliotengenezwa kwa nguruwe mwenye mimba na mtoto anayeachishwa maziwa. Huchanganywa kwenye malisho badala ya kulishwa peke yake.',
    details: ['Pakiti ya 1 kg', 'Kwa nguruwe wazazi, walioachishwa na wanaokua', 'Changanya kwenye malisho'],
    materials: 'Changanya 2 kg kwa tani moja ya malisho yaliyo tayari, ukiongeza kidogo kidogo ili isambae sawasawa. Hifadhi ikiwa imefungwa; pakiti hutosha nusu tani kwa kiwango cha chini.',
  },
  mdcp: {
    short: 'Fosforasi na kalsiamu ya malisho',
    description: 'Mono-dicalcium phosphate ya kuongeza kalsiamu na fosforasi kwenye malisho ya ng’ombe wa maziwa, kuku na nguruwe. Inauzwa kwa pakiti ndogo za kuchanganya shambani, si kwa magunia pekee.',
    details: [POWDER_PACKS, 'Kalsiamu na fosforasi ya kiwango cha malisho', 'Kwa malisho unayochanganya mwenyewe'],
    materials: 'Weka asilimia 1 hadi 2 ya malisho yaliyo tayari, kwa kupima na si kukisia kwa macho, na uchanganye vizuri. Iwe kavu na imefungwa; MDCP yenye unyevu huganda.',
  },
  'epsom-salt': {
    short: 'Magnesium sulphate, 100 g hadi 1 kg',
    description: 'Magnesium sulphate kwa mnyama anayeanguka baada ya kuzaa, na ya kuongeza magnesiamu kwenye malisho pale nyasi zinapokuwa na upungufu. Pakiti ndogo hutosha mnyama mmoja.',
    details: ['Pakiti za 100 g, 250 g, 500 g na 1 kg', 'Kiwango cha malisho na cha mifugo', 'Kwa upungufu wa magnesiamu na kuchanganya malisho'],
    materials: 'Yeyusha kwa maji na umnyweshe kwa kiwango anachoshauri daktari wa mifugo, au uchanganye kwenye malisho. Usimnyweshe mnyama asiyeweza kumeza, na uweke pakiti ikiwa imefungwa.',
  },
  kaolin: {
    short: 'Udongo laini mweupe, 100 g hadi 1 kg',
    description: 'Udongo laini mweupe wa kaolin, hutumika kutuliza mnyama anayehara na kubebea madini yanapochanganywa kwa kiasi kidogo. Hutumika pia kama kibebeo cha dawa ya kunyunyizia kwenye bustani.',
    details: ['Pakiti za 100 g, 250 g, 500 g na 1 kg', 'Udongo mweupe laini uliochekechwa', 'Kwa kutuliza tumbo na kubebea madini'],
    materials: 'Changanya kwenye dawa ya kunywesha au malisho kwa kiwango anachoshauri daktari wa mifugo. Kama kibebeo, changanya na kiambato kikuu hadi rangi iwe sawa kabla ya kuongeza kwenye mchanganyiko.',
  },
  'heater-booster': {
    short: 'Husaidia joto na uzalishaji, 250 g',
    description: 'Pakiti ya 250 g kwa ng’ombe wanaoingia joto kimya kimya au wakichelewa, na kwa kundi la uzalishaji mwanzoni mwa kipindi cha kupandisha. Hutolewa dalili ya kwanza ikionekana, na tena baada ya saa kumi na mbili.',
    details: ['Pakiti ya 250 g', 'Kwa joto la kimya au linalochelewa', 'Kwa kundi la uzalishaji'],
    materials: 'Mnyweshe pakiti moja ya 250 g dalili ya kwanza ya joto ikionekana na urudie baada ya saa kumi na mbili. Andika tarehe; joto likiendelea kuwa la kimya mzunguko unaofuata, mpeleke ng’ombe akaguliwe.',
  },
  'mr-conditioner': {
    short: 'Kiboresha maziwa mbadala, 1 kg',
    description: 'Kiboresha cha 1 kg kinachochanganywa kwenye maziwa mbadala ndama wanapohara baada ya kubadilishiwa malisho. Hutuliza tumbo ili ndama aendelee kukua wakati wa mabadiliko.',
    details: ['Pakiti ya 1 kg', 'Kwa ndama wanaokunywa maziwa mbadala', 'Changanya kwenye maziwa, si kwenye maji'],
    materials: 'Koroga 20 g kwenye kila mlo kwa siku tatu hadi tano, au kama daktari wa mifugo anavyoshauri. Usibadilishe maziwa mbadala wakati wa matibabu ili kitu kimoja tu kibadilike kwa wakati.',
  },
  'granulated-lime': {
    short: 'Chokaa ya haraka, 50 kg',
    description: 'Chokaa ya chembechembe inayosambazwa kwa mashine ya mbolea na kuanza kupandisha pH ndani ya wiki chache, badala ya miezi inayochukuliwa na mawe ya chokaa yaliyosagwa. Ya kurekebisha shamba kati ya misimu.',
    details: ['Mfuko wa 50 kg', 'Husambazwa kwa mashine ya kawaida', 'Hufanya kazi haraka kuliko mawe ya chokaa yaliyosagwa'],
    materials: 'Sambaza 500 kg hadi tani 1 kwa hekta na uchanganye na udongo wa juu wa 10 cm. Usiweke wakati mmoja na mbolea ya naitrojeni; acha wiki mbili kati yake.',
  },
  'agricultural-lime': {
    short: 'Mawe ya chokaa yaliyosagwa, 50 kg',
    description: 'Mawe ya chokaa yaliyosagwa ya kupandisha pH ya udongo kwa msimu mmoja. Njia ya bei nafuu zaidi ya kupunguza asidi, ukiweza kuiweka msimu mmoja kabla ya zao na kuichanganya na udongo.',
    details: ['Mfuko wa 50 kg', 'Hupandisha pH polepole na kwa uthabiti', 'Weka msimu mmoja kabla ya kupanda'],
    materials: 'Mwaga tani 1 hadi 2 kwa hekta kulingana na kipimo cha udongo na uchanganye na udongo wa juu. Weka kabla ya mvua ili pH iwe imebadilika wakati wa kupanda.',
  },
  'agricultural-gypsum': {
    short: 'Calcium sulphate (jasi), 50 kg',
    description: 'Jasi ya kilimo huongeza kalsiamu na salfa bila kubadilisha pH, na hulegeza udongo wa mfinyanzi wenye sodiamu ili maji yaingie badala ya kutiririka. Kwa ardhi iliyomwagiliwa kwa muda mrefu mno.',
    details: ['Mfuko wa 50 kg', 'Kalsiamu na salfa, pH haibadiliki', 'Huboresha udongo wa mfinyanzi wenye sodiamu'],
    materials: 'Sambaza tani 1 hadi 2 kwa hekta na umwagilie. Kwenye sehemu zenye sodiamu, anza na zilizoathirika zaidi na upime tena baada ya msimu mmoja kabla ya kurudia.',
  },
  'common-salt-coarse': {
    short: 'Chumvi nene, 1 kg hadi 50 kg',
    description: 'Chumvi nene ya kawaida kwa malisho ya mifugo na matumizi ya shambani. Chembe kubwa huyeyuka polepole, kwa hivyo konzi moja kwenye hori hudumu badala ya kuzama chini mara moja.',
    details: ['1 kg, 2 kg, 5 kg, 10 kg, 20 kg na 50 kg', 'Chembe nene zinazomwagika vizuri', 'Kwa kuchanganya malisho na madini ya kulamba'],
    materials: 'Changanya kwenye malisho au unga wa madini kwa kiwango anachoshauri mtaalamu wa lishe, na maji safi yawe karibu kila wakati. Hifadhi ikiwa imefungwa na kavu; chumvi huvuta unyevu na kuganda.',
  },
  'common-salt-fine': {
    short: 'Chumvi laini, 1 kg hadi 50 kg',
    description: 'Chumvi laini ya kawaida, iliyosagwa kiasi cha kuchanganyika sawasawa kwenye malisho na mchanganyiko wa madini. Ni chumvi ile ile kama nene, ila huyeyuka haraka na ni rahisi kuchanganya.',
    details: ['1 kg, 2 kg, 5 kg, 10 kg, 20 kg na 50 kg', 'Chembe laini zilizosagwa sawasawa', 'Huchanganyika vizuri bila kutulia chini'],
    materials: 'Pima unapoweka kwenye mchanganyiko badala ya kukisia kwa macho, na maji safi yawepo. Hifadhi ikiwa imefungwa na juu ya sakafu; pakiti yenye unyevu huganda.',
  },
}
