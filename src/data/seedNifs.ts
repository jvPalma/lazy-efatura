import { CATEGORY_BUTTONS_MAPPING, NifEntry } from "../types";

const seed = (
  nif: string,
  category: CATEGORY_BUTTONS_MAPPING,
  originalName = "",
  customName = "",
): NifEntry => ({
  nif,
  category,
  originalName,
  customName,
  status: "validated",
  rejectedCategories: [],
});

export const SEED_NIFS: NifEntry[] = [
  seed("501103244", CATEGORY_BUTTONS_MAPPING.Outros, "CONSTRUÇÕES RITES, LDA"),
  seed("502537990", CATEGORY_BUTTONS_MAPPING["Reparacao Automovel"]),
  seed("500958882", CATEGORY_BUTTONS_MAPPING["Reparacao Automovel"]),
  seed("503255572", CATEGORY_BUTTONS_MAPPING.Outros),
  seed("503208426", CATEGORY_BUTTONS_MAPPING.Outros),
  seed("503952230", CATEGORY_BUTTONS_MAPPING.Educacao),
  seed("506434834", CATEGORY_BUTTONS_MAPPING["Reparacao Automovel"]),
  seed(
    "503789372",
    CATEGORY_BUTTONS_MAPPING.Educacao,
    "STAPLES PORTUGAL",
    "STAPLES",
  ),
  seed(
    "510689000",
    CATEGORY_BUTTONS_MAPPING.Outros,
    "STREETFUELS-GESTÃO E SERVIÇOS LDA",
    "Gasolina Cardielos",
  ),
  seed(
    "509473210",
    CATEGORY_BUTTONS_MAPPING["Alimentacao/Hotelaria"],
    "NOEMIA BARBOSA FERREIRA UNIPESSOAL LDA",
    "Talho Lanheses",
  ),
  seed("500781419", CATEGORY_BUTTONS_MAPPING.Outros),
  seed(
    "503933813",
    CATEGORY_BUTTONS_MAPPING.Outros,
    "INFRAESTRUTURAS DE PORTUGAL, S.A.",
    "Portagens / ViaVerde",
  ),
  seed(
    "513137904",
    CATEGORY_BUTTONS_MAPPING["Alimentacao/Hotelaria"],
    "INSPIRE EVASION - LDA",
    "Hotel",
  ),
  seed(
    "513276971",
    CATEGORY_BUTTONS_MAPPING["Alimentacao/Hotelaria"],
    "MIRUT S A",
    "Hotel Lisboa",
  ),
  seed(
    "514038942",
    CATEGORY_BUTTONS_MAPPING.Saude,
    "IRMÃDONA SUPERMERCADOS, UNIPESSOAL, LDA.",
    "Mercadona",
  ),
  seed("500829993", CATEGORY_BUTTONS_MAPPING.Saude),
  seed("502011475", CATEGORY_BUTTONS_MAPPING.Saude),
  seed("501526870", CATEGORY_BUTTONS_MAPPING.Educacao),
  seed("500434077", CATEGORY_BUTTONS_MAPPING["Reparacao Automovel"]),
  seed("500697370", CATEGORY_BUTTONS_MAPPING["Reparacao Automovel"]),
  seed("500052999", CATEGORY_BUTTONS_MAPPING.Outros),
  seed("504296434", CATEGORY_BUTTONS_MAPPING.Ginasio, "MUNICIPIO DA TROFA"),
  seed(
    "244164754",
    CATEGORY_BUTTONS_MAPPING["Alimentacao/Hotelaria"],
    "ANA CRISTINA DA COSTA MARQUES",
  ),
];
