// Everything about the Erasmus+ project behind Youth-niverse: organisations, team and EU funding.
// Edit this file to update the Project page, the partner strip on the homepage and the footer.
// Logos live in public/logos (PNG with transparent background or SVG works best).

export const project = {
  // Official project title and details, shown on the Project page when filled in.
  title: '',
  number: '',
  dates: '',
  place: '',

  funding: {
    logo: 'logos/erasmus-plus.png',
    logoAlt: 'Co-funded by the Erasmus+ Programme of the European Union',
    // Name of the National Agency that granted the project, e.g. the Erasmus+ National Agency of the applicant's country.
    grantingAuthority: '',
  },

  organisations: [
    {
      name: 'Rico',
      short: 'Rico',
      country: '',
      logo: 'logos/rico.png',
      links: [],
    },
    {
      name: 'Culture Craze',
      short: 'Culture Craze',
      country: 'NL',
      logo: null,
      links: [{ type: 'instagram', url: 'https://www.instagram.com/culturecraze.nl/' }],
    },
    {
      name: 'Akdeniz Üçüncü Göz Eğitim ve Gençlik Derneği',
      short: 'Akdeniz Üçüncü Göz',
      country: 'TR',
      logo: null,
      links: [{ type: 'website', url: 'https://www.thirdeyemed.org.tr/' }],
    },
    {
      name: 'Euralcobendas',
      short: 'Euralcobendas',
      country: 'ES',
      logo: null,
      links: [{ type: 'instagram', url: 'https://www.instagram.com/euralcobendas/' }],
    },
    {
      name: 'Klub ljubiteljev računalniških iger gamingHOUSE',
      short: 'gamingHOUSE',
      country: 'SI',
      logo: null,
      links: [{ type: 'website', url: 'https://gaminghouse.si/index.php?lang=en' }],
    },
  ],

  // Team members: { name, country: 'MK', organisation: 'Culture Craze', role: 'Participant', instagram: 'handle' }
  // Only add people who agreed to be shown publicly.
  team: [],
};

export function euDisclaimer() {
  const authority = project.funding.grantingAuthority || 'the granting authority';
  return `Co-funded by the European Union. Views and opinions expressed are however those of the author(s) only and do not necessarily reflect those of the European Union or ${authority}. Neither the European Union nor ${project.funding.grantingAuthority ? authority : 'the granting authority'} can be held responsible for them.`;
}
