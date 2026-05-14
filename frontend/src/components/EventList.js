import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Pagination } from 'react-bootstrap';
import { eventService } from '../services/api';
import BookingModal from './BookingModal';

function EventList() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const isAdmin = user?.role === 'ROLE_ADMIN';

  useEffect(() => {
    loadEvents(currentPage);
  }, [currentPage]);

  const loadEvents = async (page) => {
    setLoading(true);
    try {
      const response = await eventService.getAll(page, 6);
      setEvents(response.data.content);
      setTotalPages(response.data.totalPages);
    } catch (err) {
      setError('Error al cargar eventos: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleBookingClick = (event) => {
    setSelectedEvent(event);
    setShowModal(true);
  };

  const handleBookingSuccess = () => {
    setShowModal(false);
    loadEvents(currentPage);
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('¿Estás seguro de eliminar este evento?')) return;
    
    try {
      await eventService.delete(eventId);
      loadEvents(currentPage);
    } catch (err) {
      setError('Error al eliminar: ' + (err.response?.data?.message || err.message));
    }
  };

  // Paginación
  let paginationItems = [];
  for (let number = 0; number < totalPages; number++) {
    paginationItems.push(
      <Pagination.Item 
        key={number} 
        active={number === currentPage}
        onClick={() => setCurrentPage(number)}
      >
        {number + 1}
      </Pagination.Item>
    );
  }

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-white">🎉 Eventos Disponibles</h2>
        {isAdmin && (
          <Button variant="light" onClick={() => window.location.href = '/create-event'}>
            ➕ Crear Evento
          </Button>
        )}
      </div>
      
      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
      
      {loading ? (
        <div className="text-center text-white mt-5">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
          <p className="mt-2">Cargando eventos...</p>
        </div>
      ) : events.length === 0 ? (
        <Alert variant="info">
          <i className="bi bi-info-circle"></i> No hay eventos disponibles en este momento.
        </Alert>
      ) : (
        <>
          <Row>
            {events.map(event => (
              <Col md={4} key={event.id} className="mb-4">
                <Card className="h-100 shadow-sm border-0 rounded-3" style={{ transition: 'transform 0.3s' }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  <Card.Body className="d-flex flex-column">
                    <Card.Title className="fw-bold">{event.title}</Card.Title>
                    <Card.Text className="text-muted flex-grow-1">
                      {event.description || 'Sin descripción'}
                    </Card.Text>
                    <ul className="list-unstyled">
                      <li className="mb-1">📍 {event.venue}</li>
                      <li className="mb-1">📅 {new Date(event.eventDate).toLocaleString('es-ES')}</li>
                      <li className="mb-1">👥 Capacidad: {event.capacity} personas</li>
                      <li className="mb-1">💵 <strong>${event.pricePerTicket}</strong> por entrada</li>
                    </ul>
                    <div className="mt-auto">
                      <Button 
                        variant="primary" 
                        className="w-100 mb-2"
                        onClick={() => handleBookingClick(event)}
                        style={{ 
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          border: 'none'
                        }}
                      >
                        🎫 Reservar Entradas
                      </Button>
                      {isAdmin && (
                        <Button 
                          variant="outline-danger" 
                          size="sm"
                          className="w-100"
                          onClick={() => handleDeleteEvent(event.id)}
                        >
                          🗑️ Eliminar Evento
                        </Button>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
          
          {totalPages > 1 && (
            <div className="d-flex justify-content-center mt-4">
              <Pagination>
                <Pagination.Prev 
                  onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                  disabled={currentPage === 0}
                />
                {paginationItems}
                <Pagination.Next 
                  onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
                  disabled={currentPage === totalPages - 1}
                />
              </Pagination>
            </div>
          )}
        </>
      )}

      {selectedEvent && (
        <BookingModal
          show={showModal}
          onHide={() => setShowModal(false)}
          event={selectedEvent}
          onSuccess={handleBookingSuccess}
        />
      )}
    </Container>
  );
}

export default EventList;