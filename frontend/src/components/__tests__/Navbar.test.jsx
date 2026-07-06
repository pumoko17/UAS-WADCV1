import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import Navbar from '../Navbar';

const renderWithProviders = (component) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        {component}
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('Navbar', () => {
  it('renders logo', () => {
    renderWithProviders(<Navbar />);
    expect(screen.getByText('Travel Journal')).toBeInTheDocument();
  });

  it('renders login and register links when not authenticated', () => {
    renderWithProviders(<Navbar />);
    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.getByText('Register')).toBeInTheDocument();
  });

  it('does not render dashboard link when not authenticated', () => {
    renderWithProviders(<Navbar />);
    expect(screen.queryByText('Dashboard')).not.toBeInTheDocument();
  });
});
