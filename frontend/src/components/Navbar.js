import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Navbar as BSNavbar, Container, Nav, Button, Badge } from 'react-bootstrap';

function NavbarComponent() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  
  const isAdmin = user?.role === 'ROLE_ADMIN';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  // No mostrar navbar en login/register
  if (location.pathname === '/login' || location.pathname === '/register') {
    return null;
  }

  return (
    <BSNavbar bg="dark" variant="dark" expand="lg" className="shadow-sm mb-0">
      <Container>
        <BSNavbar.Brand onClick={() => navigate('/events')} style={{ cursor: 'pointer' }} className="fw-bold">
          📅 EventReserve
        </BSNavbar.Brand>
        <BSNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BSNavbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {token && (
              <>
                <Nav.Link 
                  active={location.pathname === '/events'} 
                  onClick={() => navigate('/events')}
                >
                  🎉 Eventos
                </Nav.Link>
                <Nav.Link 
                  active={location.pathname === '/my-bookings'} 
                  onClick={() => navigate('/my-bookings')}
                >
                  🎫 Mis Reservas
                </Nav.Link>
                {isAdmin && (
                  <>
                    <Nav.Link 
                      active={location.pathname === '/create-event'} 
                      onClick={() => navigate('/create-event')}
                    >
                      ➕ Crear Evento
                    </Nav.Link>
                    <Nav.Link 
                      active={location.pathname === '/admin/users'} 
                      onClick={() => navigate('/admin/users')}
                    >
                      👥 Usuarios
                    </Nav.Link>
                  </>
                )}
              </>
            )}
          </Nav>
          <Nav>
            {token ? (
              <>
                <BSNavbar.Text className="me-3 text-light">
                  👤 {user?.username}
                  {isAdmin && (
                    <Badge bg="warning" text="dark" className="ms-2">ADMIN</Badge>
                  )}
                </BSNavbar.Text>
                <Button variant="outline-light" size="sm" onClick={handleLogout}>
                  🚪 Cerrar Sesión
                </Button>
              </>
            ) : (
              <>
                <Button 
                  variant="outline-light" 
                  size="sm" 
                  className="me-2" 
                  onClick={() => navigate('/login')}
                >
                  Iniciar Sesión
                </Button>
                <Button 
                  variant="light" 
                  size="sm" 
                  onClick={() => navigate('/register')}
                >
                  Registrarse
                </Button>
              </>
            )}
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  );
}

export default NavbarComponent;