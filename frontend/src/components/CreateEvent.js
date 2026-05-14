import React, { useState } from 'react';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { eventService } from '../services/api';

function CreateEvent() {
  const [eventData, setEventData] = useState({
    title: '',
    description: '',
    eventDate: '',
    venue: '',
    capacity: '',
    pricePerTicket: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setEventData({
      ...eventData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const dataToSend = {
        ...eventData,
        capacity: parseInt(eventData.capacity),
        pricePerTicket: parseFloat(eventData.pricePerTicket),
        eventDate: new Date(eventData.eventDate).toISOString()
      };

      await eventService.create(dataToSend);
      setSuccess('✅ Evento creado exitosamente!');
      
      setTimeout(() => {
        navigate('/events');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear el evento');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-4">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <Card className="shadow-lg border-0 rounded-4">
            <Card.Body className="p-5">
              <div className="text-center mb-4">
                <h2 className="fw-bold">➕ Crear Nuevo Evento</h2>
                <p className="text-muted">Completa la información del evento</p>
              </div>

              {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Título del Evento</Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    value={eventData.title}
                    onChange={handleChange}
                    required
                    placeholder="Ej: Concierto de Rock"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Descripción</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="description"
                    value={eventData.description}
                    onChange={handleChange}
                    placeholder="Describe el evento..."
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Fecha y Hora</Form.Label>
                  <Form.Control
                    type="datetime-local"
                    name="eventDate"
                    value={eventData.eventDate}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Lugar</Form.Label>
                  <Form.Control
                    type="text"
                    name="venue"
                    value={eventData.venue}
                    onChange={handleChange}
                    required
                    placeholder="Ej: Estadio Nacional"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Capacidad (número de personas)</Form.Label>
                  <Form.Control
                    type="number"
                    name="capacity"
                    value={eventData.capacity}
                    onChange={handleChange}
                    required
                    min="1"
                    placeholder="Ej: 100"
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>Precio por Entrada ($)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    name="pricePerTicket"
                    value={eventData.pricePerTicket}
                    onChange={handleChange}
                    required
                    min="0"
                    placeholder="Ej: 50.00"
                  />
                </Form.Group>

                <div className="d-flex gap-2">
                  <Button 
                    variant="secondary" 
                    onClick={() => navigate('/events')}
                    className="flex-grow-1"
                  >
                    Cancelar
                  </Button>
                  <Button 
                    variant="primary" 
                    type="submit" 
                    className="flex-grow-1"
                    disabled={loading}
                    style={{ 
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      border: 'none'
                    }}
                  >
                    {loading ? '⏳ Creando...' : '✅ Crear Evento'}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </div>
      </div>
    </Container>
  );
}

export default CreateEvent;