/**
 * Sample Privacy Policy and Terms of Use (Tiptap JSON), seeded into the "legal" global.
 * A starting point only — the client should have it reviewed by their legal advisor.
 */
type N = Record<string, unknown>;
const t = (text: string): N => ({ type: "text", text });
const h = (text: string): N => ({ type: "heading", attrs: { level: 2 }, content: [t(text)] });
const p = (text: string): N => ({ type: "paragraph", content: [t(text)] });
const ul = (items: string[]): N => ({ type: "bulletList", content: items.map((i) => ({ type: "listItem", content: [p(i)] })) });
const doc = (...content: N[]) => ({ type: "doc", content });

const EMAIL = "hello@noscova.com";

export const legal = {
  updated: "2026-12-22",
  cookieText: {
    en: "We use essential cookies to keep this website secure. With your consent, we also use analytics cookies to understand how the site is used.",
    vi: "Chúng tôi dùng cookie cần thiết để website hoạt động an toàn. Nếu bạn đồng ý, chúng tôi dùng thêm cookie đo lường để hiểu cách website được sử dụng.",
  },
  privacy: {
    en: doc(
      p("NOSCOVA GROUP (“Noscova”, “we”) respects your privacy. This policy explains what personal information we collect through this website, how we use it and the choices you have. It is prepared with reference to Vietnam’s Decree 13/2023/ND-CP on personal data protection."),
      h("1. Information we collect"),
      ul([
        "Details you send through the contact or quote request form: name, company, email, phone number, area of interest and your message.",
        "Technical data collected automatically when you browse: IP address, browser type, pages visited and time of visit, used for security and to understand how the website is used.",
      ]),
      h("2. How we use your information"),
      ul([
        "To answer your enquiries, prepare quotations and provide consultation about our HPO machines, steel materials, and peptide and skin booster products.",
        "To protect the website against spam and abuse.",
        "To improve our website and services.",
      ]),
      p("We do not sell your personal information and we do not use it for purposes other than those listed above without your consent."),
      h("3. Sharing"),
      p("Your information is only accessible to authorised Noscova staff. We may share it with service providers that help us operate the website (hosting, email, anti-spam protection) under confidentiality obligations, or where required by law."),
      h("4. Storage and security"),
      p("Data is stored on secured servers with access control. We keep enquiries for as long as needed to handle your request and maintain our business relationship, then delete or anonymise them."),
      h("5. Cookies and analytics"),
      p("When you first visit, we ask for your consent before using any non-essential cookies."),
      ul([
        "Essential: used for security, spam protection (Cloudflare Turnstile) and to remember your language and cookie choice. These are always on.",
        "Analytics: Google Analytics helps us understand how the website is used. It only runs after you click “Accept all” or switch it on under “Customize”.",
      ]),
      p("You can change or withdraw your choice at any time via “Cookie settings” at the bottom of every page; analytics cookies are then removed. Your choice is remembered for 12 months. You can also block or delete cookies in your browser settings."),
      h("6. Your rights"),
      p("You may request to access, correct or delete your personal information, or withdraw your consent, at any time by contacting us. We will respond within a reasonable time as required by law."),
      h("7. Contact"),
      p(`For any questions about this policy, please contact us at ${EMAIL}.`),
    ),
    vi: doc(
      p("NOSCOVA GROUP (“Noscova”, “chúng tôi”) tôn trọng quyền riêng tư của bạn. Chính sách này giải thích thông tin cá nhân nào được thu thập qua website, cách chúng tôi sử dụng và quyền lựa chọn của bạn. Chính sách được xây dựng có tham chiếu Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân."),
      h("1. Thông tin chúng tôi thu thập"),
      ul([
        "Thông tin bạn gửi qua form liên hệ hoặc yêu cầu báo giá: họ tên, công ty, email, số điện thoại, lĩnh vực quan tâm và nội dung tin nhắn.",
        "Dữ liệu kỹ thuật được ghi nhận tự động khi truy cập: địa chỉ IP, loại trình duyệt, trang đã xem và thời gian truy cập — dùng cho mục đích bảo mật và tìm hiểu cách website được sử dụng.",
      ]),
      h("2. Mục đích sử dụng"),
      ul([
        "Phản hồi yêu cầu, gửi báo giá và tư vấn về máy oxy cao áp HPO, vật liệu thép, sản phẩm peptide và skin booster.",
        "Bảo vệ website khỏi thư rác và hành vi lạm dụng.",
        "Cải thiện website và chất lượng dịch vụ.",
      ]),
      p("Chúng tôi không bán thông tin cá nhân của bạn và không sử dụng cho mục đích khác ngoài các mục đích trên khi chưa có sự đồng ý của bạn."),
      h("3. Chia sẻ thông tin"),
      p("Thông tin của bạn chỉ được nhân sự có thẩm quyền của Noscova truy cập. Chúng tôi có thể chia sẻ với nhà cung cấp dịch vụ hỗ trợ vận hành website (lưu trữ, email, chống thư rác) theo cam kết bảo mật, hoặc khi pháp luật yêu cầu."),
      h("4. Lưu trữ và bảo mật"),
      p("Dữ liệu được lưu trên máy chủ có bảo mật và phân quyền truy cập. Chúng tôi lưu thông tin liên hệ trong thời gian cần thiết để xử lý yêu cầu và duy trì quan hệ hợp tác, sau đó xoá hoặc ẩn danh."),
      h("5. Cookie và công cụ đo lường"),
      p("Khi bạn truy cập lần đầu, chúng tôi hỏi ý kiến của bạn trước khi dùng bất kỳ cookie không thiết yếu nào."),
      ul([
        "Cần thiết: dùng cho bảo mật, chống thư rác (Cloudflare Turnstile), ghi nhớ ngôn ngữ và lựa chọn cookie của bạn. Luôn được bật.",
        "Đo lường: Google Analytics giúp chúng tôi hiểu cách website được sử dụng. Chỉ chạy sau khi bạn bấm “Đồng ý tất cả” hoặc bật trong mục “Tuỳ chỉnh”.",
      ]),
      p("Bạn có thể thay đổi hoặc rút lại lựa chọn bất cứ lúc nào qua mục “Cài đặt cookie” ở cuối mỗi trang; khi đó cookie đo lường sẽ được xoá. Lựa chọn được ghi nhớ trong 12 tháng. Bạn cũng có thể chặn hoặc xoá cookie trong cài đặt trình duyệt."),
      h("6. Quyền của bạn"),
      p("Bạn có quyền yêu cầu xem, chỉnh sửa, xoá thông tin cá nhân hoặc rút lại sự đồng ý bất cứ lúc nào bằng cách liên hệ với chúng tôi. Chúng tôi sẽ phản hồi trong thời hạn hợp lý theo quy định pháp luật."),
      h("7. Liên hệ"),
      p(`Mọi thắc mắc về chính sách này, vui lòng liên hệ ${EMAIL}.`),
    ),
  },
  terms: {
    en: doc(
      p("By accessing and using the NOSCOVA GROUP website, you agree to the following terms. If you do not agree, please do not use the website."),
      h("1. Purpose of the website"),
      p("This website introduces NOSCOVA GROUP and its businesses — HPO machines, steel materials, and peptides & skin boosters. It is not an online store: no purchase is made on the website."),
      h("2. Product information"),
      p("Product descriptions, specifications and images are provided for reference and may change without notice. Prices, availability and technical details are only confirmed in a written quotation or contract from Noscova."),
      p("HPO machines are wellness equipment and peptide and skin booster products are intended for professional use. Information on this website does not replace professional medical advice."),
      h("3. Intellectual property"),
      p("All content on this website, including the NOSCOVA logo, text, images and design, belongs to NOSCOVA GROUP or its partners. Copying or using it for commercial purposes without written permission is not allowed."),
      h("4. Acceptable use"),
      ul([
        "Do not send false information or impersonate another person through the contact form.",
        "Do not attempt to disrupt, attack or gain unauthorised access to the website.",
        "Do not use automated tools to collect content from the website.",
      ]),
      h("5. Third-party links"),
      p("The website may link to third-party websites and social networks. Noscova is not responsible for their content or privacy practices."),
      h("6. Limitation of liability"),
      p("We make every effort to keep information accurate and up to date, but do not guarantee that the website is always error-free or uninterrupted. Noscova is not liable for losses arising from the use of information on this website."),
      h("7. Changes and governing law"),
      p("We may update these terms at any time; the latest version is always published on this page. These terms are governed by the laws of Vietnam."),
      h("8. Contact"),
      p(`For questions about these terms, please contact ${EMAIL}.`),
    ),
    vi: doc(
      p("Khi truy cập và sử dụng website NOSCOVA GROUP, bạn đồng ý với các điều khoản dưới đây. Nếu không đồng ý, vui lòng ngừng sử dụng website."),
      h("1. Mục đích của website"),
      p("Website giới thiệu NOSCOVA GROUP và các lĩnh vực kinh doanh: máy oxy cao áp HPO, vật liệu thép & kim loại, peptide & skin booster. Website không phải cửa hàng trực tuyến — không có giao dịch mua bán nào được thực hiện trên website."),
      h("2. Thông tin sản phẩm"),
      p("Mô tả, thông số và hình ảnh sản phẩm chỉ mang tính tham khảo và có thể thay đổi mà không báo trước. Giá, tình trạng hàng và thông số kỹ thuật chỉ được xác nhận trong báo giá hoặc hợp đồng bằng văn bản của Noscova."),
      p("Máy HPO là thiết bị chăm sóc sức khoẻ; sản phẩm peptide và skin booster dành cho chuyên gia. Thông tin trên website không thay thế tư vấn y khoa."),
      h("3. Sở hữu trí tuệ"),
      p("Toàn bộ nội dung trên website, bao gồm logo NOSCOVA, văn bản, hình ảnh và thiết kế, thuộc quyền sở hữu của NOSCOVA GROUP hoặc đối tác. Không được sao chép hay sử dụng cho mục đích thương mại khi chưa có sự đồng ý bằng văn bản."),
      h("4. Quy định sử dụng"),
      ul([
        "Không gửi thông tin sai sự thật hoặc mạo danh người khác qua form liên hệ.",
        "Không tìm cách phá hoại, tấn công hoặc truy cập trái phép vào website.",
        "Không dùng công cụ tự động để thu thập nội dung website.",
      ]),
      h("5. Liên kết bên thứ ba"),
      p("Website có thể chứa liên kết đến website và mạng xã hội của bên thứ ba. Noscova không chịu trách nhiệm về nội dung và chính sách bảo mật của các trang đó."),
      h("6. Giới hạn trách nhiệm"),
      p("Chúng tôi nỗ lực đảm bảo thông tin chính xác và cập nhật, nhưng không cam kết website luôn hoạt động liên tục, không có lỗi. Noscova không chịu trách nhiệm cho thiệt hại phát sinh từ việc sử dụng thông tin trên website."),
      h("7. Thay đổi và luật áp dụng"),
      p("Chúng tôi có thể cập nhật điều khoản bất cứ lúc nào; phiên bản mới nhất luôn được đăng tại đây. Điều khoản này được điều chỉnh theo pháp luật Việt Nam."),
      h("8. Liên hệ"),
      p(`Mọi thắc mắc về điều khoản, vui lòng liên hệ ${EMAIL}.`),
    ),
  },
};
