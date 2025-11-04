import { screen, fireEvent } from '@testing-library/react';
import {expect, vi} from 'vitest';
import Homepage from "../src/Pages/HomePage.jsx";
import {render} from './test-utils.jsx';
import { BrowserRouter } from 'react-router-dom';

global.fetch = vi.fn(() => Promise.resolve({
  json: () => Promise.resolve([{
    "ActivityID": 2,
    "Name": "Huskeleken",
    "Description": "Alle deltakere setter seg i en ring. En deltaker starter å si navnet sitt, f.eks. “Jeg heter Ola”. Deretter skal deltakeren til venstre først si navnet til den første, før hun sier sitt navn. F.eks. “Ola”, “Tina”. Deltaker nummer tre skal så si alle de tre navnene, “Ola” “Tina” “Jørgen”, etc. Slik fortsetter det til alle deltakerene har fått sagt sitt navn.\r\n",
    "UserID": 3,
    "Players": "4+",
    "Equipment": "Ingenting",
    "TimeUse": "30+ min",
    "Image": null,
    "Tags": "",
    "Categories": "",
    "Timestamp": "2024-02-28T13:58:16.000Z"
},{ 
    "ActivityID": 4,
    "Name": "Speed-date",
    "Description": "Speed-date, eller friend-date er kanskje riktigere navn. Sett ut pulter på rekke med stoler på hver side, med like mange deltagere på hver rad. Deretter får alle 2 minutter til å snakke sammen før alle på den ene raden flytter seg et hakk til venstre. For å gjøre det litt enklere å starte samtalene kan det være lurt å ha en presentasjon opp med spørsmål man kan stille hverandre om man har lyst. Noen spørsmål kan være:\r\n\r\nHva gjør du på fritiden?\r\nLiker du ananas på pizza? Hva med mango i tacoen?\r\nHvis du kunne møte hvem du vil i hele verden, hvem ville du valgt?\r\nHva er favorittmusikken din?\r\nTikTok eller Snapchat?\r\n\r\n",
    "UserID": 3,
    "Players": "4+",
    "Equipment": "Pulter og stoler",
    "TimeUse": "1+ timer",
    "Tags": "",
    "Categories": "",
    "Timestamp": "2024-02-28T13:58:16.000Z"
  }])
}));

afterEach( () => {
  vi.resetAllMocks();
});


test('Homepage UI renders', async () => {

  render(<Homepage />, { wrapper: BrowserRouter });
  expect(screen.getByPlaceholderText('Søk')).toBeInTheDocument();  
});

test('Homepage displays fetched activities'), async () => {

  render(<Homepage />, { wrapper: BrowserRouter });

  //Database returns two activities, from mocked fetch
  expect(await screen.findByText('Huskeleken')).toBeInTheDocument();
  expect(await screen.findByText('Speed-date')).toBeInTheDocument();
}

test('Search for activities'), async () => {

  render(<Homepage />, { wrapper: BrowserRouter });

  //Searchterm updates on user input
  fireEvent.change(screen.getByPlaceholderText('Søk'), { target: { value: 'Speed' } });
  expect(screen.getByPlaceholderText('Søk')).toHaveValue('Speed');

  //Fetch call with searh term is made
  const displayedActivity = await screen.findByText('Speed');
  expect(displayedActivity).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith('http://localhost:8081/activities/Speed');
  
  //Incorrect search term yields no results
  vi.clearAllMocks();
  global.fetch.mockImplementationOnce(() => Promise.resolve({ json: () => Promise.resolve([]) }));

  fireEvent.change(screen.getByPlaceholderText('Søk'), { target: { value: 'IncorrectTerm' } });
  const noResultsMessage = await screen.findByText('Ingen resultater'); // Adjust this text to match your UI
  expect(noResultsMessage).toBeInTheDocument();
}



