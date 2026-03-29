import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Bell, 
  User, 
  Heart, 
  Share2, 
  ArrowLeft, 
  ChevronDown, 
  Filter, 
  Plus, 
  Home, 
  Calendar, 
  LayoutDashboard, 
  Settings, 
  BarChart3, 
  Package,
  Edit,
  Trash2,
  Save,
  Camera,
  LogOut,
  Phone,
  MessageCircle,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  Eye,
  EyeOff,
  Lock,
  ChevronRight,
  ChevronLeft,
  Menu,
  X,
  Mail,
  Zap,
  Car,
  Truck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Vehicle, View } from './types';
import { MOCK_VEHICLES } from './constants';
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs,
  onSnapshot,
  deleteDoc,
  doc,
  Timestamp,
  handleFirestoreError,
  OperationType,
  User as FirebaseUser
} from './firebase';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn("animate-pulse bg-slate-200 dark:bg-slate-800 rounded", className)} />
  );
}

function VehicleCardSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-lg p-3 border border-slate-100 dark:border-slate-800">
      <Skeleton className="aspect-video w-full rounded-md mb-3" />
      <Skeleton className="h-3 w-1/4 mb-2" />
      <Skeleton className="h-5 w-3/4 mb-2" />
      <Skeleton className="h-3 w-1/2 mb-4" />
      <Skeleton className="h-6 w-1/3" />
    </div>
  );
}

function FeaturedVehicleCardSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      <Skeleton className="aspect-[16/10] w-full" />
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div className="w-full">
            <Skeleton className="h-6 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/4" />
          </div>
          <Skeleton className="h-8 w-1/4" />
        </div>
        <div className="flex gap-4 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-4 w-1/4" />
        </div>
      </div>
    </div>
  );
}

function DetailScreenSkeleton({ onBack }: { onBack: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] bg-background-light dark:bg-background-dark overflow-y-auto no-scrollbar">
      <div className="flex items-center bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl sticky top-0 z-50 px-4 py-4 pt-[calc(1rem+env(safe-area-inset-top))] justify-between border-b border-slate-200 dark:border-slate-800">
        <button onClick={onBack} className="text-slate-900 dark:text-slate-100 flex size-11 shrink-0 items-center justify-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all active:scale-90">
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-slate-900 dark:text-slate-100 text-lg font-bold leading-tight tracking-tight flex-1 px-2 text-center">Detalle</h2>
        <div className="size-11" />
      </div>

      <div className="p-4">
        <Skeleton className="aspect-[16/10] w-full rounded-xl mb-4" />
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm mb-4">
          <div className="flex justify-between w-full items-start mb-4">
            <div className="w-full">
              <Skeleton className="h-10 w-1/2 mb-2" />
              <Skeleton className="h-6 w-3/4" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <div className="flex gap-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            <Skeleton className="h-10 w-1/4" />
            <Skeleton className="h-10 w-1/4" />
            <Skeleton className="h-10 w-1/4" />
          </div>
        </div>

        <div className="mb-4">
          <Skeleton className="h-6 w-1/3 mb-4" />
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="p-4 flex justify-between items-center">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-1/4" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminInventorySkeleton() {
  return (
    <div className="divide-y divide-slate-100 dark:divide-slate-800">
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Skeleton className="h-16 w-24 rounded-xl flex-shrink-0" />
            <div className="min-w-0">
              <Skeleton className="h-5 w-40 mb-2" />
              <Skeleton className="h-3 w-24 mb-2" />
              <Skeleton className="h-4 w-16 rounded-lg" />
            </div>
          </div>
          <Skeleton className="h-10 w-10 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [view, setView] = useState<View>('catalog');
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Sync mock data to Firestore and fetch vehicles
  useEffect(() => {
    const syncAndFetch = async () => {
      try {
        const vehiclesCol = collection(db, 'vehicles');
        const snapshot = await getDocs(vehiclesCol);
        
        if (snapshot.empty) {
          // Populate with mock data if empty
          for (const v of MOCK_VEHICLES) {
            await addDoc(vehiclesCol, { ...v, createdAt: Timestamp.now() });
          }
        }

        // Real-time listener for vehicles
        const unsubscribe = onSnapshot(vehiclesCol, (snap) => {
          const vehicleList = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));
          setVehicles(vehicleList);
          setIsLoading(false);
        }, (err) => {
          handleFirestoreError(err, OperationType.LIST, 'vehicles');
          setIsLoading(false);
        });

        return unsubscribe;
      } catch (error) {
        console.error("Sync error:", error);
      }
    };

    const unsubPromise = syncAndFetch();
    return () => {
      unsubPromise.then(unsub => unsub && unsub());
    };
  }, []);

  // Notification listener for new vehicles matching subscriptions
  useEffect(() => {
    if (!user) return;

    const subscriptionsCol = collection(db, 'subscriptions');
    const q = query(subscriptionsCol, where('userId', '==', user.uid));
    
    let isInitialLoad = true;
    const unsubscribeVehicles = onSnapshot(collection(db, 'vehicles'), (snap) => {
      if (isInitialLoad) {
        isInitialLoad = false;
        return;
      }

      snap.docChanges().forEach(async (change) => {
        if (change.type === 'added') {
          const newVehicle = change.doc.data() as Vehicle;
          
          // Check against user's subscriptions
          const subSnap = await getDocs(q);
          subSnap.docs.forEach(subDoc => {
            const sub = subDoc.data();
            const filters = sub.filters;
            
            let match = true;
            if (filters.brand && newVehicle.brand !== filters.brand) match = false;
            if (filters.maxPrice && newVehicle.price > filters.maxPrice) match = false;
            if (filters.minYear && newVehicle.year < filters.minYear) match = false;
            if (filters.fuel && newVehicle.fuel !== filters.fuel) match = false;

            if (match) {
              setNotifications(prev => [{
                id: Date.now(),
                title: '¡Nueva coincidencia!',
                message: `Se ha añadido un ${newVehicle.brand} ${newVehicle.model} que coincide con tu búsqueda.`,
                vehicle: newVehicle
              }, ...prev]);
            }
          });
        }
      });
    });

    return () => unsubscribeVehicles();
  }, [user]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const navigateToDetail = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setView('detail');
    window.scrollTo(0, 0);
  };

  const navigateToEdit = (vehicle: Vehicle | null) => {
    setSelectedVehicle(vehicle);
    setView('edit');
    window.scrollTo(0, 0);
  };

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      setView('admin');
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setView('catalog');
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  if (!isAuthReady) return null;

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors duration-300 selection:bg-primary/30">
      <AnimatePresence mode="wait">
        {view === 'login' && <LoginScreen onLogin={handleLogin} onBack={() => setView('catalog')} />}
        {view === 'catalog' && (
          <CatalogScreen 
            onSelectVehicle={navigateToDetail} 
            onLoginClick={() => setView(user ? 'admin' : 'login')}
            isLoggedIn={!!user}
            user={user}
            vehicles={vehicles}
            notifications={notifications}
            onClearNotifications={() => setNotifications([])}
            isLoading={isLoading}
          />
        )}
        {view === 'detail' && (
          selectedVehicle ? (
            <DetailScreen 
              vehicle={selectedVehicle} 
              onBack={() => setView('catalog')} 
            />
          ) : (
            <DetailScreenSkeleton onBack={() => setView('catalog')} />
          )
        )}
        {view === 'admin' && (
          <AdminDashboard 
            onEdit={navigateToEdit} 
            onLogout={handleLogout}
            onViewCatalog={() => setView('catalog')}
            vehicles={vehicles}
            user={user}
            isLoading={isLoading}
          />
        )}
        {view === 'edit' && (
          <EditVehicleScreen 
            vehicle={selectedVehicle} 
            onBack={() => setView('admin')} 
            onSave={() => setView('admin')}
          />
        )}
      </AnimatePresence>

      {/* Bottom Nav for Mobile - Refined for Native Feel */}
      {['catalog', 'admin'].includes(view) && (
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 px-6 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
          <div className="flex justify-between items-center max-w-md mx-auto">
            <button 
              onClick={() => setView('catalog')}
              className={cn(
                "flex flex-col items-center gap-1.5 transition-all active:scale-90", 
                view === 'catalog' ? "text-primary" : "text-slate-400"
              )}
            >
              <div className={cn("p-1 rounded-xl transition-colors", view === 'catalog' && "bg-primary/10")}>
                <Car size={24} fill={view === 'catalog' ? "currentColor" : "none"} />
              </div>
              <span className="text-[11px] font-bold tracking-tight">Inventario</span>
            </button>
            <button 
              onClick={() => setView(user ? 'admin' : 'login')}
              className={cn(
                "flex flex-col items-center gap-1.5 transition-all active:scale-90", 
                view === 'admin' ? "text-primary" : "text-slate-400"
              )}
            >
              <div className={cn("p-1 rounded-xl transition-colors", view === 'admin' && "bg-primary/10")}>
                <User size={24} fill={view === 'admin' ? "currentColor" : "none"} />
              </div>
              <span className="text-[11px] font-bold tracking-tight">Administrador</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}

// --- Screens ---

function CatalogScreen({ onSelectVehicle, onLoginClick, isLoggedIn, user, vehicles, notifications, onClearNotifications, isLoading }: { 
  onSelectVehicle: (v: Vehicle) => void, 
  onLoginClick: () => void,
  isLoggedIn: boolean,
  user: FirebaseUser | null,
  vehicles: Vehicle[],
  notifications: any[],
  onClearNotifications: () => void,
  isLoading: boolean
}) {
  const [showSubModal, setShowSubModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState({
    brand: '',
    maxPrice: 0,
    minYear: 0,
    fuel: ''
  });

  const filteredVehicles = vehicles.filter(v => {
    const matchesSearch = v.brand.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         v.model.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBrand = !activeFilters.brand || v.brand === activeFilters.brand;
    const matchesPrice = !activeFilters.maxPrice || v.price <= activeFilters.maxPrice;
    const matchesYear = !activeFilters.minYear || v.year >= activeFilters.minYear;
    const matchesFuel = !activeFilters.fuel || v.fuel === activeFilters.fuel;
    
    return matchesSearch && matchesBrand && matchesPrice && matchesYear && matchesFuel;
  });

  const brands = Array.from(new Set(vehicles.map(v => v.brand)));
  const fuels = Array.from(new Set(vehicles.map(v => v.fuel)));

  const handleSubscribe = async () => {
    if (!user) {
      onLoginClick();
      return;
    }
    setShowSubModal(true);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="pb-32 md:pb-0"
    >
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary p-2 rounded-xl text-white shadow-lg shadow-primary/20">
              <Car size={22} />
            </div>
            <h1 className="text-xl font-bold tracking-tight">AutoDrive</h1>
          </div>
          
          <div className="flex-1 max-w-2xl hidden md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-none rounded-lg focus:ring-2 focus:ring-primary text-sm" 
                placeholder="Buscar marca, modelo o estilo..." 
                type="text"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
              >
                <Bell size={20} />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full border-2 border-white dark:border-slate-900 animate-pulse"></span>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden z-50"
                  >
                    <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                      <h3 className="font-bold text-sm">Notificaciones</h3>
                      {notifications.length > 0 && (
                        <button onClick={onClearNotifications} className="text-[10px] font-bold text-primary uppercase tracking-widest hover:underline">Limpiar</button>
                      )}
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <Bell size={32} className="mx-auto text-slate-200 mb-2" />
                          <p className="text-xs text-slate-400">No tienes notificaciones nuevas</p>
                        </div>
                      ) : (
                        notifications.map(notif => (
                          <div 
                            key={notif.id} 
                            onClick={() => { onSelectVehicle(notif.vehicle); setShowNotifications(false); }}
                            className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer border-b border-slate-50 dark:border-slate-800 last:border-0"
                          >
                            <div className="flex gap-3">
                              <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                                <img src={notif.vehicle.images[0]} alt="" className="w-full h-full object-cover" />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-primary mb-0.5">{notif.title}</p>
                                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">{notif.message}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button 
              onClick={onLoginClick}
              className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 hover:bg-primary/20 transition-colors overflow-hidden"
            >
              {user?.photoURL ? (
                <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User size={20} className="text-primary" />
              )}
            </button>
          </div>
        </div>
        
        <div className="px-4 pb-3 md:hidden">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-none rounded-lg focus:ring-2 focus:ring-primary text-sm" 
              placeholder="Buscar vehículos..." 
              type="text"
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
            <select 
              value={activeFilters.brand}
              onChange={(e) => setActiveFilters(prev => ({ ...prev, brand: e.target.value }))}
              className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
            >
              <option value="">Todas las Marcas</option>
              {brands.map(b => <option key={b} value={b}>{b}</option>)}
            </select>

            <select 
              value={activeFilters.fuel}
              onChange={(e) => setActiveFilters(prev => ({ ...prev, fuel: e.target.value }))}
              className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
            >
              <option value="">Todos los Combustibles</option>
              {fuels.map(f => <option key={f} value={f}>{f}</option>)}
            </select>

            <select 
              value={activeFilters.maxPrice || ''}
              onChange={(e) => setActiveFilters(prev => ({ ...prev, maxPrice: Number(e.target.value) }))}
              className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
            >
              <option value="">Cualquier Precio</option>
              <option value="500000">Hasta $500,000</option>
              <option value="1000000">Hasta $1,000,000</option>
              <option value="2000000">Hasta $2,000,000</option>
              <option value="5000000">Hasta $5,000,000</option>
            </select>

            {(activeFilters.brand || activeFilters.fuel || activeFilters.maxPrice > 0) && (
              <button 
                onClick={() => setActiveFilters({ brand: '', fuel: '', maxPrice: 0, minYear: 0 })}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-lg text-sm font-bold hover:bg-slate-200 transition-colors"
              >
                Limpiar
              </button>
            )}
          </div>

          <button 
            onClick={handleSubscribe}
            className="flex items-center justify-center gap-2 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl shadow-lg shadow-emerald-500/20 transition-all font-bold text-sm active:scale-95"
          >
            <Bell size={18} />
            Recibir alertas de búsqueda
          </button>
        </div>

        {showSubModal && (
          <SubscriptionModal 
            user={user} 
            onClose={() => setShowSubModal(false)} 
            currentFilters={activeFilters}
          />
        )}

        {/* Featured */}
        {(isLoading || filteredVehicles.some(v => v.isFeatured)) && (
          <section className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold tracking-tight">Vehículos Destacados</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoading ? (
                [1, 2, 3].map(i => <FeaturedVehicleCardSkeleton key={i} />)
              ) : (
                filteredVehicles.filter(v => v.isFeatured).map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} onClick={() => onSelectVehicle(vehicle)} />
                ))
              )}
            </div>
          </section>
        )}

        {/* All Grid */}
        <section>
          <h2 className="text-2xl font-bold tracking-tight mb-6">
            {isLoading ? 'Cargando vehículos...' : (filteredVehicles.length > 0 ? 'Vehículos Disponibles' : 'No se encontraron vehículos')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              [1, 2, 3, 4, 5, 6, 7, 8].map(i => <VehicleCardSkeleton key={i} />)
            ) : (
              filteredVehicles.map((vehicle) => (
              <div 
                key={vehicle.id} 
                onClick={() => onSelectVehicle(vehicle)}
                className="bg-white dark:bg-slate-900 rounded-lg p-3 border border-slate-100 dark:border-slate-800 hover:border-primary/40 transition-all cursor-pointer group"
              >
                <div className="aspect-video overflow-hidden rounded-md mb-3">
                  <img 
                    src={vehicle.images[0]} 
                    alt={vehicle.model} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <p className="text-xs text-primary font-semibold">{vehicle.brand}</p>
                <h4 className="font-bold text-slate-900 dark:text-white truncate">{vehicle.model}</h4>
                <p className="text-slate-500 text-xs mb-2">{vehicle.year} • {vehicle.km.toLocaleString()} km</p>
                <p className="text-lg font-bold text-primary">${vehicle.price.toLocaleString()} MXN</p>
              </div>
              ))
            )}
          </div>
        </section>
      </main>

      {/* Desktop Footer */}
      <footer className="hidden md:block bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 mt-20 py-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-4 gap-8 mb-10">
            <div className="col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <Car className="text-primary" size={24} />
                <h2 className="text-lg font-bold tracking-tight">AutoDrive</h2>
              </div>
              <p className="text-slate-500 text-sm">Tu plataforma de confianza para encontrar el vehículo perfecto que se adapte a tu estilo de vida.</p>
            </div>
            <div>
              <h3 className="font-bold text-sm mb-4">Empresa</h3>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><a className="hover:text-primary" href="#">Sobre nosotros</a></li>
                <li><a className="hover:text-primary" href="#">Servicios</a></li>
                <li><a className="hover:text-primary" href="#">Blog</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-sm mb-4">Soporte</h3>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><a className="hover:text-primary" href="#">Ayuda</a></li>
                <li><a className="hover:text-primary" href="#">Términos</a></li>
                <li><a className="hover:text-primary" href="#">Contacto</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-sm mb-4">Boletín</h3>
              <p className="text-sm text-slate-500 mb-3">Recibe las últimas ofertas.</p>
              <div className="flex gap-2">
                <input className="flex-1 text-sm bg-slate-100 dark:bg-slate-800 border-none rounded-lg px-3" placeholder="Email" type="email" />
                <button className="bg-primary text-white p-2 rounded-lg">
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
          <div className="pt-8 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs text-slate-400">
            <p>© 2024 AutoDrive. Todos los derechos reservados.</p>
            <div className="flex gap-4">
              <a href="#">Facebook</a>
              <a href="#">Instagram</a>
              <a href="#">Twitter</a>
            </div>
          </div>
        </div>
      </footer>
    </motion.div>
  );
}

function VehicleCard({ vehicle, onClick }: { vehicle: Vehicle, onClick: () => void, key?: string }) {
  return (
    <div 
      onClick={onClick}
      className="group bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-md transition-all cursor-pointer"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <img 
          src={vehicle.images[0]} 
          alt={vehicle.model} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        {vehicle.km === 0 && (
          <div className="absolute top-3 left-3 bg-primary text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded">Nuevo</div>
        )}
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white leading-tight">{vehicle.brand} {vehicle.model}</h3>
            <p className="text-slate-500 text-sm">{vehicle.year}</p>
          </div>
          <span className="text-xl font-black text-primary">${vehicle.price.toLocaleString()} MXN</span>
        </div>
        <div className="flex gap-4 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
            <Clock size={16} />
            <span className="text-xs">{vehicle.km.toLocaleString()} km</span>
          </div>
          <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
            <Settings size={16} />
            <span className="text-xs">{vehicle.transmission}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SpecRow({ label, value, icon, isMono }: { label: string; value: string; icon: React.ReactNode; isMono?: boolean }) {
  return (
    <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-900">
      <div className="flex items-center gap-3">
        <div className="text-slate-400 dark:text-slate-500">
          {icon}
        </div>
        <span className="text-slate-500 dark:text-slate-400 text-sm font-medium">{label}</span>
      </div>
      <span className={cn(
        "text-slate-900 dark:text-slate-100 text-sm font-bold tracking-tight",
        isMono && "font-mono"
      )}>
        {value}
      </span>
    </div>
  );
}

function DetailScreen({ vehicle, onBack }: { vehicle: Vehicle, onBack: () => void }) {
  const isSharingRef = React.useRef(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const galleryRef = useRef<HTMLDivElement>(null);

  const handleShare = async () => {
    if (isSharingRef.current) return;

    const shareData = {
      title: `${vehicle.brand} ${vehicle.model} ${vehicle.year} | AutoDrive`,
      text: `Mira este ${vehicle.brand} ${vehicle.model} ${vehicle.year} por $${vehicle.price.toLocaleString()} MXN en AutoDrive.`,
      url: window.location.href,
    };

    if (navigator.share) {
      isSharingRef.current = true;
      try {
        await navigator.share(shareData);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.error('Error sharing:', err);
        }
      } finally {
        isSharingRef.current = false;
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    }
  };

  const handleEmail = () => {
    const subject = encodeURIComponent(`Interés en ${vehicle.brand} ${vehicle.model} ${vehicle.year}`);
    const body = encodeURIComponent(
      `Hola,\n\nEstoy interesado en el siguiente vehículo que vi en AutoDrive:\n\n` +
      `Vehículo: ${vehicle.brand} ${vehicle.model} ${vehicle.year}\n` +
      `Precio: $${vehicle.price.toLocaleString()} MXN\n` +
      `Kilometraje: ${vehicle.km.toLocaleString()} km\n` +
      `Transmisión: ${vehicle.transmission}\n` +
      `Combustible: ${vehicle.fuel}\n\n` +
      `Enlace: ${window.location.href}\n\n` +
      `Por favor, póngase en contacto conmigo para más información.`
    );
    window.location.href = `mailto:ventas@autodrive.mx?subject=${subject}&body=${body}`;
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(
      `Hola, estoy interesado en el vehículo ${vehicle.brand} ${vehicle.model} ${vehicle.year} ` +
      `con precio de $${vehicle.price.toLocaleString()} MXN que vi en AutoDrive.`
    );
    window.open(`https://wa.me/527474996386?text=${text}`, '_blank');
  };

  const [showFullScreen, setShowFullScreen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const scrollToImage = (index: number) => {
    if (!galleryRef.current) return;
    const container = galleryRef.current;
    const items = container.querySelectorAll('.snap-center');
    if (items[index]) {
      items[index].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      setCurrentImageIndex(index);
    }
  };

  const handleScroll = () => {
    if (!galleryRef.current) return;
    const container = galleryRef.current;
    const scrollLeft = container.scrollLeft;
    const itemWidth = container.offsetWidth * 0.85; // matching min-w-[85vw]
    const index = Math.round(scrollLeft / itemWidth);
    if (index !== currentImageIndex) {
      setCurrentImageIndex(index);
    }
  };

  return (
    <motion.div 
      initial={{ x: '100%' }} 
      animate={{ x: 0 }} 
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      className="fixed inset-0 z-[60] bg-background-light dark:bg-background-dark overflow-y-auto no-scrollbar"
    >
      {/* Top Nav */}
      <div className="flex items-center bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl sticky top-0 z-50 px-4 py-4 pt-[calc(1rem+env(safe-area-inset-top))] justify-between border-b border-slate-200 dark:border-slate-800">
        <button 
          onClick={onBack}
          className="text-slate-900 dark:text-slate-100 flex size-11 shrink-0 items-center justify-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all active:scale-90"
        >
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-slate-900 dark:text-slate-100 text-lg font-bold leading-tight tracking-tight flex-1 px-2 text-center">Detalle</h2>
        <div className="flex gap-1 items-center justify-end">
          <button 
            onClick={handleShare}
            className="flex size-11 items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all active:scale-90"
          >
            <Share2 size={20} />
          </button>
        </div>
      </div>

      {/* Gallery Carousel */}
      <div className="relative group">
        <div 
          ref={galleryRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
        >
          <div className="flex items-stretch p-4 gap-3">
            {vehicle.images.map((img, idx) => (
              <div 
                key={idx} 
                onClick={() => {
                  setSelectedImageIndex(idx);
                  setShowFullScreen(true);
                }}
                className="flex h-full flex-1 flex-col gap-4 rounded-xl min-w-[85vw] md:min-w-[600px] snap-center cursor-zoom-in"
              >
                <div 
                  className="w-full bg-center bg-no-repeat aspect-[16/10] bg-cover rounded-xl shadow-sm border border-slate-200 dark:border-slate-800" 
                  style={{ backgroundImage: `url("${img}")` }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Arrows */}
        {vehicle.images.length > 1 && (
          <>
            <button 
              onClick={() => scrollToImage(Math.max(0, currentImageIndex - 1))}
              className={cn(
                "absolute left-6 top-1/2 -translate-y-1/2 size-10 flex items-center justify-center rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shadow-lg border border-slate-200 dark:border-slate-800 transition-all active:scale-90 opacity-0 group-hover:opacity-100",
                currentImageIndex === 0 && "hidden"
              )}
            >
              <ChevronLeft size={20} className="text-slate-900 dark:text-white" />
            </button>
            <button 
              onClick={() => scrollToImage(Math.min(vehicle.images.length - 1, currentImageIndex + 1))}
              className={cn(
                "absolute right-6 top-1/2 -translate-y-1/2 size-10 flex items-center justify-center rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shadow-lg border border-slate-200 dark:border-slate-800 transition-all active:scale-90 opacity-0 group-hover:opacity-100",
                currentImageIndex === vehicle.images.length - 1 && "hidden"
              )}
            >
              <ChevronRight size={20} className="text-slate-900 dark:text-white" />
            </button>
          </>
        )}

        {/* Pagination Dots */}
        {vehicle.images.length > 1 && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-1.5 px-3 py-1.5 rounded-full bg-black/20 backdrop-blur-sm">
            {vehicle.images.map((_, idx) => (
              <button
                key={idx}
                onClick={() => scrollToImage(idx)}
                className={cn(
                  "size-1.5 rounded-full transition-all duration-300",
                  idx === currentImageIndex ? "bg-white w-4" : "bg-white/50"
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* Full Screen Image Viewer */}
      <AnimatePresence>
        {showFullScreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center p-4"
          >
            <button 
              onClick={() => setShowFullScreen(false)}
              className="absolute top-6 right-6 size-12 flex items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-all active:scale-90 z-[110]"
            >
              <X size={28} />
            </button>

            <div className="relative w-full max-w-5xl aspect-[16/10]">
              <motion.img
                key={selectedImageIndex}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                src={vehicle.images[selectedImageIndex]}
                alt={`${vehicle.brand} ${vehicle.model}`}
                className="w-full h-full object-contain rounded-xl"
                referrerPolicy="no-referrer"
              />

              {vehicle.images.length > 1 && (
                <>
                  <button 
                    onClick={() => setSelectedImageIndex(prev => Math.max(0, prev - 1))}
                    className={cn(
                      "absolute left-4 top-1/2 -translate-y-1/2 size-12 flex items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-all active:scale-90",
                      selectedImageIndex === 0 && "hidden"
                    )}
                  >
                    <ChevronLeft size={28} />
                  </button>
                  <button 
                    onClick={() => setSelectedImageIndex(prev => Math.min(vehicle.images.length - 1, prev + 1))}
                    className={cn(
                      "absolute right-4 top-1/2 -translate-y-1/2 size-12 flex items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-all active:scale-90",
                      selectedImageIndex === vehicle.images.length - 1 && "hidden"
                    )}
                  >
                    <ChevronRight size={28} />
                  </button>
                </>
              )}
            </div>

            <div className="mt-8 flex gap-2">
              {vehicle.images.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={cn(
                    "size-2 rounded-full transition-all duration-300",
                    idx === selectedImageIndex ? "bg-white w-6" : "bg-white/30"
                  )}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Info Card */}
      <div className="flex p-4">
        <div className="flex w-full flex-col gap-4 items-start bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex justify-between w-full items-start">
            <div className="flex flex-col">
              <p className="text-primary text-3xl font-bold leading-tight tracking-tight">${vehicle.price.toLocaleString()} MXN</p>
              <h1 className="text-slate-900 dark:text-slate-100 text-xl font-bold mt-1">{vehicle.brand} {vehicle.model} {vehicle.year}</h1>
            </div>
            <span className={cn(
              "flex items-center justify-center px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full",
              vehicle.status === 'Vendido' ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
            )}>
              {vehicle.status}
            </span>
          </div>
          
          <div className="flex gap-4 border-t border-slate-100 dark:border-slate-800 pt-4 w-full">
            <div className="flex flex-col">
              <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Kilometraje</span>
              <span className="font-semibold text-sm">{vehicle.km.toLocaleString()} km</span>
            </div>
            <div className="w-px h-8 bg-slate-200 dark:bg-slate-800"></div>
            <div className="flex flex-col">
              <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Transmisión</span>
              <span className="font-semibold text-sm">{vehicle.transmission}</span>
            </div>
            <div className="w-px h-8 bg-slate-200 dark:bg-slate-800"></div>
            <div className="flex flex-col">
              <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Combustible</span>
              <span className="font-semibold text-sm">{vehicle.fuel}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Specs */}
      <div className="px-4 py-2">
        <h3 className="text-slate-900 dark:text-slate-100 text-lg font-bold leading-tight tracking-tight mb-4">Especificaciones Técnicas</h3>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
          <SpecRow label="Marca" value={vehicle.brand} icon={<Car size={18} />} />
          <SpecRow label="Tipo" value={vehicle.type} icon={<Truck size={18} />} />
          <SpecRow label="Modelo (Año)" value={vehicle.year.toString()} icon={<Calendar size={18} />} />
          <SpecRow label="Kilometraje" value={`${vehicle.km.toLocaleString()} km`} icon={<Clock size={18} />} />
          <SpecRow label="Color" value={vehicle.color} icon={<Car size={18} />} />
          <SpecRow label="VIN" value={vehicle.vin} icon={<ShieldCheck size={18} />} isMono />
        </div>
      </div>

      {/* Description */}
      <div className="p-4">
        <h3 className="text-slate-900 dark:text-slate-100 text-lg font-bold leading-tight tracking-tight mb-4">Descripción</h3>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
          <p className="text-slate-600 dark:text-slate-400 text-base leading-relaxed">
            {vehicle.description}
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="sticky bottom-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] flex flex-col gap-3">
        <div className="flex gap-3">
          <button 
            onClick={handleWhatsApp}
            className="flex-1 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl h-12 px-2 bg-[#25D366] text-white text-sm font-bold transition-all active:scale-[0.98] shadow-md shadow-green-500/10 flex"
          >
            <MessageCircle size={18} />
            <span>WhatsApp</span>
          </button>
          <button 
            onClick={() => window.location.href = 'tel:+527474996386'}
            className="flex-1 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl h-12 px-2 bg-primary text-white text-sm font-bold transition-all active:scale-[0.98] shadow-md shadow-primary/10 flex"
          >
            <Phone size={18} />
            <span>Llamar</span>
          </button>
        </div>
        <button 
          onClick={handleEmail}
          className="w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl h-12 px-2 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-bold transition-all active:scale-[0.98] flex"
        >
          <Package size={18} />
          <span>Enviar por Correo</span>
        </button>
      </div>
    </motion.div>
  );
}

function SubscriptionModal({ user, onClose, currentFilters }: { 
  user: FirebaseUser | null, 
  onClose: () => void,
  currentFilters: any
}) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubscribe = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await addDoc(collection(db, 'subscriptions'), {
        userId: user.uid,
        email: user.email,
        filters: currentFilters,
        createdAt: Timestamp.now()
      });
      setSuccess(true);
      setTimeout(onClose, 2000);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'subscriptions');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800"
      >
        <div className="p-8 text-center">
          {success ? (
            <div className="py-6 space-y-4">
              <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto text-emerald-500">
                <CheckCircle2 size={48} />
              </div>
              <h3 className="text-2xl font-bold">¡Suscripción Exitosa!</h3>
              <p className="text-slate-500 dark:text-slate-400">Te avisaremos en cuanto llegue un vehículo que coincida con tus criterios.</p>
            </div>
          ) : (
            <>
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto text-primary mb-6">
                <Bell size={32} />
              </div>
              <h3 className="text-2xl font-bold mb-2">Alertas de Búsqueda</h3>
              <p className="text-slate-500 dark:text-slate-400 mb-8 text-sm">
                ¿No encuentras lo que buscas? Suscríbete y recibe una notificación inmediata cuando agreguemos vehículos similares.
              </p>

              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 mb-8 text-left space-y-3 border border-slate-100 dark:border-slate-700">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tus criterios actuales:</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(currentFilters).map(([key, value]) => (
                    value ? (
                      <span key={key} className="px-3 py-1 bg-white dark:bg-slate-800 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700">
                        {key === 'brand' ? 'Marca' : key === 'maxPrice' ? 'Precio Máx' : key === 'minYear' ? 'Año Mín' : 'Combustible'}: {value}
                      </span>
                    ) : null
                  ))}
                  {!Object.values(currentFilters).some(v => v) && (
                    <span className="text-sm text-slate-500 italic">Todos los vehículos</span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <button 
                  onClick={handleSubscribe}
                  disabled={loading}
                  className="w-full h-14 bg-primary text-white font-bold rounded-2xl shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <Mail size={20} />}
                  Activar Notificaciones
                </button>
                <button 
                  onClick={onClose}
                  className="w-full h-14 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                >
                  Cancelar
                </button>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function LoginScreen({ onLogin, onBack }: { onLogin: () => void, onBack: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }} 
      animate={{ opacity: 1, scale: 1 }} 
      exit={{ opacity: 0, scale: 0.95 }}
      className="flex-1 flex flex-col justify-center items-center px-4 py-12 min-h-screen bg-slate-50 dark:bg-slate-950"
    >
      <button onClick={onBack} className="absolute top-6 left-6 p-2 rounded-full hover:bg-white dark:hover:bg-slate-800 transition-colors shadow-sm">
        <ArrowLeft size={24} />
      </button>

      <div className="w-full max-w-[440px] bg-white dark:bg-slate-900 shadow-2xl rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800">
        <div className="p-10 pb-6 flex flex-col items-center">
          <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-6 rotate-3 shadow-inner">
            <ShieldCheck className="text-primary" size={40} />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-center">AutoDrive Admin</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-3 text-center text-sm font-medium">Acceso exclusivo para personal autorizado</p>
        </div>
        
        <div className="p-10 pt-4 space-y-6">
          <button 
            onClick={onLogin}
            className="w-full h-14 bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 hover:border-primary/50 text-slate-900 dark:text-white font-bold rounded-2xl transition-all shadow-sm flex items-center justify-center gap-3 active:scale-[0.98]"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
            <span>Continuar con Google</span>
          </button>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-slate-100 dark:border-slate-800"></div>
            <span className="flex-shrink mx-4 text-xs text-slate-400 font-bold uppercase tracking-widest">O acceso tradicional</span>
            <div className="flex-grow border-t border-slate-100 dark:border-slate-800"></div>
          </div>

          <div className="space-y-4 opacity-50 pointer-events-none">
            <div className="space-y-2">
              <input 
                className="w-full px-4 h-14 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 outline-none transition-all text-sm font-medium" 
                placeholder="Usuario" 
                type="text" 
                disabled
              />
            </div>
            <div className="space-y-2">
              <input 
                className="w-full px-4 h-14 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 outline-none transition-all text-sm font-medium" 
                placeholder="Contraseña" 
                type="password" 
                disabled
              />
            </div>
          </div>
          
          <p className="text-[10px] text-center text-slate-400 dark:text-slate-500 font-bold uppercase tracking-tighter">
            Al continuar, aceptas nuestros términos de servicio y políticas de seguridad.
          </p>
        </div>
        
        <div className="p-6 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800 text-center">
          <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-black">Secure Core v4.0.1</p>
        </div>
      </div>
    </motion.div>
  );
}

function AdminDashboard({ onEdit, onLogout, onViewCatalog, vehicles, user, isLoading }: { 
  onEdit: (v: Vehicle | null) => void, 
  onLogout: () => void,
  onViewCatalog: () => void,
  vehicles: Vehicle[],
  user: FirebaseUser | null,
  isLoading: boolean
}) {
  const [activeTab, setActiveTab] = useState<'inventory' | 'alerts'>('inventory');
  const [userSubs, setUserSubs] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'subscriptions'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snap) => {
      setUserSubs(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [user]);

  const simulateNewVehicle = async () => {
    try {
      const brands = ['Toyota', 'Honda', 'Ford', 'BMW', 'Tesla', 'Porsche'];
      const brand = brands[Math.floor(Math.random() * brands.length)];
      const newV = {
        brand,
        model: 'Simulated ' + Math.floor(Math.random() * 100),
        year: 2024,
        price: Math.floor(Math.random() * 2000000) + 500000,
        km: 0,
        transmission: 'Automática',
        fuel: Math.random() > 0.5 ? 'Gasolina' : 'Eléctrico',
        color: 'Gris',
        vin: 'SIM' + Date.now(),
        type: 'Sedán',
        description: 'Vehículo de prueba para notificaciones.',
        images: ['https://picsum.photos/seed/' + Date.now() + '/800/600'],
        status: 'Disponible',
        isFeatured: false,
        createdAt: Timestamp.now()
      };
      await addDoc(collection(db, 'vehicles'), newV);
      alert('¡Vehículo simulado añadido! Si coincide con tus alertas, recibirás una notificación.');
    } catch (error) {
      console.error(error);
    }
  };

  const deleteSubscription = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'subscriptions', id));
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="pb-32"
    >
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-background-dark/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-xl text-primary">
              <LayoutDashboard size={22} />
            </div>
            <h1 className="text-xl font-bold tracking-tight">AutoGestión</h1>
          </div>
          <div className="flex items-center gap-1">
            <button 
              onClick={simulateNewVehicle}
              className="hidden md:flex items-center gap-2 px-4 py-2 bg-emerald-500/10 text-emerald-600 rounded-xl text-xs font-bold hover:bg-emerald-500/20 transition-all mr-4"
            >
              <Zap size={16} /> Simular Vehículo
            </button>
            <button onClick={onViewCatalog} className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all active:scale-90" title="Ver Catálogo">
              <Eye size={22} />
            </button>
            <button onClick={onLogout} className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all active:scale-90" title="Cerrar Sesión">
              <LogOut size={22} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 py-6 space-y-8">
        {/* Tabs */}
        <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-800/50 rounded-2xl w-fit">
          <button 
            onClick={() => setActiveTab('inventory')}
            className={cn(
              "px-6 py-2.5 rounded-xl text-sm font-bold transition-all",
              activeTab === 'inventory' ? "bg-white dark:bg-slate-900 shadow-sm text-primary" : "text-slate-500 hover:text-slate-700"
            )}
          >
            Inventario
          </button>
          <button 
            onClick={() => setActiveTab('alerts')}
            className={cn(
              "px-6 py-2.5 rounded-xl text-sm font-bold transition-all",
              activeTab === 'alerts' ? "bg-white dark:bg-slate-900 shadow-sm text-primary" : "text-slate-500 hover:text-slate-700"
            )}
          >
            Mis Alertas ({userSubs.length})
          </button>
        </div>

        {activeTab === 'inventory' ? (
          <>
            {/* Metrics */}
            <section>
              <div className="flex items-end justify-between mb-4">
                <h2 className="text-lg font-bold tracking-tight">Resumen</h2>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Hoy, 10:45 AM</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {isLoading ? (
                  <>
                    <Skeleton className="h-32 rounded-2xl" />
                    <Skeleton className="h-32 rounded-2xl" />
                    <Skeleton className="h-32 rounded-2xl" />
                  </>
                ) : (
                  <>
                    <MetricCard title="Inventario Total" value={vehicles.length.toString()} trend="+5%" icon={<Package size={24} />} />
                    <MetricCard title="Unidades Vendidas" value="45" trend="+12%" icon={<BarChart3 size={24} />} isGreen />
                    <MetricCard title="Disponibles" value={vehicles.filter(v => v.status === 'Disponible').length.toString()} trend="-2%" icon={<CheckCircle2 size={24} />} isBlue />
                  </>
                )}
              </div>
            </section>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
              <div className="relative w-full sm:max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm" 
                  placeholder="Buscar marca, modelo o VIN..." 
                  type="text" 
                />
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-95">
                  <Filter size={18} /> Filtrar
                </button>
                <button 
                  onClick={() => onEdit(null)}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 bg-primary text-white rounded-2xl font-bold text-sm hover:bg-primary/90 transition-all active:scale-95 shadow-lg shadow-primary/20"
                >
                  <Plus size={18} /> Agregar
                </button>
              </div>
            </div>

            {/* Table */}
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                <h2 className="text-lg font-bold tracking-tight">Inventario</h2>
              </div>
              
              {isLoading ? (
                <AdminInventorySkeleton />
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {vehicles.map((vehicle) => (
                    <div key={vehicle.id} className="p-5 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="h-16 w-24 rounded-xl overflow-hidden flex-shrink-0 bg-slate-200 dark:bg-slate-800 shadow-sm">
                          <img src={vehicle.images[0]} alt={vehicle.model} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 dark:text-slate-100 truncate">{vehicle.brand} {vehicle.model}</p>
                          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight mt-0.5">${vehicle.price.toLocaleString()} MXN</p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className={cn(
                              "inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                              vehicle.status === 'Disponible' ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" : "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                            )}>
                              {vehicle.status}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button 
                          onClick={() => onEdit(vehicle)}
                          className="p-3 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-xl transition-all active:scale-90"
                        >
                          <Edit size={20} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : (
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold tracking-tight">Tus Alertas de Búsqueda</h2>
              <p className="text-sm text-slate-500">Recibirás notificaciones cuando se añadan vehículos que coincidan.</p>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                      <Skeleton className="h-10 w-10 rounded-xl" />
                      <Skeleton className="h-8 w-8 rounded-lg" />
                    </div>
                    <div className="space-y-3">
                      <Skeleton className="h-6 w-1/2 mb-2" />
                      <div className="flex flex-wrap gap-2">
                        <Skeleton className="h-6 w-20 rounded-lg" />
                        <Skeleton className="h-6 w-24 rounded-lg" />
                      </div>
                      <Skeleton className="h-4 w-1/3 mt-4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : userSubs.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
                <Bell size={48} className="mx-auto text-slate-200 mb-4" />
                <h3 className="text-lg font-bold mb-2">No tienes alertas activas</h3>
                <p className="text-slate-500 text-sm mb-6">Configura filtros en el catálogo y activa las alertas para no perderte nada.</p>
                <button onClick={onViewCatalog} className="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm">Ir al Catálogo</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {userSubs.map(sub => (
                  <div key={sub.id} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                      <div className="bg-primary/10 p-2.5 rounded-xl text-primary">
                        <Bell size={20} />
                      </div>
                      <button 
                        onClick={() => deleteSubscription(sub.id)}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    <div className="space-y-3">
                      <h4 className="font-bold">Alerta de Búsqueda</h4>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(sub.filters).map(([key, value]) => (
                          value ? (
                            <span key={key} className="px-3 py-1 bg-slate-50 dark:bg-slate-800 rounded-lg text-[10px] font-black uppercase tracking-wider border border-slate-100 dark:border-slate-700">
                              {key === 'brand' ? 'Marca' : key === 'maxPrice' ? 'Precio Máx' : key === 'minYear' ? 'Año Mín' : 'Combustible'}: {value}
                            </span>
                          ) : null
                        ))}
                        {!Object.values(sub.filters).some(v => v) && (
                          <span className="text-xs text-slate-500 italic">Todos los vehículos</span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest pt-2">
                        Creada el {new Date(sub.createdAt.seconds * 1000).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <div className="fixed bottom-24 right-6 md:hidden">
        <button 
          onClick={() => onEdit(null)}
          className="h-14 w-14 rounded-xl bg-primary text-white shadow-xl flex items-center justify-center active:scale-90 transition-all hover:rotate-90"
        >
          <Plus size={28} />
        </button>
      </div>

      {/* Admin Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-background-dark border-t border-slate-200 dark:border-slate-800 px-4 py-2 safe-area-inset-bottom">
        <div className="max-w-7xl mx-auto flex justify-around">
          <button className="flex flex-col items-center gap-1 text-primary">
            <LayoutDashboard size={20} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Dashboard</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-slate-400">
            <Package size={20} />
            <span className="text-[10px] font-medium uppercase tracking-widest">Inventario</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-slate-400">
            <BarChart3 size={20} />
            <span className="text-[10px] font-medium uppercase tracking-widest">Ventas</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-slate-400">
            <Settings size={20} />
            <span className="text-[10px] font-medium uppercase tracking-widest">Ajustes</span>
          </button>
        </div>
      </nav>
    </motion.div>
  );
}

function MetricCard({ title, value, trend, icon, isGreen, isBlue }: { title: string, value: string, trend: string, icon: React.ReactNode, isGreen?: boolean, isBlue?: boolean }) {
  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
      <div className={cn(
        "h-12 w-12 rounded-lg flex items-center justify-center",
        isGreen ? "bg-green-100 text-green-600 dark:bg-green-900/30" : 
        isBlue ? "bg-blue-100 text-blue-600 dark:bg-blue-900/30" : 
        "bg-primary/10 text-primary"
      )}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
        <p className={cn(
          "text-xs font-medium flex items-center gap-0.5",
          trend.startsWith('+') ? "text-green-600" : "text-red-600"
        )}>
          {trend.startsWith('+') ? <BarChart3 size={12} /> : <BarChart3 size={12} className="rotate-180" />} {trend} vs mes anterior
        </p>
      </div>
    </div>
  );
}

function EditVehicleScreen({ vehicle, onBack, onSave }: { 
  vehicle: Vehicle | null, 
  onBack: () => void,
  onSave: (v: Partial<Vehicle>) => void 
}) {
  const [formData, setFormData] = useState<Partial<Vehicle>>(
    vehicle || {
      brand: '',
      model: '',
      year: new Date().getFullYear(),
      price: 0,
      mileage: 0,
      transmission: 'Automática',
      fuel: 'Gasolina',
      color: '',
      vin: '',
      status: 'Disponible',
      description: '',
      images: ['https://picsum.photos/seed/car1/800/600'],
      specs: {
        engine: '',
        power: '',
        acceleration: '',
        topSpeed: ''
      }
    }
  );

  return (
    <motion.div 
      initial={{ y: '100%' }} 
      animate={{ y: 0 }} 
      exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      className="fixed inset-0 z-[70] bg-background-light dark:bg-background-dark overflow-y-auto no-scrollbar"
    >
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 pt-[env(safe-area-inset-top)]">
        <div className="max-w-3xl mx-auto px-5 h-16 flex items-center justify-between">
          <button 
            onClick={onBack}
            className="p-2.5 -ml-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all active:scale-90"
          >
            <X size={24} />
          </button>
          <h2 className="text-lg font-bold tracking-tight">{vehicle ? 'Editar Vehículo' : 'Nuevo Vehículo'}</h2>
          <button 
            onClick={() => onSave(formData)}
            className="text-primary font-bold text-sm px-4 py-2 hover:bg-primary/10 rounded-xl transition-all active:scale-90"
          >
            Guardar
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-5 py-8 space-y-8 pb-32">
        {/* Image Upload Placeholder */}
        <section>
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3 block">Fotos del Vehículo</label>
          <div className="grid grid-cols-2 gap-3">
            {formData.images?.map((img, idx) => (
              <div key={idx} className="aspect-video rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border-2 border-dashed border-slate-200 dark:border-slate-700 relative group">
                <img src={img} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                <button className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity">
                  <X size={14} />
                </button>
              </div>
            ))}
            <button className="aspect-video rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-primary hover:border-primary transition-all active:scale-95 bg-slate-50/50 dark:bg-slate-800/30">
              <Camera size={24} />
              <span className="text-xs font-bold">Añadir Foto</span>
            </button>
          </div>
        </section>

        <section className="space-y-5">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Información General</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormInput label="Marca" value={formData.brand} onChange={(v) => setFormData({...formData, brand: v})} placeholder="Ej: BMW" />
            <FormInput label="Modelo" value={formData.model} onChange={(v) => setFormData({...formData, model: v})} placeholder="Ej: M4 Competition" />
            <FormInput label="Año" type="number" value={formData.year?.toString()} onChange={(v) => setFormData({...formData, year: parseInt(v)})} />
            <FormInput label="Precio (MXN)" type="number" value={formData.price?.toString()} onChange={(v) => setFormData({...formData, price: parseInt(v)})} />
          </div>
        </section>

        <section className="space-y-5">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Especificaciones Técnicas</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormInput label="Kilometraje" type="number" value={formData.mileage?.toString()} onChange={(v) => setFormData({...formData, mileage: parseInt(v)})} />
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Transmisión</label>
              <select 
                className="w-full px-4 h-14 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm appearance-none"
                value={formData.transmission}
                onChange={(e) => setFormData({...formData, transmission: e.target.value})}
              >
                <option>Automática</option>
                <option>Manual</option>
                <option>Secuencial</option>
              </select>
            </div>
            <FormInput label="Combustible" value={formData.fuel} onChange={(v) => setFormData({...formData, fuel: v})} />
            <FormInput label="Color" value={formData.color} onChange={(v) => setFormData({...formData, color: v})} />
            <FormInput label="VIN / Chasis" value={formData.vin} onChange={(v) => setFormData({...formData, vin: v})} />
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Estado</label>
              <select 
                className="w-full px-4 h-14 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm appearance-none"
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value as any})}
              >
                <option>Disponible</option>
                <option>Vendido</option>
                <option>Reservado</option>
              </select>
            </div>
          </div>
        </section>

        <section className="space-y-5">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Descripción</label>
          <textarea 
            className="w-full px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm min-h-[150px] resize-none"
            placeholder="Describe el estado del vehículo, extras, mantenimiento..."
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
          />
        </section>

        <div className="flex gap-3 pt-2">
          <button 
            onClick={onBack}
            className="flex-1 h-12 rounded-xl border border-slate-200 dark:border-slate-800 font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-95 text-sm"
          >
            Cancelar
          </button>
          <button 
            onClick={() => onSave(formData)}
            className="flex-1 h-12 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 transition-all active:scale-95 shadow-md shadow-primary/10 text-sm"
          >
            Guardar
          </button>
        </div>
      </main>
    </motion.div>
  );
}

function FormInput({ label, value, onChange, type = 'text', placeholder }: { 
  label: string, 
  value?: string, 
  onChange: (v: string) => void,
  type?: string,
  placeholder?: string
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">{label}</label>
      <input 
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-5 h-14 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
      />
    </div>
  );
}


