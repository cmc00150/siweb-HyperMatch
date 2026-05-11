const sectoresData = [
  {
    Sector: "Sector Primario",
    Grupos: [
      {
        Grupo: "Sección A: Agricultura, ganadería, silvicultura y pesca",
        Actividades: [
          "01 - Agricultura, ganadería, caza y servicios relacionados con las mismas",
          "02 - Silvicultura y explotación forestal",
          "03 - Pesca y acuicultura",
        ],
      },
      {
        Grupo: "Sección B: Industrias extractivas",
        Actividades: [
          "05 - Extracción de antracita, hulla, y lignito",
          "06 - Extracción de crudo de petróleo y gas natural",
          "07 - Extracción de minerales metálicos",
          "08 - Otras industrias extractivas",
          "09 - Actividades de apoyo a las industrias extractivas",
        ],
      },
    ],
  },
  {
    Sector: "Sector Secundario",
    Grupos: [
      {
        Grupo: "Sección C: Industria manufacturera",
        Actividades: [
          "10 - Industria alimentaria",
          "11 - Fabricación de bebidas",
          "12 - Industria del tabaco",
          "13 - Industria textil",
          "14 - Confección de prendas de vestir",
          "15 - Industria del cuero y productos relacionados de otros materiales",
          "16 - Industria de la madera y del corcho, excepto muebles; cestería y espartería",
          "17 - Industria del papel",
          "18 - Artes gráficas y reproducción de soportes grabados",
          "19 - Coquerías y refino de petróleo",
          "20 - Industria química",
          "21 - Fabricación de productos farmacéuticos",
          "22 - Fabricación de productos de caucho y plásticos",
          "23 - Fabricación de otros productos minerales no metálicos",
          "24 - Metalurgia",
          "25 - Fabricación de productos metálicos, excepto maquinaria y equipo",
          "26 - Fabricación de productos informáticos, electrónicos y ópticos",
          "27 - Fabricación de material y equipo eléctrico",
          "28 - Fabricación de maquinaria y equipo n.c.o.p.",
          "29 - Fabricación de vehículos de motor, remolques y semirremolques",
          "30 - Fabricación de otro material de transporte",
          "31 - Fabricación de muebles",
          "32 - Otras industrias manufactureras",
          "33 - Reparación, mantenimiento e instalación de maquinaria y equipos",
        ],
      },
      {
        Grupo:
          "Sección D: Suministro de energía eléctrica, gas, vapor y aire acondicionado",
        Actividades: [
          "35 - Suministro de energía eléctrica, gas, vapor y aire acondicionado",
        ],
      },
      {
        Grupo:
          "Sección E: Suministro de agua, actividades de saneamiento, gestión de residuos y descontaminación",
        Actividades: [
          "36 - Captación, depuración y distribución de agua",
          "37 - Recogida y tratamiento de aguas residuales",
          "38 - Actividades de recogida, tratamiento y eliminación de residuos",
          "39 - Actividades de descontaminación y otros servicios de gestión de residuos",
        ],
      },
      {
        Grupo: "Sección F: Construcción",
        Actividades: [
          "41 - Construcción de edificios",
          "42 - Ingeniería civil",
          "43 - Actividades de construcción especializada",
        ],
      },
    ],
  },
  {
    Sector: "Sector Terciario",
    Grupos: [
      {
        Grupo: "Sección G: Comercio al por mayor y al por menor",
        Actividades: [
          "46 - Comercio al por mayor",
          "47 - Comercio al por menor",
        ],
      },
      {
        Grupo: "Sección H: Transporte y almacenamiento",
        Actividades: [
          "49 - Transporte terrestre y por tubería",
          "50 - Transporte marítimo y por vías navegables interiores",
          "51 - Transporte aéreo",
          "52 - Depósito, almacenamiento y actividades auxiliares del transporte",
          "53 - Actividades postales y de mensajería",
        ],
      },
      {
        Grupo: "Sección I: Hostelería",
        Actividades: [
          "55 - Servicios de alojamiento",
          "56 - Servicios de comidas y bebidas",
        ],
      },
      {
        Grupo:
          "Sección S: Actividades artísticas, deportivas y de entretenimiento",
        Actividades: [
          "90 - Actividades de creación artística y artes escénicas",
          "91 - Actividades de bibliotecas, archivos, museos y otras actividades culturales",
          "92 - Actividades de juegos de azar y apuestas",
          "93 - Actividades deportivas, recreativas y de entretenimiento",
        ],
      },
      {
        Grupo: "Sección T: Otros servicios",
        Actividades: [
          "94 - Actividades asociativas",
          "95 - Reparación y mantenimiento de ordenadores, artículos personales y enseres domésticos y vehículos de motor y motocicletas",
          "96 - Servicios personales",
        ],
      },
      {
        Grupo:
          "Sección U: Actividades de los hogares como empleadores de personal doméstico y como productores de bienes y servicios para uso propio",
        Actividades: [
          "97 - Actividades de los hogares como empleadores de personal doméstico",
          "98 - Actividades de los hogares como productores de bienes y servicios para uso propio",
        ],
      },
    ],
  },
  {
    Sector: "Sector Cuaternario",
    Grupos: [
      {
        Grupo:
          "Sección J: Actividades de edición, radiodifusión y producción y distribución de contenidos",
        Actividades: [
          "58 - Edición",
          "59 - Producción cinematográfica, de vídeo y de programas de televisión, grabación de sonido y edición musical",
          "60 - Actividades de programación, radiodifusión, agencias de noticias y otras actividades de distribución de contenidos",
        ],
      },
      {
        Grupo:
          "Sección K: Telecomunicaciones, programación informática, consultoría, infraestructura informática y otros servicios de información",
        Actividades: [
          "61 - Telecomunicaciones",
          "62 - Programación informática, consultoría y otras actividades relacionadas con la informática",
          "63 - Infraestructura informática, procesamiento de datos, hosting y otras actividades de servicios de información",
        ],
      },
      {
        Grupo: "Sección L: Actividades financieras y de seguros",
        Actividades: [
          "64 - Servicios financieros, excepto seguros y fondos de pensiones",
          "65 - Seguros, reaseguros y planes de pensiones, excepto seguridad social obligatoria",
          "66 - Actividades auxiliares a los servicios financieros y a los seguros",
        ],
      },
      {
        Grupo: "Sección M: Actividades inmobiliarias",
        Actividades: ["68 - Actividades inmobiliarias"],
      },
    ],
  },
  {
    Sector: "Servicios Profesionales y Públicos",
    Grupos: [
      {
        Grupo: "Sección N: Actividades profesionales, científicas y técnicas",
        Actividades: [
          "69 - Actividades jurídicas y de contabilidad",
          "70 - Actividades de las sedes centrales y consultoría de gestión empresarial",
          "71 - Servicios técnicos de arquitectura e ingeniería; ensayos y análisis técnicos",
          "72 - Investigación y desarrollo",
          "73 - Publicidad, estudios de mercado, relaciones públicas y comunicación",
          "74 - Otras actividades profesionales, científicas y técnicas",
          "75 - Actividades veterinarias",
        ],
      },
      {
        Grupo: "Sección O: Actividades administrativas y servicios auxiliares",
        Actividades: [
          "77 - Actividades de alquiler",
          "78 - Actividades relacionadas con el empleo",
          "79 - Actividades de agencias de viajes, operadores turísticos, servicios de reservas y actividades relacionadas",
          "80 - Servicios de investigación y seguridad",
          "81 - Servicios a edificios y actividades de jardinería",
          "82 - Actividades administrativas de oficina y otras actividades auxiliares a las empresas",
        ],
      },
      {
        Grupo:
          "Sección P: Administración pública y defensa; seguridad social obligatoria",
        Actividades: [
          "84 - Administración pública y defensa; seguridad social obligatoria",
        ],
      },
      {
        Grupo: "Sección Q: Educación",
        Actividades: ["85 - Educación"],
      },
      {
        Grupo: "Sección R: Actividades sanitarias y de servicios sociales",
        Actividades: [
          "86 - Actividades sanitarias",
          "87 - Asistencia en establecimientos residenciales",
          "88 - Actividades de servicios sociales sin alojamiento",
        ],
      },
      {
        Grupo: "Sección V: Organismos extraterritoriales",
        Actividades: [
          "99 - Actividades de organizaciones y organismos extraterritoriales",
        ],
      },
    ],
  },
] as const;

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Mn}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getSectorBySlug(slug: string) {
  return sectoresData.find((s) => slugify(s.Sector) === slug) ?? null;
}

export function getAllSectors() {
  return sectoresData;
}

export type Sector = (typeof sectoresData)[number];
