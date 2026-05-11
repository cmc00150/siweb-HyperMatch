export interface CCAA {
  name: string;
  provincias: string[];
}

export const CCAA_LIST: CCAA[] = [
  {
    name: "Andalucía",
    provincias: [
      "Almería",
      "Cádiz",
      "Córdoba",
      "Granada",
      "Huelva",
      "Jaén",
      "Málaga",
      "Sevilla",
    ],
  },
  { name: "Aragón", provincias: ["Huesca", "Teruel", "Zaragoza"] },
  {
    name: "Cataluña",
    provincias: ["Barcelona", "Girona", "Lleida", "Tarragona"],
  },
  { name: "Madrid", provincias: ["Madrid"] },
  { name: "País Vasco", provincias: ["Álava", "Gipuzkoa", "Bizkaia"] },
  {
    name: "Comunidad Valenciana",
    provincias: ["Alicante", "Castellón", "Valencia"],
  },
  {
    name: "Castilla y León",
    provincias: ["Burgos", "León", "Salamanca", "Valladolid", "Zamora"],
  },
  {
    name: "Galicia",
    provincias: ["A Coruña", "Lugo", "Ourense", "Pontevedra"],
  },
];
