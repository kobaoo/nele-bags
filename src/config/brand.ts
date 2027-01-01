/** Единственное место, где хранятся название, контакты и цвета магазина. */
export const brand = {
  name: "nelé",
  handle: "nele.bags",
  url: "https://nele.bags",
  city: "Астана",
  country: "Казахстан",
  address: "Астана, адрес шоурума уточняется",
  established: 2026,
  /** TODO: заменить заглушку на настоящий номер (только цифры, с кодом страны). */
  whatsapp: "77000000000",
  instagram: "https://instagram.com/nele.bags",
  threads: "https://www.threads.net/@nele.bags",
  currency: "₸",
  collection: "Коллекция зимы 2027",
  colors: {
    paper: "#F5F3EF",
    paper2: "#ECE8E1",
    ink: "#10131A",
    inkSoft: "#4A5060",
    accent: "#0047AB",
    accentDark: "#00307A",
    sky: "#C9D6F2",
  },
} as const;
