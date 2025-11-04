
import { screen, fireEvent, getByText, waitFor } from '@testing-library/react';
import { vi } from 'vitest'
import Activity from "../src/Pages/Activity.jsx"
import chosenActivity from "../src/Pages/Activity.jsx"
import { setExists } from "../src/Pages/Activity.jsx"
import { render } from './test-utils.jsx'
import { BrowserRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event'
import { useParams } from 'react-router-dom';

import { importOriginal } from 'vitest';

// Mocking sessionStorage
const mockSessionStorage = (function() {
  let store = {};
  return {
    getItem(key) {
      return store[key] || null;
    },
    setItem(key, value) {
      store[key] = value.toString();
    },
    clear() {
      store = {};
    },
    removeItem(key) {
      delete store[key];
    },
  };
})();

Object.defineProperty(window, 'sessionStorage', {
  value: mockSessionStorage,
});

beforeEach(() => {

  sessionStorage.setItem('token', '1')
  window.sessionStorage.clear();
  window.sessionStorage.setItem('token', JSON.stringify('userToken'));

  vi.mock('react-router-dom', async () => {
    const originalModule = await vi.importActual('react-router-dom'); // asynchronously import all exports from the original module
    return {
      ...originalModule, // spread all original exports to retain them
      useParams: () => ({
        activityID: '4',
      }),
    };
  });

  global.fetch = vi.fn(async (url) => {

    if (url.includes(`http://localhost:8081/ratings/activity/comments/`)) {
      return Promise.resolve({
        json: () => Promise.resolve([
            {
              "ActivityID": 4,
              "UserID": 1,
              "Rating": 3,
              "Comment": "testtest",
              "Timestamp": "2024-03-04T13:43:56.000Z",
              "UserName": "test"
            },
            {
              "ActivityID": 4,
              "UserID": 3,
              "Rating": 4,
              "Comment": "det funker nåd",
              "Timestamp": "2024-03-01T19:30:29.000Z",
              "UserName": "Sigve"
            }])

      })
    }
    
   else if (url.includes(`http://localhost:8081/ratings/activity`)) {
        return Promise.resolve({
          json: () => Promise.resolve([
            {
              "AverageRating": "3.3333"
            }
          ]),
        });
      } if (url.includes(`http://localhost:8081/ratings/exists/`)) {
        return Promise.resolve({
          json: () => Promise.resolve({ exists: true })
        });
      }
      if (url.includes(`http://localhost:8081/activities/id/`)) {
        return Promise.resolve({
          json: () => Promise.resolve(
            {
              "ActivityID": 4,
              "Name": "Speed-date",
              "Description": "Speed-date, eller friend-date er kanskje riktigere navn. Sett ut pulter på rekke med stoler på hver side, med like mange deltagere på hver rad. Deretter får alle 2 minutter til å snakke sammen før alle på den ene raden flytter seg et hakk til venstre. For å gjøre det litt enklere å starte samtalene kan det være lurt å ha en presentasjon opp med spørsmål man kan stille hverandre om man har lyst. Noen spørsmål kan være:\r\n\r\nHva gjør du på fritiden?\r\nLiker du ananas på pizza? Hva med mango i tacoen?\r\nHvis du kunne møte hvem du vil i hele verden, hvem ville du valgt?\r\nHva er favorittmusikken din?\r\nTikTok eller Snapchat?\r\n\r\n",
              "UserID": "3",
              "Players": "4+",
              "Equipment": "Pulter og stoler",
              "TimeUse": "1+ timer",
              "Image": null,
              "Tags": "",
              "Categories": "",
              "Timestamp": "2024-02-28T13:58:16.000Z"
            }
          )
        });
      }

      if (url.includes(`http://localhost:8081/favorites/`)) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(
            [
              {
                "ActivityID": 4
              }
            ]),
        });
      }

      if (url.includes('http://localhost:8081/activities/exists/')) {
        return Promise.resolve({
          json: () => Promise.resolve({
            "exists": true
          })
        });
      }

      if (url.includes(`http://localhost:8081/comment`) && options && options.method === 'POST') {
        const { UserID, ActivityID, Comment } = JSON.parse(options.body);

        const insertedComment = {
          CommentID: 1,
          UserID,
          ActivityID,
          Comment,
        };

        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            message: 'Comment successfully created',
            data: insertedComment
          }),
        });
      }
    });
});

afterEach(() => {
  vi.restoreAllMocks();
});

test('Activity page renders without crashing', () => {
  render(<Activity />, { wrapper: BrowserRouter });
});

test('Fetches activity data on mount', async () => {

  render(<Activity />, { wrapper: BrowserRouter });

  expect(fetch).toHaveBeenCalledWith(expect.stringContaining('http://localhost:8081/ratings/exists'));
  expect(fetch).toHaveBeenCalledWith(expect.stringContaining('http://localhost:8081/activities/id/'));
  expect(fetch).toHaveBeenCalledWith(expect.stringContaining('http://localhost:8081/ratings/activity/'));
  expect(fetch).toHaveBeenCalledWith(expect.stringContaining('http://localhost:8081/ratings/activity/comments/'));
});

test('Components and activity'), async () => {

  render(<Activity />, { wrapper: BrowserRouter });
  expect(await screen.findByText('Speed-date')).toBeInTheDocument();
  expect(await screen.getByText('Pulter og Stoler')).toBeInTheDocument();
  expect(await screen.getByText('Klara')).toBeInTheDocument();
  expect(await screen.getByText('God lek')).toBeInTheDocument();

  const commentBox = screen.getByPlaceholderText('Skriv din kommentar her...');
  expect(commentBox).toBeInTheDocument;

}

test('Make comment'), async () => {
  render(<Activity />, { wrapper: BrowserRouter });

  const commentBox = screen.getByPlaceholderText('Skriv din kommentar her...');
  const submitButton = screen.getByRole('button', { name: 'Publiser' });

  userEvent.type(commentBox, 'God aktivitet');
  userEvent.click(submitButton);

  await waitFor(() => {
    expect(fetch).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({
        Comment: 'God aktivitet',
        Rating: expect.any(Number),
      }),
    }));
    expect(screen.getByText('God aktivitet').toBeInTheDocument());
  });
}

