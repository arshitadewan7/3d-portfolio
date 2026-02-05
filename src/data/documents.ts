export interface DocumentData {
  name: string;
  sections: {
    label: string;
    content: string;
    type: 'paragraph' | 'metadata';
  }[];
}

export const documentsData: DocumentData[] = [
  {
    name: "Alexandra Chen",
    sections: [
      {
        label: "Identity",
        content: "Creative Director & Brand Strategist",
        type: "metadata"
      },
      {
        label: "Practice",
        content: "Award-winning designer specializing in brand identity, digital experiences, and strategic visual systems. Led projects for Fortune 500 companies and emerging startups across technology, fashion, and cultural sectors.",
        type: "paragraph"
      },
      {
        label: "Foundation",
        content: "Based in San Francisco with formal training in fine arts and interactive design from Rhode Island School of Design. Fifteen years of experience bridging traditional craft with digital innovation.",
        type: "paragraph"
      }
    ]
  },
  {
    name: "Selected Works",
    sections: [
      {
        label: "Portfolio",
        content: "2019-2024 Curated Projects",
        type: "metadata"
      },
      {
        label: "Approach",
        content: "Each project represents thoughtful collaboration between client vision and strategic design thinking. Work explores the intersection of technology and human emotion, creating experiences that resonate on both functional and emotional levels.",
        type: "paragraph"
      },
      {
        label: "Expertise",
        content: "Brand identity systems, digital product design, interactive installations, environmental graphics, and creative direction. Specialized in helping technology companies articulate their human side through design.",
        type: "paragraph"
      }
    ]
  },
  {
    name: "Correspondence",
    sections: [
      {
        label: "Availability",
        content: "Open to select consulting projects and creative partnerships",
        type: "metadata"
      },
      {
        label: "Interests",
        content: "Particularly interested in brands with strong ethical foundations, innovative visions, and commitment to meaningful impact. Currently exploring projects at the intersection of sustainability, technology, and cultural narrative.",
        type: "paragraph"
      },
      {
        label: "Contact",
        content: "Available for freelance projects and collaborations starting Q2 2024. Direct inquiries preferred for meaningful discussion about potential partnerships.",
        type: "paragraph"
      }
    ]
  }
];