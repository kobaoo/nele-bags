export interface Review {
  name: string;
  text: string;
  bagSlug?: string;
}

// TODO: вставить реальные отзывы. Пока массив пустой, блок на главной не рендерится.
export const reviews: Review[] = [];
