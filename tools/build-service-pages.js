// Hizmet sayfalarını (ör. /buzdolabi-tamiri/) ana sayfadan üretir.
// Üst menü, CTA, alt bilgi ve sabit arama çubuğu index.html'den alınır; böylece
// tasarım her sayfada aynı kalır. Çalıştırma: node tools/build-service-pages.js
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://alpsogutmateknik.com.tr';
const MODIFIED = '2026-12-12';
const CSS_VERSION = '20261212-herophoto';
const home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const pick = (re, label) => {
  const m = home.match(re);
  if (!m) throw new Error('index.html içinde bulunamadı: ' + label);
  return m[0];
};
const HEADER = pick(/<header class="site-header">[\s\S]*?<\/header>/, 'header');
const CTA = pick(/<section class="cta">[\s\S]*?<\/section>/, 'cta');
const FOOTER = pick(/<footer class="site-footer">[\s\S]*?<\/footer>/, 'footer');
const BAR = pick(/<div class="contact-bar">[\s\S]*?\n<\/div>/, 'contact bar');

const homeGraph = JSON.parse(pick(/<script type="application\/ld\+json">\s*(\{[\s\S]*?"@graph"[\s\S]*?)<\/script>/, 'graph')
  .replace(/^<script type="application\/ld\+json">/, '').replace(/<\/script>$/, ''))['@graph'];
const node = id => {
  const n = homeGraph.find(x => x['@id'] === SITE + '/#' + id);
  if (!n) throw new Error('JSON-LD düğümü yok: ' + id);
  return JSON.parse(JSON.stringify(n));
};
const business = node('business');
delete business.makesOffer;
delete business.subjectOf;
const AREAS = ['giresun', 'espiye', 'tirebolu', 'yaglidere', 'guce'].map(node);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const lower = s => s.toLocaleLowerCase('tr-TR');

const PIN = '<span class="pin pin-lg" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="2.8"/></svg></span>';
const PIN_SM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="2.8"/></svg>';
const CHECK = '<span class="check" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>';
const CALL_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 15.5c-1.2 0-2.4-.2-3.6-.6a1 1 0 0 0-1 .2l-2.2 2.2a15.1 15.1 0 0 1-6.6-6.6l2.2-2.2a1 1 0 0 0 .2-1c-.4-1.2-.6-2.4-.6-3.6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1A17 17 0 0 0 20 21a1 1 0 0 0 1-1v-3.5a1 1 0 0 0-1-1z"/></svg>';
const WA_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2zm0 2a8 8 0 1 1-4.1 14.9l-.4-.2-2.4.6.6-2.3-.2-.4A8 8 0 0 1 12 4zm4.5 10.2c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.1-.2 0-.4.1-.5l.4-.5c.1-.2.1-.3 0-.5l-.7-1.6c-.2-.4-.4-.4-.5-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.6 4c2.2.9 2.2.6 2.6.5a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.1-.2-.2-.4-.3z"/></svg>';

// İlçe ekleri: yönelme (-e), bulunma (-de), ayrılma (-den)
const D = {
  espiye: { name: 'Espiye', e: "Espiye'ye", de: "Espiye'de", den: "Espiye'den" },
  tirebolu: { name: 'Tirebolu', e: "Tirebolu'ya", de: "Tirebolu'da", den: "Tirebolu'dan" },
  yaglidere: { name: 'Yağlıdere', e: "Yağlıdere'ye", de: "Yağlıdere'de", den: "Yağlıdere'den" },
  guce: { name: 'Güce', e: "Güce'ye", de: "Güce'de", den: "Güce'den" },
};
const ADDRESS = 'GMK Cad, Şht. Ferhat Çopur Sk. No 4';

// mode: home = eve servis + dükkâna getirme, onsite = adreste yapılan iş,
// business = işletmeye yerinde servis, shop = dükkâna getirme, trade = alım satım
const SERVICES = [
  {
    slug: 'camasir-makinesi-tamiri', kw: 'Çamaşır Makinesi Tamiri', card: 'Çamaşır Makinesi Servisi',
    id: 'service-camasir-makinesi-tamiri', mode: 'home', device: 'çamaşır makinenizi',
    img: 'camasir-makinesi.webp', w: 170, h: 152, product: true,
    alt: "Espiye'de çamaşır makinesi tamiri yapılan bir çamaşır odası",
    desc: "Tel: 0536 545 81 23 · Espiye, Tirebolu, Yağlıdere ve Güce'de çamaşır makinesi tamiri: su almama, su boşaltmama, sıkma yapmama, ses ve kart arızaları.",
    intro: "Çamaşır makineniz su almıyor, suyu boşaltmıyor ya da sıkma yapmıyorsa Alp Soğutma'yı arayabilirsiniz. Espiye, Tirebolu, Yağlıdere ve Güce'de tüm marka çamaşır makinelerinin arıza tespitini ve tamirini yapıyoruz.",
    listTitle: 'Hangi arızalara bakıyoruz?',
    items: ['Su almama ve su boşaltmama', 'Sıkma yapmama', 'Ses ve titreşim sorunları', 'Elektronik kart arızaları'],
  },
  {
    slug: 'buzdolabi-tamiri', kw: 'Buzdolabı Tamiri', card: 'Buzdolabı Servisi',
    id: 'service-buzdolabi-tamiri', mode: 'home', device: 'buzdolabınızı',
    img: 'buzdolabi.webp', w: 152, h: 152, product: true,
    alt: 'Mutfakta buzdolabı - buzdolabı tamiri ve soğutma servisi',
    desc: "Tel: 0536 545 81 23 · Espiye, Tirebolu, Yağlıdere ve Güce'de buzdolabı tamiri: soğutmama, buzlanma, gaz kaçağı, kompresör ve termostat arızaları.",
    intro: "Buzdolabınız soğutmuyor, buzlanma yapıyor ya da gaz kaçırıyorsa arızanın kaynağını tespit edip onarıyoruz. Alp Soğutma; Espiye, Tirebolu, Yağlıdere ve Güce'de tüm marka buzdolaplarına servis verir.",
    listTitle: 'Hangi arızalara bakıyoruz?',
    items: ['Soğutmama', 'Buzlanma', 'Gaz kaçağı', 'Kompresör kaynaklı arızalar', 'Termostat kaynaklı arızalar'],
  },
  {
    slug: 'bulasik-makinesi-tamiri', kw: 'Bulaşık Makinesi Tamiri', card: 'Bulaşık Makinesi Servisi',
    id: 'service-bulasik-makinesi-tamiri', mode: 'home', device: 'bulaşık makinenizi',
    img: 'bulasik-makinesi.webp', w: 170, h: 152, product: true,
    alt: 'Mutfakta ankastre bulaşık makinesi - bulaşık makinesi tamiri',
    desc: "Tel: 0536 545 81 23 · Espiye, Tirebolu, Yağlıdere ve Güce'de bulaşık makinesi tamiri: yıkamama, su alma-boşaltma, ısıtmama, program ve tahliye arızaları.",
    intro: "Bulaşık makineniz yıkamıyor, suyu boşaltmıyor ya da ısıtmıyorsa Alp Soğutma'ya ulaşabilirsiniz. Espiye, Tirebolu, Yağlıdere ve Güce'de tüm marka bulaşık makinelerinin tamirini yapıyoruz.",
    listTitle: 'Hangi arızalara bakıyoruz?',
    items: ['Yıkamama', 'Su alma ve boşaltma sorunları', 'Isıtmama', 'Program arızaları', 'Tahliye arızaları'],
  },
  {
    slug: 'firin-tamiri', kw: 'Fırın Tamiri', card: 'Fırın ve Ocak Servisi',
    id: 'service-firin-tamiri', mode: 'home', device: 'fırınınızı',
    img: 'firin.webp', w: 156, h: 152, product: true,
    alt: 'Mutfakta ankastre fırın - fırın tamiri ve bakımı',
    desc: "Tel: 0536 545 81 23 · Espiye, Tirebolu, Yağlıdere ve Güce'de fırın ve ocak tamiri: ısıtmama, termostat, rezistans, fan ve elektronik kontrol arızaları.",
    intro: "Fırınınız ısıtmıyor, fanı çalışmıyor ya da kontrol paneli arıza veriyorsa sorunu tespit edip onarıyoruz. Alp Soğutma; Espiye, Tirebolu, Yağlıdere ve Güce'de fırın ve ocak servisi verir.",
    listTitle: 'Hangi arızalara bakıyoruz?',
    items: ['Isıtmama', 'Termostat arızaları', 'Rezistans arızaları', 'Fan arızaları', 'Elektronik kontrol arızaları'],
  },
  {
    slug: 'kombi-servisi', kw: 'Kombi Servisi', card: 'Kombi Servisi',
    id: 'service-kombi-bakim-ve-servisi', mode: 'onsite',
    img: 'kombi.webp', w: 170, h: 152, product: true,
    alt: 'Duvara monte beyaz radyatör - kombi ve petek bakım servisi',
    desc: "Tel: 0536 545 81 23 · Espiye, Tirebolu, Yağlıdere ve Güce'de kombi servisi: periyodik kombi bakımı, petek ve tesisat kaynaklı ısınma sorunları.",
    intro: "Kombinizin periyodik bakımını yapıyor, petek ve tesisat kaynaklı ısınma sorunlarına teknik destek veriyoruz. Alp Soğutma; Espiye, Tirebolu, Yağlıdere ve Güce'de kombi servisi hizmeti verir.",
    listTitle: 'Neler yapıyoruz?',
    items: ['Periyodik kombi bakımı', 'Petek kaynaklı ısınma sorunları', 'Tesisat kaynaklı ısınma sorunları'],
  },
  {
    slug: 'klima-servisi', kw: 'Klima Servisi', card: 'Klima Bakım ve Montaj',
    id: 'service-klima-bakim-ve-montaji', mode: 'onsite',
    img: 'klima.webp', w: 170, h: 152, product: true,
    alt: 'Duvara monte split klima - klima bakımı ve montajı',
    desc: "Tel: 0536 545 81 23 · Espiye, Tirebolu, Yağlıdere ve Güce'de klima servisi: klima montajı, sökme-takma, periyodik bakım, gaz dolumu ve temizlik.",
    intro: "Klima montajı, sökme-takma, periyodik bakım, gaz dolumu ve temizlik işlerini yapıyoruz. Alp Soğutma; Espiye, Tirebolu, Yağlıdere ve Güce'de klima servisi verir.",
    listTitle: 'Neler yapıyoruz?',
    items: ['Klima montajı', 'Sökme-takma', 'Periyodik bakım', 'Gaz dolumu', 'Temizlik'],
  },
  {
    slug: 'kurutma-makinesi-tamiri', kw: 'Kurutma Makinesi Tamiri', card: 'Kurutma Makinesi Servisi',
    id: 'service-kurutma-makinesi-tamiri', mode: 'home', device: 'kurutma makinenizi',
    img: 'kurutma-makinesi.webp', w: 800, h: 600, product: false,
    alt: 'Yan yana duran çamaşır ve kurutma makinesi - kurutma makinesi tamiri',
    desc: "Tel: 0536 545 81 23 · Espiye, Tirebolu, Yağlıdere ve Güce'de kurutma makinesi tamiri: kurutmama, ısıtmama, tambur dönmeme ve sensör arızaları.",
    intro: "Kurutma makineniz kurutmuyor, ısıtmıyor ya da tamburu dönmüyorsa Alp Soğutma'yı arayabilirsiniz. Espiye, Tirebolu, Yağlıdere ve Güce'de tüm marka kurutma makinelerinin tamirini yapıyoruz.",
    listTitle: 'Hangi arızalara bakıyoruz?',
    items: ['Kurutmama', 'Isıtmama', 'Tambur dönmeme', 'Sensör kaynaklı arızalar'],
  },
  {
    slug: 'kucuk-ev-aletleri-tamiri', kw: 'Küçük Ev Aletleri Tamiri', card: 'Küçük Ev Aletleri Servisi',
    id: 'service-kucuk-ev-aletleri-teknik-servisi', mode: 'shop',
    img: 'kucuk-ev-aletleri.webp', w: 800, h: 600, product: false,
    alt: 'Mutfak tezgâhında küçük ev aletleri - küçük ev aletleri tamiri',
    desc: "Tel: 0536 545 81 23 · Espiye, Tirebolu, Yağlıdere ve Güce için küçük ev aletleri tamiri: elektrikli süpürge, ütü, mutfak robotu ve diğer küçük aletler.",
    intro: "Elektrikli süpürge, ütü, mutfak robotu ve diğer küçük ev aletlerinin tamirini yapıyoruz. Cihazınızı Espiye Merkez'deki dükkânımıza getirebilir, arıza tespitini ücretsiz yaptırabilirsiniz.",
    listTitle: 'Hangi cihazlara bakıyoruz?',
    items: ['Elektrikli süpürge tamiri', 'Ütü tamiri', 'Mutfak robotu tamiri', 'Diğer elektrikli küçük ev aletleri'],
  },
  {
    slug: 'ikinci-el-beyaz-esya-alim-satim', kw: 'İkinci El Beyaz Eşya Alım Satım', card: 'İkinci El Beyaz Eşya Alım Satım',
    id: 'service-i-kinci-el-beyaz-esya-alim-satimi', mode: 'trade',
    title: 'Espiye İkinci El Beyaz Eşya | Tirebolu, Yağlıdere, Güce',
    img: 'ikinci-el.webp', w: 800, h: 600, product: false,
    alt: 'Raflarda sıralanmış ev aletleri - ikinci el beyaz eşya alım satımı',
    desc: "Tel: 0536 545 81 23 · Espiye, Tirebolu, Yağlıdere ve Güce'de ikinci el beyaz eşya alım satım. Satmak ya da almak istediğiniz cihaz için bize ulaşın.",
    intro: "Alp Soğutma ikinci el beyaz eşya alımı ve satışı yapar. Satmak ya da almak istediğiniz cihaz için bizi arayabilir veya WhatsApp'tan yazabilirsiniz.",
    listTitle: 'Neler yapıyoruz?',
    items: ['İkinci el beyaz eşya alımı', 'İkinci el beyaz eşya satışı'],
  },
  {
    slug: 'soguk-hava-deposu-servisi', kw: 'Soğuk Hava Deposu Servisi', card: 'Soğuk Hava Deposu Servisi',
    id: 'service-soguk-hava-deposu-servisi', mode: 'business',
    title: 'Espiye Soğuk Hava Deposu | Tirebolu, Yağlıdere, Güce',
    img: 'soguk-hava-deposu.webp', w: 430, h: 280, product: false,
    alt: 'Soğuk hava deposu iç görünümü ve soğutma ünitesi — soğuk oda montaj ve bakım servisi',
    desc: "Tel: 0536 545 81 23 · Espiye, Tirebolu, Yağlıdere ve Güce'de soğuk hava deposu servisi: soğuk oda montajı, periyodik bakım ve arıza onarımı.",
    intro: "Soğuk hava deposu (soğuk oda) montajı, periyodik bakımı ve arıza onarımı yapıyoruz. Alp Soğutma; Espiye, Tirebolu, Yağlıdere ve Güce'deki işletmelere soğuk hava deposu servisi verir.",
    listTitle: 'Neler yapıyoruz?',
    items: ['Soğuk hava deposu montajı', 'Periyodik bakım', 'Arıza onarımı'],
  },
  {
    slug: 'kasap-dolabi-tamiri', kw: 'Kasap Dolabı Tamiri', card: 'Kasap Dolabı ve Ticari Soğutma',
    id: 'service-kasap-dolabi-ticari-sogutma-servisi', mode: 'business',
    img: 'kasap-dolabi.webp', w: 435, h: 308, product: false,
    alt: 'Kasap teşhir dolabı — kasap ve market soğutucusu montaj, bakım ve onarım servisi',
    desc: "Tel: 0536 545 81 23 · Espiye, Tirebolu, Yağlıdere ve Güce'de kasap dolabı tamiri, bakımı ve montajı; market ve işletme soğutucularına servis.",
    intro: "Kasap teşhir dolabı, market ve işletme tipi soğutucuların montajını, bakımını ve onarımını yapıyoruz. Alp Soğutma; Espiye, Tirebolu, Yağlıdere ve Güce'de kasap dolabı tamiri ve ticari soğutma servisi verir.",
    listTitle: 'Neler yapıyoruz?',
    items: ['Kasap teşhir dolabı montajı, bakımı ve onarımı', 'Market soğutucuları', 'İşletme tipi soğutucular'],
  },
];

const district = (s, key) => {
  const kw = lower(s.kw);
  const contact = '0536 545 81 23 numarasını arayabilir ya da WhatsApp\'tan yazabilirsiniz.';
  switch (s.mode) {
    case 'home':
      return {
        espiye: `Dükkânımız Espiye Merkez'de, ${ADDRESS} adresindedir. ${cap(s.device)} dükkâna getirirseniz arıza tespiti ücretsizdir; Espiye'de eve servis de veriyoruz.`,
        tirebolu: `Tirebolu'ya eve servis veriyoruz. Tirebolu'da ${kw} için ${contact}`,
        yaglidere: `Yağlıdere'ye eve servis veriyoruz; teknisyen arızalı cihaz için adresinize gelir. Cihazı Espiye Merkez'e getirirseniz arıza tespiti ücretsizdir.`,
        guce: `Güce'ye eve servis veriyoruz. Servis talebinizi telefonla veya WhatsApp'tan iletebilirsiniz; cihazın markasını ve arızayı yazmanız yeterli.`,
      }[key];
    case 'onsite':
      return {
        espiye: `Dükkânımız Espiye Merkez'dedir. Espiye'de ${kw} için adresinize geliyoruz.`,
        tirebolu: `Tirebolu'da ${kw} için adresinize geliyoruz. Servis talebi için ${contact}`,
        yaglidere: `Yağlıdere'ye de ${kw} için geliyoruz; teknisyen adresinize gelir.`,
        guce: `Güce'de ${kw} için telefonla veya WhatsApp'tan servis talebi oluşturabilirsiniz; teknisyen adresinize gelir.`,
      }[key];
    case 'business':
      return {
        espiye: `Dükkânımız Espiye Merkez'dedir. Espiye'deki işletmelere ${kw} için yerinde servis veriyoruz.`,
        tirebolu: `Tirebolu'daki işletmelere yerinde montaj, bakım ve onarım hizmeti veriyoruz. Bilgi için ${contact}`,
        yaglidere: `Yağlıdere'deki işletmelere ${kw} için yerinde servis veriyoruz.`,
        guce: `Güce'deki işletmeler ${kw} için telefonla veya WhatsApp'tan bize ulaşabilir; teknisyen işletmenize gelir.`,
      }[key];
    case 'shop':
      return {
        espiye: `Küçük ev aletinizi Espiye Merkez'deki dükkânımıza (${ADDRESS}) getirebilirsiniz; arıza tespiti ücretsizdir.`,
        tirebolu: `Tirebolu'dan cihazınızı Espiye Merkez'deki dükkânımıza getirebilir ya da bilgi için ${contact}`,
        yaglidere: `Yağlıdere'den getirdiğiniz küçük ev aletlerinde de arıza tespiti dükkânımızda ücretsizdir.`,
        guce: `Güce'den küçük ev aleti tamiri için bizi arayabilir veya cihazınızı Espiye Merkez'e getirebilirsiniz.`,
      }[key];
    case 'trade':
      return {
        espiye: `Espiye'de ikinci el beyaz eşya almak ya da satmak için Espiye Merkez'deki dükkânımıza uğrayabilir veya bizi arayabilirsiniz.`,
        tirebolu: `Tirebolu'dan ikinci el beyaz eşya alım satımı için ${contact}`,
        yaglidere: `Yağlıdere'den satmak istediğiniz beyaz eşya için cihazın marka ve modelini WhatsApp'tan yazabilirsiniz.`,
        guce: `Güce'den ikinci el beyaz eşya almak ya da satmak için bize telefonla veya WhatsApp'tan ulaşabilirsiniz.`,
      }[key];
  }
  throw new Error('bilinmeyen mod: ' + s.mode);
};
const cap = s => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1);

const steps = s => {
  const first = ['Arayın ya da yazın', '0536 545 81 23 numarasını arayın veya WhatsApp\'tan yazın; cihazınızı ve arızayı anlatmanız yeterli.'];
  const last = ['Onayınızla işlem', 'Arızayı ve yapılacak işlemi anlaşılır şekilde anlatırız; onayınız olmadan işleme başlamayız.'];
  const middle = {
    home: ['Dükkâna getirin ya da eve servis isteyin', 'Espiye Merkez\'deki dükkânımıza getirilen cihazlarda arıza tespiti ücretsizdir. Eve servis taleplerinde arıza tespiti ücretlidir; tutarı önceden bildirilir.'],
    onsite: ['Adresinize geliyoruz', 'Espiye, Tirebolu, Yağlıdere ve Güce\'de teknisyenimiz adresinize gelir.'],
    business: ['İşletmenize geliyoruz', 'Espiye, Tirebolu, Yağlıdere ve Güce\'deki işletmelere yerinde servis veriyoruz.'],
    shop: ['Cihazı dükkâna getirin', 'Espiye Merkez\'deki dükkânımıza getirilen cihazlarda arıza tespiti ücretsizdir.'],
  }[s.mode];
  if (!middle) return '';
  return `
  <section class="svc-section">
    <div class="wrap">
      <header class="section-head">
        <p class="eyebrow-label">Nasıl Çalışıyoruz?</p>
        <h2>${esc(s.kw)} için 3 adım</h2>
      </header>
      <ol class="steps">
        ${[first, middle, last].map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('\n        ')}
      </ol>
    </div>
  </section>
`;
};

const page = s => {
  const url = `${SITE}/${s.slug}/`;
  const img = `${SITE}/images/hizmetler/${s.img}`;
  // Başlıklar Google masaüstünde kesilmeyecek genişlikte tutulur (~530px).
  const title = s.title || `Espiye ${s.kw} | Tirebolu, Yağlıdere, Güce`;
  const service = node(s.id);
  Object.assign(service, { url, image: img, mainEntityOfPage: { '@id': url + '#webpage' } });
  const graph = [
    {
      '@type': 'WebPage', '@id': url + '#webpage', url, name: title, description: s.desc,
      isPartOf: { '@id': SITE + '/#website' }, about: { '@id': service['@id'] },
      breadcrumb: { '@id': url + '#breadcrumb' }, inLanguage: 'tr-TR', dateModified: MODIFIED,
      primaryImageOfPage: { '@type': 'ImageObject', url: img, width: s.w, height: s.h },
    },
    {
      '@type': 'BreadcrumbList', '@id': url + '#breadcrumb',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: s.kw, item: url },
      ],
    },
    service,
    { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: 'Alp Soğutma', inLanguage: 'tr-TR' },
    business,
    ...AREAS,
  ];
  const others = SERVICES.filter(o => o !== s)
    .map(o => `<li><a href="/${o.slug}/">${esc(o.kw)}</a></li>`).join('\n          ');

  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(s.desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<meta name="geo.region" content="TR-28">
<meta name="geo.placename" content="Espiye, Giresun">

<meta property="og:type" content="website">
<meta property="og:locale" content="tr_TR">
<meta property="og:site_name" content="Alp Soğutma">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(s.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/images/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">

<meta name="theme-color" content="#061a31">
<link rel="icon" type="image/png" sizes="32x32" href="/images/favicon-32.png">
<link rel="apple-touch-icon" href="/images/apple-touch-icon.png">

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,600;0,700;0,800;1,800&display=swap">
<link rel="stylesheet" href="/css/style.css?v=${CSS_VERSION}">

<script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2)}
</script>
</head>
<body class="svc-page">

<a class="skip-link" href="#ana-icerik">İçeriğe geç</a>

${HEADER}

<main id="ana-icerik">

  <section class="svc-hero">
    <div class="wrap">
      <nav class="crumbs" aria-label="Sayfa yolu">
        <ol>
          <li><a href="/">Ana Sayfa</a></li>
          <li><a href="/#hizmetler">Hizmetlerimiz</a></li>
          <li aria-current="page">${esc(s.kw)}</li>
        </ol>
      </nav>
      <div class="svc-hero-inner">
        <div>
          <h1>Espiye <span class="accent">${esc(s.kw)}</span></h1>
          <p class="svc-lead">${esc(s.intro)}</p>
          <ul class="svc-districts" aria-label="Servis verdiğimiz ilçeler">
            ${Object.values(D).map(d => `<li>${PIN_SM}${d.name}</li>`).join('\n            ')}
          </ul>
          <div class="svc-actions">
            <a class="cta-btn cta-call" href="tel:+905365458123">${CALL_ICON}<span><strong>Hemen Ara</strong><small>0536 545 81 23</small></span></a>
            <a class="cta-btn cta-wa" href="https://wa.me/905365458123" target="_blank" rel="noopener">${WA_ICON}<span><strong>WhatsApp</strong><small>Hemen yazın</small></span></a>
          </div>
        </div>
        <figure class="svc-photo${s.product ? ' is-product' : ''}">
          <img src="/images/hizmetler/${s.img}" width="${s.w}" height="${s.h}" decoding="async" alt="${esc(s.alt)}">
        </figure>
      </div>
    </div>
  </section>

  <section class="svc-section">
    <div class="wrap">
      <header class="section-head">
        <p class="eyebrow-label">${esc(s.card)}</p>
        <h2>${esc(s.listTitle)}</h2>
      </header>
      <ul class="work-list">
        ${s.items.map(i => `<li>${CHECK}<span>${esc(i)}</span></li>`).join('\n        ')}
      </ul>
      <p class="disclaimer">Alp Soğutma tüm markalara hizmet veren bağımsız bir teknik servistir; herhangi bir markanın yetkili servisi değildir.</p>
    </div>
  </section>

  <section class="regions">
    <div class="wrap">
      <header class="section-head">
        <p class="eyebrow-label">Hizmet Bölgelerimiz</p>
        <h2>Espiye, Tirebolu, Yağlıdere ve Güce'de ${esc(s.kw)}</h2>
      </header>
      <div class="region-grid">
        ${Object.keys(D).map(k => `<article class="region">
          ${PIN}
          <h3>${D[k].name} ${esc(s.kw)}</h3>
          <p>${esc(district(s, k))}</p>
        </article>`).join('\n        ')}
      </div>
    </div>
  </section>
${steps(s)}
  <section class="svc-section svc-more">
    <div class="wrap">
      <div class="svc-info">
        <div>
          <p class="eyebrow-label">Dükkânımız</p>
          <p><strong>Alp Soğutma</strong><br>${ADDRESS}, 28600 Espiye / Giresun</p>
          <p>Pazartesi – Cumartesi: 08.00 – 19.00<br><span class="closed">Pazar: Kapalı</span></p>
          <a class="maps-link" href="https://maps.app.goo.gl/iiUodZL8hPP31zNT6" target="_blank" rel="noopener">Yol tarifi al</a>
        </div>
        <div>
          <p class="eyebrow-label">Diğer Hizmetlerimiz</p>
          <ul class="other-services">
          ${others}
          </ul>
        </div>
      </div>
    </div>
  </section>

  ${CTA}
</main>

${FOOTER}

${BAR}

<script>
  document.getElementById('yil').textContent = new Date().getFullYear();
</script>

</body>
</html>
`;
};

for (const s of SERVICES) {
  const dir = path.join(ROOT, s.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(s));
}

// sitemap.xml: ana sayfa + hizmet sayfaları
const homeImages = [
  'images/galeri/alp-sogutma-espiye-beyaz-esya-servisi-dukkan.webp', 'images/logo.png',
  ...SERVICES.map(s => 'images/hizmetler/' + s.img).sort(),
];
const urlEntry = (loc, images) => `  <url>
    <loc>${loc}</loc>
    <lastmod>${MODIFIED}</lastmod>
${images.map(i => `    <image:image><image:loc>${SITE}/${i}</image:loc></image:image>`).join('\n')}
  </url>`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[urlEntry(SITE + '/', homeImages), ...SERVICES.map(s => urlEntry(`${SITE}/${s.slug}/`, ['images/hizmetler/' + s.img]))].join('\n')}
</urlset>
`);

console.log(SERVICES.length + ' hizmet sayfası ve sitemap.xml yazıldı.');
