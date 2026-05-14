import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Container, Spinner } from 'react-bootstrap';
import api from '../services/api';

function OAuth2Callback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token');
    
    if (token) {
      localStorage.setItem('token', token);
      
      // Obtener info del usuario
      api.get('/auth/me')
        .then(response => {
          localStorage.setItem('user', JSON.stringify({
            id: response.data.id,
            username: response.data.username,
            role: response.data.role,
            firstname: response.data.firstname,
            lastname: response.data.lastname
          }));
          navigate('/events');
        })
        .catch(() => {
          navigate('/events');
        });
    } else {
      navigate('/login?error=oauth2');
    }
  }, [searchParams, navigate]);

  return (
    <Container className="text-center mt-5">
      <Spinner animation="border" role="status" variant="light">
        <span className="visually-hidden">Cargando...</span>
      </Spinner>
      <p className="text-white mt-3">Iniciando sesión con GitHub...</p>
    </Container>
  );
}

export default OAuth2Callback;