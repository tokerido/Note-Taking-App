import { test, expect, Page } from '@playwright/test';

// Helper function to simulate waiting for network response or a UI update.
async function waitForNotesLoad(page: Page) {
  // Adjust wait time or add a more robust check (like waiting for a spinner to disappear)
  await page.waitForTimeout(500);
}

test.describe('Notes App - Pagination and API Interaction', () => {

  // 1. Test: On initial load, verify that 10 notes are displayed.
  test('should display 10 notes on first page load', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await waitForNotesLoad(page);
    const notes = await page.$$('.note');
    expect(notes.length).toBe(10);
  });

  // 2. Test: Each note should have the correct class and a unique HTML id.
  test('notes elements should have class "note" and unique id attributes', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await waitForNotesLoad(page);
    const notes = await page.$$('.note');
    const ids = new Set<string>();
    for (const note of notes) {
      // Confirm that each note has class "note"
      const classAttribute = await note.getAttribute('class');
      expect(classAttribute).toContain('note');
      // Confirm unique id attribute exists
      const noteId = await note.getAttribute('id');
      expect(noteId).toBeTruthy();
      expect(ids.has(noteId!)).toBeFalsy();
      ids.add(noteId!);
    }
  });

  // 3. Test: Verify that the navigation buttons have the proper name attributes.
  test('pagination buttons render with proper name attributes', async ({ page }) => {
    await page.goto('http://localhost:5173');
    // Check for navigation buttons by name attribute.
    const buttonsToCheck = ['first', 'previous', 'next', 'last'];
    for (const btn of buttonsToCheck) {
      const button = page.locator(`button[name="${btn}"]`);
      await expect(button).toBeVisible();
    }
    // Check for at least one page number button (e.g., page-1)
    const pageButton = page.locator('button[name^="page-"]');
    await expect(pageButton.first()).toBeVisible();
  });

  // 4. Test: On the first page, "first" and "previous" should be disabled.
  test('should disable "first" and "previous" buttons when on the first page', async ({ page }) => {
    await page.goto('http://localhost:5173');
    const firstButton = page.locator('button[name="first"]');
    const previousButton = page.locator('button[name="previous"]');
    await expect(firstButton).toBeDisabled();
    await expect(previousButton).toBeDisabled();
  });

  // 5. Test: Click "next" should load the next page (and display different notes).
  test('should load next page when clicking "next" button', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await waitForNotesLoad(page);
    // Click on "next" and then verify that the active page number changes.
    await page.click('button[name="next"]');
    await waitForNotesLoad(page);
    // Locate the active page button—assuming an active class or bold style indicates the active page.
    // Adjust the locator if needed (e.g., a specific class like .active).
    const activePageButton = page.locator('button.active, button[style*="font-weight: bold"]');
    const activePageName = await activePageButton.getAttribute('name');
    expect(activePageName).not.toBe('page-1');
    // Verify that 10 notes are loaded on the next page as well.
    const notes = await page.$$('.note');
    expect(notes.length).toBe(10);
  });

  // 6. Test: Click "last" should load the last page, and disable "next" and "last" buttons.
  test('should disable "next" and "last" buttons on the last page', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await waitForNotesLoad(page);
    await page.click('button[name="last"]');
    await waitForNotesLoad(page);
    const nextButton = page.locator('button[name="next"]');
    const lastButton = page.locator('button[name="last"]');
    await expect(nextButton).toBeDisabled();
    await expect(lastButton).toBeDisabled();
  });

  // 7. Test: Clicking on a specific page button loads the correct page.
  test('should load the correct page when a specific page button is clicked', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await waitForNotesLoad(page);
    // For example, click the button for page 3
    await page.click('button[name="page-3"]');
    await waitForNotesLoad(page);
    // Verify that the active page button is now page-3.
    const activeButton = page.locator('button.active, button[style*="font-weight: bold"]');
    const activeButtonName = await activeButton.getAttribute('name');
    expect(activeButtonName).toBe('page-3');
    // Optionally check that 10 notes are displayed (or fewer if page 3 is partially filled)
    const notes = await page.$$('.note');
    expect(notes.length).toBeGreaterThan(0);
  });

  // NOT SUPPORTED
  // 8. Test: Simulate an empty notes database to verify proper handling.
  // test('should display a message when no notes are available (empty database)', async ({ page }) => {
  //   // Intercept the network request for notes and return an empty array.
  //   await page.route('**/notes**', route => {
  //     route.fulfill({
  //       status: 200,
  //       body: JSON.stringify([]),
  //       headers: { 'Content-Type': 'application/json' },
  //     });
  //   });
  //   await page.goto('http://localhost:5173');
  //   await waitForNotesLoad(page);
  //   // Expect that no notes elements are present.
  //   const notes = await page.$$('.note');
  //   expect(notes.length).toBe(0);
  //   // Optionally, verify the app shows a message like "No notes available"
  //   const noNotesMsg = page.locator('text=No notes available');
  //   await expect(noNotesMsg).toBeVisible();
  // });

  // 9. Test: Simulate a partial notes page (e.g., last page with fewer than 10 notes).
  test('should correctly display partial note count when last page has fewer than 10 notes', async ({ page }) => {
    // Here we assume your app calculates total pages correctly.
    // Intercept the request for a specific page (say, page 5) to return, for example, only 4 notes.
    await page.route('**/notes?_page=5&*_per_page=10', route => {
      const partialNotes = [
        { id: '41', title: 'Note 41', author: 'Author 41', content: 'Content 41' },
        { id: '42', title: 'Note 42', author: 'Author 42', content: 'Content 42' },
        { id: '43', title: 'Note 43', author: 'Author 43', content: 'Content 43' },
        { id: '44', title: 'Note 44', author: 'Author 44', content: 'Content 44' }
      ];
      route.fulfill({
        status: 200,
        body: JSON.stringify(partialNotes),
        headers: { 'Content-Type': 'application/json' },
      });
    });
    // Navigate directly to page 5 (you may have a control or change the URL manually).
    await page.goto('http://localhost:5173?page=5');
    await waitForNotesLoad(page);
    const notes = await page.$$('.note');
    expect(notes.length).toBe(4);
  });

  // 10. Test: Simulate an API error to check error handling.
  test('should handle server errors gracefully', async ({ page }) => {
    // Intercept the notes request and simulate a network error.
    await page.route('**/notes**', route => {
      route.abort();
    });
    await page.goto('http://localhost:5173');
    await waitForNotesLoad(page);
    // Verify that an error message is displayed or that the app does not crash.
    const errorMsg = page.locator('text=Encountered an error');
    await expect(errorMsg).toBeVisible();
  });

  // 11. Test: Keyboard navigation for accessibility.
  test('pagination should be accessible via keyboard navigation', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await waitForNotesLoad(page);
    // Focus on the first page button.
    const firstPageButton = page.locator('button[name="page-1"]');
    await firstPageButton.focus();
    // Simulate pressing Enter to navigate.
    await page.keyboard.press('Enter');
    await waitForNotesLoad(page);
    // Verify that the active button is still "page-1"
    const activeButton = page.locator('button.active, button[style*="font-weight: bold"]');
    const activeButtonName = await activeButton.getAttribute('name');
    expect(activeButtonName).toBe('page-1');
  });

  // 12. Test: Validate that API requests include correct query parameters.
  test('should send API requests with proper query parameters for pagination', async ({ page }) => {
    let requestUrl = '';
    await page.route('**/notes**', (route, request) => {
      requestUrl = request.url();
      // Let the request continue normally.
      route.continue();
    });
    await page.goto('http://localhost:5173');
    await waitForNotesLoad(page);
    // Check the initial API request
    expect(requestUrl).toContain('_page=1');
    expect(requestUrl).toContain('_per_page=10');
  });

});
