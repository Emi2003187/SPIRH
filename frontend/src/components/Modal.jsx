import React from 'react';
import '../css/Modal.css';

const Modal = ({ isOpen, onClose, children, className = '' }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className={`modal ${className}`.trim()}>
        <button className="modal-close-btn" onClick={onClose}>X</button>
        {children}
      </div>
    </div>
  );
};

export default Modal;
