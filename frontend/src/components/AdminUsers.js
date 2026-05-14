import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Alert, Badge } from 'react-bootstrap';
import { userService, authService } from '../services/api';

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await userService.getAll();
      setUsers(response.data);
    } catch (err) {
      setError('Error al cargar usuarios: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleMakeAdmin = async (userId, username) => {
    if (!window.confirm(`¿Hacer ADMIN a ${username}?`)) return;

    try {
      await authService.makeAdmin(userId);
      setSuccess(`✅ ${username} ahora es ADMIN`);
      loadUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Error: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <Container className="mt-4">
      <h2 className="text-white mb-4">👥 Gestión de Usuarios</h2>

      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <div className="bg-white rounded-3 shadow p-4">
        <Table striped hover responsive>
          <thead>
            <tr>
              <th>ID</th>
              <th>Usuario</th>
              <th>Nombre</th>
              <th>Apellido</th>
              <th>Edad</th>
              <th>Rol</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.username}</td>
                <td>{user.firstname}</td>
                <td>{user.lastname}</td>
                <td>{user.age}</td>
                <td>
                  <Badge bg={user.role === 'ROLE_ADMIN' ? 'warning' : 'info'}>
                    {user.role === 'ROLE_ADMIN' ? 'ADMIN' : 'USER'}
                  </Badge>
                </td>
                <td>
                  {user.role !== 'ROLE_ADMIN' && (
                    <Button 
                      variant="outline-warning" 
                      size="sm"
                      onClick={() => handleMakeAdmin(user.id, user.username)}
                    >
                      ⭐ Hacer Admin
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </Container>
  );
}

export default AdminUsers;