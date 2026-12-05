/**
 * Our publications. Add new ones to the list; the research page renders them in order.
 * TODO (team): fill in `authors` and `abstract` for BD Eye-Doc (spec §10).
 */
export type Publication = {
  id: string;
  title: string;
  /** Empty until the team supplies the author list. */
  authors: string[];
  venue: string;
  venueShort: string;
  location: string;
  conferenceDates: string;
  /** ISO date the paper appeared in IEEE Xplore. */
  publishedOnline: string;
  year: number;
  doi: string;
  publisher: string;
  /** null until supplied: never paraphrase a paper we have not read. */
  abstract: string | null;
  featured: boolean;
};

export const publications: Publication[] = [
  {
    id: "bd-eye-doc",
    title:
      "BD Eye-Doc: When Computer Vision Meets Conversational AI for Scalable Eye Disease Screening in Bangladesh",
    authors: [],
    venue:
      "2026 IEEE 2nd International Conference on Quantum Photonics, Artificial Intelligence & Networking (QPAIN)",
    venueShort: "IEEE QPAIN 2026",
    location: "Chittagong, Bangladesh",
    conferenceDates: "16–18 April 2026",
    publishedOnline: "2026-06-11",
    year: 2026,
    doi: "10.1109/QPAIN69676.2026.11546216",
    publisher: "IEEE",
    abstract: null,
    featured: true,
  },
];

export const doiUrl = (doi: string) => `https://doi.org/${doi}`;
