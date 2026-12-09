export type Wedding = {
  bride: string;
  groom: string;
  date: string;
  nikahTime: string;
  receptionTime: string;
  venue: string;
  address: string;
  mapUrl: string;
  intro: string;
  familyText: string;
  coverImage: string;
  gallery: string[];
  musicUrl: string;
  language: "en" | "ml";
  accent: string;
  published: boolean;
};

export const defaultWedding: Wedding = {
  bride: "Sumayya Salim",
  groom: "Muhsin S. R",
  date: "2027-01-10",
  nikahTime: "11:30 AM – 12:00 NOON",
  receptionTime: "",
  venue: "Gago Convention Centre, Kadakkal",
  address: "Kadakkal, Kerala, India",
  mapUrl: "https://maps.google.com/?q=Gago+Convention+Centre+Kadakkal",
  intro: "Together with our families, we invite you to celebrate the beginning of our new journey.",
  familyText: "With the blessings of our family and friends.",
  coverImage: "",
  gallery: [],
  musicUrl: "",
  language: "en",
  accent: "#1e6547",
  published: true
};
