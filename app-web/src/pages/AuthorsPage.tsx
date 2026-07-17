import { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAuthors, deleteAuthor, createAuthor, updateAuthor } from '../store/authorSlice';
import type { RootState, AppDispatch } from '../store/store';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import ConfirmDialog from '../components/ConfirmDialog';
import { toast } from 'react-toastify';
import type { Author } from '../types';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

const AuthorsPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data: authors, loading } = useSelector((state: RootState) => state.authors);

  const containerRef = useRef<HTMLDivElement>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'create' | 'edit' | 'detail'>('create');
  const [selectedAuthor, setSelectedAuthor] = useState<Author | null>(null);
  const [name, setName] = useState('');

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [authorToDelete, setAuthorToDelete] = useState<number | null>(null);

  useEffect(() => {
    dispatch(fetchAuthors());
  }, [dispatch]);

  
  useGSAP(() => {
    if (authors.length > 0) {
      gsap.from('.data-card', {
        y: 30,
        opacity: 0,
        stagger: 0.05,
        duration: 0.4,
        ease: 'power2.out',
        clearProps: 'all'
      });
    }
  }, { dependencies: [authors], scope: containerRef });

  const confirmDelete = (id: number) => {
    setAuthorToDelete(id);
    setConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (authorToDelete !== null) {
      try {
        const id = authorToDelete;
        
        
        gsap.to(`#author-card-${id}`, {
          scale: 0.8,
          opacity: 0,
          duration: 0.3,
          ease: 'power2.in',
          onComplete: async () => {
            await dispatch(deleteAuthor(id)).unwrap();
          }
        });
      } catch (err) {
        
      }
    }
    setConfirmOpen(false);
  };

  const openCreateModal = () => {
    setModalType('create');
    setSelectedAuthor(null);
    setName('');
    setIsModalOpen(true);
  };

  const openEditModal = (author: Author) => {
    setModalType('edit');
    setSelectedAuthor(author);
    setName(author.name);
    setIsModalOpen(true);
  };

  const openDetailModal = (author: Author) => {
    setModalType('detail');
    setSelectedAuthor(author);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('El nombre es requerido');
      return;
    }

    try {
      if (modalType === 'create') {
        await dispatch(createAuthor({ name })).unwrap();
      } else if (modalType === 'edit' && selectedAuthor) {
        await dispatch(updateAuthor({ id: selectedAuthor.id, author: { name } })).unwrap();
      }
      setIsModalOpen(false);
    } catch (err) {
      
    }
  };

  if (loading && authors.length === 0) return <Spinner />;

  return (
    <div className="page-container" ref={containerRef}>
      <div className="header-actions">
        <h2>Gestión de Autores</h2>
        <button onClick={openCreateModal} className="btn btn-primary">
          + Nuevo Autor
        </button>
      </div>

      <div className="data-grid">
        {[...authors].sort((a, b) => a.id - b.id).map(a => (
          <div className="data-card" key={a.id} id={`author-card-${a.id}`}>
            <div className="data-card-header">
              <h3 className="data-card-title">{a.name}</h3>
            </div>
            <div className="data-card-body">
              <p>ID: {a.id}</p>
            </div>
            <div className="data-card-actions">
              <button className="btn btn-outline" onClick={() => openDetailModal(a)}>Ver</button>
              <button className="btn btn-outline" onClick={() => openEditModal(a)}>Editar</button>
              <button className="btn btn-danger" onClick={() => confirmDelete(a.id)}>Eliminar</button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalType === 'create' ? 'Crear Autor' : modalType === 'edit' ? 'Editar Autor' : 'Detalle del Autor'}>
        {modalType === 'detail' && selectedAuthor ? (
          <div className="detail-view">
            <p><strong>ID:</strong> {selectedAuthor.id}</p>
            <p><strong>Nombre:</strong> {selectedAuthor.name}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Nombre:</label>
              <input type="text" className="form-control" value={name} onChange={e => setName(e.target.value)} autoFocus />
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
        message="¿Estás seguro de que deseas eliminar este autor? Esta acción no se puede deshacer."
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

export default AuthorsPage;
