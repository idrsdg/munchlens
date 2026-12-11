import type { Locale } from "@/lib/i18n";
import type { LegalDoc } from "./types";

/** Kullanım Koşulları. Türkçe metin esastır; diğer diller çeviridir. Fiyat ya da plan tutarı yazılmaz. */
export const terms: Record<Locale, LegalDoc> = {
  tr: {
    title: "Kullanım Koşulları",
    cap: "Koşullar",
    updated: "Son güncelleme: Aralık 2026",
    intro:
      "Bu koşullar MunchLens'in kullanımını düzenler. MunchLens'i Mountlayer sunar. Kayıt olarak ya da hizmeti kullanarak bu koşulları kabul etmiş olursun.",
    sections: [
      {
        h: "1. Hizmet",
        body: [
          "MunchLens, yemek fotoğrafından yapay zekâ ile tahmini kalori ve besin değeri çıkaran, öğün, su ve kilo kaydı tutmanı sağlayan, yemek planı ve tarif önerisi sunan bir web uygulamasıdır.",
        ],
      },
      {
        h: "2. Ücretsiz plan ve günlük sınır",
        body: [
          "Şu an yalnız ücretsiz plan var. Fotoğraf analizi ve yapay zekâ önerileri için günlük kullanım sınırı uygulanır; sınır Türkiye saatiyle gece yarısı yenilenir. Sınırları hizmetin sürdürülebilirliği için değiştirebiliriz.",
          "İleride ücretli bir plan sunulabilir. Sunulursa içeriği ve ücreti satın almadan önce açıkça gösterilir; onayın olmadan ücret alınmaz.",
        ],
      },
      {
        h: "3. Tıbbi tavsiye değildir",
        body: [
          "MunchLens'in gösterdiği kalori, besin değeri, porsiyon, hedef, plan ve tarifler tahmindir ve hatalı olabilir. Bunlar tıbbi tavsiye, teşhis ya da tedavi değildir.",
          "Beslenmenle ilgili kararlardan önce, özellikle hamilelik, emzirme, diyabet, yeme bozukluğu, ciddi alerji ya da başka bir sağlık durumun varsa, bir hekime ya da diyetisyene danış. Alerji bilgisi girmen, önerilerin alerjen içermeyeceğini garanti etmez; içerikleri her zaman kendin kontrol et.",
        ],
      },
      {
        h: "4. Hesabın",
        body: [
          "Kayıtta doğru bilgi vermeli ve şifreni güvende tutmalısın. Hesabında yapılan işlemlerden sen sorumlusun. Hesabının izinsiz kullanıldığını düşünürsen hemen info@mountlayer.com adresine yaz.",
        ],
      },
      {
        h: "5. Kabul edilebilir kullanım",
        body: [
          "Hizmeti kullanırken şunları yapmamalısın:",
          [
            "Hukuka aykırı, başkasının haklarını ihlal eden ya da yemekle ilgisi olmayan uygunsuz içerik yüklemek,",
            "Günlük sınırları aşmaya çalışmak, birden çok hesapla sınırları dolanmak,",
            "Otomatik araçlarla toplu istek göndermek, veri kazımak ya da hizmeti aşırı yüklemek,",
            "Güvenlik önlemlerini aşmaya, başka kullanıcıların verilerine erişmeye ya da yazılımı tersine mühendislikle çözmeye çalışmak,",
            "Başkası adına ya da başkasının bilgileriyle hesap açmak.",
          ],
        ],
      },
      {
        h: "6. Fikri haklar ve içeriğin",
        body: [
          "Yüklediğin fotoğraflar ve girdiğin kayıtlar sana aittir. Bunları yalnız hizmeti sunmak için gereken ölçüde işlememize izin verirsin; nasıl işlendiği Gizlilik Metni'nde anlatılır.",
          "MunchLens adı, logosu, tasarımı, yazılımı ve metinleri Mountlayer'a aittir. İzin almadan kopyalanamaz ya da ticari amaçla kullanılamaz.",
        ],
      },
      {
        h: "7. Hizmette değişiklik ve kesinti",
        body: [
          "Hizmetin özelliklerini değiştirebilir, geliştirebilir ya da sonlandırabiliriz. Hizmetin kesintisiz ya da hatasız çalışacağını garanti etmeyiz. Bakım, arıza ya da üçüncü taraf sağlayıcılardaki sorunlar nedeniyle geçici kesintiler olabilir.",
        ],
      },
      {
        h: "8. Sorumluluğun sınırı",
        body: [
          "Ücretsiz plan olduğu gibi sunulur. Kanunun izin verdiği ölçüde, tahminlere dayanarak verdiğin kararlardan, veri kaybından ya da dolaylı zararlardan sorumlu değiliz. Kast ve ağır ihmalden doğan sorumluluk ile tüketici olarak sahip olduğun kanuni haklar saklıdır.",
        ],
      },
      {
        h: "9. Hesabın kapatılması",
        body: [
          "Hesabını istediğin zaman info@mountlayer.com adresine yazarak sildirebilirsin. Bu koşulları ağır biçimde ya da tekrar tekrar ihlal edersen hesabını askıya alabilir ya da kapatabiliriz.",
        ],
      },
      {
        h: "10. Koşullarda değişiklik",
        body: [
          "Bu koşulları güncelleyebiliriz. Güncel sürüm her zaman bu sayfadadır; tarih en üstte yazar. Değişiklikten sonra hizmeti kullanmaya devam etmen güncel koşulları kabul ettiğin anlamına gelir.",
        ],
      },
      {
        h: "11. Uygulanacak hukuk ve yetki",
        body: [
          "Bu koşullara Türkiye Cumhuriyeti hukuku uygulanır. Uyuşmazlıklarda İstanbul mahkemeleri ve icra daireleri yetkilidir. Tüketici olarak tüketici hakem heyetlerine ve tüketici mahkemelerine başvurma hakkın saklıdır.",
        ],
      },
      {
        h: "12. İletişim",
        body: ["Sorular ve talepler için: info@mountlayer.com"],
      },
    ],
  },

  en: {
    title: "Terms of Use",
    cap: "Terms",
    updated: "Last updated: December 2026",
    intro:
      "These terms govern your use of MunchLens. MunchLens is provided by Mountlayer. By signing up or using the service, you accept these terms.",
    sections: [
      {
        h: "1. The service",
        body: [
          "MunchLens is a web app that uses AI to estimate calories and nutrients from a meal photo, lets you log meals, water and weight, and offers meal plans and recipe suggestions.",
        ],
      },
      {
        h: "2. Free plan and daily limit",
        body: [
          "There is currently only a free plan. Photo analysis and AI suggestions have a daily usage limit, which resets at midnight Turkey time. We may change limits to keep the service sustainable.",
          "A paid plan may be offered later. If so, its content and price will be shown clearly before purchase; you will not be charged without your approval.",
        ],
      },
      {
        h: "3. Not medical advice",
        body: [
          "The calories, nutrients, portions, goals, plans and recipes shown by MunchLens are estimates and may be wrong. They are not medical advice, diagnosis or treatment.",
          "Before making decisions about your diet, especially if you are pregnant or breastfeeding, or have diabetes, an eating disorder, a serious allergy or another health condition, consult a doctor or dietitian. Entering allergy information does not guarantee that suggestions are free of allergens; always check ingredients yourself.",
        ],
      },
      {
        h: "4. Your account",
        body: [
          "You must give accurate information when signing up and keep your password safe. You are responsible for activity on your account. If you think your account is being used without permission, write to info@mountlayer.com right away.",
        ],
      },
      {
        h: "5. Acceptable use",
        body: [
          "When using the service you must not:",
          [
            "upload unlawful content, content that infringes others' rights, or inappropriate content unrelated to food,",
            "try to exceed daily limits or get around them with multiple accounts,",
            "send bulk automated requests, scrape data or overload the service,",
            "try to bypass security, access other users' data or reverse engineer the software,",
            "open an account on behalf of, or with the details of, someone else.",
          ],
        ],
      },
      {
        h: "6. Intellectual property and your content",
        body: [
          "The photos you upload and the records you enter belong to you. You allow us to process them only as far as needed to provide the service; how they are processed is described in the Privacy Notice.",
          "The MunchLens name, logo, design, software and texts belong to Mountlayer. They may not be copied or used commercially without permission.",
        ],
      },
      {
        h: "7. Changes and interruptions",
        body: [
          "We may change, improve or discontinue features of the service. We do not guarantee that the service will be uninterrupted or error-free. Maintenance, faults or problems at third-party providers may cause temporary interruptions.",
        ],
      },
      {
        h: "8. Limitation of liability",
        body: [
          "The free plan is provided as is. To the extent permitted by law, we are not liable for decisions you make based on estimates, for data loss or for indirect damages. Liability for intent and gross negligence, and your statutory rights as a consumer, remain unaffected.",
        ],
      },
      {
        h: "9. Closing your account",
        body: [
          "You can have your account deleted at any time by writing to info@mountlayer.com. If you seriously or repeatedly breach these terms, we may suspend or close your account.",
        ],
      },
      {
        h: "10. Changes to these terms",
        body: [
          "We may update these terms. The current version is always on this page, with the date at the top. Continuing to use the service after a change means you accept the updated terms.",
        ],
      },
      {
        h: "11. Governing law and jurisdiction",
        body: [
          "These terms are governed by the laws of the Republic of Turkey. Istanbul courts and enforcement offices have jurisdiction over disputes. As a consumer, your right to apply to consumer arbitration committees and consumer courts remains reserved.",
        ],
      },
      {
        h: "12. Contact",
        body: ["For questions and requests: info@mountlayer.com"],
      },
    ],
  },

  es: {
    title: "Condiciones de uso",
    cap: "Condiciones",
    updated: "Última actualización: diciembre de 2026",
    intro:
      "Estas condiciones regulan el uso de MunchLens. MunchLens es un servicio de Mountlayer. Al registrarte o usar el servicio, aceptas estas condiciones.",
    sections: [
      {
        h: "1. El servicio",
        body: [
          "MunchLens es una aplicación web que estima con IA las calorías y nutrientes a partir de una foto de comida, te permite registrar comidas, agua y peso, y ofrece planes de comidas y sugerencias de recetas.",
        ],
      },
      {
        h: "2. Plan gratuito y límite diario",
        body: [
          "Por ahora solo hay un plan gratuito. El análisis de fotos y las sugerencias de IA tienen un límite de uso diario, que se reinicia a medianoche, hora de Turquía. Podemos cambiar los límites para mantener el servicio.",
          "Más adelante podría ofrecerse un plan de pago. Si es así, su contenido y su precio se mostrarán claramente antes de la compra; no se te cobrará nada sin tu aprobación.",
        ],
      },
      {
        h: "3. No es consejo médico",
        body: [
          "Las calorías, nutrientes, porciones, objetivos, planes y recetas que muestra MunchLens son estimaciones y pueden ser incorrectas. No son consejo médico, diagnóstico ni tratamiento.",
          "Antes de tomar decisiones sobre tu alimentación, sobre todo si estás embarazada o en lactancia, o tienes diabetes, un trastorno alimentario, una alergia grave u otra condición de salud, consulta a un médico o dietista. Indicar tus alergias no garantiza que las sugerencias estén libres de alérgenos; revisa siempre los ingredientes.",
        ],
      },
      {
        h: "4. Tu cuenta",
        body: [
          "Debes dar datos correctos al registrarte y proteger tu contraseña. Eres responsable de la actividad de tu cuenta. Si crees que alguien la usa sin permiso, escribe enseguida a info@mountlayer.com.",
        ],
      },
      {
        h: "5. Uso aceptable",
        body: [
          "Al usar el servicio no debes:",
          [
            "subir contenido ilícito, que vulnere derechos de otros o inapropiado y ajeno a la comida,",
            "intentar superar los límites diarios o eludirlos con varias cuentas,",
            "enviar solicitudes automáticas masivas, extraer datos o sobrecargar el servicio,",
            "intentar saltarte la seguridad, acceder a datos de otros usuarios o aplicar ingeniería inversa al software,",
            "abrir una cuenta en nombre de otra persona o con sus datos.",
          ],
        ],
      },
      {
        h: "6. Propiedad intelectual y tu contenido",
        body: [
          "Las fotos que subes y los registros que introduces son tuyos. Nos permites tratarlos solo en la medida necesaria para prestar el servicio; el Aviso de privacidad explica cómo.",
          "El nombre, el logotipo, el diseño, el software y los textos de MunchLens pertenecen a Mountlayer. No pueden copiarse ni usarse comercialmente sin permiso.",
        ],
      },
      {
        h: "7. Cambios e interrupciones",
        body: [
          "Podemos cambiar, mejorar o retirar funciones del servicio. No garantizamos que funcione sin interrupciones ni errores. El mantenimiento, las averías o problemas de proveedores externos pueden causar interrupciones temporales.",
        ],
      },
      {
        h: "8. Limitación de responsabilidad",
        body: [
          "El plan gratuito se ofrece tal cual. En la medida en que lo permita la ley, no respondemos de las decisiones que tomes basándote en estimaciones, de la pérdida de datos ni de daños indirectos. Quedan a salvo la responsabilidad por dolo o negligencia grave y tus derechos legales como consumidor.",
        ],
      },
      {
        h: "9. Cierre de la cuenta",
        body: [
          "Puedes pedir que borremos tu cuenta en cualquier momento escribiendo a info@mountlayer.com. Si incumples estas condiciones de forma grave o reiterada, podemos suspender o cerrar tu cuenta.",
        ],
      },
      {
        h: "10. Cambios en las condiciones",
        body: [
          "Podemos actualizar estas condiciones. La versión vigente está siempre en esta página, con la fecha arriba. Seguir usando el servicio tras un cambio significa que aceptas las condiciones actualizadas.",
        ],
      },
      {
        h: "11. Ley aplicable y jurisdicción",
        body: [
          "Estas condiciones se rigen por las leyes de la República de Turquía. Los tribunales y oficinas de ejecución de Estambul son competentes para las controversias. Como consumidor, conservas tu derecho a acudir a las comisiones de arbitraje de consumo y a los tribunales de consumo.",
        ],
      },
      {
        h: "12. Contacto",
        body: ["Para preguntas y solicitudes: info@mountlayer.com"],
      },
    ],
  },

  fr: {
    title: "Conditions d'utilisation",
    cap: "Conditions",
    updated: "Dernière mise à jour : décembre 2026",
    intro:
      "Ces conditions régissent l'utilisation de MunchLens. MunchLens est fourni par Mountlayer. En t'inscrivant ou en utilisant le service, tu acceptes ces conditions.",
    sections: [
      {
        h: "1. Le service",
        body: [
          "MunchLens est une application web qui estime par IA les calories et nutriments à partir d'une photo de repas, te permet d'enregistrer repas, eau et poids, et propose des plans de repas et des suggestions de recettes.",
        ],
      },
      {
        h: "2. Offre gratuite et limite quotidienne",
        body: [
          "Il n'existe pour l'instant qu'une offre gratuite. L'analyse photo et les suggestions par IA sont soumises à une limite quotidienne, réinitialisée à minuit, heure de Turquie. Nous pouvons modifier ces limites pour assurer la pérennité du service.",
          "Une offre payante pourra être proposée plus tard. Dans ce cas, son contenu et son prix seront clairement affichés avant l'achat ; aucun paiement ne sera prélevé sans ton accord.",
        ],
      },
      {
        h: "3. Pas un avis médical",
        body: [
          "Les calories, nutriments, portions, objectifs, plans et recettes affichés par MunchLens sont des estimations et peuvent être inexacts. Ce ne sont ni des avis médicaux, ni des diagnostics, ni des traitements.",
          "Avant de prendre des décisions sur ton alimentation, surtout en cas de grossesse, d'allaitement, de diabète, de trouble alimentaire, d'allergie grave ou d'un autre problème de santé, consulte un médecin ou un diététicien. Indiquer tes allergies ne garantit pas que les suggestions soient sans allergènes ; vérifie toujours les ingrédients toi-même.",
        ],
      },
      {
        h: "4. Ton compte",
        body: [
          "Tu dois fournir des informations exactes à l'inscription et protéger ton mot de passe. Tu es responsable de l'activité de ton compte. Si tu penses qu'il est utilisé sans ton autorisation, écris immédiatement à info@mountlayer.com.",
        ],
      },
      {
        h: "5. Utilisation acceptable",
        body: [
          "En utilisant le service, tu ne dois pas :",
          [
            "publier un contenu illicite, portant atteinte aux droits d'autrui ou inapproprié et sans rapport avec la nourriture,",
            "tenter de dépasser les limites quotidiennes ou de les contourner avec plusieurs comptes,",
            "envoyer des requêtes automatisées en masse, extraire des données ou surcharger le service,",
            "tenter de contourner la sécurité, d'accéder aux données d'autres utilisateurs ou de faire de l'ingénierie inverse du logiciel,",
            "ouvrir un compte au nom d'une autre personne ou avec ses informations.",
          ],
        ],
      },
      {
        h: "6. Propriété intellectuelle et ton contenu",
        body: [
          "Les photos que tu envoies et les données que tu saisis t'appartiennent. Tu nous autorises à les traiter uniquement dans la mesure nécessaire pour fournir le service ; l'Avis de confidentialité explique comment.",
          "Le nom, le logo, le design, le logiciel et les textes de MunchLens appartiennent à Mountlayer. Ils ne peuvent être copiés ni utilisés commercialement sans autorisation.",
        ],
      },
      {
        h: "7. Modifications et interruptions",
        body: [
          "Nous pouvons modifier, améliorer ou supprimer des fonctions du service. Nous ne garantissons pas un fonctionnement sans interruption ni erreur. La maintenance, des pannes ou des problèmes chez des prestataires tiers peuvent entraîner des interruptions temporaires.",
        ],
      },
      {
        h: "8. Limitation de responsabilité",
        body: [
          "L'offre gratuite est fournie en l'état. Dans les limites permises par la loi, nous ne sommes pas responsables des décisions prises sur la base d'estimations, des pertes de données ni des dommages indirects. La responsabilité pour faute intentionnelle ou lourde et tes droits légaux de consommateur restent inchangés.",
        ],
      },
      {
        h: "9. Fermeture du compte",
        body: [
          "Tu peux faire supprimer ton compte à tout moment en écrivant à info@mountlayer.com. En cas de manquement grave ou répété à ces conditions, nous pouvons suspendre ou fermer ton compte.",
        ],
      },
      {
        h: "10. Modification des conditions",
        body: [
          "Nous pouvons mettre à jour ces conditions. La version en vigueur se trouve toujours sur cette page, avec la date en haut. Continuer à utiliser le service après une modification vaut acceptation des conditions mises à jour.",
        ],
      },
      {
        h: "11. Droit applicable et juridiction",
        body: [
          "Ces conditions sont régies par le droit de la République de Turquie. Les tribunaux et offices d'exécution d'Istanbul sont compétents pour les litiges. En tant que consommateur, ton droit de saisir les commissions d'arbitrage de la consommation et les tribunaux de la consommation est préservé.",
        ],
      },
      {
        h: "12. Contact",
        body: ["Pour toute question ou demande : info@mountlayer.com"],
      },
    ],
  },
};
