/** "Wat is populair op Indeed?" op de uitgelogde startpagina (overgenomen uit de referentie). */
export interface PopularColumn {
  title: string;
  /** 'query': zoekt op de term; 'location': zoekt in die plaats. */
  kind: 'query' | 'location';
  items: string[];
}

export const POPULAR_COLUMNS: PopularColumn[] = [
  {
    title: 'Populaire zoekopdrachten',
    kind: 'query',
    items: ['60', "'S Gravendeel", 'Administratief Medewerker Parttime Zwolle', 'Advocaat Stagiaire Rotterdam', 'Receptioniste Utrecht', 'Bijbaan Student Arnhem', 'Gamma Spijkenisse', 'Remote', 'Horeca Utrecht', 'Callcenter', 'Engineer Utrecht (Provincie)', 'Kledingwinkel Zoetermeer', 'Vue Js', 'Sociaal Werker Mbo 4 Rotterdam', 'Thuiswerk', 'C#', 'Zwolle Parttime', 'Weekend Bijbaan Rotterdam', 'Nt2 Docent', "'S Gravenmoer", 'Marketeer Zwolle', 'Project Manager It', "'S Gravenpolder", "'T Zand", 'Doktersassistente Bergen Op Zoom', 'Druten', 'It Support Utrecht (Provincie)', 'Full Stack', 'Freelance Remote', 'Offshore Zonder Ervaring'],
  },
  {
    title: 'Populaire vacatures',
    kind: 'query',
    items: ['Stage Commerciële Economie', 'Remote Appointment Setting', 'Volledig Thuiswerken Remote', 'Regulatory Affairs Medical Device', 'Overledenenverzorger', 'Wetenschappelijk Onderzoeker Psychologie', 'Vue Js', 'Fwg 55 Cao Vvt', 'Stage Finance', 'C#', 'Remote Assistant', 'Bijbaan It', 'Risk Management', 'Bijbaan Kinderen', 'Nt2 Docent', 'Junior Landschapsontwerper', 'Administratief Medewerker Remote', 'Marketing Remote', 'Project Manager It', 'Netherlands English Speaking Project Coordinator', 'Remote Work From Home', 'Huiskamerassistente', 'Druten', 'Full Stack', 'Pastoraal Medewerker', 'Freelance Remote', 'Medewerker Gamma', 'Binnenvaart Matroos', 'Digitale Marketing', 'Thuisondersteuner'],
  },
  {
    title: 'Populaire locaties',
    kind: 'location',
    items: ['Tilburg', 'Heemskerk', 'Hardenberg', 'Rotterdam', 'Doetinchem', 'Eindhoven', 'Waddinxveen', 'Breda', 'Barendrecht', 'Heerlen', 'Oss', 'Groningen', 'Gouda', 'Sneek', 'Oosterhout', 'Veenendaal', 'Limburg', 'Assen', 'Gorinchem', 'Ede', 'Alphen Aan Den Rijn', 'Spijkenisse', 'Amersfoort', 'Almelo', 'Roermond', 'Maastricht', 'Wageningen', 'Capelle Aan Den Ijssel', 'Harderwijk', 'Nieuwegein'],
  },
  {
    title: 'Populaire bedrijven',
    kind: 'query',
    items: ['Ggd', 'H&M', 'Primark', 'Umcg', 'Microsoft', 'Kentalis', 'Ikea', 'Staatsbosbeheer', 'Sligro', 'Tata Steel', 'Stewardess, Klm', 'Douglas', 'Aldi', 'Brandweer', 'Dji', 'Nike', 'Shoeby', 'Dhl', 'Bol Com, Chat', 'Postnl', 'Mango', 'Bergman Clinics', 'Amazon', 'Coa', 'Fletcher Hotels', 'Rituals', 'Etos', 'Basic Fit', 'Rabobank'],
  },
];
