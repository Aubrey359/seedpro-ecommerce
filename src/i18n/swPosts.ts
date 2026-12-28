import type { PostText } from './index'

// The blog in Kiswahili, block for block the same as src/data/posts.ts.
// Rates, prices and pack sizes must match the English exactly.
export const posts: Record<string, PostText> = {
  'how-to-mix-a-foliar-spray': {
    title: 'Jinsi ya kuchanganya mbolea ya majani: 40 ml kwa pampu ya lita 20',
    excerpt: 'Mbolea zote za maji za SeedPro za kunyunyizia majani huchanganywa kwa kiwango kimoja. Hivi ndivyo unavyopima, kuchanganya na kunufaika na kila chupa.',
    imageAlt: 'Chupa ya SeedPro Vegetative Plus. Lebo inaonyesha kiwango cha matumizi: 40 ml kwa lita 20 za maji.',
    body: [
      { type: 'p', text: 'Mbolea zote za maji za SeedPro za kunyunyizia majani, kuanzia Calmagzinc hadi Tuber Master, huchanganywa kwa kiwango kimoja: 40 ml za bidhaa kwa lita 20 za maji. Hiyo ni pampu moja ya kawaida ya mgongoni.' },
      { type: 'h2', text: 'Kuchanganya, hatua kwa hatua' },
      {
        type: 'steps',
        items: [
          'Suuza pampu ili kusibaki dawa ya zamani ndani.',
          'Ijaze maji safi hadi nusu.',
          'Tikisa chupa, kisha pima 40 ml kwa kikombe cha kupimia au sindano ya kupimia.',
          'Mimina kwenye pampu na uongeze maji hadi lita 20.',
          'Funga kifuniko na utikise au ukoroge hadi ichanganyike vizuri.',
          'Nyunyizia majani sawasawa, juu na chini, hadi yalowe lakini yasidondoshe maji.',
        ],
      },
      { type: 'note', text: 'Kiwango ni 40 ml kwa lita 20, au 2 ml kwa lita moja ukitumia pampu ndogo. Kuongeza zaidi hakulishi zao haraka zaidi, na kunaweza kuunguza majani.' },
      { type: 'h2', text: 'Kila chupa inatosha kiasi gani' },
      { type: 'list', items: ['100 ml: pampu 2½', '250 ml: zaidi kidogo ya pampu 6', '500 ml: pampu 12½', 'Lita 1: pampu 25'] },
      { type: 'h2', text: 'Mazoea mazuri' },
      {
        type: 'list',
        items: [
          'Changanya kiasi utakachonyunyizia siku hiyo tu.',
          'Nyunyizia asubuhi au jioni kukiwa na baridi, si wakati wa jua kali la mchana wala muda mfupi kabla ya mvua.',
          'Vaa glavu, na unawe mikono na uoshe pampu ukimaliza.',
          'Hifadhi chupa zikiwa zimefungwa, kivulini, mbali na watoto na wanyama.',
        ],
      },
      { type: 'p', text: 'Hujui unyunyizie zao lako wakati gani wa msimu? Pigia ofisi ya mauzo +254 719 332 102 na tutakushauri.' },
      { type: 'products', slugs: ['magbozinc', 'calmagzinc', 'maximizer'] },
    ],
  },
  'our-foliar-range': {
    title: 'Mwongozo mfupi wa mbolea za majani za SeedPro',
    excerpt: 'Mbolea tisa za maji za kunyunyizia majani, kila moja na kazi yake: kuhamisha miche, kukuza majani, maua, kujaza matunda na mazao ya mizizi. Hizi hapa na kazi zake.',
    imageAlt: 'Chupa ya mbolea ya majani ya SeedPro Maximizer',
    body: [
      { type: 'p', text: 'Mbolea za majani za SeedPro hulisha zao kupitia jani, njia ya haraka mmea unapohitaji nguvu au udongo unaposhikilia virutubisho. Zote huchanganywa 40 ml kwa lita 20 za maji. Kinachobadilika ni kilicho ndani.' },
      { type: 'h2', text: 'Mwanzo wa ukuaji' },
      { type: 'list', items: ['Starter Plus: ya kuhamisha miche na kuotesha mizizi mapema. Hufaa mboga, tumbaku na maua.', 'Vegetative Plus: naitrojeni pamoja na madini madogo, kwa mazao ya majani na mimea michanga.'] },
      { type: 'products', slugs: ['starter-plus', 'vegetative-plus'] },
      { type: 'h2', text: 'Kurekebisha upungufu' },
      { type: 'list', items: ['Calmagzinc: kalsiamu, magnesiamu na zinki ya chelate, kwa mboga, matunda na kahawa.', 'Magbozinc: hurekebisha upungufu wa magnesiamu, boroni na zinki, kwa nyanya, machungwa na parachichi.', 'Sure Calcia: kalsiamu ya maji kwa ubora wa matunda, kwa nyanya, pilipili hoho na tufaha.'] },
      { type: 'products', slugs: ['calmagzinc', 'magbozinc', 'sure-calcia'] },
      { type: 'h2', text: 'Maua, matunda na mavuno' },
      { type: 'list', items: ['Sure K: mbolea ya majani yenye potasiamu nyingi, ya matunda yakianza na nafaka zikijaa.', 'Macro-Pro: naitrojeni, fosforasi na potasiamu kwa uwiano.', 'Maximizer: madini makubwa na madogo pamoja, kwa mazao ya bustani yenye thamani kubwa.', 'Tuber Master: imetengenezwa kwa viazi na mazao ya mizizi wakati wa kunenepa.'] },
      { type: 'products', slugs: ['sure-k', 'macro-pro', 'maximizer', 'tuber-master'] },
      { type: 'p', text: 'Hujui zao lako linahitaji ipi? Piga simu au tuma WhatsApp kwa +254 719 332 102 tukusaidie kuchagua.' },
    ],
  },
  'how-ordering-works': {
    title: 'Kuagiza kutoka SeedPro mtandaoni: jinsi inavyofanya kazi',
    excerpt: 'Chagua kaunti yako, jaza kikapu na tutapiga simu kuthibitisha. Bei zinatoka tawi la SeedPro la karibu nawe, na ada ya kuletewa ni moja popote nchini Kenya.',
    imageAlt: 'Mfuko wa 50 kg wa SeedPro Siri Planta kwenye shamba lililotayarishwa',
    body: [
      { type: 'p', text: 'Unaweza kuagiza bidhaa yoyote ya SeedPro kwenye tovuti hii, kuanzia chupa ya 100 ml ya mbolea ya majani hadi mifuko ya 50 kg ya mbolea ya kupandia, na uletewe popote nchini Kenya.' },
      {
        type: 'steps',
        items: [
          'Chagua kaunti iliyo karibu nawe. Bei kwenye tovuti zinatoka tawi la SeedPro linaloihudumia.',
          'Weka bidhaa kikapuni, ukichagua kipimo unachohitaji.',
          'Wakati wa kukamilisha oda, andika jina lako, nambari ya simu na mahali pa kuleta: mji na alama ya eneo. Barua pepe si lazima.',
          'Ofisi yetu ya mauzo itakupigia simu kuthibitisha oda, mahali pa kushusha na siku ya kuleta.',
          'Lipa oda yako ikifika.',
        ],
      },
      { type: 'note', text: 'Ada ya kuletewa ni KSh 1,000 kwa kila oda, kote nchini, hata ukinunua kiasi gani.' },
      { type: 'p', text: 'Unapendelea kuzungumza na mtu? Piga +254 719 332 102 au tuandikie WhatsApp, Jumatatu hadi Ijumaa, saa 2:00 asubuhi hadi saa 11:00 jioni, na tutakuagizia.' },
    ],
  },
}
