export interface PaqueteUserReviewDTO {
  id: number;
  paqueteId: number;
  userId: number;
  username: string;
  rating: number;
  comentario: string;
  fechaCreacion: string;
}

export interface PaqueteUserReviewCreateUpdateDTO {
  paqueteId: number;
  userId: number;
  rating: number;
  comentario: string;
}

export interface ReviewsPagedResponse {
  content: PaqueteUserReviewDTO[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  success: boolean;
  errorMessage?: string;
}

export interface GuiaUserReviewDTO {
  id: number;
  guiaId: number;
  userId: number;
  username: string;
  guiaName: string;
  comentario: string;
  fechaCreacion: string;
}

export interface GuiaUserReviewCreateUpdateDTO {
  guiaId: number;
  userId: number;
  comentario: string;
}

export interface GuiaReviewsPagedResponse {
  content: GuiaUserReviewDTO[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  success: boolean;
  errorMessage?: string;
}
