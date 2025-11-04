import { screen, fireEvent } from '@testing-library/react';
import {vi} from 'vitest'
import Registration from  "../src/Pages/Registration.jsx"
import {render} from './test-utils.jsx'
import { BrowserRouter } from 'react-router-dom';

afterEach(() => {
  vi.resetAllMocks();
});

test('All UI elements render', () => {

  render(<Registration/>, { wrapper: BrowserRouter });

  expect(screen.getByPlaceholderText('brukernavn')).toBeInTheDocument();
  expect(screen.getByPlaceholderText('passord')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Registrer deg' })).toBeInTheDocument();
  expect(screen.getByText('Registrer ny bruker')).toBeInTheDocument();
  expect(screen.getByText('Passordet må inneholde minst 6 tegn, inkludert en stor bokstav, en liten bokstav og et tall.')).toBeInTheDocument();

  const registerButton = screen.getByRole('button', { name: /Registrer deg/i });
  expect(registerButton).toBeInTheDocument();

});

test('isValidPassword, error message'), async () => {
  
  const errorMessage = 'Passord matcher ikke eller følger ikke oppsettet'
  render(<Registration/>, { wrapper: BrowserRouter });

  fireEvent.change(screen.getByPlaceholderText('brukernavn'), { target: { value: 'testuser' } });
  fireEvent.change(screen.getByPlaceholderText('passord'), { target: { value: 'nocapitals' } });
  fireEvent.click( fireEvent.click(screen.getByText('Registrer deg')));
  expect(await findByText(errorMessage)).toBeInTheDocument();

  render(<Registration/>, { wrapper: BrowserRouter });

  fireEvent.change(screen.getByPlaceholderText('passord'), { target: { value: 'Capital'} });
  fireEvent.click( fireEvent.click(screen.getByText('Registrer deg')));
  expect(await findByText(errorMessage)).toBeInTheDocument();

};

test('user registration'), async () => {

  render(<Registration />, { wrapper: BrowserRouter });

  // fireEvent.change(screen.getByPlaceholderText('brukernavn'), { target: { value: 'testuser' } });
  // fireEvent.change(screen.getByPlaceholderText('passord'), { target: { value: 'Test1234' } });
  // fireEvent.change(screen.getByPlaceholderText('bekreft passord'), { target: { value: 'Test1234' } });
  // fireEvent.click(screen.getByRole('button', { name: /registrer deg/i }));
  await userEvent.type(screen.getByPlaceholderText('brukernavn'), 'testuser');
  await userEvent.type(screen.getByPlaceholderText('passord'), 'Test1234');
  await userEvent.type(screen.getByPlaceholderText('bekreft passord'), 'Test1234');

  await userEvent.click(screen.getByRole('Button', { name: /Registrer deg/i }));


  await expect(fetch).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ UserName: 'testuser', Password: 'Test1234' }),
  }));

  expect(screen.queryByText('Brukernavnet eksisterer allerede')).not.toBeInTheDocument();
  expect(screen.queryByText('Passord matcher ikke eller følger ikke oppsettet')).not.toBeInTheDocument();
  expect(useNavigate()).toHaveBeenCalledWith('/login'); 


}