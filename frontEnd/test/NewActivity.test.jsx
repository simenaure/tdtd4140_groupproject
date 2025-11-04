import { screen, fireEvent } from '@testing-library/react';
import {vi} from 'vitest'
import userEvent from '@testing-library/user-event'; 
import NewActivity from  "../src/Pages/NewActivity.jsx"
import {render} from './test-utils.jsx'
import { BrowserRouter } from 'react-router-dom';

afterEach(() => {
  vi.resetAllMocks();
});

//To render 
const renderNewActivity = () =>
  render(<NewActivity/>, { wrapper: BrowserRouter });
  ;

test('New activity page renders correctly', () => {
  renderNewActivity();
  expect(screen.getByText('Legg ut din egen lek!')).toBeInTheDocument();
  expect(screen.getByText('Her kan du legge ut dine beste leker og dele med andre!')).toBeInTheDocument();
  expect(screen.getByText('navn på lek')).toBeInTheDocument();
  expect(screen.getByText('antall spillere')).toBeInTheDocument();
  expect(screen.getByText('utstyr')).toBeInTheDocument();
  expect(screen.getByText('tidsbruk')).toBeInTheDocument();
  expect(screen.getByText('beskrivelse')).toBeInTheDocument();
  expect(screen.getByText('bilde')).toBeInTheDocument();

  const shareButton = screen.getByRole('button', { name: /Del/i });
  expect(shareButton).toBeInTheDocument();
});

it('updates input fields correctly', async () => {
  renderNewActivity();

  // navn på lek
  const gamenameInput = screen.getByPlaceholderText('f.eks navneleken');
  fireEvent.change(screen.getByPlaceholderText('f.eks navneleken'), { target: { value: 'navneleken' } });
  expect(gamenameInput).toHaveValue('navneleken');

  // antall spillere
  const playersInput = screen.getByPlaceholderText('f.eks 4+');
  fireEvent.change(playersInput, { target: { value: '4' } });
  expect(playersInput).toHaveValue('4');

  // utstyr
  const gearInput = screen.getByPlaceholderText('f.eks kortstokk, stort område');
  fireEvent.change(gearInput, { target: { value: 'Ball' } });
  expect(gearInput).toHaveValue('Ball');

  // tidsbruk
  const timeuseInput = screen.getByPlaceholderText('f.eks 30min');
  fireEvent.change(timeuseInput, { target: { value: '20min' } });
  expect(timeuseInput).toHaveValue('20min');

  // beskrivelse
  const descriptionTextarea = screen.getByPlaceholderText('forklar leken');
  fireEvent.change(descriptionTextarea, { target: { value: 'Kjempegøy lek' } });
  expect(descriptionTextarea).toHaveValue('Kjempegøy lek');

  const picInput = screen.getByPlaceholderText('legg inn url');
  const file = new File(['(⌐□_□)'], 'picture.png', { type: 'image/png' });
  await userEvent.upload(picInput, file);
  expect(picInput.files[0]).toStrictEqual(file);
  expect(picInput.files.item(0)).toStrictEqual(file);
  expect(picInput.files).toHaveLength(1);

});



  