export interface FAQItem {
  id: string;
  question: {
    en: string;
    vi: string;
  };
  answer: {
    en: string;
    vi: string;
  };
}

export const FAQ_DATA: FAQItem[] = [
  {
    id: "faq-1",
    question: {
      en: "What does ThinkAI Studio build?",
      vi: "ThinkAI Studio xây những gì?",
    },
    answer: {
      en: "High-performance web applications, precision UI design systems, and resilient cloud delivery pipelines.",
      vi: "Ứng dụng web hiệu năng cao, hệ thống thiết kế UI chính xác và đường triển khai cloud ổn định.",
    },
  },
  {
    id: "faq-2",
    question: {
      en: "How fast do you reply?",
      vi: "Bao lâu thì được phản hồi?",
    },
    answer: {
      en: "Within 4-8 hours on working days.",
      vi: "Trong vòng 4-8 giờ vào ngày làm việc.",
    },
  },
  {
    id: "faq-3",
    question: {
      en: "Which stack do you use?",
      vi: "Bạn dùng công nghệ gì?",
    },
    answer: {
      en: "Next.js, React and TypeScript on the front; Go, Docker, Kubernetes and Argo CD on the delivery side.",
      vi: "Next.js, React và TypeScript ở phía giao diện; Go, Docker, Kubernetes và Argo CD ở phía triển khai.",
    },
  },
  {
    id: "faq-4",
    question: {
      en: "Are you available for new work?",
      vi: "Hiện có nhận dự án mới không?",
    },
    answer: {
      en: "Yes - currently available for systems and web engineering work.",
      vi: "Có - hiện đang nhận các dự án hệ thống và web.",
    },
  },
  {
    id: "faq-5",
    question: {
      en: "Who runs ThinkAI Studio?",
      vi: "Ai đứng sau ThinkAI Studio?",
    },
    answer: {
      en: "Bình Minh, an AI Engineer at VERON (Veron Group) with a DevOps and systems background. The studio stays small so the engineering does not get handed off.",
      vi: "Bình Minh, AI Engineer tại VERON (Veron Group) với nền tảng DevOps và hệ thống. Studio giữ quy mô nhỏ để phần kỹ thuật không bị chuyển tay qua lại.",
    },
  },
];
