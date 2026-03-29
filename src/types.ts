export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  km: number;
  transmission: 'Automática' | 'Manual';
  fuel: 'Híbrido' | 'Gasolina' | 'Diesel' | 'Eléctrico';
  color: string;
  vin: string;
  type: string;
  description: string;
  images: string[];
  status: 'Disponible' | 'Vendido' | 'Reservado' | 'Mantenimiento';
  isFeatured?: boolean;
  hp?: number;
  seats?: number;
}

export type View = 'catalog' | 'detail' | 'login' | 'admin' | 'edit';
