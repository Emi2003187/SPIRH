import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { SERVER_URL } from '../../../env';
import axios from 'axios';
import '../css/LoginPage.css';
import logo from '../assets/spi-rh.png';
import candado from '../assets/candado.png';
import nomuuser from '../assets/nomuser.png';
import ojo from '../assets/ojo.png';

const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const loginResponse = await axios.post(`${SERVER_URL}/emp/login`, {
        Correo: email,
        Contrasena: password,
      });
      const employee = loginResponse.data.employee;

      const fullName = `${employee.NombrePila} ${employee.ApellidoPat} ${employee.ApellidoMat}`;
      localStorage.setItem('employee', JSON.stringify(employee));

      setWelcomeMessage(`Bienvenido, <strong>${fullName}</strong>!`);
      setTimeout(() => {
        navigate('/');
      }, 1000);

    } catch (err) {
      console.error('Error in login process:', err);
      setError(err.response?.data?.error || 'Error en el inicio de sesión. Inténtalo de nuevo.');
    }
  };

  useEffect(() => {
    if (welcomeMessage) {
      const timer = setTimeout(() => {
        setWelcomeMessage('');
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [welcomeMessage]);

  return (
    <div className="login-container">
      {welcomeMessage && <div className="welcome-message" dangerouslySetInnerHTML={{ __html: welcomeMessage }} />}
      <div className="login-logo">
        <img src={logo} alt="Logo" />
      </div>
      <div className="login-form">
        <h2>Inicio de sesión</h2>
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="email">Ingrese su correo o usuario</label>
            <img className="field-icon" src={nomuuser} alt="Icono de usuario" />
            <input
              type="text"
              id="email"
              placeholder="Correo o usuario"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Ingrese su contraseña</label>
            <img className="field-icon" src={candado} alt="Icono de candado" />
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="password-toggle"
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              <img src={ojo} alt="" />
            </button>
          </div>
          {error && <div className="error-message">{error}</div>}
          <button type="submit">Iniciar Sesión</button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
