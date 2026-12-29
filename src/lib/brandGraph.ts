const url = "https://teacher-sathi.online/";
const publisher = {"@id": url + "#organization"};
const identity = {name: "TeacherSathi", alternateName: "Teacher Sathi", url};

export const brandGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization", ...publisher, ...identity,
      logo: url + "icons/icon-512.png",
      sameAs: ["https://www.linkedin.com/company/teacher-sathi/"],
      areaServed: "IN",
    },
    {"@type": "WebSite", "@id": url + "#website", ...identity, publisher},
    {
      "@type": "WebApplication", "@id": url + "#app", ...identity, publisher,
      applicationCategory: "EducationalApplication", operatingSystem: "Web",
      audience: {"@type": "EducationalAudience", educationalRole: "Teacher"},
      inLanguage: ["en-IN", "hi-IN"],
    },
  ],
};
