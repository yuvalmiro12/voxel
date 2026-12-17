export interface MockModel {
  id: string;
  url: string;
  name: string;
  volume_cm3: number;
  weight_g: number;
  print_time_hours: number;
}

export const MOCK_MODELS: MockModel[] = [
  {
    id: 'duck',
    url: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
    name: 'Astronaut',
    volume_cm3: 18.4,
    weight_g: 28,
    print_time_hours: 3.2,
  },
  {
    id: 'horse',
    url: 'https://modelviewer.dev/shared-assets/models/Horse.glb',
    name: 'Horse',
    volume_cm3: 31.2,
    weight_g: 44,
    print_time_hours: 5.8,
  },
  {
    id: 'shishkebab',
    url: 'https://modelviewer.dev/shared-assets/models/shishkebab.glb',
    name: 'Figurine',
    volume_cm3: 8.6,
    weight_g: 12,
    print_time_hours: 1.9,
  },
];

export const mockGenerate = async (_imageFile: File): Promise<MockModel> => {
  const steps = [2000, 2500, 2500, 2000];
  for (const delay of steps) {
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  return MOCK_MODELS[Math.floor(Math.random() * MOCK_MODELS.length)];
};
