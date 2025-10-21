import userEvent from '@testing-library/user-event';
import { render, screen} from '@testing-library/react';
import Counter from '../src/components/components';

describe('Counter component', () => {
  test('increments count', async () => {
    render(<Counter />);
    const button = screen.getByRole('button', { name: /count is 0/i });
    await userEvent.click(button);
    expect(screen.getByText(/count is 1/i)).toBeInTheDocument();
  });
});