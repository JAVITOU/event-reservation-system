import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { authService } from '../services/api';
import api from '../services/api';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Mostrar error si viene de OAuth2 fallido
  React.useEffect(() => {
    const oauthError = searchParams.get('error');
    if (oauthError) {
      setError('Error al iniciar sesión con GitHub. Intenta de nuevo.');
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authService.login({ username, password });
      const { token, id, username: user } = response.data;
      
      // Guardar token
      localStorage.setItem('token', token);
      
      // Obtener información completa del usuario (incluye rol)
      try {
        const userResponse = await api.get('/auth/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        localStorage.setItem('user', JSON.stringify({
          id: userResponse.data.id,
          username: userResponse.data.username,
          role: userResponse.data.role,
          firstname: userResponse.data.firstname,
          lastname: userResponse.data.lastname
        }));
      } catch (err) {
        // Si falla, guardar info básica
        localStorage.setItem('user', JSON.stringify({ id, username: user }));
      }
      
      navigate('/events');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al iniciar sesión. Verifica tus credenciales.');
    } finally {
      setLoading(false);
    }
  };

  // Login con GitHub
  const handleGitHubLogin = () => {
    window.location.href = 'http://localhost:8080/oauth2/authorization/github';
  };

  return (
    <Container className="mt-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <Card className="shadow-lg border-0 rounded-4">
            <Card.Body className="p-5">
              <div className="text-center mb-4">
                <h2 className="fw-bold">🔐 Iniciar Sesión</h2>
                <p className="text-muted">Accede a tu cuenta</p>
              </div>
              
              {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
              
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Usuario</Form.Label>
                  <Form.Control
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    placeholder="Ingresa tu usuario"
                    size="lg"
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>Contraseña</Form.Label>
                  <Form.Control
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Ingresa tu contraseña"
                    size="lg"
                  />
                </Form.Group>

                <Button 
                  variant="primary" 
                  type="submit" 
                  className="w-100 mb-3" 
                  size="lg"
                  disabled={loading}
                  style={{ 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    border: 'none'
                  }}
                >
                  {loading ? '⏳ Iniciando sesión...' : '🚀 Ingresar'}
                </Button>
              </Form>

              <div className="text-center mb-3">
                <span className="text-muted">o</span>
              </div>

              <Button 
                variant="dark" 
                className="w-100 mb-3" 
                size="lg"
                onClick={handleGitHubLogin}
              >
                🐙 Iniciar sesión con GitHub
              </Button>
              
              <div className="text-center mt-4">
                <span className="text-muted">¿No tienes cuenta? </span>
                <Link to="/register" className="fw-bold text-decoration-none">
                  Regístrate aquí
                </Link>
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>
    </Container>
  );
}

export default Login;