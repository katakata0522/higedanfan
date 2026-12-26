import { pitchNumber } from '../data/fullCatalogSongs';
import { formatApproxBpm } from '../utils/format';

export type ChristmasSongCategory = 'provided' | 'collaboration' | 'yamane';

export interface ChristmasDataSource {
  readonly label: string;
  readonly url: string;
}

export interface ChristmasSongSource {
  readonly label: string;
  readonly purpose: string;
  readonly url: string;
}

export interface ChristmasRelatedSong {
  readonly title: string;
  readonly reason: string;
  readonly kind: 'christmas' | 'catalog';
  readonly id: string;
}

export interface ChristmasSong {
  readonly id: string;
  readonly title: string;
  readonly artist: string;
  readonly album: string;
  readonly releaseDate: string;
  readonly seconds: number | null;
  readonly tempo: number | null;
  readonly tempoSource?: ChristmasDataSource;
  readonly tempoNote?: string;
  readonly low: string | null;
  readonly chest: string | null;
  readonly falsetto: string | null;
  readonly rangeSource?: ChristmasDataSource;
  readonly rangeNote?: string;
  readonly category: ChristmasSongCategory;
  readonly categoryLabel: string;
  readonly roleSummary: string;
  readonly memberLabel: string;
  readonly credits: string;
  readonly tieUp?: string;
  readonly appleArtwork?: {
    readonly trackId: string;
    readonly albumName: string;
    readonly artworkUrl: string;
    readonly appleUrl: string;
  };
  readonly streaming?: {
    readonly spotifyUrl?: string;
    readonly amazonUrl?: string;
  };
  readonly youtubeVideoId?: string;
  readonly youtubeDescription?: string;
  readonly unstreamedNote?: string;
  readonly feature: {
    readonly text: string;
    readonly credit: string;
    readonly kind: 'lyric-quote';
    readonly citeUrl: string;
  };
  readonly overview: readonly string[];
  readonly related: readonly ChristmasRelatedSong[];
  readonly sources: readonly ChristmasSongSource[];
  readonly sourceCaveat: string;
}

export const CHRISTMAS_SONGS: readonly ChristmasSong[] = [
  {
    id: 'travel-fantasista',
    title: 'TRAVEL FANTASISTA',
    artist: '有安杏果',
    album: 'ココロノオト',
    releaseDate: '2017.10.11',
    seconds: 281,
    tempo: 140,
    tempoSource: {
      label: 'KeyTube「TRAVEL FANTASISTA」',
      url: 'https://keytube.net/song/detail/62998',
    },
    low: 'mid2A',
    chest: 'hiD',
    falsetto: null,
    rangeSource: {
      label: 'KeyTube「TRAVEL FANTASISTA」',
      url: 'https://keytube.net/song/detail/62998',
    },
    rangeNote: '音域はKeyTubeの周波数解析による最低音〜最高音の参考値です（地声・裏声の個別記載なし）。',
    category: 'provided',
    categoryLabel: '楽曲提供',
    roleSummary: '作詞・作曲・編曲',
    memberLabel: '藤原聡・Official髭男dism',
    credits: '作詞・作曲：藤原聡 ／ 編曲・演奏：Official髭男dism',
    appleArtwork: {
      trackId: '1289136950',
      albumName: 'ココロノオト',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/56/38/5e/56385ef9-4de5-73c5-f1da-2da6e542c4d4/KICS-3535_1400_72.jpg/600x600bb.jpg',
      appleUrl: 'https://music.apple.com/jp/album/travel-fantasista/1289136669?i=1289136950',
    },
    streaming: {
      amazonUrl: 'https://music.amazon.co.jp/albums/B0767QKFWT?trackAsin=B0767Q3SQ9',
    },
    feature: {
      text: '周到なプランは そんなにうまくはいかなくて\n予想外のアクシデント発生！ それも楽しめばいいじゃない？',
      credit: '— 有安杏果「TRAVEL FANTASISTA」（作詞：藤原聡）',
      kind: 'lyric-quote',
      citeUrl: 'https://www.uta-net.com/song/237383/',
    },
    overview: [
      '華やかなピアノと弾むバンドサウンドが、旅立ちの高揚感を連れてくる。「TRAVEL FANTASISTA」は、有安杏果の1stソロアルバム『ココロノオト』に収められたポップナンバー。藤原聡にとって、他のアーティストの単独作品へ初めて作詞・作曲を手がけた記念すべき提供曲として知られている。',
      '実現のきっかけは、普段からOfficial髭男dismの音楽を聴いていた有安からのオファーだったという。制作にあたっては直接打ち合わせを行い、好きな言葉や普段聴いている音楽、間奏のイメージまで丁寧に共有したうえで形になった。',
      '編曲と演奏もOfficial髭男dismの4人全員が担当し、レコーディングを共にした。バンドのファンキーな呼吸と有安の真っすぐな歌声が重なり合い、インディーズ期ならではの勢いと親しさが弾けている。',
    ],
    related: [
      {
        title: 'Break it down',
        reason: '同じく作詞・作曲を藤原聡、編曲をOfficial髭男dismが手がけた楽曲提供作',
        kind: 'christmas',
        id: 'break-it-down',
      },
      {
        title: 'Tell Me Baby',
        reason: '同じ2017年に発表された、バンドのグルーヴ感が際立つ一曲',
        kind: 'catalog',
        id: 'tell-me-baby',
      },
    ],
    sources: [
      {
        label: '音楽ナタリー 有安杏果『ココロノオト』インタビュー',
        purpose: 'オファーの経緯と藤原聡との打ち合わせ',
        url: 'https://natalie.mu/music/pp/ariyasumomoka/page/2',
      },
      {
        label: 'Apple Music「TRAVEL FANTASISTA」',
        purpose: '収録作品・配信日・演奏時間',
        url: 'https://music.apple.com/jp/album/travel-fantasista/1289136669?i=1289136950',
      },
    ],
    sourceCaveat: '演奏時間・配信日・収録作品名は Apple Music の公開情報をもとに記載しています。提供時のエピソードやコメントは各媒体の公開記事を参照しています。',
  },
  {
    id: 'fake-me-fake-me-out',
    title: 'FAKE ME FAKE ME OUT',
    artist: 'Da-iCE',
    album: 'FAKE ME FAKE ME OUT',
    releaseDate: '2019.04.24',
    seconds: 228,
    tempo: 108,
    tempoSource: {
      label: 'KeyTube「FAKE ME FAKE ME OUT」',
      url: 'https://keytube.net/song/detail/6245',
    },
    low: 'mid1D',
    chest: 'hiB',
    falsetto: 'hiD',
    rangeSource: {
      label: 'J-POP 音域の沼「FAKE ME FAKE ME OUT」',
      url: 'https://vocal-range.com/archives/19560467.html',
    },
    category: 'provided',
    categoryLabel: '楽曲提供',
    roleSummary: '作詞・作曲',
    memberLabel: '藤原聡',
    credits: '作詞・作曲：藤原聡 ／ 編曲：CHOKKAKU',
    tieUp: 'テレビ東京系 ドラマパラビ『癒されたい男』主題歌',
    appleArtwork: {
      trackId: '1457549670',
      albumName: 'FAKE ME FAKE ME OUT - EP',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music123/v4/97/80/6f/97806f59-07f7-fbb0-e712-185e0d6913fa/00602577538391.rgb.jpg/600x600bb.jpg',
      appleUrl: 'https://music.apple.com/jp/album/fake-me-fake-me-out/1457549395?i=1457549670',
    },
    streaming: {
      spotifyUrl: 'https://open.spotify.com/track/1bTednrv5P32tSY6z3Zo0K',
      amazonUrl: 'https://music.amazon.co.jp/albums/B07QTPPQ67?trackAsin=B07QR26G26',
    },
    youtubeVideoId: 'ensP6ecPGns',
    youtubeDescription: 'Da-iCE 公式ミュージックビデオ',
    feature: {
      text: '不平も不満も綺麗に嘘で隠して\n秘密は秘密のままで打ち明けないで',
      credit: '— Da-iCE「FAKE ME FAKE ME OUT」（作詞：藤原聡）',
      kind: 'lyric-quote',
      citeUrl: 'https://www.uta-net.com/song/266803/',
    },
    overview: [
      'タイトなリズムと華やかなシンセブラスが鳴り、夜の街へ駆け出したくなるグルーヴが広がる。「FAKE ME FAKE ME OUT」は、Da-iCEの16thシングルとして2019年に発表された楽曲。藤原聡にとって、男性アーティストへの初めての楽曲提供となった。',
      'イベントやラジオでの共演を通じて交流があったことから、Da-iCEのオファーを受けて制作が実現した。藤原はコメントで、自分なりに感じているDa-iCEの魅力を最大限に発揮できる曲を目指したと語り、完成音源のグルーヴィーでソウルフルな仕上がりにも胸を躍らせている。',
      '編曲を手がけたのはCHOKKAKU。ファンクやR&Bの香りをまとったサウンドの上を、Da-iCEの伸びやかなツインボーカルが軽やかに駆け巡る。テレビ東京系ドラマパラビ『癒されたい男』の主題歌としても親しまれた。',
    ],
    related: [
      {
        title: 'Break it down',
        reason: '同じ2019年に藤原聡が作詞・作曲を手がけた、グルーヴ感あふれる提供曲',
        kind: 'christmas',
        id: 'break-it-down',
      },
      {
        title: 'ノーダウト',
        reason: 'ホーンとファンクのリズムが躍る、ヒゲダンの代表曲',
        kind: 'catalog',
        id: 'no-doubt',
      },
      {
        title: 'Pretender',
        reason: '同じ2019年春に発表された、対照的な表情のシングル',
        kind: 'catalog',
        id: 'pretender',
      },
    ],
    sources: [
      {
        label: 'Skream! Da-iCE「FAKE ME FAKE ME OUT」発表記事',
        purpose: '楽曲提供の経緯と藤原聡のコメント',
        url: 'https://skream.jp/news/2019/03/higedan_fujihara_da-ice_fake_me_fake_me_out.php',
      },
      {
        label: 'Apple Music「FAKE ME FAKE ME OUT」',
        purpose: '収録作品・演奏時間・配信情報',
        url: 'https://music.apple.com/jp/album/fake-me-fake-me-out/1457549395?i=1457549670',
      },
    ],
    sourceCaveat: '演奏時間・配信日・収録作品名は Apple Music の公開情報をもとに記載しています。提供時のエピソードやコメントは各媒体の公開記事を参照しています。',
  },
  {
    id: 'break-it-down',
    title: 'Break it down',
    artist: '鈴木愛理',
    album: 'i',
    releaseDate: '2019.12.18',
    seconds: 207,
    tempo: 110,
    tempoSource: {
      label: 'KeyTube「Break it down」',
      url: 'https://keytube.net/song/detail/10319',
    },
    low: 'mid2A',
    chest: 'hiD#',
    falsetto: null,
    rangeSource: {
      label: 'KeyTube「Break it down」',
      url: 'https://keytube.net/song/detail/10319',
    },
    rangeNote: '音域はKeyTubeの周波数解析による最低音〜最高音の参考値です（地声・裏声の個別記載なし）。',
    category: 'provided',
    categoryLabel: '楽曲提供',
    roleSummary: '作詞・作曲・編曲',
    memberLabel: '藤原聡・Official髭男dism',
    credits: '作詞・作曲：藤原聡 ／ 編曲：Official髭男dism',
    appleArtwork: {
      trackId: '1488080299',
      albumName: 'i',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/4e/16/3f/4e163f7f-f4b3-76aa-a62d-3679fbf766fd/EPCE-7555.jpg/600x600bb.jpg',
      appleUrl: 'https://music.apple.com/jp/album/break-it-down/1488080298?i=1488080299',
    },
    streaming: {
      amazonUrl: 'https://music.amazon.co.jp/albums/B0824MFGJC?trackAsin=B0824MP75R',
    },
    youtubeVideoId: 'e4xyoYIfJTQ',
    youtubeDescription: '鈴木愛理 公式ミュージックビデオ',
    feature: {
      text: 'Break it down it down it down そしてwake me up wake me up\n甘い音で惑わせないで',
      credit: '— 鈴木愛理「Break it down」（作詞：藤原聡）',
      kind: 'lyric-quote',
      citeUrl: 'https://www.uta-net.com/song/279160/',
    },
    overview: [
      '軽やかなカッティングギターと洗練された鍵盤が、恋に揺れる心のテンポを描き出す。「Break it down」は、鈴木愛理の2ndアルバム『i』に収録されたナンバー。作詞・作曲を藤原聡、編曲をOfficial髭男dismが手がけている。',
      'もともとヒゲダンの音楽を好んで聴いていた鈴木が、自身のラジオ番組にメンバーを迎えた縁から実現したコラボ。アルバムの情報解禁前からライブツアーで先行披露されており、鈴木はインタビューで「ぜいたく極まりない感じの曲にしていただいて…！」と振り返っている。',
      '真っすぐすぎず少し遠回しな言葉で切り取る片思いの情景と、間奏前に訪れる心地よい転調が聴きどころ。歌の艶やかさとバンドの遊び心が美しく重なる仕上がりになっている。',
    ],
    related: [
      {
        title: 'FAKE ME FAKE ME OUT',
        reason: '同じ2019年に藤原聡が提供した、ソウルフルなグルーヴが光る楽曲',
        kind: 'christmas',
        id: 'fake-me-fake-me-out',
      },
      {
        title: 'I LOVE...',
        reason: 'グルーヴと細やかなアレンジの変化を楽しめるバンドの代表曲',
        kind: 'catalog',
        id: 'i-love',
      },
    ],
    sources: [
      {
        label: 'HOMINIS 鈴木愛理インタビュー',
        purpose: '楽曲提供の経緯・ライブ先行披露と聴きどころ',
        url: 'https://hominis.media/category/musician/post4727/',
      },
      {
        label: 'Real Sound 藤原聡の提供曲コラム',
        purpose: '楽曲のアレンジと表現の魅力',
        url: 'https://realsound.jp/2019/12/post-465001.html',
      },
      {
        label: 'Apple Music「Break it down」',
        purpose: '収録作品・演奏時間・配信情報',
        url: 'https://music.apple.com/jp/album/break-it-down/1488080298?i=1488080299',
      },
    ],
    sourceCaveat: '演奏時間・配信日・収録作品名は Apple Music の公開情報をもとに記載しています。提供時のエピソードやコメントは各媒体の公開記事を参照しています。',
  },
  {
    id: 'melon-soda',
    title: 'メロンソーダ',
    artist: 'aiko',
    album: 'どうしたって伝えられないから',
    releaseDate: '2021.03.03',
    seconds: 329,
    tempo: 92,
    tempoSource: {
      label: 'KeyTube「メロンソーダ」',
      url: 'https://keytube.net/song/detail/79017',
    },
    tempoNote: '参照資料（KeyTube）では、倍取りで約184 BPMの表記も併記されています（ChordWikiのコード譜では約92 BPM）。',
    low: 'mid2A',
    chest: 'hiD#',
    falsetto: null,
    rangeSource: {
      label: 'KeyTube「メロンソーダ」',
      url: 'https://keytube.net/song/detail/79017',
    },
    rangeNote: '音域はKeyTubeの周波数解析による最低音〜最高音の参考値です（地声・裏声の個別記載なし）。',
    category: 'collaboration',
    categoryLabel: '客演・コラボ',
    roleSummary: '歌唱参加',
    memberLabel: '藤原聡',
    credits: '作詞・作曲：aiko ／ 編曲：トオミヨウ ／ 原曲（Radio Darlings版）歌唱参加：藤原聡（Official髭男dism）ほか',
    tieUp: 'FM802 × TSUTAYA ACCESS! 2019年春 キャンペーンソング',
    appleArtwork: {
      trackId: '1552197076',
      albumName: 'どうしたって伝えられないから',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/1f/33/45/1f3345b8-4155-05c2-07ad-f409ebd43e9a/dj.udelyjvp.jpg/600x600bb.jpg',
      appleUrl: 'https://music.apple.com/jp/album/%E3%83%A1%E3%83%AD%E3%83%B3%E3%82%BD%E3%83%BC%E3%83%80/1552197074?i=1552197076',
    },
    streaming: {
      spotifyUrl: 'https://open.spotify.com/track/4smrXa6Y2i4XhRrF763WWM',
      amazonUrl: 'https://music.amazon.co.jp/albums/B08VWHRH7W',
    },
    feature: {
      text: '繰り返す日々にもらったプレゼントは君だ\nある日突然 心に灯る想い',
      credit: '— aiko「メロンソーダ」（作詞：aiko）',
      kind: 'lyric-quote',
      citeUrl: 'https://www.uta-net.com/song/298690/',
    },
    overview: [
      '炭酸が弾けるような懐かしさと切なさが、まっすぐなメロディに乗って広がっていく。「メロンソーダ」は、2021年3月3日発売のaikoのアルバム『どうしたって伝えられないから』に収録されたセルフカバー版。',
      '原曲は、FM802の開局30周年を記念した2019年春の「FM802 × TSUTAYA ACCESS!」キャンペーンソング。作詞・作曲をaiko、編曲をトオミヨウが手がけ、限定ユニット「Radio Darlings」として藤原聡もシンガーで参加した。aiko、上白石萌歌、谷口鮪（KANA-BOON）、橋本絵莉子、はっとり（マカロニえんぴつ）とともに歌声を重ね、コーラスにはKANと秦 基博も名を連ねた。',
      'Radio Darlings版は期間限定レンタルCDでの展開だったため、配信で手軽に聴けるのはaiko本人のセルフカバー版。aikoが14歳でFM802を聴いていた頃の思い出から生まれた一曲として、原曲の温かな共演の記憶ごと味わってみたい。',
    ],
    related: [
      {
        title: 'ROOFTOPS feat. 藤原聡',
        reason: 'バンド外で藤原聡の歌声が味わえるもう一つのコラボレーション楽曲',
        kind: 'christmas',
        id: 'rooftops',
      },
      {
        title: 'Stand By You',
        reason: '重なり合う声の温かさが響く、Official髭男dismのアンセム',
        kind: 'catalog',
        id: 'stand-by-you',
      },
    ],
    sources: [
      {
        label: 'aiko公式サイト トピックス',
        purpose: '原曲（Radio Darlings版）の参加アーティスト一覧とキャンペーン情報',
        url: 'https://www.aiko.com/topics/?id=6371',
      },
      {
        label: 'Apple Music「メロンソーダ」',
        purpose: 'セルフカバー版の収録作品・配信日・演奏時間',
        url: 'https://music.apple.com/jp/album/%E3%83%A1%E3%83%AD%E3%83%B3%E3%82%BD%E3%83%BC%E3%83%80/1552197074?i=1552197076',
      },
    ],
    sourceCaveat: '本ページでは配信中のaikoセルフカバー版（アルバム『どうしたって伝えられないから』収録）の楽曲情報を記載しています。演奏時間・配信日・収録作品名は Apple Music の公開情報をもとに記載しています。',
  },
  {
    id: 'rooftops',
    title: 'ROOFTOPS feat. 藤原聡',
    artist: 'KERENMI',
    album: '1',
    releaseDate: '2018.11.23',
    seconds: 187,
    tempo: 123,
    tempoSource: {
      label: 'KeyTube「ROOFTOPS feat. 藤原聡」',
      url: 'https://keytube.net/song/detail/23737',
    },
    low: 'mid1F',
    chest: 'hiA#',
    falsetto: null,
    rangeSource: {
      label: 'J-POP 音域の沼「ROOFTOPS feat. 藤原聡」',
      url: 'https://vocal-range.com/archives/23090369.html',
    },
    category: 'collaboration',
    categoryLabel: '客演・コラボ',
    roleSummary: 'ゲストボーカル・作詞',
    memberLabel: '藤原聡',
    credits: '作詞：藤原聡 ／ 作曲・編曲・プロデュース：KERENMI（蔦谷好位置） ／ 歌唱：藤原聡',
    tieUp: 'ABEMA『月とオオカミちゃんには騙されない』挿入歌（2020年）',
    appleArtwork: {
      trackId: '1495151021',
      albumName: '1',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music113/v4/05/5e/43/055e43e4-5e83-775c-face-27c91f24159e/TFDS-00573WW.jpg/600x600bb.jpg',
      appleUrl: 'https://music.apple.com/jp/album/rooftops-feat-%E8%97%A4%E5%8E%9F%E8%81%A1/1495151018?i=1495151021',
    },
    streaming: {
      spotifyUrl: 'https://open.spotify.com/track/6uj5Rk2mm91UuFx3IYlYbC',
      amazonUrl: 'https://music.amazon.co.jp/albums/B083Y31V71?trackAsin=B083Y2XG5V',
    },
    youtubeVideoId: 'xJJT4wi2ojs',
    youtubeDescription: 'KERENMI 公式ミュージックビデオ',
    feature: {
      text: '同じ色の夢を持った僕ら\nそれだけでもう果てしなく嬉しいんだ',
      credit: '— KERENMI「ROOFTOPS feat. 藤原聡」（作詞：藤原聡）',
      kind: 'lyric-quote',
      citeUrl: 'https://www.uta-net.com/song/282258/',
    },
    overview: [
      '静かな浮遊感と澄んだ歌声が、夜の屋上から見上げる空のように広がっていく。「ROOFTOPS feat. 藤原聡」は、音楽プロデューサー蔦谷好位置によるプロジェクト「KERENMI」の第1弾楽曲として2018年11月に配信され、のちに1stアルバム『1』へ収録された。',
      '蔦谷好位置はプロジェクトの始動にあたって、藤原の歌詞と歌声を「ここでしか聴けない音」としてコメントしている。バンドの生演奏を軸にしたヒゲダンの音とは異なり、打ち込み主体のオルタナティブR&Bトラックに乗ることで、藤原の声の繊細な陰影が浮かび上がる。',
      '2020年にはABEMA『月とオオカミちゃんには騙されない』の挿入歌に起用され、大きな反響を呼んだ。あわせて配信されたPiano Ver.と聴き比べると、旋律の美しさをさらに近くに感じられる。',
    ],
    related: [
      {
        title: 'RAKUEN',
        reason: 'のちに蔦谷好位置と再タッグを組み、ゆず・北川悠仁と生み出した共作曲',
        kind: 'christmas',
        id: 'rakuen',
      },
      {
        title: '宿命',
        reason: '蔦谷好位置がアレンジに関わった、バンドの熱量あふれる代表曲',
        kind: 'catalog',
        id: 'shukumei',
      },
    ],
    sources: [
      {
        label: '音楽ナタリー KERENMI始動・配信記事',
        purpose: 'プロジェクト第1弾としての発表と蔦谷好位置のコメント',
        url: 'https://natalie.mu/music/news/309226',
      },
      {
        label: '音楽ナタリー『月とオオカミちゃんには騙されない』挿入歌記事',
        purpose: 'タイアップとPiano Ver.展開',
        url: 'https://natalie.mu/music/news/360601',
      },
      {
        label: 'Apple Music「ROOFTOPS feat. 藤原聡」',
        purpose: '収録作品・配信日・演奏時間',
        url: 'https://music.apple.com/jp/album/rooftops-feat-%E8%97%A4%E5%8E%9F%E8%81%A1/1495151018?i=1495151021',
      },
    ],
    sourceCaveat: '演奏時間・配信日・収録作品名は Apple Music の公開情報をもとに記載しています。提供時のエピソードやコメントは各媒体の公開記事を参照しています。',
  },
  {
    id: 'rakuen',
    title: 'RAKUEN',
    artist: 'ゆず',
    album: 'SEES',
    releaseDate: '2022.06.29',
    seconds: 211,
    tempo: 152,
    tempoSource: {
      label: 'KeyTube「RAKUEN」',
      url: 'https://keytube.net/song/detail/81940',
    },
    low: 'mid1E',
    chest: 'hiC',
    falsetto: 'hiD',
    rangeSource: {
      label: 'J-POP 音域の沼「RAKUEN」',
      url: 'https://vocal-range.com/archives/post-11626.html',
    },
    category: 'provided',
    categoryLabel: '共作',
    roleSummary: '作詞・作曲（共作）',
    memberLabel: '藤原聡',
    credits: '作詞：北川悠仁・藤原聡 ／ 作曲：北川悠仁・藤原聡・蔦谷好位置 ／ 編曲：蔦谷好位置・UTA',
    tieUp: '楽天モバイル タイアップソング',
    appleArtwork: {
      trackId: '1626017793',
      albumName: 'SEES',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/7e/3a/4d/7e3a4db1-5800-a98b-3189-8a4558edfa32/TFCC-86874WW.jpg/600x600bb.jpg',
      appleUrl: 'https://music.apple.com/jp/album/rakuen/1626017791?i=1626017793',
    },
    streaming: {
      spotifyUrl: 'https://open.spotify.com/track/01hIMNbONDHX9krqxc0RJj',
      amazonUrl: 'https://music.amazon.co.jp/albums/B0B28Y9HHM?trackAsin=B0B291BJ1Y',
    },
    youtubeVideoId: 'pYOO6rGXgfo',
    youtubeDescription: 'ゆず 公式ミュージックビデオ',
    feature: {
      text: 'ビジネスライクな美辞麗句ばっかじゃ微塵も通じない\n地獄の様な勾配見下ろして',
      credit: '— ゆず「RAKUEN」（作詞：北川悠仁・藤原聡）',
      kind: 'lyric-quote',
      citeUrl: 'https://www.uta-net.com/song/320776/',
    },
    overview: [
      '勢いよく弾むリズムに、ゆずの開放感あふれるハーモニーが重なる。「RAKUEN」は、2022年発売のアルバム『SEES』に収められたアップテンポナンバーで、楽天モバイルのタイアップソングとしても広く届けられた。',
      '始まりは数年前に行われた北川悠仁、藤原聡、蔦谷好位置の3人の食事会だったという。のちにオンラインでのやり取りを通じてタイトルや方向性を固め、各自が持ち寄った歌詞やフレーズをぶつけ合いながら仕上げられた。藤原にとって、作詞・作曲ともに初めての本格的な共作体験になったとコメントしている。',
      '制作中盤からはアレンジャーとしてUTAも加わり、R&Bやファンク、EDMの要素が躍る華やかなサウンドへ昇華された。北川悠仁も「今までのゆずの楽曲になかった新たな世界観を楽しんでもらえたら嬉しいです」と語った、世代を超えたコラボレーションの結晶。',
    ],
    related: [
      {
        title: 'ROOFTOPS feat. 藤原聡',
        reason: '同じく蔦谷好位置とのタッグによる、オルタナティブR&Bのコラボレーション',
        kind: 'christmas',
        id: 'rooftops',
      },
      {
        title: 'イエスタデイ',
        reason: '蔦谷好位置が編曲に関わった、疾走感あふれるヒゲダンの代表曲',
        kind: 'catalog',
        id: 'yesterday-song',
      },
    ],
    sources: [
      {
        label: 'ゆず公式サイト「RAKUEN」発表情報',
        purpose: '共作クレジットと藤原聡・北川悠仁のコメント',
        url: 'https://yuzu-official.com/contents/information/ae0e080e-e198-495d-b059-f3d03b51f330',
      },
      {
        label: 'rockin’on.com ゆず『SEES』「RAKUEN」記事',
        purpose: '食事会からの制作経緯とアレンジ',
        url: 'https://rockinon.com/news/detail/202764',
      },
      {
        label: 'Apple Music「RAKUEN」',
        purpose: '収録作品・配信日・演奏時間',
        url: 'https://music.apple.com/jp/album/rakuen/1626017791?i=1626017793',
      },
    ],
    sourceCaveat: '演奏時間・配信日・収録作品名は Apple Music の公開情報をもとに記載しています。提供時のエピソードやコメントは各媒体の公開記事を参照しています。',
  },
  {
    id: 'gravity',
    title: 'Gravity (feat. Satoshi Fujihara)',
    artist: 'ONE OK ROCK',
    album: 'Luxury Disease（日本盤）',
    releaseDate: '2022.09.09',
    seconds: 192,
    tempo: 97,
    tempoSource: {
      label: 'KeyTube「Gravity (feat. Satoshi Fujihara)」',
      url: 'https://keytube.net/song/detail/178777',
    },
    tempoNote: '参照資料（KeyTube）では、拍の数え方により約194 BPMとの併記もあります。',
    low: 'mid1F#',
    chest: 'hiB',
    falsetto: null,
    rangeSource: {
      label: 'J-POP 音域の沼「Gravity feat. 藤原聡」',
      url: 'https://vocal-range.com/archives/post-8661.html',
    },
    category: 'collaboration',
    categoryLabel: '客演・コラボ',
    roleSummary: 'ゲストボーカル・ピアノ',
    memberLabel: '藤原聡',
    credits: '作詞・作曲：Taka・Dan Lancaster・Mike Duce ／ 客演・ボーカル・後半ピアノ：藤原聡（Official髭男dism）',
    appleArtwork: {
      trackId: '1631260964',
      albumName: 'Luxury Disease',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/21/ca/f3/21caf318-b247-7c1b-b782-77f569d0b7f2/075679739889.jpg/600x600bb.jpg',
      appleUrl: 'https://music.apple.com/jp/album/gravity-feat-satoshi-fujihara-official-hige-dandism/1631260679?i=1631260964',
    },
    streaming: {
      spotifyUrl: 'https://open.spotify.com/track/2sjFLSGUKxYT8qSuuLHAdx',
      amazonUrl: 'https://music.amazon.co.jp/albums/B0B4V8PL98?trackAsin=B0B4VGZ5ZK',
    },
    feature: {
      text: '今までずっと傷ついて止まって泣いては誤魔化してた\n日々はもういらない',
      credit: '— ONE OK ROCK「Gravity (feat. Satoshi Fujihara)」（作詞：Taka・Dan Lancaster・Mike Duce）',
      kind: 'lyric-quote',
      citeUrl: 'https://www.uta-net.com/song/324881/',
    },
    overview: [
      '繊細なアルペジオから、一気に感情が波打つロックサウンドへ開けていく。「Gravity (feat. Satoshi Fujihara)」は、ONE OK ROCKのアルバム『Luxury Disease』日本盤に収録されたコラボレーション楽曲。',
      '藤原聡にとってTakaは、高校時代にボーカリストを志すきっかけになった特別な存在だという。ラジオやフェスでの交流を経て距離が縮まる中、もともと存在していたこの曲に新しい要素を求めたTakaの直感からオファーが届き、夢のような共演が実現した。',
      '藤原はボーカルの掛け合いだけでなく、後半のピアノ演奏やアレンジも自ら手がけている。Takaもその響きを絶賛しており、ONE OK ROCKのスケール感の中にヒゲダンらしい体温が溶け込む瞬間をじっくり味わえる。',
    ],
    related: [
      {
        title: 'Everyday (feat. 藤原聡)',
        reason: 'バンドの枠を越えて、藤原聡の歌声が別世界のバンドサウンドと出会う一曲',
        kind: 'christmas',
        id: 'everyday',
      },
      {
        title: 'Cry Baby',
        reason: '激しい感情のうねりとバンドの熱量を堪能できる代表曲',
        kind: 'catalog',
        id: 'cry-baby',
      },
    ],
    sources: [
      {
        label: 'CINRA ONE OK ROCK Takaインタビュー',
        purpose: 'オファーの経緯と藤原聡のピアノアレンジへの評価',
        url: 'https://kompass.cinra.net/article/202209-oneokrock',
      },
      {
        label: 'Apple Music「Gravity (feat. Satoshi Fujihara)」',
        purpose: '収録作品・配信日・演奏時間',
        url: 'https://music.apple.com/jp/album/gravity-feat-satoshi-fujihara-official-hige-dandism/1631260679?i=1631260964',
      },
    ],
    sourceCaveat: '演奏時間・配信日・収録作品名は Apple Music の公開情報をもとに記載しています。提供時のエピソードやコメントは各媒体の公開記事を参照しています。',
  },
  {
    id: 'everyday',
    title: 'Everyday (feat. 藤原聡)',
    artist: 'TAIKING',
    album: 'Shuffle - EP',
    releaseDate: '2025.04.23',
    seconds: 237,
    tempo: 93,
    tempoSource: {
      label: 'リンネのコードブック「Everyday(feat.藤原聡)」',
      url: 'https://www.chord-rinne.jp/dcode.php?id=8336',
    },
    low: 'mid1A',
    chest: 'hiA',
    falsetto: 'hihiA',
    rangeSource: {
      label: 'カラオケDAM公式「音域」「声域」（表示方法の説明）',
      url: 'https://www.clubdam.com/tips/tips2403_3.html',
    },
    rangeNote: '地声の音域はDAMの原曲キーでの音域表示をもとにした確認値です。裏声最高音hihiAはフェイク部分で登場します。',
    category: 'collaboration',
    categoryLabel: '客演・コラボ',
    roleSummary: 'ゲストボーカル',
    memberLabel: '藤原聡',
    credits: '作詞・作曲：TAIKING ／ ゲストボーカル：藤原聡',
    tieUp: '大和ハウスリアルティマネジメント 創業40周年記念 企業CMソング（2025年11月〜）',
    appleArtwork: {
      trackId: '1808360398',
      albumName: 'Shuffle - EP',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/e1/e1/89/e1e18971-8f5b-0902-cd67-e5541b951ede/4547366745788.jpg/600x600bb.jpg',
      appleUrl: 'https://music.apple.com/jp/album/everyday-feat-%E8%97%A4%E5%8E%9F%E8%81%A1/1808360112?i=1808360398',
    },
    streaming: {
      spotifyUrl: 'https://open.spotify.com/track/4nowBQ444BfHkyG6IzUvHI',
      amazonUrl: 'https://music.amazon.co.jp/albums/B0F4QT33XR?trackAsin=B0F4QVPHBN',
    },
    youtubeVideoId: 'QjegbL1K3uE',
    youtubeDescription: 'TAIKING 公式ミュージックビデオ',
    feature: {
      text: '影は伸びてく 月と話して\n愛を語ればいいんじゃない',
      credit: '— TAIKING「Everyday (feat. 藤原聡)」（作詞：TAIKING）',
      kind: 'lyric-quote',
      citeUrl: 'https://s.awa.fm/track/611125ad1703327e8c89',
    },
    overview: [
      '心地よく揺れるギターの音色に、飾らない温かさを帯びた歌声がそっと重なっていく。「Everyday (feat. 藤原聡)」は、SuchmosのギタリストTAIKINGが2025年4月にリリースしたデジタルEP『Shuffle』に収められた一曲。',
      'TAIKINGが作詞・作曲を手がけたメロウなトラックに、藤原聡がゲストボーカルとして参加。力強さだけでなく包み込むような優しさをたたえた歌声が、何気ない毎日を少し明るく照らし出すように響く。',
      '愛や思いやりを穏やかに伝えるその佇まいから、2025年11月に放映が始まった大和ハウスリアルティマネジメント創業40周年記念の企業CMソングにも起用された。忙しい日の合間に深呼吸したくなるような、肩の力が抜けた名コラボ。',
    ],
    related: [
      {
        title: 'Gravity (feat. Satoshi Fujihara)',
        reason: '同じく外部アーティストとのセッションで、藤原聡の別の一面が光る一曲',
        kind: 'christmas',
        id: 'gravity',
      },
      {
        title: 'TATTOO',
        reason: '少し肩の力を抜いたグルーヴが心地よい、Official髭男dismのナンバー',
        kind: 'catalog',
        id: 'tattoo',
      },
    ],
    sources: [
      {
        label: 'PR TIMES 大和ハウスリアルティマネジメントCM発表',
        purpose: '創業40周年CMタイアップと楽曲紹介',
        url: 'https://prtimes.jp/main/html/rd/p/000002486.000002296.html',
      },
      {
        label: 'Apple Music「Everyday (feat. 藤原聡)」',
        purpose: '収録作品・配信日・演奏時間',
        url: 'https://music.apple.com/jp/album/everyday-feat-%E8%97%A4%E5%8E%9F%E8%81%A1/1808360112?i=1808360398',
      },
    ],
    sourceCaveat: '演奏時間・配信日・収録作品名は Apple Music の公開情報をもとに記載しています。タイアップやコメントは各公式発表を参照しています。',
  },
  {
    id: 'stranger-than-heaven',
    title: 'STRANGER THAN HEAVEN',
    artist: 'スヌープ・ドッグ, トリー・ケリー, 藤原聡 & Ado',
    album: 'STRANGER THAN HEAVEN - Single',
    releaseDate: '2026.12.17',
    seconds: 231,
    tempo: 98,
    tempoSource: {
      label: 'Ultimate Guitar「STRANGER THAN HEAVEN」',
      url: 'https://tabs.ultimate-guitar.com/tab/misc-computer-games/stranger-than-heaven-title-theme-chords-6319796',
    },
    low: null,
    chest: null,
    falsetto: null,
    category: 'collaboration',
    categoryLabel: '共作・客演',
    roleSummary: '共作・歌唱・ピアノ',
    memberLabel: '藤原聡',
    credits: '歌唱：Snoop Dogg・Tori Kelly・藤原聡・Ado ／ 共作・ピアノ参加：藤原聡',
    tieUp: 'セガ（龍が如くスタジオ）『STRANGER THAN HEAVEN』メインテーマ',
    appleArtwork: {
      trackId: '6844227475',
      albumName: 'STRANGER THAN HEAVEN - Single',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/f2/7e/39/f27e39b6-01b1-1c84-03ab-42e8a54efb7f/075679541529.jpg/600x600bb.jpg',
      appleUrl: 'https://music.apple.com/jp/album/stranger-than-heaven/6844227281?i=6844227475',
    },
    streaming: {
      spotifyUrl: 'https://open.spotify.com/track/0qNIgz7eXvu5kKBDxjBqFw',
      amazonUrl: 'https://music.amazon.co.jp/tracks/B0HV5DF4KJ',
    },
    youtubeVideoId: 'AyxNPS-4To0',
    youtubeDescription: '龍が如くスタジオ 公式リリックビデオ',
    feature: {
      text: "I found a place where I'm not alone\nTore down the gates, took all my pain and made a weapon",
      credit: '— Snoop Dogg, Tori Kelly, 藤原聡 & Ado「STRANGER THAN HEAVEN」（作詞：藤原聡 ほか）',
      kind: 'lyric-quote',
      citeUrl: 'https://www.youtube.com/watch?v=AyxNPS-4To0',
    },
    overview: [
      '国境やジャンルの境界を越えた4人の個性が、映画のようなスケール感で交差する。「STRANGER THAN HEAVEN」は、セガ・龍が如くスタジオの新作ゲーム『STRANGER THAN HEAVEN』のメインテーマとして2026年12月17日に配信された一曲。',
      'Snoop Dogg、Tori Kelly、Adoという国内外の豪華アーティスト陣と藤原聡が声を重ね、さらに4人全員がゲーム内のキャラクターとしても出演している。重厚なラップやソウルフルな歌声、ダークな表現力と藤原の旋律が響き合う展開が圧巻。',
      '藤原は海外のプロデューサーやソングライター陣との共作の中で、ロサンゼルスに赴いて制作に臨み、楽曲の骨格づくりやピアノ演奏でも参加している。バンドの外へさらに羽ばたいた2026年ならではの大きな到達点。',
    ],
    related: [
      {
        title: 'Gravity (feat. Satoshi Fujihara)',
        reason: 'ピアノとボーカルの両面で外部作品に彩りを添えた、もう一つのロック・コラボ',
        kind: 'christmas',
        id: 'gravity',
      },
      {
        title: 'Make Me Wonder',
        reason: '同じ2026年に届けられた、スケールの大きな問いかけを鳴らすバンド楽曲',
        kind: 'catalog',
        id: 'make-me-wonder',
      },
    ],
    sources: [
      {
        label: 'セガ公式トピックス『STRANGER THAN HEAVEN』',
        purpose: 'メインテーマ発表・出演キャラクター情報',
        url: 'https://www.sega.jp/topics/detail/261218_3/',
      },
      {
        label: 'encore（USEN）配信ニュース',
        purpose: '参加アーティストとクリエイター陣のクレジット',
        url: 'https://e.usen.com/news/news-release/stranger-than-heaven-snoop-doggtori-kellyofficialdismado-stranger-than-heaven.html',
      },
      {
        label: 'Apple Music「STRANGER THAN HEAVEN」',
        purpose: '配信日・演奏時間・ジャケット情報',
        url: 'https://music.apple.com/jp/album/stranger-than-heaven/6844227281?i=6844227475',
      },
    ],
    sourceCaveat: '演奏時間・配信日・収録作品名は Apple Music の公開情報をもとに記載しています。参加クレジットや発表内容は各公式情報・音楽媒体を参照しています。',
  },
  {
    id: 'koi-no-saichu',
    title: '恋の最chu !',
    artist: '山根万理奈 & Official髭男dism',
    album: '恋の最chu! / 不器用な二人で',
    releaseDate: '2015.02.11',
    seconds: 193,
    tempo: 97,
    tempoSource: {
      label: 'SongBPM「恋の最chu !」',
      url: 'https://songbpm.com/@marina-yamane/lianno-zuichu',
    },
    tempoNote: '参照資料（SongBPM）では、倍取りで約194 BPMの表記も併記されています。',
    low: 'mid2B',
    chest: 'hiD',
    falsetto: 'hiE',
    rangeSource: {
      label: '音域データ！＠ウィキ「Official髭男dism」',
      url: 'https://w.atwiki.jp/saikouon_dokoda/pages/1008.html',
    },
    rangeNote: '地声hiDはラスサビ前で、裏声hiEはCメロでそれぞれ1回ずつ登場します（それらを除くと地声最高hiC・裏声最高hiD）。',
    category: 'yamane',
    categoryLabel: '山根万理奈コラボ',
    roleSummary: '編曲・演奏',
    memberLabel: 'Official髭男dism',
    credits: '作詞・作曲：山根万理奈 ／ 編曲・演奏：Official髭男dism',
    appleArtwork: {
      trackId: '960568313',
      albumName: '恋の最chu!/ 不器用な二人で - Single',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music113/v4/5e/47/ff/5e47ff86-c9a3-f9c3-ed0c-ec213513da37/4538182501948_cov.jpg/600x600bb.jpg',
      appleUrl: 'https://music.apple.com/jp/album/%E6%81%8B%E3%81%AE%E6%9C%80chu/960568307?i=960568313',
    },
    feature: {
      text: 'ワールドツアーに行こうよ\nこの愛は世界を平和にするんだ',
      credit: '— 山根万理奈 & Official髭男dism「恋の最chu !」（作詞：山根万理奈）',
      kind: 'lyric-quote',
      citeUrl: 'https://www.uta-net.com/song/184283/',
    },
    overview: [
      '恋の真っただ中にある高揚感が、軽快なポップサウンドに乗って真っすぐに弾け出す。「恋の最chu !」は、2015年2月11日に発売された両A面コラボシングル『恋の最chu! / 不器用な二人で』の1曲目。',
      '島根県松江市出身のシンガーソングライター・山根万理奈と、同じく山陰を拠点に活動を広げていたインディーズ期のOfficial髭男dismによる共演作で、バンドの全国デビュー盤『ラブとピースは君の中』より約2か月早く世に出た作品にあたる。',
      '作詞・作曲を山根万理奈、編曲と演奏をOfficial髭男dismが手がけ、鳥取県・大山近くの「Tail Valley Studio」でレコーディングが行われた。山根のチャーミングな歌声と4人のフレッシュな演奏が重なる、初期の貴重な記録。',
    ],
    related: [
      {
        title: '不器用な二人で',
        reason: '同じ両A面シングルに収められた、藤原聡が作詞・作曲を手がけたもう1曲',
        kind: 'christmas',
        id: 'bukiyou-na-futari-de',
      },
      {
        title: 'Sweet Tweet',
        reason: '同じ2015年春に届けられた、ヒゲダンの初期を代表するポップチューン',
        kind: 'catalog',
        id: 'sweet-tweet',
      },
    ],
    sources: [
      {
        label: 'TOWER RECORDS『恋の最chu!/不器用な二人で』作品情報',
        purpose: '発売日・品番（BUCA-1038）・収録曲情報',
        url: 'https://tower.jp/item/3762541',
      },
      {
        label: '山根万理奈オフィシャルブログ',
        purpose: 'コラボ制作とレコーディングのエピソード',
        url: 'https://ameblo.jp/yamanemarina/entry-11988189753.html',
      },
      {
        label: 'Apple Music「恋の最chu !」',
        purpose: '配信日・演奏時間・ジャケット情報',
        url: 'https://music.apple.com/jp/album/%E6%81%8B%E3%81%AE%E6%9C%80chu/960568307?i=960568313',
      },
    ],
    sourceCaveat: '演奏時間・配信日・収録作品名は Apple Music の公開情報をもとに記載しています。制作当時の様子は山根万理奈の公式ブログ・作品情報ページを参照しています。',
  },
  {
    id: 'bukiyou-na-futari-de',
    title: '不器用な二人で',
    artist: '山根万理奈 & Official髭男dism',
    album: '恋の最chu! / 不器用な二人で',
    releaseDate: '2015.02.11',
    seconds: 310,
    tempo: 96,
    tempoSource: {
      label: 'SongBPM「不器用な二人で」',
      url: 'https://songbpm.com/@marina-yamane/bu-qi-yongna-er-rende',
    },
    tempoNote: '参照資料（SongBPM）では、倍取りで約192 BPMの表記も併記されています。',
    low: 'mid2A',
    chest: 'hiC',
    falsetto: 'hiD',
    rangeSource: {
      label: 'J-POP 音域の沼「不器用な二人で」',
      url: 'https://vocal-range.com/archives/post-17786.html',
    },
    category: 'yamane',
    categoryLabel: '山根万理奈コラボ',
    roleSummary: '作詞・作曲・編曲・演奏',
    memberLabel: '藤原聡・Official髭男dism',
    credits: '作詞・作曲：藤原聡 ／ 編曲・演奏：Official髭男dism',
    appleArtwork: {
      trackId: '960568314',
      albumName: '恋の最chu!/ 不器用な二人で - Single',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music113/v4/5e/47/ff/5e47ff86-c9a3-f9c3-ed0c-ec213513da37/4538182501948_cov.jpg/600x600bb.jpg',
      appleUrl: 'https://music.apple.com/jp/album/%E4%B8%8D%E5%99%A8%E7%94%A8%E3%81%AA%E4%BA%8C%E4%BA%BA%E3%81%A7/960568307?i=960568314',
    },
    feature: {
      text: '私はどんなに待ちくたびれて涙を流した夜でさえ\nあなたとの未来は流さず残したまま',
      credit: '— 山根万理奈 & Official髭男dism「不器用な二人で」（作詞：藤原聡）',
      kind: 'lyric-quote',
      citeUrl: 'https://www.uta-net.com/song/184284/',
    },
    overview: [
      'お互いに素直になれない二人の距離感を、5分10秒かけて丁寧にすくい上げていく。「不器用な二人で」は、山根万理奈との両A面コラボシングルの2曲目に収められたナンバー。',
      '作詞・作曲は藤原聡、編曲と演奏はOfficial髭男dismが担当している。2014年12月に島根・松江 AZTiC canova で開催されたツーマンライブ「ワールドワイド LOVE真っ最中」など、同じ山陰のステージを重ねる交流の中で形になった。',
      '切なさの中にも温かな余韻を残す言葉と旋律は、のちのヒゲダンの数々のラブソングへとつながる原石のように聞こえる。山根の表現力と初期の4人が織りなす瑞々しいアンサンブルを、静かな夜にじっくり味わいたい。',
    ],
    related: [
      {
        title: '恋の最chu !',
        reason: '同じ両A面シングルの1曲目、弾けるポップさが対照的な一曲',
        kind: 'christmas',
        id: 'koi-no-saichu',
      },
      {
        title: '恋の前ならえ',
        reason: '同じ2015年の『ラブとピースは君の中』に収められた、初期の等身大ラブソング',
        kind: 'catalog',
        id: 'koi-no-maenarae',
      },
      {
        title: '115万キロのフィルム',
        reason: 'のちのラブソングへとつながる、藤原聡の物語の紡ぎ方を辿る一曲',
        kind: 'catalog',
        id: '115man-kilo',
      },
    ],
    sources: [
      {
        label: 'TOWER RECORDS『恋の最chu!/不器用な二人で』作品情報',
        purpose: '発売日・収録曲・クレジット情報',
        url: 'https://tower.jp/item/3762541',
      },
      {
        label: '山根万理奈オフィシャルブログ',
        purpose: 'リリース時のコメントと制作背景',
        url: 'https://ameblo.jp/yamanemarina/entry-11988189753.html',
      },
      {
        label: 'Apple Music「不器用な二人で」',
        purpose: '配信日・演奏時間・ジャケット情報',
        url: 'https://music.apple.com/jp/album/%E4%B8%8D%E5%99%A8%E7%94%A8%E3%81%AA%E4%BA%8C%E4%BA%BA%E3%81%A7/960568307?i=960568314',
      },
    ],
    sourceCaveat: '演奏時間・配信日・収録作品名は Apple Music の公開情報をもとに記載しています。制作当時の様子は山根万理奈の公式ブログ・作品情報ページを参照しています。',
  },
];

export const CHRISTMAS_SONG_BY_ID = new Map<string, ChristmasSong>(
  CHRISTMAS_SONGS.map(song => [song.id, song]),
);

export type ChristmasSongFilter = 'all' | ChristmasSongCategory;

export function filterChristmasSongs(
  songs: readonly ChristmasSong[],
  filter: ChristmasSongFilter,
): readonly ChristmasSong[] {
  if (filter === 'all') return songs;
  return songs.filter(song => song.category === filter);
}

export interface ChristmasContentItem {
  readonly id: string;
  readonly title: string;
  readonly description: string;
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

function formatPitchWithScientific(note: string | null, missingSymbol = '—'): string {
  if (!note) return missingSymbol;
  const midi = pitchNumber(note);
  return `${note} (${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1})`;
}

export function formatChristmasCardVocalRange(
  song: Pick<ChristmasSong, 'low' | 'chest' | 'falsetto'>,
): { lowestNote: string; highestChestNote: string; highestFalsettoNote: string } {
  if (!song.low || !song.chest) {
    return {
      lowestNote: '-',
      highestChestNote: '-',
      highestFalsettoNote: '-',
    };
  }
  return {
    lowestNote: formatPitchWithScientific(song.low),
    highestChestNote: formatPitchWithScientific(song.chest),
    highestFalsettoNote: formatPitchWithScientific(song.falsetto, '—'),
  };
}

export function formatChristmasBpm(tempo: number | null): string {
  return tempo === null ? '-' : formatApproxBpm(tempo);
}

const CHRISTMAS_CREDIT_CHUNK_RE = /^(— .+「.+」)(（[^）]+）(?:より)?)$/;

export function splitChristmasCreditChunks(credit: string): [string, string] | null {
  const match = credit.match(CHRISTMAS_CREDIT_CHUNK_RE);
  if (!match) return null;
  return [match[1], match[2]];
}

/** 将来2つ目・3つ目のクリスマス特別コンテンツを追記できる拡張スロット */
export const CHRISTMAS_CONTENTS: readonly ChristmasContentItem[] = [
  {
    id: 'provided-and-collab',
    title: '楽曲提供・共作・コラボガイド',
    description: '他のアーティストへ届けた歌や、山陰時代の山根万理奈さんとの共演作など11曲を、いつもの紙面テイストで辿る特別コーナー。',
  },
];
