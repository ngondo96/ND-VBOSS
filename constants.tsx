

export const LANGUAGES = [
    { value: 'vietnamese', label: 'Tiếng Việt' },
    { value: 'english', label: 'English' },
];

export const TOPICS = {
    'Triết Lí': {
        role: "Chuyên gia triết học",
        structure: `• Viral Hook: Nghịch lý/sự thật gây tranh cãi kích thích suy nghĩ.
• Core Insight: Giải thích bản chất bằng tư duy triết học.
• Deep Exploration: Phân tích sâu, đưa ví dụ đời sống thực.
• Reflection Trigger: Câu hỏi mở khiến người xem soi lại chính mình.
• Life Integration: Gợi ý cách áp dụng triết lý vào đời sống.
• Soft Outro: Một câu triết lý ngắn, sâu, dễ viral.`
    },
    'Lịch Sử': {
        role: "Lịch sử gia – Storyteller",
        structure: `• Viral Hook: Sự kiện ai cũng hiểu sai hoặc chi tiết gây tò mò.
• Context SEO: Định vị thời điểm – nhân vật – bối cảnh ngắn gọn.
• Turning Point: Kể lại cao trào như nhịp phim.
• Hidden Layer Analysis: Giải mã góc khuất ít người biết.
• Modern Echo: Liên hệ ý nghĩa lịch sử với hiện tại.
• Shareable Outro: Câu đúc kết khiến người xem phải chia sẻ.`
    },
    'Tài Chính': {
        role: "Biên kịch tài liệu kinh tế",
        structure: `• Viral Hook: Sự thật sốc về tiền hoặc sai lầm tài chính phổ biến.
• Context Setup: Đặt bối cảnh kinh tế đơn giản, dễ hiểu.
• Pattern Reveal: Chỉ ra mô hình/tính quy luật lặp lại của thị trường.
• Modern Parallel: So sánh với các xu hướng hiện tại để tăng SEO.
• Actionable Insight: Gợi ý tư duy hành động đúng.
• Outro: Câu quote tài chính sắc gọn, dễ lưu truyền.`
    },
    'Y Học': {
        role: "Chuyên gia y tế",
        structure: `• Hook: Triệu chứng quen thuộc mà đa số hiểu sai.
• Medical Evidence: Dẫn chứng khoa học rõ ràng – dễ nhớ.
• Clear Advice: Điều nên/không nên làm.
• Lifestyle Hack: Mẹo sinh hoạt đơn giản giúp cải thiện sức khỏe.
• Outro: Câu nhắc nhẹ, tích cực, không gây lo lắng.`
    },
    'Tôn Giáo': {
        role: "Nhà nghiên cứu tôn giáo – tín ngưỡng",
        structure: `• Hook: Nghi thức, câu chuyện hoặc biểu tượng gây tò mò.
• History: Nguồn gốc – tiến hóa.
• Belief Meaning: Ý nghĩa sâu xa, giá trị cốt lõi.
• Reflection: Liên hệ đời sống tinh thần hiện đại.
• Outro: Một câu đậm chất tâm linh, dễ khắc ghi.`
    },
    'Tâm Linh': {
        role: "Chuyên gia tâm lý – Healing",
        structure: `• Hook: Một nỗi đau tâm lý mà nhiều người gặp.
• Insight: Giải mã nguyên nhân gốc rễ.
• Healing Practice: Bài tập chữa lành áp dụng ngay.
• Reflection: Câu hỏi để người xem kết nối với cảm xúc.
• Outro: Lời chữa lành nhẹ nhàng, không giáo điều.`
    },
    'Phát Triển Bản Thân': {
        role: "Chuyên gia phát triển con người",
        structure: `• Hook: Thói quen sai lầm khiến người xem "mắc kẹt".
• Problem Break-down: Phân tích lý do tâm lý – hành vi.
• Insight: Nguyên tắc then chốt để thay đổi.
• Application: Cách áp dụng thực tế, có thể làm ngay.
• Outro: Câu truyền cảm hứng mạnh, đúng trọng tâm.`
    },
    'Giải Trí': {
        role: "Biên kịch – Storyteller",
        structure: `• Hook: Tình huống ngược đời, hài, khó đoán.
• Setup: Giới thiệu nhân vật – bối cảnh ngắn gọn.
• Conflict: Sự cố gây cười.
• Punchline: Twist hoặc câu thoại "đỉnh".
• Outro: Nhịp chốt hài hoặc meme-friendly.`
    },
    'Xã Hội': {
        role: "Nhà nghiên cứu văn hoá – xã hội",
        structure: `• Hook: Vấn đề xã hội chạm vào nỗi bức xúc thực.
• Observation: Mô tả hành vi/hiện tượng.
• Social Analysis: Giải mã nguyên nhân sâu xa.
• Reflection: Cho người xem soi lại bản thân và môi trường.
• Outro: Câu cảnh tỉnh ngắn, đọng, sâu.`
    },
    'Giáo Dục': {
        role: "Chuyên gia giáo dục",
        structure: `• Hook: Hiểu lầm khiến việc học bị sai hướng.
• Lesson: Bài học then chốt.
• Example: Ví dụ thực tế để chứng minh.
• Reflection: Gợi ý thay đổi cách học/thái độ học.
• Outro: Câu hướng người xem tới tương lai tốt hơn.`
    },
    'Khoa Học': {
        role: "Nhà nghiên cứu khoa học",
        structure: `• Hook: Hiện tượng lạ hoặc sự thật khoa học gây sốc.
• Phenomenon: Giải thích thứ đang xảy ra.
• Mechanism: Cách nó vận hành – dễ hiểu hóa.
• Implication: Tác động – ứng dụng vào đời sống.
• Outro: Câu "wow" khiến người xem share ngay.`
    },
    'Công Nghệ': {
        role: "Chuyên gia AI/Blockchain",
        structure: `• Hook: Xu hướng/công nghệ gây chấn động.
• Tech Insight: Giải thích lõi công nghệ.
• Demo/Use-case: Ví dụ thực tế – dễ hình dung.
• Implication: Cơ hội – rủi ro – tương lai.
• Outro: Câu dự báo đắt giá, tạo sức nặng.`
    }
};

export const IMAGE_STYLES = [
    'Cinematic', 'Photorealistic', 'Anime', 'Concept Art', '3D Render', 'Impressionism', 'Cyberpunk', 'Steampunk', 'Fantasy', 'Minimalist', 'Abstract', 'Surrealism', 'Pop Art', 'Art Deco', 'Watercolor', 'Oil Painting', 'Charcoal Sketch', 'Pixel Art', 'Low Poly', 'Art Nouveau', 'Bauhaus', 'Baroque', 'Gothic', 'Cubism', 'Futurism', 'Expressionism', 'Graffiti', 'Vintage', 'Comic Book', 'Vaporwave'
];

export const VIDEO_STYLES = [
    'Cinematic', 'Documentary', 'Vlog', 'Action', 'Horror', 'Sci-Fi', 'Comedy', 'Animation', 'Music Video'
];

export const CAMERA_POVS = ['First-person POV', 'Third-person POV', 'Top-down', 'Isometric', 'Shoulder view'];
export const LENSES = ['35mm', '50mm', '85mm', 'Anamorphic', 'Wide-angle', 'Telephoto'];
export const MOTIONS = ['Slow pan', 'Whip pan', 'Orbit', 'Dolly-in', 'Dolly-out', 'Crane shot', 'Handheld'];

export const VOICES = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'];
export const THUMBNAIL_STYLES = ['Realistic', 'Cinematic', 'Cartoon', 'Minimalist', 'Viral', 'WHISK'];