/** Confirmed personal details; learning percentages are illustrative draft self-ratings. */
const profile = {
  name: 'Nova Inovation',
  handle: 'Nova Inovation',
  role: 'Developer and Gamer',
  subtitle: 'Personal space · Coding & Gaming',
  tagline: 'Still building. Still missing you.',
  bio: 'Mình là Nova Inovation, hiện đang đi học. Coding và Gaming là hai điều mình yêu thích. Mọi thứ ở đây vẫn đang được xây dựng, từng chút một.',
  studyStatus: 'Đang đi học',
  interests: ['Coding', 'Gaming'],
  // Discord's public lookup is unavailable; keep the local mark until an avatar is supplied.
  avatar: '/assets/icons/nova-mark.svg',
  music: { src: '/assets/audio/music.mp3', note: 'Nhạc nền cá nhân · Mình sẽ chọn sau.' },
  discord: {
    userId: '1484045893488349254',
    profileUrl: 'https://discord.com/users/1484045893488349254',
    // Public profile snapshot from the Nova member card on Leno.
    displayName: 'NOVA',
    username: 'nova_.inovation',
    serverTag: 'NOVA',
    caption: [
      '୨୧ ┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈ ୨୧',
      ' ✨ 𝒲𝑒𝓁𝒸𝑜𝓂𝑒 𝓉𝑜 𝓂𝓎 𝒷𝒾𝑜 ✨',
      ' 🏷️ 𝒩𝒶𝓂𝑒: 𝓝𝓞𝓥𝓐 (ノヴァ)⭐',
      '',
      { text: ' 👤 𝑷𝒓𝒐𝒇𝒊𝒍𝒆: ', href: 'https://novainovation.github.io/' },
      { text: ' ✨ 𝑴𝒚 𝑷𝒓𝒐𝒋𝒆𝒄𝒕: ', href: 'https://leno-cloud.vercel.app' },
      ' 🎧 𝑯𝒐𝒃𝒃𝒚: Gaming, Anime, Music',
      ' 🧸 𝑀𝑜𝑜𝒹: Khá là lười~',
      '୨୧ ┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈ ୨୧',
    ],
  },
  socials: [
    { id: 'github', label: 'GitHub', url: 'https://github.com/myzznhyy', value: 'myzznhyy' },
    { id: 'discord', label: 'Discord', url: 'https://discord.com/users/1484045893488349254', value: 'Nova Inovation' },
    { id: 'tiktok', label: 'TikTok', url: 'https://www.tiktok.com/@nova_.2707', value: '@nova_.2707' },
    { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/nova1312313/', value: 'nova1312313' },
    { id: 'mail', label: 'Email', url: 'mailto:novainovationx@gmail.com', value: 'novainovationx@gmail.com' },
  ],
  setup: {
    title: 'My creative corner',
    note: 'Concept 3D minh họa — chưa phải cấu hình máy thực tế của mình.',
    hardware: [],
  },
  skillsLabel: 'Tự đánh giá nháp · đang học',
  // Not a verified skill test or a claim of measured expertise. All values stay below 20%.
  skills: [
    { name: 'JavaScript', percent: 18 },
    { name: 'HTML/CSS', percent: 16 },
    { name: 'Git', percent: 14 },
    { name: 'Python', percent: 12 },
    { name: 'Three.js', percent: 8 },
  ],
  projects: [
    { title: 'OwO Tool', description: 'Thuộc hệ sinh thái Leno; website giới thiệu hai phiên bản Standard và Team Builder.', url:'https://leno-cloud.vercel.app/#get-tool' },
    {
      title: 'Leno Cloud',
      description: 'Cổng giới thiệu dự án, thông tin phát hành và trạng thái dịch vụ. Phát triển cùng Chanh.',
      url: 'https://leno-cloud.vercel.app',
      note: 'Website chính thức do Nova xác nhận.',
    },
    { title: 'Reg Token Discord', description: 'Dự án được liệt kê trong danh mục Leno. Thông tin và phiên bản tham khảo trên website.', url:'https://leno-cloud.vercel.app/#get-tool' },
    { title: 'Leno Discord Mod', description: 'Bản mod viết bằng Rust; trang Leno công bố 42 plugin, 16 theme và tự cập nhật.', url:'https://leno-cloud.vercel.app/#get-tool',note:'Thông số theo giới thiệu của Leno; chưa kiểm thử độc lập.' },
    { title: 'Microsoft Rewards Tool', description: 'Một dự án trong danh mục công cụ Leno. Xem thông tin công khai tại website.', url:'https://leno-cloud.vercel.app/#get-tool' },
    { title: 'Auto Quest', description: 'Trang Leno liệt kê các bản Windows, Android và iOS; được giới thiệu là miễn phí.',url:'https://leno-cloud.vercel.app/#get-tool',note:'Vai trò đóng góp cụ thể của từng thành viên sẽ được bổ sung.' },
  ],
  goals: [
    { title: 'Someone to share the road', description: 'Tìm một người để yêu thương và cùng đồng hành.' },
    { title: '> 30 triệu VND / tháng', description: 'Phấn đấu đạt thu nhập hơn 30 triệu đồng mỗi tháng trong tương lai.' },
  ],
};
export { profile };
