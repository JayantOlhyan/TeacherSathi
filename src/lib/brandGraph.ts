const url = "https://teacher-sathi.online/";
const publisher = {"@id": url + "#organization"};
const identity = {name: "TeacherSathi", alternateName: "Teacher Sathi", url};

export const founder = {
  "@type": "Person",
  "@id": url + "about#founder",
  name: "Jayant Olhyan",
  jobTitle: "Founder",
  sameAs: ["https://in.linkedin.com/in/jayant-olhyan"],
};

const organization = {
  "@type": "Organization", ...publisher, ...identity,
  logo: url + "icons/icon-512.png",
  sameAs: ["https://www.linkedin.com/company/teacher-sathi/"],
  areaServed: "IN",
  founder: {"@id": founder["@id"]},
};

export const aboutGraph = {
  "@context": "https://schema.org",
  "@graph": [
    organization, founder,
    {
      "@type": "AboutPage", url: url + "about",
      name: "About TeacherSathi and its founder Jayant Olhyan",
      mainEntity: publisher, mentions: {"@id": founder["@id"]},
    },
  ],
};

export const brandGraph = {
  "@context": "https://schema.org",
  "@graph": [
    organization, founder,
    {"@type": "WebSite", "@id": url + "#website", ...identity, publisher},
    {
      "@type": "WebApplication", "@id": url + "#app", ...identity, publisher,
      applicationCategory: "EducationalApplication", operatingSystem: "Web",
      audience: {"@type": "EducationalAudience", educationalRole: "Teacher"},
      inLanguage: ["en-IN", "hi-IN"],
    },
  ],
};
