import '../../domain/entities/media.dart';

const egyptMedia = <String, WikiEntry>{
  'giza': WikiEntry(
    photo: RemotePhoto(
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/All_Gizah_Pyramids.jpg?width=1280',
      author: 'Ricardo Liberato',
      license: 'CC BY-SA 2.0',
      sourceUrl:
          'https://commons.wikimedia.org/wiki/File:All_Gizah_Pyramids.jpg',
    ),
    about: SourcedText(
      text:
          'Giza is known for its ancient pyramid complex and nearby monuments.',
      history: '',
      sourceTitle: 'Giza',
      sourceUrl: 'https://en.wikipedia.org/wiki/Giza',
    ),
  ),
  'giza.pyramids': WikiEntry(
    photo: RemotePhoto(
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/All_Gizah_Pyramids.jpg?width=1280',
      author: 'Ricardo Liberato',
      license: 'CC BY-SA 2.0',
      sourceUrl:
          'https://commons.wikimedia.org/wiki/File:All_Gizah_Pyramids.jpg',
    ),
    about: SourcedText(
      text: 'The Giza pyramid complex is an archaeological site on the Giza Plateau.',
      history: '',
      sourceTitle: 'Giza pyramid complex',
      sourceUrl: 'https://en.wikipedia.org/wiki/Giza_pyramid_complex',
    ),
  ),
  'luxor-egypt': WikiEntry(
    photo: RemotePhoto(
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Luxor_Temple_R04.jpg?width=1280',
      author: 'Marc Ryckaert',
      license: 'CC BY 3.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Luxor_Temple_R04.jpg',
    ),
    about: SourcedText(
      text:
          'Luxor is a major centre of ancient Egyptian monuments on the Nile.',
      history: '',
      sourceTitle: 'Luxor',
      sourceUrl: 'https://en.wikipedia.org/wiki/Luxor',
    ),
  ),
  'luxor-egypt.karnak': WikiEntry(
    photo: RemotePhoto(
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Templo_de_Karnak%2C_Luxor%2C_Egipto%2C_2022-04-03%2C_DD_144.jpg?width=1280',
      author: 'Diego Delso',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Templo_de_Karnak,_Luxor,_Egipto,_2022-04-03,_DD_144.jpg',
    ),
    about: SourcedText(
      text: 'The Karnak temple complex includes a large group of ancient religious buildings.',
      history: '',
      sourceTitle: 'Karnak',
      sourceUrl: 'https://en.wikipedia.org/wiki/Karnak',
    ),
  ),
  'aswan': WikiEntry(
    photo: RemotePhoto(
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Aswan%2C_Elephantine%2C_felucca%2C_Egypt%2C_Oct_2004.jpg?width=1280',
      author: 'Przemyslaw “Blueshade” Idzkiewicz',
      license: 'CC BY-SA 2.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Aswan,_Elephantine,_felucca,_Egypt,_Oct_2004.jpg',
    ),
    about: SourcedText(
      text: 'Aswan is a city on the Nile and a gateway to monuments in southern Egypt.',
      history: '',
      sourceTitle: 'Aswan',
      sourceUrl: 'https://en.wikipedia.org/wiki/Aswan',
    ),
  ),
  'aswan.abu-simbel': WikiEntry(
    photo: RemotePhoto(
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Templo_de_Rams%C3%A9s_II%2C_Abu_Simbel%2C_Egipto%2C_2022-04-02%2C_DD_26-28_HDR.jpg?width=1280',
      author: 'Diego Delso',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Templo_de_Rams%C3%A9s_II,_Abu_Simbel,_Egipto,_2022-04-02,_DD_26-28_HDR.jpg',
    ),
    about: SourcedText(
      text: 'Abu Simbel contains two rock-cut temples near the shore of Lake Nasser.',
      history: '',
      sourceTitle: 'Abu Simbel temples',
      sourceUrl: 'https://en.wikipedia.org/wiki/Abu_Simbel_temples',
    ),
  ),
  'alexandria': WikiEntry(
    photo: RemotePhoto(
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bibliotiqa_Alexandria_9_edited.jpg?width=1280',
      author: 'Radomianin (derived from work by Mona Abo-Abda)',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bibliotiqa_Alexandria_9_edited.jpg',
    ),
    about: SourcedText(
      text: 'Alexandria is a Mediterranean port city with a long history and cultural landmarks.',
      history: '',
      sourceTitle: 'Alexandria',
      sourceUrl: 'https://en.wikipedia.org/wiki/Alexandria',
    ),
  ),
  'alexandria.qaitbay': WikiEntry(
    photo: RemotePhoto(
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/%D8%A7%D9%84%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D8%B3%D9%83%D9%86%D8%AF%D8%B1%D9%8A%D8%A9.jpg?width=1280',
      author: 'Summering2018',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:%D8%A7%D9%84%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D8%B3%D9%83%D9%86%D8%AF%D8%B1%D9%8A%D8%A9.jpg',
    ),
    about: SourcedText(
      text:
          'The Citadel of Qaitbay stands at the eastern harbour of Alexandria.',
      history: '',
      sourceTitle: 'Citadel of Qaitbay',
      sourceUrl: 'https://en.wikipedia.org/wiki/Citadel_of_Qaitbay',
    ),
  ),
};
