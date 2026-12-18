export interface Product {
  _id: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviewCount: number;
  totalSales: number;
  fileType: string;
  fileSize: string;
  software: string;
  thumbnail: string;
  previewImages: string[];
  description: string;
  shortDescription?: string;
  tags: string[];
  status: "pending" | "approved" | "rejected" | "archived";
  sellerId: string;
  sellerName: string;
  sellerImage?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
}

export interface Creator {
  sellerId: string;
  sellerName: string;
  sellerImage?: string;
  productCount: number;
  totalSales: number;
  averageRating: number;
}
