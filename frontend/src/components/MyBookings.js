import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Badge } from 'react-bootstrap';
import { bookingService } from '../services/api';

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const response = await bookingService.getMyBookings();
      setBookings(response.data);
    } catch (err) {
      setError('Error al cargar reservas: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm('¿Estás seguro de cancelar esta reserva?')) return;

    try {
      const response = await bookingService.cancel(bookingId);
      setSuccess(response.data.message || 'Reserva cancelada exitosamente');
      loadBookings();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Error al cancelar: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <Container className="mt-4">
      <h2 className="text-white mb-4">🎫 Mis Reservas</h2>
      
      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      
      {loading ? (
        <div className="text-center text-white mt-5">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      ) : bookings.length === 0 ? (
        <Alert variant="info">
          <i className="bi bi-info-circle"></i> No tienes reservas realizadas.
        </Alert>
      ) : (
        <Row>
          {bookings.map(booking => (
            <Col md={6} key={booking.id} className="mb-4">
              <Card className="shadow-sm border-0 rounded-3">
                <Card.Body>
                  <Card.Title className="fw-bold">{booking.event?.title || 'Evento'}</Card.Title>
                  <ul className="list-unstyled">
                    <li className="mb-2">🎟️ Cantidad: <strong>{booking.quantity}</strong> entradas</li>
                    <li className="mb-2">💰 Total: <strong>${booking.totalAmount}</strong></li>
                    <li className="mb-2">📅 Fecha: {new Date(booking.bookingDate).toLocaleString('es-ES')}</li>
                    <li className="mb-3">
                      Estado:{' '}
                      <Badge bg={booking.status === 'CONFIRMED' ? 'success' : 'danger'} pill>
                        {booking.status === 'CONFIRMED' ? '✅ CONFIRMADA' : '❌ CANCELADA'}
                      </Badge>
                    </li>
                  </ul>
                  {booking.status === 'CONFIRMED' && (
                    <Button 
                      variant="danger" 
                      size="sm"
                      onClick={() => handleCancel(booking.id)}
                    >
                      ❌ Cancelar Reserva
                    </Button>
                  )}
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
}

export default MyBookings;