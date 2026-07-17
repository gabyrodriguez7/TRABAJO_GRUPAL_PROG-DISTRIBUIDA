import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmDialog = ({ isOpen, title, message, onConfirm, onCancel }: ConfirmDialogProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (isOpen) {
      gsap.to(overlayRef.current, { opacity: 1, duration: 0.2, ease: 'power2.out' });
      gsap.fromTo(contentRef.current, 
        { scale: 0.95, opacity: 0 }, 
        { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.5)' }
      );
    }
  }, { dependencies: [isOpen], scope: containerRef });

  const handleClose = (callback: () => void) => {
    
    gsap.to(contentRef.current, { scale: 0.95, opacity: 0, duration: 0.2, ease: 'power2.in' });
    gsap.to(overlayRef.current, { 
      opacity: 0, 
      duration: 0.2, 
      ease: 'power2.in',
      onComplete: callback
    });
  };

  if (!isOpen) return null;

  return (
    <div ref={containerRef}>
      <div ref={overlayRef} className="modal-overlay" style={{ opacity: 0 }}>
        <div ref={contentRef} className="modal-content" style={{ opacity: 0, transform: 'scale(0.95)' }}>
          <div className="modal-header">
            <h2 className="modal-title">{title}</h2>
          </div>
          <div className="modal-body">
            <p>{message}</p>
          </div>
          <div className="modal-footer">
            <button className="btn btn-outline" onClick={() => handleClose(onCancel)}>
              Cancelar
            </button>
            <button className="btn btn-danger" onClick={() => handleClose(onConfirm)}>
              Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
