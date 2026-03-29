import { Vehicle } from './types';

export const MOCK_VEHICLES: Vehicle[] = [
  {
    id: '1',
    brand: 'Toyota',
    model: 'Corolla GR-Sport',
    year: 2023,
    price: 899000,
    km: 15000,
    transmission: 'Automática',
    fuel: 'Híbrido',
    color: 'Blanco Perlado',
    vin: '1NXBR32E...4567',
    type: 'Sedán',
    description: 'Este Toyota Corolla 2023 se encuentra en impecables condiciones, prácticamente nuevo. Cuenta con el paquete GR-Sport que incluye rines de aleación exclusivos, detalles estéticos deportivos y una suspensión ajustada para una mejor respuesta.',
    images: [
      'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1590362891991-f776e747a588?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=1000&auto=format&fit=crop'
    ],
    status: 'Disponible',
    isFeatured: true,
    hp: 184
  },
  {
    id: '2',
    brand: 'Tesla',
    model: 'Model S Plaid',
    year: 2024,
    price: 1899900,
    km: 0,
    transmission: 'Automática',
    fuel: 'Eléctrico',
    color: 'Azul Profundo',
    vin: '5YJSA1E4...1234',
    type: 'Sedán',
    description: 'El Tesla Model S Plaid es el sedán de producción con la aceleración más rápida del mundo. Con tres motores de alto rendimiento, ofrece tracción total y una potencia increíble.',
    images: [
      'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1536700503339-1e4b06520771?q=80&w=1000&auto=format&fit=crop'
    ],
    status: 'Disponible',
    isFeatured: true,
    hp: 1020
  },
  {
    id: '3',
    brand: 'BMW',
    model: 'X5 M Competition',
    year: 2023,
    price: 2250000,
    km: 5000,
    transmission: 'Automática',
    fuel: 'Gasolina',
    color: 'Gris Donington',
    vin: 'WBSJU0C5...5678',
    type: 'SUV',
    description: 'El BMW X5 M Competition combina el ADN de un deportivo de alto rendimiento con la versatilidad de un SUV de lujo.',
    images: [
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1580273916550-e323be2ae537?q=80&w=1000&auto=format&fit=crop'
    ],
    status: 'Disponible',
    isFeatured: true,
    hp: 625,
    seats: 5
  },
  {
    id: '4',
    brand: 'Porsche',
    model: '911 GT3 RS',
    year: 2024,
    price: 4476000,
    km: 100,
    transmission: 'Manual',
    fuel: 'Gasolina',
    color: 'Verde Pitón',
    vin: 'WP0ZZZ99...9012',
    type: 'Deportivo',
    description: 'Diseñado para el circuito pero legal para la calle. El 911 GT3 RS es la máxima expresión de la ingeniería de Porsche.',
    images: [
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?q=80&w=1000&auto=format&fit=crop'
    ],
    status: 'Disponible',
    isFeatured: true,
    hp: 518
  }
];
