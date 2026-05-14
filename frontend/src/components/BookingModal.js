import React, { useState } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { bookingService } from '../services/api';

function BookingModal({ show, onHide, event, onSuccess }) {
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    setLoading(true);

    try {
      const response = await bookingService.create({
        eventId: event.id,
        quantity: parseInt(quantity)
      });
      
      alert(`✅ Reserva creada! Total: $${response.data.totalAmount}`);
      onSuccess();
      onHide();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear la reserva');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>🎫 Realizar Reserva</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <h5>{event.title}</h5>
        <p className="text-muted">📍 {event.venue}</p>
        <p className="text-muted">💵 ${event.pricePerTicket} por entrada</p>
        
        {error && <Alert variant="danger">{error}</Alert>}
        
        <Form.Group className="mb-3">
          <Form.Label>Cantidad de entradas</Form.Label>
          <Form.Control
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            min="1"
            max={event.capacity}
          />
        </Form.Group>
        
        <Alert variant="info">
          <strong>Total a pagar:</strong> ${(quantity * event.pricePerTicket).toFixed(2)}
        </Alert>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Cancelar
        </Button>
        <Button 
          variant="primary" 
          onClick={handleSubmit} 
          disabled={loading}
          style={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            border: 'none'
          }}
        >
          {loading ? 'Reservando...' : '✅ Confirmar Reserva'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default BookingModal;