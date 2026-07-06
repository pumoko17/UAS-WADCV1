import { render, screen } from '@testing-library/react';
import LoadingSpinner from '../LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders loading spinner', () => {
    const { container } = render(<LoadingSpinner />);
    const spinnerContainer = container.firstChild;
    expect(spinnerContainer).toBeInTheDocument();
  });

  it('has correct styling', () => {
    const { container } = render(<LoadingSpinner />);
    const spinnerContainer = container.firstChild;
    expect(spinnerContainer).toHaveStyle({
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
    });
  });
});
