import { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCustomers, deleteCustomer, createCustomer, updateCustomer } from '../store/customerSlice';
import type { RootState, AppDispatch } from '../store/store';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import ConfirmDialog from '../components/ConfirmDialog';
import { toast } from 'react-toastify';
import type { Customer } from '../types';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

const CustomersPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data: customers, loading } = useSelector((state: RootState) => state.customers);

  const containerRef = useRef<HTMLDivElement>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'create' | 'edit' | 'detail'>('create');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<number | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    dispatch(fetchCustomers());
  }, [dispatch]);

  useGSAP(() => {
    if (customers.length > 0) {
      gsap.from('.data-card', {
        y: 30,
        opacity: 0,
        stagger: 0.05,
        duration: 0.4,
        ease: 'power2.out',
        clearProps: 'all'
      });
    }
  }, { dependencies: [customers], scope: containerRef });

  const confirmDelete = (id: number) => {
    setCustomerToDelete(id);
    setConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (customerToDelete !== null) {
      try {
        const id = customerToDelete;
        gsap.to(`#customer-card-${id}`, {
          scale: 0.8,
          opacity: 0,
          duration: 0.3,
          ease: 'power2.in',
          onComplete: async () => {
            await dispatch(deleteCustomer(id)).unwrap();
          }
        });
      } catch (err) {
        
      }
    }
    setConfirmOpen(false);
  };

  const openCreateModal = () => {
    setModalType('create');
    setSelectedCustomer(null);
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setAddress('');
    setIsModalOpen(true);
  };

  const openEditModal = (c: Customer) => {
    setModalType('edit');
    setSelectedCustomer(c);
    setFirstName(c.firstName);
    setLastName(c.lastName);
    setEmail(c.email);
    setPhone(c.phone);
    setAddress(c.address);
    setIsModalOpen(true);
  };

  const openDetailModal = (c: Customer) => {
    setModalType('detail');
    setSelectedCustomer(c);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !email || !phone || !address) {
      toast.error('Todos los campos son requeridos');
      return;
    }

    const payload = { firstName, lastName, email, phone, address };

    try {
      if (modalType === 'create') {
        await dispatch(createCustomer(payload)).unwrap();
      } else if (modalType === 'edit' && selectedCustomer) {
        await dispatch(updateCustomer({ id: selectedCustomer.id, customer: payload })).unwrap();
      }
      setIsModalOpen(false);
    } catch (err) {
      
    }
  };

  if (loading && customers.length === 0) return <Spinner />;

  return (
    <div className="page-container" ref={containerRef}>
      <div className="header-actions">
        <h2>Gestión de Clientes</h2>
        <button onClick={openCreateModal} className="btn btn-primary">
          + Nuevo Cliente
        </button>
      </div>

      <div className="data-grid">
        {[...customers].sort((a, b) => a.id - b.id).map(c => (
          <div className="data-card" key={c.id} id={`customer-card-${c.id}`}>
            <div className="data-card-header">
              <h3 className="data-card-title">{c.firstName} {c.lastName}</h3>
            </div>
            <div className="data-card-body">
              <p><strong>Email:</strong> {c.email}</p>
              <p><strong>Teléfono:</strong> {c.phone}</p>
              <p><strong>Dirección:</strong> {c.address}</p>
            </div>
            <div className="data-card-actions">
              <button className="btn btn-outline" onClick={() => openDetailModal(c)}>Ver</button>
              <button className="btn btn-outline" onClick={() => openEditModal(c)}>Editar</button>
              <button className="btn btn-danger" onClick={() => confirmDelete(c.id)}>Eliminar</button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalType === 'create' ? 'Crear Cliente' : modalType === 'edit' ? 'Editar Cliente' : 'Detalle del Cliente'}>
        {modalType === 'detail' && selectedCustomer ? (
          <div className="detail-view">
            <p><strong>ID:</strong> {selectedCustomer.id}</p>
            <p><strong>Nombre Completo:</strong> {selectedCustomer.firstName} {selectedCustomer.lastName}</p>
            <p><strong>Email:</strong> {selectedCustomer.email}</p>
            <p><strong>Teléfono:</strong> {selectedCustomer.phone}</p>
            <p><strong>Dirección:</strong> {selectedCustomer.address}</p>
            <p><strong>Creado en:</strong> {new Date(selectedCustomer.createdAt).toLocaleDateString()}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Nombre:</label>
              <input type="text" className="form-control" value={firstName} onChange={e => setFirstName(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Apellido:</label>
              <input type="text" className="form-control" value={lastName} onChange={e => setLastName(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Email:</label>
              <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} disabled={modalType === 'edit'} />
            </div>
            <div className="form-group">
              <label>Teléfono:</label>
              <input type="text" className="form-control" value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Dirección:</label>
              <input type="text" className="form-control" value={address} onChange={e => setAddress(e.target.value)} />
            </div>
            <div className="form-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar</button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog 
        isOpen={confirmOpen}
        title="Confirmar eliminación"
        message="¿Estás seguro de que deseas eliminar este cliente? Esta acción no se puede deshacer."
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

export default CustomersPage;
