import type { Locale } from "@/lib/i18n";
import type { LegalDoc } from "./types";

/**
 * Gizlilik ve KVKK Aydınlatma Metni. Türkçe metin esastır; diğer diller çeviridir.
 * İçerik koddaki gerçek davranışa dayanır (lib/db/schema.ts, auth.ts, app/api/ai/*, lib/email.ts, lib/i18n/context.tsx).
 * Kod değişirse (yeni veri, yeni sağlayıcı, fotoğraf saklama, hesap silme düğmesi) bu metin de güncellenmeli.
 */
export const privacy: Record<Locale, LegalDoc> = {
  tr: {
    title: "Gizlilik ve KVKK Aydınlatma Metni",
    cap: "Gizlilik",
    updated: "Son güncelleme: Aralık 2026",
    intro:
      "Bu metin, MunchLens'i kullanırken hangi kişisel verilerinin işlendiğini, neden işlendiğini, kimlerle paylaşıldığını ve 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) ile AB Genel Veri Koruma Tüzüğü (GDPR) kapsamındaki haklarını anlatır.",
    sections: [
      {
        h: "1. Veri sorumlusu",
        body: [
          "MunchLens'i Mountlayer sunar. Kişisel verilerin bakımından veri sorumlusu Mountlayer'dır.",
          "İletişim: info@mountlayer.com",
        ],
      },
      {
        h: "2. Hangi verileri işliyoruz",
        body: [
          [
            "Hesap bilgileri: e-posta adresin ve adın. E-posta ile kayıt olursan şifren yalnız tek yönlü bir özet (bcrypt) olarak saklanır; şifrenin kendisi saklanmaz.",
            "Google ile giriş: Google'ın paylaştığı ad, e-posta, profil fotoğrafı bağlantısı, Google hesap kimliği ve oturum belirteçleri.",
            "Profil ve sağlık verileri: yaş, cinsiyet, boy, kilo, hedef kilo, hedefin (kilo vermek, korumak, almak), aktivite düzeyi, beslenme tercihi, alerjiler, kalori ve besin hedeflerin ve zaman içinde girdiğin kilo kayıtları.",
            "Kullanım kayıtları: öğün kayıtları (yemek adı, porsiyon, kalori ve besin değerleri, kayıt yöntemi, barkod), su kayıtları, kaydettiğin tarifler, haftalık planlar, alışveriş listeleri, seri ve rozetler, dil, tema ve birim tercihi, davet kodu.",
            "Yemek fotoğrafları: yalnız analiz için gönderilir. MunchLens sunucularında saklanmaz; analiz bellekte yapılır, fotoğraf diske ya da depolama alanına yazılmaz.",
            "Bildirimler: bildirimlere izin verirsen tarayıcının bildirim aboneliği (adres ve şifreleme anahtarları).",
            "Günlük hak sayacı: günlük analiz hakkını izlemek için kullanıcı kimliğine bağlı bir sayaç. Ertesi gün kendiliğinden silinir.",
          ],
        ],
      },
      {
        h: "3. Neden işliyoruz ve hukuki sebep",
        body: [
          [
            "Hesabını açmak, giriş yapmanı sağlamak ve hizmeti sunmak: sözleşmenin kurulması ve ifası (KVKK m. 5/2-c; GDPR m. 6/1-b).",
            "Sağlık verileri (boy, kilo, yaş, cinsiyet, hedef kilo, aktivite, beslenme tercihi, alerjiler): kalori ve besin hedeflerini hesaplamak ve sana uygun öneriler sunmak için. Hukuki sebep açık rızandır (KVKK m. 6; GDPR m. 9/2-a). Rızayı profil oluştururken ayrı bir kutuyla verirsin.",
            "Hoş geldin e-postası göndermek: sözleşmenin ifası.",
            "Güvenlik, kötüye kullanımı önleme ve günlük sınırları uygulamak: meşru menfaat (KVKK m. 5/2-f; GDPR m. 6/1-f).",
            "Yasal yükümlülükler: hukuki yükümlülüğün yerine getirilmesi (KVKK m. 5/2-ç; GDPR m. 6/1-c).",
          ],
          "Açık rızanı istediğin zaman info@mountlayer.com adresine yazarak geri alabilirsin. Geri alırsan sağlık verilerini sileriz; kalori hedefi bu veriler olmadan hesaplanamaz, bu yüzden profil özellikleri çalışmaz.",
        ],
      },
      {
        h: "4. Kimlerle paylaşıyoruz",
        body: [
          [
            "OpenAI (ABD): fotoğraf analizi için yemek fotoğrafın (GPT-4o modeli); yemek planı ve tarif önerisi için kalori hedefin, hedefin, beslenme tercihin, alerjilerin ve yazdığın malzemeler (GPT-4o mini modeli). Adın ve e-postan gönderilmez. OpenAI'ın API koşullarına göre bu veriler model eğitiminde kullanılmaz ve kötüye kullanım denetimi için en çok 30 gün saklanabilir.",
            "Resend (ABD): hoş geldin e-postası için e-posta adresin ve adın.",
            "Google: yalnız Google ile giriş yaparsan, kimlik doğrulama için.",
            "Besin veritabanları (Open Food Facts, Edamam, Spoonacular): yalnız aradığın kelime, barkod ya da malzeme gönderilir; kimlik bilgin gönderilmez.",
            "Hetzner (Almanya, AB): uygulama sunucusu ve veritabanı burada barındırılır.",
            "Yetkili kamu kurumları: yalnız kanunen zorunlu olduğunda.",
          ],
          "OpenAI ve Resend ABD'de bulunduğundan bu paylaşımlar kişisel verilerin yurt dışına aktarılması anlamına gelir (KVKK m. 9; GDPR 5. bölüm). Verilerini satmayız ve reklam için kullanmayız.",
        ],
      },
      {
        h: "5. Çerezler ve yerel depolama",
        body: [
          "Analitik, reklam ya da üçüncü taraf izleme çerezi kullanmıyoruz; sayfalarda izleme kodu yok. Yalnız hizmetin çalışması için gerekenler var:",
          [
            "Oturum çerezi: giriş yapmış kalman için (zorunlu).",
            "Dil çerezi (munchlens_locale): seçtiğin dili 1 yıl hatırlar.",
            "Tema tercihi: tarayıcının yerel depolama alanında tutulur.",
          ],
        ],
      },
      {
        h: "6. Ne kadar saklıyoruz",
        body: [
          "Hesap, profil ve kayıtların hesabın açık kaldığı sürece saklanır. Hesabını silmemizi istersen hesabın ve ona bağlı tüm kayıtlar (öğün, kilo, su, plan, tarif, alışveriş listesi, bildirim aboneliği) en geç 30 gün içinde silinir. Yemek fotoğrafları hiç saklanmaz. Günlük hak sayaçları ertesi gün silinir.",
        ],
      },
      {
        h: "7. Hakların",
        body: [
          "KVKK m. 11 uyarınca şu haklara sahipsin:",
          [
            "Kişisel verilerinin işlenip işlenmediğini öğrenmek ve işlendiyse bilgi istemek,",
            "İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenmek,",
            "Yurt içinde ya da yurt dışında aktarıldığı üçüncü kişileri bilmek,",
            "Eksik ya da yanlış işlendiyse düzeltilmesini istemek,",
            "Silinmesini ya da yok edilmesini istemek,",
            "Düzeltme ve silme işlemlerinin aktarıldığı üçüncü kişilere bildirilmesini istemek,",
            "Yalnız otomatik sistemlerle analiz edilmesi sonucu aleyhine bir sonuç çıkmasına itiraz etmek,",
            "Kanuna aykırı işleme nedeniyle zarara uğrarsan zararın giderilmesini istemek.",
          ],
          "GDPR kapsamındaysan ayrıca verilerine erişme, düzeltme, silme, işlemeyi kısıtlama, veri taşınabilirliği, itiraz ve rızanı geri alma hakların vardır. Şikâyetini Türkiye'de Kişisel Verileri Koruma Kurulu'na, AB'de bulunduğun ülkenin veri koruma otoritesine iletebilirsin.",
        ],
      },
      {
        h: "8. Haklarını nasıl kullanırsın",
        body: [
          [
            "Profil bilgilerini Profil sayfasından düzeltebilirsin.",
            "Son 90 günün öğün kayıtlarını Analizler sayfasından CSV dosyası olarak indirebilirsin.",
            "Uygulamada şu an hesap silme düğmesi yok. Hesap silme, verilerinin tam kopyası ve diğer tüm talepler için kayıtlı e-posta adresinden info@mountlayer.com adresine yaz.",
          ],
          "Taleplerini en geç 30 gün içinde ücretsiz olarak sonuçlandırırız (KVKK m. 13).",
        ],
      },
      {
        h: "9. Güvenlik",
        body: [
          "Bağlantılar şifrelidir (HTTPS). Şifreler tek yönlü özet olarak saklanır. Veritabanına yalnız yetkili kişiler erişebilir.",
        ],
      },
      {
        h: "10. Yaş sınırı",
        body: ["MunchLens 16 yaşından küçükler için tasarlanmamıştır."],
      },
      {
        h: "11. Değişiklikler",
        body: [
          "Bu metni hizmet değiştikçe güncelleriz. Güncel sürüm her zaman bu sayfadadır; tarih en üstte yazar.",
        ],
      },
    ],
  },

  en: {
    title: "Privacy and Personal Data Notice",
    cap: "Privacy",
    updated: "Last updated: December 2026",
    intro:
      "This notice explains which personal data is processed when you use MunchLens, why, who it is shared with, and your rights under Turkey's Personal Data Protection Law No. 6698 (KVKK) and the EU General Data Protection Regulation (GDPR).",
    sections: [
      {
        h: "1. Data controller",
        body: [
          "MunchLens is provided by Mountlayer. Mountlayer is the data controller for your personal data.",
          "Contact: info@mountlayer.com",
        ],
      },
      {
        h: "2. What data we process",
        body: [
          [
            "Account details: your email address and name. If you sign up with email, your password is stored only as a one-way hash (bcrypt); the password itself is not stored.",
            "Google sign-in: the name, email, profile photo link, Google account ID and session tokens that Google shares.",
            "Profile and health data: age, sex, height, weight, target weight, your goal (lose, keep, gain), activity level, diet preference, allergies, calorie and nutrient goals, and the weight entries you add over time.",
            "Usage records: meal logs (food name, portion, calories and nutrients, logging method, barcode), water logs, saved recipes, weekly plans, shopping lists, streaks and badges, language, theme and unit preference, referral code.",
            "Meal photos: sent only for analysis. They are not stored on MunchLens servers; analysis happens in memory and the photo is not written to disk or storage.",
            "Notifications: if you allow notifications, your browser's push subscription (address and encryption keys).",
            "Daily allowance counter: a counter linked to your user ID that tracks your daily analysis allowance. It is deleted automatically the next day.",
          ],
        ],
      },
      {
        h: "3. Why we process it and the legal basis",
        body: [
          [
            "To create your account, sign you in and provide the service: entering into and performing a contract (KVKK art. 5/2-c; GDPR art. 6(1)(b)).",
            "Health data (height, weight, age, sex, target weight, activity, diet preference, allergies): to calculate your calorie and nutrient goals and offer suitable suggestions. The legal basis is your explicit consent (KVKK art. 6; GDPR art. 9(2)(a)). You give it with a separate checkbox when creating your profile.",
            "Sending a welcome email: performance of a contract.",
            "Security, abuse prevention and daily limits: legitimate interest (KVKK art. 5/2-f; GDPR art. 6(1)(f)).",
            "Legal obligations: compliance with a legal obligation (KVKK art. 5/2-ç; GDPR art. 6(1)(c)).",
          ],
          "You can withdraw your explicit consent at any time by writing to info@mountlayer.com. If you do, we delete your health data; your calorie goal cannot be calculated without it, so profile features stop working.",
        ],
      },
      {
        h: "4. Who we share it with",
        body: [
          [
            "OpenAI (USA): your meal photo for photo analysis (GPT-4o model); your calorie goal, goal, diet preference, allergies and the ingredients you type for meal plans and recipe suggestions (GPT-4o mini model). Your name and email are not sent. Under OpenAI's API terms this data is not used for model training and may be kept for up to 30 days for abuse monitoring.",
            "Resend (USA): your email address and name, to send the welcome email.",
            "Google: only if you sign in with Google, for authentication.",
            "Food databases (Open Food Facts, Edamam, Spoonacular): only the search term, barcode or ingredient is sent; no identity data.",
            "Hetzner (Germany, EU): the application server and database are hosted here.",
            "Competent authorities: only when required by law.",
          ],
          "Because OpenAI and Resend are in the USA, this sharing is a transfer of personal data abroad (KVKK art. 9; GDPR Chapter V). We do not sell your data or use it for advertising.",
        ],
      },
      {
        h: "5. Cookies and local storage",
        body: [
          "We use no analytics, advertising or third-party tracking cookies, and there is no tracking code on our pages. Only what the service needs:",
          [
            "Session cookie: keeps you signed in (required).",
            "Language cookie (munchlens_locale): remembers your language for 1 year.",
            "Theme preference: kept in your browser's local storage.",
          ],
        ],
      },
      {
        h: "6. How long we keep it",
        body: [
          "Your account, profile and records are kept while your account is open. If you ask us to delete your account, it and all linked records (meals, weight, water, plans, recipes, shopping lists, push subscription) are deleted within 30 days. Meal photos are never stored. Daily counters are deleted the next day.",
        ],
      },
      {
        h: "7. Your rights",
        body: [
          "Under KVKK art. 11 you have the right to:",
          [
            "learn whether your personal data is processed and request information about it,",
            "learn the purpose of processing and whether it is used accordingly,",
            "know the third parties it is transferred to in Turkey or abroad,",
            "request correction if it is incomplete or inaccurate,",
            "request deletion or destruction,",
            "request that corrections and deletions be notified to those third parties,",
            "object to a result against you that arises solely from automated analysis,",
            "claim compensation if you suffer damage from unlawful processing.",
          ],
          "If the GDPR applies to you, you also have the rights of access, rectification, erasure, restriction, data portability, objection and withdrawal of consent. You can complain to the Turkish Personal Data Protection Board, or to the data protection authority of your country in the EU.",
        ],
      },
      {
        h: "8. How to use your rights",
        body: [
          [
            "You can correct your profile on the Profile page.",
            "You can download the last 90 days of meal logs as a CSV file from the Analytics page.",
            "There is currently no delete-account button in the app. For account deletion, a full copy of your data and any other request, write to info@mountlayer.com from your registered email address.",
          ],
          "We resolve requests free of charge within 30 days (KVKK art. 13).",
        ],
      },
      {
        h: "9. Security",
        body: [
          "Connections are encrypted (HTTPS). Passwords are stored as one-way hashes. Only authorised people can access the database.",
        ],
      },
      {
        h: "10. Age limit",
        body: ["MunchLens is not designed for children under 16."],
      },
      {
        h: "11. Changes",
        body: [
          "We update this notice as the service changes. The current version is always on this page, with the date at the top.",
        ],
      },
    ],
  },

  es: {
    title: "Aviso de privacidad y protección de datos",
    cap: "Privacidad",
    updated: "Última actualización: diciembre de 2026",
    intro:
      "Este aviso explica qué datos personales se tratan cuando usas MunchLens, por qué, con quién se comparten y tus derechos según la Ley turca de Protección de Datos Personales n.º 6698 (KVKK) y el Reglamento General de Protección de Datos de la UE (RGPD).",
    sections: [
      {
        h: "1. Responsable del tratamiento",
        body: [
          "MunchLens es un servicio de Mountlayer. Mountlayer es el responsable del tratamiento de tus datos personales.",
          "Contacto: info@mountlayer.com",
        ],
      },
      {
        h: "2. Qué datos tratamos",
        body: [
          [
            "Datos de la cuenta: tu correo electrónico y tu nombre. Si te registras con correo, tu contraseña se guarda solo como un hash unidireccional (bcrypt); la contraseña en sí no se guarda.",
            "Inicio de sesión con Google: el nombre, el correo, el enlace a la foto de perfil, el ID de la cuenta de Google y los tokens de sesión que comparte Google.",
            "Perfil y datos de salud: edad, sexo, altura, peso, peso objetivo, tu objetivo (perder, mantener, ganar), nivel de actividad, preferencia alimentaria, alergias, objetivos de calorías y nutrientes, y los registros de peso que añades.",
            "Registros de uso: comidas registradas (nombre, porción, calorías y nutrientes, método de registro, código de barras), agua, recetas guardadas, planes semanales, listas de la compra, rachas e insignias, preferencia de idioma, tema y unidades, código de invitación.",
            "Fotos de comida: se envían solo para el análisis. No se guardan en los servidores de MunchLens; el análisis se hace en memoria y la foto no se escribe en disco ni en almacenamiento.",
            "Notificaciones: si las permites, la suscripción push de tu navegador (dirección y claves de cifrado).",
            "Contador diario: un contador vinculado a tu ID de usuario para controlar tus análisis diarios. Se borra solo al día siguiente.",
          ],
        ],
      },
      {
        h: "3. Para qué y con qué base jurídica",
        body: [
          [
            "Crear tu cuenta, iniciar sesión y prestar el servicio: celebración y ejecución de un contrato (KVKK art. 5/2-c; RGPD art. 6.1.b).",
            "Datos de salud (altura, peso, edad, sexo, peso objetivo, actividad, preferencia alimentaria, alergias): para calcular tus objetivos de calorías y nutrientes y darte sugerencias adecuadas. La base jurídica es tu consentimiento explícito (KVKK art. 6; RGPD art. 9.2.a), que das con una casilla aparte al crear tu perfil.",
            "Enviar el correo de bienvenida: ejecución del contrato.",
            "Seguridad, prevención de abusos y límites diarios: interés legítimo (KVKK art. 5/2-f; RGPD art. 6.1.f).",
            "Obligaciones legales: cumplimiento de una obligación legal (KVKK art. 5/2-ç; RGPD art. 6.1.c).",
          ],
          "Puedes retirar tu consentimiento explícito en cualquier momento escribiendo a info@mountlayer.com. Si lo haces, borramos tus datos de salud; sin ellos no se puede calcular tu objetivo de calorías y las funciones del perfil dejan de funcionar.",
        ],
      },
      {
        h: "4. Con quién los compartimos",
        body: [
          [
            "OpenAI (EE. UU.): tu foto de comida para el análisis (modelo GPT-4o); tu objetivo de calorías, tu objetivo, preferencia alimentaria, alergias y los ingredientes que escribes para planes de comidas y sugerencias de recetas (modelo GPT-4o mini). No se envían tu nombre ni tu correo. Según las condiciones de la API de OpenAI, estos datos no se usan para entrenar modelos y pueden conservarse hasta 30 días para controlar abusos.",
            "Resend (EE. UU.): tu correo y tu nombre, para enviar el correo de bienvenida.",
            "Google: solo si inicias sesión con Google, para la autenticación.",
            "Bases de datos de alimentos (Open Food Facts, Edamam, Spoonacular): solo se envía el término buscado, el código de barras o el ingrediente; ningún dato de identidad.",
            "Hetzner (Alemania, UE): aquí se alojan el servidor de la aplicación y la base de datos.",
            "Autoridades competentes: solo cuando la ley lo exige.",
          ],
          "Como OpenAI y Resend están en EE. UU., esto supone una transferencia internacional de datos (KVKK art. 9; RGPD capítulo V). No vendemos tus datos ni los usamos para publicidad.",
        ],
      },
      {
        h: "5. Cookies y almacenamiento local",
        body: [
          "No usamos cookies analíticas, publicitarias ni de seguimiento de terceros, y no hay código de seguimiento en nuestras páginas. Solo lo necesario:",
          [
            "Cookie de sesión: mantiene tu sesión iniciada (necesaria).",
            "Cookie de idioma (munchlens_locale): recuerda tu idioma durante 1 año.",
            "Preferencia de tema: se guarda en el almacenamiento local de tu navegador.",
          ],
        ],
      },
      {
        h: "6. Cuánto tiempo los conservamos",
        body: [
          "Tu cuenta, perfil y registros se conservan mientras la cuenta esté abierta. Si nos pides borrar tu cuenta, se borran ella y todos sus registros (comidas, peso, agua, planes, recetas, listas, suscripción push) en un plazo de 30 días. Las fotos de comida nunca se guardan. Los contadores diarios se borran al día siguiente.",
        ],
      },
      {
        h: "7. Tus derechos",
        body: [
          "Según el art. 11 de la KVKK tienes derecho a:",
          [
            "saber si se tratan tus datos personales y pedir información,",
            "conocer la finalidad del tratamiento y si se usan conforme a ella,",
            "conocer los terceros a los que se transfieren, en Turquía o en el extranjero,",
            "pedir su corrección si son incompletos o inexactos,",
            "pedir su supresión o destrucción,",
            "pedir que las correcciones y supresiones se comuniquen a esos terceros,",
            "oponerte a un resultado en tu contra derivado solo de un análisis automatizado,",
            "reclamar una indemnización si sufres daños por un tratamiento ilícito.",
          ],
          "Si te aplica el RGPD, también tienes los derechos de acceso, rectificación, supresión, limitación, portabilidad, oposición y retirada del consentimiento. Puedes reclamar ante la Autoridad turca de Protección de Datos Personales o ante la autoridad de protección de datos de tu país en la UE.",
        ],
      },
      {
        h: "8. Cómo ejercer tus derechos",
        body: [
          [
            "Puedes corregir tu perfil en la página Perfil.",
            "Puedes descargar tus comidas de los últimos 90 días en CSV desde la página Análisis.",
            "Por ahora la aplicación no tiene un botón para borrar la cuenta. Para borrar la cuenta, obtener una copia completa de tus datos o cualquier otra solicitud, escribe a info@mountlayer.com desde tu correo registrado.",
          ],
          "Resolvemos las solicitudes gratis en un plazo de 30 días (KVKK art. 13).",
        ],
      },
      {
        h: "9. Seguridad",
        body: [
          "Las conexiones están cifradas (HTTPS). Las contraseñas se guardan como hash unidireccional. Solo las personas autorizadas acceden a la base de datos.",
        ],
      },
      {
        h: "10. Edad mínima",
        body: ["MunchLens no está pensado para menores de 16 años."],
      },
      {
        h: "11. Cambios",
        body: [
          "Actualizamos este aviso cuando cambia el servicio. La versión vigente está siempre en esta página, con la fecha arriba.",
        ],
      },
    ],
  },

  fr: {
    title: "Avis de confidentialité et de protection des données",
    cap: "Confidentialité",
    updated: "Dernière mise à jour : décembre 2026",
    intro:
      "Cet avis explique quelles données personnelles sont traitées lorsque tu utilises MunchLens, pourquoi, avec qui elles sont partagées et quels sont tes droits selon la loi turque n° 6698 sur la protection des données personnelles (KVKK) et le Règlement général sur la protection des données de l'UE (RGPD).",
    sections: [
      {
        h: "1. Responsable du traitement",
        body: [
          "MunchLens est fourni par Mountlayer. Mountlayer est le responsable du traitement de tes données personnelles.",
          "Contact : info@mountlayer.com",
        ],
      },
      {
        h: "2. Données traitées",
        body: [
          [
            "Compte : ton adresse e-mail et ton nom. Si tu t'inscris par e-mail, ton mot de passe est conservé uniquement sous forme de hachage à sens unique (bcrypt) ; le mot de passe lui-même n'est pas conservé.",
            "Connexion Google : le nom, l'e-mail, le lien de la photo de profil, l'identifiant du compte Google et les jetons de session partagés par Google.",
            "Profil et données de santé : âge, sexe, taille, poids, poids cible, ton objectif (perdre, maintenir, prendre), niveau d'activité, préférence alimentaire, allergies, objectifs caloriques et nutritionnels, et les pesées que tu ajoutes.",
            "Historique d'utilisation : repas enregistrés (nom, portion, calories et nutriments, méthode d'enregistrement, code-barres), eau, recettes sauvegardées, plans hebdomadaires, listes de courses, séries et badges, préférences de langue, de thème et d'unités, code de parrainage.",
            "Photos de repas : envoyées uniquement pour l'analyse. Elles ne sont pas conservées sur les serveurs de MunchLens ; l'analyse se fait en mémoire et la photo n'est écrite ni sur disque ni dans un stockage.",
            "Notifications : si tu les autorises, l'abonnement push de ton navigateur (adresse et clés de chiffrement).",
            "Compteur quotidien : un compteur lié à ton identifiant pour suivre tes analyses du jour. Il est supprimé automatiquement le lendemain.",
          ],
        ],
      },
      {
        h: "3. Finalités et bases légales",
        body: [
          [
            "Créer ton compte, te connecter et fournir le service : conclusion et exécution d'un contrat (KVKK art. 5/2-c ; RGPD art. 6.1.b).",
            "Données de santé (taille, poids, âge, sexe, poids cible, activité, préférence alimentaire, allergies) : pour calculer tes objectifs caloriques et nutritionnels et te proposer des suggestions adaptées. La base légale est ton consentement explicite (KVKK art. 6 ; RGPD art. 9.2.a), donné par une case distincte lors de la création du profil.",
            "Envoyer l'e-mail de bienvenue : exécution du contrat.",
            "Sécurité, prévention des abus et limites quotidiennes : intérêt légitime (KVKK art. 5/2-f ; RGPD art. 6.1.f).",
            "Obligations légales : respect d'une obligation légale (KVKK art. 5/2-ç ; RGPD art. 6.1.c).",
          ],
          "Tu peux retirer ton consentement explicite à tout moment en écrivant à info@mountlayer.com. Dans ce cas, nous supprimons tes données de santé ; ton objectif calorique ne peut plus être calculé et les fonctions du profil cessent de fonctionner.",
        ],
      },
      {
        h: "4. Avec qui nous les partageons",
        body: [
          [
            "OpenAI (États-Unis) : ta photo de repas pour l'analyse (modèle GPT-4o) ; ton objectif calorique, ton objectif, ta préférence alimentaire, tes allergies et les ingrédients que tu saisis pour les plans de repas et suggestions de recettes (modèle GPT-4o mini). Ton nom et ton e-mail ne sont pas envoyés. Selon les conditions de l'API d'OpenAI, ces données ne servent pas à entraîner les modèles et peuvent être conservées jusqu'à 30 jours pour la détection des abus.",
            "Resend (États-Unis) : ton e-mail et ton nom, pour l'e-mail de bienvenue.",
            "Google : uniquement si tu te connectes avec Google, pour l'authentification.",
            "Bases de données alimentaires (Open Food Facts, Edamam, Spoonacular) : seuls le terme recherché, le code-barres ou l'ingrédient sont envoyés ; aucune donnée d'identité.",
            "Hetzner (Allemagne, UE) : le serveur de l'application et la base de données y sont hébergés.",
            "Autorités compétentes : uniquement lorsque la loi l'exige.",
          ],
          "OpenAI et Resend étant aux États-Unis, ce partage constitue un transfert de données à l'étranger (KVKK art. 9 ; RGPD chapitre V). Nous ne vendons pas tes données et ne les utilisons pas à des fins publicitaires.",
        ],
      },
      {
        h: "5. Cookies et stockage local",
        body: [
          "Nous n'utilisons aucun cookie d'analyse, de publicité ou de suivi tiers, et nos pages ne contiennent aucun code de suivi. Seulement ce dont le service a besoin :",
          [
            "Cookie de session : te garde connecté (nécessaire).",
            "Cookie de langue (munchlens_locale) : mémorise ta langue pendant 1 an.",
            "Préférence de thème : conservée dans le stockage local de ton navigateur.",
          ],
        ],
      },
      {
        h: "6. Durée de conservation",
        body: [
          "Ton compte, ton profil et ton historique sont conservés tant que le compte est ouvert. Si tu nous demandes de supprimer ton compte, celui-ci et tout l'historique lié (repas, poids, eau, plans, recettes, listes, abonnement push) sont supprimés sous 30 jours. Les photos de repas ne sont jamais conservées. Les compteurs quotidiens sont supprimés le lendemain.",
        ],
      },
      {
        h: "7. Tes droits",
        body: [
          "Selon l'art. 11 de la KVKK, tu as le droit de :",
          [
            "savoir si tes données personnelles sont traitées et demander des informations,",
            "connaître la finalité du traitement et vérifier qu'elles sont utilisées en conséquence,",
            "connaître les tiers auxquels elles sont transférées, en Turquie ou à l'étranger,",
            "demander leur rectification si elles sont incomplètes ou inexactes,",
            "demander leur suppression ou leur destruction,",
            "demander que les rectifications et suppressions soient notifiées à ces tiers,",
            "t'opposer à un résultat défavorable issu uniquement d'une analyse automatisée,",
            "demander réparation si tu subis un dommage du fait d'un traitement illicite.",
          ],
          "Si le RGPD s'applique à toi, tu disposes aussi des droits d'accès, de rectification, d'effacement, de limitation, de portabilité, d'opposition et de retrait du consentement. Tu peux saisir l'Autorité turque de protection des données personnelles ou l'autorité de protection des données de ton pays dans l'UE.",
        ],
      },
      {
        h: "8. Exercer tes droits",
        body: [
          [
            "Tu peux corriger ton profil sur la page Profil.",
            "Tu peux télécharger tes repas des 90 derniers jours en CSV depuis la page Analyses.",
            "L'application n'a pas encore de bouton de suppression de compte. Pour supprimer ton compte, obtenir une copie complète de tes données ou toute autre demande, écris à info@mountlayer.com depuis ton adresse e-mail enregistrée.",
          ],
          "Nous traitons les demandes gratuitement sous 30 jours (KVKK art. 13).",
        ],
      },
      {
        h: "9. Sécurité",
        body: [
          "Les connexions sont chiffrées (HTTPS). Les mots de passe sont conservés sous forme de hachage à sens unique. Seules les personnes autorisées accèdent à la base de données.",
        ],
      },
      {
        h: "10. Âge minimum",
        body: ["MunchLens n'est pas conçu pour les moins de 16 ans."],
      },
      {
        h: "11. Modifications",
        body: [
          "Nous mettons cet avis à jour lorsque le service évolue. La version en vigueur se trouve toujours sur cette page, avec la date en haut.",
        ],
      },
    ],
  },
};
