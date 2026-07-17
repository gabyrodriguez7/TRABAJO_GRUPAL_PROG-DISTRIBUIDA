import { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBooks, deleteBook, createBook, updateBook } from '../store/bookSlice';
import type { RootState, AppDispatch } from '../store/store';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import ConfirmDialog from '../components/ConfirmDialog';
import { toast } from 'react-toastify';
import type { Book } from '../types';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

const BooksPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data: books, loading } = useSelector((state: RootState) => state.books);

  const containerRef = useRef<HTMLDivElement>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'create' | 'edit' | 'detail'>('create');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [bookToDelete, setBookToDelete] = useState<string | null>(null);

  const [isbn, setIsbn] = useState('');
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [inventorySold, setInventorySold] = useState<number | ''>('');
  const [inventorySupplied, setInventorySupplied] = useState<number | ''>('');

  useEffect(() => {
    dispatch(fetchBooks());
  }, [dispatch]);

  useGSAP(() => {
    if (books.length > 0) {
      gsap.from('.data-card', {
        y: 30,
        opacity: 0,
        stagger: 0.05,
        duration: 0.4,
        ease: 'power2.out',
        clearProps: 'all'
      });
    }
  }, { dependencies: [books], scope: containerRef });

  const confirmDelete = (isbnId: string) => {
    setBookToDelete(isbnId);
    setConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (bookToDelete !== null) {
      try {
        const id = bookToDelete;
        gsap.to(`#book-card-${id.replace(/\./g, '\\.')}`, {
          scale: 0.8,
          opacity: 0,
          duration: 0.3,
          ease: 'power2.in',
          onComplete: async () => {
            await dispatch(deleteBook(id)).unwrap();
          }
        });
      } catch (err) {
        
      }
    }
    setConfirmOpen(false);
  };

  const openCreateModal = () => {
    setModalType('create');
    setSelectedBook(null);
    setIsbn('');
    setTitle('');
    setPrice('');
    setInventorySold('');
    setInventorySupplied('');
    setIsModalOpen(true);
  };

  const openEditModal = (book: Book) => {
    setModalType('edit');
    setSelectedBook(book);
    setIsbn(book.isbn);
    setTitle(book.title);
    setPrice(book.price);
    setInventorySold(book.inventorySold);
    setInventorySupplied(book.inventorySupplied);
    setIsModalOpen(true);
  };

  const openDetailModal = (book: Book) => {
    setModalType('detail');
    setSelectedBook(book);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isbn || !title || price === '' || inventorySold === '' || inventorySupplied === '') {
      toast.error('Todos los campos son requeridos');
      return;
    }

    const payload = {
      isbn,
      title,
      price: Number(price),
      inventorySold: Number(inventorySold),
      inventorySupplied: Number(inventorySupplied),
    };

    try {
      if (modalType === 'create') {
        await dispatch(createBook(payload)).unwrap();
      } else if (modalType === 'edit' && selectedBook) {
        await dispatch(updateBook({ isbn: selectedBook.isbn, book: payload })).unwrap();
      }
      setIsModalOpen(false);
    } catch (err) {
      
    }
  };

  if (loading && books.length === 0) return <Spinner />;

  return (
    <div className="page-container" ref={containerRef}>
      <div className="header-actions">
        <h2>Gestión de Libros</h2>
        <button onClick={openCreateModal} className="btn btn-primary">
          + Nuevo Libro
        </button>
      </div>

      <div className="data-grid">
        {[...books].sort((a, b) => a.isbn.localeCompare(b.isbn)).map(b => (
          <div className="data-card" key={b.isbn} id={`book-card-${b.isbn}`}>
            <div className="data-card-header">
              <h3 className="data-card-title">{b.title}</h3>
            </div>
            <div className="data-card-body">
              <p><strong>ISBN:</strong> {b.isbn}</p>
              <p><strong>Precio:</strong> ${b.price}</p>
              <p><strong>Autores:</strong> {b.authors?.map(a => a.name).join(', ') || 'N/A'}</p>
              <p><strong>Inventario:</strong> V:{b.inventorySold} / S:{b.inventorySupplied}</p>
            </div>
            <div className="data-card-actions">
              <button className="btn btn-outline" onClick={() => openDetailModal(b)}>Ver</button>
              <button className="btn btn-outline" onClick={() => openEditModal(b)}>Editar</button>
              <button className="btn btn-danger" onClick={() => confirmDelete(b.isbn)}>Eliminar</button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalType === 'create' ? 'Crear Libro' : modalType === 'edit' ? 'Editar Libro' : 'Detalle del Libro'}>
        {modalType === 'detail' && selectedBook ? (
          <div className="detail-view">
            <p><strong>ISBN:</strong> {selectedBook.isbn}</p>
            <p><strong>Título:</strong> {selectedBook.title}</p>
            <p><strong>Precio:</strong> ${selectedBook.price}</p>
            <p><strong>Vendidos:</strong> {selectedBook.inventorySold}</p>
            <p><strong>Suministrados:</strong> {selectedBook.inventorySupplied}</p>
            <p><strong>Autores:</strong> {selectedBook.authors?.map(a => a.name).join(', ') || 'N/A'}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>ISBN:</label>
              <input type="text" className="form-control" value={isbn} onChange={e => setIsbn(e.target.value)} disabled={modalType === 'edit'} />
            </div>
            <div className="form-group">
              <label>Título:</label>
              <input type="text" className="form-control" value={title} onChange={e => setTitle(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Precio:</label>
              <input type="number" step="0.01" className="form-control" value={price} onChange={e => setPrice(e.target.value ? Number(e.target.value) : '')} />
            </div>
            <div className="form-group">
              <label>Inventario Vendido:</label>
              <input type="number" className="form-control" value={inventorySold} onChange={e => setInventorySold(e.target.value ? Number(e.target.value) : '')} />
            </div>
            <div className="form-group">
              <label>Inventario Suministrado:</label>
              <input type="number" className="form-control" value={inventorySupplied} onChange={e => setInventorySupplied(e.target.value ? Number(e.target.value) : '')} />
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
        message="¿Estás seguro de que deseas eliminar este libro? Esta acción no se puede deshacer."
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

export default BooksPage;
