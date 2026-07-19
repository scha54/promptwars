// Local GenAI Simulation Engine for StadiaFlow 2026

export interface FanQueryResponse {
  answer: string;
  languageDetected: string;
  audioDuration?: number; // Simulated voice file duration
}

export interface DispatchPlan {
  priority: 'low' | 'medium' | 'high' | 'critical';
  mitigationSteps: string[];
  staffMessage: string;
  fanAlert: string;
  estimatedResolution: string; // e.g. "12 mins"
}

export interface SimulationPlan {
  title: string;
  severity: 'info' | 'warning' | 'danger';
  operationalActions: string[];
  fanAnnouncement: string;
  signageDirectives: string;
  volunteerDeployment: string;
}

// Translations dictionary for common UI labels or template components
const TRANSLATIONS: Record<string, Record<string, string>> = {
  en: {
    greeting: "Hello! I am your FIFA World Cup 2026 AI Concierge. How can I help you navigate the stadium today?",
    gate_not_found: "I couldn't locate that specific gate. Standard Gates A through F are active today.",
    general_help: "For assistance, please visit any Information Booth near Gate B or Gate D.",
    restroom_accessible: "Accessible restrooms are located at Section 102, 118, 204, and 232. All have automatic doors and braille signage.",
    bag_policy: "FIFA security policy allows clear bags up to 12\"x6\"x12\". Small clutch purses (4.5\"x6.5\") are permitted. Backpacks are prohibited.",
    food_vegan: "Vegan options are available at 'Green Field Eats' in Section 112 and 'Global Flavors' near Gate D.",
    metro_transit: "Metro Line 1 (Green Line) leaves every 4 minutes from the Stadium Transit Plaza. Shuttle bus routes run to all designated parking lots.",
  },
  es: {
    greeting: "¡Hola! Soy tu Conserje de IA de la Copa Mundial de la FIFA 2026. ¿Cómo te puedo ayudar a navegar por el estadio hoy?",
    gate_not_found: "No pude localizar esa puerta específica. Las puertas estándar A a F están activas hoy.",
    general_help: "Para obtener ayuda, visita cualquier puesto de información cerca de la Puerta B o la Puerta D.",
    restroom_accessible: "Los baños accesibles se encuentran en las secciones 102, 118, 204 y 232. Todos cuentan con puertas automáticas y señalización en braille.",
    bag_policy: "La política de seguridad de la FIFA permite bolsas transparentes de hasta 12\"x6\"x12\". Se permiten bolsos de mano pequeños (4.5\"x6.5\"). Las mochilas están prohibidas.",
    food_vegan: "Las opciones veganas están disponibles en 'Green Field Eats' en la Sección 112 y 'Global Flavors' cerca de la Puerta D.",
    metro_transit: "La Línea 1 del Metro (Línea Verde) sale cada 4 minutos desde la Plaza de Tránsito del Estadio. Hay rutas de autobús lanzadera a todos los estacionamientos designados.",
  },
  fr: {
    greeting: "Bonjour ! Je suis votre Concierge IA de la Coupe du Monde de la FIFA 2026. Comment puis-je vous aider dans le stade aujourd'hui ?",
    gate_not_found: "Je n'ai pas pu localiser cette porte spécifique. Les portes standard A à F sont actives aujourd'hui.",
    general_help: "Pour obtenir de l'aide, veuillez visiter n'importe quel stand d'information près de la porte B ou D.",
    restroom_accessible: "Des toilettes accessibles sont situées dans les sections 102, 118, 204 et 232. Toutes disposent de portes automatiques et d'une signalisation en braille.",
    bag_policy: "La politique de sécurité de la FIFA autorise les sacs transparents jusqu'à 12\"x6\"x12\". Les petits sacs à main (4,5\"x6,5\") sont autorisés. Les sacs à dos sont interdits.",
    food_vegan: "Des options végétaliennes sont disponibles chez 'Green Field Eats' dans la section 112 et 'Global Flavors' près de la porte D.",
    metro_transit: "La ligne 1 du métro (ligne verte) part toutes les 4 minutes de la place de transit du stade. Des navettes desservent tous les parkings désignés.",
  },
  de: {
    greeting: "Hallo! Ich bin Ihr KI-Concierge für die FIFA Fussball-Weltmeisterschaft 2026. Wie kann ich Ihnen heute im Stadion helfen?",
    gate_not_found: "Ich konnte dieses spezielle Tor nicht finden. Die Standardtore A bis F sind heute geöffnet.",
    general_help: "Wenn Sie Hilfe benötigen, wenden Sie sich bitte an einen der Informationsstände in der Nähe von Tor B oder D.",
    restroom_accessible: "Barrierefreie Toiletten befinden sich in den Abschnitten 102, 118, 204 und 232. Alle verfügen über automatische Türen und Brailleschrift.",
    bag_policy: "Die Sicherheitsrichtlinien der FIFA erlauben durchsichtige Taschen bis zu einer Größe von 12\"x6\"x12\". Kleine Handtaschen (4,5\"x6,5\") sind erlaubt. Rucksäcke sind verboten.",
    food_vegan: "Vegane Optionen gibt es bei 'Green Field Eats' in Sektion 112 und 'Global Flavors' in der Nähe von Tor D.",
    metro_transit: "Die U-Bahn-Linie 1 (Grüne Linie) fährt alle 4 Minuten vom Stadium Transit Plaza ab. Shuttlebusse verkehren zu allen ausgewiesenen Parkplätzen.",
  },
  ar: {
    greeting: "مرحباً! أنا المساعد الذكي لكأس العالم لكرة القدم 2026. كيف يمكنني مساعدتك في التنقل داخل الملعب اليوم؟",
    gate_not_found: "لم أتمكن من العثور على هذه البوابة بالتحديد. البوابات العادية من A إلى F نشطة اليوم.",
    general_help: "للحصول على المساعدة، يرجى زيارة أي مقصورة معلومات بالقرب من البوابة B أو البوابة D.",
    restroom_accessible: "توجد دورات مياه مجهزة لذوي الاحتياجات الخاصة في الأقسام 102 و 118 و 204 و 232. تحتوي جميعها على أبواب أوتوماتيكية وإرشادات بطريقة برايل.",
    bag_policy: "تسمح سياسة الفيفا الأمنية بالحقائب الشفافة التي يصل حجمها إلى 12x6x12 بوصة. يُسمح بحقائب اليد الصغيرة (4.5x6.5 بوصة). يُمنع إدخال حقائب الظهر.",
    food_vegan: "تتوفر خيارات نباتية في مطعم 'Green Field Eats' في القسم 112 و'Global Flavors' بالقرب من البوابة D.",
    metro_transit: "ينطلق الخط الأول للمترو (الخط الأخضر) كل 4 دقائق من ساحة النقل العام بالملعب. تتوفر حافلات مكوكية لجميع مواقف السيارات المحددة.",
  },
  pt: {
    greeting: "Olá! Sou o seu Concierge de IA da Copa do Mundo FIFA 2026. Como posso ajudar você a navegar no estádio hoje?",
    gate_not_found: "Não consegui localizar esse portão específico. Os portões padrão A a F estão ativos hoje.",
    general_help: "Para obter assistência, visite qualquer Balcão de Informações perto do Portão B ou Portão D.",
    restroom_accessible: "Os banheiros acessíveis estão localizados nas Seções 102, 118, 204 e 232. Todos possuem portas automáticas e sinalização em braile.",
    bag_policy: "A política de segurança da FIFA permite bolsas transparentes de até 12\"x6\"x12\". Bolsas de mão pequenas (4,5\"x6,5\") são permitidas. Mochilas são proibidas.",
    food_vegan: "Opções veganas estão disponíveis no 'Green Field Eats' na Seção 112 e no 'Global Flavors' perto do Portão D.",
    metro_transit: "A Linha 1 do Metrô (Linha Verde) parte a cada 4 minutos da Praça de Trânsito do Estádio. Ônibus circulares atendem a todos os estacionamentos designados.",
  }
};

export const getGreeting = (lang: string): string => {
  const dictionary = TRANSLATIONS[lang] || TRANSLATIONS.en;
  return dictionary.greeting;
};

// Generates simulated conversational responses based on keyword analysis
export const queryConcierge = (query: string, lang: string): FanQueryResponse => {
  const lowerQuery = query.toLowerCase();
  const dictionary = TRANSLATIONS[lang] || TRANSLATIONS.en;
  let answer = "";

  // Intent: Restroom / Toilet / WC + Accessible / Handicap
  if ((lowerQuery.includes('restroom') || lowerQuery.includes('toilet') || lowerQuery.includes('wc') || lowerQuery.includes('baño') || lowerQuery.includes('toilette') || lowerQuery.includes('bad') || lowerQuery.includes('حمام') || lowerQuery.includes('banheiro')) && 
      (lowerQuery.includes('access') || lowerQuery.includes('wheelchair') || lowerQuery.includes('handicap') || lowerQuery.includes('disab') || lowerQuery.includes('silla') || lowerQuery.includes('fauteuil') || lowerQuery.includes('rollstuhl') || lowerQuery.includes('احتياجات') || lowerQuery.includes('cadeira'))) {
    answer = dictionary.restroom_accessible;
  }
  // Intent: Restroom general
  else if (lowerQuery.includes('restroom') || lowerQuery.includes('toilet') || lowerQuery.includes('wc') || lowerQuery.includes('baño') || lowerQuery.includes('toilette') || lowerQuery.includes('bad') || lowerQuery.includes('حمام') || lowerQuery.includes('banheiro')) {
    if (lang === 'es') answer = "Hay baños públicos en los niveles inferiores y superiores cerca de cada puerta. La Sección 110 tiene las líneas más cortas en este momento.";
    else if (lang === 'fr') answer = "Des toilettes sont disponibles aux niveaux inférieur et supérieur près de chaque porte. La section 110 a les files d'attente les plus courtes actuellement.";
    else if (lang === 'de') answer = "Toiletten befinden sich auf der unteren und oberen Ebene in der Nähe jedes Tors. In Sektion 110 gibt es derzeit die kürzesten Wartezeiten.";
    else if (lang === 'ar') answer = "تتوفر دورات المياه في المستويين السفلي والعلوي بالقرب من كل بوابة. القسم 110 يحتوي حاليًا على أقصر طوابير انتظار.";
    else if (lang === 'pt') answer = "Há banheiros nos níveis inferior e superior perto de cada portão. A Seção 110 tem as filas mais curtas no momento.";
    else answer = "Restrooms are available on lower and upper concourses near every gate. Section 110 has the shortest queues currently.";
  }
  // Intent: Bag policy / Security
  else if (lowerQuery.includes('bag') || lowerQuery.includes('security') || lowerQuery.includes('purse') || lowerQuery.includes('backpack') || lowerQuery.includes('mochila') || lowerQuery.includes('sac') || lowerQuery.includes('tasche') || lowerQuery.includes('حقيب') || lowerQuery.includes('mala')) {
    answer = dictionary.bag_policy;
  }
  // Intent: Vegan / Food / Drink
  else if (lowerQuery.includes('vegan') || lowerQuery.includes('vegetarian') || lowerQuery.includes('food') || lowerQuery.includes('eat') || lowerQuery.includes('drink') || lowerQuery.includes('comida') || lowerQuery.includes('nourriture') || lowerQuery.includes('essen') || lowerQuery.includes('طعام') || lowerQuery.includes('comer')) {
    answer = dictionary.food_vegan;
  }
  // Intent: Metro / Bus / Transit / Park
  else if (lowerQuery.includes('metro') || lowerQuery.includes('bus') || lowerQuery.includes('transit') || lowerQuery.includes('train') || lowerQuery.includes('park') || lowerQuery.includes('transport') || lowerQuery.includes('subway') || lowerQuery.includes('estacion') || lowerQuery.includes('shuttle') || lowerQuery.includes('مترو') || lowerQuery.includes('حافلة')) {
    answer = dictionary.metro_transit;
  }
  // Intent: Specific gates
  else if (lowerQuery.includes('gate a') || lowerQuery.includes('gate b') || lowerQuery.includes('gate c') || lowerQuery.includes('gate d') || lowerQuery.includes('gate e') || lowerQuery.includes('gate f') || lowerQuery.includes('puerta') || lowerQuery.includes('porte') || lowerQuery.includes('tor ') || lowerQuery.includes('بوابة') || lowerQuery.includes('portão')) {
    if (lowerQuery.includes('gate a') || lowerQuery.includes('portão a')) {
      answer = lang === 'es' ? "La Puerta A es la entrada principal norte, conectada directamente al estacionamiento del lote A." : "Gate A is the main North entrance, connected directly to parking Lot A.";
    } else if (lowerQuery.includes('gate c') || lowerQuery.includes('portão c')) {
      answer = lang === 'es' ? "La Puerta C da acceso directo a las Secciones de Concurrencia de los niveles 100 y 200." : "Gate C provides direct access to the 100-level and 200-level concourses.";
    } else {
      answer = lang === 'es' ? "Las puertas están ubicadas simétricamente alrededor del estadio. Por favor siga la señalización iluminada de color verde." : "Gates are located symmetrically around the stadium. Please follow the green illuminated directional signage.";
    }
  }
  // Fallback
  else {
    if (lang === 'es') {
      answer = `Interesante pregunta sobre "${query}". Según los protocolos de la Copa Mundial de la FIFA 2026, te recomiendo consultar las señales digitales de la arena o dirigirte a la puerta C, donde nuestro personal de operaciones tiene traductores en vivo y soporte presencial.`;
    } else if (lang === 'fr') {
      answer = `Question intéressante concernant "${query}". Conformément aux protocoles de la Coupe du Monde de la FIFA 2026, je vous suggère de vérifier les écrans d'orientation ou de vous rendre à la porte C, où notre équipe d'assistance dispose de traducteurs en direct.`;
    } else if (lang === 'de') {
      answer = `Interessante Frage zu "${query}". Gemäß den Richtlinien der FIFA Fussball-Weltmeisterschaft 2026 empfehle ich Ihnen, die digitalen Wegweiser zu prüfen oder sich zu Tor C zu begeben, wo unser Support-Team Ihnen persönlich weiterhelfen kann.`;
    } else if (lang === 'ar') {
      answer = `سؤال مهم بخصوص "${query}". وفقًا للوائح كأس العالم 2026، ننصحك بمراجعة اللوحات الإرشادية الرقمية أو التوجه إلى البوابة C حيث تتوفر ترجمة مباشرة وفريق دعم ميداني.`;
    } else if (lang === 'pt') {
      answer = `Pergunta interessante sobre "${query}". De acordo com os regulamentos da Copa do Mundo FIFA 2026, recomendo verificar as telas digitais de sinalização ou ir até o Portão C, onde nossa equipe operacional oferece suporte multilíngue presencial.`;
    } else {
      answer = `Interesting question about "${query}". According to the FIFA World Cup 2026 operations manual, we suggest reviewing the digital wayfinding signages in your concourse or visiting Gate C, where our volunteer services have live coordinators to assist you.`;
    }
  }

  // Audio duration represents a text-to-speech simulation
  const audioDuration = Math.max(3, Math.min(12, Math.round(answer.length / 15)));

  return {
    answer,
    languageDetected: lang.toUpperCase(),
    audioDuration
  };
};

// Incident Analyzer for Stadium Organizers
export const analyzeIncident = (details: string): DispatchPlan => {
  const lowerDetails = details.toLowerCase();
  
  let priority: DispatchPlan['priority'] = 'medium';
  let mitigationSteps: string[] = [];
  let staffMessage = "";
  let fanAlert = "";
  let estimatedResolution = "10 mins";

  if (lowerDetails.includes('medical') || lowerDetails.includes('injury') || lowerDetails.includes('collapse') || lowerDetails.includes('heart') || lowerDetails.includes('faint')) {
    priority = 'critical';
    mitigationSteps = [
      "Alert Stadium Medical Response Team (SMRT) in Sector Red Zone.",
      "Clear pathway in Section 112 for stretcher access.",
      "Inform nearby stewards to manage surrounding crowd and maintain calm.",
      "Track ambulance ETA to Bay 4."
    ];
    staffMessage = "[CRITICAL MEDICAL EMERGENCY] Medic Team 3, deploy immediately to Section 112, Row 15, Seat 8. A fan has collapsed. Bring AED and oxygen.";
    fanAlert = "Medical staff are responding to an event in Section 112. Please keep aisles clear to allow responders to pass quickly.";
    estimatedResolution = "5 mins";
  } 
  else if (lowerDetails.includes('spill') || lowerDetails.includes('water') || lowerDetails.includes('slip') || lowerDetails.includes('trash') || lowerDetails.includes('cleaning')) {
    priority = 'low';
    mitigationSteps = [
      "Notify Concourse Cleaning Crew Zone B.",
      "Place yellow warning slip-signs around the zone.",
      "Mop liquid and dry surface immediately.",
      "Clear warning signages once complete."
    ];
    staffMessage = "[DISPATCH - CLEANING] Custodial Crew 2, liquid spill reported near concession stand 'Taco Field' (Section 104). Please clean and place caution signage.";
    fanAlert = ""; // Low-priority cleaning incidents don't need a fan alert
    estimatedResolution = "8 mins";
  } 
  else if (lowerDetails.includes('congestion') || lowerDetails.includes('crowd') || lowerDetails.includes('gate') || lowerDetails.includes('turnstile') || lowerDetails.includes('line')) {
    priority = 'high';
    mitigationSteps = [
      "Configure digital billboard at Concourse Gate B to suggest Gate A (2 min walk).",
      "Deploy crowd management stewards to redirect fans verbally.",
      "Open auxiliary turnstiles 8-12 at Gate B.",
      "Monitor transit arrivals."
    ];
    staffMessage = "[HIGH CROWD DENSITY] Operations team at Gate B: queues are exceeding 15 minutes. Open Turnstiles 11 & 12 and update LED signages to route to Gate A.";
    fanAlert = "High traffic at Gate B. Save time by using Gate A (North) or Gate C (East) which currently have wait times under 3 minutes.";
    estimatedResolution = "15 mins";
  } 
  else {
    // Default incident handling
    priority = 'medium';
    mitigationSteps = [
      "Dispatch nearest field volunteers to assess the situation.",
      "Keep operations camera focused on the area.",
      "Document incident state and update command room."
    ];
    staffMessage = `[OPS DISPATCH] Field team near Section ${lowerDetails.match(/\d+/) || '100'}: check and report on reported issue: "${details}"`;
    fanAlert = "";
    estimatedResolution = "10 mins";
  }

  return {
    priority,
    mitigationSteps,
    staffMessage,
    fanAlert,
    estimatedResolution
  };
};

// Crowd Simulation & Emergency Planning Sandbox
export const runCrowdSimulation = (scenario: string): SimulationPlan => {
  switch (scenario) {
    case 'weather':
      return {
        title: "Severe Weather Scenario (Heavy Rain & Lightning)",
        severity: 'danger',
        operationalActions: [
          "Activate roof/canopy lighting and drainage systems.",
          "Pause on-pitch pre-game activity if lightning is within 5 miles.",
          "Suspend egress towards outdoor plazas; keep concourses open.",
          "Coordinate with metro to hold trains on standbys."
        ],
        fanAnnouncement: "A weather alert is in effect. For your safety, please remain in the covered concourse areas. Outdoor gates are temporarily held.",
        signageDirectives: "SCREEN WIDE: 'WEATHER DELAY - PLEASE REMAIN UNDER SHELTER'",
        volunteerDeployment: "Mobilize 40 volunteers to direct fans away from roof-dripline zones to central dry pathways."
      };
    case 'metro':
      return {
        title: "Metro Transit Line 1 Outage",
        severity: 'warning',
        operationalActions: [
          "Trigger emergency rideshare / shuttle backup routes.",
          "Adjust traffic signal loops on Stadium Way to prioritize buses.",
          "Open stadium plazas for post-match food trucks to keep fans inside.",
          "Request Metro Line 2 to run double-capacity trains."
        ],
        fanAnnouncement: "Metro Line 1 is experiencing delays. Shuttles are operating to transport hubs from Parking Lot E. Food concessions remain open.",
        signageDirectives: "LED BANNER: 'METRO LINE 1 DELAYS. FREE SHUTTLES RUNNING AT LOT E'",
        volunteerDeployment: "Re-route 25 volunteers from boarding plazas to Shuttle Lot E to handle line organization."
      };
    case 'vip':
      return {
        title: "High-Profile VIP Arrival (Security Protocol)",
        severity: 'info',
        operationalActions: [
          "Deploy security escorts to tunnel 3 entry corridor.",
          "Temporarily restrict fan movement in corridor 3A for 4 minutes.",
          "Activate facial-recognition tracking feeds on VIP access gates.",
          "Reserve elevator shaft 4 for exclusive security transit."
        ],
        fanAnnouncement: "Some corridors near Section 102 are temporarily restricted. Thank you for your cooperation.",
        signageDirectives: "WAYFINDING: 'CORRIDOR 3A CLOSED - PLEASE DETOUR VIA UPPER CONCOURSE'",
        volunteerDeployment: "Assign 6 security stewards to Gate 3 entrances to coordinate escort check-in."
      };
    default:
      return {
        title: "Standard Operational Flow",
        severity: 'info',
        operationalActions: [
          "Maintain normal gate rotation.",
          "Monitor restroom and concession queue logs.",
          "Check transit schedules regularly."
        ],
        fanAnnouncement: "Welcome to the FIFA World Cup 2026! Enjoy the match and follow signs for exits.",
        signageDirectives: "NORMAL OPERATION: 'WELCOME FANS'",
        volunteerDeployment: "Maintain standard volunteer positioning across all sectors."
      };
  }
};

// AI Sustainability Optimizer Recommendations
export const getSustainabilityAlerts = (
  energyLoad: number,
  waterFlow: number,
  wasteFill: number
): { status: 'optimal' | 'warning' | 'alert'; tips: string[] } => {
  const tips: string[] = [];
  let status: 'optimal' | 'warning' | 'alert' = 'optimal';

  if (energyLoad > 85) {
    status = 'warning';
    tips.push("AI Action: Dim concourse secondary LED panels by 20% to shave peak load.");
    tips.push("AI Action: Optimize HVAC setpoints in suites (+1.5°C) to reduce chillers draw.");
  }
  if (waterFlow > 80) {
    status = 'warning';
    tips.push("AI Alert: Water pressure spike detected in Sector West restrooms. Dispatching leak check.");
    tips.push("AI Action: Reduce field sprinkler frequency in upcoming halftime window.");
  }
  if (wasteFill > 75) {
    status = 'alert';
    tips.push("AI Dispatch: Compactors in Zone East are at 80%. Custodial task routed to empty bins.");
    tips.push("AI Action: Broadcast 'Recycling Rewards' notification to active fan devices.");
  }

  if (tips.length === 0) {
    tips.push("All resource systems are operating inside high-efficiency baselines.");
    tips.push("Solar array generating 32% of current concourse base power load.");
  }

  return { status, tips };
};
