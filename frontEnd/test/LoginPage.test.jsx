import { screen, fireEvent } from '@testing-library/react';
import {vi} from 'vitest'
import LoginPage from  "../src/Pages/LoginPage.jsx"
import {render} from './test-utils.jsx'
import { BrowserRouter } from 'react-router-dom';

afterEach(() => {
  vi.resetAllMocks();
});

test('Login Page renders withouth crashing', () => {
  render(
    <BrowserRouter>
      <LoginPage/>
    </BrowserRouter>
    )
});

test('All UI elements render', () => {
  render(<LoginPage />, { wrapper: BrowserRouter });
  expect(screen.getByPlaceholderText('brukernavn')).toBeInTheDocument();
  expect(screen.getByPlaceholderText('passord')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Logg inn' })).toBeInTheDocument();
  expect(screen.getByText('Ny bruker? Registrer deg')).toBeInTheDocument();

  const loginButton = screen.getByRole('button', { name: /logg inn/i });
  expect(loginButton).toBeInTheDocument();

});

test('Updates username and password fields on user input', () => {

  render(<LoginPage />, { wrapper: BrowserRouter });
  fireEvent.change(screen.getByPlaceholderText('brukernavn'), { target: { value: 'testuser' } });
  fireEvent.change(screen.getByPlaceholderText('passord'), { target: { value: 'password123' } });

  expect(screen.getByPlaceholderText('brukernavn')).toHaveValue('testuser');
  expect(screen.getByPlaceholderText('passord')).toHaveValue('password123');

});
test('displays error messages', async () => {


  //Empty input
  global.fetch = vi.fn(() => Promise.resolve({
    json: () => Promise.resolve([{}])
  }));

  render(<LoginPage />, { wrapper: BrowserRouter });
  fireEvent.click(screen.getByRole('button', { name: 'Logg inn' }));
  let errorMessage = await screen.findByText('Feil passord');
  expect(errorMessage).toBeInTheDocument();

  //Wrong password
  fireEvent.change(screen.getByPlaceholderText('brukernavn'), { target: { value: 'testuser' } });
  fireEvent.change(screen.getByPlaceholderText('passord'), { target: { value: 'wrong password' } });
  fireEvent.click(screen.getByRole('button', { name: 'Logg inn' }));
  expect(errorMessage).toBeInTheDocument();

});