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
