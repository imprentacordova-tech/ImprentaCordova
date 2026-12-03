/**
 * DataContext Facade — Backward-compatible re-export
 * 
 * This file now acts as a thin facade that composes all domain-specific contexts.
 * Existing components can continue using `useData()` without modification.
 * New components should prefer domain-specific hooks: useTrabajos, useClientes, etc.
 */
import React, { createContext, useContext, ReactNode } from 'react';
import { Cliente, Trabajo, Producto, User, InventoryItem, Proveedor, TareaProveedor, SriCredential, TrabajoEstado, Regimen } from '../types';
import { TrabajosProvider, useTrabajos, RealtimeEstado } from './TrabajosContext';
import { ClientesProvider, useClientes } from './ClientesContext';
import { InventarioProvider, useInventario } from './InventarioContext';
import { ProductosProvider, useProductos, mapProductoToDB } from './ProductosContext';
import { ConfigProvider, useConfig } from './ConfigContext';
import { supabase } from '../services/supabase';
import { sriClavesService } from '../services/sriClavesService';

export const CATEGORY_EMOJIS: Record<string, string> = {
    'Todas': '✨',
    'SRI': '🏛️',
    'Documentos SRI': '🏛️',
    'Impresión': '🖨️',
    'Sellos': '📜',
    'Diseño': '🎨',
    'Publicidad': '📣',
    'Suministros': '📦',
    'Varias': '⚙️',
    'General': '📋',
    'Tarjetas': '💳',
    'Etiquetas': '🏷️',
    'Packaging': '📦',
    'Gran Formato': '🖼️',
    'Merch': '🎁',
    'Oficina': '📎',
    'Combos': '✨'
};

interface DataContextType {
    clientes: Cliente[];
    trabajos: Trabajo[];
    productos: Producto[];
    users: User[];
    inventario: InventoryItem[];
    proveedores: Proveedor[];
    tareas: TareaProveedor[];
    sriCredentials: SriCredential[];
    config: any;
    loading: boolean;
    syncing: boolean;
    error: string | null;
    refreshData: () => Promise<void>;
    addCliente: (c: Partial<Cliente>) => Promise<Cliente>;
    updateCliente: (id: string, c: Partial<Cliente>) => Promise<void>;
    deleteCliente: (id: string) => Promise<void>;
    addTrabajo: (t: Record<string, unknown>, user: string, imageFile?: File | null) => Promise<Trabajo>;
    updateTrabajoStatus: (id: string, status: TrabajoEstado, user: string) => Promise<void>;
    addProducto: (p: Partial<Producto>) => Promise<Producto>;
    createProducto: (p: Partial<Producto>) => Promise<Producto>;
    updateProducto: (id: string, p: Partial<Producto>) => Promise<void>;
    deleteProducto: (id: string) => Promise<void>;
    bulkCreateProductos: (products: Partial<Producto>[]) => Promise<void>;
    seedCatalog: () => Promise<void>;
    addInventoryItem: (item: Partial<InventoryItem>) => Promise<void>;
    updateInventoryItem: (id: string, item: Partial<InventoryItem>) => Promise<void>;
    deleteInventoryItem: (id: string) => Promise<void>;
    upsertSriCredential: (cred: SriCredential) => Promise<void>;
    bulkAddSriCredentials: (creds: SriCredential[]) => Promise<void>;
    deleteSriCredential: (ruc: string) => Promise<void>;
    updateConfig: (data: any) => Promise<void>;
    updateTrabajoPhoto: (id: string, url: string) => Promise<void>;
    updateTrabajoEvidencia: (id: string, url: string) => Promise<void>;
    uploadFile: (file: File, bucket: string, path: string) => Promise<string>;
    registerRetiro: (id: string, pagoFinal: number, user: string, fotoRetiroUrl?: string, notasEntrega?: string) => Promise<Trabajo>;
    registrarAbono: (id: string, monto: number, user: string) => Promise<Trabajo>;
    aprobarArte: (id: string) => Promise<Trabajo>;
    createPublicOrder: (clientData: { nombre: string, telefono: string }, items: Array<{ nombre?: string; total?: number }>) => Promise<Trabajo>;
    getClientDebt: (clienteId: string) => number;
    /** Salud del canal en vivo (Supabase Realtime) y momento del último dato recibido. */
    realtimeEstado: RealtimeEstado;
    ultimaSync: number | null;
    /** Motivo si no se pudieron cargar las órdenes (null = todo bien). */
    errorCargaTrabajos: string | null;
    syncFromLocalStorage: () => Promise<void>;
    addProveedor: (p: Partial<Proveedor>) => Promise<void>;
    updateProveedor: (id: string, p: Partial<Proveedor>) => Promise<void>;
    deleteProveedor: (id: string) => Promise<void>;
    createTareaProveedor: (t: Partial<TareaProveedor>) => Promise<void>;
    updateTareaProveedor: (id: string, t: Partial<TareaProveedor>) => Promise<void>;
    deleteTareaProveedor: (id: string) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const DataContextFacade: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { trabajos, loading: tLoading, fetchTrabajos, addTrabajo, updateTrabajoStatus, updateTrabajoPhoto, updateTrabajoEvidencia, registerRetiro, registrarAbono, aprobarArte, getClientDebt, realtimeEstado, ultimaSync, errorCarga: errorCargaTrabajos } = useTrabajos();
    const { clientes, loading: cLoading, fetchClientes, addCliente, updateCliente, deleteCliente } = useClientes();
    const { inventario, loading: iLoading, fetchInventario, addItem: addInvItem, updateItem: updateInvItem, deleteItem: deleteInvItem } = useInventario();
    const { productos, loading: pLoading, fetchProductos, addProducto, updateProducto, deleteProducto, seedCatalog } = useProductos();
    const { config, fetchConfig, loading: cfgLoading, updateConfig, sriCredentials, upsertSriCredential, deleteSriCredential, proveedores, tareas, addProveedor, updateProveedor, deleteProveedor, createTarea, updateTarea, deleteTarea, users } = useConfig();

    const loading = tLoading || cLoading || iLoading || pLoading || cfgLoading;

    const refreshData = async () => {
        await Promise.all([fetchTrabajos(), fetchClientes(), fetchInventario(), fetchProductos()]);
    };

    const uploadFile = async (file: File, bucket: string, path: string): Promise<string> => {
        const ext = file.name.split('.').pop();
        const fileName = `${path}.${ext}`;
        const { error } = await supabase.storage.from(bucket).upload(fileName, file);
        if (error) throw error;
        const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(fileName);
        return publicUrl;
    };

    const addInventoryItem = addInvItem;
    const updateInventoryItem = updateInvItem;
    const deleteInventoryItem = deleteInvItem;

    const bulkCreateProductos = async (products: Partial<Producto>[]) => {
        const dbProducts = products.map(mapProductoToDB);
        const { error } = await supabase.from('productos').insert(dbProducts);
        if (error) throw error;
        await fetchProductos();
    };

    const bulkAddSriCredentials = async (creds: SriCredential[]) => {
        await sriClavesService.importar(creds);
        await fetchConfig();
    };

    const createProducto = addProducto;

    const syncFromLocalStorage = async () => {
        console.warn('[DataContext] syncFromLocalStorage is deprecated. Use Supabase directly.');
    };

    const createPublicOrder = async (clientData: { nombre: string, telefono: string }, items: Array<{ nombre?: string; total?: number }>) => {
        let cliente = clientes.find(c => c.telefono?.includes(clientData.telefono));
        if (!cliente) {
            cliente = await addCliente({ ...clientData, telefono: [clientData.telefono], cedula: '9999999999', regimen: Regimen.GENERAL });
        }
        const totalItems = items.reduce((acc, item) => acc + (item.total || 0), 0);
        return await addTrabajo({
            clienteId: cliente.id,
            titular: cliente.nombre,
            tipo: items.map(i => i.nombre).join(', ') || 'Pedido Web',
            subtipo: 'Orden Publica / Ecommerce',
            total: totalItems,
            abono: 0,
            saldo: totalItems,
            origen: 'Publico'
        }, 'Sistema');
    };

    const value: DataContextType = {
        clientes, trabajos, productos, users, inventario, proveedores, tareas, sriCredentials, config,
        loading, syncing: false, error: null,
        refreshData, addCliente, updateCliente, deleteCliente, addTrabajo, updateTrabajoStatus,
        addProducto, createProducto, updateProducto, deleteProducto, bulkCreateProductos,
        seedCatalog, addInventoryItem, updateInventoryItem, deleteInventoryItem,
        upsertSriCredential, bulkAddSriCredentials, deleteSriCredential, updateConfig,
        updateTrabajoPhoto, updateTrabajoEvidencia, registerRetiro, registrarAbono, aprobarArte,
        uploadFile,
        createPublicOrder, getClientDebt, realtimeEstado, ultimaSync, errorCargaTrabajos, syncFromLocalStorage,
        addProveedor, updateProveedor, deleteProveedor,
        createTareaProveedor: createTarea, updateTareaProveedor: updateTarea, deleteTareaProveedor: deleteTarea,
    };

    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => (
    <TrabajosProvider>
        <ClientesProvider>
            <InventarioProvider>
                <ProductosProvider>
                    <ConfigProvider>
                        <DataContextFacade>
                            {children}
                        </DataContextFacade>
                    </ConfigProvider>
                </ProductosProvider>
            </InventarioProvider>
        </ClientesProvider>
    </TrabajosProvider>
);

export const useData = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error('useData debe usarse dentro de DataProvider');
    return context;
};

// Re-export domain hooks for new components
export { useTrabajos } from './TrabajosContext';
export { useClientes } from './ClientesContext';
export { useInventario } from './InventarioContext';
export { useProductos } from './ProductosContext';
export { useConfig } from './ConfigContext';
