// Mobile-Friendly Educational Library Data
// Vietnam Grade 11 English (Global Success) - Unit 5: Global Warming & Tet Waste Guide

export const VOCAB_LIBRARY = [
  {
    word: 'global warming',
    ipa: '/ˌɡləʊbl ˈwɔːmɪŋ/',
    pos: 'n. phr',
    meaningVI: 'Sự nóng lên toàn cầu',
    exampleEN: 'Global warming causes polar ice caps to melt faster.',
    exampleVI: 'Sự nóng lên toàn cầu làm băng ở hai cực tan nhanh hơn.',
    tag: 'Core'
  },
  {
    word: 'greenhouse gases',
    ipa: '/ˈɡriːnhaʊs ˌɡæsɪz/',
    pos: 'n. phr',
    meaningVI: 'Khí nhà kính (CO₂, CH₄, N₂O...)',
    exampleEN: 'Cutting greenhouse gases is vital to cool the planet.',
    exampleVI: 'Cắt giảm khí nhà kính là yếu tố sống còn để làm mát hành tinh.',
    tag: 'Core'
  },
  {
    word: 'heat-trapping',
    ipa: '/ˈhiːt ˌtræpɪŋ/',
    pos: 'adj',
    meaningVI: 'Giữ nhiệt (ngăn nhiệt thoát ra ngoài không gian)',
    exampleEN: 'CO₂ and methane are dangerous heat-trapping pollutants.',
    exampleVI: 'CO₂ và mê-tan là các chất ô nhiễm giữ nhiệt nguy hiểm.',
    tag: 'Core'
  },
  {
    word: 'carbon footprint',
    ipa: '/ˌkɑːbən ˈfʊtprɪnt/',
    pos: 'n. phr',
    meaningVI: 'Dấu chân cacbon (tổng lượng khí thải sinh ra)',
    exampleEN: 'Recycling Tet cans and boxes reduces our carbon footprint.',
    exampleVI: 'Tái chế vỏ lon và hộp quà Tết giúp giảm dấu chân cacbon.',
    tag: 'Action'
  },
  {
    word: 'fossil fuels',
    ipa: '/ˈfɒsl ˌfjuːəlz/',
    pos: 'n. phr',
    meaningVI: 'Nhiên liệu hóa thạch (than đá, dầu mỏ, khí đốt)',
    exampleEN: 'Burning fossil fuels releases huge amounts of CO₂.',
    exampleVI: 'Đốt nhiên liệu hóa thạch giải phóng lượng lớn khí CO₂.',
    tag: 'Cause'
  },
  {
    word: 'soot (black carbon)',
    ipa: '/sʊt/',
    pos: 'n',
    meaningVI: 'Muội than / Cacbon đen',
    exampleEN: 'Coal briquettes emit toxic soot that warms the atmosphere.',
    exampleVI: 'Than tổ ong thải ra muội than độc hại làm nóng bầu khí quyển.',
    tag: 'Pollutant'
  },
  {
    word: 'methane',
    ipa: '/ˈmiːθeɪn/',
    pos: 'n',
    meaningVI: 'Khí mê-tan (CH₄)',
    exampleEN: 'Rotting organic waste in landfills produces methane.',
    exampleVI: 'Rác hữu cơ phân hủy ở bãi chôn lấp sinh ra khí mê-tan.',
    tag: 'Pollutant'
  },
  {
    word: 'deforestation',
    ipa: '/ˌdiːˌfɒrɪˈsteɪʃn/',
    pos: 'n',
    meaningVI: 'Nạn phá rừng',
    exampleEN: 'Deforestation reduces the number of trees absorbing CO₂.',
    exampleVI: 'Nạn phá rừng làm giảm số lượng cây xanh hấp thụ CO₂.',
    tag: 'Cause'
  },
  {
    word: 'renewable energy',
    ipa: '/rɪˈnjuːəbl ˈenədʒi/',
    pos: 'n. phr',
    meaningVI: 'Năng lượng tái tạo (mặt trời, gió...)',
    exampleEN: 'Solar and wind power are clean sources of renewable energy.',
    exampleVI: 'Điện mặt trời và điện gió là nguồn năng lượng tái tạo sạch.',
    tag: 'Solution'
  },
  {
    word: 'sea level',
    ipa: '/ˈsiː ˌlevl/',
    pos: 'n. phr',
    meaningVI: 'Mực nước biển',
    exampleEN: 'Rising sea levels threaten Vietnam’s Mekong Delta.',
    exampleVI: 'Mực nước biển dâng đe dọa Đồng bằng sông Cửu Long.',
    tag: 'Impact'
  }
];

export const GRAMMAR_LIBRARY = [
  {
    title: '1. Present Participle Clauses (Mệnh đề Hiện tại phân từ: V-ing)',
    badge: 'Chủ động (Active)',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50',
    formula: 'V-ing + ..., S + V  (hoặc S + V, V-ing + ...)',
    usageVI: [
      'Dùng khi hai mệnh đề có CÙNG CHỦ NGỮ và hành động mang nghĩa CHỦ ĐỘNG.',
      'Diễn tả nguyên nhân (thay cho Because/Since/As) hoặc kết quả/hành động xảy ra đồng thời.'
    ],
    examples: [
      {
        en: 'Burning too much coal, humans release huge amounts of CO₂.',
        vi: '(= Because humans burn too much coal...) Vì đốt quá nhiều than, con người thải lượng lớn CO₂.'
      },
      {
        en: 'Polar ice caps are melting rapidly, causing sea levels to rise.',
        vi: '(= ...which causes sea levels to rise.) Băng tan nhanh, làm mực nước biển dâng cao.'
      }
    ]
  },
  {
    title: '2. Past Participle Clauses (Mệnh đề Quá khứ phân từ: V3/ed)',
    badge: 'Bị động (Passive)',
    badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-400/50',
    formula: 'V3/ed + ..., S + V',
    usageVI: [
      'Dùng khi hai mệnh đề có CÙNG CHỦ NGỮ và chủ ngữ chịu tác động BỊ ĐỘNG.',
      'Diễn tả nguyên nhân hoặc điều kiện bị động (thay cho Because/If/When + S + be + V3/ed).'
    ],
    examples: [
      {
        en: 'Burnt in open fires, plastic bags release toxic black carbon.',
        vi: '(= When plastic bags are burnt...) Khi bị đốt ngoài trời, túi nilon thải ra cacbon đen độc hại.'
      },
      {
        en: 'Caused by human emissions, global warming leads to extreme weather.',
        vi: '(= Because it is caused by...) Bị gây ra bởi khí thải con người, nóng lên toàn cầu dẫn tới thời tiết cực đoan.'
      }
    ]
  },
  {
    title: '3. Mẹo phân biệt nhanh trên Điện thoại (3 giây chọn đúng!)',
    badge: 'Mẹo làm bài Quiz',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-400/50',
    formula: 'Nhìn Chủ ngữ sau dấu phẩy (, S + V)',
    usageVI: [
      'Nếu S tự thực hiện hành động (VD: humans, students, our family + biết/đốt/dùng...) ➔ Chọn V-ing.',
      'Nếu S là vật bị tác động (VD: plastic waste, trees, global warming + bị đốt/bị chặt/bị gây ra bởi "by"...) ➔ Chọn V3/ed.'
    ],
    examples: [
      {
        en: 'Knowing about global warming, our family sorted Tet waste carefully.',
        vi: 'Chủ ngữ "our family" chủ động biết ➔ Knowing (V-ing).'
      }
    ]
  }
];
