export const CATEGORIAS = [
  {
    titulo: "Materiales",
    subcategorias: [
      {
        nombre: "Metales",
        items: ["Acero", "Aluminio", "Cobre", "Aleaciones preciosas"],
      },
      {
        nombre: "Madera",
        items: ["Macizo", "Tableros", "Maderas técnicas", "Recicladas"],
      },
      {
        nombre: "Vidrio",
        items: ["Templado", "Laminado", "Cristalería industrial"],
      },
      {
        nombre: "Plásticos",
        items: ["Termoplásticos", "Resinas", "Bioplásticos"],
      },
      {
        nombre: "Textiles",
        items: ["Telas técnicas", "Fibras de carbono", "Compuestos"],
      },
      {
        nombre: "Pétreos y Cerámicos",
        items: ["Mármol", "Hormigón", "Cerámica técnica"],
      },
    ],
  },
  {
    titulo: "Modalidad",
    subcategorias: [
      { nombre: "Artesanal", items: [] },
      { nombre: "A medida", items: [] },
      { nombre: "A granel", items: [] },
      { nombre: "Al por mayor", items: [] },
      { nombre: "Prototipado", items: [] },
      { nombre: "Marca Blanca", items: [] },
    ],
  },
  {
    titulo: "Logística",
    subcategorias: [
      { nombre: "Stock Permanente", items: [] },
      { nombre: "Bajo Pedido", items: [] },
      { nombre: "Distribución Exclusiva", items: [] },
      {
        nombre: "Transporte y Fletes",
        items: ["Marítimo", "Terrestre", "Última milla"],
      }, // Añadido para las empresas logísticas
    ],
  },
  {
    titulo: "Naturaleza",
    subcategorias: [
      {
        nombre: "Software",
        items: ["SaaS", "Cloud", "Inteligencia Artificial", "ERP"],
      }, // Ampliado con tags del seed
      { nombre: "Físico", items: [] },
      { nombre: "Embebido", items: [] },
      { nombre: "Servicio digital", items: [] },
      { nombre: "Híbrido", items: [] },
    ],
  },
  // ==========================================
  // NUEVAS CATEGORÍAS (Para soportar el Seed Data)
  // ==========================================
  {
    titulo: "Sectores e Industria",
    subcategorias: [
      {
        nombre: "Agricultura y Alimentación",
        items: [
          "Aceite y AOVE",
          "Cárnicos y Embutidos",
          "Hortalizas y Frutas",
          "Bebidas y Bodegas",
          "Agricultura Ecológica",
        ],
      },
      {
        nombre: "Construcción e Infraestructura",
        items: ["Obra Civil", "Edificación", "Reformas", "Instalaciones"],
      },
      {
        nombre: "Servicios B2B",
        items: [
          "Asesoría y Consultoría",
          "Artes Gráficas e Imprenta",
          "Limpieza Industrial",
          "Hostelería y Catering Corporativo",
        ],
      },
      {
        nombre: "Energía y Medioambiente",
        items: [
          "Energías Renovables",
          "Instalaciones Solares",
          "Reciclaje",
          "Gestión de Residuos",
        ],
      },
      {
        nombre: "Química y Salud",
        items: [
          "Agroquímicos y Fertilizantes",
          "Suministros Médicos",
          "Equipos de Protección (EPIS)",
        ],
      },
      {
        nombre: "Manufactura y Producción",
        items: [
          "Mobiliario y Carpintería",
          "Textil y Confección",
          "Cerámica y Materiales",
        ],
      },
    ],
  },
] as const;

export type CategoriaGroup = (typeof CATEGORIAS)[number];
export type Subcategoria = CategoriaGroup["subcategorias"][number];

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Mn}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getCategoriaBySlug(slug: string) {
  return CATEGORIAS.find((c) => slugify(c.titulo) === slug) ?? null;
}

export function getAllCategorias() {
  return CATEGORIAS;
}
